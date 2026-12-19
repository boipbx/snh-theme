# Round 25 Job B: the 13 new bundles (ready to import)

Nothing was written to the store: the Shopify connector in the build session is linked to a different store, not SNH.

Files:
- `bundles-r25.json`: everything for all 13 bundles (price, compare-at, tags, collections, components and flavours, description, SEO, metafields, image name, alt text, Drive file ID).
- `bundles-r25.csv`: the same, one row per bundle, for checking by eye.
- `create-bundles-r25.mjs`: creates them as drafts with an SNH admin app (env SHOPIFY_STORE, SHOPIFY_CLIENT_ID, SHOPIFY_CLIENT_SECRET).

Steps:
1. `node create-bundles-r25.mjs --dry-run` and read the table (it stops if the store is not SNH, and reports any matching drafts).
2. `node create-bundles-r25.mjs` creates or completes the drafts.
3. Upload the 13 pack shots from the Drive folder to each draft (file names and alt text are in the CSV).
4. `node create-bundles-r25.mjs --publish` makes the ones with an image live on the same channels as their group's reference bundle.
5. `node scripts/sync-bundle-links.mjs` so the Creatine and Whey pages list them under "Save with a bundle".

Bundles 4, 8 and 11 include RYSE Loaded Pre-Workout, which is sold out in every flavour today.
