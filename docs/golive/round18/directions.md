# Round 18: design directions

For every section redesigned in this round: two or three directions, the one picked, and why. Only the picked one was built.

Skills reloaded before design work (skill files only, no bundled scripts): impeccable, better-ui, interaction-design, improve-animations (ui-skills.com), mobile-design, core-web-vitals (aitmpl.com). `interface-design` and `design-lab` were not in the local copies and their pages could not be re-read this round; their ground (layout, hierarchy, variants) is covered by impeccable's layout and polish notes.

Rules carried through every section: fewer words, fewer boxes, one action per thing, no eyebrows, no uppercase headings, no logo or badge on a box, motion on transform and opacity only, hover styles only for real pointers, touch targets of 44px.

## Stage 1: product page

**Product heading and brand**
1. Logo above, then one heading "Brand Name" with the brand bold and the name regular. **Picked.** It is what the brief asks for, and one heading reads as one name.
2. Logo inline, at the start of the heading line. Rejected: logos differ too much in width, the name would start at a different place on every product.
3. Brand as a small text link above the title (Round 16). Rejected by the brief.

**Compare**
1. Keep the table, change who is allowed in it, drop the boxes. **Picked.** The problem was the logic, not the table.
2. Replace with a plain "similar products" card row. Rejected: loses the per-serving comparison that is the reason the section exists.
3. Remove the section. Rejected: it is useful where the comparison is real (creatine with creatine).

## Stage 2: homepage

**Shop the look**
1. Image and products side by side on desktop (image left, a 2 x 2 of cards right); on phones the image full width and a swipe row of cards beneath. Small glass markers, no numbers. **Picked.** The image fills its frame at every width, the cards stay close to the image, nothing opens over the picture.
2. Full-bleed image with product cards floating over it. Rejected: covers the campaign image and breaks on phones.
3. Image on top and one row of four cards beneath at every width. Rejected: on desktop the image becomes a wide strip and has to be cropped hard.

**Quiz band**
1. Heading and button on one side, the three steps as icons joined by a line on the other. **Picked.** It shows what happens in one look and keeps one action.
2. A mock "result" card (stack + plan preview). Rejected: it would have to show invented products and savings.
3. Three boxed step cards. Rejected: more boxes, and it reads like a feature grid.

**Brands**
1. Keep the dark band and the marquee; sentence-case heading, the count as a large orange figure, one link. **Picked.** Smallest change that meets the brief.
2. Static logo grid. Rejected: 11+ logos make a tall block on phones.

**Email popup**
1. Phone: a bottom sheet that slides up, logo, headline, one field, one button, quiet "No thanks". Desktop: a small centred card. **Picked.**
2. Keep the two-column card with a photo. Rejected: the only photo in the theme is a low-resolution video frame; the black block came from it.
3. A slim bar at the bottom of the screen. Rejected: too easy to miss, and it sits on the bottom tab bar on phones.

## Stage 3: collection pages

**Header**
1. Full-bleed photo band, title bottom-left. Strong, but tall and it fights the sticky header on phones.
2. **Picked:** a rounded photo card inside the page width, orange-tinted gradient, breadcrumb top, name and count bottom. Short (196 px phone, 280 px desktop), so products start sooner.
3. Split: text left, photo right. Needs two columns; weak on phones.

**Filter bar**
1. Keep hide-on-scroll and fix its maths. Still motion the shopper didn't ask for.
2. **Picked:** one sticky bar that never hides; when it condenses it keeps the exact space it had.
3. A floating pill button. Covers products.

## Stage 4: wholesale

**Trust points**
1. Static wrapped row (what it was). Ragged on phones.
2. **Picked:** one-line marquee moving left to right, outline icons at one weight, pauses on hover, static for reduced motion.
3. Five icon cards. More boxes.

**Category tiles**
1. Photo tiles with overlaid labels. No good photos per category.
2. **Picked:** product cut-outs on one soft panel, label and one line under it, no border.
3. Text-only list. Loses the visual.

## Stage 5: account

**Order card**
1. Table rows. Poor on phones.
2. **Picked:** 48 px photo, name at body weight, variant and quantity under it, price right; total, then a quiet points line; Re-order as the one button, "Details" as a text control that holds tracking and the full-order link.
3. Collapsed cards that open on tap. Hides the items people look for.

**Bundle upsell**
1. The old tinted card with heading, sentence and button.
2. **Picked:** one row: small photo, "Also in the <bundle>", a saving tag, one text action.
3. A banner above the orders. Not tied to the order.
