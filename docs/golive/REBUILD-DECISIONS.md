# Storefront rebuild — decisions log

Each decision made without asking, with the reason. Newest at the bottom.

## D1 — Preview theme cannot be created from this session (12 Dec)
The brief asks for the branch to be connected to Shopify as a new unpublished theme through the Admin API. Three different attempts, all refused:
1. `themeDuplicate` of the live theme (id 189832462590) with the SNH Ops app token → `ACCESS_DENIED`: needs `write_themes` plus Shopify's theme exemption. The app's scopes are customers, orders, discounts, products, inventory, shipping, markets, publications, locations, fulfilment orders, pages and files. No theme scope.
2. `themeCreate` (role UNPUBLISHED) with the same token → same `ACCESS_DENIED`.
3. The Shopify connector in this session: it is signed in to a different store (not Sports Nutrition Hub). Switching it would sign that store out and needs a person to approve a new sign-in, so it was left alone.
Connecting a GitHub branch as a theme is an admin-only action (no API). So item 0.2 is BLOCKED until someone connects the branch in Shopify admin (one minute; see "For Pabasara" in the checklist).

Decision: keep going on the branch. Test with a local harness instead: Playwright loads the real live pages, swaps in the branch's CSS and JS files, and replaces the changed parts of the page with HTML rendered locally from the branch's Liquid using real product data read from the storefront. Every test result says which method was used. The live theme is not touched. The final merge to `feat/theme-v2` (item 6.3) stays gated on a real Shopify preview of the branch, as the brief requires.

## D2 — Skills (12 Dec)
The Shopify `editing-themes` skill was loaded and followed. One part of it does not apply: it says to pitch three directions and wait for a pick, and to avoid Inter. The brief already fixes the direction (Safecourt structure, SNH CORE feel) and the font (SNH CORE's font, or Inter), and says not to stop and ask, so the brief wins. No skill called `frontend-design` exists in this session; its place is taken by the editing-themes design, motion, typography and accessibility references.
