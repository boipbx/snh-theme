// Screenshots of every email for the before / after comparison → preview/compare/<set>/<platform>/<id>-<w>-<mode>.jpg
// and, for the after set, a contrast audit of every piece of text → preview/contrast.json + CONTRAST.md
//   node shots.js after            (the v2 preview build in preview/html)
//   node shots.js before           (the v1 preview build in v1/preview/html)
//   node shots.js after id,id…     (only some emails)
// Modes:
//   light  (375, 600) Chromium, as written. Gmail's light mode changes nothing (measured).
//   gsim   (375, 600) Gmail iOS dark mode, by the rule measured on a real iPhone (DECISIONS-V2.md D32):
//          - text colour: lightness inverted (HSL L → 1 − L), hue and saturation kept, on every element, also on
//            cells locked with a background-image gradient (white text on a locked black cell went near-black);
//          - background colour: changed only where there is NO background-image. Light backgrounds go dark: L → 0.13
//            + (1 − L) × 0.5 and saturation × 0.28, which turns the measured #F4F1EC into #2B2725 (the real result)
//            and white into #212121; dark backgrounds go light (L → 1 − L), as measured for plain #0E0E0E;
//          - left alone: images, orange #E8551E (text and background, measured unchanged), locked cells;
//          - border colours follow the background rule (orange edges stay orange).
//   dark   (375) Chromium with forced dark mode (the browser's own auto-darkening, as some Android mail apps do).
// The contrast audit runs in light and gsim at 375: for every element with its own visible text it takes the final
// text colour and the colour of the nearest painted background behind it and computes the WCAG ratio. The rule is
// 7:1. Orange #E8551E text cannot reach 7:1 on any background, so it is reported in its own list (with its ratio and
// size) and must be large and bold (at least 18.66px bold); everything else must be 7:1 or the audit fails.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const set = process.argv[2] || 'after';
const only = (process.argv[3] || '').split(',').filter(Boolean);
const man = require(set === 'before' ? './v1/manifest.json' : './manifest.json');
const SRC = set === 'before' ? path.join(__dirname, 'v1/preview/html') : path.join(__dirname, 'preview/html');
const OUT = path.join(__dirname, 'preview/compare', set);

// runs in the page
function gmailSim() {
  const ORANGE = [232, 85, 30];
  const parse = (c) => { const m = c && c.match(/rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
  const toHsl = (r, g, b) => { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h /= 6; } return [h, s, l]; };
  const toRgb = (h, s, l) => { if (!s) return [l, l, l].map((v) => Math.round(v * 255)); const q = l < 0.5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = (t) => { if (t < 0) t += 1; if (t > 1) t -= 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map((v) => Math.round(v * 255)); };
  const isOrange = (c) => Math.abs(c[0] - ORANGE[0]) < 3 && Math.abs(c[1] - ORANGE[1]) < 3 && Math.abs(c[2] - ORANGE[2]) < 3;
  const text = (s) => { const c = parse(s); if (!c || !c[3] || isOrange(c)) return null; const [h, sa, l] = toHsl(c[0], c[1], c[2]); return `rgba(${toRgb(h, sa, 1 - l).join(', ')}, ${c[3]})`; };
  const back = (s) => { const c = parse(s); if (!c || !c[3] || isOrange(c)) return null; const [h, sa, l] = toHsl(c[0], c[1], c[2]); const [nl, ns] = l > 0.5 ? [0.13 + (1 - l) * 0.5, sa * 0.28] : [1 - l, sa]; return `rgba(${toRgb(h, ns, nl).join(', ')}, ${c[3]})`; };
  const all = [document.documentElement, document.body, ...document.body.querySelectorAll('*')];
  const plan = all.map((el) => { const cs = getComputedStyle(el); const locked = cs.backgroundImage !== 'none'; return [el, el.tagName === 'IMG' ? null : text(cs.color), locked ? null : back(cs.backgroundColor), cs.borderTopStyle !== 'none' ? back(cs.borderTopColor) : null]; });
  for (const [el, col, bg, bd] of plan) { if (col) el.style.setProperty('color', col, 'important'); if (bg) el.style.setProperty('background-color', bg, 'important'); if (bd) el.style.setProperty('border-color', bd, 'important'); }
}

// runs in the page: every element with its own visible text → [text, colour, background, ratio, px, weight]
function audit() {
  const parse = (c) => { const m = c && c.match(/rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const hex = (c) => '#' + c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  const bgOf = (el) => { for (let e = el; e; e = e.parentElement) { const c = parse(getComputedStyle(e).backgroundColor); if (c && c[3] > 0) return c; } return [255, 255, 255, 1]; };
  const out = [];
  for (const el of document.body.querySelectorAll('*')) {
    const own = [...el.childNodes].filter((n) => n.nodeType === 3 && n.textContent.replace(/[\s\u00A0\u034F\u200C]/g, '')).map((n) => n.textContent).join(' ').replace(/\s+/g, ' ').trim();
    if (!own) continue;
    const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
    if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0 || r.width < 2 || r.height < 2) continue;
    if (el.closest('[style*="display:none"]')) continue;
    const fg = parse(cs.color), bg = bgOf(el); const a = lum(fg), b = lum(bg);
    out.push([own.slice(0, 60), hex(fg), hex(bg), +(((Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)).toFixed(2)), parseFloat(cs.fontSize), +cs.fontWeight]);
  }
  return out;
}

const report = {};
async function run(browser, mode, widths) {
  for (const w of widths) {
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1, colorScheme: mode === 'light' ? 'light' : 'dark' });
    const p = await ctx.newPage();
    for (const m of man) {
      if (only.length && !only.includes(m.id)) continue;
      const f = path.join(SRC, m.platform, m.id + '.html');
      await p.goto('file://' + f, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {});
      if (mode === 'gsim') await p.evaluate(gmailSim);
      await p.waitForTimeout(100);
      const broken = await p.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).map((i) => i.getAttribute('src')));
      shots++; broken.forEach((u) => brokenAll.add(`${m.id}: ${u}`));
      if (set === 'after' && w === 375 && (mode === 'light' || mode === 'gsim')) (report[m.id] = report[m.id] || {})[mode] = await p.evaluate(audit);
      fs.mkdirSync(path.join(OUT, m.platform), { recursive: true });
      await p.screenshot({ path: path.join(OUT, m.platform, `${m.id}-${w}-${mode}.jpg`), fullPage: true, type: 'jpeg', quality: 72 });
    }
    await ctx.close();
  }
}

function writeAudit() {
  const ORANGE = '#E8551E'; const fails = [], orange = []; let n = 0;
  for (const [id, modes] of Object.entries(report)) for (const [mode, items] of Object.entries(modes)) for (const [t, fg, bg, ratio, px, wt] of items) {
    n++;
    if (fg === ORANGE) { orange.push([id, mode, t, bg, ratio, px, wt]); if (!(px >= 24 || (px >= 18.66 && wt >= 700))) fails.push([id, mode, t, fg, bg, ratio, px, 'orange text too small']); continue; }
    if (ratio < 7) fails.push([id, mode, t, fg, bg, ratio, px, '']);
  }
  const minOf = (mode) => Math.min(...Object.values(report).flatMap((m) => (m[mode] || []).filter((x) => x[1] !== ORANGE).map((x) => x[3])));
  const dir = process.env.AUDIT_DIR || __dirname;
  if (!process.env.AUDIT_DIR) fs.writeFileSync(path.join(__dirname, 'preview/contrast.json'), JSON.stringify(report));
  const cell = (s) => String(s).replace(/\|/g, '\\|');
  const md = ['# Text contrast (light and Gmail iOS dark simulation, 375px)', '', `Written by \`node shots.js after\`. ${Object.keys(report).length} emails, ${n} text pieces measured (each element with its own visible text, in both renders). Rule: 7:1 (WCAG AAA) for every piece of text. The simulation follows the rule measured on a real iPhone (see shots.js and DECISIONS-V2.md D32).`, '',
    `Lowest ratio of non-orange text: light ${minOf('light').toFixed(2)}:1, Gmail dark simulation ${minOf('gsim').toFixed(2)}:1.`, '',
    `**${fails.length ? fails.length + ' piece(s) below the rule' : 'Every non-orange piece of text reaches 7:1 in both renders.'}**`, '',
    ...(fails.length ? ['| email | render | text | colour | background | ratio | px | note |', '|---|---|---|---|---|---|---|---|', ...fails.map((f) => `| ${f.map(cell).join(' | ')} |`), ''] : []),
    `## Orange text (${orange.length} pieces)`, '', `Orange #E8551E is the brand accent the brief asks for on key figures (order total, points). Its own lightness caps it at about 3.7:1 on white and 5.7:1 on pure black, so it cannot reach 7:1 on any background. It is used only large and bold (key figures 20–40px, step numbers 30px, live headline words 30–34px) and checked for that. To make every figure 7:1 instead, set the figures to ink (one change in lib/modules.js).`, '',
    '| email | render | text | background | ratio | px | weight |', '|---|---|---|---|---|---|---|', ...orange.map((o) => `| ${o.map(cell).join(' | ')} |`), ''].join('\n');
  fs.writeFileSync(path.join(dir, 'CONTRAST.md'), md);
  return fails.length;
}

let shots = 0; const brokenAll = new Set();
(async () => {
  const plain = await chromium.launch();
  await run(plain, 'light', [375, 600]);
  await run(plain, 'gsim', [375, 600]);
  await plain.close();
  const forced = await chromium.launch({ args: ['--force-dark-mode', '--enable-features=WebContentsForceDark'] });
  await run(forced, 'dark', [375]);
  await forced.close();
  const fails = set === 'after' && (!only.length || process.env.AUDIT_DIR) ? writeAudit() : 0;
  console.log('shots done:', set, shots, 'screenshots,', brokenAll.size ? brokenAll.size + ' broken images:\n  ' + [...brokenAll].join('\n  ') : 'every image loaded', set === 'after' && (!only.length || process.env.AUDIT_DIR) ? `· contrast: ${fails ? fails + ' FAIL(S), see CONTRAST.md' : 'every piece 7:1 (orange listed apart)'}` : '');
  if (fails) process.exitCode = 1;
})();
