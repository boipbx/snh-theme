// SNH email modules, v2: the black SNH hero over a light "paper" zone. Every module returns table rows (<tr>…</tr>)
// for the 600px column and takes `t`, the tag helper: t.v(real, sample) prints the platform tag in a real build and the
// sample value in a preview build; t.loop(open, close, samples, row) repeats a row over the platform's line items
// (preview: over the samples); t.raw(real, sample) is for Liquid / Klaviyo control tags.
//
// Two zones (DECISIONS-V2.md D32, from a real Gmail-on-iPhone test):
// - HERO: logo, photo and headline are images on black that is LOCKED: bgcolor + background-color + a background-image
//   gradient of the same colour, which Gmail's dark mode leaves alone. No live text here: Gmail inverts text colour
//   even on a locked cell, so white text there turns near-black.
// - PAPER: every piece of live text, written as a normal light email (white zone, #F4F1EC cards, #111111 text) with
//   bgcolor + background-color only, NO gradient, no blend-mode, no colour overrides. Gmail's dark mode turns it into
//   dark cells with light text, and light mode shows it as written. Product image panels and the Koko chip inside the
//   paper zone are locked light (they hold images, not text). Buttons are images with a transparent background.
// paint() in build.js does the painting: a cell marked data-lock gets the gradient, everything else does not.
const A = require('./assets');
const ART = require('./art');

const C = {
  bg: '#0E0E0E', orange: '#E8551E', white: '#FFFFFF',
  paper: '#FFFFFF', card: '#F4F1EC', line: '#E3DCD0', ink: '#111111', ink2: '#4A4640',
  // small text: the brief asked for #6B665E, which is 5.7:1 on white and 5.0:1 on the card, under the 7:1 rule, so
  // small text uses the secondary tone (9.7:1 / 8.6:1) and is set apart by size only (D33)
  ink3: '#4A4640',
  panel: '#F4F1EC',
};
const SANS = "Inter, 'Helvetica Neue', Helvetica, Arial, sans-serif";
const STORE = 'https://www.sportsnutritionhub.lk';
const WA = '94779773359', WA_FMT = '+94 77 977 3359';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const bgs = (c) => `background-color:${c};background-image:linear-gradient(${c},${c});`;
const hasTag = (s) => /\{\{|\{%/.test(String(s));
// a locked cell (gradient): only for the black hero and for light panels that hold images
const lock = (c) => `bgcolor="${c}" data-lock`;

// ---------- text (paper zone) ----------
// tone: ink (main), ink2 (secondary), ink3 (small), orange (key figures, large and bold only).
// The old names still work: white → ink, grey → ink2, dim → ink3.
const TONE = { ink: C.ink, ink2: C.ink2, ink3: C.ink3, orange: C.orange, white: C.ink, grey: C.ink2, dim: C.ink3 };
function tx(html, { tone = 'ink2', size = 16, lh = 1.55, weight = 400, align = 'left', extra = '' } = {}) {
  return `<div style="font-family:${SANS};font-size:${Math.max(13, size)}px;line-height:${lh};font-weight:${weight};color:${TONE[tone] || C.ink2};text-align:${align};${extra}">${html}</div>`;
}
const ox = (html, { size = 20, weight = 800, lh = 1.2, extra = '' } = {}) => tx(html, { tone: 'orange', size, weight, lh, extra });
const b = (s) => `<strong style="color:${C.ink};font-weight:700;">${s}</strong>`;
const lnk = (label, href) => `<a href="${href}" style="color:${C.ink};text-decoration:underline;font-weight:600;">${label}</a>`;
const gap = (h) => `<div style="height:${h}px;line-height:${h}px;font-size:0;">&nbsp;</div>`;

// one full-width row of the column. Paper by default; zone 'hero' is locked black. Side padding 20px on phones (.px)
const row = (inner, { pad = '0 24px', cls = 'px', zone = 'paper', align = '' } = {}) => `<tr><td class="${cls}" ${zone === 'hero' ? lock(C.bg) : `bgcolor="${C.paper}"`}${align ? ` align="${align}"` : ''} style="padding:${pad};">${inner}</td></tr>`;
const space = (h = 16, zone = 'paper') => `<tr><td ${zone === 'hero' ? lock(C.bg) : `bgcolor="${C.paper}"`} height="${h}" style="height:${h}px;font-size:0;line-height:0;">&nbsp;</td></tr>`;
// a thin divider: a 1px plain cell (Gmail darkens it with the zone)
const rule = (pad = '0') => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="padding:${pad};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td height="1" bgcolor="${C.line}" style="height:1px;font-size:0;line-height:0;">&nbsp;</td></tr></table></td></tr></table>`;

// ---------- images ----------
// ink: the colour of the alt text when images are off (white in the hero, ink on paper)
function img(a, { href, w = a.w, h, alt = a.alt, radius = 0, extra = '', ink = C.ink } = {}) {
  const hh = h || (a.h && Math.round((a.h * w) / a.w));
  const tag = `<img class="art fluid" src="${a.src}" width="${w}"${hh ? ` height="${hh}"` : ''} alt="${esc(alt)}" style="display:block;width:100%;max-width:${w}px;height:auto;border:0;outline:none;text-decoration:none;${radius ? `border-radius:${radius}px;` : ''}color:${ink};font-family:${SANS};font-size:18px;font-weight:700;line-height:1.3;${extra}">`;
  return href ? `<a href="${href}" target="_blank" style="text-decoration:none;color:${ink};">${tag}</a>` : tag;
}

// ---------- head ----------
// no color-scheme meta and no :root rule: clients apply their normal dark handling to the paper zone
function head(t, e) {
  return `<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="X-UA-Compatible" content="IE=edge">
<meta name="x-apple-disable-message-reformatting">
<meta name="format-detection" content="telephone=no, date=no, address=no, email=no">
<title>${esc(e.subject.replace(/\{\{.*?\}\}/g, '').replace(/\s+/g, ' ').trim())}</title>
<!--[if mso]><noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript><style>td,div,a,span,strong{font-family:Arial,Helvetica,sans-serif !important;}</style><![endif]-->
<style>
html,body{margin:0 !important;padding:0 !important;width:100% !important;}
table,td{border-collapse:collapse;mso-table-lspace:0;mso-table-rspace:0;}
img{-ms-interpolation-mode:bicubic;}
a[x-apple-data-detectors]{color:inherit !important;text-decoration:none !important;}
@media only screen and (max-width:620px){
.wrap{width:100% !important;}
.px{padding-left:20px !important;padding-right:20px !important;}
.hl{font-size:30px !important;line-height:1.1 !important;}
.stack{display:block !important;width:100% !important;}
.stack-pad{padding:0 0 16px 0 !important;}
.pimg{width:76px !important;}
}
</style>
</head>`;
}

// ---------- page parts ----------
const logo = () => row(`<a href="${STORE}/" target="_blank" style="text-decoration:none;"><img src="${A.logo}" width="104" height="30" alt="SNH, Sports Nutrition Hub" style="display:block;margin:0 auto;width:104px;height:auto;border:0;color:${C.orange};font-family:${SANS};font-size:22px;font-weight:800;"></a>`, { pad: '32px 24px 28px', zone: 'hero', align: 'center' });

// the join: the paper zone's rounded corners (24px) cut out of the black. Each corner is a 24 × 24 image, black outside
// the curve and transparent inside, on a plain paper cell: in light mode white shows through, in Gmail's dark mode the
// darkened paper does, so the curve always meets the colour on each side and there is no seam (D34)
function join(edge) {
  const [l, r] = edge === 'top' ? [ART.corner('tl'), ART.corner('tr')] : [ART.corner('bl'), ART.corner('br')];
  const c = (a) => `<td width="24" bgcolor="${C.paper}" style="width:24px;padding:0;font-size:0;line-height:0;"><img src="${a.src}" width="24" height="24" alt="" role="presentation" style="display:block;width:24px;height:24px;border:0;"></td>`;
  return `<tr><td ${lock(C.bg)} style="padding:0;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${c(l)}<td bgcolor="${C.paper}" height="24" style="height:24px;padding:0;font-size:0;line-height:0;">&nbsp;</td>${c(r)}</tr></table></td></tr>`;
}

// live headline (it carries a tag, so it cannot be an image): large ink text at the top of the paper zone,
// *words* in orange (static words only)
function liveHeadline(h) {
  const parts = String(h).split(/(\*[^*]+\*)/).filter(Boolean).map((p) => (p.startsWith('*') ? `<span style="color:${C.orange};">${p.slice(1, -1)}</span>` : p));
  return row(`<div class="hl" style="font-family:${SANS};font-size:34px;line-height:1.1;font-weight:800;letter-spacing:-0.6px;color:${C.ink};">${parts.join('')}</div>`, { pad: '8px 24px 0' });
}

// split "Hi Nimal, we've got it. More text." into the greeting (first sentence) and the body (the rest),
// never inside a tag or an HTML element
function splitLead(s) {
  const str = String(s); let depth = 0, inTag = false;
  for (let i = 0; i < str.length; i++) {
    const two = str.slice(i, i + 2);
    if (two === '{{' || two === '{%') { depth++; i++; continue; }
    if (two === '}}' || two === '%}') { depth--; i++; continue; }
    if (str[i] === '<') inTag = true; else if (str[i] === '>') inTag = false;
    if (!depth && !inTag && /[.!?]/.test(str[i]) && (i === str.length - 1 || str[i + 1] === ' ')) return [str.slice(0, i + 1).trim(), str.slice(i + 1).trim()];
  }
  return [str, ''];
}

// hero zone (images only) → rounded join → the paper zone opens with the greeting (18px bold) and the body (16px)
function hero(t, { photo = 'cricket', h, live = false, lead, sub }) {
  const p = ART.hero(photo);
  const isLive = live || hasTag(h);
  const [l, rest] = lead ? [lead, sub || ''] : splitLead(sub || '');
  return [
    row(img(p, { radius: 24, ink: C.white }), { pad: '0 24px', zone: 'hero' }),
    isLive ? space(28, 'hero') : [space(8, 'hero'), row(img(ART.headline(h), { ink: C.white }), { pad: '4px 24px 0', zone: 'hero' }), space(32, 'hero')].join('\n'),
    join('top'),
    isLive ? liveHeadline(h) : '',
    l ? row(tx(l, { tone: 'ink', size: 18, lh: 1.45, weight: 700 }), { pad: `${isLive ? 16 : 4}px 24px 0` }) : '',
    rest ? row(tx(rest, { size: 16, lh: 1.6 }), { pad: '12px 24px 0' }) : '',
    space(12),
  ].join('\n');
}

const text = (html, { tone = 'ink2', size = 16, pad = '12px 24px' } = {}) => row(tx(html, { tone, size, lh: 1.6 }), { pad });
// an ink bold title with text below, for short sections
const section = (title, html) => row(tx(title, { tone: 'ink', size: 18, weight: 700, lh: 1.35 }) + gap(8) + tx(html, { lh: 1.6 }), { pad: '20px 24px 8px' });

// buttons: hosted images on a transparent background, wrapped in their link. kind: primary (orange) | secondary (light)
function button(label, href, { kind = 'primary', pad = '16px 24px 8px' } = {}) {
  return row(img(ART.button(label, kind), { href }), { pad });
}

// numbered steps: big orange number, ink bold title, one line, thin dividers between
function steps(items) {
  const rows = items.map(([title, line], i) => `${i ? `<tr><td colspan="2" style="padding:0;">${rule()}</td></tr>` : ''}<tr>
    <td width="48" valign="top" style="width:48px;padding:16px 0;vertical-align:top;">${ox(String(i + 1), { size: 30, lh: 1, extra: 'letter-spacing:-0.5px;' })}</td>
    <td valign="top" style="padding:17px 0 16px 4px;vertical-align:top;">${tx(title, { tone: 'ink', size: 16, weight: 700, lh: 1.4 })}${line ? gap(4) + tx(line, { size: 15, lh: 1.55 }) : ''}</td></tr>`).join('');
  return row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rows}</table>`, { pad: '4px 24px 8px' });
}

// card: a #F4F1EC panel with 16px corners (plain: Gmail darkens it to about #2B2725 with light text)
const cardTable = (inner, { pad = '20px', border = '' } = {}) => `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.card}" style="border-radius:16px;${border}"><tr><td bgcolor="${C.card}" style="padding:${pad};border-radius:16px;">${inner}</td></tr></table>`;
const card = (inner, { pad = '20px', rowPad = '12px 24px', border = '' } = {}) => row(cardTable(inner, { pad, border }), { pad: rowPad });

// Koko line: "or 3 × Rs X with [Koko]". The Koko logo is dark blue on transparent, so it sits on a locked light chip
const kokoLine = (third) => `<span style="font-family:${SANS};font-size:13px;color:${C.ink2};">or 3 × ${third} with</span>&nbsp;<span style="display:inline-block;vertical-align:middle;${bgs(C.panel)}border-radius:6px;padding:3px 6px;line-height:0;"><img src="${A.koko}" alt="Koko" width="33" height="15" style="display:block;border:0;width:33px;height:15px;color:${C.ink};font-size:13px;"></span>`;

const DIVROW = `<tr><td colspan="2" style="padding:0;">${rule()}</td></tr>`;
// one product line: packshot on a locked light panel (stays light in dark mode), the brand as stored then the name,
// 15px bold; quantity; price 16px bold; Koko
function productRowHtml({ img: src, brand, name, price, url, third, qty, meta }) {
  const title = brand ? `${brand} ${name}` : name;
  return `${DIVROW}<tr><td class="pimg" width="84" valign="top" style="width:84px;padding:16px 0;vertical-align:top;"><a href="${url}" target="_blank" style="text-decoration:none;"><table role="presentation" cellpadding="0" cellspacing="0" border="0" width="84" ${lock(C.panel)} style="border-radius:12px;"><tr><td ${lock(C.panel)} align="center" style="padding:6px;border-radius:12px;"><img src="${src}" alt="${esc(title)}" width="72" height="72" style="display:block;width:72px;max-width:100%;height:auto;border:0;color:${C.ink};font-size:13px;"></td></tr></table></a></td>
    <td valign="top" style="padding:16px 0 16px 16px;vertical-align:top;"><a href="${url}" target="_blank" style="text-decoration:none;color:${C.ink};">${tx(title, { tone: 'ink', size: 15, weight: 700, lh: 1.4 })}</a>${meta ? tx(meta, { tone: 'ink3', size: 13, lh: 1.5 }) : ''}${qty ? tx(`Qty ${qty}`, { tone: 'ink3', size: 13, lh: 1.5 }) : ''}
    ${gap(8)}${tx(price, { tone: 'ink', size: 16, weight: 700, lh: 1.3 })}${third ? `<div style="padding-top:6px;font-family:${SANS};font-size:13px;line-height:1.6;">${kokoLine(third)}</div>` : ''}</td></tr>`;
}
// product lines on the paper: each line opens with a divider (so it repeats inside a platform loop), one closes them
const productTable = (rowsHtml) => row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${rowsHtml}${DIVROW}</table>`, { pad: '8px 24px' });

// totals in a card: [label, value, strong] or { raw } rows; dividers between. The strong row (the total) is 20px bold
// with the figure in orange
function totals(rows) {
  const div = `<tr><td style="padding:0;" colspan="2">${rule()}</td></tr>`;
  const tr = (k, v, strong, first) => `${first ? '' : div}<tr><td style="padding:${strong ? '16px' : '12px'} 0;">${tx(k, { tone: strong ? 'ink' : 'ink2', size: strong ? 20 : 15, weight: strong ? 800 : 400, lh: 1.3 })}</td><td align="right" style="padding:${strong ? '16px' : '12px'} 0;">${tx(v, { tone: strong ? 'orange' : 'ink', size: strong ? 20 : 15, weight: strong ? 800 : 600, lh: 1.3, align: 'right' })}</td></tr>`;
  const body = rows.map((r, i) => (r.raw ? r.raw : tr(r[0], r[1], r[2], i === 0))).join('');
  return card(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">${body}</table>`, { pad: '6px 20px' });
}
// a totals row as raw HTML (for rows inside a Liquid condition)
const totalsRowHtml = (k, v) => `<tr><td style="padding:0;" colspan="2">${rule()}</td></tr><tr><td style="padding:12px 0;">${tx(k, { size: 15, lh: 1.3 })}</td><td align="right" style="padding:12px 0;">${tx(v, { tone: 'ink', size: 15, weight: 600, lh: 1.3, align: 'right' })}</td></tr>`;

// a note in a card
const note = (html) => card(tx(html, { size: 15, lh: 1.6 }), { pad: '18px 20px' });

// a code box (gift card, discount, reward): dashed orange edge, the code large in ink
const codeBox = (label, code, after = '') => card(`${tx(label, { tone: 'ink3', size: 13, align: 'center', lh: 1.4 })}${gap(8)}${tx(code, { tone: 'ink', size: 28, weight: 800, align: 'center', lh: 1.2, extra: 'letter-spacing:2px;' })}${after}`, { pad: '22px 20px', border: `border:2px dashed ${C.orange};` });

// SNH Elite card (live): tier swatch (locked gradient, no text on it), tier word, member name, points in orange,
// Rs value, progress to the next tier (orange fill locked, track plain)
const TIER = { bronze: ['#C98A5E', '#6B3A1D'], silver: ['#EEF1F4', '#9AA5B3'], gold: ['#F6DD8F', '#B98228'], member: [C.orange, '#8A2E0B'] };
function eliteCard(t, { tier = 'member', tierTag, name, points, value, pct, pctSample = 62, next }) {
  const [a, z] = TIER[tier] || TIER.member;
  const swatch = `<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="44"><tr><td width="44" height="44" ${lock(a)} style="width:44px;height:44px;border-radius:12px;background-color:${a};background-image:linear-gradient(135deg,${a},${z});font-size:0;line-height:0;">&nbsp;</td></tr></table>`;
  const inner = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>
      <td width="58" valign="middle" style="width:58px;vertical-align:middle;">${swatch}</td>
      <td valign="middle" style="vertical-align:middle;">${tx(`SNH Elite ${tierTag}`, { tone: 'ink', size: 16, weight: 800, lh: 1.35 })}${tx(name, { size: 14, lh: 1.45 })}</td></tr></table>
    ${gap(18)}
    ${tx(`<span style="font-size:40px;font-weight:800;letter-spacing:-1px;line-height:1;color:${C.orange};">${points}</span>&nbsp;<span style="font-size:16px;font-weight:700;color:${C.ink};">points</span>`, { tone: 'ink', size: 16, lh: 1.1 })}
    ${gap(6)}${tx(`Worth ${value}`, { size: 15, lh: 1.4 })}
    ${gap(16)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="${C.line}" style="border-radius:4px;"><tr>
      <td width="${t.preview ? pctSample : pct}%" height="8" ${lock(C.orange)} style="height:8px;font-size:0;line-height:0;border-radius:4px;">&nbsp;</td><td height="8" bgcolor="${C.line}" style="height:8px;font-size:0;line-height:0;border-radius:4px;">&nbsp;</td></tr></table>
    ${next ? gap(12) + tx(next, { tone: 'ink', size: 15, weight: 600, lh: 1.45 }) : ''}`;
  return card(inner, { pad: '22px' });
}
// a packshot or logo on a locked light panel (packshots are shot on white)
const packshot = (src, alt, w = 200) => row(`<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" ${lock(C.panel)} style="border-radius:16px;"><tr><td ${lock(C.panel)} align="center" style="padding:20px;border-radius:16px;"><img src="${src}" alt="${esc(alt)}" width="${w}" style="display:block;margin:0 auto;width:${w}px;max-width:100%;height:auto;border:0;color:${C.ink};font-family:${SANS};font-size:14px;"></td></tr></table>`, { pad: '12px 24px' });
// the three tiers: three images (metal gradient with the words drawn in), 12px apart, corners by CSS
const tierRows = () => row(ART.tierImages().map((a, i) => (i ? gap(12) : '') + img(a, { radius: 16 })).join(''), { pad: '12px 24px' });

// bundle offer: photo, card, then its button
function bundle(t, { title, line, price, save, url, img: photo }) {
  return [photo ? row(img(ART.photo(photo), { radius: 16 }), { pad: '12px 24px 0' }) : '', card(`${tx(title, { tone: 'ink', size: 20, weight: 800, lh: 1.25 })}${gap(8)}${tx(line, { size: 15, lh: 1.6 })}${gap(14)}${tx(`${price}${save ? ` ${save}` : ''}`, { tone: 'ink', size: 20, weight: 800, lh: 1.2 })}`, { pad: '20px 22px' }), button('See the bundle', url, { kind: 'secondary' })].join('\n');
}

// trust line, stores, WhatsApp, footer
const trust = () => row(tx('100% authentic&nbsp;&nbsp;·&nbsp;&nbsp;Official SiS distributor&nbsp;&nbsp;·&nbsp;&nbsp;Same-day Colombo delivery', { tone: 'ink', size: 14, weight: 600, align: 'center', lh: 1.6 }), { pad: '24px 24px 16px' });
const STORES = [['Dehiwala', '133A Kawdana Road', '+94 77 977 3359'], ['Wattala', '880 Negombo Road', '+94 76 846 3359'], ['Nugegoda', '555 High Level Road', '+94 76 486 3359']];
const stores = () => row(rule() + `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${STORES.map(([n, a, p], i) => `<td class="stack stack-pad" width="33%" valign="top" style="width:33%;vertical-align:top;padding:20px ${i < 2 ? '12px' : '0'} 4px 0;">${tx(`SNH ${n}`, { tone: 'ink', size: 15, weight: 700, lh: 1.45 })}${tx(a, { size: 14, lh: 1.55 })}${tx(lnk(p, 'tel:' + p.replace(/\s/g, '')), { size: 14, lh: 1.55 })}</td>`).join('')}</tr></table>`, { pad: '16px 24px 0' });
const whatsapp = () => row(tx(`Questions? WhatsApp us on ${lnk(WA_FMT, `https://wa.me/${WA}`)}, every day 10am–7pm.`, { size: 15, lh: 1.6 }), { pad: '16px 24px 8px' });

function footer(t) {
  const soc = [['Instagram', 'https://www.instagram.com/sportsnutritionhub.lk/'], ['Facebook', 'https://www.facebook.com/sportsnutritionhub.lk/'], ['TikTok', 'https://www.tiktok.com/@sportsnutritionhub.lk'], ['WhatsApp', `https://wa.me/${WA}`]];
  const dl = (label, href) => `<a href="${href}" target="_blank" style="color:${C.ink};text-decoration:underline;">${label}</a>`;
  const legal = t.platform === 'klaviyo'
    ? `You're receiving this because you signed up at sportsnutritionhub.lk.<br>${t.raw(`{% unsubscribe 'Unsubscribe' %}`, dl('Unsubscribe', '#'))}&nbsp;&nbsp;·&nbsp;&nbsp;${t.raw(`{% manage_preferences 'Manage preferences' %}`, dl('Manage preferences', '#'))}`
    : 'This is a service email about your account or order with Sports Nutrition Hub.';
  return [space(24), row(rule(), { pad: '0 24px' }),
    row(tx('Sports Nutrition Hub&nbsp;&nbsp;·&nbsp;&nbsp;Sri Lanka', { tone: 'ink', size: 14, align: 'center', lh: 1.5, weight: 700 }), { pad: '28px 24px 10px' }),
    row(tx(soc.map(([n, u]) => dl(n, u)).join('&nbsp;&nbsp; ') + '&nbsp;&nbsp; ' + dl('sportsnutritionhub.lk', STORE + '/'), { tone: 'ink3', size: 13, align: 'center', lh: 1.8 }), { pad: '0 24px 14px' }),
    row(tx(`Sports Nutrition Hub (Pvt) Ltd, 133A Kawdana Road, Dehiwala, Sri Lanka<br>${legal}`, { tone: 'ink3', size: 13, align: 'center', lh: 1.65 }), { pad: '0 24px 16px' }),
    join('bottom'), space(24, 'hero'),
  ].join('\n');
}

module.exports = { C, SANS, STORE, WA, WA_FMT, esc, bgs, lock, hasTag, tx, ox, b, lnk, gap, row, space, rule, img, head, logo, join, liveHeadline, splitLead, hero, text, section, button, steps, card, cardTable, kokoLine, productRowHtml, productTable, totals, totalsRowHtml, note, codeBox, eliteCard, tierRows, packshot, bundle, trust, stores, whatsapp, footer, TIER };
