// Validate the compiled v2 emails and write CHECK.md. Exit code 1 if anything fails.   node check.js [--offline]
// Per email: the variable diff against v1 is clean (same set of Liquid / Klaviyo tags), size under 95 KB (Gmail clips
// at 102 KB), every <img> has alt text, every link is a store URL / platform variable / known social or maps link,
// exactly one {% unsubscribe %} in each Klaviyo email and none in Shopify notifications, no tag of the other platform,
// the two-zone dark-mode setup (DECISIONS-V2.md D32): no color-scheme meta, no blend mode, no [data-ogsc] overrides;
// every table and cell has bgcolor + background-color; live text never sits in a cell locked with a background-image
// gradient (its nearest painted ancestor must be plain); text colours only ink / secondary / orange; nothing under
// 13px; no italic serif type, no emoji, a preheader without filler characters and a plain-text version.
// Across emails: every hosted image URL answers 200 (HEAD, then GET); the v2 placeholder images are listed separately
// and must exist in assets-v2/; every store page linked answers 200 (HEAD on the public storefront, read-only).
const fs = require('fs'), path = require('path'), https = require('https');
const man = require('./manifest.json');
const A = require('./lib/assets');
const EXPECTED = require('./lib/expected');
const PRICE = require('./lib/price');
const HOSTED = !/\.invalid\//.test(A.V2_BASE);
const HOSTED_LIST = new Set(require('./assets-v2/hosted.json').files);
const { parseDocument, DomUtils } = require('htmlparser2');
const { C } = require('./lib/modules');
const TEXT_COLOURS = new Set([C.ink, C.ink2, C.ink3, C.orange].map((x) => x.toUpperCase()));
const offline = process.argv.includes('--offline');
const LIMIT = 95 * 1024;
const ALLOW = [/^https:\/\/www\.sportsnutritionhub\.lk(\/|$)/, /^https:\/\/wa\.me\//, /^https:\/\/www\.(instagram|facebook|tiktok)\.com\//, /^https:\/\/maps\.google\.com\//, /^tel:\+94\d+$/, /^#$/];
const req = (u, method) => new Promise((res) => { const r = https.request(u, { method, timeout: 20000, headers: { 'user-agent': 'snh-email-check' } }, (x) => { x.resume(); res([x.statusCode, x.headers.location]); }); r.on('error', () => res([0])); r.on('timeout', () => { r.destroy(); res([0]); }); r.end(); });
// final status after up to 4 redirects; a redirect is reported as "301 → /path → 200"
const status = async (u) => { const hops = []; let url = u; for (let i = 0; i < 5; i++) { let [s, loc] = await req(url, 'HEAD'); if (s !== 200 && !(s >= 300 && s < 400)) [s, loc] = await req(url, 'GET'); if (s >= 300 && s < 400 && loc) { hops.push(`${s} → ${loc.replace(/^https:\/\/www\.sportsnutritionhub\.lk/, '')}`); url = new URL(loc, url).href; continue; } return hops.length ? Object.assign(new Number(s), { via: hops.join(' → ') }) : s; } return 0; };
const ok = (s) => Number(s) === 200;
// GET a whole body (for image dimensions); width x height from a PNG, JPEG or WebP header
const get = (u) => new Promise((res) => { https.get(u, { timeout: 30000, headers: { 'user-agent': 'snh-email-check' } }, (x) => { const c = []; x.on('data', (d) => c.push(d)); x.on('end', () => res(Buffer.concat(c))); }).on('error', () => res(Buffer.alloc(0))); });
const dims = (b) => {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return [b.readUInt32BE(16), b.readUInt32BE(20)];
  if (b.length > 30 && b.toString('ascii', 0, 4) === 'RIFF' && b.toString('ascii', 8, 12) === 'WEBP') {
    const k = b.toString('ascii', 12, 16);
    if (k === 'VP8X') return [1 + b.readUIntLE(24, 3), 1 + b.readUIntLE(27, 3)];
    if (k === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
    if (k === 'VP8L') { const v = b.readUInt32LE(21); return [1 + (v & 0x3fff), 1 + ((v >> 14) & 0x3fff)]; }
  }
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) { let i = 2; while (i + 9 < b.length) { if (b[i] !== 0xff) { i++; continue; } const t = b[i + 1], len = b.readUInt16BE(i + 2); if (t >= 0xc0 && t <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(t)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + len; } }
  return null;
};
const show = (s) => (s.via ? `${s.via} → ${Number(s)}` : String(s));
const tagsOf = (html) => new Set((html.match(/\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}/g) || []).map((s) => s.replace(/\s+/g, ' ').trim()));
const EMOJI = /[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F000}-\u{1F2FF}\u{FE0F}]/u;

(async () => {
  const imgs = new Map(), holders = new Map(), links = new Map(), rows = [], problems = [];
  for (const m of man) {
    const html = fs.readFileSync(path.join(__dirname, '..', m.html), 'utf8');
    const txt = fs.readFileSync(path.join(__dirname, '..', m.text), 'utf8');
    const p = [];
    // variables against v1 (a case-only difference is the v1 {{ ORDER_NAME }} bug, fixed: see VARIABLES.md)
    const v1 = path.join(__dirname, 'v1/dist', m.platform, m.id + '.html');
    if (!fs.existsSync(v1)) p.push('no v1 file to diff');
    else {
      const o = tagsOf(fs.readFileSync(v1, 'utf8')), n = tagsOf(PRICE.collapse(html));
      const lo = new Set([...o].map((x) => x.toLowerCase())), ln = new Set([...n].map((x) => x.toLowerCase()));
      const exp = EXPECTED[m.id] || { added: [], missing: [] };
      exp.added.filter((x) => !n.has(x) || o.has(x)).forEach((x) => p.push('expected new tag not found: ' + x));
      exp.missing.filter((x) => n.has(x) || !o.has(x)).forEach((x) => p.push('expected removed tag still there: ' + x));
      const miss = [...o].filter((x) => !n.has(x) && !ln.has(x.toLowerCase()) && !exp.missing.includes(x)), add = [...n].filter((x) => !o.has(x) && !lo.has(x.toLowerCase()) && !exp.added.includes(x));
      if (miss.length) p.push('variable missing: ' + miss.join(' '));
      if (add.length) p.push('variable new: ' + add.join(' '));
    }
    if (m.platform === 'shopify' && PRICE.count(html)) p.push('Klaviyo price block in a Shopify template');
    if (m.platform === 'klaviyo' && /Rs \{\{[^{}]*floatformat:0 \}\}/.test(html)) p.push('Klaviyo price without the thousands comma');
    if (m.bytes > LIMIT) p.push(`size ${(m.bytes / 1024).toFixed(1)} KB`);
    for (const [, tag] of html.matchAll(/<img\b([^>]*)>/g)) {
      const src = (tag.match(/src="([^"]*)"/) || [])[1] || ''; const alt = (tag.match(/alt="([^"]*)"/) || [null, null])[1];
      if (alt === null || (!alt.trim() && !/\{\{/.test(src) && !/role="presentation"/.test(tag))) p.push('img without alt: ' + src.slice(0, 60));
      if (/\{\{|\{%/.test(src)) continue;
      const u = src.replace(/&amp;/g, '&');
      if (u.startsWith(A.V2_BASE)) (holders.get(u.slice(A.V2_BASE.length)) || holders.set(u.slice(A.V2_BASE.length), new Set()).get(u.slice(A.V2_BASE.length))).add(m.id);
      else imgs.set(u, (imgs.get(u) || 0) + 1);
    }
    for (const [, href] of html.matchAll(/href="([^"]*)"/g)) {
      if (/\{\{|\{%/.test(href) || /^https:\/\/www\.sportsnutritionhub\.lk\/discount\//.test(href)) continue;
      if (!ALLOW.some((r) => r.test(href)) && !/^urn:schemas/.test(href)) p.push('link: ' + href);
      else if (/^https:\/\/www\.sportsnutritionhub\.lk/.test(href)) { const u = href.replace(/&amp;/g, '&').replace(/#.*$/, ''); (links.get(u) || links.set(u, new Set()).get(u)).add(m.id); }
    }
    const unsub = (html.match(/\{% unsubscribe/g) || []).length;
    if (m.platform === 'klaviyo' && unsub !== 1) p.push(`${unsub} unsubscribe tags (need exactly 1)`);
    if (m.platform === 'shopify' && unsub) p.push('unsubscribe tag in a Shopify notification');
    if (m.platform === 'shopify' && /person\|lookup|event\.|\|default:'|{% unsubscribe/.test(html)) p.push('Klaviyo tag in a Shopify template');
    if (m.platform === 'klaviyo' && /\| money|img_url|\{\{ shop\.|\{\{[^}]*customer\./.test(html)) p.push('Shopify tag in a Klaviyo template');
    if (/color-scheme|supported-color-schemes/.test(html)) p.push('color-scheme meta or rule (must be left out)');
    if (/mix-blend-mode|data-ogs[cb]|class="g[sd]\b/.test(html)) p.push('dark-mode hack (blend mode or [data-ogsc]) left in');
    const bodyTag = (html.match(/<body\b[^>]*>/) || [''])[0];
    if (!/bgcolor="#0E0E0E"/.test(bodyTag) || !/background-image:linear-gradient\(#0E0E0E,#0E0E0E\)/.test(bodyTag)) p.push('body not locked black');
    const cells = [...html.matchAll(/<(table|td)\b[^>]*>/g)].map((x) => x[0]);
    const unpainted = cells.filter((c) => !/bgcolor="/.test(c) || !/background-color:/.test(c));
    if (unpainted.length) p.push(`${unpainted.length} table/cell without bgcolor + background-color`);
    // live text must not sit in a locked cell: its nearest ancestor with a bgcolor must have no background-image
    const dom = parseDocument(html.replace(/<!--[\s\S]*?-->/g, ''));
    const locked = []; let paperCells = 0, heroCells = 0;
    for (const n of DomUtils.findAll((e) => e.name === 'td' || e.name === 'table', dom.children)) (/background-image/.test(n.attribs.style || '') ? heroCells++ : paperCells++);
    for (const tn of DomUtils.filter((n) => n.type === 'text' && n.data.replace(/\{%-?[\s\S]*?-?%\}/g, '').replace(/&nbsp;|&#?\w+;|\s/g, '').length > 0, dom.children)) {
      let a = tn.parent; if (a && ['style', 'title', 'script'].includes(a.name)) continue;
      let hidden = false, host = null;
      for (let e = tn.parent; e; e = e.parent) { if (e.attribs && /display:none/.test(e.attribs.style || '')) { hidden = true; break; } if (!host && e.attribs && e.attribs.bgcolor) host = e; }
      if (hidden) continue;
      if (host && /background-image/.test(host.attribs.style || '')) locked.push(tn.data.trim().slice(0, 40));
    }
    if (locked.length) p.push(`${locked.length} piece(s) of live text in a locked cell: ${locked.slice(0, 3).join(' / ')}`);
    const cols = [...new Set([...html.replace(/<head>[\s\S]*?<\/head>/, '').matchAll(/[^-]color:\s*(#[0-9A-Fa-f]{6})/g)].map((x) => x[1].toUpperCase()))].filter((c) => !TEXT_COLOURS.has(c) && c !== '#FFFFFF');
    if (cols.length) p.push('text colour outside the palette: ' + cols.join(' '));
    const tiny = [...new Set([...html.matchAll(/font-size:\s*(\d+(?:\.\d+)?)px/g)].map((x) => +x[1]).filter((n) => n > 1 && n < 13))];
    if (tiny.length) p.push('text under 13px: ' + tiny.join(', '));
    if (/&#847;|&zwnj;|\u034F|\u200C/.test(html)) p.push('preheader filler characters');
    if (/font-style:\s*italic|Instrument Serif|Georgia/i.test(html)) p.push('italic serif type');
    if (EMOJI.test(html.replace(/<style>[\s\S]*?<\/style>/, ''))) p.push('emoji');
    if (!/<div style="display:none;font-size:1px[^>]*>[^<]{10,}/.test(html)) p.push('no preheader');
    if (txt.length < 200) p.push('plain text too short');
    if (p.length) problems.push([m.id, p]);
    rows.push(`| ${m.platform} | ${m.id} | ${(m.bytes / 1024).toFixed(1)} KB | ${heroCells} / ${paperCells} | ${m.platform === 'klaviyo' ? unsub : '0'} | ${p.length ? '**' + p.join('; ') + '**' : 'OK'} |`);
  }
  // hosted images
  const imgRows = [];
  for (const [u, n] of imgs) { const s = offline ? 'not checked' : await status(u); imgRows.push(`| ${ok(s) && !s.via ? 'OK 200' : '**' + show(s) + '**'} | ${n} | ${u} |`); if (!offline && (!ok(s) || s.via)) problems.push(['image', [u + ' → ' + s]]); }
  // v2 images: the file must exist in assets-v2/; once hosted (V2_BASE is a real address) every URL must answer 200
  // without a redirect, and the image served must have the same width x height as the file in assets-v2/
  const holdRows = []; let hostedOk = 0; const pending = [];
  for (const [f, ids] of [...holders].sort()) {
    const file = path.join(__dirname, 'assets-v2', f), there = fs.existsSync(file);
    const kb = there ? (fs.statSync(file).size / 1024).toFixed(0) + ' KB' : '-';
    if (!there) problems.push(['v2 image', [f + ' missing in assets-v2/']]);
    let res = 'file OK';
    if (HOSTED && !offline) {
      const s = await status(A.V2_BASE + f);
      if ((!ok(s) || s.via) && !HOSTED_LIST.has(f)) { res = `to host (${show(s)} now)`; pending.push(f); }
      else if (!ok(s) || s.via) { res = '**' + show(s) + '**'; problems.push(['v2 image', [f + ' → ' + show(s)]]); }
      else {
        const [want, got] = [there ? dims(fs.readFileSync(file)) : null, dims(await get(A.V2_BASE + f))];
        if (want && got && want.join('x') === got.join('x')) { res = `OK 200 · ${got.join('x')}`; hostedOk++; }
        else { res = `**200 but ${got ? got.join('x') : 'unreadable'} (file ${want ? want.join('x') : '-'})**`; problems.push(['v2 image', [f + ' served at a different size']]); }
      }
    } else if (HOSTED) res = 'not checked';
    holdRows.push(`| ${res} | ${f} | ${kb} | ${ids.size} | ${[...ids].join(', ')} |`);
  }
  // store links
  const linkRows = [];
  for (const [u, ids] of [...links].sort()) { const s = offline ? 'not checked' : await status(u); linkRows.push(`| ${ok(s) ? (s.via ? 'OK (' + show(s) + ')' : 'OK 200') : '**' + show(s) + '**'} | ${u} | ${ids.size} |`); if (!offline && !ok(s)) problems.push(['link', [u + ' → ' + s]]); }
  const md = ['# Email checks (v2)', '', `Run: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC${offline ? ' (offline: URLs not requested)' : ''}`, '',
    `${man.length} emails · ${imgs.size} hosted image URLs · ${HOSTED ? `${offline ? 'v2 images not requested' : hostedOk + '/' + holders.size + ' v2 images hosted and answering 200 at the right size' + (pending.length ? `, **${pending.length} new images still to host** (listed below and in HOSTING.md)` : '')}` : holders.size + ' v2 images waiting to be hosted (placeholder URLs)'} · ${links.size} store links · ${problems.length ? '**' + problems.length + ' problem(s)**' : 'no problems'}`, '',
    'What each email is checked for: variable diff against v1 clean (apart from the expected changes in `lib/expected.js`), size under 95 KB, alt text on every image, links allowed, exactly one `{% unsubscribe %}` in each Klaviyo email and none in Shopify notifications, no tags of the other platform, no color-scheme meta, no blend mode or `[data-ogsc]` overrides, body locked black, every table / cell with bgcolor + background-color, no live text in a gradient-locked cell, text colours only from the palette, nothing under 13px, no italic serif, no emoji, a preheader without filler, a plain-text version. Text contrast (7:1) is measured in the renders: see CONTRAST.md.', '',
    '## Emails', '', '| platform | id | size | tables + cells locked / plain | unsubscribe tags | result |', '|---|---|---|---|---|---|', ...rows, '',
    '## Hosted image URLs (HEAD / GET)', '', '| status | used | url |', '|---|---|---|', ...imgRows, '',
    HOSTED ? `## v2 images (${holders.size}), hosted at \`${A.V2_BASE}\`` : `## v2 images waiting to be hosted (${holders.size})`, '', HOSTED ? 'Each URL requested (HEAD, then GET), no redirect allowed, and the image served must have the same width x height as the file in `emails/assets-v2/`. Shopify serves the PNGs as JPEG or WebP depending on the client; the files have no transparency, so they look the same.' : `In the templates as \`${A.V2_BASE}<file>\`. Upload each file in \`emails/assets-v2/\` to Shopify Files with the same name, then set \`V2_BASE\` in \`lib/assets.js\` and rebuild.`, '', '| file | name | size | emails | used in |', '|---|---|---|---|---|', ...holdRows, '',
    '## Store links (HEAD / GET on the public storefront)', '', '| status | url | emails |', '|---|---|---|', ...linkRows, '',
    'Not checked automatically: links built from platform variables (order status, tracking, checkout, product URLs from events), wa.me / Instagram / Facebook / TikTok (they refuse automated requests), and how each mail client renders (see DECISIONS-V2.md).'].join('\n');
  fs.writeFileSync(path.join(__dirname, 'CHECK.md'), md + '\n');
  if (!offline) fs.writeFileSync(path.join(__dirname, 'HOSTING.md'), ['# Images to host', '', pending.length ? `${pending.length} new files in \`emails/assets-v2/\` are used by the templates but not hosted yet. Upload each to Shopify Files with exactly this name (Shopify adds a suffix if the name exists: check it kept the name), so it is served at \`${A.V2_BASE}<file name>\`. Then run \`npm run check\`: once a file answers 200 at the right size, add it to \`assets-v2/hosted.json\`. Until all are hosted the templates must not be pasted.` : 'Nothing to host: every v2 image the templates use answers 200.', '', ...pending.map((f) => `- \`${f}\` (${(fs.statSync(path.join(__dirname, 'assets-v2', f)).size / 1024).toFixed(0)} KB)`), ''].join('\n'));
  console.log(`${man.length} emails, ${imgs.size} other hosted images, ${HOSTED ? 'v2 images ' + hostedOk + '/' + holders.size + ' OK' + (pending.length ? ', ' + pending.length + ' to host' : '') : holders.size + ' placeholders'}, ${links.size} store links, problems: ${problems.length}`);
  problems.slice(0, 20).forEach((x) => console.log(' ', x[0], x[1].slice(0, 3).join(' | ')));
  process.exitCode = problems.length ? 1 : 0;
})();
