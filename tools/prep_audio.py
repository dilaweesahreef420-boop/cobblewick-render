# python3 tools/prep_audio.py <APP>
# From <APP>/audio/voice_clean.mp3 + <APP>/words.json (word timestamps) [+ optional <APP>/script.txt for exact spelling] writes:
#   <APP>/web/words.js   export const WORDS = [["word", start], ...]        (word-timed acting / cuts)
#   <APP>/web/energy.js  export const ENERGY = [...] (one value per 1/30 s, 0..1), ONSET = [...] (stressed-word times)
#   <APP>/captions.ass   word-by-word pop captions (burned in at the end)
#   <APP>/frames.txt     number of frames at 30 fps
# words.json: [{"w": "He", "s": 0.0, "e": 0.34}, ...]  (tools/transcribe.py or the transcribe GitHub workflow make it)
import json, sys, re, subprocess, os, numpy as np
app = sys.argv[1]; FPS = 30
W = json.load(open(f'{app}/words.json'))
if os.path.exists(f'{app}/script.txt'):   # restore exact spelling / punctuation from the script when the counts match
    sw = open(f'{app}/script.txt').read().split()
    if len(sw) == len(W): W = [{**w, 'w': s} for w, s in zip(W, sw)]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f'{app}/audio/voice_clean.mp3', '-ac', '1', '-ar', '16000', '-f', 's16le', '-'], capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768; dur = len(a) / 16000; n = int(np.ceil(dur * FPS)); hop = 16000 // FPS
rms = np.array([np.sqrt(np.mean(a[i * hop:(i + 1) * hop] ** 2) + 1e-12) for i in range(n)]); rms = np.convolve(rms, [0.25, 0.5, 0.25], mode='same')
e = np.clip(rms / (np.percentile(rms, 96) + 1e-9), 0, 1); e[e < 0.04] = 0
onset = [round(w['s'], 2) for w in W if e[min(n - 1, int(w['s'] * FPS)):min(n, int(w['s'] * FPS) + 6)].max(initial=0) > 0.8]
os.makedirs(f'{app}/web', exist_ok=True)
open(f'{app}/web/words.js', 'w').write('export const WORDS=' + json.dumps([[w['w'], round(w['s'], 2)] for w in W]) + ';\n')
open(f'{app}/web/energy.js', 'w').write('export const ENERGY=' + json.dumps([round(float(x), 3) for x in e]) + ';\nexport const ONSET=' + json.dumps(onset) + ';\n')
open(f'{app}/frames.txt', 'w').write(str(n))
ts = lambda t: f'{int(t // 3600)}:{int(t % 3600 // 60):02d}:{t % 60:05.2f}'
head = """[Script Info]
ScriptType: v4.00+
PlayResX: 1080
PlayResY: 1920
WrapStyle: 2

[V4+ Styles]
Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding
Style: W,DejaVu Sans,92,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,9,3,5,40,40,0,1

[Events]
Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text
"""
ev = []
for i, w in enumerate(W):
    s = w['s']; t1 = W[i + 1]['s'] if i + 1 < len(W) else min(dur, w['e'] + 0.4)
    ev.append(f"Dialogue: 0,{ts(s)},{ts(max(t1, s + 0.08))},W,,0,0,0,,{{\\pos(540,1330)\\fscx118\\fscy118\\t(0,90,\\fscx100\\fscy100)}}{w['w']}")
open(f'{app}/captions.ass', 'w').write(head + '\n'.join(ev) + '\n')
print(f'{app}: {len(W)} words, {dur:.2f} s, {n} frames, {len(onset)} stressed words')
