// Validate the compiled v2 emails and write CHECK.md. Exit code 1 if anything fails.   node check.js [--offline]
// Per email: the variable diff against v1 is clean (same set of Liquid / Klaviyo tags), size under 95 KB (Gmail clips
// at 102 KB), every <img> has alt text, every link is a store URL / platform variable / known social or maps link,
// exactly one {% unsubscribe %} in each Klaviyo email and none in Shopify notifications, no tag of the other platform,
// the dark-mode setup (color-scheme dark meta, body class for the Gmail fix, every table and cell painted with
// bgcolor + background-image), no italic serif type, no emoji, a preheader and a plain-text version.
// Across emails: every hosted image URL answers 200 (HEAD, then GET); the v2 placeholder images are listed separately
// and must exist in assets-v2/; every store page linked answers 200 (HEAD on the public storefront, read-only).
const fs = require('fs'), path = require('path'), https = require('https');
const man = require('./manifest.json');
const A = require('./lib/assets');
const offline = process.argv.includes('--offline');
const LIMIT = 95 * 1024;
const ALLOW = [/^https:\/\/www\.sportsnutritionhub\.lk(\/|$)/, /^https:\/\/wa\.me\//, /^https:\/\/www\.(instagram|facebook|tiktok)\.com\//, /^https:\/\/maps\.google\.com\//, /^tel:\+94\d+$/, /^#$/];
const req = (u, method) => new Promise((res) => { const r = https.request(u, { method, timeout: 20000, headers: { 'user-agent': 'snh-email-check' } }, (x) => { x.resume(); res([x.statusCode, x.headers.location]); }); r.on('error', () => res([0])); r.on('timeout', () => { r.destroy(); res([0]); }); r.end(); });
// final status after up to 4 redirects; a redirect is reported as "301 → /path → 200"
const status = async (u) => { const hops = []; let url = u; for (let i = 0; i < 5; i++) { let [s, loc] = await req(url, 'HEAD'); if (s !== 200 && !(s >= 300 && s < 400)) [s, loc] = await req(url, 'GET'); if (s >= 300 && s < 400 && loc) { hops.push(`${s} → ${loc.replace(/^https:\/\/www\.sportsnutritionhub\.lk/, '')}`); url = new URL(loc, url).href; continue; } return hops.length ? Object.assign(new Number(s), { via: hops.join(' → ') }) : s; } return 0; };
const ok = (s) => Number(s) === 200;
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
      const o = tagsOf(fs.readFileSync(v1, 'utf8')), n = tagsOf(html);
      const lo = new Set([...o].map((x) => x.toLowerCase())), ln = new Set([...n].map((x) => x.toLowerCase()));
      const miss = [...o].filter((x) => !n.has(x) && !ln.has(x.toLowerCase())), add = [...n].filter((x) => !o.has(x) && !lo.has(x.toLowerCase()));
      if (miss.length) p.push('variable missing: ' + miss.join(' '));
      if (add.length) p.push('variable new: ' + add.join(' '));
    }
    if (m.bytes > LIMIT) p.push(`size ${(m.bytes / 1024).toFixed(1)} KB`);
    for (const [, tag] of html.matchAll(/<img\b([^>]*)>/g)) {
      const src = (tag.match(/src="([^"]*)"/) || [])[1] || ''; const alt = (tag.match(/alt="([^"]*)"/) || [null, null])[1];
      if (alt === null || (!alt.trim() && !/\{\{/.test(src))) p.push('img without alt: ' + src.slice(0, 60));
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
    if (!/<meta name="color-scheme" content="dark">/.test(html) || !/<meta name="supported-color-schemes" content="dark">/.test(html)) p.push('no dark color-scheme meta');
    const bodyTag = (html.match(/<body\b[^>]*>/) || [''])[0];
    if (!/class="body"/.test(bodyTag) || !/bgcolor="#0E0E0E"/.test(bodyTag) || !/background-image:linear-gradient\(#0E0E0E,#0E0E0E\)/.test(bodyTag)) p.push('body not painted black / no Gmail body class');
    const cells = [...html.matchAll(/<(table|td)\b[^>]*>/g)].map((x) => x[0]);
    const unpainted = cells.filter((c) => !/bgcolor="/.test(c) || !/background-image:/.test(c));
    if (unpainted.length) p.push(`${unpainted.length} table/cell without bgcolor + background-image`);
    if (/font-style:\s*italic|Instrument Serif|Georgia/i.test(html)) p.push('italic serif type');
    if (EMOJI.test(html.replace(/<style>[\s\S]*?<\/style>/, ''))) p.push('emoji');
    if (!/<div style="display:none;font-size:1px[^>]*>[^<]{10,}/.test(html)) p.push('no preheader');
    if (txt.length < 200) p.push('plain text too short');
    if (p.length) problems.push([m.id, p]);
    rows.push(`| ${m.platform} | ${m.id} | ${(m.bytes / 1024).toFixed(1)} KB | ${cells.length} | ${m.platform === 'klaviyo' ? unsub : '0'} | ${p.length ? '**' + p.join('; ') + '**' : 'OK'} |`);
  }
  // hosted images
  const imgRows = [];
  for (const [u, n] of imgs) { const s = offline ? 'not checked' : await status(u); imgRows.push(`| ${ok(s) && !s.via ? 'OK 200' : '**' + show(s) + '**'} | ${n} | ${u} |`); if (!offline && (!ok(s) || s.via)) problems.push(['image', [u + ' → ' + s]]); }
  // placeholders: the file must exist in assets-v2/
  const holdRows = [];
  for (const [f, ids] of [...holders].sort()) { const ok = fs.existsSync(path.join(__dirname, 'assets-v2', f)); const kb = ok ? (fs.statSync(path.join(__dirname, 'assets-v2', f)).size / 1024).toFixed(0) + ' KB' : '-'; holdRows.push(`| ${ok ? 'file OK' : '**missing**'} | ${f} | ${kb} | ${ids.size} | ${[...ids].join(', ')} |`); if (!ok) problems.push(['placeholder', [f + ' missing in assets-v2/']]); }
  // store links
  const linkRows = [];
  for (const [u, ids] of [...links].sort()) { const s = offline ? 'not checked' : await status(u); linkRows.push(`| ${ok(s) ? (s.via ? 'OK (' + show(s) + ')' : 'OK 200') : '**' + show(s) + '**'} | ${u} | ${ids.size} |`); if (!offline && !ok(s)) problems.push(['link', [u + ' → ' + s]]); }
  const md = ['# Email checks (v2)', '', `Run: ${new Date().toISOString().slice(0, 16).replace('T', ' ')} UTC${offline ? ' (offline: URLs not requested)' : ''}`, '',
    `${man.length} emails · ${imgs.size} hosted image URLs · ${holders.size} v2 images waiting to be hosted (placeholder URLs) · ${links.size} store links · ${problems.length ? '**' + problems.length + ' problem(s)**' : 'no problems'}`, '',
    'What each email is checked for: variable diff against v1 clean, size under 95 KB, alt text on every image, links allowed, exactly one `{% unsubscribe %}` in each Klaviyo email and none in Shopify notifications, no tags of the other platform, `color-scheme: dark` meta, body and every table / cell painted (bgcolor + background-image), no italic serif, no emoji, a preheader, a plain-text version.', '',
    '## Emails', '', '| platform | id | size | tables + cells painted | unsubscribe tags | result |', '|---|---|---|---|---|---|', ...rows, '',
    '## Hosted image URLs (HEAD / GET)', '', '| status | used | url |', '|---|---|---|', ...imgRows, '',
    `## v2 images waiting to be hosted (${holders.size})`, '', `In the templates as \`${A.V2_BASE}<file>\`. Upload each file in \`emails/assets-v2/\` to Shopify Files with the same name, then set \`V2_BASE\` in \`lib/assets.js\` to \`${A.F}\` and rebuild (or replace the token in \`dist/\` in one pass).`, '', '| file | name | size | emails | used in |', '|---|---|---|---|---|', ...holdRows, '',
    '## Store links (HEAD / GET on the public storefront)', '', '| status | url | emails |', '|---|---|---|', ...linkRows, '',
    'Not checked automatically: links built from platform variables (order status, tracking, checkout, product URLs from events), wa.me / Instagram / Facebook / TikTok (they refuse automated requests), and how each mail client renders (see DECISIONS-V2.md).'].join('\n');
  fs.writeFileSync(path.join(__dirname, 'CHECK.md'), md + '\n');
  console.log(`${man.length} emails, ${imgs.size} hosted images, ${holders.size} placeholders, ${links.size} store links, problems: ${problems.length}`);
  problems.slice(0, 20).forEach((x) => console.log(' ', x[0], x[1].slice(0, 3).join(' | ')));
  process.exitCode = problems.length ? 1 : 0;
})();
