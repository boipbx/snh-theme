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
