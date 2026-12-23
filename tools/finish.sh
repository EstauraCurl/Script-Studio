#!/usr/bin/env bash
# Encode frames + mix -> 1080x1920 30fps mp4, then QA.
# Usage: bash finish.sh "Title Of Short" [input_fps=30] [captions.ass]
set -e
T="${1:-short}"
INFPS="${2:-30}"
CAPS="${3:-}"
F="out/${T// /-}.mp4"
mkdir -p out

# Measure integrated loudness of mix_raw.wav and apply ONE linear gain to -14 LUFS + -1 dBFS peak limiter
LUFS=$(ffmpeg -i mix_raw.wav -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1 | awk '{print $2}')
GAIN=$(python3 -c "print(round(-14.0 - float('${LUFS:- -16.0}'), 2))")
echo "Measured mix_raw.wav: ${LUFS} LUFS -> linear gain ${GAIN} dB + -1 dBFS limiter"
ffmpeg -v error -y -i mix_raw.wav -af "volume=${GAIN}dB,alimiter=limit=-1dB:level=false" -ar 48000 -ac 2 mix.wav

VF="scale=1080:1920:flags=lanczos"
if [ -n "$CAPS" ] && [ -f "$CAPS" ]; then
  VF="${VF},ass=${CAPS}"
fi

ffmpeg -v error -y -framerate "$INFPS" -pattern_type glob -i 'frames/f*.jpg' -i mix.wav \
  -map 0:v:0 -map 1:a:0 \
  -vf "$VF" -r 30 \
  -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -shortest -movflags +faststart "$F"

DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$F")
ffprobe -v error -show_entries format=duration -show_entries stream=width,height,r_frame_rate -of compact "$F"
echo "--- QA (empty = no black/frozen spans)"
ffmpeg -i "$F" -vf "freezedetect=n=0.0005:d=0.4,blackdetect=d=0.05" -an -f null - 2>&1 | grep -E "freeze_start|black_start" || true
ffmpeg -i "$F" -af ebur128 -f null - 2>&1 | grep -E "^\s+I:" | tail -1

# Dynamic QA contact sheet fps so 30 tiles (6x5) always fill cleanly regardless of duration
QA_FPS=$(python3 -c "d=max(1.0, float('${DUR:-30}')); print(round(29.5 / d, 4))")
ffmpeg -v error -y -i "$F" -vf "fps=${QA_FPS},scale=180:-1,tile=6x5" -frames:v 1 out/qa_sheet.jpg
echo "$F"
