/* SNH cart (Round 11): one renderer for the cart drawer (sections/cart-drawer) and the cart page (sections/main-cart).
   Renders from /cart.js JSON (the first paint uses the cart JSON printed by snippets/snh-cart-cfg), so it re-renders
   instantly on every change and can be tested with a mocked /cart.js.
   - free-delivery bar (unlocked state; within the tolerance the bar hides, as in your old drawer)
   - auto-discount banner (cart-level and line discounts by title)
   - lines: pack shot, brand, name, variant, subscription label, saving tags (Bundle saving / Member price / the
     discount), qty stepper, remove, line price + compare-at (from /products/<handle>.js, cached)
   - suggestions (Round 12, Theme settings → SNH cart suggestions), decided on every render:
       gap ≤ max(Rs 3,000, 25% of subtotal) → "Close the gap": priced gap … gap + Rs 1,500, cheapest first;
       bigger gap (or unlocked) → add-ons under min(Rs 2,000, 15% of subtotal), "Cart add-ons" collection first,
       else recommendations; plus one complementary item (pair rules) under 20% of subtotal. Never in-cart, sold
       out or priced ≥ the subtotal; at most 3 in the drawer. The decision path is in data-cart-decision (JSON).
   - bundle offer (an in-cart product is in a bundle_N offer) as one collapsed row · picks only in the empty basket
   - one footer (drawer + page): savings, total, points (one line), Secure checkout (button[name=checkout], so the
     Koko router still intercepts it), Koko 3× with the logo, payment logos (Visa, Mastercard, Amex, Koko, COD)
   Page mode adds what sections/main-cart asks for (offers, tier progress, empty-state plan CTA).
   Never adds anything by itself; every add is a shopper's tap. */
(function () {
  if (window.__snhCart) return;
  window.__snhCart = true;
  var root = (window.Shopify && Shopify.routes && Shopify.routes.root) || '/';
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var LOW = /\b(bar|bars|snack|chips|crisps|cookie|wafer|gel|gels|chew|shaker|bottle|drink|rtd|sachet|tablets?)\b/i;
  var productCache = {}, listCache = {};
  function $(s, el) { return (el || document).querySelector(s); }
  function $$(s, el) { return [].slice.call((el || document).querySelectorAll(s)); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function rs(cents) { return 'Rs ' + Math.round(Number(cents || 0) / 100).toLocaleString('en-US'); }
  function rsUp(cents) { return 'Rs ' + Math.max(0, Math.ceil(Number(cents || 0) / 100)).toLocaleString('en-US'); }
  // R19: same-origin /cdn/shop/ URL so snh-v2.js can read the pixels (data-v2-lift crops SNH's framed packshots)
  function img(url, w) { if (!url) return ''; url = typeof url === 'string' ? url : (url.src || url.url || ''); url = url.replace(/^(https?:)?\/\/cdn\.shopify\.com\/s\/files\/\d+\/\d+\/\d+\/\d+\//, '/cdn/shop/'); return url + (url.indexOf('?') > -1 ? '&' : '?') + 'width=' + w; }
  function shortTitle(t, v) { if (!v) return t; var re = new RegExp('^' + v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( NUTRITION)?\\s+', 'i'); return t.replace(re, '') || t; }
  function framed(u) { return /sportsnutritionhub|snh-frame/i.test(u || ''); }
  /* R21: the one product card, compact (same classes as snippets/snh-v2-card → assets/snh-card21.css). Order: image,
     name (brand bold), rating line (filled from /products/<h>?view=snh-clean only when the product has real reviews),
     price, a labelled Add button. On when <html class="r21">. */
  var R21 = document.documentElement.classList.contains('r21');
  /* Round 23: read when used (the class is on <html> from the first byte) */
  function R23() { return document.documentElement.classList.contains('r23'); }
  var prodSync = {};   // handle → product.js once it has loaded (for a bundle line's own picture, without a flash)
  var OK23 = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function isBundle(it) { return /bundle/i.test(it.product_type || ''); }
  function fileKey(u) { return String(u || '').split('?')[0].split('/').pop().replace(/_\d+x\d*(?=\.)/, ''); }
  /* a bundle's own picture: its featured image, unless that is only one of its variants' / components' pack shots
     (then the two pack shots are shown side by side) */
  function bundlePic(p) {
    if (!p) return null;
    var feat = typeof p.featured_image === 'string' ? p.featured_image : (p.featured_image && p.featured_image.src) || '';
    var own = feat && !(p.variants || []).some(function (v) { return v.featured_image && fileKey(v.featured_image.src) === fileKey(feat); });
    var M = window.SNHBundleMap, comps = [];
    if (M && M.b[p.id]) { var bv = M.b[p.id][2][0]; (bv ? bv[1] : []).forEach(function (c) { var m = M.c[c[0]]; if (m && m[3]) comps.push(m[3]); }); }
    if (own && comps.some(function (c) { return fileKey(c) === fileKey(feat); })) own = false;
    if (own) return { one: feat };
    if (comps.length >= 2) return { pair: comps.slice(0, 2) };
    return feat ? { one: feat } : null;
  }
  function bundlePicHtml(pic) {
    if (!pic) return '';
    if (pic.one) return '<img src="' + esc(img(pic.one, 240)) + '" alt="" width="88" height="88" loading="eager" decoding="async">';
    return pic.pair.map(function (u) { return '<img src="' + esc(img(u, 160)) + '" alt="" width="40" height="40" loading="eager" decoding="async">'; }).join('');
  }
  var BN = { 'raw': 'RAW Nutrition', 'science in sport': 'Science in Sport', 'sports nutrition hub (snh)': 'Sports Nutrition Hub', 'myprotein': 'Myprotein', 'healthspan elite': 'Healthspan Elite', 'vitabiotics': 'Vitabiotics', 'revive': 'Revive', 'surge': 'Surge', 'ryse': 'RYSE', 'redcon1': 'REDCON1', 'ehplabs': 'EHPlabs', 'phd': 'PhD', 'muscletech': 'MuscleTech' };
  function bname(v) { return BN[String(v || '').toLowerCase().trim()] || v || ''; }
  /* Round 22 Part 5: one way to write a product name everywhere a script builds it (search panel, menus): the proper
     brand name in bold, then the product name with the brand it already starts with removed. */
  function nameHtml(title, vendor) {
    var b = bname(vendor), t = String(title || ''), v = String(vendor || ''), c = [v, b, v + ' nutrition', b.split(' ')[0], /science in sport/i.test(v) ? 'sis' : '', /trace minerals/i.test(v) ? 'trace' : '', /sports nutrition hub/i.test(v) ? 'snh' : ''];
    for (var n = 0; n < 2; n++) { var best = ''; c.forEach(function (x) { x = String(x).toLowerCase().trim(); if (x.length >= 2 && t.toLowerCase().indexOf(x + ' ') === 0 && x.length > best.length) best = x; }); if (!best) break; t = t.slice(best.length).replace(/^\s+/, ''); }
    return (b ? '<b>' + esc(b) + '</b> ' : '') + esc(t);
  }
  function card21(p, why, addAttr) {
    var h = p.handle || String(p.url || '').split('/products/')[1] || '', multi = p.multi || (p.nv > 1);
    var rest = shortTitle(p.title, p.vendor).replace(/^(sis|trace|snh)\s+/i, function (m) { var v = String(p.vendor || '').toLowerCase(); return /science in sport|trace minerals|sports nutrition hub/.test(v) ? '' : m; });
    return '<li class="ssug ssug--r21"><div class="pc21 pc21--sm"><a class="pc21__media' + (framed(p.image) ? ' is-framedbox' : '') + '" href="' + esc(p.url) + '" tabindex="-1" aria-label="' + esc(p.title) + '">' +
      (p.image ? '<img class="pc21__img' + (framed(p.image) ? ' is-framed' : '') + '" src="' + esc(img(p.image, 300)) + '" alt="" width="150" height="150" loading="lazy" data-clean-h="' + esc(h) + '" data-clean-v="' + (p.vid || '') + '" data-card21>' : '') + '</a>' +
      '<div class="pc21__body"><p class="pc21__name"><a href="' + esc(p.url) + '">' + (p.vendor ? '<b>' + esc(bname(p.vendor)) + '</b> ' : '') + esc(rest) + '</a></p>' +
      '<p class="pc21__meta" data-card21-meta>' + (why ? '<span class="pc21__opt pc21__why">' + esc(why) + '</span>' : '') + '</p>' +
      '<div class="pc21__foot"><p class="pc21__price"><span class="pc21__now">' + rs(p.price) + '</span></p>' +
      (multi ? '<button type="button" class="pc21__add" data-v2-pick="' + esc(h) + '" aria-haspopup="dialog" aria-label="Add ' + esc(p.title) + ': choose options">Add</button>'
             : '<button type="button" class="pc21__add" ' + addAttr + '="' + p.vid + '" aria-label="Add ' + esc(p.title) + ' to basket, ' + rs(p.price) + '">Add</button>') + '</div></div></div></li>';
  }
  var cmpSync = {};
  function cents(p) { return typeof p === 'string' ? Math.round(parseFloat(p) * 100) : Number(p || 0); }
  function json(url) { return fetch(url, { headers: { Accept: 'application/json' } }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  var icons = {
    truck: '<svg viewBox="0 0 24 24" fill="none"><path d="M3 6.5h11v10H3zM14 9.5h4l3 3v4h-7" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="1.8" stroke="currentColor" stroke-width="1.8"/><circle cx="17" cy="17.5" r="1.8" stroke="currentColor" stroke-width="1.8"/></svg>',
    check: '<svg viewBox="0 0 24 24" fill="none"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    tag: '<svg viewBox="0 0 24 24" fill="none"><path d="M3.5 12.5v-8h8l9 9-8 8-9-9Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8" cy="8" r="1.4" fill="currentColor"/></svg>',
    bolt: '<svg viewBox="0 0 24 24" fill="none"><path d="m13 2-9 12h8l-1 8 9-12h-8l1-8Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none"><rect x="4.5" y="10" width="15" height="10.5" rx="2" stroke="currentColor" stroke-width="1.8"/><path d="M8 10V7.5a4 4 0 0 1 8 0V10" stroke="currentColor" stroke-width="1.8"/></svg>',
    trash: '<svg viewBox="0 0 24 24" fill="none"><path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 24 24"><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" fill="currentColor"/></svg>',
    shield: '<svg viewBox="0 0 24 24" fill="none"><path d="M12 3 5 6v5c0 4.4 3 8.3 7 9.5 4-1.2 7-5.1 7-9.5V6l-7-3Z" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/><path d="m9 12 2 2 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  function Cart(el) {
    this.el = el;
    this.mode = el.getAttribute('data-mode') || 'drawer';
    try { this.cfg = JSON.parse($('[data-cart-cfg]', el).textContent); } catch (e) { this.cfg = {}; }
    try { this.cart = JSON.parse($('[data-cart-initial]', el).textContent); } catch (e) { this.cart = null; }
    try { this.reco = JSON.parse($('[data-cart-reco]', el).textContent); } catch (e) { this.reco = {}; }
    this.body = $('[data-cart-body]', el);
    this.foot = $('[data-cart-foot]', el);
    this.busy = false;
    var self = this;
    // Post-launch: the cart page's fixed summary bar (phones) reserves exactly its own height below the content
    if (this.foot && el.getAttribute('data-mode') === 'page' && window.ResizeObserver) {
      var scp = el.closest('.scp');
      if (scp) new ResizeObserver(function () { scp.style.setProperty('--scp-foot-h', (self.foot.hidden ? 0 : self.foot.offsetHeight) + 'px'); }).observe(this.foot);
    }
    el.addEventListener('click', function (e) { self.click(e); });
    if (this.cart) this.render(this.cart);
    else this.refresh();
  }
  Cart.prototype.refresh = function () {
    var self = this;
    return json(root + 'cart.js').then(function (c) { self.render(c); return c; });
  };

  /* ---------- render ---------- */
  Cart.prototype.render = function (cart) {
    var self = this, c = this.cfg;
    this.cart = cart;
    /* Round 23: compare-at prices known at page load (cfg.cmp, from Liquid) or from an earlier product fetch are applied
       before the first paint, so the crossed-out price and the Savings row never arrive late and move the page */
    if (R23()) { var cm23 = c.cmp || {}; cart.items.forEach(function (it) { var u = cmpSync[it.variant_id] || cm23[it.variant_id]; if (u && !it.__cmp && u * it.quantity > it.final_line_price) it.__cmp = u * it.quantity; }); }
    $$('[data-cart-count]', this.el.closest('section, x-drawer') || this.el).forEach(function (n) { n.textContent = cart.item_count; });
    if (!cart.item_count) {
      this.body.innerHTML = '<div class="scd__empty"><p class="scd__empty-h">Your basket is empty</p><p>Add your favourites and they\'ll appear here instantly.</p>' +
        '<div class="scd__empty-cta"><a class="v-btn v-btn--accent" href="' + esc(c.shop) + '"><span>Start shopping</span></a><a class="v-btn v-btn--line" href="' + esc(c.plan) + '"><span>Build your plan</span></a></div></div>' +
        '<section class="scd__block snh-reco" data-snh-reco="empty" data-limit="' + (this.mode === 'page' ? 4 : 3) + '" data-heading="Picked for you"' + (this.mode === 'page' ? ' data-hold style="min-height:' + (R21 ? (innerWidth >= 1024 ? 302 : 332) : (innerWidth >= 1024 ? 248 : 300)) + 'px"' : ' hidden') + '></section>' +
        '<section class="scd__block" data-cart-picks></section>';
      this.foot.hidden = true;
      var eb = $('[data-cart-bar]', this.el); if (eb) { var cc0 = $('.scd__cc', eb); eb.innerHTML = ''; if (cc0) this.el.appendChild(cc0); } this.__pct = 0;
      this.el.removeAttribute('data-cart-decision'); this.__unl = false; this.__pts = null;
      if (this.mode === 'page') this.pageExtras(cart);
      this.picks(cart);
      // Round 14: the shared engine for the empty basket; the bestseller picks stay as the fallback
      var rw = $('[data-snh-reco="empty"]', this.el), pk = $('[data-cart-picks]', this.el);
      if (rw) { if (pk && rw.hasAttribute('data-hold')) pk.hidden = true; rw.addEventListener('snh-reco:render', function () { if (pk) pk.hidden = true; }); widget(rw); }
      this.emit('render', cart);
      return;
    }
    this.foot.hidden = false;
    var gap = c.threshold - cart.total_price, waived = gap > 0 && gap <= c.tolerance, unlocked = gap <= 0 || waived;
    var pct = unlocked ? 100 : Math.max(4, Math.min(100, Math.round(cart.total_price / c.threshold * 100)));
    // discounts: cart-level applications + line discounts, by title
    var disc = {};
    (cart.cart_level_discount_applications || []).forEach(function (d) { disc[d.title] = (disc[d.title] || 0) + Number(d.total_allocated_amount || 0); });
    cart.items.forEach(function (it) { (it.line_level_discount_allocations || []).forEach(function (a) { var t = a.discount_application && a.discount_application.title || 'Discount'; disc[t] = (disc[t] || 0) + Number(a.amount || 0); }); });
    var dkeys = Object.keys(disc).filter(function (k) { return disc[k] > 0; });
    /* 26 Nov: no discount banner: each discount shows once, as a green line in the totals (summary) */
    var lines = '<ul class="slines" role="list">' + cart.items.map(function (it, i) { return self.line(it, i + 1); }).join('') + '</ul>';
    this.body.innerHTML = lines + '<section class="scd__block" data-cart-sugg hidden></section>';
    this.freeBar(pct, unlocked, gap);
    var won = R23() && this.win(cart);
    if (R23() && !won && this.__unl === false && unlocked && this.visible()) this.celebrate('<b>Free delivery unlocked</b>', 'Free delivery unlocked', 3600, false);
    this.__unl = unlocked;
    this.summary(cart, disc);
    this.enrich(cart);
    this.__lastCart = cart;
    this.__upsellP = this.upsell(cart);   // 27 Nov: per-item bundle upsell (replaces "Make it a bundle" + the bundle card)
    this.suggest(cart);
    if (this.mode === 'page') this.pageExtras(cart);
    this.emit('render', cart);
  };

  /* 27 Nov: the ONE free-delivery tracker (drawer + cart page). Copy: "Rs 1,002 away from free delivery" / a green
     check + "Free delivery unlocked". 8px bar, orange gradient fill that moves .6s, a 16px truck at the tip that rides
     with it; at 100 % the fill turns green, the truck becomes a check, and one soft sheen crosses the bar on the first
     unlock of the session only. Removing items animates it back down. Under it: one muted click & collect line. */
  var TRUCK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 6.5h11v10H3zM14 9.5h4l3 3v4h-7" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="7" cy="17.5" r="1.8" fill="#fff" stroke="currentColor" stroke-width="2"/><circle cx="17" cy="17.5" r="1.8" fill="#fff" stroke="currentColor" stroke-width="2"/></svg>';
  var CHECK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  Cart.prototype.freeBar = function (pct, unlocked, gap) {
    var pb = $('[data-cart-bar]', this.el); if (!pb) return;
    var box = $('.sfree', pb), fresh23 = false;
    if (!box) {
      fresh23 = R23() && this.mode === 'page';
      pb.innerHTML = '<div class="sfree" role="status" aria-live="polite"><p class="sfree__t"></p><div class="sfree__bar"><i class="sfree__fill" style="width:0%"></i><span class="sfree__tip" style="left:0%"></span></div></div>';
      box = $('.sfree', pb);
    }
    var cc = $('.scd__cc', this.el) || $('[data-cart-cc]', this.el.closest('section') || document);
    if (cc && cc.parentNode !== pb) pb.appendChild(cc);
    var was = box.classList.contains('is-on');
    box.classList.toggle('is-on', unlocked);
    $('.sfree__t', box).innerHTML = unlocked ? '<span class="sfree__ok">' + CHECK + '</span><b>Free delivery unlocked</b>' : '<span><b>' + rsUp(gap) + '</b> away from free delivery</span>';
    var tip = $('.sfree__tip', box), fill = $('.sfree__fill', box);
    tip.innerHTML = unlocked ? CHECK : TRUCK;
    /* Round 23: on the basket page the bar is drawn at its value on the first paint (a marker sliding in on load counted
       as page movement); later changes still animate */
    if (fresh23) { fill.style.transition = tip.style.transition = 'none'; fill.style.width = pct + '%'; tip.style.left = pct + '%'; setTimeout(function () { fill.style.transition = tip.style.transition = ''; }, 80); }
    else requestAnimationFrame(function () { fill.style.width = pct + '%'; tip.style.left = pct + '%'; });
    if (unlocked && !was) {
      var first = false; try { first = !sessionStorage.getItem('snh_free_sheen'); sessionStorage.setItem('snh_free_sheen', '1'); } catch (e) {}
      if (first && !reduce) { box.classList.remove('is-sheen'); void box.offsetWidth; box.classList.add('is-sheen'); setTimeout(function () { box.classList.remove('is-sheen'); }, 1600); }
    }
  };

  /* 27 Nov: BUNDLE UPSELL. For each basket line that is a component of an active bundle (custom.in_bundles is written
     from the same components; assets/snh-bundle-map.js lists every bundle variant's components), work out what is
     missing and show ONE compact row under that line: [thumbnail] "Add SNH 2.0 Shaker (Black) and save Rs 1,999" + Add,
     and "Switches you to Creatine Starter Pack" under it. Saving = the bundle variant's compare-at minus its price, read
     live from /products/<bundle>.js (no compare-at → no offer). Best saving per line, at most 2 offers per basket.
     Add (Cart AJAX only): add the bundle variant, then lower each covered component line by its quantity
     (/cart/add.js, then /cart/change.js). The basket line's own variant must be in the bundle variant (clean mapping);
     when only the missing item's colour / flavour varies, the first in-stock one is used and named in the row. When the
     line's product is in a bundle but not this variant, Add opens the bundle's quick view instead (no swap). */
  var mapP = null;
  function bundleMap() {
    if (window.SNHBundleMap) return Promise.resolve(window.SNHBundleMap);
    if (mapP) return mapP;
    var src = (window.SNHCartAssets && SNHCartAssets.bundleMap) || ($('script[data-bundle-map-src]') || {}).getAttribute && $('script[data-bundle-map-src]').getAttribute('data-bundle-map-src');
    if (!src) return Promise.resolve(null);
    mapP = new Promise(function (ok) { var sc = document.createElement('script'); sc.src = src; sc.async = true; sc.onload = function () { ok(window.SNHBundleMap || null); }; sc.onerror = function () { mapP = null; ok(null); }; document.head.appendChild(sc); });
    return mapP;
  }
  function offersFor(cart, M, live) {
    // live: bundleHandle → product.js (variants with price, compare_at_price, available)
    var lineByV = {}, qtyByV = {};
    cart.items.forEach(function (it) { qtyByV[it.variant_id] = (qtyByV[it.variant_id] || 0) + it.quantity; if (!lineByV[it.variant_id]) lineByV[it.variant_id] = it; });
    var inCartP = {}; cart.items.forEach(function (it) { inCartP[it.product_id] = 1; });
    var offers = [];
    cart.items.forEach(function (it) {
      if (/bundle/i.test(it.product_type || '')) return;
      var best = null;
      Object.keys(M.b).forEach(function (bid) {
        if (inCartP[bid]) return;
        var B = M.b[bid], prod = live[B[0]]; if (!prod) return;
        var vById = {}; (prod.variants || []).forEach(function (v) { vById[v.id] = v; });
        var hasProduct = false, cands = [];
        B[2].forEach(function (bv) {
          var comps = bv[1], mine = comps.filter(function (c) { return c[0] === it.variant_id; })[0];
          if (!mine) { if (comps.some(function (c) { return M.c[c[0]] && M.c[c[0]][0] === it.product_id; })) hasProduct = true; return; }
          var v = vById[bv[0]]; if (!v || !v.available) return;
          var save = (v.compare_at_price || 0) - v.price; if (save <= 0) return;
          if ((qtyByV[it.variant_id] || 0) < mine[1]) return;
          var missing = comps.filter(function (c) { return (qtyByV[c[0]] || 0) < c[1]; });
          var covered = comps.filter(function (c) { return (qtyByV[c[0]] || 0) >= c[1]; });
          // a bundle variant must be a real bundle (2+ units in all); one listing only this item is incomplete data
          if (comps.reduce(function (n, c) { return n + c[1]; }, 0) < 2) return;
          cands.push({ bid: +bid, handle: B[0], title: B[1], vid: bv[0], save: save, price: v.price, missing: missing, covered: covered });
        });
        if (!cands.length) {
          if (hasProduct) { var bv0 = (prod.variants || []).filter(function (v) { return v.available && (v.compare_at_price || 0) > v.price; }).sort(function (a, b) { return (b.compare_at_price - b.price) - (a.compare_at_price - a.price); })[0];
            if (bv0 && (!best || bv0.compare_at_price - bv0.price > best.save)) best = { bid: +bid, handle: B[0], title: B[1], vid: 0, save: bv0.compare_at_price - bv0.price, quick: true, missing: [], covered: [] }; }
          return;
        }
        // fewest missing items first, then the biggest saving
        cands.sort(function (a, b) { return a.missing.length - b.missing.length || b.save - a.save; });
        var c = cands[0];
        if (!best || c.save > best.save) best = c;
      });
      if (best) { best.key = it.key; best.line = it; offers.push(best); }
    });
    // one offer per bundle, at most 2 per basket, biggest saving first
    var seenB = {}; offers.sort(function (a, b) { return b.save - a.save; });
    return offers.filter(function (o) { if (seenB[o.bid]) return false; seenB[o.bid] = 1; return true; }).slice(0, 2);
  }
  Cart.prototype.upsell = function (cart) {
    var self = this;
    return bundleMap().then(function (M) {
      if (!M || self.__lastCart !== cart) return [];
      // only bundles that contain a basket variant / product are fetched live
      var vids = {}, pids = {}; cart.items.forEach(function (it) { vids[it.variant_id] = 1; pids[it.product_id] = 1; });
      var need = Object.keys(M.b).filter(function (bid) { return M.b[bid][2].some(function (bv) { return bv[1].some(function (c) { return vids[c[0]] || (M.c[c[0]] && pids[M.c[c[0]][0]]); }); }); });
      return Promise.all(need.map(function (bid) { var h = M.b[bid][0]; return self.product(h).then(function (p) { return [h, p]; }).catch(function () { return [h, null]; }); })).then(function (rows) {
        if (self.__lastCart !== cart) return [];
        var live = {}; rows.forEach(function (r) { if (r[1] && r[1].available !== false) live[r[0]] = r[1]; });
        var offers = offersFor(cart, M, live);
        $$('.sup', self.el).forEach(function (n) { n.remove(); });
        offers.forEach(function (o) {
          var li = $('.sline[data-key="' + (window.CSS && CSS.escape ? CSS.escape(o.key) : o.key) + '"] .sline__b', self.el); if (!li) return;
          var m0 = o.missing[0] && M.c[o.missing[0][0]], more = o.missing.length - 1;
          var what = m0 ? String(m0[1]).replace(/\s*\d+(\.\d+)?\s?(ml|l|g|kg|lb|lbs)\b/ig, '').replace(/\s{2,}/g, ' ').trim() + (m0[4] && o.missing.length === 1 && /colou?r|black|white|grey|blue|red|pink|green/i.test(m0[4]) ? ' (' + m0[4] + ')' : '') + (o.missing[0][1] > 1 ? ' ×' + o.missing[0][1] : '') + (more > 0 ? ' + ' + more + ' more' : '') : '';
          /* Round 22 Part 2: the offer as two parts in the product-card family. Part one is the product to add (a
             recognisable pack shot, brand bold + short name on two lines at most, and the saving as the one
             highlighted fact). Part two is its own full-width row: one solid, clearly labelled button and one short
             supporting line. The full product name stays for screen readers. Behaviour is unchanged. */
          if (document.documentElement.classList.contains('r22')) {
            var bprod = live[o.handle] || {}, bshort = String(o.title).replace(/\s+bundle$/i, ''), solo = !o.quick && o.missing.length;
            var r22 = document.createElement('div'); r22.className = 'sup sup--r22';
            var pimg = solo ? (m0 && m0[3]) : (bprod.featured_image || (bprod.images || [])[0] || (m0 && m0[3]) || '');
            var purl = solo && m0 ? '/products/' + m0[2] : '/products/' + o.handle;
            var full = solo && m0 ? String(m0[1]) + (more > 0 ? ' and ' + more + ' more' : '') : String(o.title);
            var nameHtml = solo ? esc(what) : '<b>Sports Nutrition Hub</b> ' + esc(bshort) + ' bundle';
            var label = o.quick ? 'Choose options, save ' + rs(o.save) : solo ? 'Add and save ' + rs(o.save) : 'Switch and save ' + rs(o.save);
            var note = o.quick ? 'Pick your options in the bundle' : solo ? 'Makes it the ' + bshort + ' bundle' : 'Same items at the bundle price'; // R22: 'the X bundle' reads right before any bundle name
            /* Round 23: the points the order earns once the bundle is in (the store's own rate; same sum as the totals) */
            var noteHtml = esc(note);
            if (R23() && !o.quick && o.price) {
              var after = cart.total_price + o.price; o.covered.forEach(function (c) { var ln = cart.items.filter(function (x) { return x.variant_id === c[0]; })[0]; if (ln) after -= Math.round(ln.final_line_price / ln.quantity) * c[1]; });
              var np = self.points(after);
              noteHtml += ' · ' + (self.cfg.member ? 'earn ' : 'sign in to earn ') + '<b>' + np.toLocaleString('en-US') + ' points</b>';
            }
            r22.innerHTML = '<div class="sup__p"><a class="sup__img" href="' + esc(purl) + '" tabindex="-1" aria-hidden="true">' + (pimg ? '<img' + (framed(pimg) ? ' class="is-framed"' : '') + ' src="' + esc(img(pimg, 240)) + '" alt="" width="80" height="80" loading="eager" decoding="async">' : '') + '</a>' +
              '<div class="sup__n"><p class="sup__name"><a href="' + esc(purl) + '" aria-label="' + esc(full) + '" title="' + esc(full) + '" data-sup-name>' + nameHtml + '</a></p><p class="sup__save">Save ' + rs(o.save) + '</p></div></div>' +
              (o.quick ? '<button type="button" class="sup__go" data-v2-pick="' + esc(o.handle) + '" aria-haspopup="dialog">' + label + '</button>'
                       : '<button type="button" class="sup__go" data-upsell="' + o.vid + '" data-upsell-cover="' + esc(o.covered.map(function (c) { return c[0] + ':' + c[1]; }).join(',')) + '" data-upsell-save="' + o.save + '" aria-label="' + esc(label + ': switches you to the ' + o.title) + '">' + label + '</button>') +
              '<p class="sup__note">' + noteHtml + '</p>';
            (li.closest('.sline') || li).appendChild(r22);
            // brand bold + short name, like the product card (the map only carries the short title)
            if (solo && m0 && m0[2]) self.product(m0[2]).then(function (pp) { var n = r22.querySelector('[data-sup-name]'); if (!n || !pp || !pp.vendor) return;
              var rest = shortTitle(String(pp.title), pp.vendor).replace(/\s*\d+(\.\d+)?\s?(ml|l|g|kg|lb|lbs)\b/ig, '').replace(/\s{2,}/g, ' ').trim();
              n.innerHTML = '<b>' + esc(bname(pp.vendor)) + '</b> ' + esc(rest) + (more > 0 ? ' + ' + more + ' more' : ''); n.setAttribute('aria-label', String(pp.title) + (more > 0 ? ' and ' + more + ' more' : '')); n.setAttribute('title', String(pp.title)); }).catch(function () {});
            return;
          }
          var row = document.createElement('div'); row.className = 'sup';
          row.innerHTML = '<span class="sup__img">' + (m0 && m0[3] ? '<img src="' + esc(img(m0[3], 96)) + '" alt="" width="40" height="40" loading="eager" decoding="async">' : '') + '</span>' +
            '<span class="sup__t"><span class="sup__l">' + (o.quick ? 'Get the <b>' + esc(o.title) + '</b> and <b class="sup__save">save ' + rs(o.save) + '</b>' : o.missing.length ? 'Add ' + esc(what) + ' and <b class="sup__save">save ' + rs(o.save) + '</b>' : 'Switch to the bundle and <b class="sup__save">save ' + rs(o.save) + '</b>') + '</span>' +
            '<small>' + (o.quick ? 'Pick your options in the bundle' : 'Switches you to ' + esc(o.title)) + '</small></span>' +
            (o.quick ? '<button type="button" class="sup__go" data-v2-pick="' + esc(o.handle) + '" aria-haspopup="dialog">Add</button>'
                     : '<button type="button" class="sup__go" data-upsell="' + o.vid + '" data-upsell-cover="' + esc(o.covered.map(function (c) { return c[0] + ':' + c[1]; }).join(',')) + '" aria-label="Switch to the ' + esc(o.title) + ' and save ' + rs(o.save) + '">Add</button>');
          li.appendChild(row);
        });
        self.__upsell = offers;
        /* Round 22 Part 5: remember whether this basket gets an offer, so the basket page can hold its space from the first paint */
        try { sessionStorage.setItem('snh_up', JSON.stringify({ k: cart.items.map(function (i) { return i.key; }).join(','), n: $$('.sup', self.el).length })); } catch (e) {}
        if (self.mode === 'page' && self.el && self.el.style.minHeight) self.el.style.minHeight = '';
        return offers;
      });
    }).catch(function () { return []; });
  };
  Cart.prototype.doUpsell = function (btn) {
    if (btn.getAttribute('aria-busy') === 'true') return;
    var self = this, cart = this.__lastCart || { items: [] }, vid = +btn.getAttribute('data-upsell');
    var cover = String(btn.getAttribute('data-upsell-cover') || '').split(',').filter(Boolean).map(function (x) { var a = x.split(':'); return [+a[0], +a[1]]; });
    btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Adding…';
    var post = function (u, body) { return fetch(root + u, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }).then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.description || r.status); return j; }); }); };
    // 1. add the bundle (if this fails nothing is removed)
    post('cart/add.js', { items: [{ id: vid, quantity: 1 }] }).then(function () {
      // 2. lower each covered component line by its quantity, one line at a time (keys from the cart we rendered)
      var steps = cover.map(function (c) { var it = cart.items.filter(function (x) { return x.variant_id === c[0]; })[0]; return it ? { key: it.key, q: Math.max(0, it.quantity - c[1]) } : null; }).filter(Boolean);
      return steps.reduce(function (p, st) { return p.then(function () { return post('cart/change.js', { id: st.key, quantity: st.q }); }); }, Promise.resolve());
    }).then(function () { return json(root + 'cart.js'); }).then(function (c) {
      var sv = +btn.getAttribute('data-upsell-save') || 0;
      if (R23() && sv > 0) window.__snhWin = { vid: vid, save: sv, t: Date.now(), seen: [] };   // played once, by the baskets on screen
      broadcast(c, null);
    })
      .catch(function () { btn.removeAttribute('aria-busy'); btn.textContent = 'Try again'; refreshAll(false); });
  };

  /* ---------- cart page extras: complete your stack, bundle swaps, try something new, delivery date ---------- */
  Cart.prototype.pageData = function () {
    if (this.__pd) return this.__pd;
    try { this.__pd = JSON.parse($('[data-cart-page-data]', this.el.closest('section') || document).textContent); } catch (e) { this.__pd = { bundles: [], 'try': [] }; }
    return this.__pd;
  };
  Cart.prototype.pageExtras = function (cart) {
    var self = this, d = this.pageData(), empty = !cart.item_count, inCart = {};
    (cart.items || []).forEach(function (it) { inCart[it.product_id] = 1; });
    ['stack', 'swap', 'try'].forEach(function (k) { var b = $('[data-cart-' + k + ']', self.el); if (b && empty) { b.hidden = true; b.innerHTML = ''; } });
    // delivery estimate: Colombo same day; elsewhere 2–3 working days (Mon–Sat)
    var eta = $('[data-cart-eta] span', this.el.closest('section') || document);
    if (eta) {
      var dd = new Date(), n = 0; while (n < 3) { dd.setDate(dd.getDate() + 1); if (dd.getDay() !== 0) n++; }
      eta.innerHTML = 'Colombo: <b>same-day delivery</b> · Rest of Sri Lanka: <b>by ' + dd.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) + '</b> (2–3 working days)';
    }
    if (empty) return;
    // complete your stack: Shopify's complementary / related products for the basket
    var stack = $('[data-cart-stack]', this.el);
    if (stack && false) {
      Promise.all(cart.items.slice(0, 3).map(function (it) {
        var k = 'rec_' + it.product_id;
        if (!listCache[k]) listCache[k] = Promise.all(['complementary', 'related'].map(function (intent) { return json(root + 'recommendations/products.json?product_id=' + it.product_id + '&limit=10&intent=' + intent).then(function (j) { return j.products || []; }).catch(function () { return []; }); })).then(function (two) { return two[0].concat(two[1]); });
        return listCache[k];
      })).then(function (sets) {
        var seen = {}, out = [];
        sets.forEach(function (s) { s.forEach(function (p) { if (seen[p.id] || inCart[p.id] || p.available === false) return; seen[p.id] = 1; var v = (p.variants || []).filter(function (x) { return x.available !== false; })[0]; if (v) out.push({ id: p.id, vid: v.id, title: p.title, vendor: p.vendor, price: cents(v.price), image: p.featured_image || (p.images && p.images[0]) || '', url: '/products/' + p.handle, multi: (p.variants || []).length > 1 }); }); });
        out = out.slice(0, 4);
        if (!out.length) { stack.hidden = true; return; }
        stack.innerHTML = '<h2 class="scp__bt">Complete your <em>stack</em></h2><ul class="sminis sminis--grid" role="list">' + out.map(function (p) { return self.mini(p, ''); }).join('') + '</ul>';
        stack.hidden = false;
      });
    }
    // bundle swaps: a bundle whose description names an in-cart product's base name ("critical whey protein")
    var swap = $('[data-cart-swap]', this.el);
    if (swap && this.cfg.autoBundles && this.cfg.autoBundles.on) { swap.hidden = true; swap.innerHTML = ''; swap = null; }
    if (swap) {
      var cards = [];
      cart.items.forEach(function (it) {
        var words = shortTitle(it.product_title, it.vendor).split(' '), base = [];
        for (var i = 0; i < words.length && !/\d/.test(words[i]); i++) base.push(words[i]);
        var b = base.join(' ').toLowerCase();
        if (b.length < 6) return;
        var hit = (d.bundles || []).filter(function (x) { return !inCart[x.id] && x.d.indexOf(b) > -1; }).sort(function (a, c) { return c.s - a.s; })[0];
        if (hit && !cards.some(function (c) { return c.hit.id === hit.id; })) cards.push({ it: it, hit: hit });
      });
      cards = cards.slice(0, 2);
      if (!cards.length) { swap.hidden = true; swap.innerHTML = ''; }
      else {
        swap.innerHTML = '<h2 class="scp__bt">Swap to a <em>bundle</em></h2>' + cards.map(function (c) {
          return '<div class="sbundle"><img src="' + esc(c.hit.i) + '" alt="" width="64" height="64" loading="lazy" data-v2-lift><div><p class="sbundle__eb">Bundle swap</p><p class="sbundle__t">' + esc(shortTitle(c.it.product_title, c.it.vendor)) + ' comes in the <b>' + esc(c.hit.t) + '</b>' + (c.hit.s ? '. Swap to the bundle and save <b>' + rs(c.hit.s) + '</b>' : '') + '.</p></div>' +
            (c.hit.v ? '<button type="button" class="v-btn v-btn--accent v-btn--sm" data-add="' + c.hit.v + ':1"><span>' + (c.hit.s ? 'Get the bundle · Save ' + rs(c.hit.s) : 'Get the bundle · ' + rs(c.hit.p)) + '</span></button>' : '<a class="v-btn v-btn--accent v-btn--sm" href="' + esc(c.hit.u) + '"><span>See bundle · ' + rs(c.hit.p) + '</span></a>') + '</div>';
        }).join('');
        swap.hidden = false;
      }
    }
    // try something new: bars and snacks not ordered before (server list) and not in the basket
    var tr = $('[data-cart-try]', this.el);
    if (tr) {
      var list = (d['try'] || []).filter(function (p) { return !inCart[p.id]; }).slice(0, 4);
      if (!list.length) { tr.hidden = true; tr.innerHTML = ''; }
      else { tr.innerHTML = '<h2 class="scp__bt">Try something <em>new</em></h2><ul class="sminis sminis--grid" role="list">' + list.map(function (p) { return self.mini(p, ''); }).join('') + '</ul>'; tr.hidden = false; }
    }
  };
  Cart.prototype.line = function (it, n) {
    var sub = it.selling_plan_allocation && it.selling_plan_allocation.selling_plan ? it.selling_plan_allocation.selling_plan.name : '';
    var tags = [];
    (it.line_level_discount_allocations || []).forEach(function (a) {
      var t = (a.discount_application && a.discount_application.title) || '';
      if (/bundle/i.test(t)) tags.push('Bundle saving'); else if (/member|elite/i.test(t)) tags.push('Member price'); else if (t) tags.push(t);
    });
    if (/bundle/i.test(it.product_type || '') && tags.indexOf('Bundle saving') < 0) tags.push('Bundle');
    var variant = it.variant_title && it.variant_title !== 'Default Title' ? it.variant_title : '';
    var was = it.original_line_price > it.final_line_price ? it.original_line_price : 0;
    if (R23() && it.__cmp > it.final_line_price && it.__cmp > was) was = it.__cmp;
    /* Round 23: a bundle line shows the bundle's own picture (never one variant's pack shot) and holds one quiet
       line for "You saved Rs X" */
    var b23 = R23() && isBundle(it), pic23 = b23 ? bundlePic(prodSync[it.handle]) : null;
    var imgHtml = b23
      ? '<a class="sline__img is-bundle' + (pic23 && pic23.pair ? ' is-pair' : '') + '" href="' + esc(it.url) + '" tabindex="-1" data-bundle-pic>' + bundlePicHtml(pic23) + '</a>'
      : '<a class="sline__img' + (framed(it.image) ? ' is-framed' : '') + '" href="' + esc(it.url) + '" tabindex="-1">' + (it.image ? '<img src="' + esc(img(it.image, 200)) + '" alt="" width="88" height="88" loading="lazy" data-clean-h="' + esc(it.handle) + '" data-clean-v="' + it.variant_id + '">' : '') + '</a>';
    var saved23 = b23 ? '<p class="sline__saved" data-saved>' + (it.__cmp && it.__cmp > it.final_line_price ? OK23 + 'You saved ' + rs(it.__cmp - it.final_line_price) : '') + '</p>' : '';
    return '<li class="sline" data-line="' + n + '" data-key="' + esc(it.key) + '" data-handle="' + esc(it.handle) + '" data-vid="' + it.variant_id + '">' +
      imgHtml +
      '<div class="sline__b">' +
        '<a class="sline__t" href="' + esc(it.url) + '">' + esc(shortTitle(it.product_title, it.vendor)) + '</a>' +
        (variant ? '<p class="sline__v">' + esc(variant) + '</p>' : '') +
        (sub ? '<p class="sline__sub">' + icons.bolt + esc(sub) + '</p>' : '') + saved23 +

        '<div class="sline__row">' +
          '<div class="sqty" role="group" aria-label="Quantity of ' + esc(it.product_title) + '"><button type="button" data-qty="' + (it.quantity - 1) + '" aria-label="One fewer">−</button><span aria-live="polite">' + it.quantity + '</span><button type="button" data-qty="' + (it.quantity + 1) + '" aria-label="One more">+</button></div>' +
          '<button type="button" class="sline__rm" data-qty="0" aria-label="Remove ' + esc(it.product_title) + '">' + icons.trash + '</button>' +
          '<p class="sline__p"><b>' + rs(it.final_line_price) + '</b><s data-was>' + (was ? rs(was) : '') + '</s></p>' +
        '</div>' +
      '</div></li>';
  };
  // compare-at prices aren't in /cart.js: one /products/<handle>.js per product (cached) fills the "was" price

  /* 30 Nov: clean "floating" cut-outs in the basket (lines + suggestions): custom.clean_images via ?view=snh-clean */
  var cleanMaps = {};
  /* the view is fetched only once the picture is on screen (drawer opened / cart page scrolled), never on page load */
  function cleanOne(im) {
    var h = im.getAttribute('data-clean-h'), v = im.getAttribute('data-clean-v'); if (!h) return;
    (cleanMaps[h] = cleanMaps[h] || fetch(root + 'products/' + encodeURIComponent(h) + '?view=snh-clean').then(function (r) { return r.ok ? r.text() : '{}'; }).then(function (t) { try { return JSON.parse(t); } catch (e) { return {}; } }).catch(function () { return {}; }))
      .then(function (m) { if (im.hasAttribute('data-card21') && m.n > 0 && m.r > 0) { var c21 = im.closest('.pc21'), mt = c21 && c21.querySelector('[data-card21-meta]'); if (mt && !mt.querySelector('.pc21__rate')) mt.insertAdjacentHTML('afterbegin', '<span class="pc21__rate" aria-label="Rated ' + m.r + ' out of 5 from ' + m.n + ' reviews"><svg viewBox="0 0 20 20" width="13" height="13" aria-hidden="true"><path d="M10 1.6l2.6 5.3 5.8.8-4.2 4.1 1 5.8L10 14.9l-5.2 2.7 1-5.8L1.6 7.7l5.8-.8z" fill="currentColor"/></svg><b>' + Number(m.r).toFixed(1) + '</b> (' + m.n + ')</span>'); }
      var u = (m.v && v && m.v[v]) || ''; if (!u) return; im.srcset = ''; im.src = img(u, 240); im.classList.remove('is-framed'); var w = im.parentNode; if (w) { w.classList.add('is-clean'); if (/clean-f-/.test(u)) w.classList.add('is-flat'); w.classList.remove('is-framed'); } });
  }
  /* inside the closed basket drawer nothing is fetched; the swap runs when the drawer opens */
  function drawerOpen(d) { return !!(d.open || d.hasAttribute('open')); }
  function cleanSwap(scope) {
    var d = document.getElementById('cart-drawer');
    $$('img[data-clean-h]:not([data-clean-done])', scope).forEach(function (im) {
      if (d && d.contains(im) && !drawerOpen(d)) return;
      im.setAttribute('data-clean-done', '1'); cleanOne(im);
    });
  }
  (function () {
    var d = document.getElementById('cart-drawer');
    if (d && 'MutationObserver' in window) new MutationObserver(function () { if (drawerOpen(d)) cleanSwap(d); }).observe(d, { attributes: true, attributeFilter: ['open'] });
  })();
  Cart.prototype.enrich = function (cart) {
    cleanSwap(this.el);
    var self = this;
    cart.items.forEach(function (it) {
      self.product(it.handle).then(function (p) {
        var v = (p.variants || []).filter(function (x) { return x.id === it.variant_id; })[0];
        var cmp = v && cents(v.compare_at_price);
        if (cmp) cmpSync[it.variant_id] = cmp;
        var li = $('.sline[data-key="' + (window.CSS && CSS.escape ? CSS.escape(it.key) : it.key) + '"]', self.el);
        if (li && R23() && isBundle(it)) { var bp = $('[data-bundle-pic]', li); if (bp && !bp.firstChild) { var pc = bundlePic(p); bp.classList.toggle('is-pair', !!(pc && pc.pair)); bp.innerHTML = bundlePicHtml(pc); } }
        if (!li || !cmp || cmp * it.quantity <= it.final_line_price) return;
        var sv = R23() && $('[data-saved]', li); if (sv && !sv.firstChild) sv.innerHTML = OK23 + 'You saved ' + rs(cmp * it.quantity - it.final_line_price);
        var s = $('[data-was]', li);
        if (s && !s.textContent) s.textContent = rs(cmp * it.quantity);
        it.__cmp = cmp * it.quantity;
        self.summary(self.cart);
      }).catch(function () {});
    });
  };
  Cart.prototype.product = function (handle) {
    if (!productCache[handle]) { productCache[handle] = json(root + 'products/' + encodeURIComponent(handle) + '.js'); productCache[handle].then(function (p) { prodSync[handle] = p; }).catch(function () {}); }
    return productCache[handle];
  };

  // one footer for the drawer and the page: savings, total, points (one line), Secure checkout, Koko, payment logos
  Cart.prototype.summary = function (cart) {
    var c = this.cfg;
    var lineSave = 0;
    cart.items.forEach(function (it) { var base = Math.max(it.__cmp || 0, it.original_line_price || 0); lineSave += Math.max(0, base - it.final_line_price); });
    var cartSave = (cart.cart_level_discount_applications || []).reduce(function (s, d) { return s + Number(d.total_allocated_amount || 0); }, 0);
    var save = lineSave + cartSave;
    var pts = this.points(cart.total_price);
    var gap = c.threshold - cart.total_price, free = gap <= 0 || gap <= c.tolerance;
    var tier = '';
    if (this.mode === 'page' && c.member) {
      var after = c.spend + cart.total_price / 100, next = c.spend < c.silver ? ['Silver', c.silver] : c.spend < c.gold ? ['Gold', c.gold] : null;
      if (next) tier = '<p class="sft__line">' + icons.bolt + '<span>' + (after >= next[1] ? 'This order takes you to <b>' + next[0] + '</b>' : rs((next[1] - after) * 100) + ' more to <b>' + next[0] + '</b> after this order') + '</span></p>';
    }
    var points = '<p class="sft__line">' + icons.bolt + (c.member ? '<span>Earn <b>' + pts.toLocaleString('en-US') + ' points</b> · ' + esc(c.tier) + ' ' + c.rate + '%</span>' : '<span><a href="' + esc(c.login) + '" data-account-open>Sign in</a> to earn <b>' + pts.toLocaleString('en-US') + ' points</b></span>') + '</p>';
    // 27 Nov: the totals hold only: Savings (green, if > 0), Total, the delivery line, ONE primary CTA, the Koko line,
    // payment icons, and a small points line ("Sign in to earn X points" / "Earn X points"). Nothing else.
    var bsave = 0; cart.items.forEach(function (it) { if (/bundle/i.test(it.product_type || '') && it.__cmp) bsave += Math.max(0, it.__cmp - it.final_line_price); });
    var allSave = Math.max(save, bsave);
    var ptsLine = '<p class="sft__pts">' + (c.member ? 'Earn <b><span data-tw="pts">' + pts.toLocaleString('en-US') + '</span> points</b> on this order' : '<a href="' + esc(c.login) + '" data-account-open>Sign in</a> to earn <b><span data-tw="pts">' + pts.toLocaleString('en-US') + '</span> points</b>') + '</p>';
    /* Round 23: the points figure counts to its new value when the basket changes (never on the first paint) */
    if (R23() && this.__pts != null && this.__pts !== pts) this.tween('pts', this.__pts, pts, 520, function (n) { return Math.round(n).toLocaleString('en-US'); });
    this.__pts = pts;
    this.foot.innerHTML =
      (allSave > 0 ? '<p class="sft__save"><span>Savings</span><b>−' + rs(allSave) + '</b></p>' : '') +
      '<div class="sft__tot"><span>Total</span><b data-tw="total">' + rs(cart.total_price) + '</b></div>' +
      '<p class="sft__del">' + (free ? 'Free delivery' : 'Delivery calculated at checkout') + ' · taxes included</p>' +
      '<form action="' + esc(c.cartUrl) + '" method="post" class="ssum__go"><button type="submit" name="checkout" class="scheck">' + icons.lock + '<span>Secure checkout</span></button></form>' +
      '<p class="sft__koko"><span>or 3 × <b>' + rs(Math.ceil(cart.total_price / 3)) + '</b> with</span>' + (window.SNH && SNH.kokoImg ? SNH.kokoImg(15) : 'Koko') + '</p>' +
      this.payRow() + ptsLine;
    void tier;
    this.twPaint();
  };
  /* ---------- Round 23: points, number tweens, and the "win" moment ---------- */
  // the store's points sum, in one place: whole points on the order total at the member's tier rate (guests: the base rate)
  Cart.prototype.points = function (totalCents) { var c = this.cfg; return Math.floor(totalCents / 100 * (c.member ? c.rate : c.baseRate) / 100); };
  Cart.prototype.visible = function () { var d = drawerEl(); return this.mode === 'page' || !!(d && d.contains(this.el) && drawerOpen(d)); };
  // a figure that counts from one value to another; the footer is re-drawn often, so each frame finds its element again
  Cart.prototype.tween = function (key, from, to, dur, fmt) {
    if (reduce || !this.visible()) return;
    var self = this; this.__tw = this.__tw || {};
    this.__tw[key] = { from: from, to: to, t0: performance.now(), dur: dur, fmt: fmt };
    if (this.__twOn) return; this.__twOn = true;
    (function f() { var live = self.twPaint(); if (live) requestAnimationFrame(f); else self.__twOn = false; })();
  };
  Cart.prototype.twPaint = function () {
    var tw = this.__tw, live = false, now = performance.now(), self = this; if (!tw) return false;
    Object.keys(tw).forEach(function (k) { var t = tw[k], x = Math.min(1, (now - t.t0) / t.dur), e = 1 - Math.pow(1 - x, 3), n = $('[data-tw="' + k + '"]', self.foot);
      if (n) n.textContent = t.fmt(t.from + (t.to - t.from) * e);
      if (x >= 1) delete tw[k]; else live = true; });
    return live;
  };
  /* the confirmation lies over the delivery bar (which is already there, so nothing is pushed down), is announced
     to screen readers, and clears itself. html: the visible lines; say: the plain sentence that is announced. */
  Cart.prototype.celebrate = function (html, say, ms, burst) {
    var pb = $('[data-cart-bar]', this.el); if (!pb) return;
    var w = $('.swin', pb); if (!w) { w = document.createElement('div'); w.className = 'swin'; w.setAttribute('role', 'status'); w.setAttribute('aria-live', 'polite'); pb.appendChild(w); }
    w.innerHTML = '<span class="swin__ic" aria-hidden="true">' + OK23 + '</span><p class="swin__t" aria-label="' + esc(say) + '">' + html + '</p>';
    void w.offsetWidth; w.classList.add('is-on');
    clearTimeout(w.__t); w.__t = setTimeout(function () { w.classList.remove('is-on'); setTimeout(function () { if (!w.classList.contains('is-on')) w.innerHTML = ''; }, 320); }, ms);
    if (burst && !reduce) confetti23(this, w);
  };
  // the bundle saving, once per add: the new line slides in, the confirmation shows for 5 s, the total counts down
  Cart.prototype.win = function (cart) {
    var w = window.__snhWin; if (!w || Date.now() - w.t > 10000 || w.seen.indexOf(this) >= 0) return false;
    var li = $('.sline[data-vid="' + w.vid + '"]', this.el); if (!li) return false;
    w.seen.push(this);
    if (!this.visible()) return false;
    li.classList.add('is-new'); setTimeout(function () { li.classList.remove('is-new'); }, 600);
    var c = this.cfg, pts = this.points(cart.total_price).toLocaleString('en-US');
    var line2 = c.member ? 'Earning <b>' + pts + ' points</b> on this order' : '<a href="' + esc(c.login) + '" data-account-open>Sign in</a> to earn <b>' + pts + ' points</b>';
    this.celebrate('<b>You saved ' + rs(w.save) + '</b><span>' + line2 + '</span>', 'You saved ' + rs(w.save) + (c.member ? ', earning ' + pts + ' points on this order' : '. Sign in to earn ' + pts + ' points'), 5000, true);
    this.tween('total', cart.total_price + w.save, cart.total_price, 900, function (n) { return rs(Math.round(n / 100) * 100); });
    return true;
  };
  /* a short burst (1.2 s) in the site's orange, green and white, drawn on one small canvas above the totals: it never
     lies over the checkout button. No library. */
  function confetti23(cartObj, from) {
    var host = cartObj.mode === 'page' ? cartObj.el.querySelector('.scp__main') : cartObj.el; if (!host || !host.getBoundingClientRect) return;
    var hr = host.getBoundingClientRect(), fr = from.getBoundingClientRect(), foot = cartObj.mode === 'page' ? null : cartObj.foot;
    var W = Math.round(hr.width), H = Math.round(Math.min(foot ? foot.getBoundingClientRect().top - hr.top : hr.height, 560)); if (W < 40 || H < 80) return;
    var cv = document.createElement('canvas'), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.className = 'swin-fx'; cv.setAttribute('aria-hidden', 'true'); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    host.appendChild(cv);
    var c = cv.getContext('2d'); if (!c) { cv.remove(); return; }
    c.scale(dpr, dpr);
    var cols = ['#D2581E', '#F28C55', '#1E7A43', '#5CC98A', '#FFFFFF'], P = [], oy = fr.top - hr.top + fr.height / 2;
    for (var i = 0; i < 56; i++) { var a = -Math.PI / 2 + (Math.random() - .5) * 2.6, v = 3 + Math.random() * 5.5; P.push({ x: W * (.12 + Math.random() * .76), y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.5, s: 4 + Math.random() * 5, r: Math.random() * 6, vr: (Math.random() - .5) * .5, c: cols[i % cols.length] }); }
    var t0 = performance.now(), last = t0;
    (function f(t) {
      var k = (t - t0) / 1200, dt = Math.min(2.5, (t - last) / 16.7); last = t;
      c.clearRect(0, 0, W, H);
      if (k >= 1 || !cv.isConnected) { cv.remove(); return; }
      c.globalAlpha = k < .65 ? 1 : Math.max(0, (1 - k) / .35);
      P.forEach(function (p) {
        p.vy += .22 * dt; p.vx *= Math.pow(.985, dt); p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt;
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66);
        if (p.c === '#FFFFFF') { c.strokeStyle = 'rgba(30,122,67,.5)'; c.lineWidth = .8; c.strokeRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); }
        c.restore();
      });
      requestAnimationFrame(f);
    })(t0);
  }
  Cart.prototype.payRow = function () {
    if (this.__pay == null) { var t = $('[data-cart-pay]', this.el); this.__pay = t ? t.innerHTML : ''; }
    return this.__pay;
  };

  /* ---------- suggestions: the pool (add-ons collection, recommendations, picks), then one decision ---------- */
  function norm(p, src) {
    var vs = (p.variants || []).filter(function (v) { return v.available !== false && cents(v.price) > 0; }).sort(function (a, b) { return cents(a.price) - cents(b.price); });
    var v = vs[0] || (p.variants || [])[0] || {};
    var im = (v.featured_image && v.featured_image.src) || (p.images && p.images[0] && (p.images[0].src || p.images[0])) || p.featured_image || '';
    return { id: p.id, vid: v.id, vtitle: v.title && v.title !== 'Default Title' ? v.title : '', handle: p.handle, title: p.title, vendor: p.vendor, type: p.product_type || p.type || '', tags: [].concat(p.tags || []).join(' '), price: cents(v.price), soldOut: !vs.length || p.available === false, image: im, url: '/products/' + p.handle, multi: (p.variants || []).length > 1, src: src };
  }
  function recs(id, intent) {
    var k = 'rec_' + intent + '_' + id;
    return listCache[k] || (listCache[k] = json(root + 'recommendations/products.json?product_id=' + id + '&limit=10&intent=' + intent).then(function (j) { return j.products || []; }).catch(function () { return []; }));
  }
  // Round 13: collection lists are cached for 10 minutes in sessionStorage (one fetch per collection per visit)
  function listOf(handle, limit) {
    var k = 'snh_col_' + handle, hit;
    try { hit = JSON.parse(sessionStorage.getItem(k) || 'null'); } catch (e) { hit = null; }
    if (hit && Date.now() - hit.t < 6e5) return Promise.resolve(hit.p);
    return listCache[k] || (listCache[k] = json(root + 'collections/' + encodeURIComponent(handle) + '/products.json?limit=' + (limit || 40)).then(function (j) {
      var p = (j.products || []).map(function (x) { return { id: x.id, title: x.title, handle: x.handle, vendor: x.vendor, product_type: x.product_type, tags: x.tags, variants: (x.variants || []).map(function (v) { return { id: v.id, title: v.title, price: v.price, available: v.available }; }), images: (x.images || []).slice(0, 1).map(function (i) { return i.src; }) }; });
      try { sessionStorage.setItem(k, JSON.stringify({ t: Date.now(), p: p })); } catch (e) {}
      return p;
    }).catch(function () { return []; }));
  }
  function colMap(text) { var m = {}; (window.SNHReco ? SNHReco.parseMap(text) : []).forEach(function (r) { r.from.forEach(function (f) { m[f] = (m[f] || []).concat(r.to); }); }); return m; }
  Cart.prototype.pool = function (cart) {
    var c = this.cfg, key = 'snh_addons_' + c.addons, ids = cart.items.slice(0, 3).map(function (it) { return it.product_id; });
    var R = window.SNHReco, reco = this.reco || {};
    if (R) {
      // the complement targets of the basket's categories → their collections; bars always; bestsellers; recently viewed
      var cats = {}, cols = colMap(reco.collections), targets = {};
      cart.items.forEach(function (it) { var k = R.detect({ type: it.product_type, title: it.product_title }); if (k) cats[k] = 1; });
      R.parseMap(reco.complements).forEach(function (r) { if (r.from.some(function (f) { return f === '*' || cats[f]; })) r.to.forEach(function (t) { targets[t] = 1; }); });
      delete targets['bars-snacks'];
      var catLists = Object.keys(targets).slice(0, 5).map(function (t) { return Promise.all((cols[t] || []).map(function (h) { return listOf(h, 30); })).then(function (ls) { return [].concat.apply([], ls).map(function (p) { var n = norm(p, 'category'); n.cat = t; return n; }); }); });
      var bars = Promise.all((cols['bars-snacks'] || []).map(function (h) { return listOf(h, 40); })).then(function (ls) { return [].concat.apply([], ls).map(function (p) { var n = norm(p, 'bars'); n.cat = 'bars-snacks'; return n; }); });
      var best = reco.bestsellers ? listOf(reco.bestsellers, 30) : this.picksList();
      var bundlesL = reco.bundlesCol ? listOf(reco.bundlesCol, 60) : Promise.resolve([]);
      var viewed = Promise.all(R.viewed().slice(0, 4).map(function (h) { return productCache[h] || (productCache[h] = json(root + 'products/' + h + '.js').catch(function () { return null; })); }));
      return Promise.all([
        Promise.all(ids.map(function (id) { return recs(id, 'complementary'); })),
        Promise.all(ids.map(function (id) { return recs(id, 'related'); })),
        Promise.all(catLists), bars, best, viewed, bundlesL
      ]).then(function (r) {
        var flat = function (a) { return [].concat.apply([], a); };
        return { comp: flat(r[0]).map(function (p) { return norm(p, 'complementary'); }), related: flat(r[1]).map(function (p) { return norm(p, 'related'); }),
          cat: flat(r[2]), bars: r[3], best: r[4].map(function (p) { return norm(p, 'best'); }), viewed: r[5].filter(Boolean).map(function (p) { return norm(p, 'viewed'); }),
          bundles: r[6].map(function (p) { var n = norm(p, 'bundle'); n.cat = 'bundle'; return n; }) };
      });
    }
    var addons = c.addons ? (listCache[key] || (listCache[key] = json(root + 'collections/' + encodeURIComponent(c.addons) + '/products.json?limit=250').then(function (j) { return j.products || []; }).catch(function () { return []; }))) : Promise.resolve([]);
    return Promise.all([
      addons,
      Promise.all(ids.map(function (id) { return recs(id, 'complementary'); })),
      Promise.all(ids.map(function (id) { return recs(id, 'related'); })),
      this.picksList()
    ]).then(function (r) {
      var flat = function (a) { return [].concat.apply([], a); };
      return { addons: r[0].map(function (p) { return norm(p, 'addons'); }), comp: flat(r[1]).map(function (p) { return norm(p, 'complementary'); }), related: flat(r[2]).map(function (p) { return norm(p, 'related'); }), picks: r[3].map(function (p) { return norm(p, 'picks'); }) };
    });
  };
  // pure: cart + pool → { rule, items, comp, log }. Exported as SNHCart.decide for QA.
  function decide(cart, pool, c, mode) {
    var s = c.sugg || {}, sub = cart.total_price, gap = c.threshold - sub, unlocked = gap <= 0 || gap <= c.tolerance;
    var inCart = {}, ex = { inCart: 0, soldOut: 0, overSubtotal: 0 };
    cart.items.forEach(function (it) { inCart[it.product_id] = 1; });
    function clean(list) {
      var seen = {};
      return list.filter(function (p) {
        if (seen[p.id]) return false; seen[p.id] = 1;
        if (inCart[p.id]) { ex.inCart++; return false; }
        if (p.soldOut || !p.vid) { ex.soldOut++; return false; }
        if (p.price >= sub) { ex.overSubtotal++; return false; }
        return true;
      });
    }
    var all = clean(pool.addons.concat(pool.comp, pool.related, pool.picks));
    var max = mode === 'drawer' ? (s.max || 3) : Math.max(4, s.max || 3);
    var closeLimit = Math.max((s.closeMin || 3000) * 100, sub * (s.closePct || 25) / 100);
    var log = { subtotal: sub / 100, threshold: c.threshold / 100, gap: Math.max(0, gap) / 100, closeLimit: Math.round(closeLimit) / 100, pool: all.length, excluded: ex };
    var rule, list;
    if (!unlocked && gap <= closeLimit) {
      var lo = gap, hi = gap + (s.band || 1500) * 100;
      rule = 'close';
      log.window = [lo / 100, hi / 100];
      list = all.filter(function (p) { return p.price >= lo && p.price <= hi; }).sort(function (a, b) { return a.price - b.price; });
    } else {
      rule = unlocked ? 'addons-unlocked' : 'addons';
      var cap = Math.min((s.addonMax || 2000) * 100, sub * (s.addonPct || 15) / 100);
      log.cap = Math.floor(cap) / 100;
      var under = function (p) { return p.price <= cap; };
      var low = function (p) { return LOW.test(p.title + ' ' + p.type) ? 0 : 1; };
      var fromAddons = all.filter(function (p) { return p.src === 'addons' && under(p); });
      log.source = fromAddons.length ? 'addons collection' : 'recommendations';
      list = (fromAddons.length ? fromAddons : all.filter(under)).sort(function (a, b) { return low(a) - low(b) || a.price - b.price; });
    }
    // one complementary item: a pair rule (creatine → shaker) first, else Shopify's complementary pick, under the cap
    var compCap = sub * (s.compPct || 20) / 100, comp = null, why = '';
    log.compCap = Math.floor(compCap) / 100;
    var rules = String(s.pairs || '').split(/\r?\n|\\n/).map(function (l) { var a = l.split('=>'); return a.length === 2 ? { from: a[0].split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean), to: a[1].split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean) } : null; }).filter(Boolean);
    var hay = function (p) { return (p.title + ' ' + p.type + ' ' + p.tags).toLowerCase(); };
    var has = function (text, w) { return new RegExp('\\b' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + 's?\\b').test(text); };
    var okComp = function (p) { return p.price <= compCap; };
    cart.items.some(function (it) {
      var t = (it.product_title + ' ' + (it.product_type || '')).toLowerCase();
      return rules.some(function (r) {
        var f = r.from.filter(function (w) { return has(t, w); })[0];
        if (!f) return false;
        var m = all.filter(function (p) { return okComp(p) && r.to.some(function (w) { return has(hay(p), w); }); }).sort(function (a, b) { return a.price - b.price; })[0];
        if (m) { comp = m; why = 'Goes with your ' + f; log.comp = { rule: r.from.join('/') + ' => ' + r.to.join('/'), matched: f }; }
        return !!m;
      });
    });
    if (!comp) {
      comp = all.filter(function (p) { return p.src === 'complementary' && okComp(p); })[0] || null;
      if (comp) { why = 'Pairs with your order'; log.comp = { rule: 'shopify complementary' }; }
      else log.comp = { rule: 'none under cap' };
    }
    var items = list.filter(function (p) { return !comp || p.id !== comp.id; }).slice(0, comp ? max - 1 : max);
    log.rule = rule;
    log.picked = items.map(function (p) { return p.title + ' @' + p.price / 100; });
    if (comp) log.comp.picked = comp.title + ' @' + comp.price / 100;
    return { rule: rule, items: items, comp: comp, why: why, cap: log.cap, gap: gap, log: log };
  }
  Cart.prototype.suggest = function (cart) {
    var self = this, box = $('[data-cart-sugg]', this.el);
    if (!box || this.cfg.showSugg === false) return;
    var run = this.suggRun = (this.suggRun || 0) + 1;
    Promise.all([this.pool(cart), this.__upsellP || Promise.resolve([])]).then(function (both) {
      var pool = both[0], ups = both[1] || [], M = window.SNHBundleMap, hide = {};
      var hideCat = {};
      ups.forEach(function (o) { (o.missing || []).forEach(function (c) { var m = M && M.c[c[0]]; if (m) { hide[m[0]] = 1; if (window.SNHReco) hideCat[SNHReco.detect({ title: m[1] })] = 1; } }); });
      delete hideCat[''];
      if (run !== self.suggRun) return;
      self.__picked = [];
      var cards, head;
      if (window.SNHReco && SNHReco.rules && pool.bars) {
        var d = SNHReco.rules(cart, pool, Object.assign({}, self.cfg, { aov: (self.reco || {}).aov, aovWindow: (self.reco || {}).aovWindow }), self.reco, self.mode);
        self.el.setAttribute('data-cart-decision', JSON.stringify(d.log));
        cards = d.items.filter(function (p) { return !hide[p.id] && !hideCat[p.cat || SNHReco.detect(p)]; }).slice(0, 2).map(function (p) { return self.card(p, p.why); });
        head = '<span>Goes well with your order</span>';
      } else if (window.SNHReco && pool.bars) {
        var d = SNHReco.decide(cart, pool, self.cfg, self.reco, self.mode);
        self.el.setAttribute('data-cart-decision', JSON.stringify(d.log));
        cards = d.items.map(function (p) { return self.card(p, p.why); });
        head = '<span>' + esc(d.head) + '</span>' + (d.cap ? '<small>' + esc(d.cap) + '</small>' : '');
      } else {
        var d = decide(cart, pool, self.cfg, self.mode);
        self.el.setAttribute('data-cart-decision', JSON.stringify(d.log));
        cards = d.items.map(function (p) { return self.card(p, d.rule === 'close' ? 'Unlocks free delivery' : ''); });
        if (d.comp) cards.push(self.card(d.comp, d.why));
        head = '<span>' + (d.rule === 'close' ? 'Close the gap' : 'Goes with your order') + '</span>';
      }
      if (!cards.length) { box.hidden = true; box.innerHTML = ''; return; }
      var one23 = R23() && cards.length === 1 && self.__picked && self.__picked.length === 1;
      if (one23) cards = [row23(self.__picked[0][0], self.__picked[0][1])];
      box.innerHTML = '<p class="scd__bh">' + head + '</p><ul class="ssugs ' + (one23 ? 'ssugs--one' : 'ssugs--two') + '" role="list">' + cards.join('') + '</ul>';
      box.hidden = false; cleanSwap(box);
      self.emit('suggest', d);
    });
  };
  // compact carousel card: image, name, price, +
  /* Round 23: a lone recommendation is a compact row in the card family (image, brand + name, the reason, price, Add) */
  function row23(p, why) {
    var h = p.handle || String(p.url || '').split('/products/')[1] || '', multi = p.multi || (p.nv > 1);
    return '<li class="ssug ssug--row"><a class="srow__img" href="' + esc(p.url) + '" tabindex="-1" aria-hidden="true">' +
      (p.image ? '<img' + (framed(p.image) ? ' class="is-framed"' : '') + ' src="' + esc(img(p.image, 200)) + '" alt="" width="72" height="72" loading="lazy" data-clean-h="' + esc(h) + '" data-clean-v="' + (p.vid || '') + '">' : '') + '</a>' +
      '<div class="srow__b"><p class="srow__name"><a href="' + esc(p.url) + '" title="' + esc(p.title) + '">' + nameHtml(p.title, p.vendor).replace('<b>Sports Nutrition Hub</b>', '<b>SNH</b>') + '</a></p><p class="srow__why">' + esc(why || '') + '</p></div>' +
      '<div class="srow__f"><span class="srow__price">' + rs(p.price) + '</span>' +
      (multi ? '<button type="button" class="pc21__add" data-v2-pick="' + esc(h) + '" aria-haspopup="dialog" aria-label="Add ' + esc(p.title) + ': choose options">Add</button>'
             : '<button type="button" class="pc21__add" data-add="' + p.vid + '" aria-label="Add ' + esc(p.title) + ' to basket, ' + rs(p.price) + '">Add</button>') + '</div></li>';
  }
  Cart.prototype.card = function (p, why) {
    if (this.__picked) this.__picked.push([p, why]);
    if (R21) return card21(p, why, 'data-add');
    return '<li class="ssug"><a class="ssug__img' + (framed(p.image) ? ' is-framed' : '') + '" href="' + esc(p.url) + '" tabindex="-1" aria-label="' + esc(p.title) + '">' + (p.image ? '<img src="' + esc(img(p.image, 200)) + '" alt="" width="96" height="96" loading="lazy" data-clean-h="' + esc(p.handle || String(p.url || '').split('/products/')[1] || '') + '" data-clean-v="' + (p.vid || '') + '">' : '') + '</a>' +
      '<a class="ssug__t" href="' + esc(p.url) + '">' + esc(shortTitle(p.title, p.vendor)) + '</a>' +
      '<span class="ssug__f"><span class="ssug__p">' + rs(p.price) + (why ? '<i>' + esc(why) + '</i>' : '') + '</span>' +
      (p.multi ? '<button type="button" class="ssug__add" data-v2-pick="' + esc(p.handle || String(p.url).split('/products/')[1]) + '" aria-haspopup="dialog" aria-label="Choose options for ' + esc(p.title) + '">' + icons.plus + '</button>' : '<button type="button" class="ssug__add" data-add="' + p.vid + '" aria-label="Add ' + esc(p.title) + ' to basket, ' + rs(p.price) + '">' + icons.plus + '</button>') + '</span></li>';
  };
  Cart.prototype.mini = function (p, helper) {
    return '<li class="smini"><a class="smini__img' + (framed(p.image) ? ' is-framed' : '') + '" href="' + esc(p.url) + '" tabindex="-1" aria-label="' + esc(p.title) + '">' + (p.image ? '<img src="' + esc(img(p.image, 160)) + '" alt="" width="64" height="64" loading="lazy" data-clean-h="' + esc(p.handle || String(p.url || '').split('/products/')[1] || '') + '" data-clean-v="' + (p.vid || '') + '">' : '') + '</a>' +
      '<span class="smini__b"><a class="smini__t" href="' + esc(p.url) + '">' + esc(shortTitle(p.title, p.vendor)) + '</a><span class="smini__p">' + rs(p.price) + (helper ? ' · <i>' + esc(helper) + '</i>' : '') + '</span></span>' +
      (p.multi ? '<button type="button" class="smini__add" data-v2-pick="' + esc(p.handle || String(p.url).split('/products/')[1]) + '" aria-haspopup="dialog" aria-label="Choose options for ' + esc(p.title) + '">' + icons.plus + '</button>' : '<button type="button" class="smini__add" data-add="' + p.vid + '" aria-label="Add ' + esc(p.title) + ' to basket">' + icons.plus + '</button>') + '</li>';
  };

  /* ---------- bundle upsell (Theme settings → SNH bundle offers) ---------- */
  Cart.prototype.bundle = function (cart) {
    return;   // 27 Nov: retired; see Cart.prototype.upsell
    var box = $('[data-cart-bundle]', this.el), bs = this.cfg.bundles || [];
    if (!box) return;
    var inCart = {};
    cart.items.forEach(function (it) { inCart[it.product_id] = 1; });
    var hit = null;
    bs.some(function (b) {
      var have = b.items.filter(function (x) { return inCart[x.pid]; });
      var miss = b.items.filter(function (x) { return !inCart[x.pid] && x.available; });
      if (have.length && (miss.length || b.items.length === 1)) { hit = { b: b, have: have, miss: miss }; return true; }
      return false;
    });
    if (!hit) { box.hidden = true; box.innerHTML = ''; return; }
    var add = hit.b.items.length === 1 ? hit.b.items[0].vid + ':1' : hit.miss.map(function (x) { return x.vid + ':1'; }).join(',');
    var price = hit.miss.reduce(function (s, x) { return s + x.price; }, 0);
    var name = (function () { var li = cart.items.filter(function (it) { return it.product_id === hit.have[0].pid; })[0]; return li ? shortTitle(li.product_title, li.vendor) : hit.have[0].title; })();
    // Round 13: one compact mini-card (pack shots of what's missing, the offer, one button), not a collapsed row
    var pics = (hit.miss.length ? hit.miss : hit.b.items).slice(0, 2).filter(function (x) { return x.image; });
    box.innerHTML = '<div class="sbm">' + (pics.length ? '<span class="sbm__img">' + pics.map(function (x) { return '<img src="' + esc(x.image) + '" alt="" width="48" height="48" loading="lazy">'; }).join('') + '</span>' : '') +
      '<p class="sbm__t"><span class="sbm__eb">' + icons.tag + 'Bundle' + (hit.b.save ? ' · ' + esc(hit.b.save) : '') + '</span><b>' + esc(hit.b.title) + '</b>' + (hit.miss.length ? '<small>Adds ' + esc(shortTitle(hit.miss[0].title, '')) + (hit.miss.length > 1 ? ' + ' + (hit.miss.length - 1) + ' more' : '') + '</small>' : '') + '</p>' +
      '<button type="button" class="sbm__go" data-add="' + add + '" aria-label="' + esc((hit.b.items.length === 1 ? 'Make it a pair' : 'Complete the ' + hit.b.title) + (price ? ', ' + rs(price) : '')) + '">' + (hit.b.items.length === 1 ? 'Make it a pair' : 'Add' + (price ? ' · ' + rs(price) : '')) + '</button></div>';
    box.hidden = false;
  };

  /* ---------- picks: the member's goal collection, else bestsellers ---------- */
  Cart.prototype.picksList = function () {
    var c = this.cfg, key = 'picks_' + c.picks;
    if (!c.picks) return Promise.resolve([]);
    return listCache[key] || (listCache[key] = json(root + 'collections/' + encodeURIComponent(c.picks) + '/products.json?limit=60').then(function (j) { return j.products || []; }).catch(function () { return []; }));
  };
  Cart.prototype.picks = function (cart) {
    var self = this, c = this.cfg, box = $('[data-cart-picks]', this.el);
    if (!box) return;
    // hand-picked bestsellers (setting) come first; else the goal / bestsellers collection
    if (c.picksProducts && c.picksProducts.length) {
      var inC = {};
      (cart.items || []).forEach(function (it) { inC[it.product_id] = 1; });
      var hp = c.picksProducts.filter(function (x) { return !inC[x.id]; }).slice(0, 4);
      box.innerHTML = hp.length ? '<p class="scd__bh"><span>' + esc(c.picksLabel || 'Bestsellers right now') + '</span></p><ul class="sminis' + (this.mode === 'page' ? ' sminis--grid' : '') + '" role="list">' + hp.map(function (x) { return self.mini(x, ''); }).join('') + '</ul>' : '';
      return;
    }
    if (!c.picks) return;
    this.picksList().then(function (list) {
      var inCart = {};
      (cart.items || []).forEach(function (it) { inCart[it.product_id] = 1; });
      var picks = list.filter(function (x) { return !inCart[x.id] && (x.variants || []).some(function (v) { return v.available !== false; }); }).slice(0, 4).map(function (x) {
        var v = (x.variants || []).filter(function (v) { return v.available !== false; })[0];
        return { id: x.id, vid: v.id, title: x.title, vendor: x.vendor, price: cents(v.price), image: (x.images && x.images[0] && (x.images[0].src || x.images[0])) || '', url: '/products/' + x.handle, multi: x.variants.length > 1 };
      });
      if (!picks.length) { box.innerHTML = ''; return; }
      box.innerHTML = '<p class="scd__bh"><span>' + esc(c.picksLabel || 'Bestsellers right now') + '</span></p><ul class="sminis" role="list">' + picks.map(function (x) { return self.mini(x, ''); }).join('') + '</ul>';
    });
  };

  /* ---------- Round 19 #7: bundle products, found automatically ----------
     Every product in the bundle collections (Theme settings → SNH bundle offers → Bundle collections) is a bundle;
     what it contains comes from its description: a sentence that starts with the item's brand (AN, RAW, SiS,
     REVIVE, SNH …) followed by the item's full base name ("AN Creatine Monohydrate (50 Servings) is …"); a size in
     brackets must match the item's size. Overrides (Theme settings → Bundle contents): "bundle = a, b" / "+ a" / "- a".
     The data loads once per session (sessionStorage snh_bmap2). SNHCart.bundleMatch(item, bundle) is pure (QA). */
  var BRANDS = { 'applied nutrition': ['an', 'applied nutrition'], raw: ['raw'], 'science in sport': ['sis', 'science in sport'], revive: ['revive'], myprotein: ['myprotein', 'mp'], 'trace minerals': ['trace'], 'sports nutrition hub (snh)': ['snh'], 'healthspan elite': ['healthspan'], ehplabs: ['ehp', 'ehplabs'], muscletech: ['muscletech'], phd: ['phd'] };
  var B_UNIT = /^\(?\d+(\.\d+)?(g|kg|ml|l|lb|lbs|mg|mcg|iu)\)?$/i, B_CNT = /^(servings?|caps(ules)?|tabs|tablets|sachets|softgels|gels|pack|x)\)?$/i;
  function bNorm(s) { return String(s || '').toLowerCase().replace(/&amp;/g, '&').replace(/[,:;]|\s[-–]\s/g, ' ').replace(/\s+/g, ' ').trim(); }
  function bToks(vendor) { var v = String(vendor || '').toLowerCase(); return BRANDS[v] || [v.split(' ')[0]]; }
  function bBase(title, vendor) {
    var v0 = String(vendor || '').split(' (')[0], t = String(title || '').replace(new RegExp('^' + v0.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '( NUTRITION)?\\s+', 'i'), '') || title;
    var w = bNorm(t).split(' '), b = [];
    for (var i = 0; i < w.length; i++) { var x = w[i], nx = w[i + 1] || ''; if (B_UNIT.test(x) || x.charAt(0) === '(' || (/^\d+$/.test(x) && +x >= 10 && B_CNT.test(nx))) break; b.push(x); }
    bToks(vendor).some(function (t) { var tw = t.split(' '); if (b.slice(0, tw.length).join(' ') === t) { b = b.slice(tw.length); return true; } return false; });
    return b;
  }
  function bSentences(html) {
    var out = [], txt = String(html || '').replace(/<\/(p|li|h\d)>|<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, ' ');
    var el = document.createElement('textarea'); el.innerHTML = txt; txt = el.value;
    txt.split('\n').forEach(function (para) { para.split(/(?<=[a-z0-9)])[.!?]\s+(?=[A-Z])/).forEach(function (s) { s = bNorm(s); if (s) out.push(s); }); });
    return out;
  }
  function nums(s) { return String(s).match(/\d+(?:\.\d+)?/g) || []; }
  function bundleMatch(item, b) {
    var h = item.handle;
    if (b.only) return b.only.indexOf(h) > -1;
    if (b.minus && b.minus.indexOf(h) > -1) return false;
    if (b.plus && b.plus.indexOf(h) > -1) return true;
    var bw = bBase(item.title, item.vendor), toks = bToks(item.vendor);
    if (!bw.length) return false;
    var name = bw.join(' '), code = bw.length === 1 && bw[0].indexOf('-') > -1 && bw[0].length >= 5;
    if (bw.length < 2 && name.length < 8 && !code) return false;
    return (b.sent || []).some(function (s) {
      var t = toks.filter(function (t) { return s.indexOf(t + ' ') === 0; })[0]; if (!t) return false;
      var rest = s.slice(t.length + 1).split(' '), k = 0;
      while (k < bw.length && k < rest.length && (rest[k] === bw[k] || (k === bw.length - 1 && bw[k].length > 3 && rest[k].indexOf(bw[k]) === 0))) k++;
      // the full name, or a product code like "ISO-XP" / "BEEF-XP" as the first word ("AN ISO-XP 1KG delivers …")
      if (k < bw.length && !(k >= 1 && bw[0].indexOf('-') > -1 && bw[0].length >= 5)) return false;
      var m = rest.slice(k, k + 6).join(' ').match(/^[^()]{0,20}\(([^)]*)\)/), a = m ? nums(m[1]) : [], tn = nums(item.title);
      return !(a.length && tn.length && !a.some(function (x) { return tn.indexOf(x) > -1; }));
    });
  }
  var bundlePromise = null;
  function loadBundles(ab) {
    if (bundlePromise) return bundlePromise;
    var KEY = 'snh_bmap3', cached = null;
    try { cached = JSON.parse(sessionStorage.getItem(KEY) || 'null'); } catch (e) {}
    var sig = (ab.cols || []).join(',') + '|' + (ab.map || '');
    var over = {};
    String(ab.map || '').split(/\n/).forEach(function (l) { var m = l.trim().match(/^([a-z0-9-]+)\s*([=+-])\s*(.+)$/i); if (!m) return; var o = over[m[1]] = over[m[1]] || {}, list = m[3].split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(Boolean); o[m[2] === '=' ? 'only' : m[2] === '+' ? 'plus' : 'minus'] = list; });
    var retail = {}; String(ab.retail || '').split(',').forEach(function (p) { var kv = p.split('='); if (kv[1]) retail[kv[0]] = +kv[1]; });
    var apply = function (list) { return list.map(function (b) { var o = over[b.h] || {}; return Object.assign({}, b, { only: o.only || null, plus: o.plus || null, minus: o.minus || null }); }); };
    if (cached && cached.sig === sig && Date.now() - cached.at < 18e5) return (bundlePromise = Promise.resolve(apply(cached.list)));
    var failed = false;
    bundlePromise = Promise.all((ab.cols || []).map(function (c) { return json(root + 'collections/' + encodeURIComponent(c) + '/products.json?limit=250').then(function (j) { return j.products || []; }).catch(function () { failed = true; return []; }); }))
      .then(function (sets) {
        var seen = {}, list = [];
        sets.forEach(function (s) { s.forEach(function (p) {
          if (seen[p.id]) return; seen[p.id] = 1;
          var v = (p.variants || []).filter(function (x) { return x.available; })[0]; if (!v) return;
          var price = cents(v.price), cmp = cents(v.compare_at_price || 0), was = cmp > price ? cmp : (retail[p.handle] || 0);
          list.push({ id: p.id, h: p.handle, t: p.title, u: '/products/' + p.handle, i: (p.images && p.images[0] && p.images[0].src) || '', vid: v.id, p: price, r: was, s: Math.max(0, was - price), sent: bSentences(p.body_html) });
        }); });
        // a failed / rate-limited fetch is never cached: the next render tries again
        if (failed || !list.length) bundlePromise = null;
        else try { sessionStorage.setItem(KEY, JSON.stringify({ sig: sig, at: Date.now(), list: list })); } catch (e) {}
        return apply(list);
      });
    return bundlePromise;
  }
  Cart.prototype.autoBundles = function (cart) {
    return;   // 27 Nov: retired; the per-item bundle upsell (Cart.prototype.upsell) replaces "Make it a bundle"
    var self = this, ab = this.cfg.autoBundles;
    if (!ab || !ab.on || !cart.item_count) { var bn = $('[data-bundle-win]', this.el); if (bn) bn.remove(); return; }
    loadBundles(ab).then(function (bundles) {
      if (self.__lastCart !== cart) return;   // a newer render took over
      // nothing loaded (rate-limited / offline): one more try a few seconds later
      if (!bundles.length) { if (!self.__abRetry) { self.__abRetry = true; setTimeout(function () { if (self.__lastCart === cart) self.autoBundles(cart); }, 5000); } return; }
      self.__abRetry = false;
      var byId = {}; bundles.forEach(function (b) { byId[b.id] = b; });
      var lines = cart.items.map(function (it) { return { it: it, item: { handle: it.handle, title: it.product_title, vendor: it.vendor } }; });
      // 1. bundle unlocked: bundle products in the basket (their saving × qty), and settings offers that are complete
      var saving = 0, names = [];
      lines.forEach(function (l) { var b = byId[l.it.product_id]; if (b || /bundle/i.test(l.it.product_type || '')) { if (b) saving += b.s * l.it.quantity; names.push(shortTitle(l.it.product_title, l.it.vendor)); } });
      var inCart = {}; cart.items.forEach(function (it) { inCart[it.product_id] = 1; });
      (self.cfg.bundles || []).forEach(function (o) { if (o.items.length > 1 && o.items.every(function (x) { return inCart[x.pid]; })) names.push(o.title); });
      self.bundleWin(names, saving, ab);
      // 2. make it a bundle: under the first basket line a bundle contains (bundle not in the basket yet)
      // 26 Nov: ONE "Make it a bundle" row for the whole basket (the best match), under the items, not one per item
      var used = {}, row = $('[data-cart-bundle-row]', self.el), done = false;
      if (row) { row.hidden = true; row.innerHTML = ''; }
      lines.forEach(function (l, n) {
        if (done) return;
        if (byId[l.it.product_id] || /bundle/i.test(l.it.product_type || '')) return;
        var best = null;
        bundles.forEach(function (b) {
          if (inCart[b.id] || used[b.id] || !bundleMatch(l.item, b)) return;
          var cover = lines.filter(function (x) { return !byId[x.it.product_id] && bundleMatch(x.item, b); });
          // most basket items covered first, then the closest fit (the cheapest bundle: fewest extras), then the saving
          var sc = cover.length * 1e12 - b.p * 1e3 + b.s / 1e3;
          if (!best || sc > best.sc) best = { b: b, cover: cover, sc: sc };
        });
        if (!best) return;
        used[best.b.id] = 1;
        var keys = best.cover.map(function (x) { return x.it.key; }).join(',');
        var what = best.cover.map(function (x) { return shortTitle(x.it.product_title, x.it.vendor); });
        var box = document.createElement('div'); box.className = 'sbo';
        // Post-launch: one compact row under the item ("Make it a bundle, save Rs X · Add"); the bundle name is the link
        box.className = 'sbo sbo--row';
        box.innerHTML = '<a class="sbo__t" href="' + esc(best.b.u) + '" title="' + esc(best.b.t + ' · ' + rs(best.b.p) + ' · swaps your ' + (what.length > 1 ? what.slice(0, -1).join(', ') + ' and ' + what[what.length - 1] : what[0])) + '">' + icons.tag +
          '<span><span class="sbo__lead">Make it a bundle</span><span class="sbo__short">Bundle</span>' + (best.b.s ? ', <b>save ' + rs(best.b.s) + '</b>' : '') + '</span></a>' +
          '<button type="button" class="sbo__go" data-swap="' + best.b.vid + '" data-swap-keys="' + esc(keys) + '" aria-label="Swap to the ' + esc(best.b.t) + ', ' + rs(best.b.p) + '">Add</button>';
        if (row) { row.appendChild(box); row.hidden = false; done = true; var sbd = $('[data-cart-bundle]', self.el); if (sbd) { sbd.hidden = true; sbd.innerHTML = ''; } }
      });
    });
  };
  Cart.prototype.bundleWin = function (names, saving, ab) {
    // 26 Nov: no "Bundle unlocked" banner any more: the bundle saving shows once, as a green line in the totals
    var old = $('[data-bundle-win]', this.el); if (old) old.remove();
    return;
    // 14 Nov: a rounded card — 24 px tick, "Bundle unlocked" + "You're saving Rs X" — that slides in with a short
    // confetti burst once per unlock (not on re-renders or reloads); reduced motion: a plain fade, no confetti
    var cur = $('[data-bundle-win]', this.el);
    if (!names.length) {
      if (cur) cur.remove();
      try { sessionStorage.removeItem('snh_bwin'); } catch (e) {}   // a later unlock celebrates again
      return;
    }
    var key = names.slice().sort().join('|') + '#' + saving;
    var html = '<span class="sbw__ic" aria-hidden="true">' + icons.check + '</span><p title="' + esc(names.join(' + ')) + '"><b>Bundle unlocked</b>' +
      (saving > 0 ? '<span class="sbw__s">You\'re saving ' + rs(saving) + '</span>' : '<span class="sbw__s">' + esc(names.join(' + ')) + '</span>') + '</p>';
    if (!cur) { cur = document.createElement('div'); cur.className = 'sbw'; cur.setAttribute('role', 'status'); cur.setAttribute('data-bundle-win', ''); this.body.insertBefore(cur, this.body.firstChild); }
    if (cur.__html !== html) { cur.innerHTML = html; cur.__html = html; }
    var seen = ''; try { seen = sessionStorage.getItem('snh_bwin') || ''; } catch (e) {}
    var unlockOnly = seen.split('#')[0] === key.split('#')[0];   // same bundles, only the quantity / saving changed
    try { sessionStorage.setItem('snh_bwin', key); } catch (e) {}
    if (seen === key || unlockOnly) return;
    var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    cur.classList.remove('is-new', 'is-fade'); void cur.offsetWidth;
    cur.classList.add(reduce ? 'is-fade' : 'is-new');
    setTimeout(function () { cur.classList.remove('is-new', 'is-fade'); }, 400);
    if (!reduce) confetti(cur);
  };
  // tiny canvas burst from the banner: ~40 flakes in SNH orange, green and white, 1.2 s, then the canvas is removed
  function confetti(host) {
    var cv = document.createElement('canvas'), r = host.getBoundingClientRect(), W = Math.round(r.width + 40), H = Math.round(r.height + 120), dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.className = 'sbw__fx'; cv.setAttribute('aria-hidden', 'true'); cv.width = W * dpr; cv.height = H * dpr; cv.style.width = W + 'px'; cv.style.height = H + 'px';
    host.appendChild(cv);
    var c = cv.getContext('2d'); if (!c) { cv.remove(); return; }
    c.scale(dpr, dpr);
    var cols = ['#E0521C', '#F28C55', '#1E9E57', '#7ED3A0', '#FFFFFF'], P = [], ox = 34, oy = 60 + r.height / 2;
    for (var i = 0; i < 42; i++) { var a = -Math.PI / 2 + (Math.random() - .5) * 2.4, v = 2.4 + Math.random() * 3.6; P.push({ x: ox + Math.random() * (r.width * .6), y: oy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1, s: 3 + Math.random() * 4, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: cols[i % cols.length] }); }
    var t0 = 0;
    (function f(t) {
      if (!t0) t0 = t; var k = (t - t0) / 1200;
      c.clearRect(0, 0, W, H);
      if (k >= 1 || !cv.isConnected) { cv.remove(); return; }
      c.globalAlpha = k < .7 ? 1 : (1 - k) / .3;
      P.forEach(function (p) {
        p.vy += .12; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.r += p.vr;
        c.save(); c.translate(p.x, p.y); c.rotate(p.r); c.fillStyle = p.c; c.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * .66);
        if (p.c === '#FFFFFF') { c.strokeStyle = 'rgba(30,122,67,.45)'; c.lineWidth = .8; c.strokeRect(-p.s / 2, -p.s / 3, p.s, p.s * .66); }
        c.restore();
      });
      requestAnimationFrame(f);
    })(performance.now());
    requestAnimationFrame(function (t) { t0 = t; });
  }
  Cart.prototype.swap = function (vid, keys, btn) {
    if (btn.getAttribute('aria-busy') === 'true') return;
    var self = this, cart = this.__lastCart || { items: [] }, updates = {};
    String(keys || '').split(',').filter(Boolean).forEach(function (k) { var it = cart.items.filter(function (x) { return x.key === k; })[0]; if (it) updates[k] = Math.max(0, it.quantity - 1); });
    btn.setAttribute('aria-busy', 'true');
    var post = function (u, body) { return fetch(root + u, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(body) }).then(function (r) { if (!r.ok) throw new Error(r.status); return r; }); };
    post('cart/add.js', { items: [{ id: +vid, quantity: 1 }] })
      .then(function () { return Object.keys(updates).length ? post('cart/update.js', { updates: updates }) : null; })
      .then(function () { return json(root + 'cart.js'); })
      .then(function (c) { btn.removeAttribute('aria-busy'); broadcast(c, null); })
      .catch(function () { btn.removeAttribute('aria-busy'); btn.classList.add('is-err'); btn.textContent = 'Try again'; });
  };
  window.__snhBundleMatch = bundleMatch; window.__snhBundleBase = bBase; window.__snhBundleSent = bSentences;

  /* ---------- actions ---------- */
  Cart.prototype.click = function (e) {
    var q = e.target.closest('[data-qty]'), a = e.target.closest('[data-add]'), acc = e.target.closest('[data-account-open]');
    if (acc && document.querySelector('.acp')) { e.preventDefault(); var d = drawerEl(); if (d && d.open && typeof d.hide === 'function') d.hide(); document.dispatchEvent(new CustomEvent('snh:account-open', { detail: { from: acc } })); return; }
    if (q) { e.preventDefault(); this.change(q.closest('[data-key]').getAttribute('data-key'), +q.getAttribute('data-qty'), q); }
    else if (a) { e.preventDefault(); this.add(a.getAttribute('data-add'), a); }
    else if (e.target.closest('[data-upsell]')) { e.preventDefault(); this.doUpsell(e.target.closest('[data-upsell]')); }
    else if (e.target.closest('[data-swap]')) { var sw = e.target.closest('[data-swap]'); e.preventDefault(); this.swap(sw.getAttribute('data-swap'), sw.getAttribute('data-swap-keys'), sw); }
  };
  Cart.prototype.change = function (key, qty, btn) {
    if (this.busy) return;
    var self = this, li = btn.closest('.sline');
    this.busy = true;
    if (li) li.classList.add('is-busy');
    fetch(root + 'cart/change.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ id: key, quantity: Math.max(0, qty) }) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok) throw new Error(j.description || j.message || 'error'); return j; }); })
      .then(function (cart) { self.busy = false; broadcast(cart, self); })
      .catch(function (err) { self.busy = false; if (li) { li.classList.remove('is-busy'); var p = document.createElement('p'); p.className = 'sline__err'; p.setAttribute('role', 'alert'); p.textContent = /stock|available|quantity/i.test(err.message) ? 'No more in stock right now.' : "That didn't save. Try again."; li.querySelector('.sline__b').appendChild(p); } });
  };
  Cart.prototype.add = function (spec, btn) {
    if (btn.getAttribute('aria-busy') === 'true') return;
    var items = String(spec).split(',').map(function (x) { var a = x.split(':'); return { id: +a[0], quantity: +a[1] || 1 }; }).filter(function (i) { return i.id; });
    btn.setAttribute('aria-busy', 'true');
    fetch(root + 'cart/add.js', { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ items: items }) })
      .then(function (r) { if (!r.ok) throw new Error(r.status); return json(root + 'cart.js'); })
      .then(function (cart) { btn.removeAttribute('aria-busy'); broadcast(cart, null); })
      .catch(function () { btn.removeAttribute('aria-busy'); btn.classList.add('is-err'); setTimeout(function () { btn.classList.remove('is-err'); }, 1600); });
  };
  Cart.prototype.emit = function (name, cart) { this.el.dispatchEvent(new CustomEvent('snh-cart:' + name, { bubbles: true, detail: { cart: cart } })); };

  /* ---------- wiring ---------- */
  var carts = [];
  function broadcast(cart, from) {
    carts.forEach(function (c) { c.render(cart); });
    // the header count (Impact's <cart-count>) and anything else listening; marked so we don't refetch our own change
    document.documentElement.dispatchEvent(new CustomEvent('cart:change', { bubbles: true, detail: { cart: cart, snh: true } }));
  }
  function refreshAll(open) {
    return json(root + 'cart.js').then(function (cart) {
      carts.forEach(function (c) { c.render(cart); });
      if (open) openDrawer();
      return cart;
    });
  }
  function drawerEl() { return document.getElementById('cart-drawer'); }
  function openDrawer() { var d = drawerEl(); if (d && typeof d.show === 'function' && !d.open) d.show(); }
  document.addEventListener('variant:add', function () { refreshAll(true); });
  document.addEventListener('cart:refresh', function () { refreshAll(false); });
  document.addEventListener('cart:change', function (e) { if (e.detail && e.detail.snh) return; if (e.detail && e.detail.cart && e.detail.cart.items) carts.forEach(function (c) { c.render(e.detail.cart); }); else refreshAll(false); });
  // the basket toast: after the drawer closes with items in it (your old drawer's "recent" pill)
  var toast;
  function showToast(cart) {
    if (!cart || !cart.item_count) return;
    if (!toast) { toast = document.createElement('div'); toast.className = 'stoast'; toast.setAttribute('role', 'status'); document.body.appendChild(toast); toast.addEventListener('click', function (e) { if (e.target.closest('[data-toast-open]')) { toast.classList.remove('is-on'); openDrawer(); } }); }
    toast.innerHTML = '<span><b>' + cart.item_count + ' item' + (cart.item_count === 1 ? '' : 's') + '</b> · ' + rs(cart.total_price) + '</span><button type="button" data-toast-open>View basket</button>';
    toast.classList.add('is-on');
    clearTimeout(toast.__t); toast.__t = setTimeout(function () { toast.classList.remove('is-on'); }, 6000);
  }
  /* Round 23: the basket is a panel from the right at every width (on phones the theme used a bottom sheet), moved
     with transform and opacity only: 320ms, one ease. On touch screens a swipe to the right closes it. The theme's own
     show / hide still run everything else (focus trap, scroll lock, events). Reduced motion keeps the theme's fade. */
  function drawer23(d) {
    var EASE = 'cubic-bezier(.32, .72, 0, 1)', DUR = 320;
    var part = function (n) { return d.shadowRoot && d.shadowRoot.querySelector('[part="' + n + '"]'); };
    try { Object.defineProperty(d, 'openFrom', { configurable: true, get: function () { return 'right'; } }); } catch (e) {}
    var noMotion = reduce || (window.themeVariables && themeVariables.settings && themeVariables.settings.reduceDrawerAnimation) || !Element.prototype.animate;
    if (!noMotion && typeof d._showTransition === 'function') {
      d._showTransition = function (animate) {
        this._setInitialPosition();
        var c = part('content'), o = part('overlay'), x = part('outside-close-button'), dur = animate === false ? 0 : DUR, self = this;
        if (!c || !o) return Promise.resolve();
        this.style.opacity = '1'; this.style.visibility = 'visible'; c.style.clipPath = 'none'; c.style.transform = ''; if (x) x.style.opacity = '1';
        [].forEach.call(c.children, function (k) { k.style.opacity = ''; });
        var a = c.animate([{ transform: 'translateX(100%)' }, { transform: 'translateX(0)' }], { duration: dur, easing: EASE });
        var b = o.animate([{ opacity: 0 }, { opacity: 1 }], { duration: dur, easing: 'ease-out' });
        return Promise.all([a.finished, b.finished]).catch(function () {}).then(function () { self.classList.add('show-close-cursor'); });
      };
      d._hideTransition = function () {
        var c = part('content'), o = part('overlay'), self = this;
        if (!c || !o) { this.style.visibility = 'hidden'; return Promise.resolve(); }
        var from = c.style.transform || 'translateX(0)';
        var a = c.animate([{ transform: from }, { transform: 'translateX(100%)' }], { duration: DUR * .85, easing: EASE, fill: 'forwards' });
        var b = o.animate([{ opacity: getComputedStyle(o).opacity }, { opacity: 0 }], { duration: DUR * .85, easing: 'ease-out', fill: 'forwards' });
        return Promise.all([a.finished, b.finished]).catch(function () {}).then(function () {
          self.style.visibility = 'hidden'; self.style.opacity = '0'; c.style.transform = ''; o.style.opacity = ''; a.cancel(); b.cancel(); self.classList.remove('show-close-cursor');
        });
      };
    }
    // swipe to the right closes (touch only; a mostly-vertical move scrolls as usual; rows that scroll sideways keep their swipe)
    var sx = 0, sy = 0, dx = 0, drag = 0, t0 = 0;
    var sideScroller = function (n) { for (; n && n !== d; n = n.parentElement) { if (n.scrollWidth > n.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(n).overflowX)) return true; } return false; };
    d.addEventListener('touchstart', function (e) { drag = 0; if (e.touches.length !== 1 || !drawerOpen(d) || sideScroller(e.target)) { drag = -1; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; dx = 0; t0 = Date.now(); }, { passive: true });
    d.addEventListener('touchmove', function (e) {
      if (drag < 0) return; var c = part('content'), o = part('overlay'); if (!c) return;
      var x = e.touches[0].clientX - sx, y = e.touches[0].clientY - sy;
      if (!drag) { if (Math.abs(x) < 10 && Math.abs(y) < 10) return; if (x > 0 && Math.abs(x) > Math.abs(y) * 1.4) drag = 1; else { drag = -1; return; } }
      dx = Math.max(0, x); c.style.transform = 'translateX(' + dx + 'px)'; if (o) o.style.opacity = String(Math.max(.2, 1 - dx / (c.offsetWidth || 320)));
    }, { passive: true });
    var end = function () {
      if (drag !== 1) { drag = 0; return; } drag = 0;
      var c = part('content'), o = part('overlay'); if (!c) return;
      var fast = dx / Math.max(1, Date.now() - t0) > .5;
      if (dx > 90 || (fast && dx > 30)) { if (noMotion) { c.style.transform = ''; if (o) o.style.opacity = ''; } d.hide(); return; }
      if (noMotion) { c.style.transform = ''; if (o) o.style.opacity = ''; return; }
      var back = c.animate([{ transform: 'translateX(' + dx + 'px)' }, { transform: 'translateX(0)' }], { duration: 200, easing: EASE }); c.style.transform = ''; if (o) o.style.opacity = ''; void back;
    };
    d.addEventListener('touchend', end, { passive: true }); d.addEventListener('touchcancel', end, { passive: true });
  }
  function init() {
    var d = drawerEl();
    var make = function (el) { if (!el.__cart) { el.__cart = new Cart(el); carts.push(el.__cart); } return el.__cart; };
    // Post-launch speed: the closed drawer's basket (cart + 60-product picks fetch) is built when the browser is idle
    // after load, or the moment the drawer opens, not during page load. The cart page and other roots build at once.
    $$('[data-cart-root]').forEach(function (el) {
      if (d && d.contains(el) && !d.open && !d.hasAttribute('open')) {
        if (el.__cartQueued) return; el.__cartQueued = true;
        var go = function () { make(el); };
        var idleRun = window.requestIdleCallback ? function () { requestIdleCallback(go, { timeout: 4000 }); } : function () { setTimeout(go, 2500); };
        if (document.readyState === 'complete') idleRun(); else window.addEventListener('load', idleRun, { once: true });
      } else make(el);
    });
    if (d && R23() && !d.__r23) { d.__r23 = true; drawer23(d); }
    if (d && !d.__snhWatch) {
      d.__snhWatch = true;
      d.addEventListener('dialog:before-show', function () { var c = d.querySelector('[data-cart-root]'); if (c) make(c); });
      d.addEventListener('dialog:after-show', function () { var c = d.querySelector('[data-cart-root]'); if (c) make(c).refresh(); if (toast) toast.classList.remove('is-on'); });
      d.addEventListener('dialog:after-hide', function () { var c = d.querySelector('[data-cart-root]'); if (c && c.__cart) showToast(c.__cart.cart); });
      // R21: on a phone the back button closes the open basket instead of leaving the page
      if (window.history && history.pushState) {
        var hOn = false, hPop = false;
        d.addEventListener('dialog:after-show', function (e) { if (e.target !== d || hOn || !window.matchMedia(R23() ? '(max-width: 749px)' : '(max-width: 699px)').matches) return; try { history.pushState({ snhBasket: 1 }, ''); hOn = true; } catch (x) {} });
        d.addEventListener('dialog:after-hide', function (e) { if (e.target !== d || !hOn) return; hOn = false; if (hPop) { hPop = false; return; } try { if (history.state && history.state.snhBasket) { window.__snhBasketPop = Date.now(); history.back(); } } catch (x) {} });
        window.addEventListener('popstate', function () { if (hOn && (d.open || d.hasAttribute('open'))) { window.__snhBasketPop = Date.now(); hPop = true; d.hide(); } });
      }
    }
  }
  /* ---------- Round 14: the recommendation widget, the same engine outside the cart ----------
     <div data-snh-reco="pdp|empty|account|search|404" data-handle="(PDP product)" data-limit="4" data-heading="…">
     Seeds: the PDP product, else the basket, else recently viewed; members add their order history + goal (the
     drawer's cart JSON). Pool: the seeds' complement collections, bars, bestsellers, Shopify's complementary picks for
     the seeds, recently viewed. Cards add in one tap (single variant) or open the quick-buy sheet. */
  function wcard(p) {
    var multi = p.multi || (p.nv > 1);
    if (R21) return card21(p, p.why, 'data-v2-add');
    return '<li class="ssug"><a class="ssug__img' + (framed(p.image) ? ' is-framed' : '') + '" href="' + esc(p.url) + '" tabindex="-1" aria-label="' + esc(p.title) + '">' + (p.image ? '<img src="' + esc(img(p.image, 300)) + '" alt="" width="150" height="150" loading="lazy" data-clean-h="' + esc(p.handle || String(p.url || '').split('/products/')[1] || '') + '" data-clean-v="' + (p.vid || '') + '">' : '') + '</a>' +
      '<a class="ssug__t" href="' + esc(p.url) + '">' + esc(shortTitle(p.title, p.vendor)) + '</a>' +
      '<span class="ssug__f"><span class="ssug__p">' + rs(p.price) + (p.why ? '<i>' + esc(p.why) + '</i>' : '') + '</span>' +
      (multi ? '<button type="button" class="ssug__add" data-v2-pick="' + esc(p.handle) + '" aria-haspopup="dialog" aria-label="Choose options for ' + esc(p.title) + '">' + icons.plus + '</button>'
             : '<button type="button" class="ssug__add" data-v2-add="' + p.vid + '" aria-label="Add ' + esc(p.title) + ' to basket, ' + rs(p.price) + '">' + icons.plus + '</button>') + '</span></li>';
  }
  function prod(h) { return productCache[h] || (productCache[h] = json(root + 'products/' + h + '.js').catch(function () { return null; })); }
  function widget(el) {
    var R = window.SNHReco, c = carts[0];
    if (!R || !c || el.__done) return;
    el.__done = true;
    var kind = el.getAttribute('data-snh-reco'), limit = +el.getAttribute('data-limit') || 4, h0 = el.getAttribute('data-handle');
    var reco = c.reco || {}, cfg = c.cfg || {}, cols = colMap(reco.collections), flat = function (a) { return [].concat.apply([], a); };
    json(root + 'cart.js').catch(function () { return { items: [] }; }).then(function (cart) {
      var hs = (h0 ? [h0] : []).concat(kind === 'pdp' ? [] : cart.items.map(function (i) { return i.handle; })).concat(kind === 'pdp' ? [] : R.viewed())
        .filter(function (x, i, a) { return x && a.indexOf(x) === i; }).slice(0, 4);
      return Promise.all(hs.map(prod)).then(function (ps) {
        var seeds = ps.filter(Boolean).map(function (p) { var n = norm(p, 'seed'); n.cat = R.detect(n); return n; });
        var cats = {}, targets = {};
        seeds.forEach(function (x) { if (x.cat) cats[x.cat] = 1; });
        R.parseMap(reco.complements).forEach(function (r) { if (r.from.some(function (f) { return f === '*' || cats[f]; })) r.to.forEach(function (t) { targets[t] = 1; }); });
        if (!seeds.length) (R.GOALS[reco.goal] || []).forEach(function (t) { targets[t] = 1; });
        delete targets['bars-snacks'];
        var catLists = Object.keys(targets).slice(0, 5).map(function (t) { return Promise.all((cols[t] || []).map(function (h) { return listOf(h, 30); })).then(function (ls) { return flat(ls).map(function (p) { var n = norm(p, 'category'); n.cat = t; return n; }); }); });
        var bars = Promise.all((cols['bars-snacks'] || []).map(function (h) { return listOf(h, 40); })).then(function (ls) { return flat(ls).map(function (p) { var n = norm(p, 'bars'); n.cat = 'bars-snacks'; return n; }); });
        var best = reco.bestsellers ? listOf(reco.bestsellers, 30) : c.picksList();
        var viewed = kind === 'pdp' ? Promise.resolve([]) : Promise.all(R.viewed().slice(0, 4).map(prod));
        return Promise.all([Promise.all(seeds.slice(0, 2).map(function (x) { return recs(x.id, 'complementary'); })), Promise.all(catLists), bars, best, viewed]).then(function (r) {
          var pool = { comp: flat(r[0]).map(function (p) { return norm(p, 'complementary'); }), cat: flat(r[1]), bars: r[2], best: r[3].map(function (p) { return norm(p, 'best'); }), viewed: r[4].filter(Boolean).map(function (p) { return norm(p, 'viewed'); }) };
          var d = R.browse(seeds, pool, cfg, reco, { limit: limit, pdp: kind === 'pdp', exclude: cart.items.map(function (i) { return i.product_id; }) });
          el.setAttribute('data-reco-decision', JSON.stringify(d.log));
          if (!d.items.length) return;
          var head = el.getAttribute('data-heading') || (kind === 'pdp' ? 'Goes well with' : kind === 'account' ? 'Picked for you' : seeds.length ? 'Goes with what you looked at' : 'Bestsellers right now');
          el.innerHTML = '<p class="snh-reco__h">' + esc(head) + '</p><ul class="ssugs snh-reco__list" role="list">' + d.items.map(wcard).join('') + '</ul>'; cleanSwap(el);
          el.hidden = false;
          el.dispatchEvent(new CustomEvent('snh-reco:render', { bubbles: true, detail: d }));
        });
      });
    }).catch(function () {}).then(function () { if (el.hasAttribute('data-hold')) { el.removeAttribute('data-hold'); el.style.minHeight = ''; if (!el.firstChild) { el.hidden = true; var pk0 = el.parentNode && el.parentNode.querySelector('[data-cart-picks]'); if (pk0) pk0.hidden = false; } } });
  }
  function widgets() { $$('[data-snh-reco]').forEach(widget); }

  window.SNHCart = { nameHtml: nameHtml, bname: bname, offersFor: offersFor, bundleMatch: bundleMatch, bundleBase: bBase, loadBundles: loadBundles, refresh: refreshAll, open: openDrawer, carts: carts, decide: decide, widget: widget, norm: norm };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
  // the widgets wait for idle time (they fetch a few collection lists)
  var idle = window.requestIdleCallback || function (f) { return setTimeout(f, 1200); };
  var startW = function () { idle(widgets); };
  if (document.readyState === 'complete') startW(); else window.addEventListener('load', startW);
  document.addEventListener('shopify:section:load', init);
})();
