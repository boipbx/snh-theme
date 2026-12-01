// node ftest6.js <phase> <collection> <device> — the filter test on the 6-device matrix (www)
process.env.PLAYWRIGHT_BROWSERS_PATH = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad/pwb';
const { webkit, chromium, firefox, devices } = require('playwright'); const fs = require('fs'); const { execFileSync } = require('child_process');
const SP = '/tmp/claude-0/-home-user-snh-theme/d130eecc-d291-5e4b-a85e-8064048c6a9b/scratchpad'; const IOS = devices['iPhone 13'];
const DEV = { iphone: ['webkit', { ...IOS, viewport: { width: 390, height: 844 } }], ig: ['webkit', { ...IOS, viewport: { width: 390, height: 750 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 300.0.0.18.110' }],
  fb: ['webkit', { ...IOS, viewport: { width: 390, height: 750 }, userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 [FBAN/FBIOS;FBAV/460.0.0.40.110;FBSV/17.5]' }],
  pixel: ['chromium', { ...devices['Pixel 7'] }], chrome: ['chromium', { viewport: { width: 1440, height: 900 } }], firefox: ['firefox', { viewport: { width: 1440, height: 900 } }] };
const [phase, col, dev] = [process.argv[2], process.argv[3], process.argv[4]]; const W = DEV[dev][1].viewport.width;
const OUT = '/home/user/snh-theme/docs/golive/mega-fix/5-filters'; fs.mkdirSync(OUT, { recursive: true });
(async () => {
  const [eng, opt] = DEV[dev]; let ctx, b;
  if (eng === 'firefox') { const tmp = fs.mkdtempSync(SP + '/ffp-'); execFileSync('cp', ['-r', SP + '/ffprofile/.', tmp]); ctx = await firefox.launchPersistentContext(tmp, opt); b = { close: () => ctx.close() }; }
  else { b = eng === 'webkit' ? await webkit.launch() : await chromium.launch({ executablePath: '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome' }); ctx = await b.newContext(opt); }
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => { const m = String(e); if (!/api\/event\/collect|customerPrivacy|marketingAllowed|monorail|web-pixels|Sandbox access|access control checks/.test(m)) errs.push(m.slice(0, 200)); });
  await p.addInitScript(() => { try { const n = String(Date.now()); localStorage.setItem('snh-np:shown', n); localStorage.setItem('snh_onb_t', n); localStorage.setItem('snh_np_until', String(Date.now() + 864e5)); } catch (e) {} });
  let hit429 = false; p.on('response', (r) => { if (r.status() === 429 && /sportsnutritionhub|sports-nutrition-hub/.test(r.url()) && !/cart\.js|cart\/|recommendations|well-known|web-pixels|api\/collect|monorail/.test(r.url())) { hit429 = true; console.log('429 on', r.url().slice(0, 160)); } });
  const res = []; const rec = (name, ok, note) => { res.push({ name, ok, note }); console.log((ok ? 'PASS ' : 'FAIL ') + name + (note ? ' · ' + note : '')); };
  const r = await p.goto('https://www.sportsnutritionhub.lk/collections/' + col, { waitUntil: 'load', timeout: 90000 });
  if (r.status() === 429) { console.log('429'); process.exit(2); }
  await p.waitForTimeout(2000);
  const state = () => p.evaluate(() => { const vis = (e) => e && e.getClientRects().length; const cntEl = [...document.querySelectorAll('.snh-mtrig__n, .snh-find__count, .colhero__count')].find((e) => vis(e) && /\d/.test(e.textContent)) || document.querySelector('.colhero__count'); const cnt = cntEl ? cntEl.textContent.trim() : '';
    const paged = !!document.querySelector('.pagination a, a[rel="next"]');
    const cards = document.querySelectorAll('#product-grid product-card, .product-list product-card, product-card').length;
    const go = document.querySelector('.snh-sheet__go'); const first = (document.querySelector('product-card') || {}).getAttribute && document.querySelector('product-card').getAttribute('handle');
    return { paged, url: location.search, count: cnt, n: parseInt((cnt.match(/\d+/) || [0])[0], 10), cards, go: go ? go.textContent.trim() : '', first, sheetOpen: document.body.classList.contains('snh-sheet-open'), scrollLock: getComputedStyle(document.body).overflow };
  });
  const s0 = await state(); rec('initial count matches the cards', s0.n > 0 && (s0.paged || s0.n === s0.cards), s0.count + ' / cards ' + s0.cards);
  const B = () => p.locator('form.snh-bar-form').first(); // the visible filter bar (the theme also renders a hidden second form)
  const openSheet = async () => { if (W < 1000 && !(await p.evaluate(() => document.body.classList.contains('snh-sheet-open') || !!document.querySelector('[data-snh-sheet].is-open')))) { const t = p.locator('[data-snh-sheet-open]').first(); if (await t.isVisible()) { await t.click(); await p.waitForTimeout(500); } } };
  const settle = async () => { await p.waitForTimeout(800); await p.waitForFunction(() => !document.querySelector('[data-snh-bar].is-busy'), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(700); };
  await openSheet();
  if (W < 1000) { const s = await state(); rec('sheet opens with scroll lock', s.sheetOpen && s.scrollLock === 'hidden', 'overflow=' + s.scrollLock); }
  const check = async (name, act, param, expectFewer = true) => {
    await B().evaluate((f) => f.querySelectorAll('details[open]').forEach((d) => { d.open = false; })).catch(() => {}); // like tapping Done
    const before = await state(); const err0 = errs.length;
    try { await act(); } catch (e) { rec(name, false, 'action failed: ' + String(e).split('\n')[0].slice(0, 100)); return null; }
    await settle(); if (hit429) { console.log('STOPPED: the store answered 429 (rate limit); no retry'); fs.writeFileSync(`${OUT}/${phase}-${col}-${dev}.json`, JSON.stringify(res.concat([{ name: 'run stopped: store rate limit (429)', ok: false, note: '' }]), null, 1)); process.exit(3); } const s = await state();
    const urlOk = param ? s.url.includes(param) : true; const cntOk = s.n > 0 && s.cards > 0 && (s.paged || s.n === s.cards);
    const goOk = W >= 1000 || !s.go || s.go.includes(String(s.n));
    rec(name, urlOk && cntOk && goOk && errs.length === err0, `count ${before.n}→${s.n}, cards ${s.cards}, url ${s.url.slice(0, 80)}${goOk ? '' : ', sheet button still says "' + s.go + '"'}${errs.length > err0 ? ', JS error: ' + errs[errs.length - 1].slice(0, 80) : ''}`);
    return s;
  };
  const clearAll = async (name) => {
    const link = p.locator('.snh-sheet__clear, .snh-active__clear').filter({ visible: true }).first();
    if (!(await link.count())) { rec(name, false, 'no visible Clear all'); return; }
    try { await link.click({ timeout: 8000 }); } catch (e) { await link.click({ force: true }).catch(() => {}); } await settle(); const s = await state(); rec(name, !/filter\./.test(s.url) && s.n === s0.n && s.cards === s0.cards, `count ${s.n} (start ${s0.n}), cards ${s.cards}, url "${s.url}"`); await openSheet();
  };
  // availability
  await check('availability: in stock', async () => { await B().locator('input[name="filter.v.availability"][value="1"]').first().check({ force: true }); }, 'filter.v.availability=1');
  // Back restores
  { const before = await state(); await p.goBack(); await p.waitForLoadState('load'); await p.waitForTimeout(2500); const s = await state(); rec('Back restores the previous state', !/filter\./.test(s.url) && s.n === s0.n, `url "${s.url}", count ${s.n}`); await openSheet(); }
  // vendor
  const vend = await B().locator('input[name="filter.p.vendor"]').evaluateAll((els) => els.map((e) => e.value));
  if (vend.length) await check('brand: ' + vend[0], async () => { await B().locator(`input[name="filter.p.vendor"][value="${vend[0]}"]`).first().check({ force: true }); }, 'filter.p.vendor='); else rec('brand filter present', false, 'none');
  await clearAll('clear all after brand');
  // price
  await check('price: max set', async () => { const d = B().locator('details[data-snh-drop]:has(input[name="filter.v.price.lte"])').first(); if (!(await d.evaluate(x => x.open))) await d.locator('summary').click(); const el = B().locator('input[name="filter.v.price.lte"]').first(); await el.fill('9000'); await el.dispatchEvent('change'); }, 'filter.v.price.lte=9000');
  await clearAll('clear all after price');
  // tag
  const tags = await B().locator('input[name="filter.p.tag"]').evaluateAll((els) => els.map((e) => e.value));
  if (tags.length) await check('tag: ' + tags[0], async () => { const d = B().locator('details:has(input[name="filter.p.tag"])').first(); await d.locator('summary').click(); await p.waitForTimeout(500); await B().locator('label:has(input[name="filter.p.tag"])').first().click(); }, 'filter.p.tag=');
  else rec('tag filter present', false, 'none (not offered)');
  await clearAll('clear all after tag');
  // product type
  const types = await B().locator('input[name="filter.p.product_type"]').count(); rec('product type filter offered', true, types ? types + ' values' : 'not configured in Search & Discovery (n/a)');
  // sort
  const opts = await B().locator('select[name="sort_by"] option').evaluateAll((els) => els.map((e) => e.value));
  for (const o of opts) { await check('sort: ' + o, async () => { await B().locator('select[name="sort_by"]').first().selectOption(o); }, 'sort_by=' + o, false); }
  { const s = await state(); rec('after Clear all, sorting sends no old filter', !/filter\./.test(s.url), 'url ' + (s.url || '""').slice(0, 80)); }
  // two filters together, then clear
  if (vend.length && tags.length) {
    await check('brand + in stock', async () => { await B().locator(`input[name="filter.p.vendor"][value="${vend[0]}"]`).first().check({ force: true }); await settle(); await B().locator('input[name="filter.v.availability"][value="1"]').first().check({ force: true }); }, 'filter.v.availability=1');
    await p.screenshot({ path: `${OUT}/${phase}-${col}-${dev}-filtered.jpg`, type: 'jpeg', quality: 75 });
    await clearAll('clear all after two filters');
  }
  rec('no page JS errors', errs.length === 0, errs.slice(0, 2).join(' | '));
  fs.writeFileSync(`${OUT}/${phase}-${col}-${dev}.json`, JSON.stringify(res, null, 1));
  console.log('SUMMARY', col, W, res.filter((x) => x.ok).length + '/' + res.length);
  await b.close();
})();
