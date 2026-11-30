// Glow measurement on www: background-only screenshot (content hidden) -> peak tint colour; text contrast of the
// collection title + muted count against the peak.
process.env.PLAYWRIGHT_BROWSERS_PATH = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad/pwb';
const { webkit, chromium, devices } = require('playwright'); const { execFileSync } = require('child_process');
const S = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad';
(async () => {
  for (const [name, mk] of [['iphone', async () => { const b = await webkit.launch(); return [b, await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } })]; }],
                            ['1440', async () => { const b = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }); return [b, await b.newContext({ viewport: { width: 1440, height: 900 } })]; }]]) {
    const [b, ctx] = await mk(); await ctx.addInitScript(() => { try { localStorage.setItem('snh_np_until', String(Date.now() + 864e5)); localStorage.setItem('snh_pop_until', String(Date.now() + 864e5)); sessionStorage.setItem('snh_pop', 'x'); } catch (e) {} });
    const p = await ctx.newPage(); await p.goto('https://www.sportsnutritionhub.lk/collections/whey-protein?z=' + Date.now(), { waitUntil: 'load', timeout: 90000 }); await p.waitForTimeout(2000);
    await p.evaluate(() => scrollTo(0, 900));
    const body = await p.evaluate(() => ({ bg: getComputedStyle(document.body).backgroundColor, amb: !!document.querySelector('.snh-amb') }));
    await p.screenshot({ path: `${S}/glow-${name}.png` });
    const r = execFileSync('python3', ['-c', `
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size; px = im.load()
best = (999, None)
gut = int(W * (.03 if W < 2000 else .07))  # page gutters: outside the content column
for y in range(int(H * .12), H, 6):
    for x in list(range(0, gut, 3)) + list(range(W - gut, W, 3)):
        c = px[x, y]; s = c[1] + c[2]
        if s < best[0]: best = (s, c, x / W, y / H)
c = best[1]
def L(c):
    def ch(v):
        v = v / 255; return v / 12.92 if v <= .03928 else ((v + .055) / 1.055) ** 2.4
    return .2126 * ch(c[0]) + .7152 * ch(c[1]) + .0722 * ch(c[2])
def cr(a, b):
    la, lb = sorted([L(a), L(b)], reverse=True); return (la + .05) / (lb + .05)
print('peak #%02X%02X%02X' % c, 'at', round(best[2], 2), round(best[3], 2), '| off white R,G,B:', 255 - c[0], 255 - c[1], 255 - c[2], '| body text #17130F %.1f:1' % cr((23, 19, 15), c), '| muted #6B6660 %.1f:1' % cr((107, 102, 96), c))
`, `${S}/glow-${name}.png`]).toString().trim();
    console.log(name, JSON.stringify(body), r); await b.close();
  }
})();
