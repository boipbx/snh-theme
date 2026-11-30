# Clean floating product images, cards, first visit, quiz and filters (30 Nov 2026)

Live theme `feat/theme-v2`. Admin writes this round: Shopify Files uploads and `custom.clean_images` only. Original product media were not touched (Google / Shopping keep them). Every write and push is in `docs/golive/WRITE-LOG.md` with its revert.

## 1. Clean floating product images
**Pipeline** (`clean.py`, deterministic; no generative fill, no repainting, no upscaling):
1. Original at full native size.
2. If it has the SNH frame, the orange frame lines are found and the image is cropped inside them. Each side is tightened on its own until no frame or logo orange is left in that side's edge band, at most 48px.
   - **First version, fixed:** it shrank all four sides together, up to 160px, and sliced orange packs (Total War, Amino Fuel). Those 73 images were re-run and re-reviewed.
3. rembg `isnet-general-use` is used for the mask only. The mask is applied as alpha to the original pixels, with a 0.6px feather on the edge and colour spill un-mixed on edge pixels only.
4. The cut-out is trimmed to the product and centred on a transparent square, with the product at 82%. Canvas = min(2000, longest side ÷ 0.82), downscale only. A canvas under 600px is LOW-RES and keeps the original.
5. Output: WebP (q90, alpha) plus a PNG fallback.

**Review:**
- Every result was looked at in contact sheets: original | clean on the card background | clean on white (`contact-sheets/`).
- Close zooms were used for white packs and straight edges.
- Uncertain counted as reject.
- Rejected for:
  - white lids or labels eaten (RAW, Revive white lids, SiS REGO pouches);
  - props or scenes faded or partly lost;
  - floating stickers or ribbons left behind (BUNDLE, Informed Sport sticker, "NEW");
  - stray lines or smears;
  - packs cut flat in the source photo itself;
  - gift cards.
- Metrics (orange left, uncovered fraction, halo) were flags only.

**Results:**

| | images |
|---|---|
| Jobs (each active product's first image + every flavour image) | 688 |
| Processed | 665 |
| Passed | **556** |
| Kept original | **132** (109 failed review + 23 LOW-RES), across 69 products |

The full list is in [`NEEDS-PHOTO.md`](NEEDS-PHOTO.md).

**Files and metafields:**
- Uploads (`stagedUploadsCreate` + `fileCreate`): `clean-<mediaId>.webp`, all 556 READY (`uploaded-files.json`).
- `custom.clean_images`, written for 243 products (`clean_images-written.json`; backup of the 217 earlier values in `docs/golive/backup-clean-images-2026-11-30/`).
  - Same order as the product media.
  - The clean file where the cut-out passed.
  - Elsewhere, the earlier entry (an older `pdp-` gallery copy) or the original media.
  - Variants map through their own media.
- **Theme:**
  - Cards, gallery and thumbnails, quick view and the basket (lines and suggestions) use the cut-out when there is one, else the original contained in the same square.
  - Cut-outs get `drop-shadow(0 18px 24px rgba(23,19,15,.14))`.
  - Quick view and the basket read `?view=snh-clean` (new `templates/product.snh-clean.liquid`).
  - The global trim/lift script and the per-card shrink/offset rules are gone.
- **Kill switch:** Theme settings → "Use clean product images" (turned on this round; it had been off since 18 Nov), or the product tag `orig-images`.

## 2. Product cards
- One fixed 1:1 tile, with the same pack box on every card: 12% top, 18% bottom band, 11% sides (phones 13 / 25 / 9). The pack is the same size with or without a badge.
- **Corners:**
  - Informed Sport mark: top-right, 36px (30px phones), 10px in, a perfect circle with a white ring and soft shadow. It never moves the photo.
  - New / Sold out: top-left.
  - Flavours chip: bottom-left.
  - +: bottom-right.
  - Nothing covers the pack.
- Name on 2 lines at a fixed height; price; struck compare-at and a green saving only on sale. Equal card heights; the guide card fills the same height.

## 3. First visit
- The onboarding slide-up card is off (`overlay-group.json`). The quiz is still on the home band, linked in the mobile menu ("Find my stack (quiz)"), and linked under the product buy box.
- **Popup gate (`layout/theme.liquid`):**
  - Fires only after 25s AND 40% scroll depth, or on exit intent (desktop, pointer leaves through the top after 8s).
  - Never on cart / account / checkout, or on the first product page of a session.
  - One auto popup per session, and per visitor in any 14 days.
  - The newsletter pauses 14 days after a dismissal and stops for good after a subscribe.
- **Compact popup:**
  - Desktop: a 560px two-column modal.
  - Phones: a bottom sheet (about 57% of the screen at 390, cap 60%) with a 120px image strip.
  - Headline, 3 one-line benefits with small orange icons, email + "Get alerts →" on one row (stacked on phones), one consent line, a small "No thanks", a 44px close. The Elite line is gone.

## 4. Quiz
- One icon family at 28px with a 1.75px stroke, SNH orange on a 48px tint circle.
- Phones: rows (icon left). Desktop: icon on top.
- Selected: orange border, tinted background and a check badge.
- Level / progress / XP on one line.
- Back and Skip are text links; Next is the primary.
- All 12 question screens at 390: `quiz/after-qall-q1…q12-390.jpg`.

## 5. Collection filters
**Test (`ftest.js`, headless, black box on the live store):**
- Whey protein, Creatine, Pre-workout and Bundle offers, at 390 and 1440.
- Steps:
  1. open "Filter & sort" (phones: scroll lock);
  2. in stock;
  3. Back;
  4. brand;
  5. clear;
  6. price (max 9000);
  7. clear;
  8. tag;
  9. clear;
  10. product type;
  11. every sort option;
  12. brand + in stock;
  13. clear;
  14. JS errors.
- For each step:
  - the count shown must equal the cards shown;
  - the URL must carry the filter;
  - on phones the sheet's button must show the same count.
- The test runs on the visible filter bar and closes an open panel between steps, as a person would.
- It stops (no retry) when the store answers 429.

**Bugs found and fixed (`snippets/facets-vertical.liquid`):**
1. After any filter or sort, the visible counts kept the first numbers: the "N products" trigger, the hero count, the sheet's button, the group badges and the value counts. They now all refresh from the fetched results.
2. A price range was not counted as active: no chip, no Clear all, and the price stuck to every later step. It now has a removable chip ("Rs 0 – Rs 9,000").
3. After Clear all, the bar's own controls (price fields, switch, sort) kept their old values, so the next sort brought a cleared price back. They now take the state of the new results.
4. A typed price could come back after tapping Clear: the field's late change event raced the clear. Now only the latest request is shown.
5. The drawer has an "Apply · N products" primary button and a "Clear" text link. Groups with fewer than 2 values stay hidden. Bundle offers has one brand, so it has no brand group; those 2 checks are n/a.

**Results (pass / checks):**

| collection | width | before | after |
|---|---|---|---|
| whey-protein | 390 | 8/23 | 24/24 |
| whey-protein | 1440 | 7/22 | 23/23 |
| creatine | 390 | 6/23 | 24/24 |
| creatine | 1440 | 5/22 | 23/23 |
| pre-workout-1 | 390 | 6/23 | 24/24 |
| pre-workout-1 | 1440 | 5/22 | 23/23 |
| bundle-offers | 390 | 7/19 | 20/20 |
| bundle-offers | 1440 | 6/18 | 19/19 |

| check (all 8 runs) | before pass | after pass |
|---|---|---|
| initial count matches the cards | 8/8 | 8/8 |
| sheet opens with scroll lock | 4/4 | 4/4 |
| availability | 2/8 | 8/8 |
| Back restores the previous state | 8/8 | 8/8 |
| brand | 0/6 | 6/6 |
| clear all after brand | 6/6 | 6/6 |
| price | 2/8 | 8/8 |
| clear all after price | 0/8 | 8/8 |
| tag | 0/8 | 8/8 |
| clear all after tag | 2/8 | 8/8 |
| product type filter offered | 8/8 | 8/8 |
| sort (each option) | 0/72 | 72/72 |
| brand + in stock | 0/6 | 6/6 |
| clear all after two filters | 2/6 | 6/6 |
| no page JS errors | 8/8 | 8/8 |
| after Clear all, sorting sends no old filter | 0/0 | 8/8 |

The "after Clear all, sorting sends no old filter" check was added after bug 3 was found, so the before runs don't have it. Logs: `filters/before.log`, `filters/after.log`.

## Lighthouse mobile (`lighthouse/`)
**Home:** 52 / 50 / 47, median **50** (baseline 50). Not worse.

**Product (Applied Nutrition Creatine):** 47 / 44 / 55 / 50 / 42 / 60, median **48.5** (baseline 54). That is 5.5 points worse, more than the 3 allowed.

What explains it:
- **Cold CSS:**
  - The baseline runs received `theme.css` and `snh-v2.css` from cache (0 bytes).
  - These runs downloaded them (79 KB, files unchanged this round) before first paint.
  - FCP went 2.6s → 2.5–4.2s. Runs with the lower FCP score 55–60.
- **Real cost of this round:**
  - The cut-outs are WebP q90 with alpha, as specified, and heavier per pixel than the CDN-converted originals.
  - Image bytes on the product page went from 534 KB to 702 KB, after right-sizing the card images (it was 1,056 KB before commit 8ee9f09).
- **Lever not used:** re-exporting the cut-outs at WebP q80 would cut about a third of that. The brief fixed q90, so it was not done.

CLS is 0 on every run.

## Screenshots
- `cards/`: Whey protein, Creatine and Pre-workout grids at 390 / 1440, before / after, plus `after-card-zoom-390` (2×).
- `pdp/`: galleries before / after.
- `quick/`: quick view before / after.
- `basket/`: drawer suggestions, plus `after-drawer-item-390` (a line with its cut-out).
- `popup/`: test popup at 390 / 1440, and a first visit with no popup and no slide-up card.
- `quiz/`:
  - `after-qall-q1…q12-390`: every question;
  - `after-quiz-q*`: the selected state;
  - `before-*` for comparison.
- `filters/`: sheet at 390, price chip at 390 / 1440, logs, results.
- `contact-sheets/`: every image reviewed. `sheet-*` show the first pipeline run; `redo-*` show the 73 images re-run with the fixed frame crop; `edgecheck-*` show the straight-edge check.

## Live commits (feat/theme-v2)
08be2c6, e58c8ce, d7b61c5, 1d2968f, 7dc198e, 21d0c52, 8ef53f7, 9191acc, 23f686b, b132d0a, b6380b7, 9349048, d68fea1, 5cbb792, 89364c1, d718138, a6bcd65, 8ee9f09. Each is in `docs/golive/WRITE-LOG.md` with its revert.
