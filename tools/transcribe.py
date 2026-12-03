# python3 tools/transcribe.py <APP>   -> <APP>/words.json  (word timestamps of <APP>/audio/voice_clean.mp3)
# Needs: pip install faster-whisper   (if pip/model download is blocked, push the voice to the repo: the 'transcribe'
# GitHub workflow does the same and saves <APP>_words.json on the 'transcripts' branch — copy it to <APP>/words.json)
import json, sys
from faster_whisper import WhisperModel
app = sys.argv[1]; m = WhisperModel('small.en', device='cpu', compute_type='int8')
segs, _ = m.transcribe(f'{app}/audio/voice_clean.mp3', word_timestamps=True, language='en', beam_size=5)
words = [{'w': w.word.strip(), 's': round(w.start, 2), 'e': round(w.end, 2)} for s in segs for w in s.words]
json.dump(words, open(f'{app}/words.json', 'w'), indent=0); print(len(words), 'words ->', f'{app}/words.json')
