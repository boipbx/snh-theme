// Popup trigger test on a fresh iPhone 13 (WebKit) context on www: which popup/sheet is open at each moment.
process.env.PLAYWRIGHT_BROWSERS_PATH = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad/pwb';
const { webkit, devices } = require('playwright');
const OUT = '/home/user/snh-theme/docs/golive/mobile-2026-11-30';
const phase = process.argv[2] || 'test';
(async () => {
  const b = await webkit.launch(); const ctx = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }); const p = await ctx.newPage();
  const open = () => p.evaluate(() => {
    const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 50 && r.height > 50 && cs.visibility !== 'hidden' && cs.display !== 'none' && +cs.opacity > .1; };
    const found = [...document.querySelectorAll('[class*="snh-np"].is-open, .snh-np.is-open, dialog[open], [role="dialog"][aria-hidden="false"], .is-open[class*="popup" i], .snh-onb.is-open, [class*="capture"].is-open')].filter(vis).map((e) => (e.id || e.className).toString().slice(0, 50));
    return { found, gate: window.SNHPopups ? { off: SNHPopups.off, ready: SNHPopups.ready(), taken: SNHPopups.taken } : null };
  });
  const log = (t, x) => console.log(t.padEnd(34), JSON.stringify(x));
  const t0 = Date.now();
  await p.goto('https://www.sportsnutritionhub.lk/collections/whey-protein?z=' + Date.now(), { waitUntil: 'load', timeout: 90000 });
  await p.waitForTimeout(10000); const a = await open(); log('collection, 10 s, no scroll', a);
  await p.screenshot({ path: `${OUT}/${phase}-popup-10s-iphone.jpg`, type: 'jpeg', quality: 80 });
  await p.evaluate(() => scrollTo(0, document.documentElement.scrollHeight * .5)); await p.waitForTimeout(3000); log('collection, 13 s, 50% scroll', await open());
  const left = 25000 - (Date.now() - t0); if (left > 0) await p.waitForTimeout(left + 2500);
  await p.evaluate(() => scrollBy(0, 30)); await p.waitForTimeout(2500); const c = await open(); log('collection, >25 s + 50% scroll', c);
  await p.screenshot({ path: `${OUT}/${phase}-popup-fired-iphone.jpg`, type: 'jpeg', quality: 80 });
  // product page as the first product view of a NEW session context
  const ctx2 = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 844 } }); const q = await ctx2.newPage();
  await q.goto('https://www.sportsnutritionhub.lk/products/applied-nutrition-critical-plant-protein-1-8kg?z=' + Date.now(), { waitUntil: 'load', timeout: 90000 });
  await q.evaluate(() => scrollTo(0, document.documentElement.scrollHeight * .6)); await q.waitForTimeout(28000);
  log('first product view, 28 s + 60% scroll', await q.evaluate(() => ({ off: window.SNHPopups && SNHPopups.off, open: !!document.querySelector('.snh-np.is-open, [class*="snh-np"].is-open') })));
  await b.close();
})();
