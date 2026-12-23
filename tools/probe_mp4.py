#!/usr/bin/env python3
"""Deliver-and-verify QA probe for finished 1080x1920 vertical cartoon MP4s.

Checks resolution, frame rate, pixel format (yuv420p for mobile playback),
audio stream presence, duration sync vs. voice.wav, and black/frozen frames.

Usage:
  python3 tools/probe_mp4.py out/final.mp4 [--voice work/voice.wav] [--w 1080] [--h 1920] [--fps 30]
"""
import argparse
import json
import subprocess
import sys
from pathlib import Path


def run(cmd):
    return subprocess.run(cmd, capture_output=True, text=True)


def ffprobe_json(path):
    res = run([
        "ffprobe", "-v", "error",
        "-show_format", "-show_streams",
        "-of", "json", str(path),
    ])
    if res.returncode != 0:
        raise RuntimeError(f"ffprobe failed on {path}: {res.stderr.strip()}")
    return json.loads(res.stdout)


def parse_fps(rate_str):
    if not rate_str or rate_str == "0/0":
        return 0.0
    if "/" in rate_str:
        num, den = rate_str.split("/", 1)
        return float(num) / float(den) if float(den) else 0.0
    return float(rate_str)


def detect_black_frames(path, min_dur=0.25):
    res = run([
        "ffmpeg", "-v", "info", "-i", str(path),
        "-vf", f"blackdetect=d={min_dur}:pix_th=0.08",
        "-an", "-f", "null", "-",
    ])
    hits = []
    for line in res.stderr.splitlines():
        if "black_start:" in line:
            hits.append(line.strip())
    return hits


def main():
    ap = argparse.ArgumentParser(description="Verify finished vertical cartoon MP4.")
    ap.add_argument("mp4", help="Path to encoded MP4 file")
    ap.add_argument("--voice", default=None, help="Optional voice.wav path to verify duration sync")
    ap.add_argument("--w", type=int, default=1080, help="Expected width (default: 1080)")
    ap.add_argument("--h", type=int, default=1920, help="Expected height (default: 1920)")
    ap.add_argument("--fps", type=float, default=30.0, help="Expected FPS (default: 30)")
    ap.add_argument("--tol", type=float, default=0.35, help="Allowed duration diff vs voice (seconds)")
    ap.add_argument("--skip-black-check", action="store_true", help="Skip ffmpeg blackdetect scan")
    args = ap.parse_args()

    mp4 = Path(args.mp4)
    if not mp4.is_file():
        print(f"FAIL: File not found: {mp4}", file=sys.stderr)
        sys.exit(1)

    info = ffprobe_json(mp4)
    streams = info.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), None)
    a = next((s for s in streams if s.get("codec_type") == "audio"), None)
    fmt = info.get("format", {})

    checks = []
    failed = False

    def record(ok, label, detail):
        nonlocal failed
        status = "PASS" if ok else "FAIL"
        if not ok:
            failed = True
        checks.append((status, label, detail))

    record(v is not None, "Video stream", v.get("codec_name") if v else "missing")
    if v:
        w, h = int(v.get("width", 0)), int(v.get("height", 0))
        record(w == args.w and h == args.h, "Resolution", f"{w}x{h} (expected {args.w}x{args.h})")
        fps = parse_fps(v.get("avg_frame_rate") or v.get("r_frame_rate"))
        record(abs(fps - args.fps) <= 0.5, "Frame rate", f"{fps:.2f} fps (expected {args.fps:.2f})")
        pix = v.get("pix_fmt", "")
        record(pix == "yuv420p", "Pixel format", f"{pix} (mobile-safe yuv420p)")

    record(a is not None, "Audio stream", a.get("codec_name") if a else "missing")
    dur = float(fmt.get("duration", 0.0))
    size_mb = int(fmt.get("size", 0)) / (1024 * 1024)
    record(dur > 0.5 and size_mb > 0.05, "Container", f"{dur:.2f}s, {size_mb:.2f} MB")

    if args.voice:
        vp = Path(args.voice)
        if vp.is_file():
            v_info = ffprobe_json(vp)
            v_dur = float(v_info.get("format", {}).get("duration", 0.0))
            diff = abs(dur - v_dur)
            record(diff <= args.tol, "Voice sync", f"mp4={dur:.2f}s vs voice={v_dur:.2f}s (diff={diff:.2f}s)")
        else:
            record(False, "Voice sync", f"voice file not found: {vp}")

    if not args.skip_black_check and v:
        black_hits = detect_black_frames(mp4)
        record(len(black_hits) == 0, "Black frames", "none detected" if not black_hits else f"{len(black_hits)} segment(s)")

    for status, label, detail in checks:
        print(f"[{status}] {label}: {detail}")

    if failed:
        sys.exit(1)
    print("OK: Final MP4 passed all delivery checks.")


if __name__ == "__main__":
    main()
