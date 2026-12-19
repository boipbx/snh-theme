# Round 25 progress
- Rollback point (live before R25): f661ccd. Pre-R24 hero reference: 4c0b625.
- Job A: DONE and live (f836757). Docs R25.1-R25.12, sheets in job-a/.
- Shopify connector = Ceylon Artisans (NOT SNH): no store writes for Job B; import file + theme parts only.
- Job B: in progress.
- Job B facts: component prices all match the brief's compare-at (13/13). RYSE Loaded Pre-Workout handle ryse-loaded-pre-workout: all 8 flavours sold out on the storefront. Reference handles: raw-training-stack, whey-pre-stack, isolate-pre-stack (Lean Energy Stack), daily-foundation, creatine-starter. Data in scratchpad jb/products.json.
- Theme already finds bundles automatically (snh-cart.js add-and-save via bundle collections + description sentence; snippets/snh-v2-bundles "Save with a bundle" via custom.in_bundles or description base name).
- Next: Drive images, import file, Bundle Offers grouping (theme), product-page add-and-save.


## Job B status (end of round)
- Store connector = Ceylon Artisans, so no store writes (R25.13).
- Import package written: job-b/bundles-r25.json, bundles-r25.csv, create-bundles-r25.mjs (R25.15).
- Bundle Offers grouping live 652ec4f (R25.19). Add-and-save: automatic once bundles exist (R25.18).
- Decisions R25.13-R25.21 logged.
