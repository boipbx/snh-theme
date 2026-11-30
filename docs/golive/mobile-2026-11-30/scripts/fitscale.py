# Per-image fit scale for the theme (snippets/snh-clean-fit.liquid): how much each clean file can be scaled (about its
# centre) so the SOLID product's long side fills the box, without any solid product pixel leaving the file's frame.
#  cut-outs (img/out/<id>.png): solid = alpha > 160
#  frame-only crops (img/crop/<id>.webp): content = pixels > 40 away from the crop's own background colour
import json, os, numpy as np
from PIL import Image
R = json.load(open('review.json'))['passed']; C = json.load(open('crop_review.json'))['passed']
out = {}
def fit(mask):
    ys, xs = np.where(mask)
    if len(xs) < 50: return None
    H, W = mask.shape
    x0, x1, y0, y1 = xs.min() / W, (xs.max() + 1) / W, ys.min() / H, (ys.max() + 1) / H
    long = max(x1 - x0, y1 - y0)
    sc = min(1 / long, 1.6)                          # centred solid product's long side -> 100% of the box
    tx, ty = .5 - (x0 + x1) / 2, .5 - (y0 + y1) / 2  # move the solid product's centre to the middle
    return f"{round(sc, 2)}|{round(tx * 100, 1)}|{round(ty * 100, 1)}"
for m in R:
    a = np.asarray(Image.open(f'img/out/{m}.png').split()[3]); f = fit(a > 160)
    if f: out['clean-' + m] = f
for m in C:
    im = Image.open(f'img/crop/{m}.webp').convert('RGB'); im.thumbnail((500, 500)); a = np.asarray(im).astype(int)
    bg = np.array(json.load(open(f'img/crop/{m}.json'))['bg']); f = fit(np.abs(a - bg).sum(-1) > 40)
    if f: out['clean-f-' + m] = f
vals = sorted(float(v.split('|')[0]) for v in out.values()); print(len(out), 'median', vals[len(vals) // 2], 'min', vals[0], 'max', vals[-1])
s = ','.join(f'{k}:{v}' for k, v in out.items())
open('cwt/snippets/snh-clean-fit.liquid', 'w').write(
    "{%- comment -%} 30 Nov (mobile round): per-image fit scale for clean files (measured: solid product bounding box; "
    "scripts in docs/golive/mobile-2026-11-30). Key = file name without extension. Used by snh-v2-card + snh-product. "
    "{%- endcomment -%}," + s + ",")
print(os.path.getsize('cwt/snippets/snh-clean-fit.liquid'))
