# Eyebrows removed (12 Dec rebuild)

Every small uppercase kicker above a heading that was taken out of the theme markup. "Text" is what the file printed (Liquid tags mean the text came from a section setting).

| # | File | Text |
|---|---|---|
| 1 | `sections/accordion-content.liquid` | {{ section.settings.subheading / escape }} |
| 2 | `sections/before-after-image.liquid` | {{ section.settings.subheading / escape }} |
| 3 | `sections/collection-list.liquid` | {{ section.settings.train_eyebrow / escape }} |
| 4 | `sections/collection-list.liquid` | {{ section.settings.well_eyebrow / escape }} |
| 5 | `sections/comparison-table.liquid` | {{ section.settings.subheading / escape }} |
| 6 | `sections/contact.liquid` | {{ section.settings.subheading / escape }} |
| 7 | `sections/custom-liquid.liquid` | {{ section.settings.subheading / escape }} |
| 8 | `sections/feature-chart.liquid` | {{ section.settings.subheading / escape }} |
| 9 | `sections/featured-collection.liquid` | {{ section.settings.subheading }} |
| 10 | `sections/main-customers-account.liquid` | Tier benefits |
| 11 | `sections/main-customers-account.liquid` | Good to know |
| 12 | `sections/main-customers-account.liquid` | Purchase history |
| 13 | `sections/main-customers-login.liquid` | (empty) |
| 14 | `sections/main-customers-login.liquid` | Account Recovery |
| 15 | `sections/main-not-found.liquid` | {{ section.settings.eyebrow / escape }} |
| 16 | `sections/main-product.liquid` | {{ section.settings.v2_details_eyebrow / escape }} |
| 17 | `sections/main-product.liquid` | (empty) |
| 18 | `sections/media-with-text.liquid` | {{ block.settings.subheading / escape }} |
| 19 | `sections/multi-column.liquid` | {{ section.settings.train_eyebrow / escape }} |
| 20 | `sections/multi-column.liquid` | {{ section.settings.well_eyebrow / escape }} |
| 21 | `sections/multiple-images-with-text.liquid` | {{ block.settings.subheading / escape }} |
| 22 | `sections/revealed-image-on-scroll.liquid` | {{ section.settings.subheading / escape }} |
| 23 | `sections/shopbygoal.liquid` | {{ section.settings.train_eyebrow / escape }} |
| 24 | `sections/shopbygoal.liquid` | {{ section.settings.well_eyebrow / escape }} |
| 25 | `sections/snh-account-addresses.liquid` | My account |
| 26 | `sections/snh-account-login.liquid` | Welcome back |
| 27 | `sections/snh-account-login.liquid` | Account recovery |
| 28 | `sections/snh-account-password.liquid` | SNH account |
| 29 | `sections/snh-account-register.liquid` | Join SNH Elite, it's free |
| 30 | `sections/snh-app-mock.liquid` | After sign-up · or Goals |
| 31 | `sections/snh-biz-cards.liquid` | {{ s.eyebrow / escape }} |
| 32 | `sections/snh-biz-copy.liquid` | {{ s.eyebrow / escape }} |
| 33 | `sections/snh-biz-form.liquid` | {{ s.eyebrow / escape }} |
| 34 | `sections/snh-biz-gallery.liquid` | {{ s.eyebrow / escape }} |
| 35 | `sections/snh-biz-hero.liquid` | {{ s.eyebrow / escape }} |
| 36 | `sections/snh-biz-products.liquid` | {{ s.eyebrow / escape }} |
| 37 | `sections/snh-biz-steps.liquid` | {{ s.eyebrow / escape }} |
| 38 | `sections/snh-biz-tiles.liquid` | {{ s.eyebrow / escape }} |
| 39 | `sections/snh-collection-tiles.liquid` | {{ s.eyebrow / escape }} |
| 40 | `sections/snh-contact.liquid` | {{ s.eyebrow / escape }} |
| 41 | `sections/snh-elite-page.liquid` | {{ s.eyebrow / escape }} |
| 42 | `sections/snh-elite-page.liquid` | How it works |
| 43 | `sections/snh-elite-page.liquid` | Tiers |
| 44 | `sections/snh-elite-page.liquid` | Work it out |
| 45 | `sections/snh-elite-page.liquid` | Perks |
| 46 | `sections/snh-elite-page.liquid` | Good to know |
| 47 | `sections/snh-elite.liquid` | {{ section.settings.eyebrow / escape }} |
| 48 | `sections/snh-email-capture.liquid` | {{ s.kicker / escape }} |
| 49 | `sections/snh-envelope-popup.liquid` | {{ section.settings.eyebrow }} |
| 50 | `sections/snh-faq-support.liquid` | {{ section.settings.eyebrow }} |
| 51 | `sections/snh-faq.liquid` | {{ section.settings.eyebrow / escape }} |
| 52 | `sections/snh-feature.liquid` | {{ s.eyebrow / escape }} |
| 53 | `sections/snh-goal-strip.liquid` | {{ section.settings.label / escape }} |
| 54 | `sections/snh-grow.liquid` | {{ s.eyebrow / escape }} |
| 55 | `sections/snh-grow.liquid` | {{ b.settings.eyebrow / escape }} |
| 56 | `sections/snh-guides.liquid` | {{ section.settings.label / escape }} |
| 57 | `sections/snh-header.liquid` | {{ b.settings[pe] / escape }} |
| 58 | `sections/snh-header.liquid` | {{ p.settings.eyebrow / escape }} |
| 59 | `sections/snh-header.liquid` | {{ b.settings[pe] / escape }} |
| 60 | `sections/snh-hero-slider.liquid` | {{ b.settings.eyebrow / escape }} |
| 61 | `sections/snh-instagram.liquid` | @{{ handle }} |
| 62 | `sections/snh-onboarding-prompt.liquid` | {{ s.eyebrow / escape }} |
| 63 | `sections/snh-page.liquid` | {{ section.settings.eyebrow / escape }} |
| 64 | `sections/snh-partner.liquid` | {{ s.eyebrow / escape }} |
| 65 | `sections/snh-performance-quiz.liquid` | {{ kicker_text }} |
| 66 | `sections/snh-promise-proof.liquid` | {{ section.settings.eyebrow }} |
| 67 | `sections/snh-quiz-band.liquid` | Free · about 60 seconds |
| 68 | `sections/snh-quiz-band.liquid` | Free with {% render 'snh-elite-mark' %} |
| 69 | `sections/snh-shop-by-goal.liquid` | {{ section.settings.eyebrow / escape }} |
| 70 | `sections/snh-shop-the-look.liquid` | {{ section.settings.eyebrow / escape }} |
| 71 | `sections/snh-shop-the-look.liquid` | {{ p.vendor / escape }} |
| 72 | `sections/snh-sis-slider.liquid` | {{ b.settings.eyebrow / escape }} |
| 73 | `sections/snh-sis-slider.liquid` | {{ b.settings.eyebrow / escape }} |
| 74 | `sections/snh-sis-slider.liquid` | {{ b.settings.eyebrow / escape }} |
| 75 | `sections/snh-sis-slider.liquid` | {{ section.settings.strip_title / escape }} |
| 76 | `sections/snh-steps.liquid` | {{ s.eyebrow / escape }} |
| 77 | `sections/snh-tiktok.liquid` | @{{ handle }} |
| 78 | `sections/snh-why-us.liquid` | {{ section.settings.eyebrow / escape }} |
| 79 | `sections/specification-table.liquid` | {{ section.settings.subheading / escape }} |
| 80 | `sections/ss-header-4.liquid` | {{ block.settings.badge }} |
| 81 | `sections/ss-header-4.liquid` | Popular now |
| 82 | `sections/ss-header-4.liquid` | Popular now at SNH |
| 83 | `sections/ss-slider-2-pro.liquid` | {{ clean_eyebrow }} |
| 84 | `sections/tabs.liquid` | {{ section.settings.subheading / escape }} |
| 85 | `sections/timeline.liquid` | {{- block.settings.subheading -}} |
| 86 | `snippets/section-header.liquid` | {{- subheading / escape -}} |
| 87 | `snippets/snh-account-dashboard.liquid` | My account |
| 88 | `snippets/snh-app-active.liquid` | Active order |
| 89 | `snippets/snh-app-bundle-card.liquid` | Now in a bundle |
| 90 | `snippets/snh-app-goals.liquid` | Goals |
| 91 | `snippets/snh-app-goals.liquid` | From the homepage quiz |
| 92 | `snippets/snh-app-goals.liquid` | Your goal |
| 93 | `snippets/snh-app-goals.liquid` | 13 quick taps · about 2 minutes |
| 94 | `snippets/snh-app-orders.liquid` | Purchase history |
| 95 | `snippets/snh-app-profile.liquid` | Profile |
| 96 | `snippets/snh-app-promos.liquid` | 60 seconds · free |
| 97 | `snippets/snh-app-rewards.liquid` | Rewards |
| 98 | `snippets/snh-app-tierjourney.liquid` | {% if cur == 3 %}Your tier{% else %}Your next tier{% endif %} |
| 99 | `snippets/snh-article-tile.liquid` | Guide · {{ mins }} min read |
| 100 | `snippets/snh-careers-roles.liquid` | Open roles |
| 101 | `snippets/snh-elite-reward.liquid` | Rewards |
| 102 | `snippets/snh-onboarding-quiz.liquid` | Your stack is mixing |
| 103 | `snippets/snh-onboarding-quiz.liquid` | Your plan |
| 104 | `snippets/snh-v2-head.liquid` | {{ s.eyebrow / escape }} |
| 105 | `sections/instafeed-modern.liquid` | {{ section.settings.eyebrow / escape }} |
| 106 | `sections/main-collection.liquid` | {{ collection.products_count }} {% if collection.products_count == 1 %}product{% else %}products{% endif %} |
| 107 | `sections/main-collection.liquid` | {{ collection.products_count }} {% if collection.products_count == 1 %}product{% else %}products{% endif %} |
| 108 | `sections/snh-app-band.liquid` | {{ section.settings.eyebrow / escape }} |
| 109 | `sections/snh-product-details.liquid` | {{ section.settings.eyebrow / escape }} |
| 110 | `sections/snh-product-recs.liquid` | {{ section.settings.eyebrow / escape }} |
