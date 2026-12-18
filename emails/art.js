// Render the v2 images listed in assets-v2/specs.json (written by build.js) at 3x into assets-v2/:
// hero photo panels, newsletter photos, headlines, buttons and the SNH Elite tier rows. Source photos are the real
// SNH photos already hosted on the store's CDN (downloaded once into .art-cache/, which is not committed).
//   node art.js            render what is missing
//   node art.js --force    render everything again
// Nothing is uploaded anywhere: the files stay in assets-v2/ until someone hosts them (see DECISIONS-V2.md).
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path'), https = require('https');
const ROOT = __dirname, OUT = path.join(ROOT, 'assets-v2'), CACHE = path.join(ROOT, '.art-cache');
const force = process.argv.includes('--force');
const specs = require('./assets-v2/specs.json');
const C = { bg: '#0E0E0E', orange: '#E8551E', white: '#FFFFFF', ink: '#0E0E0E' };
const FONT = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";
const TIERS = [
  { name: 'Bronze', rate: '3%', line: 'Every member', a: '#D29A6E', z: '#6B3A1D', ink: '#FFFFFF' },
  { name: 'Silver', rate: '7%', line: 'From Rs 198,000 a year', a: '#F1F3F6', z: '#9AA5B3', ink: '#111418' },
  { name: 'Gold', rate: '10%', line: 'From Rs 300,000 a year', a: '#F7E09A', z: '#B98228', ink: '#1A1206' },
];
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const get = (url, file) => new Promise((res, rej) => https.get(url, (r) => { if (r.statusCode !== 200) return rej(new Error(url + ' ' + r.statusCode)); const w = fs.createWriteStream(file); r.pipe(w); w.on('finish', () => res(file)); }).on('error', rej));
async function source(url) { fs.mkdirSync(CACHE, { recursive: true }); const f = path.join(CACHE, url.replace(/^.*\/files\//, '').replace(/[^a-z0-9.]+/gi, '_') + '.jpg'); if (!fs.existsSync(f)) await get(url, f); return 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64'); }
const arrow = (col) => `<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" style="display:block"><path d="M4 12h15"/><path d="M13 6l6 6-6 6"/></svg>`;

async function html(s) {
  const base = `<style>html,body{margin:0;padding:0;background:${C.bg};}#a{position:relative;}</style>`;
  const clear = `<style>html,body{margin:0;padding:0;background:transparent;}</style>`;
  if (s.kind === 'hero' || s.kind === 'photo') {
    const src = await source(s.src); const fade = s.kind === 'hero';
    const r = s.kind === 'hero' ? 24 : s.square ? 0 : 16;
    return `${base}<div id="a" style="width:${s.w}px;height:${s.h}px;border-radius:${r}px;overflow:hidden;background:#1a1a1a;">
      <img src="${src}" style="position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:${s.pos};transform:scale(${s.zoom || 1});transform-origin:${s.pos};filter:grayscale(1) contrast(1.12) brightness(0.92);">
      ${fade ? `<div style="position:absolute;inset:0;background:linear-gradient(to bottom, rgba(14,14,14,0) 0%, rgba(14,14,14,0) 42%, rgba(14,14,14,0.55) 70%, rgba(14,14,14,0.92) 90%, #0E0E0E 100%);"></div>` : ''}</div>`;
  }
  if (s.kind === 'headline') {
    const t = esc(s.text).replace(/\*([^*]+)\*/g, `<span style="color:${C.orange}">$1</span>`);
    return `${base}<div id="a" style="width:${s.w}px;font-family:${FONT};font-weight:800;font-size:50px;line-height:1.04;letter-spacing:-1.2px;color:${C.white};text-wrap:balance;padding:2px 0 6px;">${t}</div>`;
  }
  if (s.kind === 'button') {
    // clear: transparent around the pill (paper zone). secondary: light fill with a 2px ink edge
    const [bg, ink, edge] = s.style === 'primary' ? [C.orange, C.white, ''] : s.clear ? ['#F4F1EC', '#111111', 'border:2px solid #111111;'] : [C.white, C.ink, ''];
    return `${s.clear ? clear : base}<div id="a" style="box-sizing:border-box;${edge}width:${s.w}px;height:${s.h}px;border-radius:${s.h / 2}px;background:${bg};display:flex;align-items:center;justify-content:center;gap:14px;font-family:${FONT};font-weight:700;font-size:31px;letter-spacing:-0.3px;color:${ink};">${esc(s.label)}${arrow(ink)}</div>`;
  }
  if (s.kind === 'corner') {
    // black outside a 24px curve, transparent inside: a 48 × 48 rounded box whose shadow paints the outside black
    const at = { tl: '0px 0px', tr: '-24px 0px', bl: '0px -24px', br: '-24px -24px' }[s.pos].split(' ');
    return `${clear}<div id="a" style="position:relative;width:24px;height:24px;overflow:hidden;"><div style="position:absolute;left:${at[0]};top:${at[1]};width:48px;height:48px;border-radius:24px;box-shadow:0 0 0 40px ${C.bg};"></div></div>`;
  }
  if (s.kind === 'tier') {
    const t = TIERS.find((x) => x.name.toLowerCase() === s.tier);
    return `${base}<div id="a" style="width:${s.w}px;height:${s.h}px;background:linear-gradient(120deg,${t.a},${t.z});display:flex;align-items:center;justify-content:space-between;padding:0 24px;color:${t.ink};box-sizing:border-box;font-family:${FONT};">
      <div><div style="font-size:30px;font-weight:800;letter-spacing:-0.5px;line-height:1.1;">${t.name}</div><div style="font-size:21px;font-weight:600;margin-top:4px;line-height:1.2;">${t.line}</div></div>
      <div style="text-align:right;white-space:nowrap;"><span style="font-size:44px;font-weight:800;letter-spacing:-1.5px;">${t.rate}</span> <span style="font-size:21px;font-weight:700;">back</span></div></div>`;
  }
  if (s.kind === 'tiers') {
    return `${base}<div id="a" style="width:${s.w}px;display:flex;flex-direction:column;gap:12px;font-family:${FONT};">${TIERS.map((t) => `<div style="height:96px;border-radius:16px;background:linear-gradient(120deg,${t.a},${t.z});display:flex;align-items:center;justify-content:space-between;padding:0 24px;color:${t.ink};box-sizing:border-box;">
      <div><div style="font-size:30px;font-weight:800;letter-spacing:-0.5px;line-height:1.1;">${t.name}</div><div style="font-size:21px;font-weight:600;margin-top:4px;line-height:1.2;">${t.line}</div></div>
      <div style="text-align:right;white-space:nowrap;"><span style="font-size:44px;font-weight:800;letter-spacing:-1.5px;">${t.rate}</span> <span style="font-size:21px;font-weight:700;">back</span></div></div>`).join('')}</div>`;
  }
  throw new Error('unknown kind ' + s.kind);
}

(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch();
  const p = await b.newPage({ deviceScaleFactor: 3, viewport: { width: 700, height: 600 } });
  let n = 0;
  for (const s of specs) {
    const f = path.join(OUT, s.file);
    if (!force && fs.existsSync(f)) continue;
    await p.setContent(`<!doctype html><html><head><meta charset="utf-8"></head><body>${await html(s)}</body></html>`, { waitUntil: 'load' });
    await p.evaluate(() => document.fonts.ready);
    const el = await p.$('#a');
    const jpg = /\.jpg$/.test(s.file);
    await el.screenshot({ path: f, type: jpg ? 'jpeg' : 'png', ...(jpg ? { quality: 78 } : {}), omitBackground: !!s.clear });
    n++;
  }
  await b.close();
  const files = fs.readdirSync(OUT).filter((x) => /\.(png|jpg)$/.test(x));
  const stale = files.filter((x) => !specs.some((s) => s.file === x));
  console.log(`art: rendered ${n}, ${specs.length} in use${stale.length ? `, ${stale.length} not used any more: ${stale.join(', ')}` : ''}`);
})();
