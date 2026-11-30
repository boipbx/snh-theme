// node phone.js <phase> <name...>  — real-domain shots: WebKit iPhone 13 (390x844, DPR 3, touch, mobile UA) + Chromium 1440.
// Stops on 429 / bot check (no retries). Popups are suppressed unless the spec says popups: true.
process.env.PLAYWRIGHT_BROWSERS_PATH = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad/pwb';
const { webkit, chromium, devices } = require('playwright'); const fs = require('fs'), path = require('path');
const OUT = '/home/user/snh-theme/docs/golive/mobile-2026-11-30'; fs.mkdirSync(OUT, { recursive: true });
const B = 'https://www.sportsnutritionhub.lk';
const top = [{ wait: 1500 }];
const grid = [{ scroll: '.pc' }, { eval: () => scrollBy(0, -70) }, { wait: 1800 }];
const S = {
  'whey-top': { url: '/collections/whey-protein', pre: top },
  'whey-grid': { url: '/collections/whey-protein', pre: grid },
  'whey-mid': { url: '/collections/whey-protein', pre: [{ eval: () => scrollTo(0, document.documentElement.scrollHeight * .45) }, { wait: 1800 }] },
  'creatine-grid': { url: '/collections/creatine', pre: grid },
  'plant-page': { url: '/products/applied-nutrition-critical-plant-protein-1-8kg', pre: top },
  'quick': { url: '/collections/creatine', pre: [...grid, { click: '.pc__plus[data-v2-pick]' }, { wait: 3000 }] },
  'popup': { url: '/?popup=test', popups: true, pre: [{ wait: 3500 }] },
  'home': { url: '/', pre: [{ scroll: '.pc' }, { eval: () => scrollBy(0, -120) }, { wait: 1500 }] },
};
(async () => {
  const [phase, ...names] = process.argv.slice(2);
  const wk = await webkit.launch(), cr = await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' });
  for (const n of names) for (const dev of ['phone', 'desk']) {
    const s = S[n]; if (s.only && s.only !== dev) continue;
    const ctx = dev === 'phone' ? await wk.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }) : await cr.newContext({ viewport: { width: 1440, height: 900 } });
    if (!s.popups) await ctx.addInitScript(() => { try { localStorage.setItem('snh_np_until', String(Date.now() + 864e5)); localStorage.setItem('snh_pop_until', String(Date.now() + 864e5)); sessionStorage.setItem('snh_pop', 'x'); } catch (e) {} });
    const p = await ctx.newPage();
    try {
      const r = await p.goto(B + s.url + (s.url.includes('?') ? '&' : '?') + 'z=' + Date.now(), { waitUntil: 'load', timeout: 90000 });
      if (!r || r.status() === 429) throw new Error('429 / rate limit: stopped');
      for (const a of s.pre || []) {
        if (a.scroll) await p.locator(a.scroll).first().scrollIntoViewIfNeeded().catch(() => {});
        if (a.eval) await p.evaluate(a.eval);
        if (a.click) await p.locator(a.click).filter({ visible: true }).first().click({ timeout: 8000 });
        if (a.wait) await p.waitForTimeout(a.wait);
      }
      const f = path.join(OUT, `${phase}-${n}-${dev === 'phone' ? 'iphone' : '1440'}.jpg`);
      await p.screenshot({ path: f, type: 'jpeg', quality: 80 }); console.log('ok', path.basename(f));
    } catch (e) { console.log('FAIL', n, dev, String(e).split('\n')[0]); }
    await ctx.close(); await new Promise((x) => setTimeout(x, +(process.env.GAP || 6000)));
  }
  await wk.close(); await cr.close();
})();
