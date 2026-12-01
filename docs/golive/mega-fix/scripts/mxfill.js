// node mxfill.js <collection> [devices] : 12 cards per collection per device on www: product box vs the 1:1 image box.
process.env.PLAYWRIGHT_BROWSERS_PATH = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad/pwb';
const { webkit, chromium, firefox, devices } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
const S = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad';
const IOS = devices['iPhone 13'];
const DEV = { iphone: ['webkit', { ...IOS, viewport: { width: 390, height: 844 } }], ig: ['webkit', { ...IOS, viewport: { width: 390, height: 750 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0.18.110' }],
  fb: ['webkit', { ...IOS, viewport: { width: 390, height: 750 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/460.0.0.40.110;FBSV/17.5]' }],
  pixel: ['chromium', { ...devices['Pixel 7'] }], chrome: ['chromium', { viewport: { width: 1440, height: 900 } }], firefox: ['firefox', { viewport: { width: 1440, height: 900 } }] };
const col = process.argv[2]; const devs = (process.argv[3] || 'iphone,ig,fb,pixel,chrome,firefox').split(',');
(async () => { const summary = {};
  for (const d of devs) {
    const [eng, opt] = DEV[d]; let ctx, br;
    if (eng === 'firefox') { const tmp = fs.mkdtempSync(S + '/ffp-'); execFileSync('cp', ['-r', S + '/ffprofile/.', tmp]); ctx = await firefox.launchPersistentContext(tmp, opt); }
    else { br = eng === 'webkit' ? await webkit.launch() : await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }); ctx = await br.newContext(opt); }
    await ctx.addInitScript(() => { try { localStorage.setItem('snh_np_until', String(Date.now() + 864e5)); localStorage.setItem('snh_pop_until', String(Date.now() + 864e5)); sessionStorage.setItem('snh_pop', 'x'); } catch (e) {} });
    const p = await ctx.newPage(); await p.goto(`https://www.sportsnutritionhub.lk/collections/${col}?z=${Date.now()}`, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(1500);
    const cards = p.locator('.pc'); const n = Math.min(12, await cards.count()); const rows = [];
    for (let i = 0; i < n; i++) {
      const c = cards.nth(i); await c.scrollIntoViewIfNeeded(); await c.locator('.card__img img').first().evaluate((im) => im.complete && im.naturalWidth ? 1 : new Promise((r) => { im.onload = r; setTimeout(r, 5000); })).catch(() => {}); await p.waitForTimeout(250);
      await c.evaluate((el) => el.querySelectorAll('.pc__inf, .pc__chip, .pc__plus, .pc__status, .pc__badge, .pc__badge--note').forEach((x) => { x.style.visibility = 'hidden'; }));
      const f = `${S}/mf-${d}-${i}.png`; await c.locator('.card__tile').screenshot({ path: f });
      const m = JSON.parse(execFileSync('python3', ['-c', `
import sys, json
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size; px = im.load(); e = max(3, int(W * .03))
xs = []; ys = []
for y in range(e, H - e, 2):
    for x in range(e, W - e, 2):
        c = px[x, y]
        if 765 - sum(c) > 90: xs.append(x); ys.append(y)
if not xs: print('{}'); sys.exit()
x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
print(json.dumps({'fill': round(max((x1 - x0) / W, (y1 - y0) / H) * 100), 'dx': round(abs(x0 - (W - x1)) / W * 100, 1), 'dy': round(abs(y0 - (H - y1)) / H * 100, 1)}))
`, f]).toString());
      const name = ((await c.locator('.pc__name').first().textContent().catch(() => '')) || '').trim().slice(0, 26);
      const ok = m.fill >= 75 && m.fill <= 85 && m.dx < 4 && m.dy < 6; rows.push({ name, ...m, ok });
    }
    const pass = rows.filter((r) => r.ok).length; summary[d] = `${pass}/${rows.length}`;
    console.log(`== ${col} ${d} ${pass}/${rows.length}`); rows.forEach((r) => console.log(`  ${r.ok ? 'PASS' : 'FAIL'} fill ${r.fill}% dx ${r.dx}% dy ${r.dy}%  ${r.name}`));
    await ctx.close(); if (br) await br.close(); await new Promise((x) => setTimeout(x, 3000));
  }
  console.log('SUMMARY', col, JSON.stringify(summary));
})();
