#!/bin/bash
# bash tools/finish.sh <APP> <raw.mp4> <sfx_folder>   -> <APP>/out/<APP>_final.mp4
# Puts the user's SFX on their cue times (<APP>/sfx_cues.json, matched by file name), ducks them under the voice, then -14 LUFS (Shorts/Reels/TikTok level).
set -e; APP=$1; RAW=$2; SFX=$3; mkdir -p $APP/out
python3 -I tools/mix_sfx.py "$SFX" "$RAW" $APP/out/${APP}_sfx.mp4 $APP/sfx_cues.json
ffmpeg -v error -y -i $APP/out/${APP}_sfx.mp4 -c:v copy -af loudnorm=I=-14:TP=-1.5:LRA=11 -ar 48000 -c:a aac -b:a 192k $APP/out/${APP}_final.mp4
echo "FINAL $APP/out/${APP}_final.mp4"
