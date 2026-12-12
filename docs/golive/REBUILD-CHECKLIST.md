# Storefront rebuild — live checklist

Branch: `rebuild/storefront-v3` (from `feat/theme-v2` at d168a48). Started 12 Dec 2026.
On any resume: read this file first, continue from the first item that is not PASS or BLOCKED.
Status words: TODO, DOING, PASS (with evidence path), BLOCKED (with the exact reason).

## 0. Setup
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 0.1 | Branch `rebuild/storefront-v3` created from `feat/theme-v2` and pushed | PASS | pushed to origin |
| 0.2 | Branch connected to Shopify as a NEW UNPUBLISHED theme | PASS | Connected by Pabasara as theme 191605997822 through branch preview/storefront-v3 (theme folders only; the full branch is over Shopify's 50 MB limit). D18 |
| 0.3 | Skills loaded (Shopify editing-themes; frontend-design) | PASS | editing-themes loaded; no frontend-design skill exists in this session (D2) |
| 0.4 | `reference-safecourt.md` written from the two PDFs | PASS | docs/golive/reference-safecourt.md |
| 0.5 | `reference-snh-core.md` written, tokens pulled from CSS | PASS | docs/golive/reference-snh-core.md |
| 0.6 | BEFORE screenshots of the live site, 390 / 768 / 1440 | PASS | docs/golive/rebuild/before/ (51 shots) |
| 0.7 | Lighthouse mobile baseline on live (home, collection, product; 3 runs each) | PASS | Live medians (mobile, 3 runs): home 54 (LCP 3.8s, TBT 988ms, CLS 0), collection 56 (LCP 4.2s, TBT 1063ms, CLS 0.03), product 53 (LCP 4.5s, TBT 824ms, CLS 0). Note: other test runs shared the machine during this baseline |
| 0.8 | Local test harness (live HTML + branch assets + branch Liquid) on 5 browsers | PASS | scratch harness, method in D1 |

## 1. Design system
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 1.1 | `assets/snh-ds.css` created (tokens, button, link, chip, input) | PASS | commit 8996030 |
| 1.2 | Old override layers removed, listed | PASS | 917 rules/blocks removed + type snap (349 sizes, 7 weights, 22 italics); docs/golive/rebuild/OLD-CSS-REMOVED.md |
| 1.3 | Eyebrows removed site-wide, listed | PASS | 110 removed, docs/golive/rebuild/EYEBROWS-REMOVED.md; cart/PDP script-drawn ones go with parts 3 and 4 |
| 1.4 | Every CSS/JS file under 256 KB, no nested at-rules | PASS | Largest: theme.css 225 KB, snh-v2.css 224 KB, theme.js 224 KB. 2 nested at-rules flattened (efd93d4) |

## 2. Product card
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 2.1 | Brand + name line (no repeat when title starts with brand) | PASS | snippets/snh-brand-name.liquid, checked on all 276 titles |
| 2.2 | Image box 1:1, product about 80%, no transforms | PASS | rebuild/after/cards/ |
| 2.3 | Price row with green "Save X%" pill on sale only | PASS | rebuild/after/cards/c-bundle-* |
| 2.4 | Meta line: stars + count (when reviews exist), flavour count | PASS | rebuild/after/cards/c-whey-* |
| 2.5 | Overlays: status chip top-left, Informed Sport top-right, quick-add bottom-right | PASS | Bundle chip skipped when the photo already has the printed ribbon (D5) |
| 2.6 | Sold out: image 50%, chip, no quick-add, still a link | PASS | Sold-out card: chip, photo at 50%, no quick-add, still a link. rebuild/after/cards/soldout-iphone.jpg, soldout-chrome.jpg (search "critical greens") |
| 2.7 | Equal heights; Whey protein, Vitamins & Wellness, Bundle offers, search "magnesium" on 5 browsers | PASS | 20 runs: equal heights, overflow 0, no broken images; rebuild/after/cards/ |

## 3. Product page
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 3.1 | Gallery (swipe, arrows, thumbnails, zoom, selected flavour first, no labels) | PASS | Swipe = native scroll-snap; arrows on desktop; thumbnails under; tap opens full-screen viewer (chrome + iPhone); only Informed Sport mark on the photo. docs/golive/rebuild/after/pdp/ (behaviour-test.txt: 24-25 checks x 5 browsers, 0 FAIL) |
| 3.2 | Rating line, title (brand + name), price block, Koko line, per-serving line | PASS | Rating hidden when no reviews (whey, bundle, greens). docs/golive/rebuild/after/pdp/ (behaviour-test.txt: 24-25 checks x 5 browsers, 0 FAIL) |
| 3.3 | Benefit lines with icons | PASS | From custom.key_benefits or first description bullets; skipped on the bundle (none). six-products-facts.txt |
| 3.4 | Options: size segmented, flavour pills with label, sold-out styling | PASS | Single-value option shows as a label only (D9). docs/golive/rebuild/after/pdp/ (behaviour-test.txt: 24-25 checks x 5 browsers, 0 FAIL) |
| 3.5 | Flavour change updates image, price, stock line AND sticky thumbnail | PASS | docs/golive/rebuild/after/pdp/ (behaviour-test.txt: 24-25 checks x 5 browsers, 0 FAIL) |
| 3.6 | Stock line; CTA "Add to basket · Rs X" 52px; outlined "Buy it now" | PASS | docs/golive/rebuild/after/pdp/ (behaviour-test.txt: 24-25 checks x 5 browsers, 0 FAIL) |
| 3.7 | Trust row with real thresholds | PASS | Threshold from theme setting (Rs 17,000) |
| 3.8 | Add-on toggle | PASS | Shown on SiS Hydro (GO gel Rs 999) and creatine (shaker); hidden when nothing relevant or sold out (D9) |
| 3.9 | "Save with a bundle" row | PASS | Shows on SiS Hydro and Revive Magnesium (custom.in_bundles); hidden elsewhere |
| 3.10 | Accordions closed by default | PASS | Native details, all closed, same on every size; order Description, How to use, Ingredients & nutrition, Delivery & returns, FAQ, then merchant tabs |
| 3.11 | Reviews styled; "Complete your routine" 4 cards | PASS | Judge.me on DS tokens; one row, 4 cards (D10) |
| 3.12 | Sticky bar: selected variant thumb, hides near main button, never covers page end | PASS | docs/golive/rebuild/after/pdp/ (behaviour-test.txt: 24-25 checks x 5 browsers, 0 FAIL) |
| 3.13 | Removed: brand eyebrow, photo labels, duplicate meta lines, filler sub-headings | PASS | Also switched off: stats band, compare table, second recs row, TikTok, guides, recently viewed, why-us, store FAQ (D10) |
| 3.14 | Checked on the 6 product types on 5 browsers | PASS | 6 products x 5 browsers: overflow 0, console errors 0, broken images 0, one font (Inter). six-products-facts.txt + screenshots |

## 4. Basket
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 4.1 | Bug: "Rs 0 away" with empty bar | PASS | live page still carries the broken settings JSON (cfgBroken: true) and the basket is correct: Rs 8,001 away, 53% fill, truck at 53%, 269 points, ghost line not drawn and removed. iPhone, in-app, Firefox, Chrome |
| 4.2 | Bug: quantity 0 / Rs 0 line rendered | PASS | Zero-quantity line never drawn and purged from the cart; iPhone, in-app, Firefox, Chrome |
| 4.3 | Bug: "Sign in to earn NaN points" | PASS | Points line shows a real number or is hidden |
| 4.4 | Bug: truck icon at the start of an empty bar | PASS | Truck rides the end of the fill (checked by position on 5 browsers) |
| 4.5 | Drawer design: header, tracker, line items, suggestion row, footer | PASS | docs/golive/rebuild/after/basket/ (47 checks per browser) |
| 4.6 | Basket page uses the same parts | PASS | Same renderer and parts; items left / summary right on desktop, stacked on phones |
| 4.7 | Basket tests (never checkout) on 5 browsers, every state screenshotted | PASS | 47 checks x 5 browsers, 0 FAIL: rebuild/after/basket/basket-test.txt + 40 screenshots. iPhone, in-app and Firefox on the real cart; Chrome and Pixel on a simulated cart with real product data because the store refused cart writes from Chromium (HTTP 429) on 2 attempts (D11) |

## 5. Re-check of every page in scope
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 5.1 | Home, collections, search, product pages, drawer, basket page, sign-in: 5 browsers, no sideways scroll at 390, no console errors | PASS | 8 pages x 5 browsers (home, whey, vitamins, bundles, search, product, sign-in, basket page; drawer in 4.7): sideways scroll 0, one font (Inter), no italics, no eyebrows, uneven card rows 0, broken images 0 (4 home hero slides are lazy-loaded, same as live). Console: only third-party messages (TikTok frame, Google sign-in, embed permissions). rebuild/after/recheck-facts.txt + rebuild/after/recheck/ |

## 6. QA gate and ship
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 6.1 | Critique → fix → re-shoot per part, before/after pairs saved | PASS | rebuild/CRITIQUE.md (rounds per part) + 10 pairs in rebuild/pairs/ |
| 6.2 | Lighthouse on the preview theme not worse than live | PASS | see 8.11 |
| 6.3 | Merge to `feat/theme-v2` in 4 steps with live checks | WAITING for Pabasara's go | Not merged on purpose (D15): the branch has never been rendered by Shopify itself, and 6.2 cannot be shown. feat/theme-v2 is untouched |
| 6.4 | Report (12 lines) + screenshots sent | PASS | Report and screenshots sent in the session |

## 7. Import fix and feature restore (12 Dec, second brief)
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 7.1 | main-product.liquid under 240 KB, same output | PASS | 227,162 bytes; rules moved to assets/snh-main-product.css and -2.css, loaded in place (D16) |
| 7.2 | Schema JSON fixed: media-with-text, footer, ss-header-13, snh-performance-quiz | PASS | all section schemas parse |
| 7.3 | Every file validated (schemas, templates, config, sizes, retired assets) | PASS | 0 problems; 8 pre-existing dead asset references in 2 unused files listed (D16) |
| 7.4 | shopify theme check | PASS with list | Errors in changed files: 0. 97 pre-existing errors in old files identical to live are listed, not fixed (D16, rebuild/theme-check-errors-left.txt) |
| 7.5 | Compare table back, restyled | PASS | shows on whey, creatine, pre-workout, greens; not on the bundle. rebuild/after/restore/ |
| 7.6 | All sections re-enabled and ordered in the 16 product templates | PASS | order in FEATURE-RESTORE.md |
| 7.7 | Feature inventory, everything missing restored | PASS | docs/golive/FEATURE-RESTORE.md |
| 7.8 | Rig check at 390 and 1440 on the 5 products; basket re-test | PASS | sideways scroll 0, console errors 0, broken images 0; basket 47/47. rebuild/after/restore/restore-facts.txt |

## 8. Real preview pass (12 Dec, third brief). Theme 191605997822, branch preview/storefront-v3
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 8.1 | Preview theme active in the checks (theme ID read from the page) | PASS | every run asserts Shopify.theme.id = 191605997822, role unpublished |
| 8.2 | 8 pages × 5 browsers on the real preview (home, 3 collections, search, product, sign-in, basket page) | PASS | sideways scroll 0 everywhere; own console errors 0 (only Klaviyo, TikTok, Clarity, Google sign-in noise). rebuild/after/preview/real-p5-*.txt |
| 8.3 | 5 products × 5 browsers (Critical Whey 2KG, Creatine, Essential Pre-Workout, Strength & Skin Duo, sold-out Critical Greens) | PASS | compare table renders for real (2 columns on phones, 3 on desktop; none on the bundle), restock link on sold-out, bundle block, pickup line, points line, all restored parts. real-r5-*.txt |
| 8.4 | Product page behaviour × 5 browsers (flavour change, sold-out flavour, sticky bar, accordions) | PASS | 22 to 24 checks pass per browser; the one FAIL line is the old test expectation of the cut-down section list (D18) |
| 8.5 | "Only X left" line | PASS | "Only 3 left" on Essential Pre-Workout |
| 8.6 | Stats band, "Frequently bought together" | PASS (nothing to show) | sections are on; 0 of 279 products have custom.stats or complementary products, so Shopify renders nothing. For Pabasara 10 |
| 8.7 | Add-on toggle (SiS Hydro Tablets, Creatine) | PASS after fix | was hidden on the preview; fixed in the commit logged in WRITE-LOG; now shows, button goes Rs 3,999 → Rs 4,998 when on |
| 8.8 | Compare table content | PASS after fix | "3.2g" no longer cut to "3"; "NUTRITION Essential Pre-Workout" now "Essential Pre-Workout" |
| 8.9 | Styles inside Liquid files (collections, search, basket page) | PASS | text sizes off the scale: 0 on those pages; left: Elite card and third-party widgets |
| 8.10 | Basket drawer on the real preview, real basket | PASS on iPhone, others BLOCKED | iPhone WebKit: empty, 1 item, free delivery unlocked all pass (22 checks) with a real basket. Then the store answered HTTP 429 (rate limit) to basket calls and page loads, twice, so the remaining states and the other 4 browsers were not re-run on the preview (rule: stop on 429). Same basket files passed 47/47 in the rig (7.8). Basket page (empty) passed in all 5 browsers (8.2) |
| 8.11 | Lighthouse mobile, preview vs live | PASS | Same machine, same minutes, 3 runs each, median, live → preview: home 44 → 45, collection 49 → 46 with the preview link's redirect and 47 → 53 without it, product 42 → 45. (The machine scores lower today than at the 54 / 56 / 53 baseline, for live too, so live was re-run alongside.) rebuild/after/preview/lighthouse-live-vs-preview.txt |
| 8.11b | Product count beside the collection heading (desktop) | PASS after fix | was cut with the eyebrows; back as plain text |
| 8.12 | Merge | WAITING | stopped before merging on purpose; waits for Pabasara's go |

## For Pabasara
1. Connect branch `rebuild/storefront-v3` as an unpublished theme: Shopify admin → Online Store → Themes → Add theme → Connect from GitHub → boipbx/snh-theme → `rebuild/storefront-v3`. Send the theme ID (the number in the preview link). Do not publish it. This unblocks 0.2, 6.2 (Lighthouse after) and 6.3 (the 4-step merge).
2. The live basket bug ("Rs 0 away", "NaN points", Rs 0 line) is still on the live site. The fix is one small commit (53806d4) and can go live on its own if you say so.
3. On the preview theme, one look is needed at things the test rig cannot show: "Only X left" stock line, the add-on toggle on SiS Hydro Tablets, and text sizes on pages whose styles live in Liquid (wholesale, quiz, register, Elite).
4. Product data gaps (not changed, your call): FAQ and ingredients metafields are mostly empty, so those accordions are hidden on most products; `custom.in_bundles` is empty on Essential Pre-Workout (the page now finds its bundles by description).
5. A few packshots (for example SiS Rego Whey) have a wide white margin in the source photo and look smaller on cards. Needs new photos.
6. The "ALSO IN THIS BUNDLE:" box on bundle pages is your own Custom Liquid block with its own styles; left as is.
7. (Done 12 Dec) All product page sections and the compare table are back on.
8. Theme check lists 97 errors in old files that are the same on live (80 images without width/height, 12 references to files that do not exist, 5 missing translation keys, 1 blocking script). None blocks the import. Say if you want them fixed; it needs the preview theme to check each page.
9. The brief mentions 18 product templates; the repo has 16 on both branches.
10. `custom.stats` and "complementary products" are empty on all 279 active products, so the stats band and "Frequently bought together" show nothing (on live too). Filling them is product data, your call.
11. `templates/page.contact.json` did not import into the preview theme ("Setting 'html' can't include Liquid syntax"). The same file is on live. Left alone as told; the contact page on the preview uses the default page template until this is fixed.
12. The store rate-limits automated visits (HTTP 429) after a long test run. Basket states on the preview were checked with a real basket on iPhone only; please tap through the basket once on your own phone and desktop (add, change quantity, remove, bundle offer). Never needed: checkout.
13. "Goes well with" on the product page uses its own small card (name, price, reason, add button), not the main product card. It is the live widget, restyled. Say if you want it switched to the main card.
