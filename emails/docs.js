// Generate INDEX.md, ASSETS.md, SETUP-SHOPIFY.md and preview/index.html (gallery) from manifest.json.   node docs.js
const fs = require('fs'), path = require('path');
const man = require('./manifest.json');
const A = require('./lib/assets');
const W = (f, s) => fs.writeFileSync(path.join(__dirname, f), s);
const cell = (s) => String(s).replace(/\|/g, '\\|').replace(/\n/g, ' ');
const by = (p) => man.filter((m) => m.platform === p);

// INDEX.md
const idx = ['# SNH emails: index', '', `${man.length} emails · Shopify notifications: ${by('shopify').length} · Klaviyo flows + campaigns: ${by('klaviyo').length}. Design v2 (branch \`emails-v2\`): a black hero of images (#0E0E0E, locked) over a light paper zone with all live text (white #FFFFFF, cards #F4F1EC, dividers #E3DCD0, text #111111 / #4A4640, key figures orange #E8551E), product panels locked #F4F1EC; Inter with Helvetica / Arial fallbacks. See DECISIONS-V2.md D32–D35. Built from \`lib/catalog.js\` + \`lib/modules.js\` by \`build.js\` (tables with inline styles, 600px) + a plain-text version each; hero photos, headlines, buttons, tier rows and the corner pieces are images from \`assets-v2/\` (hosted in Shopify Files; new ones to host are in HOSTING.md); paste-ready copies in \`dist-ready/\`. Rebuild: \`cd emails && npm install && npm run build && npm run art && npm run check && npm run docs && npm run shots\`. v1 (the white design) is kept in \`v1/\`. Decisions: DECISIONS-V2.md.`, '',
  'Paste the **HTML** file. Subject, preheader and the A/B subject are below (and in `manifest.json`). Gallery: `emails/preview/index.html`.', ''];
for (const p of ['shopify', 'klaviyo']) {
  idx.push(`## ${p === 'shopify' ? 'Shopify notifications' : 'Klaviyo flows and campaigns'}`, '', '| # | name | group | trigger · timing | subject | A/B subject | preheader | file | variables | paste into |', '|---|---|---|---|---|---|---|---|---|---|');
  by(p).forEach((m, i) => idx.push(`| ${i + 1} | ${cell(m.name)} | ${cell(m.group)} | ${cell(m.trigger)} · ${cell(m.timing)} | ${cell(m.subject)} | ${cell(m.alt_subject)} | ${cell(m.preheader)} | \`${m.html}\` (+ .txt) | ${cell(m.vars.join(', '))} | ${cell(m.paste)} |`));
  idx.push('');
}
W('INDEX.md', idx.join('\n') + '\n');

// ASSETS.md
const used = {};
for (const m of man) { const h = fs.readFileSync(path.join(__dirname, '..', m.html), 'utf8'); for (const [k, u] of Object.entries(A)) if (h.includes(u.replace(/&/g, '&amp;')) || h.includes(u)) (used[k] = used[k] || []).push(m.id); }
const specs = require('./assets-v2/specs.json');
const v2used = {};
for (const m of man) { const h = fs.readFileSync(path.join(__dirname, '..', m.html), 'utf8'); for (const sp of specs) if (h.includes(A.V2_BASE + sp.file)) (v2used[sp.file] = v2used[sp.file] || []).push(m.id); }
const what = (sp) => sp.kind === 'hero' ? `hero photo (${sp.key}), from ${sp.src.replace(/^.*\/files\//, '').replace(/\?.*$/, '')}` : sp.kind === 'photo' ? `photo card, from ${sp.src.replace(/^.*\/files\//, '').replace(/\?.*$/, '')}` : sp.kind === 'headline' ? `headline: ${sp.text.replace(/\*/g, '')}` : sp.kind === 'button' ? `${sp.style} button: ${sp.label}` : 'SNH Elite tier rows';
W('ASSETS.md', ['# Images used in the emails', '', '## Already hosted', '', 'Absolute https URLs on Shopify\'s CDN. `files/…` are Shopify Files (Content → Files); `t/36/assets/…` are assets of theme 189832462590 (snh-theme/feat/theme-v2): they keep working once that theme is published, but if you delete or replace the theme, upload `snh-koko.png` to Files and update `emails/lib/assets.js`, then rebuild. WebP store photos are requested as progressive JPEG (`format=pjpg`) so Outlook shows them. Product images in order / cart emails come from the platform (Shopify line items, Klaviyo event data). All URLs are checked by `npm run check` (CHECK.md). The photo keys are also the sources of the v2 hero images below.', '',
  '| key | url | used directly in |', '|---|---|---|', ...Object.entries(A).filter(([k]) => !['V2_BASE', 'F'].includes(k)).map(([k, u]) => `| ${k} | ${u} | ${(used[k] || []).length} emails |`), '',
  (/\.invalid\//.test(A.V2_BASE) ? `## v2 images to host (${specs.length} files in \`emails/assets-v2/\`)` : `## v2 images (${specs.length} files in \`emails/assets-v2/\`, hosted)`), '', /\.invalid\//.test(A.V2_BASE) ? `Made for the black design at 3x by \`npm run art\` (Playwright) from the real SNH photos above. The templates point at the placeholder \`${A.V2_BASE}<file name>\`. Upload every file to Shopify Files with exactly this name, then set \`V2_BASE\` in \`lib/assets.js\` and run the build. Until then the templates must not be pasted into Shopify or Klaviyo.` : `Made for the black design at 3x by \`npm run art\` (Playwright) from the real SNH photos above, and hosted in Shopify Files with the same names. The templates load them from \`${A.V2_BASE}<file name>\`; \`npm run check\` requests every one (CHECK.md).`, '',
  '| file | what | size | used in |', '|---|---|---|---|', ...specs.map((sp) => `| ${sp.file} | ${cell(what(sp))} | ${(fs.statSync(path.join(__dirname, 'assets-v2', sp.file)).size / 1024).toFixed(0)} KB | ${(v2used[sp.file] || []).join(', ')} |`)].join('\n') + '\n');

// SETUP-SHOPIFY.md
W('SETUP-SHOPIFY.md', ['# Shopify notifications: setup', '', 'Admin → **Settings → Notifications → Customer notifications**. For each row: open the notification → **Edit code** → replace the **Email body (HTML)** with the file below → set the **Email subject** → **Preview** (Shopify shows a Liquid error if a variable is not available) → **Send test email** → **Save**. Keep a copy of the default first (Shopify has "Revert to default").', '',
  'Shopify notifications do not take a separate preheader or plain-text field: the preheader is built into the HTML (hidden first line) and Shopify makes its own text part. The `.txt` files are for reference.', '',
  '| notification (admin path) | file | subject | variables used |', '|---|---|---|---|',
  ...by('shopify').map((m) => `| ${cell(m.paste.replace('Settings → Notifications → Customer notifications → ', ''))} | \`${m.html}\` | ${cell(m.subject)} | ${cell(m.vars.join(', '))} |`), '',
  '## Notes', '',
  '- **Points earned** (order confirmation) uses the customer metafield `custom.loyalty_tier` for the rate (Bronze 3, Silver 7, Gold 10) and 1 point = Rs 1. If the metafield is not set, it shows the Bronze rate.',
  '- **Payment note** reads the first transaction\'s gateway: "Koko", "Cash on Delivery (COD)" and "Bank Deposit" / manual methods show their own line. Rename the checks in the file if your payment method names differ.',
  '- **Draft order invoice**: the button uses `{{ invoice_url }}`. If Shopify\'s default template on your store uses a different link variable, copy that variable into the button.',
  '- **Out for delivery / Delivered** fire only for carriers that send tracking status to Shopify. Same-day Colombo riders use **Local order out for delivery** (Settings → Notifications → Local delivery).',
  '- **Ready for pickup** needs local pickup enabled at the store location (Settings → Shipping and delivery → Local pickup).',
  '- **Payment reminder** applies to orders with payment terms (manual / bank transfer). COD orders do not trigger it.',
  '- Sender email and the reply-to: Settings → Notifications → Sender email (use a monitored address; WhatsApp is the fastest support line in every email).', ''].join('\n') + '\n');

// gallery: before (v1) and after (v2) screenshots side by side, light / forced dark / Gmail dark simulation
const v1man = require('./v1/manifest.json');
const groups = [...new Set(man.map((m) => m.platform + '|' + m.group))];
const shot = (set, m, w, mode) => `compare/${set}/${m.platform}/${m.id}-${w}-${mode}.jpg`;
const fig = (label, set, m, w, mode = 'light', fixed = false) => `<figure class="w${w}"><figcaption>${label}</figcaption><a href="${shot(set, m, w, mode)}" data-w="${w}" data-set="${set}"${fixed ? ' data-fixed="1"' : ''}><img loading="lazy" src="${shot(set, m, w, mode)}" alt="${label}: ${m.name}"></a></figure>`;
const card = (m) => `<article class="e" id="${m.id}"><header><h3>${m.name}</h3><p>${m.platform === 'shopify' ? 'Shopify' : 'Klaviyo'} · ${m.group} · <code>${m.id}</code></p><p class="s">${m.subject}</p></header>
<div class="row">${fig('Before · 375', 'before', m, 375)}${fig('After · 375', 'after', m, 375)}${fig('After · Gmail iOS dark · 375', 'after', m, 375, 'gsim', true)}${fig('Before · 600', 'before', m, 600)}${fig('After · 600', 'after', m, 600)}</div>
<p class="links"><a href="html/${m.platform}/${m.id}.html">Open the v2 preview</a> · <a href="../v1/preview/html/${m.platform}/${m.id}.html">v1 preview</a> · <a href="../dist/${m.platform}/${m.id}.html">v2 HTML (paste file)</a> · <a href="../dist/${m.platform}/${m.id}.txt">text</a></p></article>`;
W('preview/index.html', `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>SNH emails · before and after</title>
<style>:root{--bg:#0E0E0E;--p:#171717;--l:#262626;--o:#E8551E;--g:#B8B2A9}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:#fff;font:15px/1.5 Inter,Helvetica,Arial,sans-serif}main{max-width:1500px;margin:0 auto;padding:28px 20px 80px}h1{font-size:34px;line-height:1.1;margin:0 0 6px;letter-spacing:-.5px}h1 span{color:var(--o)}p{color:var(--g);margin:0 0 10px;max-width:900px}code{color:#fff}.bar{position:sticky;top:0;z-index:2;background:var(--bg);padding:12px 0;border-bottom:1px solid var(--l);display:flex;flex-wrap:wrap;gap:8px;align-items:center}.bar button{font:inherit;color:#fff;background:var(--p);border:1px solid var(--l);border-radius:999px;padding:7px 14px;cursor:pointer}.bar button[aria-pressed=true]{background:var(--o);border-color:var(--o)}.bar a{color:var(--g);font-size:13px}h2{font-size:22px;margin:44px 0 6px}.e{background:var(--p);border-radius:16px;padding:18px;margin:16px 0}.e h3{margin:0;font-size:18px}.e header p{margin:2px 0;font-size:13px}.e .s{color:#fff}.row{display:flex;gap:14px;overflow-x:auto;align-items:flex-start;padding:10px 0}figure{margin:0;flex:none}figure.w375{width:188px}figure.w600{width:300px}figure img{width:100%;display:block;border-radius:10px;border:1px solid var(--l)}figcaption{font-size:12px;color:var(--g);margin-bottom:4px}.links{font-size:13px;margin:6px 0 0}.links a{color:#fff}</style></head><body><main>
<h1>SNH emails · <span>before and after</span></h1>
<p>${man.length} emails (${by('shopify').length} Shopify notifications, ${by('klaviyo').length} Klaviyo flows and campaigns). Before = v1 (white design, branch <code>emails</code>), after = v2 (black SNH hero over a light paper zone, branch <code>emails-v2</code>). Screenshots of the preview builds (sample data: Nimal, order #18452) at 375 and 600 wide. Click a screenshot for full size.</p>
<p>v2 has two zones: a black hero of images (logo, photo, headline) and a light paper zone that holds every piece of live text, written as a normal light email so Gmail's dark mode can darken it cleanly (DECISIONS-V2.md D32). Light = as written (Gmail's light mode changes nothing). Gmail iOS dark = a simulation by the rule measured on a real iPhone: text lightness inverted everywhere, background lightness inverted only where there is no background-image gradient (#F4F1EC lands on the measured #2B2725), images, orange and locked cells left alone. Dark (forced) = Chromium's own auto-darkening, as some Android mail apps do. Text contrast in light and the Gmail simulation: CONTRAST.md.</p>
<div class="bar" role="group" aria-label="Mode"><button data-mode="light" aria-pressed="true">Light</button><button data-mode="gsim" aria-pressed="false">Gmail iOS dark</button><button data-mode="dark" aria-pressed="false">Dark (forced)</button>${groups.map((g) => `<a href="#g-${g.replace(/\W+/g, '-')}">${g.split('|')[1]}</a>`).join(' ')}</div>
${groups.map((g) => `<h2 id="g-${g.replace(/\W+/g, '-')}">${g.split('|')[0] === 'shopify' ? 'Shopify · ' : 'Klaviyo · '}${g.split('|')[1]}</h2>${man.filter((m) => m.platform + '|' + m.group === g).map(card).join('')}`).join('')}
</main>
<script>
document.querySelectorAll('.bar button').forEach((b) => b.addEventListener('click', () => {
  const mode = b.dataset.mode;
  document.querySelectorAll('.bar button').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  // files per set: before has light / dark (375, 600) and the old gmail sim (375); after has light / gsim (375, 600)
  // and dark (375). A mode a set does not have at that width shows light.
  const have = { before: { light: [375, 600], dark: [375, 600], gsim: [] }, after: { light: [375, 600], gsim: [375, 600], dark: [375] } };
  document.querySelectorAll('figure a:not([data-fixed])').forEach((a) => { const w = +a.dataset.w; const m = have[a.dataset.set][mode].includes(w) ? mode : 'light'; const src = a.getAttribute('href').replace(/-(light|dark|gmail|gsim)\.jpg$/, '-' + m + '.jpg'); a.href = src; a.querySelector('img').src = src; });
}));
</script></body></html>`);
console.log('docs written');
