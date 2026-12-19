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

## D16 — Import fix (12 Dec, job 1)
- `sections/main-product.liquid` 258,904 → 227,162 bytes. Its big inline style holds 611 Liquid tags, so only the two largest Liquid-free runs of rules (17 KB and 13.5 KB) were moved, to `assets/snh-main-product.css` and `assets/snh-main-product-2.css`. Each file is loaded at the exact spot the rules were cut from (style block closed, stylesheet tag, style block reopened), so the cascade order is unchanged. Two files, not one, because the two runs are not next to each other.
- Trailing commas removed from the schema of `media-with-text`, `footer`, `ss-header-13` (one each, nothing else touched).
- `snh-performance-quiz`: the schema itself was valid; the file's top comment contained the literal text of a schema tag, which Shopify read as the start of the schema. The comment now says "schema block" in words. Settings and presets unchanged.
- Comments that named the two retired stylesheets were reworded so no file mentions them.
- Validator (`every schema parses, every template/config/locale JSON parses, no file over 256 KB, no retired asset named, every rendered snippet and template section exists`): 0 problems of those kinds. Left: 8 references to assets that do not exist on live either (`ss-header-13` → 5 component-*.css, `booster-seo` → logo.png); those two files are not used by any template.
- Shopify CLI `theme check` (installed in the session): 98 errors at the start, all in files that are byte-identical to live and are style rules, not import blockers (80 img tags without width/height in 14 old sections, 12 missing-asset references, 5 missing translation keys, 1 blocking script). One was mine (brand logo img) and is fixed; one preconnect line was removed. The other 97 are NOT fixed: adding sizes to 79 images in old sections, or creating the missing files, changes what those pages render and cannot be checked without the preview theme. List: `rebuild/theme-check-errors-left.txt`. For Pabasara.

## D17 — Features restored (12 Dec, job 2)
- Rule from now on: restyle and reorder, never delete. D9/D10/D11 lines that removed features are overruled by this entry.
- Product page: compare table render back after the accordions (snippet untouched, restyled through `.v2.cmpx` rules in snh-product.css); all sections re-enabled in the 16 product templates (there are 16, not 18) in the order given; brand logo on the photo, photo counter + progress bar, points line, divider, quiz link, buy-box bundle block, Elite strip, "Goes well with" row and the details heading are back. The 12 Dec description fallback in the card row was taken out again because the restored bundle block already has that rule (live behaviour: row only when the block is empty).
- Basket: "View basket" link, click & collect note (drawer + page) and the delivery estimate line are back.
- Kept from the rebuild where live and branch both have the feature but drawn differently: trust row texts, flavour count position on cards, accordions instead of desktop tabs, card name limit in CSS. Listed in FEATURE-RESTORE.md.
- Test rig limits: it cannot run `snh-v2-bundles` or `snh-compare` itself (they need collection data), so for those two it shows the block Shopify rendered on live from the same unchanged snippet, under the branch CSS.

## D18 — Real preview pass (12 Dec, third brief)
- The preview theme (191605997822) is fed by `preview/storefront-v3`, which holds only the theme folders. After every push to `rebuild/storefront-v3` the preview branch is rebuilt with the three commands from the brief (tree of the 8 folders, one commit on top of the preview branch, push). No docs, screenshots or reports go there.
- Checks now run against Shopify's own rendering: the test browser opens the store with `?preview_theme_id=191605997822`, confirms the theme ID on the page, and changes nothing in the page. Only `/checkout` is blocked.
- The product-behaviour test still has one line that expects the cut-down section list from the first brief. Since D17 all sections are back on, so that one line reads FAIL by design; it is not a fault.
- Two faults found on the real preview and fixed (small commits, backups in `backup-preview-fix-2026-12-12/`): the compare table cut key specs at a decimal point and left a stray brand word in one product name; the add-on toggle stayed hidden because its lookup ran before its lists had loaded and never asked again.
- Rate limit: after about 25 minutes of page loads plus basket calls the store answered HTTP 429. Rule followed: stop, no retries, wait. Because of that the basket was verified with a real basket on iPhone only (empty, 1 item, unlocked). A first reading of "429" in one log was a false alarm (the text matched a counter); the later ones were real.
- Stats band and "Frequently bought together": sections are enabled, but no product has the data, so nothing renders. Not a theme fault; listed for Pabasara.
- `templates/page.contact.json` import error: left alone as instructed, listed for Pabasara.
- Not merged. `feat/theme-v2` untouched.
- Third fault found and fixed: the product count beside the collection heading had been cut with the eyebrows in the first rebuild. It is information, not decoration, so it is back as plain 14px text on desktop and tablet (phones already show it in the filter bar and the jump button).
- Lighthouse: scores on this machine were lower today than when the 54 / 56 / 53 baseline was taken, for live as well, so live and preview were run side by side (same minutes). Medians live → preview: home 44 → 45, collection 49 → 46, product 42 → 45. The preview link adds a redirect that live does not have; with the theme cookie set first and no redirect, collection reads 47 → 53. Verdict: not worse.
- Before/after images from the real preview are in `rebuild/pairs-preview/`.


---

# Decisions log: live sync + polish (15 Dec 2026)

Branch `feat/live-sync-15dec`, cut from `feat/theme-v2` @ 7973c97. `rebuild/storefront-v3` is parked, not merged.

## 1. Live theme vs feat/theme-v2
- **No theme access from this session.** The store API token has no `read_themes` / `write_themes`
  scope and no Theme Access password is saved in the environment, so the Shopify CLI could not pull the
  live theme. Safest option taken: verify from the public storefront instead, and change nothing.
- Live theme (public page source): "SNH live + category tiles + digital card (15 Dec)", id 191713509630.
- What was compared: rendered homepage section order, and the live CSS of both new sections against
  Khizer's zips (identical once minification is normalised). The Liquid of the live theme itself is
  unverified until a pull is possible.
- Differences found, live vs `feat/theme-v2`:
  1. `sections/snh-category-explorer.liquid` (new)
  2. `assets/snh-category-explorer.css` (new)
  3. `snippets/snh-ce-icon.liquid` (new)
  4. `sections/snh-bundles.liquid` (replaced)
  5. `assets/snh-bundles.css` (new)
  6. `templates/index.json`: `snh_explore` added after `snh_ways`; `snh_ways` disabled; `snh_bundles` settings replaced.
- Already in `feat/theme-v2` (synced from the theme on 15 Dec, no work needed): the property enquiry form
  (`blocks/ai_gen_block_c57f55c.liquid`), `templates/page.property-inquiry.json`, the footer group change,
  and Instagram (`snh_instagram` disabled in `index.json`).
- Commit 10d9164 is the as-live state, before any polish.

## 2. pc-*.webp
Nothing references them: no section, snippet, template, layout, block, config or asset. They were removed
on purpose on 30 Nov (commit c532e78, "dead clean list and its 248 pc-<handle>.webp copies, off since
18 Nov"). **Left deleted.** `git revert c532e78` restores them if ever wanted.

## 3. Shop by category polish
- Cause of the cropped / tinted products: tile photos are opaque white-background files; the section
  blended them with `multiply` (tint) and cut them with a radial mask and a crop class. Replaced by a white
  rounded "stage" inside each tinted tile, photo `contain`, same stage size on every tile.
- Fallback photos (tiles with no picked image) now use the clean cut-out image first.
- Tabs: panels are stacked in one grid cell and cross-fade (250 ms); height never changes, so no jump.
- Phones / tablets: hero card on top, then a two-row swipe rail with snap. Desktop keeps Khizer's mosaic.
- Hover only on real pointers: lift 4 px, photo scale 1.05. Arrow buttons 44 px on desktop, same inset
  everywhere; the whole tile is the tap target.
- Editor settings and schema unchanged.

## 4. Bundle & save polish
- Red only on the big % and the "You save" pill. Kicker is muted ink, CTA hover is dark ink.
- % and "from" price share one fixed line box, so the bundle name sits on the same line in every card.
- Mini-card photo: whole photo on a white square (was zoomed 130 % and cropped the ribbon).
- Equal heights, CTA pinned to the bottom. Phones: snap carousel, full-width CTA.
- Entrance: cards rise in once on scroll (staggered). Off in the editor, off under reduced motion, and
  never hides content without JavaScript.
- Spare layouts (spotlight, rail, posters) untouched.

## 5. Bundle cards on collection pages
The green BUNDLE ribbon is part of the product photos, so the theme cannot move or remove it. The "New"
pill now sits on the ribbon's line (pill left, ribbon right) as a quiet white outlined pill: one badge row.
Price and "Save Rs" have fixed line boxes and tabular figures. Scoped to `.pc--bundle`; other cards unchanged.
Real fix for later (needs new photos, not done): ribbon-free bundle photos plus a theme badge.

## 6. Subscribe & save
The block already existed (`purchase_options`). Tidied it: title "Subscribe & save X%", struck-through
normal price, plain delivery line when there is one frequency, "Skip, pause or cancel any time".
Setup sheet: `docs/golive/SUBSCRIBE-AND-SAVE.md`. No plans created, no app installed.

## 7. Not done / needs Pabasara
- Preview theme "SNH live-sync + polish (15 Dec)": cannot be created without theme access.
- Six rows of the subscribe list need a product confirmed (see the sheet).
- "Calm & Focus" bundle has a blank product photo (product data, not theme).

---

# REDO pass (15 Dec, second brief): start again from Khizer's live sections

Sections 3 to 5 above describe the first pass, which was rejected and is reverted (new revert commits,
no force-push). After the reverts the two sections were byte-identical to Khizer's live files.

## R1. Import fix (why Shopify said "Not all files could be created")
Causes, all inherited from feat/theme-v2, fixed in commit 85c8f81 on feat/live-sync-15dec:
- Branch was 119 MB; a GitHub-connected theme must stay under 50 MB. The branch now holds theme folders
  only (assets, blocks, config, layout, locales, sections, snippets, templates): 16 MB.
  **Caveat:** docs/, references/, prototype/, apps/, scripts/ and klaviyo-templates/ are deleted on that
  branch only. If it is ever merged into feat/theme-v2, do not merge those deletions.
- sections/main-product.liquid was 259 KB (limit about 256 KB): two plain CSS runs moved to
  assets/snh-main-product.css and snh-main-product-2.css, loaded at the same place (same cascade order).
- Trailing commas in the schema of footer, media-with-text and ss-header-13.
- snh-performance-quiz.liquid had a schema tag inside a comment.
The decisions log and screenshots therefore live on the session branch, not on the theme branch.

## R2. Skills
Listed every installed skill. Used: Shopify `editing-themes` (with its motion and design-task references)
and `artifact-design` (design fundamentals). There is no dedicated screenshot / visual-QA skill; Playwright
(Chromium and WebKit) is used for that.

## R3. Hard rules, how each is met
- No eyebrows: both eyebrow settings blank in index.json, schema defaults removed; snh-v2-head already
  prints nothing when blank. "Save up to" / "Packs from" folded into one quiet line under the title.
- No white box behind products: cut-outs sit straight on the tile colour. A product-photo fallback would
  need a box or a blend mode, so the fallback order is cut-out, then a picked image shown as it is, then icon.
- No mix-blend-mode, no mask. Real store photos only.
- Bundle & save cards are dark (ink) instead of white: most bundle photos are white tubs, and a white tub
  on a white card reads as a white box. On ink the tubs separate cleanly and the orange % is the loudest
  thing on the page. One accent only: brand orange on the % and the "You save" pill (dark text on the pill
  for contrast). Endurance has no discount, so its number is the lowest price in white, not orange.

## R4. Cut-outs
- Source: the same store CDN photos the live sections use (34 explorer + bundle heroes).
- Tool: rembg with birefnet-general, one image per process (several at once ran out of memory).
  isnet-general-use was tried first and rejected (ate white tubs).
- Framed pack shots (orange frame + logo) are cropped inside the frame first. The green BUNDLE ribbon is
  painted out before cutting; the badge is a CSS pill.
- SiS gel boxes: the model dropped the white front panel; refilled from the enclosed-hole mask. The handle
  hole of the mass-gainer bag is a real hole and stays open.
- Whey protein: the collection photo is a styled shot (shaker, matcha, stone plate) that reads as clutter at
  tile size. Replaced by the Critical Whey 2 kg pack shot from the same collection (real store photo).
- Props that belong to the brand's own pack shot (fruit, scoops, chocolate) are kept: they look deliberate.
- Tiles: 600 px canvas, product bottom-right, equal optical area, same baseline, soft contact shadow baked
  into the file (so no CSS filter is needed). Hero and bundle cut-outs trimmed with the same shadow.
- Wiring: theme assets only (assets/snh-cut-*.webp). Explorer blocks name the file in a "Cut-out" setting;
  bundles use a handle list setting. No store uploads.

## R5. Motion
Tokens in snh-design-system.css (--snh-m-*): ease cubic-bezier(.22,.61,.36,1), hover 280 ms, tab 420 ms,
entrance 800 ms, stagger 60 ms, rise 12 px, blur 4 px. Only transform, opacity and filter animate:
- Tabs are equal width so the pill only translates. Panels share one grid cell, so no height jump.
- Deeper hover shadow is a pseudo-element faded by opacity. The orange arrow circle is an overlay fade.
- Entrance and count-up run once (IntersectionObserver), are skipped in the theme editor and under
  prefers-reduced-motion, and nothing is hidden without JavaScript.
- Bundle rail stays a swipe carousel below 1100 px (three columns are too narrow for the big % before that).

## R6. Checks
- A local liquidjs render is used only as a smoke test for broken markup. It is not judged and not shown.
  Design judging and every screenshot wait for the real preview (?preview_theme_id=...), per the brief.

# Round 13 (full redo on the real preview, theme 191750832382)

## R13.1 Skills
- `npx ui-skills` was not run: the safety rules allow skill files only, no installs or bundled scripts. The
  SKILL.md files were fetched one by one from the URLs in the ui-skills registry and read as guidance. Same for
  aitmpl.com: the claude-code-templates repo was cloned (skills folder only) and the files read; nothing executed.
- Loaded: ui-skills-root, impeccable, frontend-design, better-ui, improve-ui, improve-animations (+ its audit
  reference), interaction-design, frontend-ui-engineering, fixing-motion-performance, fixing-accessibility,
  performance, the design.md example; from aitmpl: core-web-vitals, mobile-design, accessibility,
  shopify-development, ui-ux-pro-max, frontend-design, web-performance-optimization.
- The three reference prompts named in the brief (N07 dashboard, Axion Studio, Maya Lind bento) are not in this
  thread: the whole transcript was searched and they do not appear. The quality bar used instead is the brief
  itself, the skills above and Khizer's live sections. Flagged at the top of the report.

## R13.2 Eyebrows
- Removed at the source (snh-v2-head and every section, snippet and block that printed one) and blanked in every
  template and section-group JSON (163 values in 30 files).
- Kept, because they are content and not a label over a heading: the product vendor on product cards, field
  labels on the Elite card ("Member", "Points"), badges and chips. Shop-the-look vendor and the store-slider strip
  title keep their text under new class names.
- `sections/ss-header-4.liquid` still contains two eyebrow class names. It is one of Khizer's older headers, is
  not used by any template or section group, and was left untouched so his original stays intact.
- Blog cards, guide cards and collection guide tiles: the category moved from above the title into the meta line
  under it ("6 min read · Caffeine"). Blog index cards: date and read time moved under the title.
- Collection hero count ("33 products") now sits after the title in sentence case.

## R13.3 Shop by category
- Hero tile: one lifestyle photo per tab from the three attachments, saved as 1200 and 640 px webp with srcset.
  Image 2 was described as two women; it shows a man and a woman celebrating. Used as given for Vitamins & Wellness.
- Focus points set per photo so the subject stays in frame at every width (48% 42%, 50% 24%, 50% 22%).
- Tile titles 600 at 15 to 17 px, hero title 24 to 32 px at 600: the same weight as page headings.
- Six tile photos swapped for clean single pack shots from the same collections (real store photos), because the
  collection images were styled shots or multi-packs that could not sit at one size on one baseline.
- All 22 cut-outs regenerated on one canvas: same optical area, baseline, right and bottom inset, shadow.
- Active tab: dark pill; the orange outline was a focus style of mine firing on click. Now keyboard only.

## R13.4 Bundle & save
- Back on Khizer's light card layout. Kept on top: clean cut-outs on the card colour (no blend modes), number and
  "%" as one no-wrap unit, image in its own cell so it cannot overlap, one deal-row height, aligned buttons, a
  subtle count-up (starts at 60 % of the value, 600 ms, once).
- Third card shows "Rs 3,999" at the same size and colour as the percentages, with "Packs from" as its lead line.
- The BUNDLE tag is not drawn: the section title already says bundle and the tag was one of the things colliding
  with the image.

## R13.5 Product page
- Thumbnails: vertical rail over the right edge of the photo on phones and tablets (as it was before 14 Nov, then
  on the left). It scrolls inside itself with a fade at whichever end has more, 44 px thumbs, ink outline on the
  active one. The progress bar under the photo is hidden on phones (the rail and the "3 / 12" counter already say
  there is more). Counter, brand logo and the Informed Sport mark moved to the left side so nothing sits under
  the rail. Known trade-off: on wide pack shots the rail overlaps the edge of the photo, as an overlay does.
- Sticky add-to-basket bar: now appears only after the main button has scrolled out of view, as the brief says.
  Before, it also showed on load while the button was still below the fold and covered the stock row.
- Stock, rating and points are three chips. "up to" in the points chip is hidden under 480 px so the row never
  wraps.
- Pickup: "Pickup at Nugegoda · ready in 24 hours" with a pin icon. "usually" is dropped from the pickup time so
  it fits one line at 360; the outlet list still shows per-outlet status.
- Elite strip: logo, "Up to 10% back in points" ("in points" hidden under 480 px), white pill CTA.
- Guide cards: one 16:10 cover. Landscape featured images fill it. The store's square framed pack shots are shown
  whole on white. An article with no image gets an ink cover with the SNH mark and the category.

## R13.6 Speed
- Lighthouse in this container is noisy and slow (shared CPU). Live and preview are measured back to back so the
  comparison is fair; the absolute scores are lower than a real phone would show.
- A score of 85+ is not reachable from theme files alone: most of the blocking time comes from app scripts
  (reviews, loyalty, chat, analytics) that the rules say not to touch. Reported honestly rather than gamed.

## R13.7 Found while testing, fixed on the preview branch
- Cart drawer showed "Sign in to earn NaN points" and "Rs 0 away from free delivery". Cause: the cart config JSON
  had a trailing comma whenever the last bestseller pick was sold out, so the whole config failed to parse. This is
  on the LIVE theme today as well. Fixed in `snippets/snh-cart-cfg.liquid` on the preview branch only (the live
  theme is not touched until "publish theme").
- `.bx` is also the class of the product-page bundle box, whose rule gave the home Bundle & save section a 16 px
  inset, a border and almost no top padding. Reset on the section.

## R13.8 Independent review (an agent that had not seen the work, scoring from real-preview screenshots)
Acted on: gallery showing a slice of the previous photo at 768 and 1440 (a CSS smooth-scroll I had added made the
script's jump to the variant photo animate; removed), tabs cut at the phone edge (three tabs now share the row with
two-line labels under 480 px), "Supplements" label not centred, saving tag too quiet (now 13 px bold), deal rows
not lining up on the card without a saving, thin products looking smaller than tubs (six cut-outs rebalanced),
"Check other outlets" tap height (44 px), thumbnail outline colour now the same accent on phone and desktop,
hero photo focus raised on tabs 2 and 3 so hands and hair stay in frame.
Not acted on, with reason:
- "Lighter rectangles behind cut-outs": checked the files; there is no haze. Those products are white tubs.
- Greyscale hero photos: the three photos were supplied in black and white and are used as supplied.
- Empty "Rated by real customers" block: the reviews app did not load in the headless browser; same on live.
- Footer dashes, uppercase "SNH standard" card titles: Khizer's sections, outside this brief.
- The rail overlapping the edge of wide pack shots: inherent to an overlay; on text images the rail hides.

## R13.9 Limits
- WebKit: home sections were captured at 390, 768 and 1440. The product page in WebKit was stopped twice by
  Shopify's "verify you are human" check. It was not bypassed and not retried further.

## R13.10 Lighthouse (mobile, 3 runs each, live and preview back to back, medians)
| Page | Theme | Score | LCP | TBT | CLS |
| --- | --- | --- | --- | --- | --- |
| Home | live | 49 | 4.13 s | 1418 ms | 0 |
| Home | preview | 51 | 3.84 s | 1895 ms | 0 |
| Product | live | 48 | 4.53 s | 1401 ms | 0 |
| Product | preview | 49 | 4.24 s | 1183 ms | 0 |
Target 85+ not met. TBT swings by 600 ms run to run on this machine (home live ran 1347 to 2136 ms across the two
sessions), so the home TBT gap is inside the noise. CLS target met (0; 0.005 to 0.03 in a scripted full-page scroll,
0.05 on the product page only where the reviews app injects its widget).
Screenshots and clips: docs/golive/round13/.

## Round 14: final polish (16 Dec)

Theme branch `feat/live-sync-15dec`, commits 190816a, 598183f, a5c3bac, b465c96, 1a40d77. Nothing published, live theme untouched.

- **R14.1 One action per section.** `snh-v2-head` takes `nolink: true`; a section never shows a header link and a button for the same job.
  Removed: (1) "Shop all products" link under the Shop by category heading; (2) the white "Shop all" button on the photo hero tile, replaced by the same round arrow as the other tiles, bottom-left, whole tile is the link; (3) "All bundles" link under the Bundle & save intro; (4) "Shop all Science in Sport" link in the SiS strip, because the slide above it already has "Shop Science in Sport" to the same collection (/collections/sis).
  Kept, because they are the only action for their job: All brands, Shop all RYSE, bestsellers Shop all, All articles, All locations, Elite join/sign in, hero buttons, FAQ WhatsApp, TikTok follow.
  All labels and links stay in the section settings, so each can be switched back on in the theme editor.
- **R14.2 Bundle & save.** Card button is an outlined pill, not a full-width black slab; the whole card is still the link. Phone/tablet rail ends with a small "All bundles" card (to /collections/bundle-offers). On desktop the three cards fill the row and there is no end card: the brief asked for it on the mobile rail only.
- **R14.3 Spacing.** Heading-to-content gap in both sections reduced to 20px (28-32px on desktop) now the links are gone.
- **R14.4 The SNH standard.** Titles changed to sentence case in `templates/index.json` exactly as given in the brief; numbers and claims unchanged. Styling moved to a new `assets/snh-standard.css` (keeps `snh-v2.css` under the size check). Gradient overlay over the film; worst-case text contrast computed at about 12:1 (white), 7:1 (muted and orange text). Stat has no box; count-up runs the last fifth of the number in 0.9 s. Points are a two-column list with hairlines, line icons, no tinted squares, equal 60px rows. Section is 413px tall at 360-430 (was 480 at 390). Hyphenated words never break at the hyphen. Desktop and tablet: same language, three columns with Khizer's descriptions. The section is also used on product pages, where it gets the same styling.
- **R14.5 Product gallery rail.** On phones and tablets the thumbnail rail has its own lane beside the photo instead of floating over it, so it cannot cover a pack shot or panel. On info and panel-shaped images (wider than 1.25:1 or taller than 0.8:1) the counter, brand badge and Informed Sport mark step aside.
- **R14.6 Live vs branch.** Compared home, product, collection, cart, blog and brand pages on live and preview (section order, headings, text, links, images). Section order identical on every page; header, footer, announcement bar and popups identical. Every difference found is one of our intended changes. Nothing newer on live needed bringing in.
- **R14.7 Not done / not seen.** WebKit product page: Shopify's browser check appeared on the single slow attempt; stopped, not retried. Needs a look on a real iPhone.

## Round 15: product page finish and real blog covers (16 Dec)

Theme branch `feat/live-sync-15dec`, commits 1a56019, c49d52b and the handle fix after it. Nothing published, live theme untouched.

- **R15.1 Gallery.** The "1 / 12" counter is removed from the markup. No lane, strip or panel behind the thumbnails at any width: the gallery is plain white, the rail floats on the left as 44px white tiles (60px on desktop) with a soft shadow, a thin dark outline on the active one, and a mask on the rail itself for the top/bottom fade. The image is inset by the rail's width, so nothing is covered (measured on every slide of four products: tub, bundle, wide ingredients panel 1.45:1, tall nutrition panel 0.48:1, bottle). Informed Sport mark: top-right, no disc (the white mark is inverted to black; back to white on dark photos). Brand logo sits under the photo, no background. The desktop progress bar under the photo is hidden too, since the thumbnails show position. Thumbnail taps already scroll smoothly; swipe keeps mandatory snap.
- **R15.2 Title and price block.** Three directions written in `docs/golive/round15/directions.md`; built A ("quiet ledger"). Rating line (stars, score, count, links to #reviews) is rendered above the title from the real review metafields and is not shown when a product has no reviews. Title 22px/600 on phones (was 23/800), 30px on desktop (was 36); long titles step down to 20 and 18px so they stay within two lines. Price 24px/600 (was 32/800), compare-at struck through beside it, "Save Rs X" as a small soft-green tag. Koko line is logo, "3 × Rs X", info. Stock (dot + coloured text) and points (bolt + text) share one quiet line; the three grey pills are gone. Guests still see "Earn up to N points", members their exact amount.
- **R15.3 Quick view.** The theme's quick buy (`snippets/product-quick-buy`) is a compact card with its own markup and does not contain this block, so there was nothing to apply it to. Left unchanged.
- **R15.4 Blog covers.** All 47 articles had product pack shots (or pack shots in a store frame) as featured images, so all 47 got a Pexels photo. New `snippets/snh-article-cover` is used by the home blog section, product guide cards, blog listing, collection guide tiles, search results, brand pages and predictive search. Order: a landscape featured image (ratio 1.3 or wider) is kept; otherwise the mapped photo; otherwise a branded cover. Square featured images are treated as pack shots. Photos are 16:10 webp at 800 and 1400 wide, named by article handle, with a focal point each. Articles were not edited; the article page's own hero image is unchanged (not a card, outside this brief).
- **R15.5 How the photos were found.** pexels.com showed a bot check to this environment and no computer was attached, so photo pages were located through web search results for pexels.com and the image files were downloaded only from Pexels' image host. The bot check was not bypassed. Eight first picks were rejected and replaced (sponsor logos, another supplement brand's label, children with printed names, a face mask, a foreign-language shop sign, a posed portrait). Three photographers could not be confirmed from search results and are listed as "unknown" in `blog-covers.md`.
- **R15.6 Not seen.** Safari/WebKit product page: the browser check appeared on the single slow attempt; stopped.

## Round 16, phase A (product top, last change before publish)

- **R16.1 Brand name.** Plain bold 13.5px text above the title, linking to the brand's collection (same link the logo used: the collection whose handle matches the vendor, else the vendor listing). The vendor field is shown as written except six display names mapped in the theme only: RAW → RAW Nutrition, SCIENCE IN SPORT → Science in Sport, Sports Nutrition Hub (SNH) → Sports Nutrition Hub, MYPROTEIN → Myprotein, HEALTHSPAN ELITE → Healthspan Elite, VITABIOTICS → Vitabiotics. No product data changed. Bundles show "Sports Nutrition Hub".
- **R16.2 Order and weights.** Brand → title → rating → price → per serving → Koko → stock and points. Title weight 600 → 700 ("one step up"), sizes unchanged. The logo under the photo is removed from the markup (recoverable in git before f1e980f).
- **R16.3 Price.** "Rs" at 58% of the figure, weight 500, muted; figure semi-bold with tabular figures; compare-at and the Save tag on the same baseline; per-serving line 2px under; Koko and stock/points lines each 24px tall, 4px apart.
- **R16.4 Desktop layout.** Cause of the blank band: a Round 15 rule turned the sticky gallery into a relatively positioned one, so its sticky offset (91px) pushed it down. Now sticky again, top aligned with the brand line (both at the same pixel at 1024, 1280, 1440, 1920). No border, radius or panel on the photo. Columns 13:11 with a 56px gap inside the same 1280 container as the header: photo 620px, info 520px at 1280 to 1920; 481 / 407 at 1024. Photo is never taller than the window. It releases at the end of the product section.
- **R16.5 Tablet (768 to 1023).** Stacked layout kept; photo capped at 600px and centred so it does not fill the whole screen. First push collapsed it (auto margins on a grid item); fixed in 311fd42 and re-checked.
- **R16.6 Article search on phones.** Found while looking at search results: the article grid inherited the homepage's sideways rail and made the page 136px wider than the screen. Made it a one-column grid on phones (d7d06d6). Three pushes in total for phase A instead of one, all before the report; nothing pushed to this branch after it.
- **R16.7 Brand pages.** `sections/Shobybrand.liquid` is not used by any template; brand pages are collection pages and use the same guide tiles as other collections. Covers show there.

## Round 16, phase B (blog and bundles, branch feat/round16-blog-bundles)

Screenshots for this phase are TEST RENDERS, not the real preview: the new Liquid is rendered locally (liquidjs) with real store data and placed into the real page shell with the new CSS. To be re-checked on the draft theme once it exists.

- **R16.8 Blog listing.** Rebuilt on the homepage's own classes: standard heading with one orange word ("Train smarter. Fuel *better.*", same words, only the accent mark added to the setting default), intro under it, topic pills in the category-tab style, one featured article, then the standard article card. Removed: hero card, orange rule, shadows, chips on photos, excerpts on grid cards. Colour settings in the section schema are kept but no longer used.
- **R16.9 Topics.** The blog has 84 tags, far too many for one row. The row shows "All" plus tags used by two or more articles (and the one being viewed), at most 14. On a topic page the count is taken from that page's articles, so the row there shows related topics.
- **R16.10 Even grid.** 13 per page (1 featured + 12) fills rows of 3 and rows of 2. Where a page still leaves one card alone (last page, topic pages), that card becomes a full-width row with the photo beside the text.
- **R16.11 Article page.** Back link, title, one meta line, cover photo (the Round 15 cover snippet, so never a pack shot; the old banner used the article image, usually a pack shot), body at 720px, 17/18px text. "In this guide": the products the article itself links to, in order, filled up to four from the first collection it links to; hidden when the article links to neither. "Keep reading": three articles, same first tag first, then newest. The previous/next block is replaced by this; comments block unchanged. Banner settings in the schema are kept but unused.
- **R16.12 Styles inside articles.** Each article carries its own embedded CSS (dark gradient panels with an orange glow, 28px corners, orange side rules). Articles are not edited. Theme CSS softens corners and labels; a small script swaps each gradient for a flat colour, ink where that panel's text is light and cream where it is dark. Text colours are never changed. A first attempt that recoloured panels in CSS made text unreadable in 11 articles in the sweep and was dropped; the final version was swept across all articles for contrast.
- **R16.13 Covers.** Glucose article: Pexels 17043393 (finger-prick pen) → 5971864 (hands tossing a salad, Vanessa Loring). TUDCA article: 39192334 (doctor's desk) → 3776811 (man drinking water outdoors, Andrea Piacquadio). blog-covers.md updated (round15 and round16 copies).
- **R16.14 Bundle "What you get".** New snippet `snh-bundle-contents`; the section draws it in place of the custom Liquid block in templates/product.json (block left in the template). Every item in the bundle is listed (before: only items without a flavour choice), with clean cut-out photo, name, servings or size ("Your choice of flavour" where the shopper picks), its live price × quantity, link. Summary: sum of the rows, bundle price, "You save Rs X" in the homepage bundle-card tag style. On the four bundles checked the row sum equals the compare-at price, so the tag matches the price row. If an item's price varies by variant the row says "From" and the tag says "or more". The summary is hidden when the rows do not add up to more than the bundle price. Out-of-stock wording kept.

## Round 17 (product top tweaks, Phase B checked on the real preview; branch feat/round16-blog-bundles, draft theme 191797788926)

All checks in this round were made on the real draft theme in Chrome. Screenshots: `docs/golive/round17/` ("before" = the live store, "after" = the draft; the black Shopify preview bar in the "after" shots is the preview itself, not part of the theme).

- **R17.1 Brand and title weight.** Brand name 800 weight at 14px; product title 500 weight at its existing size (22px phones, 30px desktop). Order unchanged: brand, title, price.
- **R17.2 Pills.** Stock, rating and points are three soft pills under the Koko line: background #F3F1EC, fully rounded, 32px high, 12px side padding, 6px apart, never wrapping. Stock dot is green (in stock), amber (low) or grey (sold out). Rating links to the reviews. Darkening on hover only applies to devices with a real pointer.
- **R17.3 Fitting on narrow phones.** If the row would not fit, the points pill is shortened in steps until it does: "Earn up to 1,299 points" → "Earn 1,299 points" → "Earn 1,299 pts" → "1,299 pts". Measured, not guessed, and re-run on resize, variant change and font load. At 360 with a rating the tub shows "1,299 pts"; at 390 "Earn 1,299 points"; from 430 the full text.
- **R17.4 Rating shown once.** The star line under the title is removed; the rating lives only in its pill. Products with no reviews show two pills.
- **R17.5 Price, per-serving and Koko lines** untouched.
- **R17.6 Found on the real preview and fixed (51b3130).** White product cards and buttons inside dark article panels had lost their own background (the base theme's underline rule for body links replaces it), leaving dark text on dark. This is also the case on the live theme today. The article script now gives each block-level link back the background its own article stylesheet sets. Checked on the creatine, padel and L-theanine articles.
- **R17.7 Left as is, on purpose.** (a) An article that links to one product shows one card under "In this guide" (L-theanine); padding it with unrelated products would be worse. (b) One image inside the padel article body (TRACE mineral drops) does not load in Chrome; it is part of the article's own content and is the same on the live store, so not touched. (c) Executive Stack's benefit bullet says "Save Rs 15,145" while the real saving is Rs 14,998; that is product content, not theme.
- **R17.8 Not checked.** Safari/WebKit: the store shows a "Verify your browser" check to it, which was not bypassed. To be looked at on a real iPhone.

## Round 18: site-wide quality pass

- **R18.1 Skills.** Re-read the local copies of impeccable, better-ui, improve-animations, interaction-design, mobile-design and core-web-vitals. interface-design and design-lab were not available locally and were not fetched again.
- **R18.2 Informed Sport mark is product-side.** It is shown from the product tag `Informed Sports` (legacy `informed-sport`). The three Applied Nutrition creatines do not carry the tag. Products were not changed; reported instead.
- **R18.3 Brand logos.** All 17 vendors with products have a logo; Ronnie Coleman was wired to its existing asset.
- **R18.4 Compare.** "Fewer than two real comparables" is read as: the section needs at least one other true like-for-like product, otherwise it is hidden. Per-serving savings are only shown between the same format. Bundles never compare.
- **R18.5 Full names.** Brand-first full names are used on the product page, its sticky bar, compare and Shop the look. Grid cards elsewhere keep their short names (not in the brief).
- **R18.6 Homepage.** Quiz band subline removed in favour of three steps. Brand count shows the number of logos in the section (11), which is a section setting, not the number of vendors (17). Email popup: dismissal lasts 365 days ("once per visitor").
- **R18.7 Collection header.** The old designed banners (many with baked-in text) are no longer shown by default; every collection gets the photo header. Banner images stay saved in each template and "Header style → Banner artwork" brings them back per template. Nothing was deleted.
- **R18.8 Collection photos.** 13 Pexels photos by topic, mapped from words in the collection handle; logged in round18/collection-images.md. A "Collection header" block (collection, photo, focal point) and a template-level photo setting were added.
- **R18.9 Filter bar.** The phone bar no longer hides on scroll down: that behaviour slid it over the text above it. It is one sticky bar under the header at every width; condensing keeps the same space, so nothing below moves.
- **R18.10 Wholesale.** Hero subline shortened to its first sentence (brief asked for shorter copy; no claim changed). "18+ brands" icon changed from the filled star to an outline icon so the five icons match. The hero, trust strip and price-note styles are shared with the franchise page, which picks up the same look.
- **R18.11 Wholesale tiles.** Tiles now show the clean cut-out of the first in-stock product of each collection instead of the framed collection images. A per-tile image can still be set in the editor.
- **R18.12 Account.** Judged on the mock member pages (`?view=elite-mock-gold`), because a real customer cannot be signed in and no real customer data may appear in screenshots. "Track & details" became "Details"; "View order" moved inside it; Re-order is the one button. Bundle card copy shortened to "Also in the <bundle>" plus the saving.
- **R18.13 Goals quiz icons.** The quiz already used one outline set at one stroke weight with an orange selected state; the only filled icon (star) is now drawn as an outline. The set was not swapped for Phosphor/Lucide files.
- **R18.14 Avatar.** Presets work today (saved on the device). "Your photo" shows a local preview and sends nothing until the upload endpoint exists; spec in round18/avatar-upload-spec.md.
- **R18.15 Pushes.** Stages 1, 2, 3 and 5 needed a follow-up push each for fixes found on the preview.

## Round 20: live collection fix + sport-first changes (17 Dec 2026)

Pushed straight to the live theme branch `feat/round16-blog-bundles` under shipping rules A to E. Commits in order: `6672b96`, `9e2d3d0`, `0aa3726`, `ebe714d`, `515d291`, `3e43b67`, `3286e29`. No revert was needed.

- **R20.1 Photos.** Both WeTransfer links opened: 19 rowing and 23 padel photos. Nothing there was changed. Sports built: padel and rowing. Pickleball, badminton and rugby have tiles, menu rows and landing templates ready but stay hidden until a photo is set. Photos with large third-party banners (hotel boards, a branded kit bag) were not used.
- **R20.2 Design skills.** Not reloaded this round: the skill files were not re-read before building. The work follows the Round 18 bar from memory of those files (simple, no eyebrows, no boxes behind logos, one action per thing).
- **R20.3 Collection colour break.** Collection and search pages sit on plain #F6F4F1 from the photo header to the footer; the gradient layer is off there. Search row, brand row and filter bar share the page background; the stuck bar is solid canvas with one hairline. Brand logos in the brand row come from the transparent theme logos first, so no boxes. Search results lost their white panel in a second small push. Blog listing and account pages had no break (plain white), so they were left alone. Brand pages are collections and are covered.
- **R20.4 Member area.** Bronze, silver and gold mock pages at 390 and 1440, five views each: no truncated names, no sideways scroll, price column aligned, tab bar clear of the last button. Nothing needed fixing, so nothing was changed.
- **R20.5 Sport pages have no address of their own yet.** Store pages cannot be created from theme files. Each sport has a landing template (`page.sport-<name>`) opened through `/pages/endurance-athletes?view=sport-<name>`; the tab title is set to the sport and the borrowed address is marked noindex. As soon as a store page with the handle `padel` or `rowing` exists, tiles and menus link to it automatically.
- **R20.6 Sport page parts.** Hero (desktop and phone photo, focal points, intro, one button), products (hand-picked list or a collection), articles, athlete, other sports. All editable in the theme editor. Blog articles carry no tags, so "Only articles about" also matches a word in the title; tags will work the moment articles are tagged.
- **R20.7 Athlete names.** Not known, so not invented. The athlete block shows the photo and one factual line; name and club fields are empty.
- **R20.8 Homepage.** Slide 1 button reads "Shop supplements" and jumps to the category tiles; the second button was kept. Slide 2 is Shop by sport with the padel photo. Shop by sport sits directly under the hero. Bestsellers moved below the SNH Elite band; the section is unchanged in the editor.
- **R20.9 Menus.** Top brands and Bestsellers left the Supplements, Vitamins & Wellness and Sports & Performance menus; Shop by sport took their place as photo rows. The two promo tiles stayed (not named in the brief). Shop by type has a second level: opens in place on desktop, a nested step on the phone. Whey protein also holds Hydrolysed; Creatine and Pre-workout got groups; "Organ support" is a plain group with no link of its own because no such collection exists. Iron was left out: the collection exists but has 0 products. The old flat lists stay in the editor as the fallback. In the header section, `assign r20 = false` brings the old menus back.
- **R20.10 Brand emphasis.** Ten homepage category tiles that showed Applied Nutrition now show RAW, RYSE, Revive, Trace, Dymatize, MuscleTech and Vitabiotics cut-outs made from the store's own product photos. Testosterone support keeps its Applied Nutrition picture: no other brand has that product in stock. Homepage bestseller tabs, cart picks, the homepage and wholesale logo rows and the Brands menu featured row list other brands first, Applied Nutrition after. Wholesale category tiles pick the first in-stock product from another brand when one is near the top. Nothing was removed; collections, search, brand pages and products are untouched.
- **R20.11 Image bank.** The rowing crew photo is the header for the energy and endurance collections. The padel close-ups were tried for the hydration and accessories headers and rejected: the banner is too wide for them. Wholesale hero, SNH Elite page and quiz band keep their images: the shoot has no frame that clearly beats them at those shapes.
- **R20.12 Other notes.** The Booster SEO app commits to this branch (`f3c28c6`), so every push starts with a fetch; the validator baseline is now 12 because of that app's backup layout. Desktop collection pages read 0 layout shift with the tool used in Part 1 and about 0.07 with a second tool, at page load, under the 0.1 "good" line; not chased further. Safari was not checked (not installed here).

## Round 21: homepage clean-up, one product card everywhere, cart bug sweep, switch-on (17 Dec 2026)

Live branch `feat/round16-blog-bundles`, theme 191797788926. Start of round: `3286e29`. Switch-on: `959a937`.

- **R21.1 Brief.** Only one Round 21 message was received (the "final version"); there was no earlier one to reconcile.
- **R21.2 Design skills.** Read this round before building: impeccable, better-ui, interaction-design and interface-design (ui-skills.com), mobile-design (aitmpl.com returned a redirect, so the same skill was read from its public repository). Applied to the card: 20px corners with a matching inner radius, layered soft shadow, tabular figures for prices, a 44px tap area on the button, hover only on devices that hover, a small press state, reduced-motion respected.
- **R21.3 Shop by sport off the homepage.** `snh_sports` and the `slide_sport` hero slide were taken out of `templates/index.json` only. Section files, both sport pages and every menu entry are untouched. The removed settings are saved in `docs/golive/round21/shop-by-sport-restore.json`; pasting them back into the template restores both. The hero has 6 slides, 6 progress bars and both arrows, and loops correctly; the quiz band sits flush under the hero.
- **R21.4 Category cut-outs.** All 22 small category tiles (three tabs) were redone, not just the ten from Round 20, from each product's full-resolution store image with a higher-quality background remover run one image at a time. Tiles where the store image had half-cut props or an infographic use a different product or brand (Joint: SiS REGO Collagen + Revive CollaPure instead of the Applied Nutrition infographic). The tile layout changed so the picture has its own box: it cannot overlap the title, count or arrow.
- **R21.5 "What are you training for?" has ten tiles, not twelve** (4 Train & perform, 6 Health & wellness). All ten previous pictures were AI-generated image files; all ten were replaced. Shoot photos: Muscle & Strength, Energy & Endurance, Recovery, Women's Health. Product-led: Fat Loss, Daily Wellness, Gut Health, Beauty Hair & Skin, Joint & Mobility, Sleep. Women's Health uses a padel portrait from the shoot: honest but generic, so it is on the list for a proper photo. No hormonal-health, gut or sleep photo exists in either shoot set.
- **R21.6 One card.** `snippets/snh-v2-card.liquid` now renders a single card (`pc21`, styles in `assets/snh-card21.css`): soft grey image panel, brand bold + name lighter in one two-line heading of fixed height, star + average + count only from the store's Judge.me review fields, flavours/sizes as a quiet text line, price bottom left, filled "Add" pill bottom right, disabled "Sold out". Products with options open the existing quick choice. The Informed Sport mark is a one-colour mark with nothing behind it. The same card is used on white and inside dark sections. A compact version (same order) is used in the basket drawer, the basket page, Shop the look and JS-built recommendation rows.
- **R21.7 Card not applied to.** Search-panel and menu "mini" rows (navigation rows with no add button), the quiz result cards and the member-area "buy again" rows keep their own layouts: they are lists inside tools, not product grids. Logged for a later round if wanted.
- **R21.8 Lifestyle-photo variant.** Not built: no product in the store has a lifestyle photo as its main image, so there was nothing real to use it on.
- **R21.9 Empty gap.** When a product has no reviews and no options, the line under the name is empty so rows stay aligned (the brief asks for both "nothing there" and "aligned").
- **R21.10 Fast taps.** Three fast taps on Add add one item: the button is locked while the first add is in flight. Kept, since double adds from an impatient tap are the more common complaint. A second deliberate tap adds a second unit.
- **R21.11 Menus.** "Top brands" was still visible in the Accessories menu; that menu now shows Shop by sport like the other three. The words no longer appear anywhere in the page.
- **R21.12 WebKit.** Installed and tried. The store's Cloudflare check ("Verify you are human") blocks Playwright WebKit after the first page, and was not worked around. Instead, offline copies of the collection, SiS brand page and homepage were opened in WebKit and Chromium side by side: card size, row alignment, button size, image fit and tile fit measured identical. Basket behaviour was not run in WebKit. A check on a real iPhone is on the "Needs you" list.
- **R21.13 Signed-in testing.** Done with the bronze, silver and gold mock pages only; no real account was used.
- **R21.14 Bugs found and fixed (where / what happened / what fixed it).**
  - Basket drawer, any suggested product with flavours: choosing a flavour closed the basket. The quick-choice sheet lived outside the drawer, so the drawer treated the tap as "outside". The sheet now opens inside the drawer (`1677a9e`).
  - Accessories menu: "Top brands" still showing. Menu now shows Shop by sport (`4ca893c`).
  - Collection and search pages: the filter bar jumped into place after load (layout shift 0.04-0.07). It now docks before the grid paints (`c250b12`).
  - Basket page: the page below the basket jumped while the basket loaded (0.27-0.43). The basket holds its height (`07aba2f`, `2fc5837`, `5f7e7d8`). With an early scroll on a phone about 0.1 can still be measured.
  - Homepage on 400-455px phones (iPhone Plus / Pro Max sizes): the newsletter Subscribe button ran 25-55px off the screen, giving sideways scroll. The email row now shrinks with its band (`c729ee7`; `9fe6cb1` and `2f6ae49` were the first two attempts and are harmless).
  - Phone back button with the basket open left the page. It now closes the basket (`0b163f3`). That first push made collection pages reload when the basket closed on a phone, because the filters reload on any history step; it was live for about six minutes and fixed in `801662d`.
  - After switch-on: guide tiles inside collection grids dropped to the end of the list because the new card did not carry its position. Live for about 35 minutes, fixed in `ac38ce9`.
  - After switch-on: labels on the product-led goal tiles covered the bottom of the products. Products moved up (`ce741e1`).
- **R21.15 Not fixed.** The 404 page shifts on load (0.19-0.35, older issue). The large photo on the Vitamins & Wellness category tile is an older stock-style image, not from an SNH shoot.
- **R21.16 Commits in order (rollback point = the commit before).** `1677a9e`, `4ca893c`, `962611e`, `a104750`, `57faa4c`, `c250b12`, `0921da8`, `6e99938`, `07aba2f`, `2fc5837`, `9fe6cb1`, `2f6ae49`, `c729ee7`, `5f7e7d8`, `0b163f3`, `801662d`, `9f1e141`, **`959a937` switch-on (rollback `9f1e141`)**, `ce741e1`, `ac38ce9`.

## Round 22: final polish: goal tiles, basket offer, workout plan, brand page text, card tidy-up (18 Dec 2026)

Live branch `feat/round16-blog-bundles`. Started at `ac38ce9`, switched on at `d11d560`. Everything was built behind `?view=r22` first; details and pictures are in `docs/golive/round22/`.

- **R22.1 Design skills.** The same ui-skills.com and aitmpl.com skills as Round 21 (R21.2) were re-read before building. Before shots at 390 and 1440 were taken of every area before any change.
- **R22.2 Hidden view.** The html tag carried an `r22` class only on `?view=r22` templates, with the new styles in `assets/snh-r22.css` and `noindex` on every r22 view. Switch-on made the class and stylesheet unconditional and pointed the homepage at the new tile files. The `*.r22.json` test templates stay in the theme (hidden, noindex); nothing was deleted.
- **R22.3 Goal tiles.** All ten are photographs of people: eight SNH shoot frames (five padel, three rowing) and two Pexels stock photos (Muscle & Strength, Joint & Mobility) because neither shoot has a strength-training or stretching frame. Sources per tile: `round22/goal-tiles.md`. One grade (colour 0.92, contrast 1.04) and the same dark fade behind every label. No frame is used twice and none is the hero or a category photo on the homepage. The padel shoot has one athlete, so she is in five tiles.
- **R22.4 Second tab images.** The Round 21 phone capture was real: the second tab's images were lazy and had not loaded when the tab was tapped. They now load as soon as the section is near the screen; measured 6 of 6 loaded before the tap at 360, 390, 430, 768 and 1440.
- **R22.5 Basket offer.** Two parts in one bordered block: product (80px framed image, brand bold + short name, max two lines, full name kept for screen readers, green "Save Rs X") and a full-width black button ("Add and save Rs X") with one line under it. The line reads "Makes it the [bundle name] bundle" so it is right before any bundle name. Same block in the drawer and on the basket page. Adding still keeps the drawer open and updates in place. Checked with the longest offer name in the store (Collagen Wellness & Beauty Supplement with Vitamin C, Biotin and Hyaluronic Acid) and a short one.
- **R22.6 Workout videos: one channel.** OPEX Fitness (coach-education company, short silent single-movement demonstrations). 64 videos cover 72 plan rows; no second channel. Every ID came from the channel's own pages and was checked for existence, embedding and the right movement. Table and method: `round22/exercise-videos.md`.
- **R22.7 Exercises without a video.** Nordic curl (assisted), Hanging leg raise, Single-leg balance and Strides have no clear demonstration on the channel, and 35 rows are sessions rather than movements (Warm-up, Easy run, Mobility and so on). These rows show a plain timer tile and no "Watch how", rather than a near-match video.
- **R22.8 Stills.** Each row picture is a frame from its own video, 16:9, saved in the theme (`assets/snh-ex-*.webp`) so nothing is requested from YouTube until a customer taps. All stick figures are gone. The "Your free workout plan · by SNH" label above the plan heading was removed (no eyebrows).
- **R22.9 Video sheet.** A native dialog: bottom sheet on phones, centred on desktop, privacy-friendly embed created on tap and removed on close. Escape, tap outside, the close button and the phone back button all close it and leave the page where it was; focus returns to the row. The whole row is the button.
- **R22.10 Help bubble.** The floating badge on the right edge is the store's bot-check badge, not a chat app; it was not moved or changed. The quiz "Next" and "Save" buttons keep clear of it on phones; the plan rows end clear of the tab bar.
- **R22.11 Collection text.** Above the grid: the first paragraph, clamped to two lines, no "Read more". Below the grid: "About [brand]" with one native details panel per sub-heading, first open. All words stay in the HTML, open or closed; nothing is loaded by script or removed. Shown when a description is longer than 90 characters; a description with no sub-headings is a single "About [name]" panel. Store descriptions were not edited. The descriptions already carried product links and phone links, so those were kept as they are and only styled (addresses as a list, phone numbers tappable).
- **R22.12 Pages with the accordion.** 18 brand pages with sub-headings (Transparent Labs, Applied Nutrition, RAW, SiS, MuscleTech, Revive, Healthspan Elite, Trace, RYSE, PhD, EHP Labs, Myprotein, Surge, Ronnie Coleman, Redcon1, Optimum Nutrition, Dymatize, The Sulek Stack), plus single-panel "About" on New Arrivals and the dozen collections with one short paragraph. 70 collections have no description and show nothing. Transparent Labs currently has no products in stock; its text still shows.
- **R22.13 Card pass.** One price size (16.5px) and one button size (56x40) on every surface, including desktop, which used 18px and a 64px button before; 15px and 50x40 on phones under 380px so long prices never touch the button. Rating first, then flavours. Sold out: price in full ink beside a bordered, disabled "Sold out".
- **R22.14 Bundles' brand.** "Sports Nutrition Hub" stays as the brand. On phone cards, bundles with names over 20 characters show "SNH" so the bundle name keeps both lines.
- **R22.15 Mini rows, quiz results, buy again.** Restyled into the card family (brand bold + lighter name in one heading, same price style) rather than turned into full cards: they are rows inside tools with no room for a grid card. Desktop menu panels currently have no product rows, so there was nothing to convert there.
- **R22.16 404 shift.** The picks row now holds its height and the footer form styles load with the page. Live: 0.007 at 390 (was 0.19), 0.001 at 1440 (was 0.30). This went live without the hidden view because it only adds held space.
- **R22.17 Basket page shift.** Three causes, all fixed: the delivery bar was stretched tall while the basket loaded and then snapped back (0.08 on every load); the click & collect line and the summary bar's height moved the page 56px on a first view; the bundle offer grew the list (its space is now held when the same basket showed an offer a moment ago). Measured 0.000 on phone in four runs, with and without an early scroll.
- **R22.18 Rate limits.** The store's basket-add limiter returned HTTP 429 four times during testing. Each time all loading stopped for 10 to 30 minutes; nothing was retried early or worked around. Later basket checks reused one saved test basket instead of adding again.
- **R22.19 Sync miss.** One push (`4301ff0`, a one-line wording change in `snh-cart.js`) reached GitHub but the store kept the old file until the file changed again at switch-on. Nothing customer-facing was affected; worth knowing that a push can be skipped by the store's sync.
- **R22.20 Not checked.** Safari/WebKit (blocked by the store's bot check, not worked around). A real signed-in account (mock member pages only). Tapping the offer button on the live site after switch-on (done on the hidden view; same code).
- **R22.21 Commits in order (rollback point = the commit before).** `edb6e11` (rollback `ac38ce9`), `7f6941c`, `035a3ed`, `bd68879`, `c2faa16`, `fde09a9`, `1dda33c`, `4025646`, `ae97844`, `4301ff0`, `a04d9a5`, `32d126d`, **`d11d560` switch-on (rollback `32d126d`)**.

## Round 23: brands block on phones, Shop the look on desktop, phone basket drawer, the bundle saving as a win (18 Dec 2026)

Built on a hidden view (`?view=r23`), checked there, then switched on with one push. Rollback point for the whole round: `d11d560` (live after Round 22). Before and after sheets: `round23/`.

- **R23.1 Design skills.** Re-read before building: from ui-skills.com, `improve-animations`, the Emil Kowalski animation audit, `fixing-motion-performance` and `interaction-design`; from aitmpl.com/skills, `mobile-design`; plus the Round 21 set (`interface-design`, `impeccable`, `better-ui`). The repo itself holds no skill files. What they changed: the drawer uses an ease-out drawer curve (`cubic-bezier(.32,.72,0,1)`), exits are shorter than entrances (272ms against 320ms), only transform and opacity animate, and every tap target on phones is at least 44px.
- **R23.2 Hidden view.** The html tag carried an `r23` class only on `*.r23.json` templates, styles live in `assets/snh-r23.css`, every r23 view is `noindex`. The shared basket script reads the class at call time, so the live site ran the old behaviour until switch-on. The `*.r23.json` templates stay in the theme (hidden, noindex).
- **R23.3 Brands block, phones only (up to 749px).** Heading left, count right on the same row with its bottom on the heading's last line; the two logo rows untouched; "All brands" underneath with the same underline and arrow, 28px above it, and a 56px tap area. Done with a two-column grid and `display: contents` on the old heading group, so no markup moved and 750px and up is untouched (measured identical to live at 768 and 1440). Heading stays 22px: three lines at 360, two at 390 and 430. The count still comes from the section setting or the number of logo blocks; nothing is hard-coded.
- **R23.4 Shop the look, cause.** The photo frame had an aspect ratio and was also stretched by the grid row, so at 990 to 1280 it grew wider than its column and slid under the cards. The frame now takes the photo's own shape (`--stl-nat`, from the image) inside a column sized so the square photo and the cards column come out the same height.
- **R23.5 Shop the look, layout per width.** 990 and up: photo left, 2 by 2 cards right, 24px between, cards 16px apart both ways (12px at 990 to 1099), top and bottom edges aligned with the photo. Photo column is `50% + 118px` (56% at 990 to 1099), which keeps cards at 176px or wider. Under 990 two columns would squeeze the cards below their normal width, so the photo is full width with the cards in one scrolling row under it. Phones had no overlap and keep their layout. There is one Shop the look block on the site (homepage, RYSE); the fix is in the section, so any future block gets it.
- **R23.6 Shop the look, highlight.** The active card gets a 1.5px ink outline and a soft shadow drawn with `box-shadow`, so its size never changes. Pointing at or tapping a hotspot lights its card; pointing at a card lights its dot (that half already existed). The last highlighted card stays lit rather than clearing on mouse-out, so the photo always has one active pairing.
- **R23.7 Phone basket drawer.** Slides from the right at `min(88vw, 420px)`, and never wider than the screen minus 44px: 316px at 360 (44px strip), 343px at 390 (47px strip), 378px at 430 (52px strip). The whole strip is one tap target. The theme's bottom-sheet clip-path motion is replaced at every width by one transform and opacity motion (320ms in, 272ms out); with reduced motion the theme's plain fade is kept.
- **R23.8 Ways to close.** Tap on the dimmed strip, swipe right (past 90px, or a quick flick past 30px; sideways scrollers inside the basket are ignored), the X, the phone's back button (now up to 749px, was 699px) and Escape. Each was run at 390: basket closed, same document, scroll position kept at 700px, URL unchanged.
- **R23.9 Narrow panel.** Header and footer are fixed, only the middle scrolls, the footer respects the safe area. The click and collect line wraps to two lines instead of forcing the panel wider, payment marks shrink a little and wrap, and with two recommendations the price sits above a full-width Add so they never touch.
- **R23.10 One recommendation.** A single product shows as a compact row (72px image, name on two lines at most, the reason line, price and Add on the right) in the drawer and on the basket page. The store's own brand reads "SNH" in the row so the product name keeps its space.
- **R23.11 Green saving button.** `#1E7A43`, the green of "Free delivery unlocked", white text at 5.4:1, pressed `#175E34`. Only the saving button; Add stays black, Secure checkout stays orange.
- **R23.12 Bundle picture.** A bundle line shows the bundle product's own featured image on the standard panel at the standard size, in the drawer and on the basket page, for every bundle (the rule is by product type, not by name). If the featured image is only one component's pack shot, or there is none, the two component pack shots are placed side by side on the same panel.
- **R23.13 The saving moment.** After "Add and save": the bundle line slides and fades in, about 56 confetti pieces in orange, green and white fall for 1.2 seconds on a small canvas that stops above the checkout button, the total counts down from the old figure to the new one, and a green confirmation replaces the delivery bar for 5 seconds. It sits on top of the delivery bar, so no height is added and nothing jumps. Afterwards the bundle line keeps a quiet "You saved Rs X" with the crossed-out and new price. Announced once through a polite live region. Plays once per add: not on reopening the basket and not on reload.
- **R23.14 Reduced motion.** No confetti, no counting, no slide: only the confirmation line and the final figures.
- **R23.15 Points.** All figures use the existing calculation (order total, tier rate from theme settings, rounded down). The offer block's second line now ends "· earn N points" (signed out: "· sign in to earn N points"), N being the points on the basket after the swap. The confirmation reads "You saved Rs X" with "Earning N points on this order" (signed out: the existing "Sign in to earn N points"). The points line under the checkout button is always shown and counts to its new value when the basket changes.
- **R23.16 Free delivery moment.** Crossing the threshold while the basket is in view shows the same green tick and line ("Free delivery unlocked") for 3.6 seconds, no confetti. If one tap both applies a saving and crosses the threshold, only the saving moment plays.
- **R23.17 Basket page shift with a bundle.** Found while checking: with a bundle in the basket the crossed-out price and the Savings row arrived after a product fetch and moved the page (0.014 on phones). Compare-at prices for basket lines now come with the page, and the delivery bar is drawn at its value on the first paint. Phone basket page: 0.000 in both passes.
- **R23.18 Rate limit.** Basket adds were spaced out and baskets were reused through saved cookies; quantity changes were used where an add was not needed. No 429 this round.
- **R23.19 Basket page up to 1023px, found on the live check.** In a plain narrow browser window the basket page measured 0.17: the fixed summary bar grew from an empty strip to its full height and the delivery bar pushed the items down after the first paint. This is older behaviour that the phone-emulated measurements in Rounds 21 and 22 did not register. Both spaces are now held from the first paint (delivery bar 70px; summary 234px, or 265px when the basket has a saving, known from Liquid). Fixed in one small push after switch-on (`4c0b625`). Live result in a plain browser: 0.000 at 360, 390, 430 and 768, 0.001 at 1100, with and without a saving.
- **R23.20 Left alone and listed.** The search results page shows an intermittent shift at desktop widths (0.05 to 0.058 in about one load in five, otherwise 0.008 to 0.016): the filter row sometimes paints after the results container. Live before Round 23 does the same (0.052 in one of six loads). It is in the older search and filter code, outside this brief, so it was not changed.
- **R23.21 Not checked.** Real signed-in wording (no customer sign-in is used; checked on a mock with Gold at 10%); Safari and iOS (the WebKit test browser is blocked by the store's bot check, not worked around); a real phone's hardware back button and safe area (emulated only); checkout itself (never opened); a bundle with no image of its own (all current bundles have one, so the two-packshot fallback was not seen on a real bundle).
- **R23.22 Commits on `feat/round16-blog-bundles`.** Hidden build: `b0606df`, `4604fb6`, `2c70d4c`, `9d7f2e2`, `f5471e0`. Switch-on: `4043eed` (rollback `d11d560`). Live fix: `4c0b625` (rollback `4043eed`).

## Round 24: Shop by sport, end to end (19 Dec 2026)

Built on a hidden view (`?view=r24`, the Shop by sport page view and the new collection sport templates), checked there, then switched on with one push. Rollback point for the whole round: `4c0b625` (live after Round 23). Before and after sheets: `round24/`.

- **R24.1 Design skills.** Loaded before building: from ui-skills.com, `interaction-design`, `improve-animations`, the Emil Kowalski animation audit and `fixing-motion-performance`, plus the Round 21 to 23 set (`impeccable`, `better-ui`, `interface-design`, `fixing-accessibility`); from aitmpl.com/skills, `mobile-design`. What they changed: only transform, opacity and filter animate; the photo zoom on hover is slow and small (4.5% over 1.2 s, ease-out); every tap target is 44px or more; reduced motion turns off autoplay, zoom and the entrance slide; and the "unslop" pass on slide 2 (no boxes, no repeated text, one heading, one link, one quiet line).
- **R24.2 History.** No sport slide existed before Round 20. Round 20 added a hero slide "Fuel for *your sport*." (`slide_sport`) and a homepage `snh_sports` section (`9e2d3d0` hidden, `3286e29` switch-on, 17 Dec). Round 21 removed both on the owner's instruction (`959a937`); their settings are kept in `round21/shop-by-sport-restore.json`. Round 24 builds new versions and leaves the Round 20 files and page templates in place (unused by the new links, still working at their old addresses).
- **R24.3 Hidden view and switch-on.** `r24` is worked out in `layout/theme.liquid` and `sections/snh-header.liquid`; it adds an `r24` class to the html tag and loads `assets/snh-r24.css`. Switch-on sets `r24` to true in both files and copies the hero block and the new section from `index.r24.json` into `index.json`. Hidden views are `noindex`; a sport template borrowed with `?view=` is also `noindex`, so only a collection or page that has the template assigned in admin can be indexed.
- **R24.4 Sports, and where they come from.** One list in `snippets/snh-sports.liquid`. Live: Padel and Rowing. Coming soon: Pickleball, Badminton, Rugby (named in the header's sport blocks and blog tags), Cricket and Squash (blog tags and article titles). No other sport is shown. A sport turns live with no code change when the store's `shop-by-sport` menu has a link with its name, or a collection with its handle has products. Padel and Rowing currently borrow Electrolytes and Energy gels and endurance, as in Round 20.
- **R24.5 Hero slide order (owner's correction, fix 1).** The original slide 1 ("Serious fuel for serious training.") is first, Shop by sport is second, the five other original slides follow in their original order. Seven dashes = six original slides plus the one added this round; nothing was duplicated. First paint at 390 and 1440 against live `4c0b625`: identical except a 3px row where the dashes are drawn (six dashes become seven). Proof: `round24/fix1-slide1-proof-390.jpg` and `-1440.jpg`.
- **R24.6 Slide 2 (fix 2).** Full-bleed. Desktop and tablet: Padel and Rowing as two full-height photo panels side by side with a 2px gap; each has a dark gradient at the bottom, the sport name large in white, one line, and "Shop Padel →" / "Shop Rowing →"; the whole panel is the link; on hover the photo scales 4.5% and brightens 8%. "Shop by sport" sits over the slide in white in slide 1's heading style, with "All sports →" beside it. Coming soon is one muted line across the bottom ("Coming soon: Pickleball · Badminton · Rugby · Cricket · Squash"), not a link. Phones: heading and "All sports" on a dark band under the header, the two photos stacked in halves, cropped landscape so face and racket/oar stay in frame, coming soon line at the bottom. The heading is 32px under 390px so it stays on one line at 360. Same height as slide 1 at every width (816 on phones, 870 on desktop). Images on slide 2 load only when it is about to show, so slide 1's first paint is unchanged. It is a block (`Shop by sport`) in the hero section, so the owner can move or hide it in the theme editor.
- **R24.7 Slider behaviour.** Autoplay every 6 s (unchanged), paused on hover, keyboard focus and touch (resumes 4 s after the finger lifts; touch pause is new and applies to every slide), no autoplay with reduced motion. Arrows, dots, swipe and arrow keys work; hidden slides are inert, so nothing on them can take focus.
- **R24.8 Homepage section (fix 3).** Directly above Best sellers. Different from slide 2: a text column (heading linked to the Shop by sport page, one line, coming soon as muted text, "All sports") beside two tall photo cards with rounded corners. No beige boxes. Photos differ from slide 2's. No sideways scroll on phones (two cards in two columns).
- **R24.9 Phone menu, cause and fix.** Shop by sport was only drawn at the bottom of each category's second-level panel, never on the first level, so on a phone you had to open a category first to find it. The first level now has "Shop by sport" after the categories; it opens its own panel with Padel, Rowing and "All sports". Desktop: the "Shop by sport" heading in each mega menu is now a link to the Shop by sport page. Store menus were not changed.
- **R24.10 Shop by sport page.** One heading, one short line, the live sports as photo cards, coming soon as muted text (no boxes), and "About Shop by sport" in an accordion at the bottom. Until a store page with the handle `shop-by-sport` exists, it is served as `/pages/endurance-athletes?view=shop-by-sport` (noindex); every link switches to `/pages/shop-by-sport` on its own once that page exists.
- **R24.11 Sport pages.** One set of sections, applied as `collection.sport-padel` and `collection.sport-rowing` (and a generic `collection.sport` for future sports), in this order: slideshow (four real shoot photos; no SNH videos exist yet, the section takes a video with a poster, muted, loaded only when shown), "Shop best sellers for Padel/Rowing" (the collection's best-selling order, in stock only, the current product card), athletes (photo only; names left blank until confirmed), "Shop [name]'s favourites" (hidden until switched on with a name and products), guides matched by blog tag (hidden if none), the full product grid with the existing filters, and "About padel/rowing at SNH" in an accordion. Filters and sort keep the sport view.
- **R24.12 Photos used.** Hero slide 2: IMG_9732 (Padel, desktop) and IMG_9773 (Padel, phone crop), IMG_2670 (Rowing, both). Homepage section: IMG_9712, IMG_2638. Shop by sport page: IMG_9796, IMG_2590. Padel page slideshow: IMG_9773/IMG_9732 (Round 20 crop), IMG_9808, IMG_9735, IMG_9705; athlete IMG_9840. Rowing page slideshow: IMG_2614/IMG_2560 (Round 20 crop), IMG_2589, IMG_2667, IMG_2671; athletes IMG_2682. No photo is used in more than two places. Sports with no photo: Pickleball, Badminton, Rugby, Cricket, Squash (text only, so no typographic tile was needed).
- **R24.13 Found and fixed while checking.** (1) A section setting label of 52 characters made Shopify silently refuse `main-collection.liquid`; shorter labels fixed it, and the templates were sent again so their settings stuck. (2) Filtering on a sport page dropped `?view=`; a small listener keeps it. (3) The rail first showed sold-out products. (4) The athletes block made sport pages 14px wider than a phone screen; the earlier sweep measured against the emulated window, which grows with the page, so it missed this. Every overflow figure is now against the document's client width.
- **R24.14 Not checked.** Safari and iOS (the WebKit test browser is blocked by the store's bot check); real phone hardware (emulated); checkout (never opened); a sport video (none exist).
- **R24.15 Checks, hidden view.** 360, 390, 430, 768, 990, 1280, 1440 and 1920 on the homepage, the Shop by sport page, Padel and Rowing: no sideways scroll, no overlap, headings two lines at most on phones (the only three-line heading is "Authorized distributors of leading brands" at 360, which was already like that and is not part of this round). Homepage CLS against live: 0.001 to 0.002 on phones (live 0.002), 0.035 to 0.038 at 768 and 990 (live 0.037 to 0.040), 0.022 at 1440 (live 0.022 to 0.024). Sport pages 0.001 or less. Slider: autoplay, pause on hover, focus and touch, arrows, dots, swipe, keys, reduced motion (no autoplay) at 360, 390, 430, 768, 990, 1440 and 1920. Console: only third-party messages (Shop Pay frame, Clarity, a TikTok embed script's "unload" notice).
- **R24.16 Switch-on and live checks.** Switch-on `f661ccd` (rollback `4c0b625`). Live, with no parameter, at 390 and 1440: slide 1 first and identical to `4c0b625` apart from the dash row; slide 2 second, 7 dashes; slider behaviour as above; homepage indexable, CLS 0.002 (390) and 0.024 (1440); section directly above Best sellers; phone menu shows Shop by sport with Padel, Rowing and All sports; Padel, Rowing and All sports links land on the right pages; tapping coming soon does nothing; Shop by sport page, Padel and Rowing pages complete (slideshow, best sellers, athletes, guides, grid with filter and sort keeping the view, About accordion); normal collections (Electrolytes, Creatine) keep their own heading and are unchanged. Nothing was switched off and nothing was rolled back.
- **R24.17 Needs a person.**
  1. Athlete names. The padel player's bag reads "BIANCA" in IMG_9957 and IMG_9967; please confirm her name and that she is happy to be named. The rowing crew's names are unknown. Names go in Theme editor, Padel (or Rowing) page, Athletes block.
  2. Favourites rail. Off until it has a confirmed name and a product list: Theme editor, Padel page, "Shop [name]'s favourites": switch on, enter the name, pick products.
  3. Optional: create a store page with the handle `shop-by-sport` and template `page.shop-by-sport`; links move there by themselves and it becomes indexable.
  4. Optional: real Padel and Rowing collections, with templates `collection.sport-padel` and `collection.sport-rowing`, and a `shop-by-sport` menu. A new sport goes live when the menu has a link with its name, or a collection with its handle has products.
  5. Videos: none exist from the shoot; the slideshow takes one (with a poster) when there is one.
  6. The Round 20 page templates (`page.sport-*`) and sections are left in place and unused by the new links; delete them only if you want to.
- **R24.18 Commits on `feat/round16-blog-bundles`.** Hidden build: `7a30275`, `4d4abf3`, `c7ebd73`, `4149b1a`, `f27b500`, `615d81e`, `e4dfef0`, `f7f07ec`, `122becb`, `746e5c5`, `e9ec777`; owner's correction: `a6bb13f`, `200609a`, `658c054`, `987815e`, `8d89aab`, `2ff54c5`; overflow fix: `9bf0cdc`; switch-on: `f661ccd` (rollback `4c0b625`).

## Round 25: homepage hero and menus (Job A), the 13 new bundles (Job B) (19 Dec 2026)

- **R25.1 Design skills.** Same set as R23.1 and R24.1: from ui-skills.com, `interaction-design`, `improve-animations`, the Emil Kowalski animation audit and `fixing-motion-performance`, plus `impeccable`, `better-ui`, `interface-design` and `fixing-accessibility`; from aitmpl.com/skills, `mobile-design`. Applied as: no labels or pills above headings, text never over a face, only transform and opacity animate (slow 4% photo zoom on hover), 44px tap targets, reduced motion respected.
- **R25.2 Rollback point.** Live before this round: `f661ccd` (Round 24 switch-on). Pre-Round-24 reference for hero slide 1: `4c0b625`.
- **R25.3 Hero order, finding.** On live, the server already marks the original slide 1 ("Serious fuel for serious training.") as the active slide, and slide 2 is hidden until the slider moves. The Shop by sport slide shows only after the first 6-second autoplay step, which starts after the first scroll, tap or mouse move. The owner's screenshots were most likely taken after that step: the first dash is drawn full once it has played, so it looks "active". Order: slide 1, Shop by sport, then the five other original slides in their original order. Seven dashes = six original slides + the one Round 24 added; nothing was duplicated, so nothing was removed. First paint on live at 390 and 1440 is identical to `4c0b625` except the 3px dash row (six dashes become seven). Proof: `round25/job-a/ba-load-390.jpg` and `-1440.jpg`.
- **R25.4 Slide 2 redesign.** The coming soon line is gone. Desktop (1024 and up): the left third is a solid dark zone with "Shop by sport" in slide 1's heading style, one line ("Best sellers, guides and the full range for your sport.") and "All sports"; Padel and Rowing fill the other two thirds as two full-height photos. The heading can never sit over a face. Phones and tablets (up to 1023): heading and "All sports" on the dark band under the header, then two portrait halves side by side (Padel left, Rowing right), each cropped so the face and the racket or gel show, with the sport name, one line and "Shop Padel/Rowing" at the bottom of each half above the controls. Same height as slide 1 at every width (816 on phones, 870 from 768 up); the section under the hero stays at the same position while slides change (measured at 390 and 1440 on every step). One set of controls, the existing dots and arrows, never over text.
- **R25.5 Slide 2 photos.** IMG_9732 (Padel) and IMG_2670 (Rowing), one portrait crop each (`snh-r25-s9732`, `snh-r25-s2670`, 600/900/1200 wide), used at every width. IMG_9773 is no longer on the slide, so it stays in one place (Padel page).
- **R25.6 Homepage section.** Coming soon removed from the homepage. Heading, one line, "All sports", and the two live sports as tall 3:4 photo cards (IMG_9712, IMG_2638, different from slide 2). Coming soon now appears only on the Shop by sport page, as muted text.
- **R25.7 Phone menu.** The RYSE card and the "Earn back" card are no longer shown (their settings stay in the theme editor). In their place: one full-width SNH Elite card (IMG_9957, the athlete in the white SNH tee, not used anywhere else; a dark gradient on the left where the text sits), "Earn 3–10% back on every order", "Bronze 3% · Silver 7% · Gold 10%", and one button: "Join SNH Elite" (signed out, to the Elite page) or "My rewards" (signed in, to the account). Rates come from the theme's loyalty settings, so they stay in step with the programme. Under it, "Shop by sport" with Padel and Rowing photo tiles (IMG_9796, IMG_2590, the Shop by sport page photos) and "All sports". Shop by sport stays in the menu list with Padel, Rowing and All sports inside it. The promo cards at the bottom of each category panel are no longer shown either. On tablets the block is capped at 440px wide.
- **R25.8 Desktop mega menus.** In every mega menu the two small promo cards (RYSE, Sulek Stack, Revive, Vitamins, shakers) are replaced by one SNH Elite card in the same column. The Shop by sport column keeps Padel and Rowing and gains an "All sports" link. The old promo settings are kept, only not shown; see Needs a person.
- **R25.9 Photo use.** IMG_9732: slide 2 and the Padel page slideshow. IMG_2670: slide 2. IMG_9957: the menu Elite card (phone drawer and desktop mega are one header). IMG_9796, IMG_2590: Shop by sport page and menu tiles. No photo is in more than two places.
- **R25.10 Checks, hidden view (`?view=r25`).** 360, 390, 430, 768, 990, 1280, 1440 and 1920: no sideways scroll; no text over a face (looked at every width); headings two lines at most on phones (the only three-line heading is the existing brands heading at 360); homepage CLS 0 to 0.003 on phones, 0.036 to 0.038 at 768 and 990, 0.028 at 1280, 0.023 at 1440, 0.013 at 1920, all in line with live; slider: autoplay, arrows, dots, keys, swipe, hover pause, no autoplay with reduced motion, hidden slides inert; drawer opens and closes; all menu links go to the right pages.
- **R25.11 Switch-on and live checks.** Switch-on `f836757` (rollback `f661ccd`). Live at 390 and 1440 with no parameter: slide 1 on load and identical to `4c0b625` apart from the dash row; slide 2, section, drawer and mega as built; homepage indexable; CLS 0.001 (390), 0.022 to 0.026 (1440, three runs; before 0.022 to 0.024); slider checks pass; no sideways scroll. Nothing rolled back.
- **R25.12 Job A commits on `feat/round16-blog-bundles`.** `03f9615`, `dcf37db`, `14fead3` (hidden), `f836757` (switch-on).
- **R25.13 Job B, store check.** The Shopify connector in this session is linked to a different store ("Ceylon Artisans"), not SNH. Per the brief, nothing was written to any store: no products, images, metafields or publishing. The theme parts were finished and the full bundle data was written as a ready import package in `docs/golive/round25/job-b/`.
- **R25.14 How the existing bundles are built (studied from the live store).** Vendor "Sports Nutrition Hub (SNH)", type "Bundle", one option per component named like "RAW NUTRITION Essential Pre-Workout (Flavor)" with every flavour listed (RAW Premium Training Stack has 40 variant combinations), price and compare-at on every variant. Tags per group: Strength (RAW Premium Training Stack) `bundle, Creatine, Muscle & Strength, Pre-Workout, RAW-nutrition, Strength, Train & Perform, training, Training & Strength Bundles`; Muscle (Whey + Pre Stack) adds `ABE, whey-protein`; Lean (Lean Energy Stack) `ABE, bundle, Energy & Endurance, lean-muscle, Muscle & Strength, Pre-Workout, Train & Perform, training, Training & Strength Bundles, whey-isolate`; Daily (Daily Health Foundation Bundle) `bundle, Daily Health & Wellness Bundles, daily-wellness, Health & Wellness, health-foundation, magnesium, omega-3, vitamin-D3`. The theme reads what each bundle contains from a description sentence that starts with the brand and the product's full name, e.g. "Applied Nutrition Creatine Monohydrate (50 Servings).", plus `custom.bundle_contents` / `custom.bundle_quantities` for "What you get".
- **R25.15 Import package.** `bundles-r25.json` (all 13: title, handle, group, price, compare-at, saving, tags = group reference tags + brand tags, collections, components with product IDs, quantities and every flavour, description HTML, SEO title, the exact meta descriptions from the brief, metafields, image filename, alt text, Drive file ID), `bundles-r25.csv` (the same, one row each) and `create-bundles-r25.mjs` (dry-run first; refuses any store whose name is not SNH; skips a title that is already live; completes a single matching draft rather than creating a second; productBundleCreate with every flavour; bundle 6 takes 2 x SiS Hydro Tablets; keeps everything as draft until an image is on; `--publish` copies the reference bundle's sales channels). Not run (no SNH credentials in this session); syntax-checked only.
- **R25.16 Descriptions.** An intro, one paragraph per product taken from the live product page's own opening text (no new health claims), and the closing line "Normally LKR X. Bundle price LKR Y. You save LKR Z.". The product names were tested against the theme's own matcher (`snh-cart.js` `bundleMatch`, run in Node against the live product data): all 13 bundles match exactly their own components and nothing else. The first draft wrote "RAW Nutrition Essential Pre-Workout", which the matcher misses; changed to "RAW Essential Pre-Workout" style.
- **R25.17 Compare-at.** All 13 compare-at prices in the brief equal the sum of the live component prices today. No differences.
- **R25.18 Add and save on product pages.** Not rebuilt. The live Creatine 50 and Critical Whey pages already show "Save with a bundle" (it lists Creatine Starter Pack, Whey + Pre Stack and others today), and the basket's add-and-save (green saving button and saving moment from R23) finds bundles from the bundle collections and the description sentence. Both pick up the new bundles by themselves once they exist in `bundle-offers` / `training-strength-bundles` and `scripts/sync-bundle-links.mjs` has been run. A new product-page block could not be checked against products that do not exist yet, so none was added.
- **R25.19 Bundle Offers page.** Grouped by Strength, Muscle, Lean, Daily Health, in that order, from the bundles' tags (Daily Health & Wellness Bundles, lean-muscle, whey-protein; everything else Strength). In-stock bundles first in each group, a count per group, and a "Filter and sort all bundles" link; any sort or filter shows the normal grid. The three race-day packs carry the "Endurance Bundles" tag, so they show as a fifth group, Endurance, after Daily Health (to confirm). Today: Strength 16, Muscle 2, Lean 2, Daily Health 31, Endurance 3. The new bundles drop into their groups by their tags. Hidden `6fdd307`, switch-on `652ec4f`; live at 390 and 1440: groups correct, no sideways scroll, page indexable, sorted view normal, /collections/creatine unaffected.
- **R25.20 Stock (report only, nothing changed).** The storefront shows availability, not counts. RYSE Loaded Pre-Workout: all 8 flavours sold out (admin shows -2 per the owner), so bundles 4, 8 and 11 would show sold out. RAW Thavage: 3 of 7 flavours in stock (Raspberry Lemonade, Dragon Fruit, Champions Mentality). RAW Cream of Rice: all 4 flavours in stock. RYSE Loaded Pump: both flavours in stock.
- **R25.21 SEO titles.** Built in the brief's format; 79 to 125 characters, so Google will cut most of them in results. Kept as specified.
