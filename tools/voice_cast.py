#!/usr/bin/env python3
"""Speaker-split voiceover builder using Gemini TTS (v1beta) or pre-recorded stems.

Supports English (en-US), Filipino / Tagalog (fil-PH), and Taglish (fil-PH).
Separates off-screen NARRATOR audio from on-screen 2D character dialogue so 2D characters
NEVER lip-sync to the narrator. Outputs:
  - voice.wav                    (stitched master voiceover)
  - work/stems/narrator.wav      (isolated time-aligned narrator stem)
  - work/stems/char_<id>.wav     (isolated time-aligned stem per 2D character)
  - work/speakers.json           (exact turn timestamps + frame ranges + language metadata)
  - work/script_clean.txt        (plain spoken text with speaker tags & [style] stripped)

Script format (script.txt):
  NARRATOR [warm, curious]: Noong 1999, nawalan ng spacecraft ang NASA dahil sa simpleng maling yunit.
  ENGINEER [panicked, fast]: Teka—naka-pounds pala 'yung numero ng thruster!
  NARRATOR: Walang nag-check ng conversion table.

Usage:
  python3 voice_cast.py script.txt [--lang fil-PH] [--out voice.wav] [--work work]
                        [--model gemini-3.8-flash-tts]
                        [--voice narrator=Puck --voice engineer=Kore]
                        [--default-style "Natural conversational Filipino storyteller"]
                        [--gap 0.28] [--speaker-gap 0.36]
  # Offline mode using pre-recorded or chat-native Gemini TTS turn clips:
  python3 voice_cast.py --from-manifest work/cast_manifest.json [--lang fil-PH] [--out voice.wav] [--work work]
"""
import argparse
import base64
import io
import json
import os
import re
import subprocess
import sys
import wave
import numpy as np

SR = 24000
DEFAULT_VOICES = [
    "Kore", "Puck", "Charon", "Fenrir", "Aoede",
    "Orus", "Zephyr", "Leda", "Algenib", "Achird",
]
FILIPINO_VOICES = [
    "Puck", "Kore", "Zephyr", "Charon", "Fenrir",
    "Aoede", "Leda", "Orus", "Algenib", "Achird",
]
LANG_ALIASES = {
    "en": "en-US",
    "en-us": "en-US",
    "english": "en-US",
    "fil": "fil-PH",
    "fil-ph": "fil-PH",
    "tl": "fil-PH",
    "tl-ph": "fil-PH",
    "tagalog": "fil-PH",
    "filipino": "fil-PH",
    "taglish": "fil-PH",
}
LANG_STYLE_DEFAULTS = {
    "fil-PH": (
        "Natural, expressive Filipino storyteller speaking conversational Manila Tagalog "
        "with crisp pronunciation, warm vocal smile, and lively short-form pacing"
    ),
}
TAG_RE = re.compile(r"^\s*([A-Za-z][A-Za-z0-9_-]{0,24})(?:\s*\[([^\]]+)\])?\s*:\s*(.+?)\s*$")


def norm_id(name):
    return re.sub(r"[^a-z0-9_]+", "_", name.strip().lower()).strip("_") or "narrator"


def norm_lang(lang):
    key = (lang or "en-US").strip().lower()
    return LANG_ALIASES.get(key, (lang or "en-US").strip())


def parse_script(path, narrator_id="narrator"):
    turns = []
    cur_spk = narrator_id
    cur_style = ""
    with open(path, encoding="utf-8") as fp:
        for raw in fp:
            line = raw.strip()
            if not line or line.startswith("#"):
                continue
            m = TAG_RE.match(line)
            if m:
                spk = norm_id(m.group(1))
                style = (m.group(2) or "").strip()
                text = m.group(3).strip().strip('"').strip("“”")
                cur_spk, cur_style = spk, style
            else:
                spk, style, text = cur_spk, cur_style, line.strip('"').strip("“”")
            if text:
                turns.append({
                    "speaker": spk,
                    "is_narrator": spk == narrator_id,
                    "style": style,
                    "text": text,
                })
    return turns


def decode_audio_to_f32(raw_bytes):
    """Decode WAV (RIFF) or raw 24kHz 16-bit mono PCM (audio/l16) to float32 @ SR."""
    if raw_bytes[:4] == b"RIFF":
        with wave.open(io.BytesIO(raw_bytes), "rb") as wf:
            ch = wf.getnchannels()
            sw = wf.getsampwidth()
            sr = wf.getframerate()
            pcm = wf.readframes(wf.getnframes())
        if sw == 2:
            arr = np.frombuffer(pcm, dtype="<i2").astype(np.float32) / 32768.0
        else:
            arr = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768.0
        if ch > 1:
            arr = arr.reshape(-1, ch).mean(axis=1)
        if sr != SR:
            n_out = max(1, int(round(len(arr) * SR / sr)))
            arr = np.interp(np.linspace(0, len(arr) - 1, n_out), np.arange(len(arr)), arr).astype(np.float32)
        return arr
    return np.frombuffer(raw_bytes, dtype="<i2").astype(np.float32) / 32768.0


def load_audio_file(path):
    raw = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", path, "-ac", "1", "-ar", str(SR), "-f", "f32le", "-"],
        capture_output=True, check=True,
    ).stdout
    return np.frombuffer(raw, np.float32).copy()


def trim_silence(x, thresh=0.004, pad_s=0.03):
    if len(x) == 0:
        return x
    idx = np.where(np.abs(x) > thresh)[0]
    if len(idx) == 0:
        return x
    pad = int(pad_s * SR)
    a = max(0, int(idx[0]) - pad)
    b = min(len(x), int(idx[-1]) + pad)
    return x[a:b]


def write_wav(path, x):
    os.makedirs(os.path.dirname(path) or ".", exist_ok=True)
    pcm = (np.clip(x, -1.0, 1.0) * 32767.0).astype("<i2")
    with wave.open(path, "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SR)
        wf.writeframes(pcm.tobytes())


def extract_interaction_audio(interaction):
    out_audio = getattr(interaction, "output_audio", None)
    if out_audio and getattr(out_audio, "data", None):
        return base64.b64decode(out_audio.data)
    for step in getattr(interaction, "steps", []) or []:
        for item in getattr(step, "content", []) or []:
            if getattr(item, "type", None) == "audio" and getattr(item, "data", None):
                return base64.b64decode(item.data)
    raise RuntimeError("No audio returned by Gemini TTS interaction.")


def build_effective_style(turn_style, lang_code, default_style=""):
    base = default_style.strip() or LANG_STYLE_DEFAULTS.get(lang_code, "")
    if turn_style and base:
        return f"{base}. Delivery for this line: {turn_style}"
    return turn_style or base


def synth_turn(client, model, text, voice, style="", lang_code="en-US"):
    ann = {"type": "speech_metadata"}
    if style:
        ann["style"] = style
    if lang_code and lang_code != "en-US":
        ann["language_code"] = lang_code
    interaction = client.interactions.create(
        model=model,
        input=[{
            "type": "user_input",
            "content": [{
                "type": "text",
                "text": text,
                "annotations": [ann],
            }],
        }],
        response_format={"type": "audio"},
        generation_config={"speech_config": [{"voice": voice}]},
    )
    return decode_audio_to_f32(extract_interaction_audio(interaction))


def main():
    p = argparse.ArgumentParser(description="Speaker-split TTS & stem builder (Narrator vs 2D Characters)")
    p.add_argument("script", nargs="?", help="Speaker-tagged script.txt")
    p.add_argument("--from-manifest", dest="manifest", default=None,
                   help="Offline JSON list of {speaker, audio, text?, is_narrator?} turns")
    p.add_argument("--lang", default="en-US",
                   help="BCP-47 language or alias (e.g. en-US, fil-PH, tl, tagalog, taglish)")
    p.add_argument("--default-style", default="",
                   help="Base Director's Notes / style prompt applied to all turns")
    p.add_argument("--out", default="voice.wav", help="Stitched master voiceover WAV")
    p.add_argument("--work", default="work", help="Working directory for stems & speakers.json")
    p.add_argument("--model", default="gemini-3.8-flash-tts",
                   choices=["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"])
    p.add_argument("--narrator-id", default="narrator", help="Speaker ID treated as off-screen narrator")
    p.add_argument("--voice", action="append", default=[],
                   help="Speaker voice mapping, e.g. --voice narrator=Puck --voice engineer=Kore")
    p.add_argument("--gap", type=float, default=0.26, help="Pause (s) between same-speaker turns")
    p.add_argument("--speaker-gap", type=float, default=0.36, help="Pause (s) on speaker switch")
    p.add_argument("--fps", type=int, default=30)
    args = p.parse_args()

    lang_code = norm_lang(args.lang)
    narrator_id = norm_id(args.narrator_id)
    voice_map = {}
    for item in args.voice:
        if "=" in item:
            k, v = item.split("=", 1)
            voice_map[norm_id(k)] = v.strip()

    if args.manifest:
        raw_turns = json.load(open(args.manifest, encoding="utf-8"))
        turns = []
        clips = []
        for idx, t in enumerate(raw_turns):
            spk = norm_id(t.get("speaker", narrator_id))
            is_narr = bool(t.get("is_narrator", spk == narrator_id))
            clips.append(trim_silence(load_audio_file(t["audio"])))
            turns.append({
                "speaker": spk,
                "is_narrator": is_narr,
                "style": t.get("style", ""),
                "text": t.get("text", ""),
            })
    else:
        if not args.script:
            p.error("Provide script.txt or --from-manifest work/cast_manifest.json")
        if not os.environ.get("GEMINI_API_KEY"):
            print("ERROR: GEMINI_API_KEY is not set. Set it for Gemini TTS or use --from-manifest.", file=sys.stderr)
            sys.exit(2)
        turns = parse_script(args.script, narrator_id=narrator_id)
        if not turns:
            print("ERROR: No spoken lines found in script.", file=sys.stderr)
            sys.exit(1)

        pool = FILIPINO_VOICES if lang_code == "fil-PH" else DEFAULT_VOICES
        used = set(voice_map.values())
        for t in turns:
            spk = t["speaker"]
            if spk not in voice_map:
                pick = next((v for v in pool if v not in used), pool[len(voice_map) % len(pool)])
                voice_map[spk] = pick
                used.add(pick)

        from google import genai
        client = genai.Client(http_options={"api_version": "v1beta"})
        clips = []
        for idx, t in enumerate(turns):
            vname = voice_map[t["speaker"]]
            eff_style = build_effective_style(t["style"], lang_code, args.default_style)
            print(f"[{idx+1}/{len(turns)}] [{lang_code}] {t['speaker']} ({vname}): {t['text'][:60]}", flush=True)
            clips.append(trim_silence(synth_turn(client, args.model, t["text"], vname, eff_style, lang_code)))

    offsets = []
    cur = 0.08
    prev_spk = None
    for t, clip in zip(turns, clips):
        if prev_spk is not None:
            cur += args.speaker_gap if t["speaker"] != prev_spk else args.gap
        s = cur
        e = cur + len(clip) / SR
        offsets.append((s, e))
        cur = e
        prev_spk = t["speaker"]

    total_dur = cur + 0.12
    total_samples = int(round(total_dur * SR))
    master = np.zeros(total_samples, dtype=np.float32)
    speakers_seen = sorted({t["speaker"] for t in turns})
    stems_buf = {spk: np.zeros(total_samples, dtype=np.float32) for spk in speakers_seen}

    turn_records = []
    for t, clip, (s, e) in zip(turns, clips, offsets):
        i0 = int(round(s * SR))
        i1 = min(total_samples, i0 + len(clip))
        seg = clip[: i1 - i0]
        master[i0:i1] += seg
        stems_buf[t["speaker"]][i0:i1] += seg
        turn_records.append({
            "speaker": t["speaker"],
            "is_narrator": t["is_narrator"],
            "s": round(s, 3),
            "e": round(e, 3),
            "f0": int(round(s * args.fps)),
            "f1": int(round(e * args.fps)),
            "text": t["text"],
        })

    stems_dir = os.path.join(args.work, "stems")
    os.makedirs(stems_dir, exist_ok=True)
    stem_paths = {}
    for spk, buf in stems_buf.items():
        fname = "narrator.wav" if spk == narrator_id else f"char_{spk}.wav"
        spath = os.path.join(stems_dir, fname)
        write_wav(spath, buf)
        stem_paths[spk] = spath

    write_wav(args.out, master)
    clean_path = os.path.join(args.work, "script_clean.txt")
    with open(clean_path, "w", encoding="utf-8") as fp:
        fp.write("\n".join(t["text"] for t in turns if t["text"]) + "\n")

    characters = [spk for spk in speakers_seen if spk != narrator_id]
    meta = {
        "fps": args.fps,
        "language": lang_code,
        "duration": round(total_dur, 3),
        "narrator_id": narrator_id,
        "characters": characters,
        "voices": voice_map,
        "stems": stem_paths,
        "turns": turn_records,
    }
    spk_json = os.path.join(args.work, "speakers.json")
    with open(spk_json, "w", encoding="utf-8") as fp:
        json.dump(meta, fp, indent=2, ensure_ascii=False)

    print(f"Wrote {args.out} ({total_dur:.2f}s, lang={lang_code}), {spk_json}, {clean_path}, and {len(stem_paths)} stems: {list(stem_paths.values())}")


if __name__ == "__main__":
    main()
