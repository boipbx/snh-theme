# Round 13 audit (before fixing)

Audited: the real preview `?preview_theme_id=191750832382` at commit 92cac29 (the build that was rejected), next to
the live theme, at 390 and 1440 in Chrome. Method follows the two skills named in the brief: improve-ui (read-only,
at most three proven findings, each with what the page promises, what it actually does, and the smallest fix) and
improve-animations (table by severity, exact values).

## improve-ui

Design language the store already has: white and soft-cream surfaces, ink text, one burnt-orange accent, Inter 600
headings with tight tracking, pill buttons, 16 to 20 px card radius, real pack shots. Anything that leaves that
language reads as a foreign block.

### Finding 1. Section labels and weights shout louder than the content
- Promise: one clear heading per section.
- Actual: every section carried an uppercase label over its heading (hero, Shop by goal, Why choose us, Visit us,
  "Learn more" on the product page, "The details", app bands). Shop by category tile titles were 700 at 20 px and the
  hero title larger than the section heading itself; the active tab had an orange outline that looked like an error
  state (it was my own focus style firing on click).
- Fix: remove the label at its source in every heading snippet and section, blank the settings, drop tile titles to
  600 at 15 to 17 px, hero title to the page heading weight, dark pill with a keyboard-only ring.

### Finding 2. Product images are not one system
- Promise: a tidy grid of categories and three comparable bundle offers.
- Actual: the category hero showed three overlapping packs; small-tile cut-outs differed in size and baseline, two
  were cropped by the tile edge (Fat loss, Whey protein), and the first small tile sat higher than the rest. Bundle
  cards were dark with an orange cast on the photos; the "33" and "%" drifted apart; the third card ("Rs 3,999") was
  visibly lighter than the two percentage cards; price rows and buttons did not line up.
- Fix: one lifestyle photo per tab for the hero tile; every cut-out regenerated on one canvas (same optical area,
  baseline, inset, shadow); grid rows fixed; bundles back on Khizer's light layout with the number and its unit as a
  single no-wrap unit, one deal row height, aligned buttons.

### Finding 3. Product page on a phone is long before it is useful
- Promise: see it, know the price, add it.
- Actual at 390 x 844: breadcrumb, photo, a progress bar and a thumbnail row push the price to the bottom of the
  first screen; the sticky bar is already showing on load and covers the stock row; the pickup line wraps to three
  lines with a floating dot; the quiz link is an underlined sentence that wraps with a stray arrow; the Elite strip
  wraps to two lines with the CTA floating; guide cards crop the product out of their own cover image.
- Fix: thumbnails become a rail over the photo, progress bar removed on phones, sticky bar only after the main
  button has scrolled away, pin icon and one-line pickup, quiz as a small light card, Elite as logo + one line + CTA,
  guide covers at one ratio with the pack shown whole.

Improve first: finding 3 (it is where the purchase happens), then 2, then 1.

## improve-animations

| Severity | Where | Problem | Fix |
| --- | --- | --- | --- |
| High | Bundle cards, category tiles | Entrance 800 ms with blur; too slow for UI and paints on every frame | 420 ms, opacity + 8 px rise only, 40 ms stagger |
| High | Category tabs | Pill 420 ms with a generic ease; panel swap moved content | 300 ms `cubic-bezier(.77,0,.175,1)`; panels cross-fade on opacity in one grid cell |
| Medium | Tiles, cards, guide covers | Hover lift and zoom also fire on touch (sticky hover after a tap) | gate behind `(hover: hover) and (pointer: fine)` |
| Medium | Bundle count-up | Counted from 0, which reads as a slot machine | start at 60 % of the value, 600 ms, once |
| Medium | Product sticky bar | 200 ms `ease`, linear feel | 240 ms `cubic-bezier(.23,1,.32,1)`, transform only |
| Low | Guide covers | 600 ms zoom | 300 ms |
| Low | Focus styles | Orange ring on mouse click | `:focus-visible` only, ink ring |

Already right and left alone: only transform and opacity animate; `prefers-reduced-motion` is respected; the
gallery uses native scroll snap rather than a script.

Missed opportunities noted but not built (outside the brief): shared-element transition from product card to
product page; tab pill following the finger on swipe.
