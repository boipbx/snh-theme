# Rebuild: critique per part (screenshot → critique → fix → re-shoot)

References: `docs/golive/reference-safecourt.md` (structure and quality) and `docs/golive/reference-snh-core.md` (feel).
Before shots: `rebuild/before/`. After shots: `rebuild/after/`. Side-by-side pairs: `rebuild/pairs/`.
"After" shots come from the test rig (live pages + this branch's CSS, JS and Liquid), because no preview theme exists yet.

## 1. Design system
| Round | What the screenshot showed | Fix |
|---|---|---|
| 1 | Three button looks on one page (glow, flat orange, black), two orange shades | One primary button in `snh-ds.css`; 25 Nov and 27 Nov button layers removed; `.v-btn` points at the DS button |
| 2 | Text in 30+ sizes, italics and serif accents in headings, weights 300–900 | Sizes snapped to 12/14/16/20/28/36, weights to 400–700, italics off (stylesheets, then Liquid style blocks) |
| 3 | Small uppercase labels above almost every heading | 110 eyebrows removed (`EYEBROWS-REMOVED.md`) |
| Left | Elite membership card scales its text with the card width (off scale by design); third-party widgets keep their own sizes | Listed, not changed |

Against Safecourt: one button, one type scale and plain headings now match. Against SNH CORE: same Inter, same warm page colour, same 12px radius and pill controls.

## 2. Product card (`pairs/card-row-1440.jpg`, `pairs/cards-whey-390.jpg`)
| Round | What the screenshot showed | Fix |
|---|---|---|
| 1 | No brand on the card; "N flavours" chip sat on the photo; black quick-add | Brand + name line; flavours moved to the meta line with stars; quick-add in the accent colour |
| 2 | Rows of uneven height when a name wrapped | Name always two lines, price row pinned; 20 runs, 0 uneven rows |
| 3 | "Bundle" chip doubled the ribbon printed on bundle photos | Chip skipped when the photo carries the ribbon (D5) |
| 4 | Sold-out card looked like the others | Photo at 50%, "Sold out" chip, no quick-add (`after/cards/soldout-*.jpg`) |
| Left | A few packshots (for example SiS Rego) sit smaller in the box than others because the source photo has more white margin | Needs new photos, not a theme change (For Pabasara) |

## 3. Product page (`pairs/pdp-essential-pre-workout-390-top.jpg`, `-1440-top.jpg`)
| Round | What the screenshot showed | Fix |
|---|---|---|
| 1 | Buy box in a different order from Safecourt; rating, stock, points squeezed in one line; brand logo and "3 / 12" on the photo | Fixed order: rating, title, price, Koko, benefits, options, stock, buttons, trust; photo carries only the Informed Sport mark |
| 2 | Price missing from the main button; button 44px | "Add to basket · Rs X", 52px, outlined "Buy it now" under it |
| 3 | Sticky bar kept the first photo after a flavour change; old rules hid the name on phones | Thumbnail follows the selected flavour; 10 leftover rules removed |
| 4 | Long page of filler below the buy box (stats band, compare table, second "You may also like", TikTok, guides, why-us, store FAQ) | Switched off in the 16 product templates; page ends with accordions, reviews, "Complete your routine" |
| 5 | Tabs on desktop and a "read more" clamp on phones | One set of closed accordions on every size |
| 6 | Reviews widget in its own font and colours | Judge.me on the DS tokens |
| 7 | Essential Pre-Workout lost "Save with a bundle" (its bundle links are empty; live found the bundles by description) | Same description rule added to the one bundle row (ba2fe77); shows RAW Premium Training Stack and RAW Full Loaded Stack again |
| Note | Full-page captures on desktop show the gallery between two photos and the sticky bar mid-page | Capture artefact (the capture resizes the window). Tall-window captures are used for the pairs; the gallery position was measured before and after to confirm |

## 4. Basket (`pairs/basket-one-item-390.jpg`, `basket-free-delivery-390.jpg`, `basket-empty-390.jpg`, `basket-page-1440.jpg`)
| Round | What the screenshot showed | Fix |
|---|---|---|
| 1 | "Rs 0 away" with an empty bar, truck at the start, "NaN points", a Rs 0 line | Root cause: a trailing comma broke the settings JSON, so every number was missing. Fixed (53806d4) and the script no longer trusts a missing number |
| 2 | Offer box with three lines of small text; one big suggestion card pushing the total off screen | One offer line "Add the X, save Rs Y"; two compact suggestion rows |
| 3 | Line items without brand; remove icon beside the stepper | Brand + name, variant, stepper left, price right, remove top-right, 72px photo |
| 4 | "red" matched inside "Unflavored" and added "(Red)" to an offer; blank offer thumbnail; price row overflowed on the basket page | All three fixed and re-shot |
| 5 | Header had a "View basket" link and a click & collect line competing with the tracker | Header is "Your basket (n)" + close; tracker is one line |

## What could not be judged here
- Lighthouse on the rebuilt theme and anything that needs Shopify to render the branch's Liquid in full (the 46 Liquid style blocks whose sizes were snapped): needs the preview theme.
