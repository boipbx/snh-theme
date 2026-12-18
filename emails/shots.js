// Screenshots of every email for the before / after comparison → preview/compare/<set>/<platform>/<id>-<w>-<mode>.jpg
//   node shots.js after            (the v2 preview build in preview/html)
//   node shots.js before           (the v1 preview build in v1/preview/html)
//   node shots.js after id,id…     (only some emails)
// Modes, each at 375 and 600 wide:
//   light  Chromium with prefers-color-scheme: light
//   dark   Chromium with prefers-color-scheme: dark AND forced dark mode on (the browser's own auto-darkening, the
//          same family of algorithm Android webviews and some mail apps use; a page that declares color-scheme dark
//          is left alone, a light page gets darkened)
//   gmail  a simulation of Gmail's dark mode on iPhone / Android (375 only): the body is wrapped the way Gmail does
//          (<u></u><div class="body">), then every text colour and every background colour that is not drawn with
//          background-image is inverted in lightness (HSL L → 1 − L), including colours that come from the <style>
//          block. Images are left alone. This is an approximation: Gmail's real algorithm is not published.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const set = process.argv[2] || 'after';
const only = (process.argv[3] || '').split(',').filter(Boolean);
const man = require(set === 'before' ? './v1/manifest.json' : './manifest.json');
const SRC = set === 'before' ? path.join(__dirname, 'v1/preview/html') : path.join(__dirname, 'preview/html');
const OUT = path.join(__dirname, 'preview/compare', set);

function gmailSim() {
  const toHsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; };
  const toRgb = (h, s, l) => { if (!s) return [l, l, l].map((v) => Math.round(v * 255)); const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = (t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255)); };
  const inv = (c) => { const m = c.match(/rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/); if (!m) return null; const a = m[4] === undefined ? 1 : +m[4]; if (a === 0) return null; const [h, s, l] = toHsl(+m[1], +m[2], +m[3]); const [r, g, b] = toRgb(h, s, 1 - l); return `rgba(${r}, ${g}, ${b}, ${a})`; };
  // Gmail's DOM: the body becomes a div that keeps its class, with an empty <u> in front of it
  const div = document.createElement('div'); div.className = document.body.className; while (document.body.firstChild) div.appendChild(document.body.firstChild);
  document.body.className = ''; document.body.removeAttribute('bgcolor'); document.body.setAttribute('style', 'margin:0;background:#FFFFFF;');
  document.body.appendChild(document.createElement('u')); document.body.appendChild(div);
  const all = [document.body, ...document.body.querySelectorAll('*')];
  const plan = all.map((el) => { const cs = getComputedStyle(el); return [el, cs.backgroundImage === 'none' ? inv(cs.backgroundColor) : null, inv(cs.color), cs.borderTopStyle !== 'none' ? inv(cs.borderTopColor) : null]; });
  for (const [el, bg, col, bd] of plan) { if (bg) el.style.setProperty('background-color', bg, 'important'); if (col) el.style.setProperty('color', col, 'important'); if (bd) el.style.setProperty('border-color', bd, 'important'); }
}

async function run(browser, mode, widths) {
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1, colorScheme: mode === 'light' ? 'light' : 'dark' });
    const p = await ctx.newPage();
    for (const m of man) {
      if (only.length && !only.includes(m.id)) continue;
      const f = path.join(SRC, m.platform, m.id + '.html');
      await p.goto('file://' + f, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
      if (mode === 'gmail') await p.evaluate(gmailSim);
      await p.waitForTimeout(100);
      // every image must have loaded (hosted v2 images, logo, products): a broken one is listed at the end
      const broken = await p.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.getAttribute('src')));
      shots++; broken.forEach((u) => brokenAll.add(`${m.id}: ${u}`));
      fs.mkdirSync(path.join(OUT, m.platform), { recursive: true });
      await p.screenshot({ path: path.join(OUT, m.platform, `${m.id}-${w}-${mode}.jpg`), fullPage: true, type: 'jpeg', quality: 72 });
    }
    await ctx.close();
  }
}

let shots = 0; const brokenAll = new Set();
(async () => {
  const plain = await chromium.launch();
  await run(plain, 'light', [375, 600]);
  await run(plain, 'gmail', [375]);
  await plain.close();
  const forced = await chromium.launch({ args: ['--force-dark-mode', '--enable-features=WebContentsForceDark'] });
  await run(forced, 'dark', [375, 600]);
  await forced.close();
  console.log('shots done:', set, shots, 'screenshots,', brokenAll.size ? brokenAll.size + ' broken images:\n  ' + [...brokenAll].join('\n  ') : 'every image loaded');
})();
