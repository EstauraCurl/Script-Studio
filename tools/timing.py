#!/usr/bin/env python3
"""Word timings for a voiceover -> words.json + phrases.json.

Supports English (en), Filipino / Tagalog (fil / fil-PH / tl), and Taglish.

Usage:
  python3 tools/timing.py voice.wav [script.txt] [--out work/] [--lang fil-PH] [--vocab "Maynila,Eratosthenes"]

Priority:
1. Gemini Transcribe 1 (gemini-transcribe-1, v1beta) when GEMINI_API_KEY and google-genai are available.
2. faster-whisper or openai-whisper if importable locally (uses multilingual 'base' for non-English).
3. Silence-aligned DP using the script text (ffmpeg silencedetect + language-aware syllable alignment).
"""
import json, re, subprocess, sys, os, unicodedata

FILIPINO_LANGS = {"fil", "fil-ph", "tl", "tl-ph", "tagalog", "filipino", "taglish"}
_FIL_VOWELS = set("aeiou")


def _is_filipino(lang):
    return (lang or "en").strip().lower() in FILIPINO_LANGS


def _strip_accents(s):
    return "".join(ch for ch in unicodedata.normalize("NFD", s) if unicodedata.category(ch) != "Mn")


def _syll_part_fil(p):
    """Tagalog/Filipino syllable counter: every vowel nucleus is pronounced (e.g. grabe=2, tao=2, babae=3, totoo=3)."""
    p = re.sub(r"[^a-z0-9]", "", _strip_accents(p.lower()))
    if not p:
        return 1
    if p.isdigit():
        return max(1, len(p))
    # Count vowel runs; in Tagalog/Filipino adjacent vowels (ao, ae, ea, io, ia, oa, oo, aa, uu, ii, ua, ue, uo)
    # are pronounced as separate syllables (hiatus), while standard consonant+vowel nuclei each count as 1.
    n = sum(1 for ch in p if ch in _FIL_VOWELS)
    # Common Tagalog/Spanish-loan diphthongs/glides like 'ie'/'ue'/'ua' after c/g/q or 'ng' stay well-approximated
    if n == 0:
        return 1
    return max(1, n)


def _syll_part_en(p):
    p = re.sub(r"[^a-z0-9]", "", _strip_accents(p.lower()))
    if not p:
        return 1
    if p.isdigit():
        return max(1, len(p))
    v = re.findall(r"[aeiouy]+", p)
    n = len(v)
    if p.endswith("e") and n > 1 and not p.endswith("le"):
        n -= 1
    return max(1, n)


def syll(w, lang="en"):
    parts = [p for p in re.split(r"[-/']", w) if re.sub(r"[^a-zA-Z0-9\u00C0-\u024F]", "", p)]
    if not parts:
        return 1
    fn = _syll_part_fil if _is_filipino(lang) else _syll_part_en
    return sum(fn(p) for p in parts)


def duration(path):
    return float(subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
        capture_output=True, text=True, check=True,
    ).stdout)


def speech_segments(path, db=-34, mind=0.10):
    err = subprocess.run(
        ["ffmpeg", "-i", path, "-af", f"silencedetect=n={db}dB:d={mind}", "-f", "null", "-"],
        capture_output=True, text=True,
    ).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    D = duration(path); segs = []; cur = 0.0
    for s, e in zip(starts, ends + [D] * (len(starts) - len(ends))):
        if s - cur > 0.07:
            segs.append([cur, s])
        cur = e
    if D - cur > 0.07:
        segs.append([cur, D])
    return segs, D


def _parse_offset(val):
    if val is None: return 0.0
    if isinstance(val, (int, float)): return float(val)
    return float(str(val).rstrip("s"))


def gemini_transcribe_words(path, vocab=None):
    if not os.environ.get("GEMINI_API_KEY"):
        return None
    try:
        from google import genai
        client = genai.Client(http_options={"api_version": "v1beta"})
        audio_file = client.files.upload(file=path)
        tcfg = {
            "mode": {"type": "verbatim", "timestamp_granularities": ["word"]},
        }
        if vocab:
            tcfg["custom_vocabulary"] = vocab[:1000]
        interaction = client.interactions.create(
            model="gemini-transcribe-1",
            input=[{"type": "audio", "uri": audio_file.uri, "mime_type": audio_file.mime_type}],
            generation_config={"transcription_config": tcfg},
        )
        words = []
        for step in getattr(interaction, "steps", []) or []:
            for item in getattr(step, "content", []) or []:
                text = getattr(item, "text", None)
                winfo = getattr(item, "word_info", None)
                if not text or not winfo:
                    continue
                b = text.encode("utf-8")
                for w in winfo:
                    si = getattr(w, "start_index", None)
                    ei = getattr(w, "end_index", None)
                    so = getattr(w, "start_offset", None)
                    eo = getattr(w, "end_offset", None)
                    if si is None or ei is None or so is None or eo is None:
                        continue
                    tok = b[si:ei].decode("utf-8", errors="ignore").strip()
                    if tok:
                        words.append({"w": tok, "s": round(_parse_offset(so), 3), "e": round(_parse_offset(eo), 3)})
        return words or None
    except Exception:
        return None


def whisper_words(path, lang="en"):
    is_fil = _is_filipino(lang)
    model_name = "base" if is_fil or (lang and not lang.lower().startswith("en")) else "base.en"
    w_lang = "tl" if is_fil else (lang.split("-")[0].lower() if lang else "en")
    try:
        from faster_whisper import WhisperModel
        m = WhisperModel(model_name, compute_type="int8")
        kwargs = {"word_timestamps": True}
        if model_name == "base":
            kwargs["language"] = w_lang
        segs, _ = m.transcribe(path, **kwargs)
        return [{"w": w.word.strip(), "s": round(w.start, 3), "e": round(w.end, 3)} for s in segs for w in s.words]
    except Exception:
        pass
    try:
        import whisper
        kwargs = {"word_timestamps": True}
        if model_name == "base":
            kwargs["language"] = w_lang
        r = whisper.load_model(model_name).transcribe(path, **kwargs)
        return [{"w": w["word"].strip(), "s": round(w["start"], 3), "e": round(w["end"], 3)} for s in r["segments"] for w in s["words"]]
    except Exception:
        return None


def align(script, segs, lang="en"):
    raw = re.findall(r"[^,.;:!?]+[,.;:!?\"”']*", script.replace("\n", " "))
    phrases = [p.strip() for p in raw if p.strip()]
    P, S = len(phrases), len(segs)
    syl = [sum(syll(w, lang=lang) for w in p.split()) for p in phrases]
    tot_syl = sum(syl); tot_dur = sum(e - s for s, e in segs); rate = tot_syl / max(tot_dur, 0.1)
    import functools
    INF = 1e9

    @functools.lru_cache(None)
    def best(i, j):
        if i == P and j == S: return (0.0, ())
        if i == P or j == S: return (INF, ())
        out = (INF, ())
        for k in range(i + 1, min(P, i + 4) + 1):
            for l in range(j + 1, min(S, j + 4) + 1):
                if k - i > 1 and l - j > 1: continue
                d = segs[l - 1][1] - segs[j][0]; s_ = sum(syl[i:k]) / rate
                cost = (d - s_) ** 2 / max(d, 0.3)
                cost += sum(0.45 for m in range(i, k - 1) if re.search(r"[.!?][\"”']?$", phrases[m]))
                cost += sum(1.8 * (segs[m + 1][0] - segs[m][1]) for m in range(j, l - 1))
                sub = best(k, l)
                if sub[0] + cost < out[0]: out = (sub[0] + cost, ((i, k, j, l),) + sub[1])
        return out

    cost, plan = best(0, 0)
    words, phr = [], []
    for i, k, j, l in plan:
        a, b = segs[j][0], segs[l - 1][1]
        text = " ".join(phrases[i:k]); ws = text.split(); sy = [syll(w, lang=lang) for w in ws]; T = sum(sy); t = a
        phr.append({"text": text, "s": round(a, 3), "e": round(b, 3)})
        for w, s_ in zip(ws, sy):
            d = (b - a) * s_ / T; words.append({"w": w, "s": round(t, 3), "e": round(t + d, 3)}); t += d
    return words, phr, cost


if __name__ == "__main__":
    out = sys.argv[sys.argv.index("--out") + 1] if "--out" in sys.argv else "."
    lang = sys.argv[sys.argv.index("--lang") + 1] if "--lang" in sys.argv else "en"
    vocab_raw = sys.argv[sys.argv.index("--vocab") + 1] if "--vocab" in sys.argv else ""
    vocab = [v.strip() for v in vocab_raw.split(",") if v.strip()]
    skip = set()
    for flag in ("--out", "--vocab", "--lang"):
        if flag in sys.argv:
            idx = sys.argv.index(flag)
            skip.update([idx, idx + 1])
    args = [a for i, a in enumerate(sys.argv[1:], 1) if i not in skip and not a.startswith("--")]
    os.makedirs(out, exist_ok=True)
    audio = args[0]
    script = open(args[1], encoding="utf-8").read() if len(args) > 1 and os.path.exists(args[1]) else (args[1] if len(args) > 1 else None)
    segs, D = speech_segments(audio)

    words = gemini_transcribe_words(audio, vocab=vocab)
    src = "gemini-transcribe-1"
    if not words:
        words = whisper_words(audio, lang=lang)
        src = f"whisper ({lang})"
    if words:
        phr = []; cur = []
        for w in words:
            cur.append(w)
            if re.search(r"[,.;:!?]$", w["w"]):
                phr.append({"text": " ".join(x["w"] for x in cur), "s": cur[0]["s"], "e": cur[-1]["e"]})
                cur = []
        if cur:
            phr.append({"text": " ".join(x["w"] for x in cur), "s": cur[0]["s"], "e": cur[-1]["e"]})
    elif script:
        words, phr, cost = align(script, segs, lang=lang)
        src = f"silence-align-{lang} (cost {cost:.2f})"
    else:
        print("NO_ASR: no gemini-transcribe-1/whisper available and no script given. Ask the user for the script text.")
        sys.exit(2)

    with open(os.path.join(out, "words.json"), "w", encoding="utf-8") as fp:
        json.dump(words, fp, indent=1, ensure_ascii=False)
    with open(os.path.join(out, "phrases.json"), "w", encoding="utf-8") as fp:
        json.dump({"duration": D, "frames30": int(round(D * 30)), "language": lang, "source": src, "segments": segs, "phrases": phr}, fp, indent=1, ensure_ascii=False)
    print(f"source={src} lang={lang} duration={D:.2f}s frames={int(round(D * 30))}")
    for p in phr:
        print(f"{p['s']:6.2f}-{p['e']:6.2f}  f{int(p['s']*30):4d}-{int(p['e']*30):4d}  {p['text']}")
