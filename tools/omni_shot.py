#!/usr/bin/env python3
"""Hybrid Gemini Omni 1.2 Flash (gemini-omni-1.2-flash) hero-shot generator & frame splicer."""
import argparse
import base64
import mimetypes
import os
import subprocess
import sys
import tempfile
import time


def wait_active(client, fobj, timeout=180):
    t0 = time.time()
    while getattr(fobj, "state", None) not in (None, "ACTIVE", "FileState.ACTIVE"):
        st = str(getattr(fobj, "state", ""))
        if "ACTIVE" in st:
            break
        if "FAILED" in st:
            raise RuntimeError(f"File upload failed: {fobj.name}")
        if time.time() - t0 > timeout:
            raise TimeoutError(f"Timed out waiting for file {fobj.name}")
        time.sleep(2)
        fobj = client.files.get(name=fobj.name)
    return fobj


def upload_media(client, path):
    fobj = wait_active(client, client.files.upload(file=path))
    mime = fobj.mime_type or mimetypes.guess_type(path)[0] or "application/octet-stream"
    kind = "video" if mime.startswith("video/") else "image"
    return {"type": kind, "uri": fobj.uri, "mime_type": mime}


def strip_audio_copy(video_path):
    tmp = tempfile.NamedTemporaryFile(suffix=".mp4", delete=False)
    tmp.close()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", video_path, "-an", "-c:v", "copy", tmp.name], check=True)
    return tmp.name


def splice_to_frames(mp4_path, frames_dir, start_frame, width=1080, height=1920, fps=30):
    os.makedirs(frames_dir, exist_ok=True)
    with tempfile.TemporaryDirectory() as td:
        pat = os.path.join(td, "s%04d.jpg")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", mp4_path, "-vf", f"fps={fps},scale={width}:{height}:flags=lanczos", "-q:v", "2", pat], check=True)
        files = sorted(f for f in os.listdir(td) if f.endswith(".jpg"))
        for idx, fn in enumerate(files):
            os.replace(os.path.join(td, fn), os.path.join(frames_dir, f"f{start_frame + idx:04d}.jpg"))
        print(f"Spliced {len(files)} frames -> {frames_dir}/f{start_frame:04d}.jpg..f{start_frame + len(files) - 1:04d}.jpg")


def main():
    p = argparse.ArgumentParser(description="Gemini Omni 1.2 Flash hero-shot generator")
    p.add_argument("prompt")
    p.add_argument("--mode", choices=["transition", "r2v", "polish", "extend"], default="transition")
    p.add_argument("--first-frame", dest="first_frame", default=None)
    p.add_argument("--last-frame", dest="last_frame", default=None)
    p.add_argument("--image", action="append", default=[])
    p.add_argument("--video", default=None)
    p.add_argument("--strip-audio", action="store_true")
    p.add_argument("--duration", type=int, default=6)
    p.add_argument("--aspect-ratio", default="9:16", choices=["9:16", "16:9"])
    p.add_argument("--resolution", default="1080p", choices=["360p", "720p", "1080p", "4k"])
    p.add_argument("--out", required=True)
    p.add_argument("--splice-start", type=int, default=None)
    p.add_argument("--frames-dir", default="frames")
    p.add_argument("--timeout", type=int, default=600)
    args = p.parse_args()

    if not os.environ.get("GEMINI_API_KEY"):
        print("ERROR: GEMINI_API_KEY is not set.", file=sys.stderr)
        sys.exit(2)

    from google import genai
    client = genai.Client(http_options={"timeout": args.timeout * 1000})
    inputs = []
    tmp_stripped = None
    try:
        if args.mode == "transition":
            if not args.first_frame:
                raise ValueError("--first-frame is required for --mode transition")
            inputs.append(upload_media(client, args.first_frame))
            if args.last_frame:
                inputs.append(upload_media(client, args.last_frame))
                prefix = "Use the first image as the starting frame and the second image as the final frame. "
            else:
                prefix = "Use this image as the starting frame. "
            prompt_text = prefix + args.prompt
            dur = max(3, min(10 if args.last_frame else 15, args.duration))
        elif args.mode == "r2v":
            for img in args.image[:6]:
                inputs.append(upload_media(client, img))
            prompt_text = args.prompt
            dur = max(3, min(15, args.duration))
        else:
            if not args.video:
                raise ValueError(f"--video is required for --mode {args.mode}")
            vid_path = args.video
            if args.strip_audio or args.mode == "polish":
                tmp_stripped = strip_audio_copy(vid_path)
                vid_path = tmp_stripped
            inputs.append(upload_media(client, vid_path))
            for img in args.image[:6]:
                inputs.append(upload_media(client, img))
            prompt_text = args.prompt
            dur = max(3, min(10, args.duration))

        inputs.append({"type": "text", "text": prompt_text})
        interaction = client.interactions.create(
            model="gemini-omni-1.2-flash",
            input=inputs,
            generation_config={"video_config": {"aspect_ratio": args.aspect_ratio, "resolution": args.resolution, "duration_seconds": dur}},
        )
        out_vid = getattr(interaction, "output_video", None)
        if not out_vid or not getattr(out_vid, "data", None):
            print("ERROR: No video returned by gemini-omni-1.2-flash.", file=sys.stderr)
            sys.exit(1)
        os.makedirs(os.path.dirname(args.out) or ".", exist_ok=True)
        with open(args.out, "wb") as fp:
            fp.write(base64.b64decode(out_vid.data))
        print(f"Wrote {args.out} ({dur}s, {args.aspect_ratio}, {args.resolution})")
        if args.splice_start is not None:
            w, h = (1080, 1920) if args.aspect_ratio == "9:16" else (1920, 1080)
            splice_to_frames(args.out, args.frames_dir, args.splice_start, width=w, height=h, fps=30)
    finally:
        if tmp_stripped and os.path.exists(tmp_stripped):
            os.remove(tmp_stripped)


if __name__ == "__main__":
    main()
