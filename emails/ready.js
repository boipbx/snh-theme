// Copy the 59 finished templates to dist-ready/ exactly as they go into Shopify and Klaviyo, with one INDEX.md that
// gives each file's subject line, preview text and where it goes.   node ready.js   (after npm run build + npm run check)
// Refuses to run if any template still points at a placeholder image, if CHECK.md is missing or reports a problem, or
// if the counts are not 15 Shopify + 44 Klaviyo. The copies are byte-identical to dist/ (checked with sha256).
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const man = require('./manifest.json');
const OUT = path.join(__dirname, 'dist-ready');
const sha = (b) => crypto.createHash('sha256').update(b).digest('hex');
const fail = (msg) => { console.error('dist-ready NOT written: ' + msg); process.exit(1); };

const check = fs.existsSync(path.join(__dirname, 'CHECK.md')) ? fs.readFileSync(path.join(__dirname, 'CHECK.md'), 'utf8') : '';
if (!/no problems/.test(check.split('\n').slice(0, 6).join('\n')) || /offline/.test(check.split('\n')[2] || '')) fail('run npm run check (online) first; CHECK.md must report no problems');
const by = { shopify: man.filter((m) => m.platform === 'shopify'), klaviyo: man.filter((m) => m.platform === 'klaviyo') };
if (by.shopify.length !== 15 || by.klaviyo.length !== 44) fail(`expected 15 Shopify + 44 Klaviyo, found ${by.shopify.length} + ${by.klaviyo.length}`);

fs.rmSync(OUT, { recursive: true, force: true });
const rows = { shopify: [], klaviyo: [] };
for (const p of ['shopify', 'klaviyo']) {
  fs.mkdirSync(path.join(OUT, p), { recursive: true });
  by[p].forEach((m, i) => {
    const src = fs.readFileSync(path.join(__dirname, '..', m.html));
    if (/\.invalid\//.test(src.toString())) fail(m.id + ' still points at a placeholder image');
    fs.writeFileSync(path.join(OUT, p, m.id + '.html'), src);
    if (sha(fs.readFileSync(path.join(OUT, p, m.id + '.html'))) !== sha(src)) fail(m.id + ' copy differs');
    const cell = (s) => String(s).replace(/\|/g, '\\|');
    const where = m.id === 'cart-3' ? cell(m.paste.replace(/ \(conditional block[^)]*\)/, '')) + '. The bundle condition is already in the HTML, so no extra conditional block is needed.' : cell(m.paste);
    rows[p].push(`| ${i + 1} | \`${p}/${m.id}.html\` | ${cell(m.subject)} | ${cell(m.preheader)} | ${where} | ${(m.bytes / 1024).toFixed(1)} KB |`);
  });
}
const head = '| # | file | subject line | preview text | where it goes | size |\n|---|---|---|---|---|---|';
const hostingMd = fs.existsSync(path.join(__dirname, 'HOSTING.md')) ? fs.readFileSync(path.join(__dirname, 'HOSTING.md'), 'utf8') : '';
const toHost = (hostingMd.match(/^- `/gm) || []).length;
if (toHost) fs.writeFileSync(path.join(OUT, 'HOSTING.md'), hostingMd);
const md = ['# SNH emails v2: ready to paste', '',
  ...(toHost ? [`> **Not ready to paste yet: host ${toHost} new images first.** The templates use ${toHost} new files (the transparent buttons, the corner pieces that join the black hero to the light zone, the tier rows and the photo cards) that are not on the store's Files yet. The list is in \`HOSTING.md\` next to this file. Upload them with the same names, run \`npm run check\` until it reports nothing to host, then paste.`, ''] : []),
  `${man.length} templates: ${by.shopify.length} Shopify notifications and ${by.klaviyo.length} Klaviyo emails, copied byte for byte from \`emails/dist/\` by \`node ready.js\` after a clean \`npm run check\` (see \`emails/CHECK.md\`). Every image is on the store's own address (\`https://www.sportsnutritionhub.lk/cdn/shop/files/…\`).`, '',
  'How to paste:', '',
  '- **Shopify**: open the notification under Settings → Notifications, choose Edit code, replace the email body (HTML) with the whole file, and set the subject to the subject line below (Liquid included, as written). Use Preview, then Save.',
  '- **Klaviyo**: in the flow email, pick the HTML editor (or create an HTML template), paste the whole file, set the subject and preview text below, then preview with a test profile and a sample event before switching the email live. The Klaviyo files contain `{% unsubscribe %}` and `{% manage_preferences %}` once each.',
  '- Check the Klaviyo prices in that preview first: they now print with a thousands comma (`Rs 8,499`) using `floatformat`, `length` and `slice` (`lib/price.js`), which was tested in Django but not in Klaviyo itself.', '',
  'Do not use the old `klaviyo/` push scripts to upload these; paste by hand.', '',
  `## Shopify (${by.shopify.length})`, '', head, ...rows.shopify, '', `## Klaviyo (${by.klaviyo.length})`, '', head, ...rows.klaviyo, ''].join('\n');
fs.writeFileSync(path.join(OUT, 'INDEX.md'), md);
console.log(`dist-ready: ${by.shopify.length} Shopify + ${by.klaviyo.length} Klaviyo + INDEX.md${toHost ? ` (+ HOSTING.md: ${toHost} images to host first)` : ''}`);
