# MEGA FIX checklist (started 1 Dec 2026)
On resume: read this file, continue from the first item that is not PASS / BLOCKED.

- Work tree: scratchpad `cwt`, pushed to `feat/theme-v2`.
- Tools: scratchpad `pol/mx.js` (6-device matrix on www) and `img/` (image pipeline).
- Browsers: Playwright WebKit and Firefox in `scratchpad/pwb` (`PLAYWRIGHT_BROWSERS_PATH`); Chromium at `/opt/pw-browsers/chromium-1243`.
- Devices: `iphone` (WebKit iPhone 13, 390×844), `ig` (WebKit, Instagram UA, 390×750), `fb` (WebKit, FBAN/FBIOS UA, 390×750), `pixel` (Chromium Pixel 7), `chrome` (1440×900), `firefox` (1440×900).
- Evidence: `docs/golive/mega-fix/<item>/`.

| # | item | status | evidence / notes |
|---|---|---|---|
| 0 | setup: checklist, browsers (WebKit, Firefox), matrix tool, baseline screenshots | PASS | `mega-fix/0-baseline/` (9 pages × 6 devices, before). Firefox needed the proxy CA in an NSS profile (`scratchpad/ffprofile`) |
| 1 | pre-built card images (1200×1200), remove runtime scale/trim | PASS (2 noted) | 587 card images (510 from cut-outs, 77 from crops) in Files as `clean-c-*`/`clean-cb-*`; `custom.card_image` on 211 products, `custom.clean_images` updated (backups in `backup-mega-2026-12-01/`). Theme: plain contain, no transform; per-image scale snippet deleted. Fill test (12 cards × 6 devices): whey 10–11/12, creatine 11/12, pre-workout 12/12. Noted: (a) white-lid tubs (RYSE Loaded Protein, Clear Whey) read 73–74 % because a white lid on a white card is invisible to the pixel test; their files are built at exactly 80 % (alpha); (b) RAW Creatine 30 Servings is on the needs-photo list (its source is too small) and keeps its older image (49 %). `mega-fix/1-card-images/` |
| 2 | bundles use their designer thumbnail | PASS | bundles excluded from every clean image; all 54 (50 + 4 on page 2) contained, unscaled, full square on 6 devices (probe 0 bad). `mega-fix/2-bundles/` |
| 3 | card layout, badges, sold out | PASS | probe on whey/creatine/sold-out × 6 devices: image never moved, overlays inside the box, one status chip, equal row heights, badge 32px phones / 38px desktop; sold-out image .5 + grayscale(.6) (specificity fixed in 8232540). One "New" only (Complete Breakfast prints its own). `mega-fix/3-cards/` |
| 4 | collection background glow | PASS | between cards (6 devices, grid + mid-scroll): #F9DAC7–#FCE5D5, G 26–37 / B 40–56 off white; muted text #57524C 5.5:1, body 13:1 at the peak. Shopify rejected nested at-rules in snh-bg.css (fdaee32 did not sync), flattened in 5509771. `mega-fix/4-glow/` |
| 5 | filter & sort on all devices | in progress | |
| 6 | Offers menu thumbnails (Hammad's 4 images) | todo | |
| 7 | mobile / in-app polish | todo | |
| 8 | consistency / dead CSS cleanup | todo | |
| F | Lighthouse + final report | todo | |
