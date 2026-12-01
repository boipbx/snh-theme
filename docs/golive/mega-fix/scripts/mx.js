// node mx.js <item> <phase> <page...> [--dev=iphone,ig,...] — the MEGA FIX test matrix on www.sportsnutritionhub.lk.
// Screens -> docs/golive/mega-fix/<item>/<phase>-<page>-<device>.png ; then a contact sheet per page (all devices).
// Stops a device run on 429 (no retry). Popups suppressed. Optional per-page probe printed as JSON.
process.env.PLAYWRIGHT_BROWSERS_PATH = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad/pwb';
const { webkit, chromium, firefox, devices } = require('playwright'); const fs = require('fs'), path = require('path'); const { execFileSync } = require('child_process');
const B = 'https://www.sportsnutritionhub.lk';
const IOS = devices['iPhone 13'];
const DEV = {
  iphone: { eng: 'webkit', ctx: { ...IOS, viewport: { width: 390, height: 844 } } },
  ig: { eng: 'webkit', ctx: { ...IOS, viewport: { width: 390, height: 750 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0.18.110 (iPhone14,5; iOS 17_5; en_US; en; scale=3.00; 1170x2532; 515438400)' } },
  fb: { eng: 'webkit', ctx: { ...IOS, viewport: { width: 390, height: 750 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/460.0.0.40.110;FBBV/600000000;FBDV/iPhone14,5;FBMD/iPhone;FBSN/iOS;FBSV/17.5;FBSS/3;FBCR/;FBID/phone;FBLC/en_US;FBOP/5]' } },
  pixel: { eng: 'chromium', ctx: { ...devices['Pixel 7'] } },
  chrome: { eng: 'chromium', ctx: { viewport: { width: 1440, height: 900 } } },
  firefox: { eng: 'firefox', ctx: { viewport: { width: 1440, height: 900 } } },
};
const grid = [{ scroll: '.pc' }, { eval: () => scrollBy(0, -80) }, { wait: 1500 }];
const PAGES = {
  home: { url: '/', pre: [{ wait: 1500 }] },
  'home-quiz': { url: '/', pre: [{ scroll: '.qzb__cta' }, { eval: () => scrollBy(0, -200) }, { wait: 1200 }] },
  'home-cards': { url: '/', pre: [{ scroll: '.pc' }, { eval: () => scrollBy(0, -120) }, { wait: 1500 }] },
  whey: { url: '/collections/whey-protein', pre: grid },
  'whey-top': { url: '/collections/whey-protein', pre: [{ wait: 1500 }] },
  'whey-mid': { url: '/collections/whey-protein', pre: [{ eval: () => scrollTo(0, document.documentElement.scrollHeight * .45) }, { wait: 1500 }] },
  bundles: { url: '/collections/bundle-offers', pre: grid },
  'bundles-p2': { url: '/collections/bundle-offers?page=2', pre: grid },
  creatine: { url: '/collections/creatine', pre: grid },
  product: { url: '/products/applied-nutrition-critical-plant-protein-1-8kg', pre: [{ wait: 1500 }] },
  search: { url: '/search?q=whey&type=product', pre: grid },
  'menu-offers': { url: '/', mobile: [{ click: '.hdr__menu' }, { wait: 800 }, { clickText: 'Offers' }, { wait: 1200 }], desktop: [{ hover: 'text=Offers' }, { wait: 1200 }] },
  sheet: { url: '/collections/whey-protein', mobile: [{ click: '[data-snh-sheet-open]' }, { wait: 900 }], desktop: [{ wait: 800 }] },
  'sheet-price': { url: '/collections/whey-protein', mobile: [{ click: '[data-snh-sheet-open]' }, { wait: 700 }, { click: '[data-snh-sheet] details[data-snh-drop] summary' }, { wait: 700 }], desktop: [{ click: '.snh-bar details[data-snh-drop] summary' }, { wait: 700 }] },
  soldout: { url: '/collections/whey-protein', pre: [{ scroll: '.pc--out' }, { eval: () => scrollBy(0, -120) }, { wait: 1500 }] },
};
const launchers = {}; const getB = async (eng) => (launchers[eng] = launchers[eng] || (eng === 'chromium' ? chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }) : eng === 'webkit' ? webkit.launch() : firefox.launch()));
(async () => {
  const args = process.argv.slice(2); const flags = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => a.slice(2).split('='))); const pos = args.filter((a) => !a.startsWith('--'));
  const [item, phase, ...pages] = pos; const devs = (flags.dev || 'iphone,ig,fb,pixel,chrome,firefox').split(',');
  const OUT = `/home/user/snh-theme/docs/golive/mega-fix/${item}`; fs.mkdirSync(OUT, { recursive: true });
  const probe = flags.probe ? require(path.resolve(flags.probe)) : null;
  for (const pg of pages) {
    const files = [];
    for (const d of devs) {
      const D = DEV[d]; let ctx;
      if (D.eng === 'firefox') { const tmp = fs.mkdtempSync('/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad/ffp-'); execFileSync('cp', ['-r', '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad/ffprofile/.', tmp]); ctx = await firefox.launchPersistentContext(tmp, D.ctx); }
      else { const b = await getB(D.eng); ctx = await b.newContext(D.ctx); }
      await ctx.addInitScript(() => { try { localStorage.setItem('snh_np_until', String(Date.now() + 864e5)); localStorage.setItem('snh_pop_until', String(Date.now() + 864e5)); sessionStorage.setItem('snh_pop', 'x'); } catch (e) {} });
      const p = await ctx.newPage(); const errs = []; p.on('pageerror', (e) => errs.push(String(e).slice(0, 120)));
      const f = `${OUT}/${phase}-${pg}-${d}.png`;
      try {
        const P = PAGES[pg]; const r = await p.goto(B + P.url + (P.url.includes('?') ? '&' : '?') + 'z=' + Date.now(), { waitUntil: 'load', timeout: 90000 });
        if (!r || r.status() === 429) throw new Error('429: stopped');
        const mobile = (D.ctx.viewport || {}).width < 800; const steps = P.pre || (mobile ? P.mobile : P.desktop) || [];
        for (const a of steps) {
          if (a.scroll) await p.locator(a.scroll).first().scrollIntoViewIfNeeded({ timeout: 8000 }).catch(() => {});
          if (a.eval) await p.evaluate(a.eval);
          if (a.click) await p.locator(a.click).filter({ visible: true }).first().click({ timeout: 8000 });
          if (a.clickText) await p.locator('.mmenu').getByText(a.clickText, { exact: true }).first().click({ timeout: 8000 });
          if (a.hover) await p.locator('header').locator(a.hover).first().hover({ timeout: 8000 });
          if (a.wait) await p.waitForTimeout(a.wait);
        }
        await p.screenshot({ path: f }); files.push([d, f]);
        const ov = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        const pr = probe ? await p.evaluate(probe.fn, probe.arg) : null;
        console.log('ok', pg, d, ov > 0 ? `OVERFLOW ${ov}px` : '', pr ? JSON.stringify(pr) : '', errs.length ? 'JSERR ' + errs[0] : '');
      } catch (e) { console.log('FAIL', pg, d, String(e).split('\n')[0]); }
      await ctx.close(); await new Promise((x) => setTimeout(x, +(flags.gap || 4000)));
    }
    if (files.length) { const sheet = `${OUT}/sheet-${phase}-${pg}.jpg`; execFileSync('python3', ['-c', `
import sys, json
from PIL import Image, ImageDraw, ImageFont
fs = json.loads(sys.argv[2]); H = 900; ims = []
for d, f in fs:
    im = Image.open(f).convert('RGB'); w = int(im.width * H / im.height); ims.append((d, im.resize((w, H))))
W = sum(i.width for _, i in ims) + 12 * (len(ims) - 1); o = Image.new('RGB', (W, H + 34), 'white'); dr = ImageDraw.Draw(o)
ft = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 22); x = 0
for d, i in ims: o.paste(i, (x, 34)); dr.text((x + 6, 4), d, fill='#C9481A', font=ft); x += i.width + 12
o.save(sys.argv[1], quality=82)
`, sheet, JSON.stringify(files)]); console.log('sheet', sheet); }
  }
  for (const k in launchers) (await launchers[k]).close();
})();
