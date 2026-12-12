# Reference: SNH CORE (feel: motion, type, spacing)

Sources: https://snh-hub.pages.dev and https://customers-loyalty.snh-hub.pages.dev, opened on 12 Dec 2026 at 390 and 1440. Both show the sign-in screen without an account (no sign-in was attempted). Both load the same stylesheet (`/assets/index-CsEjn8vR.css`, 37 KB); every token below is copied from its `:root` block. Screenshots: `docs/golive/rebuild/reference/snh-core-*.png`.

## Colour

| Token | Value | Use |
|---|---|---|
| `--paper` | `#f6f4f1` | page background (warm off-white) |
| `--paper-2`, `--paper-3` | `#efebe5`, `#e6e1d9` | quiet fills, tracks |
| `--surface` | `#ffffff` | cards, inputs |
| `--surface-2` | `#fbfaf8` | raised panel |
| `--ink` | `#101217` | text |
| `--ink-2`, `--ink-3` | `#2b2f38`, `#4a505c` | secondary text |
| `--muted` | `#5f6573` | the one muted grey |
| `--subtle` | `#7a808c` | placeholders only |
| `--line`, `--line-2` | `rgba(16,18,23,.08)`, `rgba(16,18,23,.14)` | hairlines |
| `--snh-orange-500` | `#ff5a1f` | accent |
| `--snh-orange-600` / `-400` / `-100` / `-50` | `#e84a12` / `#ff8a4c` / `#ffe6d9` / `#fff4ee` | pressed, light, focus ring, soft fill |
| `--accent-ink` | `#b8400f` | orange text on white (passes contrast) |
| `--green`, `--green-soft` | `#0f7a50`, `#e4f4ec` | success |
| `--red`, `--amber` | `#b42a31`, `#8a5600` | errors, warnings |
| `--focus` | `rgba(255,90,31,.55)` | focus ring |

## Type

- Text: `"Inter Variable", Inter, ui-sans-serif, system-ui`. Headings: `"Inter Tight Variable"` (a narrower cut of the same family). Variable fonts, weight axis 100–900.
- Sizes: 11, 12, 13, 14, 15, 17, 20, 24, 30, 40, 56 px. Body is 14 px, controls 15 px, the H1 on the sign-in card 30 px.
- Weights: 420 regular, 520 medium, 620 semibold, 720 bold.
- Line height: 1.08 display, 1.3 headings, 1.5 text.
- Letter-spacing: −0.035em display, −0.022em headings, −0.006em text, +0.06em caps.

## Space, size, radius

- Spacing: 2, 4, 8, 12, 16, 20, 24, 32, 40, 56, 72 px.
- Controls: 32 / 40 / 48 px tall; minimum touch target 44 px.
- Radius: 6, 9, 12, 16, 22, 28, 999 px. Cards 22, buttons and inputs 12–16, pills 999.
- Icons: 16 / 18 / 20 px.

## Shadow

- `--shadow-1`: `0 1px 2px rgba(16,18,23,.05), 0 0 0 1px var(--line)` (cards at rest).
- `--shadow-2`: `0 1px 2px rgba(16,18,23,.04), 0 6px 16px -6px rgba(16,18,23,.10), 0 0 0 1px var(--line)` (hover).
- `--shadow-3`: `0 2px 4px rgba(16,18,23,.04), 0 18px 40px -12px rgba(16,18,23,.18), 0 0 0 1px var(--line)` (popovers).
- `--shadow-long`: `0 30px 80px -24px rgba(40,22,10,.28), 0 8px 24px -12px rgba(16,18,23,.12)` (sheets, the sign-in card).
- `--shadow-accent`: `0 8px 22px -8px rgba(255,90,31,.55)` (accent button).

## Motion

- Easing: `--ease-out: cubic-bezier(.16, 1, .3, 1)` (the default), `--ease-in-out: cubic-bezier(.65, 0, .35, 1)`, `--ease-spring: cubic-bezier(.34, 1.56, .64, 1)` (small overshoots: toggles, pops).
- Durations: 90 ms instant (press), 160 ms fast (hover colour, focus ring), 240 ms base (lift, shadow), 420 ms slow (sheets, drawers, height), 640 ms slower.
- Hover lifts 2 px (`translateY(-2px)`); press scales to 0.98 with the 90 ms duration.
- Focus: inner 1.5 px accent ring plus a 4 px soft orange halo, 160 ms.
- `prefers-reduced-motion: reduce` sets every duration to 0 and removes lift and press.

## Components seen

- Button: 40–48 px tall, medium weight, 14–15 px text; transitions transform 160 ms and shadow/background 240 ms, all on ease-out. Accent button uses an orange gradient with the accent shadow. Light button is white with shadow-1.
- Input: white, 1 px inner hairline that darkens on hover, accent ring on focus, placeholder in `--subtle`.
- Card: white on paper, radius 22, shadow-1.
- Count pill: 12 px semibold on `--paper-2`, fully round.

## How the storefront uses this (the mapping into `assets/snh-ds.css`)

The brief fixes a stricter storefront scale, so the tokens are mapped, not copied one to one:

| Storefront rule (brief) | From SNH CORE |
|---|---|
| Warm off-white page, white cards | `--paper #f6f4f1`, `--surface #fff` |
| Orange the only accent | `#ff5a1f`, pressed `#e84a12`, text-on-white `#b8400f` |
| Ink, one muted grey | `#101217`, `#5f6573` |
| Green for savings and "in stock" only | `#0f7a50` on `#e4f4ec` |
| One font family | Inter (variable). The theme already ships Inter; the headings use the same family with tighter letter-spacing instead of loading Inter Tight as a second family. |
| Sizes 12 / 14 / 16 / 20 / 28 / 36 | nearest CORE steps (12, 14, 15→16, 20, 30→28, 40→36) |
| Weights 400 / 500 / 600 / 700 | 420 / 520 / 620 / 720 rounded to the standard steps |
| Spacing 4 / 8 / 12 / 16 / 24 / 32 / 48 / 64 | CORE scale, storefront sections need the larger steps |
| Radius 12 and 999 | `--r-md` and `--r-full` |
| 150–250 ms hover/press, 300–400 ms drawers | 160 ms fast, 240 ms base, sheets 380 ms (CORE's 420 ms trimmed to fit the brief's range), ease-out `cubic-bezier(.16,1,.3,1)` |
| Reduced motion respected | same rule as CORE: durations to 0, no lift or press |
