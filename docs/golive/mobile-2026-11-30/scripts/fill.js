// node fill.js [collection] — WebKit iPhone 13 on www: for 10 cards, the product's visible bounding box (non-background
// pixels of the rendered card image area) as % of the image area, on its long side. Also the gallery main image.
process.env.PLAYWRIGHT_BROWSERS_PATH = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad/pwb';
const { webkit, devices } = require('playwright'); const { execFileSync } = require('child_process'); const fs = require('fs');
const col = process.argv[2] || 'whey-protein';
const measure = (file, rects) => JSON.parse(execFileSync('python3', ['-c', `
import sys, json
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size; px = im.load()
bg = (255, 255, 255)
def far(c): return sum(abs(c[i] - bg[i]) for i in range(3)) > 40
xs = []; ys = []
m = int(min(W, H) * .03)
for y in range(m, H - m, 2):
    for x in range(m, W - m, 2):
        if far(px[x, y]): xs.append(x); ys.append(y)
if not xs: print(json.dumps({'w': 0, 'h': 0})); sys.exit()
ov = 0
for (a, b, c, d) in json.loads(sys.argv[2]):
    for y in range(int(b * H), int(d * H), 2):
        for x in range(int(a * W), int(c * W), 2):
            if 0 <= x < W and 0 <= y < H and far(px[x, y]): ov += 1
print(json.dumps({'w': (max(xs) - min(xs)) / W, 'h': (max(ys) - min(ys)) / H, 'ov': ov}))
`, file, JSON.stringify(rects)]).toString());
(async () => {
  const b = await webkit.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } });
  await ctx.addInitScript(() => { try { localStorage.setItem('snh_np_until', String(Date.now() + 864e5)); localStorage.setItem('snh_pop_until', String(Date.now() + 864e5)); sessionStorage.setItem('snh_pop', 'x'); } catch (e) {} });
  const p = await ctx.newPage(); await p.goto(`https://www.sportsnutritionhub.lk/collections/${col}?z=${Date.now()}`, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(2000);
  const cards = p.locator('.pc'); const n = Math.min(10, await cards.count()); const res = [];
  for (let i = 0; i < n; i++) {
    const c = cards.nth(i); await c.scrollIntoViewIfNeeded(); await p.waitForTimeout(700);
    // hide the overlays so only the product is measured
    await c.locator('.card__img img').first().evaluate((im) => im.complete ? 1 : new Promise((r) => { im.onload = r; setTimeout(r, 4000); })); await p.waitForTimeout(400);
    const rects = await c.evaluate((el) => { const t = el.querySelector('.card__tile').getBoundingClientRect(); return [...el.querySelectorAll('.pc__inf, .pc__chip, .pc__plus')].filter((x) => x.getClientRects().length).map((x) => { const r = x.getBoundingClientRect(); return [(r.left - t.left) / t.width, (r.top - t.top) / t.height, (r.right - t.left) / t.width, (r.bottom - t.top) / t.height]; }); });
    await c.evaluate((el) => { el.querySelectorAll('.pc__inf, .pc__chip, .pc__plus, .pc__status, .pc__badge').forEach((x) => { x.style.visibility = 'hidden'; }); el.querySelectorAll('.card__img img').forEach((i) => i.style.setProperty('filter', 'none', 'important')); });
    const tile = c.locator('.card__tile'); const f = `/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad/fill-${i}.png`; await tile.screenshot({ path: f });
    const m = measure(f, rects); const name = (await c.locator('.pc__name').first().textContent()).trim().slice(0, 28);
    const cls = await c.locator('.card__img').first().getAttribute('class');
    res.push({ name, cls: cls.replace('card__img', '').trim(), fill: Math.round(Math.max(m.w, m.h) * 100), ov: m.ov });
  }
  res.forEach((r) => console.log(String(r.fill).padStart(3) + '%  overlay-on-product px ' + String(r.ov).padStart(4) + '  ' + r.cls.padEnd(18) + r.name));
  const ok = res.filter((r) => r.fill >= 80).length; console.log(`PASS ${ok}/${res.length} (>= 80%)  median ${res.map((r) => r.fill).sort((a, b) => a - b)[Math.floor(res.length / 2)]}%`);
  await b.close();
})();
