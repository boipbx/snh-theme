# Storefront rebuild — live checklist

Branch: `rebuild/storefront-v3` (from `feat/theme-v2` at d168a48). Started 12 Dec 2026.
On any resume: read this file first, continue from the first item that is not PASS or BLOCKED.
Status words: TODO, DOING, PASS (with evidence path), BLOCKED (with the exact reason).

## 0. Setup
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 0.1 | Branch `rebuild/storefront-v3` created from `feat/theme-v2` and pushed | DOING | |
| 0.2 | Branch connected to Shopify as a NEW UNPUBLISHED theme | BLOCKED | 3 attempts, see REBUILD-DECISIONS.md D1. Needs Pabasara: connect the branch in Shopify admin. |
| 0.3 | Skills loaded (Shopify editing-themes; frontend-design) | DOING | |
| 0.4 | `reference-safecourt.md` written from the two PDFs | TODO | |
| 0.5 | `reference-snh-core.md` written, tokens pulled from CSS | TODO | |
| 0.6 | BEFORE screenshots of the live site, 390 / 768 / 1440 | TODO | `docs/golive/rebuild/before/` |
| 0.7 | Lighthouse mobile baseline on live (home, collection, product; 3 runs each) | TODO | |
| 0.8 | Local test harness (live HTML + branch assets + branch Liquid) on 5 browsers | TODO | |

## 1. Design system
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 1.1 | `assets/snh-ds.css` created (tokens, button, link, chip, input) | TODO | |
| 1.2 | Old override layers removed, listed | TODO | |
| 1.3 | Eyebrows removed site-wide, listed | TODO | |
| 1.4 | Every CSS/JS file under 256 KB, no nested at-rules | TODO | |

## 2. Product card
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 2.1 | Brand + name line (no repeat when title starts with brand) | TODO | |
| 2.2 | Image box 1:1, product about 80%, no transforms | TODO | |
| 2.3 | Price row with green "Save X%" pill on sale only | TODO | |
| 2.4 | Meta line: stars + count (when reviews exist), flavour count | TODO | |
| 2.5 | Overlays: status chip top-left, Informed Sport top-right, quick-add bottom-right | TODO | |
| 2.6 | Sold out: image 50%, chip, no quick-add, still a link | TODO | |
| 2.7 | Equal heights; Whey protein, Vitamins & Wellness, Bundle offers, search "magnesium" on 5 browsers | TODO | |

## 3. Product page
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 3.1 | Gallery (swipe, arrows, thumbnails, zoom, selected flavour first, no labels) | TODO | |
| 3.2 | Rating line, title (brand + name), price block, Koko line, per-serving line | TODO | |
| 3.3 | Benefit lines with icons | TODO | |
| 3.4 | Options: size segmented, flavour pills with label, sold-out styling | TODO | |
| 3.5 | Flavour change updates image, price, stock line AND sticky thumbnail | TODO | |
| 3.6 | Stock line; CTA "Add to basket · Rs X" 52px; outlined "Buy it now" | TODO | |
| 3.7 | Trust row with real thresholds | TODO | |
| 3.8 | Add-on toggle | TODO | |
| 3.9 | "Save with a bundle" row | TODO | |
| 3.10 | Accordions closed by default | TODO | |
| 3.11 | Reviews styled; "Complete your routine" 4 cards | TODO | |
| 3.12 | Sticky bar: selected variant thumb, hides near main button, never covers page end | TODO | |
| 3.13 | Removed: brand eyebrow, photo labels, duplicate meta lines, filler sub-headings | TODO | |
| 3.14 | Checked on the 6 product types on 5 browsers | TODO | |

## 4. Basket
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 4.1 | Bug: "Rs 0 away" with empty bar | TODO | |
| 4.2 | Bug: quantity 0 / Rs 0 line rendered | TODO | |
| 4.3 | Bug: "Sign in to earn NaN points" | TODO | |
| 4.4 | Bug: truck icon at the start of an empty bar | TODO | |
| 4.5 | Drawer design: header, tracker, line items, suggestion row, footer | TODO | |
| 4.6 | Basket page uses the same parts | TODO | |
| 4.7 | Basket tests (never checkout) on 5 browsers, every state screenshotted | TODO | |

## 5. Re-check of every page in scope
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 5.1 | Home, collections, search, product pages, drawer, basket page, sign-in: 5 browsers, no sideways scroll at 390, no console errors | TODO | |

## 6. QA gate and ship
| # | Item | Status | Evidence / note |
|---|------|--------|-----------------|
| 6.1 | Critique → fix → re-shoot per part, before/after pairs saved | TODO | |
| 6.2 | Lighthouse on the preview theme not worse than live | TODO | needs 0.2 |
| 6.3 | Merge to `feat/theme-v2` in 4 steps with live checks | TODO | needs 0.2 and 6.2 |
| 6.4 | Report (12 lines) + screenshots sent | TODO | |

## For Pabasara
1. Connect branch `rebuild/storefront-v3` as an unpublished theme: Shopify admin → Online Store → Themes → Add theme → Connect from GitHub → boipbx/snh-theme → `rebuild/storefront-v3`. Then send the theme ID (the number in the preview link). Do not publish it.
