# SNH emails v2: decisions

The rebuild of all 59 templates in the black SNH look, on branch `emails-v2` (cut from `emails` at b106495). Every
decision made without asking is here, with the reason. Work stayed inside `emails/`; nothing was sent, uploaded or
changed on Shopify, Klaviyo, Cloudflare, the POS or Google Drive.

## Before any change

**D1 · Skills.** There are no design skills inside the repo (no SKILL.md anywhere in `snh-theme`). The ones used in
earlier rounds (docs/golive/REBUILD-DECISIONS.md on `claude/gallant-lovelace-wtdgxt`, R13.1 and R21.2) were fetched as
files and read; no installer or bundled script was run. From ui-skills.com (sources: `ibelick/skills`,
`pbakaus/impeccable`, `anthropics/skills`): ui-skills-root, baseline-ui, improve-ui, fixing-accessibility,
refine-taste, impeccable (with its craft-floor reference), frontend-design. From aitmpl.com (aitmpl.com answers with a
redirect, so the same skills were read from its public repository `davila7/claude-code-templates`): mobile-design,
accessibility-auditor, ui-ux-pro-max, frontend-design, web-design-guidelines. Where they conflict with the brief (they
warn against one-word accent colours, `→` on buttons and near-black backgrounds), the brief wins, as impeccable itself
says. What was taken from them: no labels above headings, one accent colour, one memorable thing per email (the
photo), contrast of at least 4.5:1 for body text, tap targets of at least 44px, tabular figures, sentence case.

**D2 · Reference.** The "SNH Elite launch emails" are not in this repo or in any of its branches (searched: all
branches, `klaviyo-templates/`, `ELITE-ROADMAP.md`, `references/`). The look was built from the brief's own
description, which is precise enough to follow point by point.

**D3 · Files read.** README.md, INDEX.md, ASSETS.md, CHECK.md, SETUP-SHOPIFY.md, SETUP-KLAVIYO.md, build.js, check.js,
lib/modules.js, lib/catalog.js, lib/assets.js, docs.js, shots.js. A rebuild of the v1 sources reproduced every v1
`dist/` file byte for byte, so `lib/catalog.js` was the true source of the live templates.

**D4 · v1 kept, add-only.** The whole v1 system is copied into `emails/v1/` (build.js, check.js, docs.js, shots.js,
lib/, dist/, preview/html/, manifest.json) and `src/` (the v1 MJML) is moved to `v1/src/`. The `emails` branch is not
touched. `dist/<platform>/<id>.html` keep their names (as INDEX.md lists them), so they now hold v2; v1 is in
`v1/dist/` and on the `emails` branch. The old v1 screenshots in `preview/shots/` stay where they were.

**D5 · Before set.** `node shots.js before` rendered the v1 preview builds at 375 and 600, light and forced dark, plus
the Gmail dark simulation at 375 (`preview/compare/before/`). The simulation reproduces the reported failure: v1's
dark trust bar and stores block turn white.

## Build

**D6 · No MJML in v2.** The v2 build writes the HTML itself (`lib/modules.js` returns table rows, `build.js` wraps
them). Reason: staying black needs `bgcolor`, `background-color` and a `background-image` gradient on every table and
cell, and MJML generates tables and divs it does not let you paint. Hand-written tables also cut the size: the
largest v2 email is about 30 KB (v1: 40 KB). `mjml` stays in package.json because `v1/build.js` still needs it.

**D7 · Shared parts.** All 59 come from the same modules: `logo`, `hero` (photo, headline, white lead line, grey
body), `button` (primary, secondary), `steps`, `card`, `productTable` / `productRowHtml`, `totals`, `note`, `codeBox`,
`eliteCard`, `tierRows`, `packshot`, `bundle`, `trust`, `stores`, `whatsapp`, `footer`. `lib/catalog.js` keeps each
email's metadata exactly (subject, A/B subject, preheader, trigger, timing, vars, paste path: compared field by field
with v1's manifest, 0 differences) and only its body changed.

**D8 · Variable gate.** `build.js` collects every `{{ … }}` and `{% … %}` (whitespace collapsed) in each new `dist/`
file and compares the set with the same file in `v1/dist/`. Any tag missing or new stops the build (exit 1) and
VARIABLES.md lists it. `check.js` repeats the same diff. Result: clean for 59 of 59.

**D9 · Case fix, `{{ ORDER_NAME }}`.** The gate found that v1 upper-cased its small label above the heading, which
turned `{{ order_name }}` into `{{ ORDER_NAME }}` and `{{ name }}` into `{{ NAME }}` in 9 live Shopify templates.
Liquid is case-sensitive, so the live emails print "ORDER " with no number. v2 needs the order number in the body line
("Order #18452 is confirmed"), so it uses the working lowercase variable. The gate treats a case-only difference as
the same variable and lists it in its own column of VARIABLES.md; it is not a new variable.

**D10 · cart-3 keeps its live behaviour (replaced by D29).** v1's source wrapped the bundle block of `cart-3` in
`{% if person|lookup:'bundle_url' %} … {% endif %}`, but MJML dropped those two tags, so the live template shows the
bundle to everyone (with the default "Build Muscle Stack" and the bundle-offers link; the price reads "Rs " when the
profile has no `bundle_price`). Adding the condition back would be a new condition in a live flow, which the brief
rules out, so v2 matches the live file. To restore the intended behaviour later: put the two tags back around
`M.bundle(…)` in `lib/catalog.js` and accept the two new tags in the gate. Listed in the report.

## The look

**D11 · Tokens. (replaced by D32–D36)** Page `#0E0E0E` edge to edge; panels `#171717`, 16px corners; dividers `#262626` (1px cells, not
borders, because Gmail's dark mode inverts border colours); orange `#E8551E`; headlines white; lead line white bold
18px; body grey `#B8B2A9` 16px (9.2:1 on the page); footer grey `#8C867D` (5.4:1); product panels `#F4F1EC`. Inter with
Helvetica and Arial fallbacks (no web font link: Gmail ignores it, Apple Mail has Inter-like system fonts, Outlook
gets Arial through an `mso` rule). Text left-aligned except the logo and footer, centred.

**D12 · Structure of every email. (replaced by D32–D36)** Orange SNH logo centred (the hosted `sn_o.png`), no header bar, no line, no nav
links (v1's "Shop · SNH Elite · Account" header links are gone). Then the hero: the photo panel (24px corners, black
and white, fading into the page at the bottom), the headline (one or two words orange), a white bold lead line, grey
body. Then the email's own content, the main button, the closing blocks the v1 email had (trust line, stores,
WhatsApp) and the footer: "Sports Nutrition Hub · Sri Lanka", small underlined grey links, the company address and,
in Klaviyo emails, the unsubscribe and preferences links.

**D13 · No labels above headings.** Every v1 eyebrow is gone. Where an eyebrow carried data (the order number, the
invoice number), the data moved into the lead line: "Hi Nimal, order #18452 is confirmed." No italic serif anywhere
(the `*word*` accents that were italic serif are now the orange words). No emoji. `check.js` fails on italic, serif
fonts and emoji.

**D14 · Lead lines and copy.** The lead line is the first sentence of the v1 intro (split automatically, never inside
a tag) or written: for the 7 order and invoice emails so the order or invoice number sits in it, for quiz-plan (the plan summary) and for winback-2 (a four-line bold sentence split in two). No fact, number,
claim or offer was added. Rewording beyond that split: order emails start "Hi Nimal, order #18452 …" and the rest of
the v1 sentence follows; shipping says "It has left our store with …"; the wholesale next steps, how-to tips, the
welcome-2 rules and the quiz check-in tips became numbered steps using the v1 words; customer-account-welcome shows
the tier rows instead of the v1 sentence listing the same rates; the newsletter's "Read more →" lost its arrow.

**D15 · Product lines.** Packshots sit on a `#F4F1EC` panel with 12px corners, because the packshots are shot on
white. On the fixed product picks, the brand is bold and the product name lighter ("**Applied Nutrition** Critical
Whey 2KG"). Lines that come from Shopify or Klaviyo (`{{ line.title }}`, `{{ item.ProductName }}`) print the platform's
title as one string: splitting brand from name would need a new variable (`line.vendor`), which the gate forbids.

**D16 · Prices.** Fixed prices read "Rs 8,499". Prices from the platforms keep v1's tags: Shopify's `| money` prints
whatever the store's money format is (Settings → General → Store currency → Change formatting), and Klaviyo's
`Rs {{ item.ItemPrice|floatformat:0 }}` prints "Rs 31999" without a thousands comma. Changing either means a new or
changed tag, so it is listed for the user, not done. (Klaviyo part replaced by D30.)

**D17 · Buttons. (replaced by D32–D36)** Hosted images, each wrapped in its link: a full-width pill 552 × 84 (orange, white bold label and
an arrow), a white pill with dark text as the second button (used where v1 had its dark second-style button: shop
again, write a review, read our guides, see the bundle, browse the range, go to my account). The label is 31px in the
image, about 19px bold on a 375 phone, which is WCAG "large text", so white on `#E8551E` (3.65:1) passes AA there; the
pill is 51px tall on a phone (tap target ≥ 44px). Text links are white and underlined.

**D18 · Numbered steps.** Large orange number (live text, outside the blend wrapper, see D21), white bold title, one
grey line, 1px `#262626` dividers. Used only where the content is a sequence or a short list of rules: welcome-2,
quiz-checkin, wholesale-autoreply, the four how-to emails.

**D19 · SNH Elite card and tier rows. (replaced by D32–D36)** Cards are `#171717` panels. The tier rows (Bronze 3% / Silver 7% from
Rs 198,000 a year / Gold 10% from Rs 300,000 a year) are one static image with the bronze, silver and gold gradients;
the numbers match `config/settings_schema.json` (snh_rate_*, snh_silver_threshold 198000, snh_gold_threshold 300000,
snh_redeem_from 2500, snh_point_value 1, snh_welcome_points 500). The member card is live text (name, points, value,
progress) with a tier swatch: on upgrade emails the tier is known, so the swatch is that tier's metal; on all other
cards the tier is only known at send time, so the swatch is SNH orange (v1 painted every such card silver whatever
the member's tier). The progress bar keeps v1's `next_tier_progress` width variable.

**D20 · Koko.** The hosted Koko logo is dark blue on transparent, invisible on black, so it sits on a small light chip
next to "or 3 × Rs X with".

## Staying black everywhere

**D21 · The technique. (replaced by D32–D36)**
1. `<meta name="color-scheme" content="dark">` and `<meta name="supported-color-schemes" content="dark">`, plus
   `:root { color-scheme: dark; supported-color-schemes: dark; }`. Apple Mail and iOS Mail then leave the colours as
   they are, and clients that respect the declaration (and Chromium's forced dark) do not darken it again.
2. `<body class="body">` with `bgcolor="#0E0E0E"`, `background-color:#0E0E0E` and
   `background-image:linear-gradient(#0E0E0E,#0E0E0E)`. `build.js` (`paint()`) gives the same three to every `<table>`
   and `<td>`: its own colour if it has one (cards `#171717`, product panels `#F4F1EC`, orange, tier swatches), the
   colour of the table or cell around it otherwise, the page black at the top. Gmail's dark mode on iPhone inverts
   background colours but leaves background images alone, and a one-colour gradient is a background image: this is
   what stops Gmail turning the black email white. `check.js` fails if any table or cell lacks either. Outlook on
   Windows ignores background-image and uses `bgcolor`, which is black.
3. Everything with no personal data that carries the look is an image: the hero photos, the static headlines (55
   emails), the buttons, the tier rows and the newsletter photos. Images are never inverted. Each has alt text styled
   white, bold and in Inter, so with images blocked the email still reads.
4. Live text (names, order lines, totals, addresses, points, codes, and every other line of copy) uses the Gmail
   blend-mode fix. Each neutral text block is wrapped twice:
   `<div class="gs"><div class="gd" style="color:#FFFFFF">…</div></div>` with, in the `<style>` block,
   `u + .body .gs { background:#000; mix-blend-mode:screen; }` and
   `u + .body .gd { background:#000; mix-blend-mode:difference; }`. `u + .body` only matches inside Gmail (Gmail
   replaces `<body class="body">` with `<u></u><div class="body">`), so no other client sees these rules. In Gmail's
   dark mode the text is inverted to black and the two black backgrounds to white; the inner `difference` turns the
   black text on white back into white on black, and the outer `screen` lets the page colour through, so the text is
   light on black again. In Gmail's light mode both backgrounds stay black and the blends change nothing visible.
   Greys come back slightly cooler (the warm grey `#B8B2A9` returns as about `#ADB3BB`): Gmail inverts lightness, the
   fix inverts RGB.
5. Orange text (step numbers, the orange words of the 4 live headlines) is left outside the wrappers: Gmail's
   lightness inversion barely moves a mid-lightness orange, while the difference blend would turn it blue.
6. Outlook.com / Outlook apps dark mode: `[data-ogsc] .tw/.tg/.td/.to` and `[data-ogsb] .bgk` rules pin the text
   colours and the page black.

**D22 · Live headlines. (replaced by D32–D36)** Four headlines carry a variable and stay live text in the same style (50px, 34px on
phones): quiz-plan (`{{ event.plan_title }}`), popup-code (the prize), elite-close-tier (the next tier) and
elite-birthday (the birthday %). Their orange words are static text ("your first order", "So close", "your
birthday"); quiz-plan is all white because the plan title is the whole headline.

**D23 · What was tested, and what could not be. (replaced by D32–D36)** Every email at 375 and 600 in Chromium light mode, in Chromium dark
mode with forced dark on, and in a Gmail dark-mode simulation at 375 (`shots.js`, see the preview page): the
simulation wraps the body the way Gmail does and inverts the lightness of every colour that is not a background
image, including the `<style>` rules, then the page is screenshotted. All 59 stay black with light text in all three.
Not tested: real phones (Gmail on iPhone and Android, Apple Mail, Outlook apps), Outlook on Windows, Yahoo, Samsung
Mail. Gmail's real algorithm is not published, so the simulation is an approximation. The templates with the most
live text, to test first on a real phone: order-confirmation (44 distinct tags, items, totals, points, payment note,
address), shipping-confirmation (25), order-edited (22), draft-order-invoice (22), post-thanks (22), quiz-plan (17,
live headline and day loop), elite-statement, elite-expiring, elite-close-tier, elite-reward-ready (Elite card), and
the three with codes (gift-card, popup-code, elite-redeemed).

## Images

**D24 · Photos.** Only real SNH photos already on the CDN: the two athlete photos (`cricket.jpg`, `running.jpg`, both
in SNH shirts) and, where the store is the subject, the store photos (Nugegoda for pickup, franchise and the store
event; the team photo `khizerinsid` for wholesale and "Questions? Ask us"; `instore` for the launch campaign). Other
people-photos on the CDN were left out because they look generated or are stock (`bane1/2`, `boy`, `girl`, `padl`,
the `ChatGPT_Image_*` files). With two athlete photos for 59 emails, variety comes from two crops of each (full and
close). The originals are 1500px wide, so the 3x hero (1656px) is upscaled by about 10%.

**D25 · Hosting.** 110 new files in `emails/assets-v2/` (3x: heroes 1656 × 1380 JPEG, headlines 1500px PNG, buttons
1656 × 252 PNG, tier rows and photo cards JPEG; 4.7 MB in all), rendered by `npm run art` with Playwright from the
specs `build.js` writes. The templates point at the placeholder base `https://snh-v2-assets.invalid/` (a reserved
domain that can never resolve), set in one place, `V2_BASE` in `lib/assets.js`. To go live: upload the files to
Shopify Files with the same names, set `V2_BASE` to the Files folder and rebuild (or replace the token in `dist/` in
one pass). ASSETS.md lists every file, what it shows and which emails use it. Nothing was uploaded.

**D26 · Do not paste yet (replaced by D31).** Until the images are hosted the v2 templates show alt text where the photos, headlines
and buttons go. `klaviyo/templates.js` and `klaviyo/golive.js` read `dist/` and push to Klaviyo: they were not run and
not changed, and must not be run on this branch until the images are hosted.

## Checks

**D27 · `npm run check`.** Variable diff clean; size under 95 KB (largest 30 KB); alt on every image; links allowed and
every store page answering 200 (two answer through a redirect: `/account` to the login page, as expected for a
logged-out check; the wholesale button now points at `/pages/wholesale` directly, the old `/pages/wholesale-1`
redirects there); every hosted image 200; every placeholder file present in `assets-v2/`; exactly one
`{% unsubscribe %}` per Klaviyo email and none in Shopify notifications; dark meta, painted body, every table and cell
painted; no italic serif; no emoji; preheader; plain text. Store pages were requested with HEAD / GET on the public
storefront only (read-only, the same as opening the page).

**D28 · Screenshots as JPEG.** 590 full-length screenshots (before and after × 375 / 600 × light / dark, plus the
Gmail simulation at 375) are JPEG at quality 72 to keep the repo near 36 MB for them; v1's PNG shots stayed.

## Hosting and finishing (second pass)

**D29 · cart-3: the bundle condition is back.** At the user's request `{% if person|lookup:'bundle_url' %}` and
`{% endif %}` wrap the bundle rows of `cart-3` again (in `lib/catalog.js`, outside the table rows, so the HTML stays
valid with the block on or off). The bundle now shows only when the profile has a `bundle_url`. The two tags are
listed in `lib/expected.js` as expected changes against v1: the gate and `npm run check` require them to be present
exactly and fail on any other difference. VARIABLES.md shows them in an "expected change" column. In Klaviyo no
extra conditional block is needed: the condition is in the HTML.

**D30 · Klaviyo prices with a thousands comma.** Checked first in Klaviyo's own docs: the filter glossary
(developers.klaviyo.com, glossary of variable filters) documents `floatformat` only for decimal places, documents
`slice` (Python slicing) and `length`, and shows a filter inside an `{% if %}` condition in its if example
(`person|lookup:'Loyalty Points' >= 150`). It does not document a thousands separator: not `intcomma`, not
`floatformat:"0g"` (Django's grouping option, reported to work only in a community thread, and it follows the
server locale), and `{% with %}` is only named in a list. So `lib/price.js` writes each `Rs {{ X|floatformat:0 }}` as
`{% if X|floatformat:0|length > 6 %}…{% elif X|floatformat:0|length > 3 %}{{ …|slice:':-3' }},{{ …|slice:'-3:' }}{% else %}…{% endif %}`,
using only documented filters. Tested in Django 6.1 with every block taken from `dist/`: 8499 → 8,499;
31999.0 → 31,999; "40498.00" → 40,498; 1234567 → 1,234,567; 999 → 999; empty → empty; divide:3 values round as
before. 23 price blocks in 11 Klaviyo emails. The gate collapses each block back to `{{ X|floatformat:0 }}` before
comparing with v1, so the price variables are still checked; `npm run check` fails if a Klaviyo price is left
without the comma. Not tested inside Klaviyo (no login allowed): preview one email in Klaviyo before going live.
Left alone on purpose: profile values printed as they are (`points_value_rs`, `rs_to_next_tier`, `bundle_price`,
`event.value_rs`), because they may already be text such as "2,180" and `floatformat` would print that as nothing;
and the points figure in post-thanks (not a price). Shopify keeps `| money`.

**D31 · Images hosted.** The user uploaded the 110 files to Shopify Files with their original names. `V2_BASE` is
now `https://www.sportsnutritionhub.lk/cdn/shop/files/` (the store domain, as given). `npm run check` requests every
one: 110/110 answer 200 with no redirect and serve the same width × height as the file in `assets-v2/`. A one-off
pixel comparison of all 110 (not in the repo, Python + Pillow) found each hosted image closest to its own local file
(largest mean difference 0.84 / 255, JPEG noise; the closest pair of different files differs by 1.87). Shopify serves
the PNGs as JPEG or WebP depending on the client's Accept header; the PNGs have no transparency, so nothing changes.
The preview pages now load the hosted files too, and `shots.js` lists any image that did not load. The ready-to-paste
copies are in `dist-ready/` (`node ready.js`, which refuses to run while CHECK.md reports a problem or any template
points at a placeholder). The `klaviyo/` push scripts were still not run.

## Live text after a real-device test (third pass)

**D32 · Two zones, from a real Gmail-on-iPhone test.** The user tested a 14-line colour sheet in the Gmail app on an
iPhone. Dark mode inverts the lightness of all live text, and of every background that is not locked with a
background-image gradient. So white text on a locked black cell went near-black and disappeared. The blend-mode fix
(D21) did nothing, and plain white text on plain #0E0E0E flipped to dark on white. #111111 text on a plain #F4F1EC
cell came out as white on #2B2725, which reads well. Orange and images did not change, and light mode changed
nothing. Live text can't be kept readable on black in that app, so every email now has two zones:
- **Hero**: logo, photo and headline, all images, on locked black (#0E0E0E: bgcolor + background-color + gradient).
  It holds no live text.
- **Paper**: every piece of live text, written as a normal light email with bgcolor and background-color only. It
  has no gradient, blend mode or `[data-ogsc]` rule.
  - Zone #FFFFFF, cards #F4F1EC, dividers #E3DCD0.
  - Text: #111111 main, #4A4640 secondary.
  - Key figures (order total, points earned, Elite points, step numbers) in orange #E8551E, bold and large.
  - Links #111111, underlined.
- **Locked inside the paper zone**: product image panels, the packshot panel and the Koko chip stay locked #F4F1EC,
  because they hold images and must stay light. The Elite tier swatch and the orange progress fill are locked too;
  no text sits on any of them.

`paint()` in build.js locks only cells marked `data-lock` and paints the rest plain. `npm run check` parses every
email and fails if any live text has a locked cell as its nearest painted ancestor. The blend-mode CSS, the
`[data-ogsc]` / `[data-ogsb]` rules, the color-scheme metas and the `:root` rule are gone. The preheader is the
sentence alone: the `&#847;&zwnj;&nbsp;` filler showed as trailing spaces in the iPhone notification.

**D33 · Paper-zone type and the 7:1 rule.**
- Sizes: greeting 18px bold; body 15–16px; product line 15px bold (the brand as stored, then the name); price 16px
  bold; total 20px bold orange.
- Spacing: about 16px between the lines of a card and 24px between cards.
- Nothing is under 13px (the legal line went from 12 to 13), and the check fails on anything smaller.
- Contrast is measured in light mode and in the Gmail simulation. Every non-orange piece of text reaches 7:1
  (CONTRAST.md).
- Two departures from the brief, both forced by the 7:1 rule:
  1. **Small text** was asked as #6B665E. That colour measures 5.7:1 on white and 5.0:1 on the card, so small text
     uses #4A4640 (9.7:1 / 8.6:1, and about 7.6:1 in the simulation) and is set apart by size only. A tone between
     the two would fall under 7:1 in the dark simulation.
  2. **Orange** #E8551E can't reach 7:1 on any background: about 3.7:1 on white and 5.7:1 on pure black. It is the
     accent the brief asked for, so it stays on key figures only, always large and bold (20–40px). The audit lists
     each orange piece with its ratio and fails one that is under 18.66px bold. To make every figure 7:1, set those
     figures to #111111 in `lib/modules.js` (`ox`).

**D34 · The join.** The paper zone opens with 24px rounded corners cut into the black, and closes the same way at the
bottom. Each corner is a 24 × 24 image (72px at 3x): black #0E0E0E outside the curve, transparent inside. It sits on
a plain paper cell. In light mode white shows through the curve, and in Gmail's dark mode the darkened paper does.
The black part matches the locked hero exactly and the transparent part matches the paper exactly, so there is no
seam or line in either mode. The corners stay 24px at every width, because the middle of the strip is a plain
paper cell, not an image. The images have `alt=""` and `role="presentation"`, because they are decorative; check.js
accepts an empty alt only on those.

**D35 · Images that moved to the paper zone.** Buttons, photo cards and the tier rows were drawn on black, which
would show as black boxes on the light zone, so they are drawn again under new names:
- Buttons: 43 PNG pills on a transparent background. Primary is orange with a white label. Secondary is #F4F1EC
  with a 2px #111111 edge and a #111111 label, which shows on white and on the darkened paper; a white pill would
  vanish on white.
- Photo cards: 4 JPEGs with square corners. The email rounds them with CSS (Outlook desktop shows them square).
- Tier rows: 3 JPEGs, one per tier (rounded by CSS, 12px apart).
- Corners: 4 PNGs.

That is 54 new files to host, listed in HOSTING.md (written by `npm run check`) and in `dist-ready/HOSTING.md`. The
48 earlier buttons, photos and tier files that are no longer used stay in `assets-v2/` (add-only).
`assets-v2/hosted.json` lists the 110 files confirmed hosted. The check fails if one of those stops answering 200, and
lists files not in it as "to host" instead of failing. Previews load the local copy of any file not in that list.

**D36 · The Gmail iOS dark simulation.** `shots.js` mode `gsim` applies the measured rule in Chromium:
- Text: lightness inverted on every element, including text on locked cells.
- Backgrounds: changed only where there is no background-image. Light ones go to L = 0.13 + (1 − L) × 0.5 with
  saturation × 0.28, which turns #F4F1EC into the measured #2B2725 and white into #212121. Dark ones invert (as
  measured for plain #0E0E0E).
- Unchanged: images, orange #E8551E, and locked cells.

Only #F4F1EC was measured directly, so the shade for white is an estimate. The contrast audit is in CONTRAST.md and
`preview/contrast.json`:
- What it measures: every element with its own visible text, in light and in the simulation at 375px, against the
  nearest painted background.
- Renders: all 59 emails at 375 and 600 in light and in the simulation, plus Chromium forced-dark at 375.
- Not done: no real phone was used here; the user's own iPhone test is the reference.
