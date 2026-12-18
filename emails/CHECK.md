# Email checks (v2)

Run: 2026-12-18 19:59 UTC

59 emails · 7 hosted image URLs · 62/116 v2 images hosted and answering 200 at the right size, **54 new images still to host** (listed below and in HOSTING.md) · 16 store links · no problems

What each email is checked for: variable diff against v1 clean (apart from the expected changes in `lib/expected.js`), size under 95 KB, alt text on every image, links allowed, exactly one `{% unsubscribe %}` in each Klaviyo email and none in Shopify notifications, no tags of the other platform, no color-scheme meta, no blend mode or `[data-ogsc]` overrides, body locked black, every table / cell with bgcolor + background-color, no live text in a gradient-locked cell, text colours only from the palette, nothing under 13px, no italic serif, no emoji, a preheader without filler, a plain-text version. Text contrast (7:1) is measured in the renders: see CONTRAST.md.

## Emails

| platform | id | size | tables + cells locked / plain | unsubscribe tags | result |
|---|---|---|---|---|---|
| shopify | customer-account-invite | 14.6 KB | 13 / 30 | 0 | OK |
| shopify | customer-account-welcome | 25.7 KB | 19 / 60 | 0 | OK |
| shopify | customer-password-reset | 11.2 KB | 13 / 20 | 0 | OK |
| shopify | order-confirmation | 27.3 KB | 15 / 84 | 0 | OK |
| shopify | order-edited | 19.5 KB | 15 / 61 | 0 | OK |
| shopify | order-cancelled | 15.2 KB | 15 / 34 | 0 | OK |
| shopify | refund | 14.1 KB | 15 / 34 | 0 | OK |
| shopify | shipping-confirmation | 19.4 KB | 15 / 48 | 0 | OK |
| shopify | out-for-delivery | 12.0 KB | 13 / 21 | 0 | OK |
| shopify | delivered | 15.2 KB | 13 / 31 | 0 | OK |
| shopify | local-delivery | 11.6 KB | 13 / 21 | 0 | OK |
| shopify | ready-for-pickup | 17.5 KB | 15 / 42 | 0 | OK |
| shopify | payment-reminder | 11.9 KB | 13 / 23 | 0 | OK |
| shopify | draft-order-invoice | 19.5 KB | 15 / 61 | 0 | OK |
| shopify | gift-card | 14.9 KB | 13 / 31 | 0 | OK |
| klaviyo | welcome-1 | 24.8 KB | 19 / 59 | 1 | OK |
| klaviyo | welcome-2 | 21.6 KB | 15 / 56 | 1 | OK |
| klaviyo | welcome-3 | 26.9 KB | 21 / 65 | 1 | OK |
| klaviyo | quiz-plan | 25.3 KB | 17 / 63 | 1 | OK |
| klaviyo | quiz-checkin | 20.4 KB | 17 / 52 | 1 | OK |
| klaviyo | quiz-save-plan | 11.4 KB | 13 / 20 | 1 | OK |
| klaviyo | popup-code | 24.6 KB | 17 / 62 | 1 | OK |
| klaviyo | popup-expiring | 20.3 KB | 19 / 47 | 1 | OK |
| klaviyo | cart-1 | 19.1 KB | 15 / 44 | 1 | OK |
| klaviyo | cart-2 | 15.7 KB | 15 / 34 | 1 | OK |
| klaviyo | cart-3 | 17.1 KB | 15 / 37 | 1 | OK |
| klaviyo | checkout-1 | 17.4 KB | 15 / 40 | 1 | OK |
| klaviyo | checkout-2 | 16.0 KB | 15 / 34 | 1 | OK |
| klaviyo | browse-1 | 15.3 KB | 15 / 34 | 1 | OK |
| klaviyo | browse-2 | 24.0 KB | 21 / 60 | 1 | OK |
| klaviyo | back-in-stock | 14.9 KB | 15 / 33 | 1 | OK |
| klaviyo | price-drop | 15.0 KB | 15 / 32 | 1 | OK |
| klaviyo | post-thanks | 17.6 KB | 17 / 42 | 1 | OK |
| klaviyo | howto-protein | 16.2 KB | 15 / 39 | 1 | OK |
| klaviyo | howto-creatine | 16.1 KB | 15 / 39 | 1 | OK |
| klaviyo | howto-preworkout | 16.1 KB | 15 / 39 | 1 | OK |
| klaviyo | howto-hydration | 16.2 KB | 15 / 39 | 1 | OK |
| klaviyo | review-request | 14.3 KB | 15 / 33 | 1 | OK |
| klaviyo | replenishment | 13.8 KB | 15 / 33 | 1 | OK |
| klaviyo | cross-sell | 12.2 KB | 13 / 22 | 1 | OK |
| klaviyo | elite-statement | 14.4 KB | 15 / 28 | 1 | OK |
| klaviyo | elite-upgrade-silver | 13.9 KB | 15 / 28 | 1 | OK |
| klaviyo | elite-upgrade-gold | 13.9 KB | 15 / 28 | 1 | OK |
| klaviyo | elite-close-tier | 15.0 KB | 13 / 29 | 1 | OK |
| klaviyo | elite-reward-ready | 14.2 KB | 15 / 28 | 1 | OK |
| klaviyo | elite-redeemed | 11.7 KB | 13 / 22 | 1 | OK |
| klaviyo | elite-expiring | 14.1 KB | 15 / 28 | 1 | OK |
| klaviyo | elite-birthday | 11.4 KB | 11 / 23 | 1 | OK |
| klaviyo | winback-1 | 20.3 KB | 19 / 47 | 1 | OK |
| klaviyo | winback-2 | 20.6 KB | 19 / 48 | 1 | OK |
| klaviyo | sunset | 11.2 KB | 13 / 20 | 1 | OK |
| klaviyo | wholesale-autoreply | 15.3 KB | 13 / 38 | 1 | OK |
| klaviyo | franchise-autoreply | 13.7 KB | 13 / 28 | 1 | OK |
| klaviyo | referral-notify | 10.8 KB | 13 / 19 | 1 | OK |
| klaviyo | campaign-launch | 20.5 KB | 19 / 48 | 1 | OK |
| klaviyo | campaign-brand | 15.0 KB | 17 / 33 | 1 | OK |
| klaviyo | campaign-sale | 18.3 KB | 17 / 43 | 1 | OK |
| klaviyo | campaign-newsletter | 14.5 KB | 13 / 23 | 1 | OK |
| klaviyo | campaign-store | 13.6 KB | 13 / 27 | 1 | OK |

## Hosted image URLs (HEAD / GET)

| status | used | url |
|---|---|---|
| OK 200 | 59 | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/sn_o.png?width=360 |
| OK 200 | 13 | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/CriticalWheyProtein2kgbyAppliedNutritionfromSportsNutritionHub_6.png?width=400 |
| OK 200 | 50 | https://cdn.shopify.com/s/files/1/0258/9625/5550/t/36/assets/snh-koko.png |
| OK 200 | 13 | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/2_3ef6e203-bf8f-4730-9d50-0531c9412579.png?width=400 |
| OK 200 | 12 | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/GoIsotonicEnergyGelsbyScienceInSportfromSportsNutritionHub_7.png?width=400 |
| OK 200 | 2 | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/ShakerBottle750ml-OrangebySNHfromSportsNutritionHub.png?width=400 |
| OK 200 | 1 | https://cdn.shopify.com/s/files/1/0258/9625/5550/files/Untitled_design.zip_-_5_62bbd74a-3d19-426e-b1a6-f626a977e647.png?width=240 |

## v2 images (116), hosted at `https://www.sportsnutritionhub.lk/cdn/shop/files/`

Each URL requested (HEAD, then GET), no redirect allowed, and the image served must have the same width x height as the file in `emails/assets-v2/`. Shopify serves the PNGs as JPEG or WebP depending on the client; the files have no transparency, so they look the same.

| file | name | size | emails | used in |
|---|---|---|---|---|
| to host (404 now) | snh-v2-b1-activate-my-account-285da4.png | 35 KB | 1 | customer-account-invite |
| to host (404 now) | snh-v2-b1-back-to-my-basket-c35b18.png | 35 KB | 1 | cart-1 |
| to host (404 now) | snh-v2-b1-choose-a-new-password-341969.png | 42 KB | 1 | customer-password-reset |
| to host (404 now) | snh-v2-b1-complete-my-order-7b6c76.png | 34 KB | 2 | cart-2, checkout-2 |
| to host (404 now) | snh-v2-b1-create-my-free-account-c54c47.png | 37 KB | 1 | quiz-save-plan |
| to host (404 now) | snh-v2-b1-find-my-stack-6a79f6.png | 29 KB | 2 | welcome-3, winback-2 |
| to host (404 now) | snh-v2-b1-finish-my-order-0a41ec.png | 29 KB | 1 | cart-3 |
| to host (404 now) | snh-v2-b1-get-directions-bd1e8a.png | 31 KB | 1 | campaign-store |
| to host (404 now) | snh-v2-b1-get-it-now-7280ac.png | 26 KB | 1 | back-in-stock |
| to host (404 now) | snh-v2-b1-go-to-my-account-b9dce0.png | 32 KB | 1 | customer-account-welcome |
| to host (404 now) | snh-v2-b1-keep-me-subscribed-cc420c.png | 36 KB | 1 | sunset |
| to host (404 now) | snh-v2-b1-open-my-full-plan-b649c4.png | 30 KB | 1 | quiz-plan |
| to host (404 now) | snh-v2-b1-open-my-plan-e70d00.png | 28 KB | 1 | quiz-checkin |
| to host (404 now) | snh-v2-b1-pay-now-a79d35.png | 25 KB | 1 | draft-order-invoice |
| to host (404 now) | snh-v2-b1-redeem-my-points-01ad41.png | 34 KB | 1 | elite-reward-ready |
| to host (404 now) | snh-v2-b1-reorder-now-e1ebcb.png | 26 KB | 1 | replenishment |
| to host (404 now) | snh-v2-b1-return-to-checkout-08ef61.png | 32 KB | 1 | checkout-1 |
| to host (404 now) | snh-v2-b1-see-my-benefits-80b843.png | 31 KB | 2 | elite-upgrade-silver, elite-upgrade-gold |
| to host (404 now) | snh-v2-b1-see-my-points-edad3a.png | 31 KB | 2 | welcome-2, post-thanks |
| to host (404 now) | snh-v2-b1-see-what-is-new-8197bc.png | 33 KB | 1 | winback-1 |
| to host (404 now) | snh-v2-b1-shop-now-a90243.png | 25 KB | 1 | elite-close-tier |
| to host (404 now) | snh-v2-b1-shop-sis-12674b.png | 25 KB | 1 | campaign-brand |
| to host (404 now) | snh-v2-b1-shop-the-launch-42aafe.png | 30 KB | 1 | campaign-launch |
| to host (404 now) | snh-v2-b1-shop-the-new-price-8c01fd.png | 33 KB | 1 | price-drop |
| to host (404 now) | snh-v2-b1-shop-the-range-19afed.png | 31 KB | 1 | browse-2 |
| to host (404 now) | snh-v2-b1-shop-with-my-code-432cbf.png | 35 KB | 1 | popup-code |
| to host (404 now) | snh-v2-b1-shop-with-my-reward-689500.png | 36 KB | 1 | elite-redeemed |
| to host (404 now) | snh-v2-b1-start-shopping-acf95b.png | 31 KB | 1 | welcome-1 |
| to host (404 now) | snh-v2-b1-track-my-parcel-01023c.png | 29 KB | 2 | shipping-confirmation, out-for-delivery |
| to host (404 now) | snh-v2-b1-treat-myself-d2fe3f.png | 28 KB | 1 | elite-birthday |
| to host (404 now) | snh-v2-b1-use-my-code-4b88dd.png | 30 KB | 1 | popup-expiring |
| to host (404 now) | snh-v2-b1-use-my-points-e720af.png | 29 KB | 1 | elite-expiring |
| to host (404 now) | snh-v2-b1-view-gift-card-633449.png | 31 KB | 1 | gift-card |
| to host (404 now) | snh-v2-b1-view-my-order-4cf4ae.png | 30 KB | 3 | order-confirmation, order-edited, payment-reminder |
| to host (404 now) | snh-v2-b1-view-my-rewards-f27e29.png | 34 KB | 1 | elite-statement |
| to host (404 now) | snh-v2-b1-view-product-faeb44.png | 30 KB | 1 | browse-1 |
| to host (404 now) | snh-v2-b1-write-a-review-10f62c.png | 30 KB | 1 | review-request |
| to host (404 now) | snh-v2-b2-browse-the-range-0aa30f.png | 40 KB | 1 | wholesale-autoreply |
| to host (404 now) | snh-v2-b2-go-to-my-account-a6ad94.png | 38 KB | 1 | referral-notify |
| to host (404 now) | snh-v2-b2-read-our-guides-0763cb.png | 39 KB | 4 | howto-protein, howto-creatine, howto-preworkout, howto-hydration |
| to host (404 now) | snh-v2-b2-see-the-bundle-a4a1fc.png | 34 KB | 3 | cart-3, cross-sell, campaign-sale |
| to host (404 now) | snh-v2-b2-shop-again-37f240.png | 34 KB | 1 | order-cancelled |
| to host (404 now) | snh-v2-b2-write-a-review-411fe0.png | 36 KB | 1 | delivered |
| to host (404 now) | snh-v2-corner-bl.png | 1 KB | 59 | customer-account-invite, customer-account-welcome, customer-password-reset, order-confirmation, order-edited, order-cancelled, refund, shipping-confirmation, out-for-delivery, delivered, local-delivery, ready-for-pickup, payment-reminder, draft-order-invoice, gift-card, welcome-1, welcome-2, welcome-3, quiz-plan, quiz-checkin, quiz-save-plan, popup-code, popup-expiring, cart-1, cart-2, cart-3, checkout-1, checkout-2, browse-1, browse-2, back-in-stock, price-drop, post-thanks, howto-protein, howto-creatine, howto-preworkout, howto-hydration, review-request, replenishment, cross-sell, elite-statement, elite-upgrade-silver, elite-upgrade-gold, elite-close-tier, elite-reward-ready, elite-redeemed, elite-expiring, elite-birthday, winback-1, winback-2, sunset, wholesale-autoreply, franchise-autoreply, referral-notify, campaign-launch, campaign-brand, campaign-sale, campaign-newsletter, campaign-store |
| to host (404 now) | snh-v2-corner-br.png | 1 KB | 59 | customer-account-invite, customer-account-welcome, customer-password-reset, order-confirmation, order-edited, order-cancelled, refund, shipping-confirmation, out-for-delivery, delivered, local-delivery, ready-for-pickup, payment-reminder, draft-order-invoice, gift-card, welcome-1, welcome-2, welcome-3, quiz-plan, quiz-checkin, quiz-save-plan, popup-code, popup-expiring, cart-1, cart-2, cart-3, checkout-1, checkout-2, browse-1, browse-2, back-in-stock, price-drop, post-thanks, howto-protein, howto-creatine, howto-preworkout, howto-hydration, review-request, replenishment, cross-sell, elite-statement, elite-upgrade-silver, elite-upgrade-gold, elite-close-tier, elite-reward-ready, elite-redeemed, elite-expiring, elite-birthday, winback-1, winback-2, sunset, wholesale-autoreply, franchise-autoreply, referral-notify, campaign-launch, campaign-brand, campaign-sale, campaign-newsletter, campaign-store |
| to host (404 now) | snh-v2-corner-tl.png | 1 KB | 59 | customer-account-invite, customer-account-welcome, customer-password-reset, order-confirmation, order-edited, order-cancelled, refund, shipping-confirmation, out-for-delivery, delivered, local-delivery, ready-for-pickup, payment-reminder, draft-order-invoice, gift-card, welcome-1, welcome-2, welcome-3, quiz-plan, quiz-checkin, quiz-save-plan, popup-code, popup-expiring, cart-1, cart-2, cart-3, checkout-1, checkout-2, browse-1, browse-2, back-in-stock, price-drop, post-thanks, howto-protein, howto-creatine, howto-preworkout, howto-hydration, review-request, replenishment, cross-sell, elite-statement, elite-upgrade-silver, elite-upgrade-gold, elite-close-tier, elite-reward-ready, elite-redeemed, elite-expiring, elite-birthday, winback-1, winback-2, sunset, wholesale-autoreply, franchise-autoreply, referral-notify, campaign-launch, campaign-brand, campaign-sale, campaign-newsletter, campaign-store |
| to host (404 now) | snh-v2-corner-tr.png | 1 KB | 59 | customer-account-invite, customer-account-welcome, customer-password-reset, order-confirmation, order-edited, order-cancelled, refund, shipping-confirmation, out-for-delivery, delivered, local-delivery, ready-for-pickup, payment-reminder, draft-order-invoice, gift-card, welcome-1, welcome-2, welcome-3, quiz-plan, quiz-checkin, quiz-save-plan, popup-code, popup-expiring, cart-1, cart-2, cart-3, checkout-1, checkout-2, browse-1, browse-2, back-in-stock, price-drop, post-thanks, howto-protein, howto-creatine, howto-preworkout, howto-hydration, review-request, replenishment, cross-sell, elite-statement, elite-upgrade-silver, elite-upgrade-gold, elite-close-tier, elite-reward-ready, elite-redeemed, elite-expiring, elite-birthday, winback-1, winback-2, sunset, wholesale-autoreply, franchise-autoreply, referral-notify, campaign-launch, campaign-brand, campaign-sale, campaign-newsletter, campaign-store |
| OK 200 · 1500x180 | snh-v2-h-a-gift-to-fuel-you-c93521.png | 24 KB | 1 | gift-card |
| OK 200 · 1500x180 | snh-v2-h-arriving-today-d739e4.png | 26 KB | 1 | out-for-delivery |
| OK 200 · 1500x180 | snh-v2-h-better-together-e11521.png | 27 KB | 1 | browse-2 |
| OK 200 · 1500x180 | snh-v2-h-bundle-week-9ba873.png | 23 KB | 1 | campaign-sale |
| OK 200 · 1500x336 | snh-v2-h-creatine-the-simple-way-92d385.png | 46 KB | 1 | howto-creatine |
| OK 200 · 1500x180 | snh-v2-h-don-t-lose-your-plan-b9221a.png | 30 KB | 1 | quiz-save-plan |
| OK 200 · 1500x336 | snh-v2-h-fuel-and-hydrate-like-a-pro-5310d1.png | 43 KB | 1 | howto-hydration |
| OK 200 · 1500x336 | snh-v2-h-get-the-most-from-your-protein-38f467.png | 49 KB | 1 | howto-protein |
| OK 200 · 1500x180 | snh-v2-h-here-is-your-reward-a2bfe6.png | 32 KB | 1 | elite-redeemed |
| OK 200 · 1500x180 | snh-v2-h-how-did-it-go-6141c3.png | 24 KB | 1 | review-request |
| OK 200 · 1500x180 | snh-v2-h-it-just-got-cheaper-907e64.png | 31 KB | 1 | price-drop |
| OK 200 · 1500x180 | snh-v2-h-it-s-back-e0810c.png | 18 KB | 1 | back-in-stock |
| OK 200 · 1500x180 | snh-v2-h-it-s-on-its-way-70714d.png | 26 KB | 1 | shipping-confirmation |
| OK 200 · 1500x336 | snh-v2-h-last-call-on-your-basket-37662d.png | 41 KB | 1 | cart-3 |
| OK 200 · 1500x336 | snh-v2-h-let-us-talk-about-your-store-51ea30.png | 43 KB | 1 | franchise-autoreply |
| OK 200 · 1500x180 | snh-v2-h-on-its-way-today-06d48f.png | 33 KB | 1 | local-delivery |
| OK 200 · 1500x180 | snh-v2-h-one-step-left-5b0d13.png | 24 KB | 1 | checkout-1 |
| OK 200 · 1500x180 | snh-v2-h-one-step-to-ship-it-472e6c.png | 30 KB | 1 | payment-reminder |
| OK 200 · 1500x180 | snh-v2-h-pay-in-3-with-koko-49a92e.png | 30 KB | 1 | cart-2 |
| OK 200 · 1500x336 | snh-v2-h-points-on-every-order-a860d7.png | 38 KB | 1 | welcome-2 |
| OK 200 · 1500x180 | snh-v2-h-questions-ask-us-0e9535.png | 33 KB | 1 | checkout-2 |
| OK 200 · 1500x180 | snh-v2-h-ready-to-collect-d22d0d.png | 28 KB | 1 | ready-for-pickup |
| OK 200 · 1500x180 | snh-v2-h-ready-to-go-again-3ae945.png | 37 KB | 1 | winback-2 |
| OK 200 · 1500x180 | snh-v2-h-reset-your-password-e92ca9.png | 38 KB | 1 | customer-password-reset |
| OK 200 · 1500x180 | snh-v2-h-running-low-d81ba7.png | 23 KB | 1 | replenishment |
| OK 200 · 1500x180 | snh-v2-h-save-with-a-bundle-2cd7d6.png | 32 KB | 1 | cross-sell |
| OK 200 · 1500x180 | snh-v2-h-science-in-sport-b39f7b.png | 30 KB | 1 | campaign-brand |
| OK 200 · 1500x180 | snh-v2-h-see-you-saturday-29f456.png | 35 KB | 1 | campaign-store |
| OK 200 · 1500x180 | snh-v2-h-still-interested-09d9ae.png | 26 KB | 1 | browse-1 |
| OK 200 · 1500x180 | snh-v2-h-still-thinking-it-over-25c51e.png | 30 KB | 1 | cart-1 |
| OK 200 · 1500x180 | snh-v2-h-still-want-our-emails-59659f.png | 33 KB | 1 | sunset |
| OK 200 · 1500x336 | snh-v2-h-thank-you-order-confirmed-54cde8.png | 44 KB | 1 | order-confirmation |
| OK 200 · 1500x336 | snh-v2-h-thanks-for-your-enquiry-ed8de8.png | 40 KB | 1 | wholesale-autoreply |
| OK 200 · 1500x336 | snh-v2-h-the-all-new-ryse-range-5e7d14.png | 38 KB | 1 | campaign-launch |
| OK 200 · 1500x180 | snh-v2-h-three-days-in-8c684e.png | 23 KB | 1 | quiz-checkin |
| OK 200 · 1500x180 | snh-v2-h-train-smarter-c044cb.png | 21 KB | 1 | campaign-newsletter |
| OK 200 · 1500x336 | snh-v2-h-use-your-pre-workout-right-df8f69.png | 45 KB | 1 | howto-preworkout |
| OK 200 · 1500x180 | snh-v2-h-we-miss-you-7343cb.png | 26 KB | 1 | winback-1 |
| OK 200 · 1500x180 | snh-v2-h-welcome-to-gold-f47559.png | 31 KB | 1 | elite-upgrade-gold |
| OK 200 · 1500x180 | snh-v2-h-welcome-to-silver-1bd7a0.png | 33 KB | 1 | elite-upgrade-silver |
| OK 200 · 1500x180 | snh-v2-h-welcome-to-snh-943836.png | 29 KB | 1 | welcome-1 |
| OK 200 · 1500x336 | snh-v2-h-welcome-to-snh-elite-d14180.png | 38 KB | 1 | customer-account-welcome |
| OK 200 · 1500x336 | snh-v2-h-what-athletes-reorder-22e2ac.png | 37 KB | 1 | welcome-3 |
| OK 200 · 1500x336 | snh-v2-h-you-just-earned-points-9e3a5f.png | 42 KB | 1 | post-thanks |
| OK 200 · 1500x180 | snh-v2-h-you-re-on-the-list-729215.png | 25 KB | 1 | referral-notify |
| OK 200 · 1500x336 | snh-v2-h-your-account-is-ready-f35599.png | 42 KB | 1 | customer-account-invite |
| OK 200 · 1500x336 | snh-v2-h-your-code-ends-in-48-hours-f90f85.png | 46 KB | 1 | popup-expiring |
| OK 200 · 1500x336 | snh-v2-h-your-order-is-cancelled-6443e8.png | 43 KB | 1 | order-cancelled |
| OK 200 · 1500x180 | snh-v2-h-your-order-is-here-751ca6.png | 29 KB | 1 | delivered |
| OK 200 · 1500x336 | snh-v2-h-your-order-is-ready-to-pay-dd0632.png | 45 KB | 1 | draft-order-invoice |
| OK 200 · 1500x336 | snh-v2-h-your-order-was-updated-9cfbf2.png | 45 KB | 1 | order-edited |
| OK 200 · 1500x336 | snh-v2-h-your-points-expire-soon-a3d143.png | 44 KB | 1 | elite-expiring |
| OK 200 · 1500x336 | snh-v2-h-your-points-this-month-2c350e.png | 37 KB | 1 | elite-statement |
| OK 200 · 1500x336 | snh-v2-h-your-refund-is-on-its-way-68d181.png | 43 KB | 1 | refund |
| OK 200 · 1500x180 | snh-v2-h-your-reward-is-ready-7cec90.png | 35 KB | 1 | elite-reward-ready |
| OK 200 · 1656x1380 | snh-v2-hero-cricket-close.jpg | 88 KB | 12 | customer-account-invite, order-edited, draft-order-invoice, quiz-save-plan, popup-expiring, cart-3, browse-2, howto-preworkout, cross-sell, elite-redeemed, sunset, campaign-newsletter |
| OK 200 · 1656x1380 | snh-v2-hero-cricket.jpg | 90 KB | 16 | customer-account-welcome, order-confirmation, delivered, gift-card, welcome-1, popup-code, checkout-1, price-drop, post-thanks, howto-protein, elite-statement, elite-upgrade-gold, elite-reward-ready, elite-birthday, referral-notify, campaign-sale |
| OK 200 · 1656x1380 | snh-v2-hero-running-close.jpg | 95 KB | 12 | customer-password-reset, order-cancelled, refund, payment-reminder, welcome-2, quiz-checkin, cart-2, back-in-stock, howto-creatine, replenishment, elite-expiring, winback-2 |
| OK 200 · 1656x1380 | snh-v2-hero-running.jpg | 106 KB | 13 | shipping-confirmation, out-for-delivery, local-delivery, welcome-3, quiz-plan, cart-1, browse-1, howto-hydration, review-request, elite-upgrade-silver, elite-close-tier, winback-1, campaign-brand |
| OK 200 · 1656x1380 | snh-v2-hero-store-inside.jpg | 141 KB | 2 | checkout-2, wholesale-autoreply |
| OK 200 · 1656x1380 | snh-v2-hero-store-instore.jpg | 195 KB | 1 | campaign-launch |
| OK 200 · 1656x1380 | snh-v2-hero-store-nugegoda.jpg | 145 KB | 3 | ready-for-pickup, franchise-autoreply, campaign-store |
| to host (404 now) | snh-v2-pic-cricket-b2c0f5.jpg | 77 KB | 1 | campaign-newsletter |
| to host (404 now) | snh-v2-pic-inside-87eb6c.jpg | 163 KB | 1 | cross-sell |
| to host (404 now) | snh-v2-pic-instore-44986e.jpg | 201 KB | 1 | campaign-newsletter |
| to host (404 now) | snh-v2-pic-running-0a8cfc.jpg | 94 KB | 1 | campaign-newsletter |
| to host (404 now) | snh-v2-tier-bronze.jpg | 21 KB | 2 | customer-account-welcome, elite-close-tier |
| to host (404 now) | snh-v2-tier-gold.jpg | 26 KB | 2 | customer-account-welcome, elite-close-tier |
| to host (404 now) | snh-v2-tier-silver.jpg | 23 KB | 2 | customer-account-welcome, elite-close-tier |

## Store links (HEAD / GET on the public storefront)

| status | url | emails |
|---|---|---|
| OK 200 | https://www.sportsnutritionhub.lk/ | 59 |
| OK 200 | https://www.sportsnutritionhub.lk/?stay=1 | 1 |
| OK (302 → /account/login?return_url=%2Faccount → 200) | https://www.sportsnutritionhub.lk/account | 6 |
| OK 200 | https://www.sportsnutritionhub.lk/account/login | 1 |
| OK 200 | https://www.sportsnutritionhub.lk/account/register | 1 |
| OK 200 | https://www.sportsnutritionhub.lk/blogs/news | 5 |
| OK 200 | https://www.sportsnutritionhub.lk/collections/all | 4 |
| OK 200 | https://www.sportsnutritionhub.lk/collections/bundle-offers | 1 |
| OK 200 | https://www.sportsnutritionhub.lk/collections/ryse | 1 |
| OK 200 | https://www.sportsnutritionhub.lk/collections/sis | 1 |
| OK 200 | https://www.sportsnutritionhub.lk/pages/snh-elite | 2 |
| OK 200 | https://www.sportsnutritionhub.lk/pages/wholesale | 1 |
| OK 200 | https://www.sportsnutritionhub.lk/products/applied-nutrition-creatine-monohydrate | 12 |
| OK 200 | https://www.sportsnutritionhub.lk/products/applied-nutrition-critical-whey-2kg | 12 |
| OK 200 | https://www.sportsnutritionhub.lk/products/sis-go-isotonic-energy-gel | 11 |
| OK 200 | https://www.sportsnutritionhub.lk/products/snh-shaker-bottle-750ml-orange | 1 |

Not checked automatically: links built from platform variables (order status, tracking, checkout, product URLs from events), wa.me / Instagram / Facebook / TikTok (they refuse automated requests), and how each mail client renders (see DECISIONS-V2.md).
