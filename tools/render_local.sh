#!/bin/bash
# bash tools/render_local.sh <APP> [workers=3] [tier=good|final]   -> <APP>/out/<APP>_raw.mp4  (picture + voice + captions, no SFX yet)
# Renders on THIS machine (CPU/software GL): ~6-10 s per frame per worker at 'good'. Prefer the GitHub workflow (20 machines) for full videos.
set -e; APP=$1; W=${2:-3}; TIER=${3:-$(cat $APP/tier.txt 2>/dev/null || echo good)}; N=$(cat $APP/frames.txt); SEG=$APP/out/seg; mkdir -p $SEG
C=$(( (N + W * 60 - 1) / (W * 60) * 60 ))
for w in $(seq 0 $((W - 1))); do a=$((w * C)); b=$((a + C)); [ $b -gt $N ] && b=$N; [ $a -lt $N ] && APP=$APP node $APP/tools/par_render_mb.cjs $TIER $a $b $SEG > $SEG/w$w.log 2>&1 & done; wait
ls $SEG/0*.mp4 | grep -v part | sort | sed "s|^|file '$PWD/|; s|$|'|" > $SEG/list.txt
ffmpeg -v error -y -f concat -safe 0 -i $SEG/list.txt -i $APP/audio/voice_clean.mp3 -vf "unsharp=5:5:0.5,ass=$APP/captions.ass" -map 0:v -map 1:a -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -c:a aac -b:a 192k -shortest $APP/out/${APP}_raw.mp4
echo "DONE $APP/out/${APP}_raw.mp4"
