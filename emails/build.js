// Build every SNH email (v2, the black SNH look) from lib/catalog.js + lib/modules.js:
//   dist/<platform>/<id>.html  paste this (table layout, inline styles, 600px)
//   dist/<platform>/<id>.txt   plain text
//   preview/html/<platform>/<id>.html  the same email with sample values and local images
//   manifest.json, assets-v2/specs.json (the images art.js renders)
// Then the variable gate: the set of Liquid / Klaviyo tags in each new dist file must equal the set in the v1 file
// (v1/dist/…). Any tag missing or new fails the build (exit 1) and is listed in VARIABLES.md.
//   node build.js
const fs = require('fs'), path = require('path');
const { convert } = require('html-to-text');
const M = require('./lib/modules');
const EXPECTED = require('./lib/expected');
const PRICE = require('./lib/price');
const ART = require('./lib/art');
const E = require('./lib/catalog');
const { C } = M;

const ROOT = __dirname;
const mk = (p) => fs.mkdirSync(p, { recursive: true });
const SAMPLE = { first_name: 'Nimal', order_name: '#18452', 'order.name': '#18452', name: '#D1042', ProductName: 'Critical Whey 2KG', product_title: 'Critical Whey 2KG', plan_title: 'Build muscle: 4-day upper / lower', days_left: '6', loyalty_points: '2,180', points_value_rs: '2,180', next_tier: 'Gold', rs_to_next_tier: '58,500', popup_prize: '7%', amount: 'Rs 8,499', 'location.name': 'Nugegoda', initial_value: 'Rs 10,000', code: 'ELITE-7K2P9', value_rs: '2,500', points: '640' };
const sampleText = (s) => String(s).replace(/\{\{\s*([^}|]+?)\s*(\|[^}]*)?\}\}/g, (m, v) => { const k = v.trim().replace(/^person\|lookup:['"]?/, '').replace(/^(event|customer|gift_card|location)\./, ''); for (const key of Object.keys(SAMPLE)) if (k.endsWith(key) || v.includes(`'${key}'`) || v.includes(`"${key}"`)) return SAMPLE[key]; return 'Nimal'; }).replace(/\{%.*?%\}/g, '');

function tagger(platform, preview) {
  return {
    platform, preview,
    v: (real, sample) => (preview ? sample : real),
    raw: (real, sample) => (preview ? sample : real),
    loop: (open, close, samples, row) => (preview ? samples.map((s) => row(s, true)).join('') : open + row(null, false) + close),
  };
}

// Painting by zone (DECISIONS-V2.md D32). A table / cell marked data-lock gets its colour three ways (bgcolor,
// background-color, background-image gradient), which Gmail's dark mode leaves alone: the black hero and the light
// panels that hold images. Any other colour is set with bgcolor + background-color only, so Gmail darkens it with
// its text (the paper zone). A table / cell without a colour takes its parent's colour and lock.
function paint(html) {
  html = html.replace(/<strong>/g, `<strong style="color:${C.ink};font-weight:700;">`);
  const stack = [[C.bg, true]];
  return html.replace(/<(\/?)(table|td|body)\b([^>]*)>/g, (m, close, tag, attrs) => {
    if (close) { if (tag !== 'body') stack.pop(); return m; }
    let col = (attrs.match(/\sbgcolor="([^"]+)"/) || [])[1], locked;
    if (/\sdata-lock\b/.test(attrs)) { locked = true; attrs = attrs.replace(/\sdata-lock\b/, ''); }
    else if (col) locked = false;
    if (tag === 'body') { col = C.bg; locked = true; attrs = attrs.replace(/\sbgcolor="[^"]*"/, '') + ` bgcolor="${col}"`; }
    if (!col) { [col, locked] = stack[stack.length - 1]; attrs += ` bgcolor="${col}"`; }
    if (tag !== 'body') stack.push([col, locked]);
    const sm = attrs.match(/\sstyle="([^"]*)"/);
    let st = sm ? sm[1] : '';
    if (locked) { if (!/background-image/.test(st)) st = `background-color:${col};background-image:linear-gradient(${col},${col});` + st.replace(/background(-color)?:[^;]+;?/g, ''); }
    else st = `background-color:${col};` + st.replace(/background(-color|-image)?:[^;]+;?/g, '');
    attrs = sm ? attrs.replace(sm[0], ` style="${st}"`) : attrs + ` style="${st}"`;
    return `<${tag}${attrs}>`;
  });
}

function doc(e, t) {
  const rows = e.body(t).flat().filter(Boolean).join('\n');
  const pre = t.preview ? sampleText(e.preheader) : e.preheader;
  return paint(`<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office">
${M.head(t, e)}
<body class="body" style="margin:0;padding:0;word-spacing:normal;-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
<div style="display:none;font-size:1px;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">${pre}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.bg}" data-lock>
<tr><td align="center" bgcolor="${C.bg}" data-lock style="padding:0;">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" align="center"><tr><td><![endif]-->
<table role="presentation" class="wrap" width="600" cellpadding="0" cellspacing="0" border="0" align="center" bgcolor="${C.bg}" data-lock style="width:600px;max-width:600px;margin:0 auto;">
${M.logo()}
${rows}
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr>
</table>
</body>
</html>
`);
}

// plain text: headline and button images become their words, photos are dropped
function plain(e, html) {
  const h = html.replace(/<head>[\s\S]*?<\/head>/, '')
    .replace(/<img class="art[^"]*" src="[^"]*snh-v2-h-[^"]*"[^>]*alt="([^"]*)"[^>]*>/g, '<h1>$1</h1>')
    .replace(/<img class="art[^"]*" src="[^"]*snh-v2-b[12]-[^"]*"[^>]*alt="([^"]*)"[^>]*>/g, '$1')
    .replace(/<img class="art[^"]*" src="[^"]*snh-v2-tier-[^"]*"[^>]*alt="([^"]*)"[^>]*>/g, '<p>$1</p>');
  const txt = convert(h, { wordwrap: 78, selectors: [{ selector: 'img', format: 'skip' }, { selector: 'h1', options: { uppercase: false } }, { selector: 'a', options: { hideLinkHrefIfSameAsText: true } }, { selector: 'table', format: 'block' }, { selector: 'tr', format: 'block' }, { selector: 'td', format: 'inline' }] })
    .replace(/[\u034F\u200C]/g, '').replace(/^[ \t\u00A0]+$/gm, '').replace(/\n{3,}/g, '\n\n').trim();
  return `Subject: ${e.subject}\nPreheader: ${e.preheader}\n\n${txt}\n`;
}

// the platform tags of a file, whitespace collapsed, as a set
const tagsOf = (html) => new Set((html.match(/\{\{[\s\S]*?\}\}|\{%[\s\S]*?%\}/g) || []).map((s) => s.replace(/\s+/g, ' ').trim()));

const manifest = [], gate = [];
for (const e of E) {
  for (const preview of [false, true]) {
    ART.setPreview(preview);
    const t = tagger(e.platform, preview);
    // Klaviyo prices get a thousands comma (lib/price.js); the gate compares the collapsed form with v1
    const html = e.platform === 'klaviyo' && !preview ? PRICE.expand(doc(e, t)) : doc(e, t);
    if (preview) {
      mk(path.join(ROOT, 'preview/html', e.platform));
      fs.writeFileSync(path.join(ROOT, 'preview/html', e.platform, e.id + '.html'), html);
      continue;
    }
    mk(path.join(ROOT, 'dist', e.platform));
    fs.writeFileSync(path.join(ROOT, 'dist', e.platform, e.id + '.html'), html);
    fs.writeFileSync(path.join(ROOT, 'dist', e.platform, e.id + '.txt'), plain(e, html));
    // variable gate against v1
    const oldFile = path.join(ROOT, 'v1/dist', e.platform, e.id + '.html');
    const oldTags = fs.existsSync(oldFile) ? tagsOf(fs.readFileSync(oldFile, 'utf8')) : null;
    const newTags = tagsOf(PRICE.collapse(html));
    let missing = oldTags ? [...oldTags].filter((x) => !newTags.has(x)) : ['(no v1 file)'];
    let added = oldTags ? [...newTags].filter((x) => !oldTags.has(x)) : [];
    // v1 upper-cased its eyebrow line, which turned {{ order_name }} into {{ ORDER_NAME }} (prints nothing: Liquid is
    // case-sensitive). The same variable in its working case is not a new variable: reported as a case fix, not a fail.
    const caseFixed = missing.filter((x) => x !== x.toLowerCase() && newTags.has(x.toLowerCase()));
    missing = missing.filter((x) => !caseFixed.includes(x));
    const lowerOld = new Set([...oldTags || []].map((x) => x.toLowerCase()));
    added = added.filter((x) => !(caseFixed.some((c) => c.toLowerCase() === x) || (x === x.toLowerCase() && lowerOld.has(x) && [...oldTags].some((o) => o !== x && o.toLowerCase() === x))));
    // intended changes (lib/expected.js): they must be present exactly, and then do not fail the gate
    const exp = EXPECTED[e.id] || { added: [], missing: [] };
    const expectedOk = exp.added.every((x) => added.includes(x)) && exp.missing.every((x) => missing.includes(x));
    const expected = expectedOk ? [...exp.added.map((x) => '+ ' + x), ...exp.missing.map((x) => '- ' + x)] : [];
    if (expectedOk) { added = added.filter((x) => !exp.added.includes(x)); missing = missing.filter((x) => !exp.missing.includes(x)); }
    else { added = [...added, ...exp.added.filter((x) => !added.includes(x)).map((x) => '(expected, not found) ' + x)]; }
    gate.push({ id: e.id, platform: e.platform, count: newTags.size, missing, added, caseFixed, expected });
    manifest.push({ id: e.id, platform: e.platform, group: e.group, name: e.name, trigger: e.trigger, timing: e.timing, subject: e.subject, alt_subject: e.alt, preheader: e.preheader, vars: e.vars, paste: e.paste, html: `emails/dist/${e.platform}/${e.id}.html`, text: `emails/dist/${e.platform}/${e.id}.txt`, bytes: Buffer.byteLength(html), tags: newTags.size, price_blocks: PRICE.count(html) });
  }
}
fs.writeFileSync(path.join(ROOT, 'manifest.json'), JSON.stringify(manifest, null, 2));
mk(path.join(ROOT, 'assets-v2'));
fs.writeFileSync(path.join(ROOT, 'assets-v2/specs.json'), JSON.stringify([...ART.specs.values()].sort((a, b) => a.file.localeCompare(b.file)), null, 2));

const fmt = (a, strong) => (a.length ? (strong ? '**' : '') + a.map((x) => '`' + x.replace(/\|/g, '\\|') + '` → `' + x.toLowerCase().replace(/\|/g, '\\|') + '`').join('<br>').replace(strong ? / → `[^`]*`/g : /$^/, '') + (strong ? '**' : '') : 'none');
const bad = gate.filter((g) => g.missing.length || g.added.length);
const md = ['# Variable diff: v2 against v1', '', 'Every Liquid / Klaviyo tag (`{{ … }}` and `{% … %}`, whitespace collapsed) in each new `dist/` file compared with the same file in `v1/dist/` (the templates on the `emails` branch). Written by `node build.js`; the build fails if any row is not clean.', '',
  `${gate.length} emails · ${bad.length ? `**${bad.length} with differences**` : 'all clean: no tag missing, no tag new'}`, '', 'Case fixes: v1 printed `{{ ORDER_NAME }}` / `{{ NAME }}` (its eyebrow line was upper-cased in the build, and Liquid is case-sensitive, so these print nothing in the live templates). v2 uses the same variable in its working case. Listed in the last column; they do not fail the gate.', '',
  'Klaviyo prices: each `Rs {{ X|floatformat:0 }}` is written out as a block that adds the thousands comma (`lib/price.js`). The gate turns each block back into `{{ X|floatformat:0 }}` before comparing, so the same price variables as in v1 are checked; a block that is not exactly the expected form stays as new tags and fails the gate.', '',
  'Expected changes: listed in `lib/expected.js` with the reason (cart-3: the `{% if person|lookup:\'bundle_url\' %}` condition around the bundle block, which v1 lost in its MJML build, is put back). They must be present exactly; they do not fail the gate.', '',
  '| platform | id | distinct tags | missing | new | case fixed | expected change |', '|---|---|---|---|---|---|---|',
  ...gate.map((g) => `| ${g.platform} | ${g.id} | ${g.count} | ${fmt(g.missing, true)} | ${fmt(g.added, true)} | ${fmt(g.caseFixed)} | ${g.expected.length ? g.expected.map((x) => '`' + x.replace(/\|/g, '\\|') + '`').join('<br>') : 'none'} |`)].join('\n');
fs.writeFileSync(path.join(ROOT, 'VARIABLES.md'), md + '\n');

const by = manifest.reduce((a, m) => ((a[m.platform] = (a[m.platform] || 0) + 1), a), {});
console.log(`built ${manifest.length} emails`, JSON.stringify(by), 'max KB', (Math.max(...manifest.map((m) => m.bytes)) / 1024).toFixed(1), '· images', ART.specs.size);
if (bad.length) { console.log(`VARIABLE GATE FAILED: ${bad.length} email(s)`); bad.forEach((g) => console.log(' ', g.id, 'missing:', g.missing.join(' | '), 'new:', g.added.join(' | '))); process.exit(1); }
console.log(`variable gate: clean (${gate.length}/${gate.length} match v1; expected changes: ${gate.filter((g) => g.expected.length).map((g) => g.id).join(', ') || 'none'})`);
