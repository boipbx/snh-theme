# SNH emails

59 email templates for **Shopify Notifications** (15) and **Klaviyo** flows and campaigns (44). This branch
(`emails-v2`) holds **v2, the black SNH look**; v1 (the white design) is on the `emails` branch and copied in `v1/`.

- `INDEX.md`: every email (trigger, timing, subject, A/B subject, preheader, file, variables, where to paste).
- `DECISIONS-V2.md`: every v2 decision, the dark-mode technique, what was and was not tested.
- `VARIABLES.md`: the variable diff of each v2 file against v1 (the build fails if a tag is missing or new).
- `ASSETS.md`: hosted images, and the 110 v2 images in `assets-v2/` that still need hosting. `CHECK.md`: the last check run.
- `SETUP-SHOPIFY.md` / `SETUP-KLAVIYO.md`: step by step, incl. the profile properties to sync.
- `dist/<platform>/<id>.html` (paste this) + `.txt`.
- `preview/index.html`: before / after page (375 and 600, light, forced dark, Gmail dark simulation) for all 59;
  `preview/html/`: the v2 emails with sample data; `preview/compare/`: the screenshots.

**Not ready to paste yet:** the v2 hero photos, headlines and buttons point at the placeholder
`https://snh-v2-assets.invalid/`. Host the files in `assets-v2/` first (ASSETS.md, DECISIONS-V2.md D25). Do not run
the scripts in `klaviyo/` on this branch before that: they push `dist/` to Klaviyo.

Edit copy in `lib/catalog.js`, shared parts in `lib/modules.js`, images in `lib/assets.js` / `lib/art.js`, then:

    npm install
    npm run build    # dist/, preview/html/, manifest.json, VARIABLES.md (fails on a variable difference)
    npm run art      # renders missing images into assets-v2/ (3x)
    npm run check    # CHECK.md (fails on any problem)
    npm run docs     # INDEX.md, ASSETS.md, SETUP-SHOPIFY.md, preview/index.html
    npm run shots    # after screenshots (node shots.js before for the v1 set)

This branch is not deployed to the Shopify theme.
