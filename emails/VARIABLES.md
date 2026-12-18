# Variable diff: v2 against v1

Every Liquid / Klaviyo tag (`{{ … }}` and `{% … %}`, whitespace collapsed) in each new `dist/` file compared with the same file in `v1/dist/` (the templates on the `emails` branch). Written by `node build.js`; the build fails if any row is not clean.

59 emails · all clean: no tag missing, no tag new

Case fixes: v1 printed `{{ ORDER_NAME }}` / `{{ NAME }}` (its eyebrow line was upper-cased in the build, and Liquid is case-sensitive, so these print nothing in the live templates). v2 uses the same variable in its working case. Listed in the last column; they do not fail the gate.

| platform | id | distinct tags | missing | new | case fixed |
|---|---|---|---|---|---|
| shopify | customer-account-invite | 2 | none | none | none |
| shopify | customer-account-welcome | 2 | none | none | none |
| shopify | customer-password-reset | 2 | none | none | none |
| shopify | order-confirmation | 44 | none | none | `{{ ORDER_NAME }}` → `{{ order_name }}` |
| shopify | order-edited | 22 | none | none | `{{ ORDER_NAME }}` → `{{ order_name }}` |
| shopify | order-cancelled | 16 | none | none | `{{ ORDER_NAME }}` → `{{ order_name }}` |
| shopify | refund | 11 | none | none | `{{ ORDER_NAME }}` → `{{ order_name }}` |
| shopify | shipping-confirmation | 25 | none | none | `{{ ORDER_NAME }}` → `{{ order_name }}` |
| shopify | out-for-delivery | 14 | none | none | `{{ ORDER_NAME }}` → `{{ order_name }}` |
| shopify | delivered | 3 | none | none | `{{ ORDER_NAME }}` → `{{ order_name }}` |
| shopify | local-delivery | 10 | none | none | none |
| shopify | ready-for-pickup | 16 | none | none | none |
| shopify | payment-reminder | 4 | none | none | `{{ ORDER_NAME }}` → `{{ order_name }}` |
| shopify | draft-order-invoice | 22 | none | none | `{{ NAME }}` → `{{ name }}` |
| shopify | gift-card | 7 | none | none | none |
| klaviyo | welcome-1 | 4 | none | none | none |
| klaviyo | welcome-2 | 14 | none | none | none |
| klaviyo | welcome-3 | 3 | none | none | none |
| klaviyo | quiz-plan | 17 | none | none | none |
| klaviyo | quiz-checkin | 5 | none | none | none |
| klaviyo | quiz-save-plan | 4 | none | none | none |
| klaviyo | popup-code | 5 | none | none | none |
| klaviyo | popup-expiring | 4 | none | none | none |
| klaviyo | cart-1 | 12 | none | none | none |
| klaviyo | cart-2 | 12 | none | none | none |
| klaviyo | cart-3 | 15 | none | none | none |
| klaviyo | checkout-1 | 14 | none | none | none |
| klaviyo | checkout-2 | 13 | none | none | none |
| klaviyo | browse-1 | 8 | none | none | none |
| klaviyo | browse-2 | 8 | none | none | none |
| klaviyo | back-in-stock | 8 | none | none | none |
| klaviyo | price-drop | 8 | none | none | none |
| klaviyo | post-thanks | 22 | none | none | none |
| klaviyo | howto-protein | 3 | none | none | none |
| klaviyo | howto-creatine | 3 | none | none | none |
| klaviyo | howto-preworkout | 3 | none | none | none |
| klaviyo | howto-hydration | 3 | none | none | none |
| klaviyo | review-request | 15 | none | none | none |
| klaviyo | replenishment | 7 | none | none | none |
| klaviyo | cross-sell | 9 | none | none | none |
| klaviyo | elite-statement | 17 | none | none | none |
| klaviyo | elite-upgrade-silver | 9 | none | none | none |
| klaviyo | elite-upgrade-gold | 8 | none | none | none |
| klaviyo | elite-close-tier | 16 | none | none | none |
| klaviyo | elite-reward-ready | 16 | none | none | none |
| klaviyo | elite-redeemed | 9 | none | none | none |
| klaviyo | elite-expiring | 17 | none | none | none |
| klaviyo | elite-birthday | 6 | none | none | none |
| klaviyo | winback-1 | 5 | none | none | none |
| klaviyo | winback-2 | 3 | none | none | none |
| klaviyo | sunset | 4 | none | none | none |
| klaviyo | wholesale-autoreply | 6 | none | none | none |
| klaviyo | franchise-autoreply | 6 | none | none | none |
| klaviyo | referral-notify | 3 | none | none | none |
| klaviyo | campaign-launch | 3 | none | none | none |
| klaviyo | campaign-brand | 3 | none | none | none |
| klaviyo | campaign-sale | 3 | none | none | none |
| klaviyo | campaign-newsletter | 3 | none | none | none |
| klaviyo | campaign-store | 3 | none | none | none |
