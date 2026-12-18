# Images used in the emails

## Already hosted

Absolute https URLs on Shopify's CDN. `files/…` are Shopify Files (Content → Files); `t/36/assets/…` are assets of theme 189832462590 (snh-theme/feat/theme-v2): they keep working once that theme is published, but if you delete or replace the theme, upload `snh-koko.png` to Files and update `emails/lib/assets.js`, then rebuild. WebP store photos are requested as progressive JPEG (`format=pjpg`) so Outlook shows them. Product images in order / cart emails come from the platform (Shopify line items, Klaviyo event data). All URLs are checked by `npm run check` (CHECK.md). The photo keys are also the sources of the v2 hero images below.

| key | url | used directly in |
|---|---|---|
| logo | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/sn_o.png?width=360 | 59 emails |
| koko | https://cdn.shopify.com/s/files/1/0258/9625/5550/t/36/assets/snh-koko.png | 26 emails |
| sisLogo | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/Untitled_design.zip_-_5_62bbd74a-3d19-426e-b1a6-f626a977e647.png?width=240 | 1 emails |
| photoCricket | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/cricket.jpg?width=1200 | 0 emails |
| photoRunning | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/running.jpg?width=1200 | 0 emails |
| photoDehiwala | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/snh_dehiwala.webp?width=1200&format=pjpg | 0 emails |
| photoNugegoda | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/snhnuge.webp?width=1200&format=pjpg | 0 emails |
| photoWattala | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/snhwttla.webp?width=1200&format=pjpg | 0 emails |
| photoInstore | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/instore.webp?width=1200&format=pjpg | 0 emails |
| photoInside | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/khizerinsid.webp?width=1200&format=pjpg | 0 emails |
| pWhey | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/CriticalWheyProtein2kgbyAppliedNutritionfromSportsNutritionHub_6.png?width=400 | 13 emails |
| pCreatine | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/2_3ef6e203-bf8f-4730-9d50-0531c9412579.png?width=400 | 13 emails |
| pGel | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/GoIsotonicEnergyGelsbyScienceInSportfromSportsNutritionHub_7.png?width=400 | 12 emails |
| pShaker | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/ShakerBottle750ml-OrangebySNHfromSportsNutritionHub.png?width=400 | 2 emails |

## v2 images to host (110 files in `emails/assets-v2/`)

Made for the black design at 3x by `npm run art` (Playwright) from the real SNH photos above; nothing is uploaded. The templates point at the placeholder `https://snh-v2-assets.invalid/<file name>`. To go live: upload every file to Shopify Files (Content → Files) with exactly this name, check that Shopify kept the name (it adds a suffix when a name exists), then set `V2_BASE` in `lib/assets.js` to `https://cdn.shopify.com/s/files/1/0258/9625/5550/files/` and run the build, or replace `https://snh-v2-assets.invalid/` with that folder URL in every `dist/` file in one pass. Until then the templates must not be pasted into Shopify or Klaviyo.

| file | what | size | used in |
|---|---|---|---|
| snh-v2-btn-activate-my-account-b84f8c.png | primary button: Activate my account | 32 KB | customer-account-invite |
| snh-v2-btn-back-to-my-basket-26b74b.png | primary button: Back to my basket | 31 KB | cart-1 |
| snh-v2-btn-choose-a-new-password-5507c1.png | primary button: Choose a new password | 38 KB | customer-password-reset |
| snh-v2-btn-complete-my-order-4a6661.png | primary button: Complete my order | 31 KB | cart-2, checkout-2 |
| snh-v2-btn-create-my-free-account-1dfbf1.png | primary button: Create my free account | 33 KB | quiz-save-plan |
| snh-v2-btn-find-my-stack-7f4d29.png | primary button: Find my stack | 25 KB | welcome-3, winback-2 |
| snh-v2-btn-finish-my-order-c6a905.png | primary button: Finish my order | 25 KB | cart-3 |
| snh-v2-btn-get-directions-6c3a11.png | primary button: Get directions | 27 KB | campaign-store |
| snh-v2-btn-get-it-now-744d19.png | primary button: Get it now | 23 KB | back-in-stock |
| snh-v2-btn-go-to-my-account-7ab9b1.png | primary button: Go to my account | 28 KB | customer-account-welcome |
| snh-v2-btn-keep-me-subscribed-7fc93e.png | primary button: Keep me subscribed | 32 KB | sunset |
| snh-v2-btn-open-my-full-plan-48396c.png | primary button: Open my full plan | 27 KB | quiz-plan |
| snh-v2-btn-open-my-plan-e6b6a8.png | primary button: Open my plan | 25 KB | quiz-checkin |
| snh-v2-btn-pay-now-226a27.png | primary button: Pay now | 22 KB | draft-order-invoice |
| snh-v2-btn-redeem-my-points-22bf4a.png | primary button: Redeem my points | 30 KB | elite-reward-ready |
| snh-v2-btn-reorder-now-a5a309.png | primary button: Reorder now | 23 KB | replenishment |
| snh-v2-btn-return-to-checkout-5d63e1.png | primary button: Return to checkout | 29 KB | checkout-1 |
| snh-v2-btn-see-my-benefits-8bc36e.png | primary button: See my benefits | 27 KB | elite-upgrade-silver, elite-upgrade-gold |
| snh-v2-btn-see-my-points-37180f.png | primary button: See my points | 28 KB | welcome-2, post-thanks |
| snh-v2-btn-see-what-is-new-1250a7.png | primary button: See what is new | 29 KB | winback-1 |
| snh-v2-btn-shop-now-a63313.png | primary button: Shop now | 22 KB | elite-close-tier |
| snh-v2-btn-shop-sis-649852.png | primary button: Shop SiS | 22 KB | campaign-brand |
| snh-v2-btn-shop-the-launch-846afd.png | primary button: Shop the launch | 27 KB | campaign-launch |
| snh-v2-btn-shop-the-new-price-847f13.png | primary button: Shop the new price | 30 KB | price-drop |
| snh-v2-btn-shop-the-range-cce7b4.png | primary button: Shop the range | 28 KB | browse-2 |
| snh-v2-btn-shop-with-my-code-adab71.png | primary button: Shop with my code | 31 KB | popup-code |
| snh-v2-btn-shop-with-my-reward-776e24.png | primary button: Shop with my reward | 32 KB | elite-redeemed |
| snh-v2-btn-start-shopping-1f7919.png | primary button: Start shopping | 28 KB | welcome-1 |
| snh-v2-btn-track-my-parcel-5c0f8b.png | primary button: Track my parcel | 26 KB | shipping-confirmation, out-for-delivery |
| snh-v2-btn-treat-myself-331d26.png | primary button: Treat myself | 24 KB | elite-birthday |
| snh-v2-btn-use-my-code-db4d80.png | primary button: Use my code | 26 KB | popup-expiring |
| snh-v2-btn-use-my-points-cf3aae.png | primary button: Use my points | 25 KB | elite-expiring |
| snh-v2-btn-view-gift-card-dc34b3.png | primary button: View gift card | 28 KB | gift-card |
| snh-v2-btn-view-my-order-86ba9c.png | primary button: View my order | 27 KB | order-confirmation, order-edited, payment-reminder |
| snh-v2-btn-view-my-rewards-3dfb2b.png | primary button: View my rewards | 31 KB | elite-statement |
| snh-v2-btn-view-product-498350.png | primary button: View product | 26 KB | browse-1 |
| snh-v2-btn-write-a-review-e82d7a.png | primary button: Write a review | 26 KB | review-request |
| snh-v2-btn2-browse-the-range-abca3f.png | secondary button: Browse the range | 30 KB | wholesale-autoreply |
| snh-v2-btn2-go-to-my-account-402382.png | secondary button: Go to my account | 28 KB | referral-notify |
| snh-v2-btn2-read-our-guides-bd35f2.png | secondary button: Read our guides | 28 KB | howto-protein, howto-creatine, howto-preworkout, howto-hydration |
| snh-v2-btn2-see-the-bundle-dcb8e4.png | secondary button: See the bundle | 24 KB | cart-3, cross-sell, campaign-sale |
| snh-v2-btn2-shop-again-d39811.png | secondary button: Shop again | 24 KB | order-cancelled |
| snh-v2-btn2-write-a-review-0de6d1.png | secondary button: Write a review | 25 KB | delivered |
| snh-v2-elite-tiers-2.jpg | SNH Elite tier rows | 79 KB | customer-account-welcome, elite-close-tier |
| snh-v2-h-a-gift-to-fuel-you-c93521.png | headline: A gift to fuel you | 24 KB | gift-card |
| snh-v2-h-arriving-today-d739e4.png | headline: Arriving today | 26 KB | out-for-delivery |
| snh-v2-h-better-together-e11521.png | headline: Better together | 27 KB | browse-2 |
| snh-v2-h-bundle-week-9ba873.png | headline: Bundle week | 23 KB | campaign-sale |
| snh-v2-h-creatine-the-simple-way-92d385.png | headline: Creatine, the simple way | 46 KB | howto-creatine |
| snh-v2-h-don-t-lose-your-plan-b9221a.png | headline: Don't lose your plan | 30 KB | quiz-save-plan |
| snh-v2-h-fuel-and-hydrate-like-a-pro-5310d1.png | headline: Fuel and hydrate like a pro | 43 KB | howto-hydration |
| snh-v2-h-get-the-most-from-your-protein-38f467.png | headline: Get the most from your protein | 49 KB | howto-protein |
| snh-v2-h-here-is-your-reward-a2bfe6.png | headline: Here is your reward | 32 KB | elite-redeemed |
| snh-v2-h-how-did-it-go-6141c3.png | headline: How did it go? | 24 KB | review-request |
| snh-v2-h-it-just-got-cheaper-907e64.png | headline: It just got cheaper | 31 KB | price-drop |
| snh-v2-h-it-s-back-e0810c.png | headline: It's back | 18 KB | back-in-stock |
| snh-v2-h-it-s-on-its-way-70714d.png | headline: It's on its way | 26 KB | shipping-confirmation |
| snh-v2-h-last-call-on-your-basket-37662d.png | headline: Last call on your basket | 41 KB | cart-3 |
| snh-v2-h-let-us-talk-about-your-store-51ea30.png | headline: Let us talk about your store | 43 KB | franchise-autoreply |
| snh-v2-h-on-its-way-today-06d48f.png | headline: On its way today | 33 KB | local-delivery |
| snh-v2-h-one-step-left-5b0d13.png | headline: One step left | 24 KB | checkout-1 |
| snh-v2-h-one-step-to-ship-it-472e6c.png | headline: One step to ship it | 30 KB | payment-reminder |
| snh-v2-h-pay-in-3-with-koko-49a92e.png | headline: Pay in 3 with Koko | 30 KB | cart-2 |
| snh-v2-h-points-on-every-order-a860d7.png | headline: Points on every order | 38 KB | welcome-2 |
| snh-v2-h-questions-ask-us-0e9535.png | headline: Questions? Ask us | 33 KB | checkout-2 |
| snh-v2-h-ready-to-collect-d22d0d.png | headline: Ready to collect | 28 KB | ready-for-pickup |
| snh-v2-h-ready-to-go-again-3ae945.png | headline: Ready to go again? | 37 KB | winback-2 |
| snh-v2-h-reset-your-password-e92ca9.png | headline: Reset your password | 38 KB | customer-password-reset |
| snh-v2-h-running-low-d81ba7.png | headline: Running low? | 23 KB | replenishment |
| snh-v2-h-save-with-a-bundle-2cd7d6.png | headline: Save with a bundle | 32 KB | cross-sell |
| snh-v2-h-science-in-sport-b39f7b.png | headline: Science in Sport | 30 KB | campaign-brand |
| snh-v2-h-see-you-saturday-29f456.png | headline: See you Saturday | 35 KB | campaign-store |
| snh-v2-h-still-interested-09d9ae.png | headline: Still interested? | 26 KB | browse-1 |
| snh-v2-h-still-thinking-it-over-25c51e.png | headline: Still thinking it over? | 30 KB | cart-1 |
| snh-v2-h-still-want-our-emails-59659f.png | headline: Still want our emails? | 33 KB | sunset |
| snh-v2-h-thank-you-order-confirmed-54cde8.png | headline: Thank you, order confirmed | 44 KB | order-confirmation |
| snh-v2-h-thanks-for-your-enquiry-ed8de8.png | headline: Thanks for your enquiry | 40 KB | wholesale-autoreply |
| snh-v2-h-the-all-new-ryse-range-5e7d14.png | headline: The all-new RYSE range | 38 KB | campaign-launch |
| snh-v2-h-three-days-in-8c684e.png | headline: Three days in | 23 KB | quiz-checkin |
| snh-v2-h-train-smarter-c044cb.png | headline: Train smarter | 21 KB | campaign-newsletter |
| snh-v2-h-use-your-pre-workout-right-df8f69.png | headline: Use your pre-workout right | 45 KB | howto-preworkout |
| snh-v2-h-we-miss-you-7343cb.png | headline: We miss you | 26 KB | winback-1 |
| snh-v2-h-welcome-to-gold-f47559.png | headline: Welcome to Gold | 31 KB | elite-upgrade-gold |
| snh-v2-h-welcome-to-silver-1bd7a0.png | headline: Welcome to Silver | 33 KB | elite-upgrade-silver |
| snh-v2-h-welcome-to-snh-943836.png | headline: Welcome to SNH | 29 KB | welcome-1 |
| snh-v2-h-welcome-to-snh-elite-d14180.png | headline: Welcome to SNH Elite | 38 KB | customer-account-welcome |
| snh-v2-h-what-athletes-reorder-22e2ac.png | headline: What athletes reorder | 37 KB | welcome-3 |
| snh-v2-h-you-just-earned-points-9e3a5f.png | headline: You just earned points | 42 KB | post-thanks |
| snh-v2-h-you-re-on-the-list-729215.png | headline: You're on the list | 25 KB | referral-notify |
| snh-v2-h-your-account-is-ready-f35599.png | headline: Your account is ready | 42 KB | customer-account-invite |
| snh-v2-h-your-code-ends-in-48-hours-f90f85.png | headline: Your code ends in 48 hours | 46 KB | popup-expiring |
| snh-v2-h-your-order-is-cancelled-6443e8.png | headline: Your order is cancelled | 43 KB | order-cancelled |
| snh-v2-h-your-order-is-here-751ca6.png | headline: Your order is here | 29 KB | delivered |
| snh-v2-h-your-order-is-ready-to-pay-dd0632.png | headline: Your order is ready to pay | 45 KB | draft-order-invoice |
| snh-v2-h-your-order-was-updated-9cfbf2.png | headline: Your order was updated | 45 KB | order-edited |
| snh-v2-h-your-points-expire-soon-a3d143.png | headline: Your points expire soon | 44 KB | elite-expiring |
| snh-v2-h-your-points-this-month-2c350e.png | headline: Your points this month | 37 KB | elite-statement |
| snh-v2-h-your-refund-is-on-its-way-68d181.png | headline: Your refund is on its way | 43 KB | refund |
| snh-v2-h-your-reward-is-ready-7cec90.png | headline: Your reward is ready | 35 KB | elite-reward-ready |
| snh-v2-hero-cricket-close.jpg | hero photo (cricket-close), from cricket.jpg | 88 KB | customer-account-invite, order-edited, draft-order-invoice, quiz-save-plan, popup-expiring, cart-3, browse-2, howto-preworkout, cross-sell, elite-redeemed, sunset, campaign-newsletter |
| snh-v2-hero-cricket.jpg | hero photo (cricket), from cricket.jpg | 90 KB | customer-account-welcome, order-confirmation, delivered, gift-card, welcome-1, popup-code, checkout-1, price-drop, post-thanks, howto-protein, elite-statement, elite-upgrade-gold, elite-reward-ready, elite-birthday, referral-notify, campaign-sale |
| snh-v2-hero-running-close.jpg | hero photo (running-close), from running.jpg | 95 KB | customer-password-reset, order-cancelled, refund, payment-reminder, welcome-2, quiz-checkin, cart-2, back-in-stock, howto-creatine, replenishment, elite-expiring, winback-2 |
| snh-v2-hero-running.jpg | hero photo (running), from running.jpg | 106 KB | shipping-confirmation, out-for-delivery, local-delivery, welcome-3, quiz-plan, cart-1, browse-1, howto-hydration, review-request, elite-upgrade-silver, elite-close-tier, winback-1, campaign-brand |
| snh-v2-hero-store-inside.jpg | hero photo (store-inside), from khizerinsid.webp | 141 KB | checkout-2, wholesale-autoreply |
| snh-v2-hero-store-instore.jpg | hero photo (store-instore), from instore.webp | 195 KB | campaign-launch |
| snh-v2-hero-store-nugegoda.jpg | hero photo (store-nugegoda), from snhnuge.webp | 145 KB | ready-for-pickup, franchise-autoreply, campaign-store |
| snh-v2-photo-cricket-b2c0f5.jpg | photo card, from cricket.jpg | 77 KB | campaign-newsletter |
| snh-v2-photo-inside-87eb6c.jpg | photo card, from khizerinsid.webp | 163 KB | cross-sell |
| snh-v2-photo-instore-44986e.jpg | photo card, from instore.webp | 201 KB | campaign-newsletter |
| snh-v2-photo-running-0a8cfc.jpg | photo card, from running.jpg | 95 KB | campaign-newsletter |
