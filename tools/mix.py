#!/usr/bin/env python3
"""Gated-RMS level-locked mixer: music at 50% (-6 dB) of voice, SFX <= 50% with peaks capped at 0.7x voice peak
and a gentle 3.8 kHz low-pass de-harshing filter on SFX so noise bursts never sound hissy over speech.

Usage: python3 mix.py voice.wav music.wav sfx.wav [out.wav]
"""
import subprocess, sys, wave
import numpy as np

SR = 48000


def load_mono(path, length=None, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path]
    if af:
        cmd += ["-af", af]
    cmd += ["-ac", "1", "-ar", str(SR), "-f", "f32le", "-"]
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    x = np.frombuffer(raw, np.float32).copy()
    if length is not None:
        out = np.zeros(length, np.float32)
        out[: min(length, len(x))] = x[:length]
        return out
    return x


def gated_rms(x, frame_ms=50, gate_db=-30.0):
    n = int(SR * frame_ms / 1000)
    m = len(x) // n
    if m == 0:
        return float(np.sqrt(np.mean(x ** 2)) + 1e-12)
    frames = x[: m * n].reshape(m, n)
    rms = np.sqrt(np.mean(frames ** 2, axis=1) + 1e-12)
    thresh = np.max(rms) * (10 ** (gate_db / 20.0))
    active = rms[rms >= thresh]
    return float(np.sqrt(np.mean(active ** 2))) if len(active) else float(np.sqrt(np.mean(rms ** 2)))


def main():
    v_path, m_path, s_path = sys.argv[1], sys.argv[2], sys.argv[3]
    out_path = sys.argv[4] if len(sys.argv) > 4 else "mix_raw.wav"

    voice = load_mono(v_path)
    N = len(voice)
    music = load_mono(m_path, N)
    # Gentle 3.8 kHz low-pass on SFX warms up noise bursts (rockets, water, thrusters) so voice stays crystal clear
    sfx = load_mono(s_path, N, af="lowpass=f=3800:p=1")

    v_rms = gated_rms(voice)
    v_peak = float(np.max(np.abs(voice))) + 1e-9
    m_rms = gated_rms(music)
    s_rms = gated_rms(sfx)

    music_scaled = music * (0.50 * v_rms / max(m_rms, 1e-9))
    sfx_scaled = sfx * (0.45 * v_rms / max(s_rms, 1e-9))
    cap = 0.70 * v_peak
    sfx_scaled = np.where(np.abs(sfx_scaled) > cap, np.sign(sfx_scaled) * cap, sfx_scaled)

    m_db = 20 * np.log10(gated_rms(music_scaled) / v_rms)
    s_db = 20 * np.log10(gated_rms(sfx_scaled) / v_rms)
    print(f"Voice gated RMS: {v_rms:.4f} | Peak: {v_peak:.4f}")
    print(f"Music vs Voice: {m_db:+.2f} dB (target -6.00 dB)")
    print(f"SFX   vs Voice: {s_db:+.2f} dB (target <= -6.00 dB, peak {np.max(np.abs(sfx_scaled)):.4f} <= {cap:.4f})")

    mix = voice + music_scaled + sfx_scaled
    peak = float(np.max(np.abs(mix)))
    if peak > 0.95:
        mix = mix * (0.95 / peak)
    fade = int(0.03 * SR)
    mix[-fade:] *= np.linspace(1, 0, fade)

    pcm = (np.clip(mix, -1, 1) * 32767).astype(np.int16)
    with wave.open(out_path, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    print(f"Wrote {out_path} ({len(pcm) / SR:.2f}s)")


if __name__ == "__main__":
    main()
