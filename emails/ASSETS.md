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

## v2 images (116 files in `emails/assets-v2/`, hosted)

Made for the black design at 3x by `npm run art` (Playwright) from the real SNH photos above, and hosted in Shopify Files with the same names. The templates load them from `https://www.sportsnutritionhub.lk/cdn/shop/files/<file name>`; `npm run check` requests every one (CHECK.md).

| file | what | size | used in |
|---|---|---|---|
| snh-v2-b1-activate-my-account-285da4.png | primary button: Activate my account | 35 KB | customer-account-invite |
| snh-v2-b1-back-to-my-basket-c35b18.png | primary button: Back to my basket | 35 KB | cart-1 |
| snh-v2-b1-choose-a-new-password-341969.png | primary button: Choose a new password | 42 KB | customer-password-reset |
| snh-v2-b1-complete-my-order-7b6c76.png | primary button: Complete my order | 34 KB | cart-2, checkout-2 |
| snh-v2-b1-create-my-free-account-c54c47.png | primary button: Create my free account | 37 KB | quiz-save-plan |
| snh-v2-b1-find-my-stack-6a79f6.png | primary button: Find my stack | 29 KB | welcome-3, winback-2 |
| snh-v2-b1-finish-my-order-0a41ec.png | primary button: Finish my order | 29 KB | cart-3 |
| snh-v2-b1-get-directions-bd1e8a.png | primary button: Get directions | 31 KB | campaign-store |
| snh-v2-b1-get-it-now-7280ac.png | primary button: Get it now | 26 KB | back-in-stock |
| snh-v2-b1-go-to-my-account-b9dce0.png | primary button: Go to my account | 32 KB | customer-account-welcome |
| snh-v2-b1-keep-me-subscribed-cc420c.png | primary button: Keep me subscribed | 36 KB | sunset |
| snh-v2-b1-open-my-full-plan-b649c4.png | primary button: Open my full plan | 30 KB | quiz-plan |
| snh-v2-b1-open-my-plan-e70d00.png | primary button: Open my plan | 28 KB | quiz-checkin |
| snh-v2-b1-pay-now-a79d35.png | primary button: Pay now | 25 KB | draft-order-invoice |
| snh-v2-b1-redeem-my-points-01ad41.png | primary button: Redeem my points | 34 KB | elite-reward-ready |
| snh-v2-b1-reorder-now-e1ebcb.png | primary button: Reorder now | 26 KB | replenishment |
| snh-v2-b1-return-to-checkout-08ef61.png | primary button: Return to checkout | 32 KB | checkout-1 |
| snh-v2-b1-see-my-benefits-80b843.png | primary button: See my benefits | 31 KB | elite-upgrade-silver, elite-upgrade-gold |
| snh-v2-b1-see-my-points-edad3a.png | primary button: See my points | 31 KB | welcome-2, post-thanks |
| snh-v2-b1-see-what-is-new-8197bc.png | primary button: See what is new | 33 KB | winback-1 |
| snh-v2-b1-shop-now-a90243.png | primary button: Shop now | 25 KB | elite-close-tier |
| snh-v2-b1-shop-sis-12674b.png | primary button: Shop SiS | 25 KB | campaign-brand |
| snh-v2-b1-shop-the-launch-42aafe.png | primary button: Shop the launch | 30 KB | campaign-launch |
| snh-v2-b1-shop-the-new-price-8c01fd.png | primary button: Shop the new price | 33 KB | price-drop |
| snh-v2-b1-shop-the-range-19afed.png | primary button: Shop the range | 31 KB | browse-2 |
| snh-v2-b1-shop-with-my-code-432cbf.png | primary button: Shop with my code | 35 KB | popup-code |
| snh-v2-b1-shop-with-my-reward-689500.png | primary button: Shop with my reward | 36 KB | elite-redeemed |
| snh-v2-b1-start-shopping-acf95b.png | primary button: Start shopping | 31 KB | welcome-1 |
| snh-v2-b1-track-my-parcel-01023c.png | primary button: Track my parcel | 29 KB | shipping-confirmation, out-for-delivery |
| snh-v2-b1-treat-myself-d2fe3f.png | primary button: Treat myself | 28 KB | elite-birthday |
| snh-v2-b1-use-my-code-4b88dd.png | primary button: Use my code | 30 KB | popup-expiring |
| snh-v2-b1-use-my-points-e720af.png | primary button: Use my points | 29 KB | elite-expiring |
| snh-v2-b1-view-gift-card-633449.png | primary button: View gift card | 31 KB | gift-card |
| snh-v2-b1-view-my-order-4cf4ae.png | primary button: View my order | 30 KB | order-confirmation, order-edited, payment-reminder |
| snh-v2-b1-view-my-rewards-f27e29.png | primary button: View my rewards | 34 KB | elite-statement |
| snh-v2-b1-view-product-faeb44.png | primary button: View product | 30 KB | browse-1 |
| snh-v2-b1-write-a-review-10f62c.png | primary button: Write a review | 30 KB | review-request |
| snh-v2-b2-browse-the-range-0aa30f.png | secondary button: Browse the range | 40 KB | wholesale-autoreply |
| snh-v2-b2-go-to-my-account-a6ad94.png | secondary button: Go to my account | 38 KB | referral-notify |
| snh-v2-b2-read-our-guides-0763cb.png | secondary button: Read our guides | 39 KB | howto-protein, howto-creatine, howto-preworkout, howto-hydration |
| snh-v2-b2-see-the-bundle-a4a1fc.png | secondary button: See the bundle | 34 KB | cart-3, cross-sell, campaign-sale |
| snh-v2-b2-shop-again-37f240.png | secondary button: Shop again | 34 KB | order-cancelled |
| snh-v2-b2-write-a-review-411fe0.png | secondary button: Write a review | 36 KB | delivered |
| snh-v2-corner-bl.png | SNH Elite tier rows | 1 KB | customer-account-invite, customer-account-welcome, customer-password-reset, order-confirmation, order-edited, order-cancelled, refund, shipping-confirmation, out-for-delivery, delivered, local-delivery, ready-for-pickup, payment-reminder, draft-order-invoice, gift-card, welcome-1, welcome-2, welcome-3, quiz-plan, quiz-checkin, quiz-save-plan, popup-code, popup-expiring, cart-1, cart-2, cart-3, checkout-1, checkout-2, browse-1, browse-2, back-in-stock, price-drop, post-thanks, howto-protein, howto-creatine, howto-preworkout, howto-hydration, review-request, replenishment, cross-sell, elite-statement, elite-upgrade-silver, elite-upgrade-gold, elite-close-tier, elite-reward-ready, elite-redeemed, elite-expiring, elite-birthday, winback-1, winback-2, sunset, wholesale-autoreply, franchise-autoreply, referral-notify, campaign-launch, campaign-brand, campaign-sale, campaign-newsletter, campaign-store |
| snh-v2-corner-br.png | SNH Elite tier rows | 1 KB | customer-account-invite, customer-account-welcome, customer-password-reset, order-confirmation, order-edited, order-cancelled, refund, shipping-confirmation, out-for-delivery, delivered, local-delivery, ready-for-pickup, payment-reminder, draft-order-invoice, gift-card, welcome-1, welcome-2, welcome-3, quiz-plan, quiz-checkin, quiz-save-plan, popup-code, popup-expiring, cart-1, cart-2, cart-3, checkout-1, checkout-2, browse-1, browse-2, back-in-stock, price-drop, post-thanks, howto-protein, howto-creatine, howto-preworkout, howto-hydration, review-request, replenishment, cross-sell, elite-statement, elite-upgrade-silver, elite-upgrade-gold, elite-close-tier, elite-reward-ready, elite-redeemed, elite-expiring, elite-birthday, winback-1, winback-2, sunset, wholesale-autoreply, franchise-autoreply, referral-notify, campaign-launch, campaign-brand, campaign-sale, campaign-newsletter, campaign-store |
| snh-v2-corner-tl.png | SNH Elite tier rows | 1 KB | customer-account-invite, customer-account-welcome, customer-password-reset, order-confirmation, order-edited, order-cancelled, refund, shipping-confirmation, out-for-delivery, delivered, local-delivery, ready-for-pickup, payment-reminder, draft-order-invoice, gift-card, welcome-1, welcome-2, welcome-3, quiz-plan, quiz-checkin, quiz-save-plan, popup-code, popup-expiring, cart-1, cart-2, cart-3, checkout-1, checkout-2, browse-1, browse-2, back-in-stock, price-drop, post-thanks, howto-protein, howto-creatine, howto-preworkout, howto-hydration, review-request, replenishment, cross-sell, elite-statement, elite-upgrade-silver, elite-upgrade-gold, elite-close-tier, elite-reward-ready, elite-redeemed, elite-expiring, elite-birthday, winback-1, winback-2, sunset, wholesale-autoreply, franchise-autoreply, referral-notify, campaign-launch, campaign-brand, campaign-sale, campaign-newsletter, campaign-store |
| snh-v2-corner-tr.png | SNH Elite tier rows | 1 KB | customer-account-invite, customer-account-welcome, customer-password-reset, order-confirmation, order-edited, order-cancelled, refund, shipping-confirmation, out-for-delivery, delivered, local-delivery, ready-for-pickup, payment-reminder, draft-order-invoice, gift-card, welcome-1, welcome-2, welcome-3, quiz-plan, quiz-checkin, quiz-save-plan, popup-code, popup-expiring, cart-1, cart-2, cart-3, checkout-1, checkout-2, browse-1, browse-2, back-in-stock, price-drop, post-thanks, howto-protein, howto-creatine, howto-preworkout, howto-hydration, review-request, replenishment, cross-sell, elite-statement, elite-upgrade-silver, elite-upgrade-gold, elite-close-tier, elite-reward-ready, elite-redeemed, elite-expiring, elite-birthday, winback-1, winback-2, sunset, wholesale-autoreply, franchise-autoreply, referral-notify, campaign-launch, campaign-brand, campaign-sale, campaign-newsletter, campaign-store |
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
| snh-v2-pic-cricket-b2c0f5.jpg | photo card, from cricket.jpg | 77 KB | campaign-newsletter |
| snh-v2-pic-inside-87eb6c.jpg | photo card, from khizerinsid.webp | 163 KB | cross-sell |
| snh-v2-pic-instore-44986e.jpg | photo card, from instore.webp | 201 KB | campaign-newsletter |
| snh-v2-pic-running-0a8cfc.jpg | photo card, from running.jpg | 94 KB | campaign-newsletter |
| snh-v2-tier-bronze.jpg | SNH Elite tier rows | 21 KB | customer-account-welcome, elite-close-tier |
| snh-v2-tier-gold.jpg | SNH Elite tier rows | 26 KB | customer-account-welcome, elite-close-tier |
| snh-v2-tier-silver.jpg | SNH Elite tier rows | 23 KB | customer-account-welcome, elite-close-tier |
