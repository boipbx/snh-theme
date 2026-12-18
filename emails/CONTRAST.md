# Text contrast (light and Gmail iOS dark simulation, 375px)

Written by `node shots.js after`. 59 emails, 2506 text pieces measured (each element with its own visible text, in both renders). Rule: 7:1 (WCAG AAA) for every piece of text. The simulation follows the rule measured on a real iPhone (see shots.js and DECISIONS-V2.md D32).

Lowest ratio of non-orange text: light 8.32:1, Gmail dark simulation 7.57:1.

**Every non-orange piece of text reaches 7:1 in both renders.**

## Orange text (74 pieces)

Orange #E8551E is the brand accent the brief asks for on key figures (order total, points). Its own lightness caps it at about 3.7:1 on white and 5.7:1 on pure black, so it cannot reach 7:1 on any background. It is used only large and bold (key figures 20–40px, step numbers 30px, live headline words 30–34px) and checked for that. To make every figure 7:1 instead, set the figures to ink (one change in lib/modules.js).

| email | render | text | background | ratio | px | weight |
|---|---|---|---|---|---|---|
| order-confirmation | light | Rs 40,498 | #F4F1EC | 3.24 | 20 | 800 |
| order-confirmation | light | +1,214 SNH Elite points | #F4F1EC | 3.24 | 22 | 800 |
| order-confirmation | gsim | Rs 40,498 | #2C2926 | 3.96 | 20 | 800 |
| order-confirmation | gsim | +1,214 SNH Elite points | #2C2926 | 3.96 | 22 | 800 |
| order-edited | light | Rs 40,498 | #F4F1EC | 3.24 | 20 | 800 |
| order-edited | gsim | Rs 40,498 | #2C2926 | 3.96 | 20 | 800 |
| draft-order-invoice | light | Rs 40,498 | #F4F1EC | 3.24 | 20 | 800 |
| draft-order-invoice | gsim | Rs 40,498 | #2C2926 | 3.96 | 20 | 800 |
| welcome-2 | light | 2,180 | #F4F1EC | 3.24 | 40 | 800 |
| welcome-2 | light | 1 | #FFFFFF | 3.65 | 30 | 800 |
| welcome-2 | light | 2 | #FFFFFF | 3.65 | 30 | 800 |
| welcome-2 | light | 3 | #FFFFFF | 3.65 | 30 | 800 |
| welcome-2 | gsim | 2,180 | #2C2926 | 3.96 | 40 | 800 |
| welcome-2 | gsim | 1 | #212121 | 4.41 | 30 | 800 |
| welcome-2 | gsim | 2 | #212121 | 4.41 | 30 | 800 |
| welcome-2 | gsim | 3 | #212121 | 4.41 | 30 | 800 |
| quiz-plan | light | upper / lower | #FFFFFF | 3.65 | 30 | 800 |
| quiz-plan | gsim | upper / lower | #212121 | 4.41 | 30 | 800 |
| quiz-checkin | light | 1 | #FFFFFF | 3.65 | 30 | 800 |
| quiz-checkin | light | 2 | #FFFFFF | 3.65 | 30 | 800 |
| quiz-checkin | gsim | 1 | #212121 | 4.41 | 30 | 800 |
| quiz-checkin | gsim | 2 | #212121 | 4.41 | 30 | 800 |
| popup-code | light | your first order | #FFFFFF | 3.65 | 30 | 800 |
| popup-code | gsim | your first order | #212121 | 4.41 | 30 | 800 |
| checkout-1 | light | Rs 40,498 | #F4F1EC | 3.24 | 20 | 800 |
| checkout-1 | gsim | Rs 40,498 | #2C2926 | 3.96 | 20 | 800 |
| post-thanks | light | 2,180 | #F4F1EC | 3.24 | 40 | 800 |
| post-thanks | gsim | 2,180 | #2C2926 | 3.96 | 40 | 800 |
| howto-protein | light | 1 | #FFFFFF | 3.65 | 30 | 800 |
| howto-protein | light | 2 | #FFFFFF | 3.65 | 30 | 800 |
| howto-protein | light | 3 | #FFFFFF | 3.65 | 30 | 800 |
| howto-protein | gsim | 1 | #212121 | 4.41 | 30 | 800 |
| howto-protein | gsim | 2 | #212121 | 4.41 | 30 | 800 |
| howto-protein | gsim | 3 | #212121 | 4.41 | 30 | 800 |
| howto-creatine | light | 1 | #FFFFFF | 3.65 | 30 | 800 |
| howto-creatine | light | 2 | #FFFFFF | 3.65 | 30 | 800 |
| howto-creatine | light | 3 | #FFFFFF | 3.65 | 30 | 800 |
| howto-creatine | gsim | 1 | #212121 | 4.41 | 30 | 800 |
| howto-creatine | gsim | 2 | #212121 | 4.41 | 30 | 800 |
| howto-creatine | gsim | 3 | #212121 | 4.41 | 30 | 800 |
| howto-preworkout | light | 1 | #FFFFFF | 3.65 | 30 | 800 |
| howto-preworkout | light | 2 | #FFFFFF | 3.65 | 30 | 800 |
| howto-preworkout | light | 3 | #FFFFFF | 3.65 | 30 | 800 |
| howto-preworkout | gsim | 1 | #212121 | 4.41 | 30 | 800 |
| howto-preworkout | gsim | 2 | #212121 | 4.41 | 30 | 800 |
| howto-preworkout | gsim | 3 | #212121 | 4.41 | 30 | 800 |
| howto-hydration | light | 1 | #FFFFFF | 3.65 | 30 | 800 |
| howto-hydration | light | 2 | #FFFFFF | 3.65 | 30 | 800 |
| howto-hydration | light | 3 | #FFFFFF | 3.65 | 30 | 800 |
| howto-hydration | gsim | 1 | #212121 | 4.41 | 30 | 800 |
| howto-hydration | gsim | 2 | #212121 | 4.41 | 30 | 800 |
| howto-hydration | gsim | 3 | #212121 | 4.41 | 30 | 800 |
| elite-statement | light | 2,180 | #F4F1EC | 3.24 | 40 | 800 |
| elite-statement | gsim | 2,180 | #2C2926 | 3.96 | 40 | 800 |
| elite-upgrade-silver | light | 2,180 | #F4F1EC | 3.24 | 40 | 800 |
| elite-upgrade-silver | gsim | 2,180 | #2C2926 | 3.96 | 40 | 800 |
| elite-upgrade-gold | light | 12,480 | #F4F1EC | 3.24 | 40 | 800 |
| elite-upgrade-gold | gsim | 12,480 | #2C2926 | 3.96 | 40 | 800 |
| elite-close-tier | light | So close | #FFFFFF | 3.65 | 30 | 800 |
| elite-close-tier | light | 2,180 | #F4F1EC | 3.24 | 40 | 800 |
| elite-close-tier | gsim | So close | #212121 | 4.41 | 30 | 800 |
| elite-close-tier | gsim | 2,180 | #2C2926 | 3.96 | 40 | 800 |
| elite-reward-ready | light | 2,180 | #F4F1EC | 3.24 | 40 | 800 |
| elite-reward-ready | gsim | 2,180 | #2C2926 | 3.96 | 40 | 800 |
| elite-expiring | light | 2,180 | #F4F1EC | 3.24 | 40 | 800 |
| elite-expiring | gsim | 2,180 | #2C2926 | 3.96 | 40 | 800 |
| elite-birthday | light | your birthday | #FFFFFF | 3.65 | 30 | 800 |
| elite-birthday | gsim | your birthday | #212121 | 4.41 | 30 | 800 |
| wholesale-autoreply | light | 1 | #FFFFFF | 3.65 | 30 | 800 |
| wholesale-autoreply | light | 2 | #FFFFFF | 3.65 | 30 | 800 |
| wholesale-autoreply | light | 3 | #FFFFFF | 3.65 | 30 | 800 |
| wholesale-autoreply | gsim | 1 | #212121 | 4.41 | 30 | 800 |
| wholesale-autoreply | gsim | 2 | #212121 | 4.41 | 30 | 800 |
| wholesale-autoreply | gsim | 3 | #212121 | 4.41 | 30 | 800 |
