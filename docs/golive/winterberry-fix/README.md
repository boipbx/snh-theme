# Essential Pre-Workout: Winter Berry photo + flavour label (8 Dec 2026)
**Essential Pre-Workout – Winter Berry needs a photo.** Watermelon Grape needs one too.

- **Searched:** product media (12, each image looked at), `custom.clean_images` (12, looked at), Shopify Files (6,994 images: names/alt for winter, berry, sulek, essential; all uploads since the variant was created on 18 Nov; the old 2023–25 RAW Essential images looked at), the Sulek Stack banners, and the old theme's product page via its preview (its files can't be read: the app has no `read_themes`).
- **What we have:**
  - The only Sam Sulek Edition Essential tub anywhere is **White Cherry**: product media #2 and the Sulek Stack banner.
  - No Winter Berry image exists.
- **Image changes:** none. The product's media, variant mapping and `custom.clean_images` are unchanged (backup in `../backup-winterberry-2026-12-08/`).
- **Theme:** d70be34 removes the "Photo shows another flavour" label (JS in `snh-product.js`, CSS `.sp-nophoto`). A variant without its own photo now shows the main image (slide 1) with no label. Quick view already did this.
- **Live check:** 11 flavours × (390 px, 1440 px), all PASS (`results.json`), plus quick view from /collections/raw → Winter Berry, PASS (`results-qv.json`).

## For you (not changed: outside this task's scope)
1. **Upload a real Winter Berry photo** and a Watermelon Grape photo. After that, attaching them to their variants is a one-line fix.
2. **The sticky add-to-basket bar's thumbnail doesn't follow the selected flavour.** It is drawn once at page load (White Cherry by default), so with Winter Berry picked it still shows the dark White Cherry tub. This applies to every product, and fixing it means a theme edit outside "label removal only".
3. **Sold out:** Sour Watermelon and Guava Passionfruit show as sold out (struck through). That's just what the page shows; nothing was changed.
