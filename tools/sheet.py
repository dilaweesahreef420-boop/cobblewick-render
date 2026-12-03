# python3 tools/sheet.py <stills_dir> <out.jpg> [per_row=8]   -> contact sheet of f00012.jpg ... with frame + time labels (LOOK at it before rendering)
import sys, glob
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]; per = int(sys.argv[3]) if len(sys.argv) > 3 else 8; fs = sorted(glob.glob(f'{d}/f*.jpg')); ims = [Image.open(f) for f in fs]
w, h = ims[0].size; rows = (len(ims) + per - 1) // per; S = Image.new('RGB', (w * min(per, len(ims)), (h + 28) * rows), 'white'); g = ImageDraw.Draw(S)
for i, (f, im) in enumerate(zip(fs, ims)): x, y = (i % per) * w, (i // per) * (h + 28); S.paste(im, (x, y + 28)); fr = int(f.split('/')[-1][1:6]); g.text((x + 6, y + 6), f'{fr}  t={fr / 30:.2f}', fill='black')
S.save(out, quality=85); print(out, len(ims), 'stills')
