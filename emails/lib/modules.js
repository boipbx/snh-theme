// SNH email modules, v2: the black SNH look. Every module returns table rows (<tr>…</tr>) for the 600px column and
// takes `t`, the tag helper: t.v(real, sample) prints the platform tag in a real build and the sample value in a
// preview build; t.loop(open, close, samples, row) repeats a row over the platform's line items (preview: over the
// samples); t.raw(real, sample) is for Liquid / Klaviyo control tags.
//
// Staying black everywhere (see DECISIONS-V2.md):
// - every table and cell carries bgcolor + background-color + a background-image gradient of the same colour
//   (build.js adds the page black to any table / cell that does not set its own colour), so Gmail's dark mode on
//   iPhone, which inverts colours but leaves background images alone, keeps the black;
// - neutral text (white, grey) sits inside the two Gmail blend wrappers (.gs > .gd), which only apply in Gmail
//   (u + .body) and turn Gmail's inverted text back to light;
// - hero photos, static headlines and buttons are images (they cannot be inverted).
const A = require('./assets');
const ART = require('./art');

const C = { bg: '#0E0E0E', panel: '#171717', line: '#262626', orange: '#E8551E', white: '#FFFFFF', grey: '#B8B2A9', dim: '#8C867D', paper: '#F4F1EC', ink: '#0E0E0E' };
const SANS = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";
const STORE = 'https://www.sportsnutritionhub.lk';
const WA = '94779773359', WA_FMT = '+94 77 977 3359';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bgs = (c) => `background-color:${c};background-image:linear-gradient(${c},${c});`;
const hasTag = (s) => /\{\{|\{%/.test(String(s));

// ---------- text ----------
// neutral text in the Gmail blend wrappers. tone: white | grey | dim
const TONE = { white: [C.white, 'tw'], grey: [C.grey, 'tg'], dim: [C.dim, 'td'] };
function tx(html, { tone = 'grey', size = 16, lh = 1.55, weight = 400, align = 'left', extra = '' } = {}) {
  const [col, cls] = TONE[tone];
  return `<div class="gs"><div class="gd ${cls}" style="font-family:${SANS};font-size:${size}px;line-height:${lh};font-weight:${weight};color:${col};text-align:${align};${extra}">${html}</div></div>`;
}
// orange text (numbers, accents): left outside the blend wrappers, Gmail's inversion barely moves a mid-lightness orange
const ox = (html, { size = 16, weight = 800, lh = 1.2, extra = '' } = {}) => `<div class="to" style="font-family:${SANS};font-size:${size}px;line-height:${lh};font-weight:${weight};color:${C.orange};${extra}">${html}</div>`;
// inline helpers inside a tx() block
const b = (s) => `<strong style="color:${C.white};font-weight:700;">${s}</strong>`;
const lnk = (label, href) => `<a href="${href}" style="color:${C.white};text-decoration:underline;font-weight:600;">${label}</a>`;

// one full-width row of the column. pad: CSS padding; the side padding drops to 20px on phones (.px)
const row = (inner, { pad = '0 24px', cls = 'px' } = {}) => `<tr><td class="${cls}" style="padding:${pad};">${inner}</td></tr>`;
const space = (h = 16) => `<tr><td height="${h}" style="height:${h}px;font-size:0;line-height:0;">&nbsp;</td></tr>`;
// a thin divider (a 1px cell, not a border: Gmail's dark mode inverts border colours)
const rule = (pad = '0') => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:${pad};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="1" bgcolor="${C.line}" style="height:1px;font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr></table>`;

// ---------- images ----------
function img(a, { href, w = a.w, h, alt = a.alt, radius = 0, extra = '' } = {}) {
  const hh = h || (a.h && Math.round((a.h * w) / a.w));
  const tag = `<img class="art fluid" src="${a.src}" width="${w}"${hh ? ` height="${hh}"` : ''} alt="${esc(alt)}" style="display:block;width:100%;max-width:${w}px;height:auto;border:0;outline:none;text-decoration:none;${radius ? `border-radius:${radius}px;` : ''}color:${C.white};font-family:${SANS};font-size:18px;font-weight:700;line-height:1.3;${extra}">`;
  return href ? `<a href="${href}" target="_blank" style="text-decoration:none;color:${C.white};">${tag}</a>` : tag;
}

// ---------- head ----------
function head(t, e) {
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<meta name="color-scheme" content="dark">
<meta name="supported-color-schemes" content="dark">
<title>${esc(e.subject.replace(/\{\{.*?\}\}/g, '').replace(/\s+/g, ' ').trim())}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>td,div,a,span,strong{font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]-->
<style>
:root{color-scheme:dark;supported-color-schemes:dark;}
html,body{margin:0 !important;padding:0 !important;width:100% !important;background-color:${C.bg};}
table,td{border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0;}
img{-ms-interpolation-mode:bicubic;}
a{color:${C.white};}
a[x-apple-data-detectors]{color:inherit !important;text-decoration:none !important;}
u + .body .gs{background:#000000;mix-blend-mode:screen;}
u + .body .gd{background:#000000;mix-blend-mode:difference;}
[data-ogsc] .tw{color:${C.white} !important;}
[data-ogsc] .tg{color:${C.grey} !important;}
[data-ogsc] .td{color:${C.dim} !important;}
[data-ogsc] .to{color:${C.orange} !important;}
[data-ogsb] .bgk{background-color:${C.bg} !important;}
@media only screen and (max-width:620px){
.wrap{width:100% !important;}
.px{padding-left:20px !important;padding-right:20px !important;}
.hl{font-size:34px !important;line-height:1.06 !important;}
.stack{display:block !important;width:100% !important;}
.stack-pad{padding:0 0 16px 0 !important;}
.pimg{width:72px !important;}
}
</style>
</head>`;
}

// ---------- page parts ----------
const logo = () => row(`<a href="${STORE}/" target="_blank" style="text-decoration:none;"><img src="${A.logo}" width="104" height="30" alt="SNH, Sports Nutrition Hub" style="display:block;margin:0 auto;width:104px;height:auto;border:0;color:${C.orange};font-family:${SANS};font-size:22px;font-weight:800;"></a>`, { pad: '32px 24px 28px' }).replace('<td class="px" style="', '<td class="px" align="center" style="');

// headline: an image for static text (no personal data), live text when the headline carries a tag.
// *words* are orange; in a live headline the orange part must be static text.
function headlineRow(t, h, live = false) {
  if (!live && !hasTag(h)) { const a = ART.headline(h); return row(img(a), { pad: '4px 24px 0' }); }
  const parts = String(h).split(/(\*[^*]+\*)/).filter(Boolean).map((p) => (p.startsWith('*') ? `<span class="to" style="color:${C.orange};">${p.slice(1, -1)}</span>` : `<span class="gs" style="display:inline;"><span class="gd tw" style="display:inline;color:${C.white};">${p}</span></span>`));
  return row(`<div class="hl" style="font-family:${SANS};font-size:50px;line-height:1.04;font-weight:800;letter-spacing:-1px;color:${C.white};">${parts.join('')}</div>`, { pad: '4px 24px 0' });
}

// split "Hi Nimal, we've got it. More text." into a white lead (first sentence) and grey body (the rest),
// never inside a tag or an HTML element
function splitLead(s) {
  const str = String(s); let depth = 0, inTag = false;
  for (let i = 0; i < str.length; i++) {
    const two = str.slice(i, i + 2);
    if (two === '{{' || two === '{%') { depth++; i++; continue; }
    if (two === '}}' || two === '%}') { depth--; i++; continue; }
    if (str[i] === '<') inTag = true; else if (str[i] === '>') inTag = false;
    if (!depth && !inTag && /[.!?]/.test(str[i]) && (i === str.length - 1 || str[i + 1] === ' ')) {
      // keep {% endif %} etc. that close right after the stop with the lead
      return [str.slice(0, i + 1).trim(), str.slice(i + 1).trim()];
    }
  }
  return [str, ''];
}

// hero: photo panel (fades into the black), headline, white bold lead line, grey body
function hero(t, { photo = 'cricket', h, live = false, lead, sub }) {
  const p = ART.hero(photo);
  let [l, rest] = lead ? [lead, sub || ''] : splitLead(sub || '');
  return [
    row(img(p, { radius: 24 }), { pad: '0 24px' }),
    space(8),
    headlineRow(t, h, live),
    l ? row(tx(l, { tone: 'white', size: 18, lh: 1.45, weight: 700 }), { pad: '18px 24px 0' }) : '',
    rest ? row(tx(rest), { pad: '10px 24px 0' }) : '',
    space(12),
  ].join('\n');
}

const text = (html, { tone = 'grey', size = 16, pad = '12px 24px' } = {}) => row(tx(html, { tone, size }), { pad });
// a white bold title with grey text below, for short sections
const section = (title, html) => row(tx(title, { tone: 'white', size: 18, weight: 700, lh: 1.35 }) + `<div style="height:6px;line-height:6px;font-size:0;">&nbsp;</div>` + tx(html), { pad: '16px 24px 8px' });

// buttons: hosted images wrapped in their link. kind: primary (orange) | secondary (white)
function button(label, href, { kind = 'primary', pad = '16px 24px 8px' } = {}) {
  return row(img(ART.button(label, kind), { href }), { pad });
}

// numbered steps: big orange number, white bold title, one grey line, thin dividers between
function steps(items) {
  const rows = items.map(([title, line], i) => `${i ? `<tr><td colspan="2" style="padding:0;">${rule()}</td></tr>` : ''}<tr>
    <td width="52" valign="top" style="width:52px;padding:18px 0 18px 0;vertical-align:top;">${ox(String(i + 1), { size: 34, lh: 1, extra: 'letter-spacing:-1px;' })}</td>
    <td valign="top" style="padding:20px 0 18px 4px;vertical-align:top;">${tx(title, { tone: 'white', size: 17, weight: 700, lh: 1.35 })}${line ? `<div style="height:4px;line-height:4px;font-size:0;">&nbsp;</div>${tx(line, { size: 15, lh: 1.5 })}` : ''}</td></tr>`).join('');
  return row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`, { pad: '4px 24px 8px' });
}

// card: a #171717 panel with 16px corners
const cardTable = (inner, { pad = '20px', border = '' } = {}) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.panel}" style="border-radius:16px;${border}"><tr><td bgcolor="${C.panel}" style="padding:${pad};border-radius:16px;">${inner}</td></tr></table>`;
const card = (inner, { pad = '20px', rowPad = '8px 24px', border = '' } = {}) => row(cardTable(inner, { pad, border }), { pad: rowPad });

// Koko line: "or 3 × Rs X with [Koko]". The Koko logo is dark blue on transparent, so it sits on a light chip
const kokoLine = (third) => `<span class="gs" style="display:inline;"><span class="gd tg" style="display:inline;font-family:${SANS};font-size:13px;color:${C.grey};">or 3 × ${third} with</span></span>&nbsp;<span style="display:inline-block;vertical-align:middle;${bgs(C.paper)}border-radius:6px;padding:3px 6px;line-height:0;"><img src="${A.koko}" alt="Koko" width="33" height="15" style="display:inline-block;vertical-align:middle;border:0;width:33px;height:15px;"></span>`;

// one product line: packshot on a light rounded panel, brand bold + name lighter, price, Koko
function productRowHtml({ img: src, brand, name, price, url, third, qty, meta }) {
  const title = brand ? `<strong style="font-weight:800;color:${C.white};">${brand}</strong> <span style="font-weight:400;color:${C.white};">${name}</span>` : `<span style="font-weight:600;color:${C.white};">${name}</span>`;
  const alt = brand ? `${brand} ${name}` : name;
  return `<tr><td class="pimg" width="88" valign="top" style="width:88px;padding:10px 0;vertical-align:top;"><a href="${url}" target="_blank" style="text-decoration:none;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="88" bgcolor="${C.paper}" style="border-radius:12px;"><tr><td bgcolor="${C.paper}" align="center" style="padding:6px;border-radius:12px;"><img src="${src}" alt="${esc(alt)}" width="76" height="76" style="display:block;width:76px;max-width:100%;height:auto;border:0;color:${C.ink};font-size:12px;"></td></tr></table></a></td>
    <td valign="top" style="padding:12px 0 10px 14px;vertical-align:top;"><a href="${url}" target="_blank" style="text-decoration:none;color:${C.white};">${tx(title, { tone: 'white', size: 16, lh: 1.35 })}</a>${meta ? tx(meta, { tone: 'dim', size: 13, lh: 1.5 }) : ''}${qty ? tx(`Qty ${qty}`, { tone: 'dim', size: 13, lh: 1.5 }) : ''}
    <div style="height:6px;line-height:6px;font-size:0;">&nbsp;</div>${tx(price, { tone: 'white', size: 17, weight: 800, lh: 1.3 })}${third ? `<div style="padding-top:4px;font-family:${SANS};font-size:13px;line-height:1.5;">${kokoLine(third)}</div>` : ''}</td></tr>`;
}
// product lines in a card (rows may come from a platform loop)
const productTable = (rowsHtml) => card(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rowsHtml}</table>`, { pad: '10px 16px' });

// totals in a card: [label, value, strong] or { raw } rows; dividers between
function totals(rows) {
  const div = `<tr><td style="padding:0;" colspan="2">${rule()}</td></tr>`;
  const tr = (k, v, strong, first) => `${first ? '' : div}<tr><td style="padding:12px 0;">${tx(k, { tone: strong ? 'white' : 'grey', size: strong ? 18 : 15, weight: strong ? 800 : 400, lh: 1.3 })}</td><td align="right" style="padding:12px 0;">${tx(v, { tone: 'white', size: strong ? 18 : 15, weight: strong ? 800 : 600, lh: 1.3, align: 'right' })}</td></tr>`;
  const body = rows.map((r, i) => (r.raw ? r.raw : tr(r[0], r[1], r[2], i === 0))).join('');
  return card(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${body}</table>`, { pad: '6px 20px' });
}
// a totals row as raw HTML (for rows inside a Liquid condition)
const totalsRowHtml = (k, v) => `<tr><td style="padding:0;" colspan="2">${rule()}</td></tr><tr><td style="padding:12px 0;">${tx(k, { size: 15, lh: 1.3 })}</td><td align="right" style="padding:12px 0;">${tx(v, { tone: 'white', size: 15, weight: 600, lh: 1.3, align: 'right' })}</td></tr>`;

// a note in a card: white bold start + grey text
const note = (html) => card(tx(html, { size: 15, lh: 1.55 }), { pad: '16px 20px' });

// a code box (gift card, discount, reward): dashed orange edge, the code large and white
const codeBox = (label, code, after = '') => card(`${tx(label, { tone: 'dim', size: 13, align: 'center', lh: 1.4 })}<div style="height:6px;line-height:6px;font-size:0;">&nbsp;</div>${tx(code, { tone: 'white', size: 28, weight: 800, align: 'center', lh: 1.2, extra: 'letter-spacing:2px;' })}${after}`, { pad: '20px', border: `border:2px dashed ${C.orange};` });

// SNH Elite card (live): tier swatch, tier word, member name, points, Rs value, progress to the next tier
const TIER = { bronze: ['#C98A5E', '#6B3A1D'], silver: ['#EEF1F4', '#9AA5B3'], gold: ['#F6DD8F', '#B98228'], member: [C.orange, '#8A2E0B'] };
function eliteCard(t, { tier = 'member', tierTag, name, points, value, pct, pctSample = 62, next }) {
  const [a, z] = TIER[tier] || TIER.member;
  const swatch = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="44"><tr><td width="44" height="44" bgcolor="${a}" style="width:44px;height:44px;border-radius:12px;background-color:${a};background-image:linear-gradient(135deg,${a},${z});font-size:0;line-height:0;">&nbsp;</td></tr></table>`;
  const inner = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td width="56" valign="middle" style="width:56px;vertical-align:middle;">${swatch}</td>
      <td valign="middle" style="vertical-align:middle;">${tx(`SNH Elite ${tierTag}`, { tone: 'white', size: 16, weight: 800, lh: 1.3 })}${tx(name, { tone: 'grey', size: 14, lh: 1.4 })}</td></tr></table>
    <div style="height:18px;line-height:18px;font-size:0;">&nbsp;</div>
    ${tx(`<span style="font-size:40px;font-weight:800;letter-spacing:-1px;line-height:1;">${points}</span>&nbsp;<span style="font-size:15px;font-weight:600;">points</span>`, { tone: 'white', size: 15, lh: 1.1 })}
    <div style="height:4px;line-height:4px;font-size:0;">&nbsp;</div>${tx(`Worth ${value}`, { tone: 'grey', size: 15, lh: 1.4 })}
    <div style="height:16px;line-height:16px;font-size:0;">&nbsp;</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.line}" style="border-radius:4px;"><tr>
      <td width="${t.preview ? pctSample : pct}%" height="8" bgcolor="${C.orange}" style="height:8px;font-size:0;line-height:0;border-radius:4px;">&nbsp;</td><td height="8" bgcolor="${C.line}" style="height:8px;font-size:0;line-height:0;border-radius:4px;">&nbsp;</td></tr></table>
    ${next ? `<div style="height:10px;line-height:10px;font-size:0;">&nbsp;</div>${tx(next, { tone: 'white', size: 14, weight: 600, lh: 1.4 })}` : ''}`;
  return card(inner, { pad: '22px' });
}
// a packshot or logo on the light panel (packshots are shot on white)
const packshot = (src, alt, w = 200) => row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.paper}" style="border-radius:16px;"><tr><td bgcolor="${C.paper}" align="center" style="padding:20px;border-radius:16px;"><img src="${src}" alt="${esc(alt)}" width="${w}" style="display:block;margin:0 auto;width:${w}px;max-width:100%;height:auto;border:0;color:${C.ink};font-family:${SANS};font-size:14px;"></td></tr></table>`, { pad: '8px 24px' });
// the three tiers (static image)
const tierRows = () => row(img(ART.tiers()), { pad: '8px 24px' });

// bundle offer card, then its button
function bundle(t, { title, line, price, save, url, img: photo }) {
  return [photo ? row(img(ART.photo(photo)), { pad: '8px 24px 0' }) : '', card(`${tx(title, { tone: 'white', size: 22, weight: 800, lh: 1.2 })}<div style="height:6px;line-height:6px;font-size:0;">&nbsp;</div>${tx(line, { size: 15 })}<div style="height:12px;line-height:12px;font-size:0;">&nbsp;</div>${tx(`${price}${save ? ` ${save}` : ''}`, { tone: 'white', size: 20, weight: 800, lh: 1.2 })}`, { pad: '20px 22px' }), button('See the bundle', url, { kind: 'secondary' })].join('\n');
}

// trust line, stores, WhatsApp, footer
const trust = () => row(tx('100% authentic&nbsp;&nbsp;·&nbsp;&nbsp;Official SiS distributor&nbsp;&nbsp;·&nbsp;&nbsp;Same-day Colombo delivery', { tone: 'white', size: 14, weight: 600, align: 'center', lh: 1.5 }), { pad: '24px 24px 8px' });
const STORES = [['Dehiwala', '133A Kawdana Road', '+94 77 977 3359'], ['Wattala', '880 Negombo Road', '+94 76 846 3359'], ['Nugegoda', '555 High Level Road', '+94 76 486 3359']];
const stores = () => row(rule() + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${STORES.map(([n, a, p], i) => `<td class="stack stack-pad" width="33%" valign="top" style="width:33%;vertical-align:top;padding:20px ${i < 2 ? '12px' : '0'} 4px 0;">${tx(`SNH ${n}`, { tone: 'white', size: 15, weight: 700, lh: 1.4 })}${tx(a, { size: 14, lh: 1.5 })}${tx(lnk(p, 'tel:' + p.replace(/\s/g, '')), { size: 14, lh: 1.5 })}</td>`).join('')}</tr></table>`, { pad: '16px 24px 0' });
const whatsapp = () => row(tx(`Questions? WhatsApp us on ${lnk(WA_FMT, `https://wa.me/${WA}`)}, every day 10am–7pm.`, { size: 15 }), { pad: '16px 24px 8px' });

function footer(t) {
  const soc = [['Instagram', 'https://www.instagram.com/sportsnutritionhub.lk/'], ['Facebook', 'https://www.facebook.com/sportsnutritionhub.lk/'], ['TikTok', 'https://www.tiktok.com/@sportsnutritionhub.lk'], ['WhatsApp', `https://wa.me/${WA}`]];
  const dl = (label, href) => `<a href="${href}" target="_blank" style="color:${C.dim};text-decoration:underline;">${label}</a>`;
  const legal = t.platform === 'klaviyo'
    ? `You're receiving this because you signed up at sportsnutritionhub.lk.<br>${t.raw(`{% unsubscribe 'Unsubscribe' %}`, dl('Unsubscribe', '#'))}&nbsp;&nbsp;·&nbsp;&nbsp;${t.raw(`{% manage_preferences 'Manage preferences' %}`, dl('Manage preferences', '#'))}`
    : 'This is a service email about your account or order with Sports Nutrition Hub.';
  return [space(24), row(rule(), { pad: '0 24px' }),
    row(tx('Sports Nutrition Hub&nbsp;&nbsp;·&nbsp;&nbsp;Sri Lanka', { tone: 'dim', size: 13, align: 'center', lh: 1.5, weight: 600 }), { pad: '28px 24px 10px' }),
    row(tx(soc.map(([n, u]) => dl(n, u)).join('&nbsp;&nbsp; ') + '&nbsp;&nbsp; ' + dl('sportsnutritionhub.lk', STORE + '/'), { tone: 'dim', size: 13, align: 'center', lh: 1.7 }), { pad: '0 24px 14px' }),
    row(tx(`Sports Nutrition Hub (Pvt) Ltd, 133A Kawdana Road, Dehiwala, Sri Lanka<br>${legal}`, { tone: 'dim', size: 12, align: 'center', lh: 1.6 }), { pad: '0 24px 40px' }),
  ].join('\n');
}

module.exports = { C, SANS, STORE, WA, WA_FMT, esc, bgs, hasTag, tx, ox, b, lnk, row, space, rule, img, head, logo, headlineRow, splitLead, hero, text, section, button, steps, card, cardTable, kokoLine, productRowHtml, productTable, totals, totalsRowHtml, note, codeBox, eliteCard, tierRows, packshot, bundle, trust, stores, whatsapp, footer, TIER };
