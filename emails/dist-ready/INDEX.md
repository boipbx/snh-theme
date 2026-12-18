# SNH emails v2: ready to paste

> **Not ready to paste yet: host 54 new images first.** The templates use 54 new files (the transparent buttons, the corner pieces that join the black hero to the light zone, the tier rows and the photo cards) that are not on the store's Files yet. The list is in `HOSTING.md` next to this file. Upload them with the same names, run `npm run check` until it reports nothing to host, then paste.

59 templates: 15 Shopify notifications and 44 Klaviyo emails, copied byte for byte from `emails/dist/` by `node ready.js` after a clean `npm run check` (see `emails/CHECK.md`). Every image is on the store's own address (`https://www.sportsnutritionhub.lk/cdn/shop/files/…`).

How to paste:

- **Shopify**: open the notification under Settings → Notifications, choose Edit code, replace the email body (HTML) with the whole file, and set the subject to the subject line below (Liquid included, as written). Use Preview, then Save.
- **Klaviyo**: in the flow email, pick the HTML editor (or create an HTML template), paste the whole file, set the subject and preview text below, then preview with a test profile and a sample event before switching the email live. The Klaviyo files contain `{% unsubscribe %}` and `{% manage_preferences %}` once each.
- Check the Klaviyo prices in that preview first: they now print with a thousands comma (`Rs 8,499`) using `floatformat`, `length` and `slice` (`lib/price.js`), which was tested in Django but not in Klaviyo itself.

Do not use the old `klaviyo/` push scripts to upload these; paste by hand.

## Shopify (15)

| # | file | subject line | preview text | where it goes | size |
|---|---|---|---|---|---|
| 1 | `shopify/customer-account-invite.html` | Activate your SNH account | One click to set your password and start earning points. | Settings → Notifications → Customer notifications → Customer account invite | 14.6 KB |
| 2 | `shopify/customer-account-welcome.html` | You're in. Welcome to SNH Elite | Earn 3–10% back on every order, redeem from 2,500 points. | Settings → Notifications → Customer notifications → Customer account welcome | 25.7 KB |
| 3 | `shopify/customer-password-reset.html` | Reset your SNH password | Use this link to choose a new password. | Settings → Notifications → Customer notifications → Customer password reset | 11.2 KB |
| 4 | `shopify/order-confirmation.html` | Order {{ order_name }} confirmed | We're packing it now. Here's everything you ordered. | Settings → Notifications → Customer notifications → Order confirmation | 27.3 KB |
| 5 | `shopify/order-edited.html` | Your order {{ order_name }} was updated | Here's your updated order and total. | Settings → Notifications → Customer notifications → Order edited | 19.5 KB |
| 6 | `shopify/order-cancelled.html` | Order {{ order_name }} has been cancelled | If you paid, your refund is on its way. | Settings → Notifications → Customer notifications → Order cancelled | 15.2 KB |
| 7 | `shopify/refund.html` | Refund for order {{ order_name }} | Your refund is on its way to your original payment method. | Settings → Notifications → Customer notifications → Refund notification | 14.1 KB |
| 8 | `shopify/shipping-confirmation.html` | Your order {{ order_name }} is on its way | Track your parcel any time with the button inside. | Settings → Notifications → Customer notifications → Shipping confirmation | 19.4 KB |
| 9 | `shopify/out-for-delivery.html` | Your SNH order arrives today | The rider has your parcel. Keep your phone close. | Settings → Notifications → Customer notifications → Shipping out for delivery | 12.0 KB |
| 10 | `shopify/delivered.html` | Delivered: your SNH order is here | Enjoy it. Your SNH Elite points are on their way. | Settings → Notifications → Customer notifications → Shipping delivered | 15.2 KB |
| 11 | `shopify/local-delivery.html` | Same-day delivery: your SNH order is on its way | Our rider is heading to you now. | Settings → Notifications → Customer notifications → Local order out for delivery | 11.6 KB |
| 12 | `shopify/ready-for-pickup.html` | Ready for pickup at SNH {{ location.name }} | Bring your order number. We hold it for 7 days. | Settings → Notifications → Customer notifications → Ready for local pickup | 17.5 KB |
| 13 | `shopify/payment-reminder.html` | Payment reminder for order {{ order_name }} | Complete your bank transfer and we will ship right away. | Settings → Notifications → Customer notifications → Payment reminder | 11.9 KB |
| 14 | `shopify/draft-order-invoice.html` | Your SNH invoice {{ name }} | Review your items and pay securely online. | Settings → Notifications → Customer notifications → Draft order invoice | 19.5 KB |
| 15 | `shopify/gift-card.html` | Your SNH gift card: {{ gift_card.initial_value \| money }} | Spend it online or in any SNH store. | Settings → Notifications → Customer notifications → Gift card created | 14.9 KB |

## Klaviyo (44)

| # | file | subject line | preview text | where it goes | size |
|---|---|---|---|---|---|
| 1 | `klaviyo/welcome-1.html` | Welcome to SNH, {{ first_name\|default:"there" }} | Authentic supplements, same-day Colombo delivery and points on every order. | Klaviyo → Flows → Welcome series → Email 1 | 24.8 KB |
| 2 | `klaviyo/welcome-2.html` | How SNH Elite pays you back | Earn points, climb tiers, trade points for cash off. | Klaviyo → Flows → Welcome series → Email 2 | 21.6 KB |
| 3 | `klaviyo/welcome-3.html` | What Sri Lanka is training with | Our best sellers, plus a free plan built for your goal. | Klaviyo → Flows → Welcome series → Email 3 | 26.9 KB |
| 4 | `klaviyo/quiz-plan.html` | Your plan: {{ event.plan_title }} | Built from your answers, with the stack to match. | Klaviyo → Flows → Quiz plan → Email 1 | 25.3 KB |
| 5 | `klaviyo/quiz-checkin.html` | How's week 1 going, {{ first_name\|default:'there' }}? | Small adjustments that make the plan work. | Klaviyo → Flows → Quiz plan → Email 2 | 20.4 KB |
| 6 | `klaviyo/quiz-save-plan.html` | You haven't saved your plan yet | Create a free account to keep it and track every session. | Klaviyo → Flows → Quiz plan → Email 3 (conditional split: no account) | 11.4 KB |
| 7 | `klaviyo/popup-code.html` | Your {{ person\|lookup:"popup_prize"\|default:"5%" }} off code is inside | One use per customer. Valid for 7 days. | Klaviyo → Flows → Popup code → Email 1 | 24.6 KB |
| 8 | `klaviyo/popup-expiring.html` | Your code ends in 48 hours | Last chance to use your welcome discount. | Klaviyo → Flows → Popup code → Email 2 (filter: Placed Order zero times since starting) | 20.3 KB |
| 9 | `klaviyo/cart-1.html` | You left something behind | Your basket is waiting, and it's still in stock. | Klaviyo → Flows → Abandoned cart → Email 1 | 19.1 KB |
| 10 | `klaviyo/cart-2.html` | Split it into 3 with Koko | 3 interest-free payments, 100% authentic stock. | Klaviyo → Flows → Abandoned cart → Email 2 | 15.7 KB |
| 11 | `klaviyo/cart-3.html` | Last call on your basket | We can't hold it forever. Here's a better deal. | Klaviyo → Flows → Abandoned cart → Email 3. The bundle condition is already in the HTML, so no extra conditional block is needed. | 17.1 KB |
| 12 | `klaviyo/checkout-1.html` | Your checkout is waiting | Pick up right where you left off. | Klaviyo → Flows → Abandoned checkout → Email 1 | 17.4 KB |
| 13 | `klaviyo/checkout-2.html` | Any questions before you order? | Our team answers on WhatsApp every day. | Klaviyo → Flows → Abandoned checkout → Email 2 | 16.0 KB |
| 14 | `klaviyo/browse-1.html` | Still thinking about {{ event.ProductName }}? | Authentic, in stock and ready to ship. | Klaviyo → Flows → Browse abandonment → Email 1 | 15.3 KB |
| 15 | `klaviyo/browse-2.html` | Pairs well with what you viewed | What other athletes take with it. | Klaviyo → Flows → Browse abandonment → Email 2 | 24.0 KB |
| 16 | `klaviyo/back-in-stock.html` | It's back: {{ event.ProductName }} | You asked us to tell you. Get it before it goes again. | Klaviyo → Flows → Back in stock → Email | 14.9 KB |
| 17 | `klaviyo/price-drop.html` | Price drop on {{ event.ProductName }} | Something you looked at just got cheaper. | Klaviyo → Flows → Price drop → Email | 15.0 KB |
| 18 | `klaviyo/post-thanks.html` | Thank you, {{ first_name\|default:"there" }}. You just earned points | Here is what your order earned in SNH Elite points. | Klaviyo → Flows → Post-purchase → Email 1 | 17.6 KB |
| 19 | `klaviyo/howto-protein.html` | How to get the most from your protein | A 60-second guide from our team. | Klaviyo → Flows → Post-purchase → How to use (protein branch) | 16.2 KB |
| 20 | `klaviyo/howto-creatine.html` | How to get the most from your creatine | A 60-second guide from our team. | Klaviyo → Flows → Post-purchase → How to use (creatine branch) | 16.1 KB |
| 21 | `klaviyo/howto-preworkout.html` | How to get the most from your pre-workout | A 60-second guide from our team. | Klaviyo → Flows → Post-purchase → How to use (pre-workout branch) | 16.1 KB |
| 22 | `klaviyo/howto-hydration.html` | How to get the most from your hydration | A 60-second guide from our team. | Klaviyo → Flows → Post-purchase → How to use (hydration (SiS) branch) | 16.2 KB |
| 23 | `klaviyo/review-request.html` | How did it go, {{ first_name\|default:"there" }}? | Your review helps other athletes choose. | Klaviyo → Flows → Post-purchase → Review request | 14.3 KB |
| 24 | `klaviyo/replenishment.html` | Running low, {{ first_name\|default:"there" }}? | It's been about four weeks since your last order. | Klaviyo → Flows → Replenishment → Email | 13.8 KB |
| 25 | `klaviyo/cross-sell.html` | Complete your stack and save | Bundles cost less than buying each item alone. | Klaviyo → Flows → Post-purchase → Cross-sell | 12.2 KB |
| 26 | `klaviyo/elite-statement.html` | Your SNH Elite statement: {{ person\|lookup:"loyalty_points"\|default:"0" }} points | Your balance, your tier and how close your next reward is. | Klaviyo → Flows → Elite statement (or a recurring campaign to the segment) | 14.4 KB |
| 27 | `klaviyo/elite-upgrade-silver.html` | You're Silver now, {{ first_name\|default:"there" }} | 7% back on every order from today. | Klaviyo → Flows → Elite tier upgrade → silver branch | 13.9 KB |
| 28 | `klaviyo/elite-upgrade-gold.html` | You're Gold now, {{ first_name\|default:"there" }} | 10% back on every order, our top tier. | Klaviyo → Flows → Elite tier upgrade → gold branch | 13.9 KB |
| 29 | `klaviyo/elite-close-tier.html` | You're close to {{ person\|lookup:'next_tier'\|default:'your next tier' }} | A little more this year unlocks a higher earn rate. | Klaviyo → Flows → Elite close to tier → Email | 15.0 KB |
| 30 | `klaviyo/elite-reward-ready.html` | Your SNH reward is ready | Trade your points for cash off your next order. | Klaviyo → Flows → Elite reward ready → Email | 14.2 KB |
| 31 | `klaviyo/elite-redeemed.html` | Your reward code: {{ event.code }} | Use it at checkout. Valid for 30 days. | Klaviyo → Flows → Elite redeem confirmation → Email | 11.7 KB |
| 32 | `klaviyo/elite-expiring.html` | {{ event.points }} points expire soon | Use or earn before they expire. | Klaviyo → Flows → Elite points expiring → Email | 14.1 KB |
| 33 | `klaviyo/elite-birthday.html` | Happy birthday, {{ first_name\|default:"there" }}! A gift inside | A birthday discount from us, valid all month. | Klaviyo → Flows → Elite birthday → Email | 11.4 KB |
| 34 | `klaviyo/winback-1.html` | We miss you, {{ first_name\|default:"there" }} | Your SNH Elite points are waiting, and there's new stock. | Klaviyo → Flows → Win-back → Email 1 | 20.3 KB |
| 35 | `klaviyo/winback-2.html` | Back in training? We can help | Free delivery over Rs 17,000, pay in 3 with Koko. | Klaviyo → Flows → Win-back → Email 2 (add a discount here if you want one) | 20.6 KB |
| 36 | `klaviyo/sunset.html` | Should we keep in touch? | We'll stop emailing unless you tell us to stay. | Klaviyo → Flows → Sunset → Email | 11.2 KB |
| 37 | `klaviyo/wholesale-autoreply.html` | We have your wholesale enquiry | Our wholesale team replies within one working day. | Klaviyo → Flows → Wholesale enquiry → Email | 15.3 KB |
| 38 | `klaviyo/franchise-autoreply.html` | We have your SNH franchise enquiry | We read every enquiry and reply within a few working days. | Klaviyo → Flows → Franchise enquiry → Email | 13.7 KB |
| 39 | `klaviyo/referral-notify.html` | You're on the list for SNH referrals | Refer friends, both of you earn points. Coming soon. | Klaviyo → Flows → Referral notify → Email | 10.8 KB |
| 40 | `klaviyo/campaign-launch.html` | Just landed: the all-new RYSE range | Be first to try it. Limited launch stock. | Klaviyo → Campaigns → Create → Email → Template: SNH · New launch | 20.5 KB |
| 41 | `klaviyo/campaign-brand.html` | Brand of the month: Science in Sport | From the official SiS distributor in Sri Lanka. | Klaviyo → Campaigns → Create → Email → Template: SNH · Brand of the month | 15.0 KB |
| 42 | `klaviyo/campaign-sale.html` | Bundle week: save on our best stacks | Limited time. While stock lasts. | Klaviyo → Campaigns → Create → Email → Template: SNH · Sale | 18.3 KB |
| 43 | `klaviyo/campaign-newsletter.html` | Train smarter: 3 reads from SNH | Our team on what actually works. | Klaviyo → Campaigns → Create → Email → Template: SNH · Newsletter | 14.5 KB |
| 44 | `klaviyo/campaign-store.html` | This Saturday at SNH Nugegoda | Free samples, expert advice and member offers in store. | Klaviyo → Campaigns → Create → Email → Template: SNH · Store event | 13.6 KB |
