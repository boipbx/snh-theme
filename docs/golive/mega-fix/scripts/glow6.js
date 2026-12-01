// node glow6.js <collection> : on each device, top + mid-scroll: sample the page between cards (gaps) and report the
// tint (255 - R/G/B) there, the element stack at those points (must be body: nothing opaque on top), contrast.
process.env.PLAYWRIGHT_BROWSERS_PATH = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad/pwb';
const { webkit, chromium, firefox, devices } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
const S = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad';
const OUT = '/home/user/snh-theme/docs/golive/mega-fix/4-glow'; fs.mkdirSync(OUT, { recursive: true });
const IOS = devices['iPhone 13'];
const DEV = { iphone: ['webkit', { ...IOS, viewport: { width: 390, height: 844 } }], ig: ['webkit', { ...IOS, viewport: { width: 390, height: 750 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0.18.110' }],
  fb: ['webkit', { ...IOS, viewport: { width: 390, height: 750 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/460.0.0.40.110;FBSV/17.5]' }],
  pixel: ['chromium', { ...devices['Pixel 7'] }], chrome: ['chromium', { viewport: { width: 1440, height: 900 } }], firefox: ['firefox', { viewport: { width: 1440, height: 900 } }] };
const col = process.argv[2] || 'whey-protein';
(async () => {
  for (const d of Object.keys(DEV)) {
    const [eng, opt] = DEV[d]; let ctx, br;
    if (eng === 'firefox') { const tmp = fs.mkdtempSync(S + '/ffp-'); execFileSync('cp', ['-r', S + '/ffprofile/.', tmp]); ctx = await firefox.launchPersistentContext(tmp, opt); }
    else { br = eng === 'webkit' ? await webkit.launch() : await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }); ctx = await br.newContext(opt); }
    await ctx.addInitScript(() => { try { localStorage.setItem('snh_np_until', String(Date.now() + 864e5)); localStorage.setItem('snh_pop_until', String(Date.now() + 864e5)); sessionStorage.setItem('snh_pop', 'x'); } catch (e) {} });
    const p = await ctx.newPage(); await p.goto(`https://www.sportsnutritionhub.lk/collections/${col}?z=${Date.now()}`, { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(1500);
    const res = [];
    for (const [tag, y] of [['top', 0], ['grid', -1], ['mid', .45]]) {
      await p.evaluate((y) => { if (y === -1) { const c = document.querySelector('.pc'); window.scrollTo(0, c.getBoundingClientRect().top + scrollY - 60); } else scrollTo(0, document.documentElement.scrollHeight * y); }, y);
      await p.waitForTimeout(900);
      const pts = await p.evaluate(() => {
        const cs = [...document.querySelectorAll('.pc')].map((c) => c.getBoundingClientRect()).filter((r) => r.bottom > 0 && r.top < innerHeight);
        const P = [];
        for (const a of cs) for (const b of cs) if (b.left > a.right && Math.abs(a.top - b.top) < 4 && b.left - a.right < 60) P.push([(a.right + b.left) / 2, a.top + a.height / 2]);
        for (const a of cs) { if (a.left > 6) P.push([a.left / 2, a.top + a.height / 2]); }
        P.push([6, innerHeight * .3]); P.push([innerWidth - 6, innerHeight * .6]);
        for (let yy = 80; yy < innerHeight; yy += 40) { P.push([3, yy]); P.push([innerWidth - 3, yy]); }
        return P.map(([x, y]) => { const e = document.elementFromPoint(x, y); return { x: Math.round(x), y: Math.round(y), e }; })
          .filter((q) => q.e && !q.e.closest('.pc, img, picture, video, .colhero__media, .snh-bar-form, header, .snh-hdr, .announcement-bar, [class*="announce"], footer, .art-tile, .colhero--photo, .colhero--bleed, svg'))
          .slice(0, 40).map((q) => ({ x: q.x, y: q.y, el: (q.e.tagName + '.' + String(q.e.className).split(' ')[0]).slice(0, 40) }));
      });
      const f = `${OUT}/after-${col}-${tag}-${d}.png`; await p.screenshot({ path: f });
      const dpr = await p.evaluate(() => devicePixelRatio);
      const m = JSON.parse(execFileSync('python3', ['-c', `
import sys, json
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); pts = json.loads(sys.argv[2]); s = float(sys.argv[3]); best = None
for p in pts:
    x, y = int(p['x'] * s), int(p['y'] * s)
    if 0 <= x < im.width and 0 <= y < im.height:
        c = im.getpixel((x, y)); off = (255 - c[0], 255 - c[1], 255 - c[2])
        if best is None or off[1] > best[1][1]: best = (c, off, p['el'])
print(json.dumps(best))
`, f, JSON.stringify(pts), String(dpr)]).toString());
      res.push(`${tag}: peak ${m ? '#' + m[0].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase() + ' off(R,G,B)=' + m[1].join(',') + ' under=' + m[2] : 'n/a'}`);
    }
    const elsOnTop = await p.evaluate(() => { const e = document.elementFromPoint(4, innerHeight * .5); return e ? e.tagName + '.' + String(e.className).slice(0, 30) : ''; });
    console.log(d.padEnd(8), res.join(' | '), '| at left edge:', elsOnTop);
    await ctx.close(); if (br) await br.close(); await new Promise((x) => setTimeout(x, 2500));
  }
})();
