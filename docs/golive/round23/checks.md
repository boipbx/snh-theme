# Round 23: checks and figures

Live at `4c0b625` on `feat/round16-blog-bundles`. Switch-on commit `4043eed`. Rollback point for the round: `d11d560`.

## Shop the look (one block on the site: homepage, RYSE)

| Width | Layout | Photo | Cards | Gap photo to cards |
|---|---|---|---|---|
| 360, 390, 430 | Photo, then one scrolling row | 320, 350, 390 square | 147, 161, 179 wide | stacked |
| 768 | Photo, then one scrolling row | 728 square | 200 wide | stacked |
| 990 | Photo left, 2 by 2 right | 532 square | 191 by 260, 12px apart | 24px |
| 1100 | Photo left, 2 by 2 right | 628 square | 176 by 306, 16px apart | 24px |
| 1160 | Photo left, 2 by 2 right | 658 square | 191 by 321, 16px apart | 24px |
| 1280, 1440, 1920 | Photo left, 2 by 2 right | 718 square | 221 by 351, 16px apart | 24px |

At every width: nothing overlaps the photo, the cards column is exactly as tall as the photo, no sideways scroll.

## Points figures (existing calculation: order total x tier rate, rounded down)

| Basket | Total | Rate | Expected | Shown |
|---|---|---|---|---|
| AN Creatine 50 servings, offer line (basket after the swap) | Rs 15,999 | 3% (signed out) | 479 | 479 |
| Strength & Skin Duo Bundle | Rs 15,999 | 3% | 479 | 479 |
| Bundle x 2 (free delivery crossed) | Rs 31,998 | 3% | 959 | 959 |
| AN Creatine + Creatine 3000 capsules, offer line | Rs 21,498 | 3% | 644 | 644 |
| Bundle + Creatine 3000 capsules | Rs 21,498 | 3% | 644 | 644 |
| AN Creatine alone | Rs 8,499 | 3% | 254 | 254 |
| Bundle, signed-in mock (Gold) | Rs 15,999 | 10% | 1,599 | 1,599 |

## Phone basket

| Width | Panel | Strip left | Close by strip tap, swipe, X, back, Escape |
|---|---|---|---|
| 360 | 316px | 44px | all close, same page, scroll kept |
| 390 | 343px | 47px | all close, same page, scroll kept (also on live) |
| 430 | 378px | 52px | all close, same page, scroll kept |

## Layout shift on live (no parameter)

Homepage 0.000 to 0.004 on phones, 0.036 at 768, 0.023 at 1440. Collections 0.000 on phones, up to 0.009 at 1440. Product page 0.002. Basket page 0.000 at 360, 390, 430 and 768. Search 0.000 on phones, 0.016 at 1440 (see R23.20 for the intermittent older shift).
