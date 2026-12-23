#!/usr/bin/env python3
"""Generate TikTok/Shorts-ready ASS captions from work/words.json (UTF-8 / Filipino-safe).

Usage: python3 captions.py work/words.json work/captions.ass [words_per_chunk=3] [max_chars=24]
"""
import json, sys


def fmt_ts(sec):
    h = int(sec // 3600)
    m = int((sec % 3600) // 60)
    s = sec % 60
    return f"{h}:{m:02d}:{s:05.2f}"


def clean_word(w):
    txt = w.replace("{", "").replace("}", "")
    if len(txt) > 15 and "-" in txt:
        txt = txt.replace("-", " ")
    return txt


def main():
    in_path = sys.argv[1]
    out_path = sys.argv[2]
    chunk_size = int(sys.argv[3]) if len(sys.argv) > 3 else 3
    max_chars = int(sys.argv[4]) if len(sys.argv) > 4 else 24
    with open(in_path, encoding="utf-8") as fp:
        words = json.load(fp)

    header = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: Default,DejaVu Sans,68,&H00FFFFFF,&H004CD2FF,&H00261724,&H80000000,-1,0,0,0,100,100,0,0,1,7,2,2,110,110,440,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
    lines = [header]
    i = 0
    while i < len(words):
        chunk = []
        char_len = 0
        while i < len(words) and len(chunk) < chunk_size:
            w = words[i]
            cw = clean_word(w["w"])
            if chunk and (char_len + 1 + len(cw) > max_chars):
                break
            chunk.append(w)
            char_len += (1 if len(chunk) > 1 else 0) + len(cw)
            i += 1
            if w["w"].endswith((".", "!", "?", ";")):
                break

        for active_idx, w in enumerate(chunk):
            t0 = fmt_ts(w["s"])
            t1 = fmt_ts(max(w["e"], w["s"] + 0.06))
            parts = []
            for j, cw_obj in enumerate(chunk):
                txt = clean_word(cw_obj["w"])
                if j == active_idx:
                    parts.append("{\\c&H004CD2FF&}" + txt + "{\\c&H00FFFFFF&}")
                else:
                    parts.append(txt)
            lines.append(f"Dialogue: 0,{t0},{t1},Default,,0,0,0,,{' '.join(parts)}\n")

    with open(out_path, "w", encoding="utf-8") as fp:
        fp.writelines(lines)
    print(f"Wrote {out_path} ({len(words)} words, max_chars={max_chars})")


if __name__ == "__main__":
    main()
