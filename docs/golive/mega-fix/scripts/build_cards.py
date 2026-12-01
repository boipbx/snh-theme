# MEGA FIX item 1: one pre-built 1200x1200 card image per card media (featured + each variant's media) of every
# active non-bundle product. No generative fill, no repaint, never upscale.
#  source priority: 1 passed cut-out (img/out/<id>.png)  2 passed frame-only crop (img/crop/<id>.webp)
#                   3 new frame-only crop from the original (same algorithm + gates)  4 frameless original on a plain
#                   studio background.  Else -> needs-photo.
#  compose: trim to the product box (alpha for cut-outs, background detection for crops/photos), scale DOWN only so
#  the long side is 960 px (80 %), centre exactly on white. Cut-outs get a soft baked contact shadow.
import json, os, sys, urllib.request, numpy as np
from PIL import Image, ImageFilter, ImageDraw
src = open('clean2.py').read(); exec(src[src.index('def orange_mask'):src.index('res = {}')])
inv = json.load(open('img/inventory2.json'))
CUT = set(json.load(open('review.json'))['passed']); CROP = set(json.load(open('crop_review.json'))['passed'])
CROP_REJ = json.load(open('crop_review.json'))['rejected']; CUT_REJ = json.load(open('review.json'))['rejected']
os.makedirs('img/card', exist_ok=True); os.makedirs('img/orig', exist_ok=True)
S, L = 1200, 960
def orig_path(mid, url):
    for e in ('png', 'jpg', 'jpeg', 'webp'):
        if os.path.exists(f'img/orig/{mid}.{e}'): return f'img/orig/{mid}.{e}'
    ext = url.split('?')[0].rsplit('.', 1)[-1].lower(); ext = ext if ext in ('png', 'jpg', 'jpeg', 'webp') else 'png'
    p = f'img/orig/{mid}.{ext}'; open(p, 'wb').write(urllib.request.urlopen(url, timeout=60).read()); return p
def place(prod, shadow):
    # canvas = long side / 0.8 (600..1200): the product always fills 80 % and is never enlarged; natively small packs
    # get a smaller canvas instead of an upscale (the card shows both at the same size on screen)
    w, h = prod.size; k = min(1.0, L / max(w, h))
    if k < 1: prod = prod.resize((round(w * k), round(h * k)), Image.LANCZOS); w, h = prod.size
    S = max(600, min(1200, round(max(w, h) / .8)))
    can = Image.new('RGBA', (S, S), (255, 255, 255, 255)); x, y = (S - w) // 2, (S - h) // 2
    if shadow:
        sh = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(sh)
        ew, eh = int(w * .78), max(10, int(h * .05)); cy = y + h - eh // 3
        d.ellipse([S // 2 - ew // 2, cy - eh // 2, S // 2 + ew // 2, cy + eh // 2], fill=(23, 19, 15, 70))
        can = Image.alpha_composite(can, sh.filter(ImageFilter.GaussianBlur(max(6, eh * .6))))
    can.alpha_composite(prod if prod.mode == 'RGBA' else prod.convert('RGBA'), (x, y))
    return can.convert('RGB'), max(w, h) / S
def content_box(rgb, bg, thr=70):
    # the product = pixels clearly off the crop's own background; rows/columns with only sparse hits (gradients,
    # vignettes, speckle) don't count
    a = np.asarray(rgb).astype(int); m = np.abs(a - np.array(bg)).sum(-1) > thr
    H, W = m.shape; rr = m.sum(1) > max(3, W * .02); cc = m.sum(0) > max(3, H * .02)
    ys = np.where(rr)[0]; xs = np.where(cc)[0]
    if len(xs) < 10 or len(ys) < 10: return None
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
def plain_border(a):
    H, W = a.shape[:2]; e = max(3, int(min(H, W) * .02))
    ring = np.concatenate([a[:e].reshape(-1, 3), a[-e:].reshape(-1, 3), a[:, :e].reshape(-1, 3), a[:, -e:].reshape(-1, 3)]).astype(int)
    return ring.std(0).max() < 12 and ring.mean() > 200, np.median(ring, 0)
jobs = []
for p in inv:
    if 'bundle' in (p['productType'] or '').lower(): continue
    media = {m['id']: m for m in p['media']['nodes'] if m.get('image')}
    ids = []
    if p['featuredMedia'] and p['featuredMedia']['id'] in media: ids.append(p['featuredMedia']['id'])
    for v in p['variants']['nodes']:
        for vm in v['media']['nodes']:
            if vm['id'] in media and vm['id'] not in ids: ids.append(vm['id'])
    for gid in ids: jobs.append((p['handle'], gid, media[gid]['image']['url']))
only = set(sys.argv[1:])
res = {}
for h, gid, url in jobs:
    mid = gid.split('/')[-1]
    if only and mid not in only: continue
    rep = {'handle': h, 'mid': mid}
    try:
        if mid in CUT:
            im = Image.open(f'img/out/{mid}.png').convert('RGBA'); al = np.asarray(im.split()[3])
            ys, xs = np.where(al > 40); prod = im.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
            out, fill = place(prod, True); rep['source'] = 'cutout'
        else:
            if mid in CROP: c = Image.open(f'img/crop/{mid}.webp').convert('RGB'); bg = json.load(open(f'img/crop/{mid}.json'))['bg']; rep['source'] = 'crop'
            else:
                o = Image.open(orig_path(mid, url)).convert('RGB'); a = np.asarray(o)
                box, _ = frame_crop(a)
                if box:
                    if mid in CROP_REJ or mid in CUT_REJ and mid in CROP_REJ: raise Exception('rejected before: ' + (CROP_REJ.get(mid) or ''))
                    c = o.crop(tuple(box)); bg = border_bg(np.asarray(c)); rep['source'] = 'new-crop'
                    om = orange_mask(np.asarray(c)); Hh, Ww = om.shape; e = int(min(Hh, Ww) * .12)
                    if max(om[:e].sum(1).max(), om[-e:].sum(1).max()) / Ww > .2 or max(om[:, :e].sum(0).max(), om[:, -e:].sum(0).max()) / Hh > .2 or om[:int(Hh * .15), int(Ww * .8):].sum() > 150:
                        raise Exception('frame/logo orange left')
                else:
                    ok, bg = plain_border(a)
                    if not ok: raise Exception('no frame but not a plain studio background')
                    c = o; rep['source'] = 'original'
            bx = content_box(c, bg)
            if not bx: raise Exception('no content found')
            prod = c.crop(bx); out, fill = place(prod, False)
        if max(prod.size) < 480: raise Exception(f'LOW-RES {prod.size}')
        out.save(f'img/card/{mid}.webp', 'WEBP', quality=88, method=4)
        rep.update({'status': 'ok', 'fill': round(fill, 3), 'prod': list(prod.size)})
    except Exception as ex:
        rep.update({'status': 'reject', 'why': str(ex)[:160]})
    res[mid] = rep
json.dump(res, open('img/card-build.json' if not only else 'img/card-build-part.json', 'w'), indent=0)
import collections
print(len(jobs), 'jobs', collections.Counter(r['status'] for r in res.values()), collections.Counter(r.get('source') for r in res.values() if r['status'] == 'ok'))
print(collections.Counter(r['why'][:40] for r in res.values() if r['status'] == 'reject').most_common(8))
