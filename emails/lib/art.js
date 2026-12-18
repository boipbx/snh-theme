// Images made for the v2 design (rendered by art.js at 3x into assets-v2/). Modules ask for an image here; the registry
// remembers every spec so `node art.js` can render what is missing. A real build points at A.V2_BASE (placeholder until
// the files are hosted); a preview build points at the local file.
const crypto = require('crypto');
const A = require('./assets');

// Real SNH photos (already hosted). The crops are CSS object-position values on a 552 × 460 frame.
const SRC = {
  cricket: A.F + 'cricket.jpg?width=2400', running: A.F + 'running.jpg?width=2400',
  nugegoda: A.F + 'snhnuge.webp?width=2400&format=pjpg', inside: A.F + 'khizerinsid.webp?width=2400&format=pjpg',
  instore: A.F + 'instore.webp?width=2400&format=pjpg', dehiwala: A.F + 'snh_dehiwala.webp?width=2400&format=pjpg',
};
const HEROES = {
  cricket: { src: 'cricket', pos: '50% 18%', zoom: 1, alt: 'An SNH athlete in an SNH shirt, ball in the air' },
  'cricket-close': { src: 'cricket', pos: '62% 12%', zoom: 1.45, alt: 'An SNH athlete in an SNH shirt, close up' },
  running: { src: 'running', pos: '50% 30%', zoom: 1, alt: 'An SNH runner in an SNH shirt' },
  'running-close': { src: 'running', pos: '48% 22%', zoom: 1.4, alt: 'An SNH runner in an SNH shirt, close up' },
  'store-nugegoda': { src: 'nugegoda', pos: '40% 50%', zoom: 1, alt: 'The SNH store in Nugegoda' },
  'store-inside': { src: 'inside', pos: '50% 50%', zoom: 1, alt: 'The SNH team in store' },
  'store-instore': { src: 'instore', pos: '50% 50%', zoom: 1, alt: 'Inside an SNH store' },
  'store-dehiwala': { src: 'dehiwala', pos: '50% 50%', zoom: 1, alt: 'The SNH store in Dehiwala' },
};

const specs = new Map();
let preview = false;
const setPreview = (p) => { preview = p; };
// previews load the hosted files once V2_BASE is a real address (the local copies in assets-v2/ only before that)
// previews load the hosted file when it is hosted (listed in assets-v2/hosted.json), the local copy otherwise
const fs = require('fs'), path = require('path');
const HOSTED_FILE = path.join(__dirname, '../assets-v2/hosted.json');
const hosted = new Set(fs.existsSync(HOSTED_FILE) ? require(HOSTED_FILE).files : []);
const url = (file) => (preview && !hosted.has(file) ? `../../../assets-v2/${file}` : A.V2_BASE + file);
const slug = (s) => String(s).toLowerCase().replace(/\*/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
const hash = (o) => crypto.createHash('sha1').update(JSON.stringify(o)).digest('hex').slice(0, 6);
function reg(spec, file) { specs.set(file, { ...spec, file }); return { file, src: url(file) }; }

// hero photo panel: 552 × 460, 24px radius, black and white, fades into the page black at the bottom
function hero(key) { const h = HEROES[key]; if (!h) throw new Error('unknown hero ' + key); return { ...reg({ kind: 'hero', key, src: SRC[h.src], pos: h.pos, zoom: h.zoom, w: 552, h: 460 }, `snh-v2-hero-${key}.jpg`), alt: h.alt, w: 552, h: 460 }; }
// photo card (newsletter, bundle): 552 × 300, black and white, square corners (the email rounds them with CSS, so
// they sit on the paper zone in light and dark mode)
function photo(key, pos = '50% 40%') { return { ...reg({ kind: 'photo', src: SRC[key], pos, w: 552, h: 300, square: true }, `snh-v2-pic-${key}-${hash(pos)}.jpg`), w: 552, h: 300 }; }
// headline: white bold sans, *words* in orange, on the hero black. Drawn 500px wide (34px on a 375 phone)
function headline(text) { const alt = text.replace(/\*/g, ''); return { ...reg({ kind: 'headline', text, w: 500 }, `snh-v2-h-${slug(text)}-${hash(text)}.png`), alt, w: 500 }; }
// buttons: pill 552 × 84 on a TRANSPARENT background (they sit on the paper zone, light or darkened).
// primary = orange with a white label; secondary = light #F4F1EC with a 2px ink edge and an ink label
function button(label, kind = 'primary') { return { ...reg({ kind: 'button', label, style: kind, w: 552, h: 84, clear: true }, `snh-v2-b${kind === 'primary' ? '1' : '2'}-${slug(label)}-${hash([label, kind, 'clear'])}.png`), alt: label, w: 552, h: 84 }; }
// the join between the hero and the paper zone: 24 × 24 corner, black outside the 24px curve, transparent inside
function corner(pos) { return { ...reg({ kind: 'corner', pos, w: 24, h: 24, clear: true }, `snh-v2-corner-${pos}.png`), w: 24, h: 24 }; }
// the three SNH Elite tiers as three images, 552 × 96 each, square corners (CSS rounds them). Rates and thresholds
// from the theme's SNH Elite settings (ELITE-ROADMAP.md)
const TIER_ALT = { bronze: 'Bronze: 3% back in points on every order, for every member.', silver: 'Silver: 7% back, from Rs 198,000 a year.', gold: 'Gold: 10% back, from Rs 300,000 a year.' };
function tierImages() { return ['bronze', 'silver', 'gold'].map((k) => ({ ...reg({ kind: 'tier', tier: k, w: 552, h: 96 }, `snh-v2-tier-${k}.jpg`), alt: TIER_ALT[k], w: 552, h: 96 })); }

module.exports = { HEROES, SRC, specs, setPreview, hero, photo, headline, button, corner, tierImages, hosted };
