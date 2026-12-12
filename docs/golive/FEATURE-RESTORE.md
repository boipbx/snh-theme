# Feature inventory: live (`feat/theme-v2`) vs `rebuild/storefront-v3` (12 Dec 2026)

Method: `git diff origin/feat/theme-v2` on `sections/snh-product.liquid`, `snh-product-details.liquid`, `snh-product-recs.liquid`, `cart-drawer.liquid`, `snh-cart-page.liquid`, `snippets/snh-v2-card.liquid`, `product-card.liquid`, `snh-v2-bundles.liquid`, `snh-compare.liquid`, `assets/snh-product.js|css`, `snh-cart.js|css`, `snh-v2.js`, plus a script that lists every render call, metafield read, block type, data hook and setting that exists on live but not on the branch. After the restore that list is empty apart from the rows marked "by design" below.
Checked on the test rig at 390 and 1440: Critical Whey 2KG, Creatine Monohydrate, Essential Pre-Workout, Strength & Skin Duo Bundle, Critical Greens (sold out). Facts: `rebuild/after/restore/restore-facts.txt`.

## Product page
| Feature | LIVE | BRANCH | Note |
|---|---|---|---|
| Breadcrumb | yes | yes | |
| Gallery: swipe, arrows, thumbnails | yes | yes | |
| Zoom (tap opens full-screen viewer) | yes | yes | |
| Photo counter "3 / 12" + progress bar | yes | yes | **restored**; progress bar on phones only (thumbnails do the job on desktop) |
| Brand logo on the photo (links to the brand) | yes | yes | **restored** |
| Informed Sport badge | yes | yes | |
| "Photo shows another flavour" label | yes | no | allowed removal |
| Brand eyebrow above the title | no (block draws nothing on live) | no | brand is in the title |
| Rating + review count (reviews.rating) | yes | yes | |
| Price, compare-at, % off, per serving (custom.retail_price) | yes | yes | |
| Koko line + info sheet | yes | yes | |
| Points line "Earn up to N points" (customer loyalty_tier) | yes | yes | **restored**, under the Koko line, follows the variant |
| Key benefits (custom.key_benefits) | yes | yes | |
| Divider block | yes | yes | **restored** |
| Options: size, flavour, sold-out styling | yes | yes | |
| Stock line ("Only X left", "In stock", "Sold out") | yes | yes | |
| Quantity | yes | yes | |
| Add to basket | yes | yes | button shows the price |
| Buy it now | yes | yes | |
| Purchase options (subscriptions) | yes | yes | |
| Gift note block + `product.with-gift-note` template | yes | yes | |
| `product.pre-order` template | yes | yes | |
| Pickup / click & collect availability (snh-pickup-availability) | yes | yes | |
| WhatsApp restock button on sold-out (snh-restock) | yes | yes | |
| Quiz link "Not sure it's the right one?" | yes | yes | **restored** |
| Order on WhatsApp | yes | yes | |
| Trust row + info sheets (delivery, authentic, Elite, payment) | yes | yes | texts are now the real free-delivery amount, "Genuine products", "Earn points with SNH Elite" (settings item_1–3 no longer read) |
| "Save with a bundle" block in the buy box (snh-v2-bundles: custom.in_bundles, then description match; "Get the bundle") | yes | yes | **restored** |
| "Save with a bundle" card row (custom.in_bundles) when the block has nothing | yes | yes | live rule restored |
| SNH Elite strip | yes | yes | **restored** |
| Add-on toggle ("Add to your order") | no | yes | new |
| "Goes well with" row (data-snh-reco="pdp") | yes | yes | **restored** |
| Custom Liquid / text / app blocks | yes | yes | |
| Sticky bar (follows the selected variant) | yes | yes | |
| Stats band (product_stats) | yes | yes | **re-enabled** |
| Details: Description, How to use, Ingredients & nutrition (images, tap to zoom), Delivery & returns, FAQ, merchant tabs | yes | yes | accordions on every size (live: tabs on desktop) |
| Details heading from the editor | yes | yes | **restored**, no eyebrow |
| Compare table (snh-compare: same product type only, never on bundles) | yes | yes | **restored**, restyled on snh-ds.css |
| Frequently bought together | yes | yes | **re-enabled** |
| Reviews (Judge.me) | yes | yes | |
| "Complete your routine" recommendations | yes | yes | |
| Recently viewed | yes | yes | **re-enabled** |
| Store FAQ | yes | yes | **re-enabled** |
| Why SNH | yes | yes | **re-enabled** |
| TikTok | yes | yes | **re-enabled** |
| Guides / articles | yes | yes | **re-enabled** |

Section order in all product templates: main → product_stats → product_details (accordions + compare) → bought_together → reviews → related → recent → snh_faq → snh_why → snh_tiktok → snh_articles. Sections that were already off on live (`blocks_AciBAG`, `snh_faq_support_gtc7dT` in `product.json`) stay off. There are 16 `templates/product*.json` files on both branches (the brief says 18); all 16 are done.

## Product card
| Feature | LIVE | BRANCH | Note |
|---|---|---|---|
| Quick add | yes | yes | |
| Quick view (opens from quick add when a choice is needed) | yes | yes | script untouched |
| Informed Sport badge, status chips | yes | yes | |
| Rating, flavour count | yes | yes | flavour count moved from the photo to the meta line |
| Name trimming script (whole words + "…") | yes | no | by design: the same two-line limit is done in CSS |
| Hover lift (`data-v2-lift`) | yes | no | by design: first brief asked for no transforms on the photo |

## Basket (drawer and page)
| Feature | LIVE | BRANCH | Note |
|---|---|---|---|
| Free-delivery tracker | yes | yes | bug fixed |
| Line items, quantity, remove | yes | yes | |
| Basket suggestions ("Goes well with your order") | yes | yes | |
| Bundle upsell | yes | yes | one clear offer |
| "View basket" link in the drawer header | yes | yes | **restored** |
| Click & collect note (snh-pickup-outlets) | yes | yes | **restored** in the drawer (under the tracker) and on the basket page |
| Delivery estimate line on the basket page | yes | yes | **restored** |
| Empty state: Start shopping + Build your plan + picks | yes | yes | |
| Totals, savings, Koko, payment icons, points line | yes | yes | |
| Campaign banner, toast | yes | yes | |

## Still removed (allowed)
- Eyebrows (110, list in `rebuild/EYEBROWS-REMOVED.md`), the "Photo shows another flavour" label, duplicate CSS layers (`rebuild/OLD-CSS-REMOVED.md`), one dead script function (`bleed`, never drew anything).
