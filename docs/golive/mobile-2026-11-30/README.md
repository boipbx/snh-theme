# Mobile fix round (1 Dec 2026)
Phone tests use Playwright WebKit with the iPhone 13 profile (390x844, DPR 3, touch, mobile UA); desktop tests use Chromium at 1440. Everything was checked on www.sportsnutritionhub.lk. Screenshots: `before-*` / `after-*` (`-iphone`, `-1440`). Scripts are in `scripts/`.

## 1. Product fill
- **Before:** the product filled about 50% of the card image area on the phone (median of 10 Whey protein cards, 0/10 at 80% or more).
- **Cause:** the pack sat in an 82x62% box, and cut-outs carry an 18% built-in margin.
- **Fix:**
  - A square image box: 3–4% top, 83–84% tall.
  - Each clean file gets a measured scale and centring offset (`snippets/snh-clean-fit.liquid`, from `scripts/fitscale.py`: the solid product's bounding box). Its long side fills the box without ever leaving it.
  - Frame-only crops are measured against their own background.
  - On phones the flavours chip and + are compact and sit in the bottom band, under the box.
- **Result:** Whey protein on the phone: **10/10 cards at 80% or more, median 83%** (`scripts/fill.js`, overlays hidden, product box measured against white).
  - Overlays cover essentially no product pixels. One card measured 357 sampled pixels, the Nitrotech scoop beside the chip.
  - Creatine: 9/10. The one below is a frame-only crop whose photo has its own margins.
- **Product gallery:** the main image's pack fills about 88%. Quick view's thumbnail is scaled to match.

## 2. Email popup
- **Trigger (unchanged, verified on the phone):**
  - nothing at 10s;
  - nothing at 13s with 50% scroll;
  - opens after 25s plus 40% scroll;
  - never on the session's first product page.
- **Media:** the brand video (`snh-brand-loop.mp4`), muted, autoplay, loop, playsinline, preload metadata. The poster is a real frame of the clip (`snh-brand-poster.jpg`). The video stays invisible until it is actually playing, so a blocked autoplay shows the poster, never a frozen frame. Reduced motion: poster only. Nothing loads before the popup opens.
- **Phone:**
  - a 423px bottom sheet (50vh of 844, cap 52vh), no scrolling;
  - 16px top radius and a drag handle;
  - a 96px video strip with the 40px close inside it;
  - a 20px/800 headline;
  - a 14px benefit list with 6px gaps;
  - 48px email field and button;
  - consent on 2 lines at 12px;
  - a centred "No thanks".
- **Desktop:** the 560px two-column modal with the video playing.

## 3. Orange glow
- **Scope:** collection pages (including Bundle offers) and search results only. Other pages stay pure white.
- **Look:** a white base; top-right rgba(232,113,43,.16) and bottom-left rgba(255,170,110,.12), both fading out by 65%. Slow drift (54s / 60s, transform only), still on reduced motion, the same strength on phones. Cards stay white.
- **Fix:** the main collection section was painted white over the glow; it is now transparent on these pages.
- **Measured peak:** **#FCEFE7** on the phone, **#FCECE3** at 1440 (16–19 levels off white in green, 24–28 in blue).
- **Contrast at the peak:** body text 16:1, muted #6B6660 5.0:1 (pass 4.5:1).
