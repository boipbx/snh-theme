# ISO-XP stack discount: read-only check (1 Dec 2026)
Source: Admin GraphQL, read queries only (`discountNodes`, `automaticDiscountNode.events`, `orders`). Nothing was changed.

## The discount
| field | value |
|---|---|
| title | Applied Nutrition ISO-XP Protein & Creatine Stack |
| id | gid://shopify/DiscountAutomaticNode/1865650536702 |
| type | **Automatic, basic (amount off products)**, discount class PRODUCT. Not BXGY, not an app/function discount |
| status | ACTIVE |
| starts / ends | 2026-07-18 12:04 UTC (17:34 LK) / **no end date** |
| created / last edited | 2026-07-18 12:35 UTC / **2026-11-29 12:45 UTC** |
| combines with | nothing (product, order and shipping discounts all false) |
| usage count | 18 |
| created by | a native Shopify discount, so it was made by hand in Admin (not by an app). The API returns no event history, so the staff member isn't visible; Admin → Discounts → this discount → timeline may show it |

### Exact conditions, as configured
- **Applies to (eligible products):** only these 2:
  - APPLIED NUTRITION Creatine Monohydrate 50 Servings (`applied-nutrition-creatine-monohydrate`);
  - APPLIED NUTRITION Flavored Creatine Monohydrate 50 Servings (`applied-nutrition-flavoured-creatine-monohydrate`).
- **Minimum requirement:** quantity ≥ 2 of those eligible products, in any mix of the two.
- **Value:** Rs 2,000 fixed amount off, spread across the eligible items once per order (`appliesOnEachItem: false`). It is not Rs 2,000 per item.
- **ISO-XP is NOT a condition.** No ISO-XP product, and no collection, appears anywhere in the discount. A basic automatic discount can't require a *different* product; that needs a BXGY or bundle setup. So any cart with 2 creatine tubs gets Rs 2,000 off, with or without ISO-XP, and one ISO-XP plus one creatine does not qualify by itself.

## Orders that used it (all 7,184 orders since 18 Jul scanned)
18 orders used it. **16 had no ISO-XP line**, for Rs 32,000 in discounts in total (Rs 2,000 each).

| order | date | ISO-XP in order | discount (Rs) | payment | qualifying lines |
|---|---|---|---|---|---|
| SNH34856 | 2026-07-23 | no | 2,000 | paid | 2× Creatine |
| SNH34869 | 2026-07-23 | no | 2,000 | paid | 2× Flavored Creatine |
| SNH34871 | 2026-07-23 | no | 2,000 | paid | 2× Flavored Creatine |
| SNH34923 | 2026-07-24 | no | 2,000 | paid | 2× Flavored Creatine (+ L-Citrulline) |
| SNH35121 | 2026-07-28 | no | 2,000 | paid | 4× Flavored Creatine |
| SNH35546 | 2026-08-05 | no | 2,000 | paid | 2× Flavored Creatine (+ pre-workouts, ABE) |
| SNH35957 | 2026-08-14 | no | 2,000 | paid | 2× Flavored Creatine |
| SNH38841 | 2026-10-09 | no | 2,000 | paid | 2× Flavored Creatine |
| SNH38977 | 2026-10-11 | no | 2,000 | pending | 1× Flavored + 1× Creatine |
| SNH39550 | 2026-10-22 | no | 2,000 | paid | 2× Flavored Creatine |
| SNH40365 | 2026-11-05 | no | 2,000 | pending | 2× Creatine (+ SiS whey, magnesium, ashwagandha) |
| SNH40738 | 2026-11-11 | no | 2,000 | pending | 2× Flavored Creatine |
| SNH41014 | 2026-11-17 | no | 2,000 | paid | 4× Flavored Creatine |
| SNH41449 | 2026-11-26 | no | 2,000 | paid | 2× Flavored Creatine |
| SNH41643 | 2026-11-29 | no | 2,000 | paid | 1× Creatine + 1× Flavored (+ magnesium, hydro tabs) |
| **SNH41663** | 2026-11-29 | **no** | 2,000 | paid | 1× Creatine + 2× Flavored (+ BCAA, pre-workouts, ABE) |
| **Total without ISO-XP** | | | **32,000** | | 16 orders |

For comparison, the 2 orders that did include ISO-XP:
- SNH39429 (19 Oct): 1× ISO-XP, 1× Creatine, Rs 2,000.
- SNH40100 (31 Oct): 1× ISO-XP, 1× Flavored Creatine plus L-Carnitine, Rs 2,000.

## Notes
- The discount was last edited on 29 Nov at 12:45:03 UTC. SNH41663 was placed at 12:43:02 UTC, 2 minutes earlier, and SNH41643 at 08:27 UTC. Both were placed before the edit. The edit came right after SNH41663, possibly as a reaction to it; the API doesn't say what was changed. No order has used the discount since the edit.
- Some cart lines are split, for example "1× Flavored + 1× Flavored". That is usually two variants (flavours) of the same product, and they still count towards the minimum of 2.
- The order table holds only order numbers and product lines: no customer details.
