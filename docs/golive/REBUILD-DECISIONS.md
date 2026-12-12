# Storefront rebuild — decisions log

Each decision made without asking, with the reason. Newest at the bottom.

## D1 — Preview theme cannot be created from this session (12 Dec)
The brief asks for the branch to be connected to Shopify as a new unpublished theme through the Admin API. Three different attempts, all refused:
1. `themeDuplicate` of the live theme (id 189832462590) with the SNH Ops app token → `ACCESS_DENIED`: needs `write_themes` plus Shopify's theme exemption. The app's scopes are customers, orders, discounts, products, inventory, shipping, markets, publications, locations, fulfilment orders, pages and files. No theme scope.
2. `themeCreate` (role UNPUBLISHED) with the same token → same `ACCESS_DENIED`.
3. The Shopify connector in this session: it is signed in to a different store (not Sports Nutrition Hub). Switching it would sign that store out and needs a person to approve a new sign-in, so it was left alone.
Connecting a GitHub branch as a theme is an admin-only action (no API). So item 0.2 is BLOCKED until someone connects the branch in Shopify admin (one minute; see "For Pabasara" in the checklist).

Decision: keep going on the branch. Test with a local harness instead: Playwright loads the real live pages, swaps in the branch's CSS and JS files, and replaces the changed parts of the page with HTML rendered locally from the branch's Liquid using real product data read from the storefront. Every test result says which method was used. The live theme is not touched. The final merge to `feat/theme-v2` (item 6.3) stays gated on a real Shopify preview of the branch, as the brief requires.

## D2 — Skills (12 Dec)
The Shopify `editing-themes` skill was loaded and followed. One part of it does not apply: it says to pitch three directions and wait for a pick, and to avoid Inter. The brief already fixes the direction (Safecourt structure, SNH CORE feel) and the font (SNH CORE's font, or Inter), and says not to stop and ask, so the brief wins. No skill called `frontend-design` exists in this session; its place is taken by the editing-themes design, motion, typography and accessibility references.

## D3 — Orange on buttons (12 Dec)
SNH orange `#FF5A1F` is the accent for progress, stars and focus. White text on it only reaches 3.1:1, so buttons and the quick-add use the same orange deepened to `#D4450C` (4.51:1, passes AA). Pressed state `#B8400F`.

## D4 — Brand on cards and titles (12 Dec)
One rule (`snippets/snh-brand-name.liquid`): if the title starts with the vendor ("REVIVE …", "APPLIED NUTRITION …", "RAW NUTRITION …") that part is the brand; if it starts with the vendor's first word, initials or bracket name ("TRACE …", "SiS …", "SNH …") that word is the brand; otherwise the vendor goes in front, except SNH's own bundles, which keep only their name. Brands stored in capitals longer than 4 letters are shown capitalised (Revive, Myprotein). Checked against all 276 active products.

## D5 — "Bundle" chip (12 Dec)
SNH bundle photos already have a printed green BUNDLE ribbon. A second "Bundle" chip next to it read as a mistake, so the chip is only drawn when the card uses a pre-built card image without the ribbon. On bundle cards the Informed Sport mark sits bottom-left so it does not cover the ribbon. Product media is not edited.

## D6 — Informed Sport mark in search (12 Dec)
The old card hid the mark on search results. The brief says the mark shows on certified products, so search now shows it too.

## D7 — Old glow background (12 Dec)
`snh-bg.css` (orange glow layers behind pages, added 1 Dec) is removed: the brief asks for a plain warm off-white page and the removal of glow layers.

## D8 — Live basket bug not hot-fixed (12 Dec)
The "Rs 0 away" / NaN points bug is live now (cause: a trailing comma in the basket config when the last hand-picked product is sold out). The fix is one commit on this branch (53806d4). It is not pushed to the live theme because the brief keeps `feat/theme-v2` untouched until the ship step. It can be merged alone on request.

## D9 — Product page buy box (12 Dec)
- The order of the parts is fixed in `sections/snh-product.liquid` (rating, title, price, Koko, benefits, options, stock, buttons, trust, add-on), whatever order the blocks have in the theme editor. The templates' block lists are untouched.
- Blocks that no longer draw anything: vendor (brand eyebrow), subtitle, points line, divider, elite banner, quiz link, brand logo on the photo, photo counter.
- "Order on WhatsApp" stays, as a small text link under the trust row.
- An option with one value (for example Size: 30 Servings) shows as a label, not a one-button control.
- Add-on toggle: the top pick from the basket suggestion rules for this product alone, in stock, not a bundle, priced at no more than half of the product. If nothing fits, the toggle is hidden (for example on Essential Pre-Workout).
- Sticky bar: on phones at the bottom once the main button is off screen; on desktop at the top under the header once the main button has scrolled away; hidden at the page end.
- "Only X left" follows the brief (tracked stock of 5 or fewer). The test rig reads total stock, so the screenshots show "In stock" where live may show "Only 3 left".

## D10 — Product page below the buy box (12 Dec)
- Page order is now: buy box, "Save with a bundle" (when the product is in one), accordions, reviews, "Complete your routine". Switched off in all 16 product templates (`"disabled": true`, nothing deleted, one click to turn back on in the theme editor): stats band, "Frequently bought together", TikTok, guides, recently viewed, "The SNH standard", store FAQ.
- The "Compare and save" table under the details is no longer rendered (not in the brief's structure). The snippet `snh-compare.liquid` is kept.
- "Complete your routine" uses Shopify's related-products list (always has results). The complementary list only has results for products set up in Search & Discovery, so it would be empty on most pages.
- The filler heading "Everything inside" is gone; the accordions carry their own titles.
- The merchant "Key Benefits" and "About the brand" tabs stay as accordions after the five built-in ones.
- FAQ and Ingredients accordions show only when the product has that content (metafields); most products have no FAQ yet. For Pabasara.
- The "ALSO IN THIS BUNDLE:" box on bundle pages is merchant code stored in the template (custom liquid block) with its own styles and an uppercase label. Left as is. For Pabasara.

## D11 — Basket (12 Dec)
- Header is "Your basket (n)" and close only. The "View basket" link in the drawer header and the click & collect note under the tracker are gone (the brief asks for one line of copy on the tracker). The basket page is still at /cart.
- Bundle offer: ONE row for the whole basket, under the items, and only a clear one: a single missing item (or the same items at the bundle price), with the bundle's real saving (compare-at minus price). Ranked by fewest items to add, then biggest saving, then the smaller step up in price, so a creatine shows "Add the SNH 2.0 Shaker Bottle (Black), save Rs 1,999". Offers that needed two or more extra items ("+ 1 more, save Rs 14,998") are no longer shown.
- Suggestions in the basket are compact rows (image, brand + name, price, reason, add), at most two, never something in the basket or sold out. Rules unchanged (docs/golive/BASKET-SUGGESTIONS.md). The item named in the bundle offer is not repeated as a suggestion.
- Line pills: "Bundle" for bundle products, "FREE" for a Rs 0 gift line. Discount-name tags are not shown on lines; discounts show once, as the green Savings line.
- Delivery line: "Delivery calculated at checkout", or "Free delivery on this order" once unlocked. "Taxes included" dropped.
- Basket page on phones: the summary is stacked under the items (as the brief says), no longer a fixed bar over the page.
- Buttons: the 25 Nov and 27 Nov button layers (glow ring, arrow, hover lift) are removed everywhere; `.v-btn` buttons across the site now use the design system button.
- Console: Firefox reports two errors from Shopify's own scripts (customer privacy, web pixel) on live as well; not from the theme.
- Chromium browsers were rate-limited by the store (HTTP 429) during the basket runs. No retries, no workaround; those two runs were repeated later.

## D12 — Bundle row fallback (12 Dec)
- Essential Pre-Workout has an empty `custom.in_bundles`, so the one "Save with a bundle" row was missing where live shows two bundles. The row now falls back to the old rule (bundles whose description names the product) and uses the collections from the "Bundle & save" block. Commit ba2fe77. No product data changed.

## D13 — What stays as it is (12 Dec)
- `assets/snh-v2-ship.css` is kept: after the card and button rules were taken out it still holds non-card fixes (announcement pill, quick view).
- The merchant's Custom Liquid block on bundle pages ("ALSO IN THIS BUNDLE:") is merchant content and is left alone.
- Elite membership card keeps text that scales with the card (off the type scale on purpose). Third-party widgets (Judge.me inner text, Koko, Shopify payment icons, TikTok) keep their own sizes.
- Font sizes snapped inside 46 Liquid files cannot be seen in the test rig (those style blocks arrive with the live HTML). They need one look on the preview theme.

## D14 — Evidence method limits (12 Dec)
- Chromium (desktop and Pixel) basket tests ran on a simulated cart built from real product data, because the store answered HTTP 429 to cart writes from headless Chromium on 2 separate attempts. No retry, no workaround. iPhone, in-app and Firefox ran on the real cart.
- Full-page captures resize the window, which leaves the gallery between two photos and the sticky bar mid-page. Pairs use tall-window captures instead.
- Add-on toggle on SiS Hydro appeared in 3 of 5 runs: it waits for the suggestions request, which sometimes finished after the capture. To confirm on the preview theme.

## D15 — Ship steps not run (12 Dec)
- 6.2 (Lighthouse on the preview theme) and 6.3 (merge into `feat/theme-v2`) are BLOCKED by D1: without a preview theme the branch has never been rendered by Shopify itself, so merging it into the live theme would be a guess. The live theme is untouched.
