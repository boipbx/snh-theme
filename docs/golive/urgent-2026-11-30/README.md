# Urgent fix round (30 Nov 2026, night)

Everything was checked on the real domain, www.sportsnutritionhub.lk. Screenshots are in `screens/` (`before-*` / `after-*`, 390 and 1440).

## Step 0: why the live site didn't match
- **Sync:** every commit up to edbd05e was live on www. Each new asset and markup marker was checked one by one.
- **File size:** no theme file is over 256 KiB. The only large files are videos and reference PNGs, which are not theme assets Shopify syncs.
- **Caching:** www pages are `cf-cache-status: DYNAMIC`. sports-nutrition-hub.myshopify.com 301s to www, so both serve the same build. There is no caching difference.
- **Last image run:** it finished. 262 products had `custom.clean_images` (every list matching its media count), 239 of them with at least one cut-out.
- **Real cause:** coverage.
  - The cut-out run only covered each product's first image and its flavour images.
  - 109 of those failed review and kept their framed originals.
  - 444 other gallery images with the SNH frame were never processed: Critical Plant Protein's thumbnails, REGO Clear's photos, and others.

## Fix 1: frameless images
- **Pipeline:** I ran the full cut-out on the 444, but most of them are infographics and lifestyle photos, where background removal destroys the image.
- **Frame-only crop instead** (`crop.py`), for every framed image without a passed cut-out:
  - crop inside the SNH frame lines, tightening each side on its own;
  - keep the photo's own background (original pixels only, no mask, no repaint, no upscale);
  - square with its border colour, downscale only.
  - Gates: frame line or logo orange left (35 auto-rejected); a square under 600px is low-res.
- **Review by eye** (`contact-sheets/`):
  - 58 rejected in total, including gift cards and crops that cut text at the edge.
  - 470 passed, uploaded as `clean-f-<mediaId>.webp`.
  - 166 products' `custom.clean_images` were updated (backup in `docs/golive/backup-urgent-2026-11-30/`).
  - The theme shows these contained with no float shadow. Reviewed cut-outs keep the float shadow.
- **Result:**
  - 255 of 280 active products show a frameless card image: 226 cut-outs, 29 frame-only crops.
  - 1,068 clean entries in total.
- **Still original:**
  - 4 products have a framed card image (every version failed the gates):
    - `myprotein-impact-whey-protein-1kg`;
    - `myprotein-impact-whey-isolate-1kg`;
    - `snh-gift-certificate`;
    - `applied-nutrition-complete-breakfast-protein-smoothie`.
  - 21 more were never framed, so they need nothing.

## Fix 2: badge
- **Cards:** the mark is a pure overlay at 36px (30px on phones), top-right, 10px in, above the image.
- **Measured on `/collections/clear-protein`:** REGO Clear (certified) and 3 uncertified cards have the identical image box, `[15,22,139,105]` at 390 and `[31,34,218,196]` at 1440.
- **Product gallery:** the 52px mark and the shrink/offset on certified products' photos are gone. It is the same 36/30px overlay.

## Fix 3: background
- Only `template collection` (including Bundle offers) and `search` carry `body.snh-amb-on`: the #FBF8F4 base plus the moving orange layer, now at most .045 opacity.
- Every other page is `body.snh-plain` with #FFFFFF and no layer. Each page also gets `body.tpl-<template>`.
- Measured: product (390 and 1440), home and cart are `rgb(255,255,255)` with no layer; whey-protein is `rgb(251,248,244)` with the layer.

## Fix 4: Buy it now
- Product page and quick view: a full-width 48px white pill with an ink border and ink text, 8px under the orange Add to basket. Hover: #F1F1F1.
- Quick view's button uses Shopify's own cart add with `return_to /checkout`, the same as the product form.
- Measured on Critical Plant Protein (390), REGO Clear (1440), Creatine (390) and quick view: height 48, gap 8.
- The border computes as 1px at 1× zoom, because Chrome snaps 1.5px borders to device pixels. It is 1.5px on 2× screens.

## Commits (feat/theme-v2)
3a7fefe, 5c7271e, 771e53b, 7f02418, a701e3a, plus the docs commit. Reverts are in `docs/golive/WRITE-LOG.md`.
