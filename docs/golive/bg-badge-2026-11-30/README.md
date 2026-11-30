# Site background + Informed Sport mark (30 Nov 2026)

## Background (`assets/snh-bg.css`, `layout/theme.liquid`)
- **Base:** #FBF8F4. One fixed layer `.snh-amb` sits behind all content, with three huge radial gradients in SNH orange at 5.5%, 4% and 3% opacity, placed top-left, bottom-right and right-middle.
- **Motion:** translate3d plus a small scale, 46s / 58s / 52s ease-in-out alternate loops. GPU-only, no filters, no scroll listeners.
- **Phones:** 70% strength. **Reduced motion:** the gradients stay still.
- **Scope:** every storefront template except password and gift card. Page-level section backgrounds are now transparent; cards, images, modals, the basket and inputs stay white; dark sections, header, footer and announcement bar keep their own backgrounds; "cream" sections keep a translucent cream.
- **Decision:** the example opacities (7% / 5%) were lowered to 5.5% / 4% / 3% after measuring real pixels. At 7%, the theme's translucent muted text (`rgba(23,19,15,.58)`) dropped toward 4:1 where the shading is strongest.
- **Contrast at the deepest shaded point (~#F8E2D8):** body text 14:1+, `#6B6660` muted text 4.8:1. The translucent muted text was already about 4.25:1 on the old #F6F4F1 canvas: a pre-existing issue, not made worse.
- **Scroll:** 60 fps with or without the layer (median frame 16.7 ms, p95 16.8 ms, 0 long frames).
- **Lighthouse mobile:** home 53/49/50 (median 50; last round 50), product 54/50/55 (median 54; last round 36). CLS 0 on all runs.

## Informed Sport mark
- **File:** `assets/snh-informed-sport-white.png`, the official circle mark in its one-colour white form, used unaltered on a black disc. It is the only official file in the theme or in Shopify Files. The full-colour version (yellow lower half, "WE TEST · YOU TRUST") exists only inside the collection's hero photo, so it can't be used as a mark. Khizer can upload the official colour file (SVG, or PNG ≥ 112px with transparency) and the file name can be swapped in `snippets/snh-v2-card.liquid` and `sections/snh-product.liquid`.
- **Cards:** 32px on phones, 40px on desktop, top-right, 10px in, soft shadow.
  - On certified cards the photo sits slightly lower and to the left, so the SNH frame corner and logo never meet the mark.
  - Status chips move to the left.
  - Bundle cards keep the mark top-left, because their photos carry a green BUNDLE ribbon top-right.
- **Product page:** 52px (48px on phones), top-right of the main image. The image counter moves top-left, and the photos get room so the mark covers neither the product nor the SNH logo. No second mark in the buy box (one place only).
- **No mark on:** search results, quick view, the basket, suggestion cards.
- **Which products:** exact tag "Informed Sports" (it builds the `informed-sports` collection) or the legacy "informed-sport". Live spot check: creatine (6/27), pre-workout (5/33) and energy gels (5/8) collections each match the tag list exactly. Full list and to-confirm list: `docs/golive/INFORMED-SPORT-LIST.md`.

Screenshots: `bg/` (10 page types × 390/1440, before/after), `badge/` (grid, 2× cards, 3 product galleries, before/after), `sheet-*.jpg`, `lighthouse/`.
