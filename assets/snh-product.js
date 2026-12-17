/* SNH product page (sections/snh-product). Round 6, written from scratch.
   Gallery (thumbs, swipe, progress, follows the variant), variant change (radios → variant id → URL, then the
   [data-sp-sync] parts are re-rendered from the section through the Section Rendering API), quantity stepper,
   add to cart through the theme's cart flow (window.V2.add, so the drawer and count refresh), sticky add to cart,
   and the info dialogs. Nothing is moved in the DOM; there are no MutationObservers. */
(function () {
  'use strict';

  function init(root) {
    if (!root || root.__sp) return;
    root.__sp = true;
    var sid = root.getAttribute('data-section');
    var form = document.getElementById(root.getAttribute('data-form'));
    var idInput = root.querySelector('[data-sp-id]');
    var data = {};
    try { data = JSON.parse(root.querySelector('[data-sp-json]').textContent); } catch (e) { data.variants = []; }

    /* ---------- 14 Nov: long open detail sections (the description) are clamped on phones with "Read more" ---------- */
    (function () {
      if (!matchMedia('(max-width: 1023px)').matches) return;
      Array.prototype.forEach.call(document.querySelectorAll('.sp-det .det__body'), function (b) {
        if (b.__clamp) return; b.__clamp = true;
        var fit = function () {
          if (b.__open || b.classList.contains('is-clamped') || b.scrollHeight < 460) return;
          b.classList.add('is-clamped');
          var m = document.createElement('button'); m.type = 'button'; m.className = 'det__more'; m.textContent = 'Read more'; m.setAttribute('aria-expanded', 'false');
          m.addEventListener('click', function () { var open = b.classList.toggle('is-clamped') === false; b.__open = open; m.textContent = open ? 'Show less' : 'Read more'; m.setAttribute('aria-expanded', String(open)); if (!open) b.parentNode.scrollIntoView({ block: 'start' }); });
          b.parentNode.insertBefore(m, b.nextSibling);
        };
        fit(); var acc = b.previousElementSibling; if (acc) acc.addEventListener('click', function () { setTimeout(fit, 30); });
      });
      // images inside the details (nutrition tables etc.) open in the full-screen viewer too
      document.addEventListener('click', function (e) {
        var im = e.target.closest && e.target.closest('.sp-rte img, .sp-panelimg img'); if (!im || im.closest('a')) return;
        var g = document.querySelector('[data-sp-gal]'); if (!g) return;
        var ghost = document.createElement('li'); ghost.className = 'sp-slide'; ghost.hidden = true; var c = im.cloneNode(); c.setAttribute('data-full', im.currentSrc || im.src); ghost.appendChild(c);
        var list = g.querySelector('[data-sp-slides]'); list.appendChild(ghost); c.click(); setTimeout(function () { ghost.remove(); }, 0);
      });
    })();

    /* ---------- gallery ---------- */
    var list = root.querySelector('[data-sp-slides]');
    var slides = list ? Array.prototype.slice.call(list.querySelectorAll('[data-sp-slide]')) : [];
    var thumbs = Array.prototype.slice.call(root.querySelectorAll('[data-sp-thumb]'));
    var bar = root.querySelector('[data-sp-progress]');
    var rail = root.querySelector('.sp-rail');
    var count = root.querySelector('[data-sp-count]');
    var current = 0;
    // 14 Nov: a photo whose own background isn't white (studio grey, lifestyle shot) fills the frame edge to edge on a
    // background of its edge colour, instead of sitting inside a white border. Never cropped: still object-fit contain.
    var probe = document.createElement('canvas'); probe.width = probe.height = 48;
    function bleed(img) {
      var sl = img.closest('.sp-slide'); if (!sl || sl.__bled) return; sl.__bled = true;
      try {
        var c = probe.getContext('2d', { willReadFrequently: true }); c.clearRect(0, 0, 48, 48); c.drawImage(img, 0, 0, 48, 48);
        var d = c.getImageData(0, 0, 48, 48).data, n = 0, r = 0, g = 0, b = 0;
        for (var k = 0; k < 48; k++) [[k, 0], [k, 47], [0, k], [47, k]].forEach(function (q) { var o = (q[1] * 48 + q[0]) * 4; if (d[o + 3] > 200) { n++; r += d[o]; g += d[o + 1]; b += d[o + 2]; } });
        if (n < 150) return;                                   // transparent cut-out: keep the white frame
        r /= n; g /= n; b /= n;
        if ((r + g + b) / 3 > 238) return;                     // white / near-white background: nothing to do
        // 24 Nov: no full-bleed slides any more: every slide keeps the same white frame (one look per gallery)
        // a dark photo: the floating brand logo (no plate behind it any more) steps aside while this slide shows
        if ((r * .299 + g * .587 + b * .114) < 170) { sl.__dark = true; var stg2 = root.querySelector('.sp-stage'); if (stg2 && sl.hasAttribute('data-active')) stg2.classList.add('is-dark'); }
      } catch (e) {}
    }
    Array.prototype.forEach.call(root.querySelectorAll('.sp-slide img'), function (im) {
      if (im.complete && im.naturalWidth) bleed(im); else im.addEventListener('load', function () { bleed(im); }, { once: true });
    });

    function mark(i) {
      current = i;
      thumbs.forEach(function (t, k) { t.setAttribute('aria-selected', String(k === i)); });
      if (bar) bar.style.setProperty('--i', i);
      if (count) count.textContent = (i + 1) + ' / ' + slides.length;
      // 14 Nov: info images (nutrition panels etc.) get the whole frame: the counter and brand badge step aside
      var stg = root.querySelector('.sp-stage'), sl = slides[i];
      // Round 14: a panel-shaped image (clearly wider or taller than square, e.g. a nutrition table) counts as info too
      var im = sl && !sl.classList.contains('sp-slide--clean') ? sl.querySelector('img') : null, ar = im && im.naturalHeight ? im.naturalWidth / im.naturalHeight : 1;
      if (stg && sl) stg.classList.toggle('is-info', sl.classList.contains('sp-slide--info') || ar > 1.25 || ar < 0.8);
      if (stg && sl) stg.classList.toggle('is-dark', !!sl.__dark);
      slides.forEach(function (x, k) { if (k === i) x.setAttribute('data-active', ''); else x.removeAttribute('data-active'); });
      var t = thumbs[i];
      if (t && rail && rail.scrollHeight > rail.clientHeight + 2) {
        rail.scrollTo({ top: Math.max(0, t.offsetTop - rail.clientHeight / 2 + t.offsetHeight / 2), behavior: 'smooth' });
      } else if (t && rail && rail.scrollWidth > rail.clientWidth + 2) {
        // phones (11 Nov): the thumbnail strip runs under the photo; keep the active one in view
        rail.scrollTo({ left: Math.max(0, t.offsetLeft - rail.offsetLeft - rail.clientWidth / 2 + t.offsetWidth / 2), behavior: 'smooth' });
      }
    }
    function go(i, smooth) {
      if (!slides.length) return;
      i = Math.max(0, Math.min(i, slides.length - 1));
      list.scrollTo({ left: slides[i].offsetLeft - list.offsetLeft, behavior: smooth === false ? 'auto' : 'smooth' });
      mark(i);
    }
    thumbs.forEach(function (t) { t.addEventListener('click', function () { go(+t.getAttribute('data-sp-thumb')); }); });
    // Round 13: the thumbnail rail fades at whichever end has more to scroll
    if (rail) {
      var fade = function () {
        rail.classList.toggle('has-more-top', rail.scrollTop > 4);
        rail.classList.toggle('has-more-end', rail.scrollTop + rail.clientHeight < rail.scrollHeight - 4);
      };
      rail.addEventListener('scroll', fade, { passive: true }); window.addEventListener('resize', fade, { passive: true }); fade();
    }
    if (list) {
      var raf;
      list.addEventListener('scroll', function () {
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(function () {
          var i = Math.round(list.scrollLeft / Math.max(1, list.clientWidth));
          if (i !== current) mark(i);
        });
      }, { passive: true });
      list.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowRight') { e.preventDefault(); go(current + 1); }
        if (e.key === 'ArrowLeft') { e.preventDefault(); go(current - 1); }
      });
      var start = slides.findIndex(function (s) { return s.hasAttribute('data-active'); });
      if (start > 0) go(start, false); else mark(0);
      /* a new width (rotation, window resize) keeps the same slide in view */
      if ('ResizeObserver' in window) {
        var lastW = list.clientWidth;
        new ResizeObserver(function () { if (list.clientWidth !== lastW) { lastW = list.clientWidth; go(current, false); } }).observe(list);
      }
    }
    /* 8 Dec: a variant without its own photo shows the product's main image (no label) */
    function showMedia(mediaId) {
      if (!mediaId) { go(0); return; }
      var k = slides.findIndex(function (s) { return s.getAttribute('data-media') === String(mediaId); });
      if (k > -1) go(k);
    }

    /* ---------- variant change ---------- */
    function selected() {
      return Array.prototype.map.call(root.querySelectorAll('[data-sp-opt]'), function (fs) {
        var c = fs.querySelector('input:checked');
        return c ? c.value : null;
      });
    }
    function findVariant(opts, changed) {
      var exact = data.variants.find(function (v) { return v.options.every(function (o, k) { return o === opts[k]; }); });
      if (exact) return exact;
      /* combination doesn't exist: keep the value just picked, prefer an available variant */
      var withIt = data.variants.filter(function (v) { return v.options[changed] === opts[changed]; });
      return withIt.find(function (v) { return v.available; }) || withIt[0];
    }
    var pending;
    function render(variant) {
      idInput.value = variant.id;
      var url = root.getAttribute('data-url') + '?variant=' + variant.id;
      history.replaceState(null, '', url);
      showMedia(variant.media);
      /* immediate state for the buttons; the rest arrives with the re-render */
      setAvailable(variant.available);
      if (pending) pending.abort();
      pending = new AbortController();
      fetch(url + '&section_id=' + sid, { signal: pending.signal })
        .then(function (r) { return r.text(); })
        .then(function (html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          root.querySelectorAll('[data-sp-sync]').forEach(function (el) {
            var fresh = doc.querySelector('[data-sp-sync="' + el.getAttribute('data-sp-sync') + '"]');
            if (!fresh) return;
            if (el.getAttribute('data-sp-sync') === 'options') {
              /* keep the radios (focus, checked state); take labels and sold-out marks */
              var a = el.querySelectorAll('.sp-pill'), b = fresh.querySelectorAll('.sp-pill');
              a.forEach(function (p, k) { if (b[k]) p.className = b[k].className; });
              var la = el.querySelectorAll('.sp-opt__label'), lb = fresh.querySelectorAll('.sp-opt__label');
              la.forEach(function (l, k) { if (lb[k]) l.innerHTML = lb[k].innerHTML; });
              return;
            }
            el.innerHTML = fresh.innerHTML;
            if (fresh.hasAttribute('disabled')) el.setAttribute('disabled', ''); else el.removeAttribute('disabled');
          });
          document.dispatchEvent(new CustomEvent('variant:change', { detail: { variant: variant } }));
        })
        .catch(function () {});
    }
    function setAvailable(ok) {
      root.querySelectorAll('[data-sp-add], [data-sp-sync="satc"]').forEach(function (b) { b.disabled = !ok; b.textContent = ok ? (b.getAttribute('data-label') || 'Add to basket') : 'Sold out'; });
      var bn = root.querySelector('[data-sp-buynow]');
      if (bn) bn.hidden = !ok;
    }
    /* purchase options (snippets/snh-v2-purchase-options): one-time or a selling plan → the form's selling_plan */
    function syncPlan(box) {
      var on = box.querySelector('input[type="radio"]:checked');
      var card = on && on.closest('.popt__card');
      box.querySelectorAll('.popt__card').forEach(function (c) { c.classList.toggle('is-on', c === card); });
      var sel = card && card.querySelector('[data-popt-plan]');
      box.querySelector('[data-popt-value]').value = on && on.hasAttribute('data-popt-group') && sel ? sel.value : '';
    }
    /* Appstle's own widget, when its app block is on the page, replaces ours */
    if (root.querySelector('.sp-app [class*="appstle" i]')) root.querySelectorAll('[data-sp-sync="popt"]').forEach(function (p) { p.hidden = true; });
    root.addEventListener('change', function (e) {
      var po = e.target.closest('[data-v2="popt"]');
      if (po) { syncPlan(po); return; }
      var fs = e.target.closest('[data-sp-opt]');
      if (!fs) return;
      var changed = +fs.getAttribute('data-sp-opt');
      var v = findVariant(selected(), changed);
      if (!v) return;
      /* sync the other radios if the combination had to change */
      root.querySelectorAll('[data-sp-opt]').forEach(function (f, k) {
        var r = Array.prototype.find.call(f.querySelectorAll('input'), function (x) { return x.value === v.options[k]; });
        if (r) r.checked = true;
      });
      render(v);
    });

    /* ---------- quantity ---------- */
    var qty = root.querySelector('[data-sp-qtyin]');
    root.querySelectorAll('[data-sp-qty]').forEach(function (b) {
      b.addEventListener('click', function () {
        qty.value = Math.max(1, (parseInt(qty.value, 10) || 1) + (+b.getAttribute('data-sp-qty')));
      });
    });
    if (qty) qty.addEventListener('change', function () { qty.value = Math.max(1, parseInt(qty.value, 10) || 1); });

    /* ---------- add to cart: AJAX through the theme's flow; Buy it now posts natively (return_to=/checkout) ---------- */
    if (form) form.addEventListener('submit', function (e) {
      if (e.submitter && e.submitter.hasAttribute('data-snh-product-buy-now')) return;
      e.preventDefault();
      var btn = e.submitter && e.submitter.classList.contains('sp-btn') ? e.submitter : root.querySelector('[data-sp-add]');
      var item = { id: +idInput.value, quantity: Math.max(1, parseInt(qty && qty.value, 10) || 1) };
      var fd = new FormData(form);
      var plan = fd.get('selling_plan');
      if (plan) item.selling_plan = +plan;
      var props = {};
      fd.forEach(function (val, key) { var m = key.match(/^properties\[(.+)\]$/); if (m && val) props[m[1]] = val; });
      if (Object.keys(props).length) item.properties = props;
      if (window.V2 && window.V2.add) window.V2.add([item], btn);
      else form.submit();
    });

    /* ---------- sticky add to cart: after the main button leaves the viewport (above), never over the footer ---------- */
    var sticky = root.querySelector('[data-sp-sticky]');
    var main = root.querySelector('[data-sp-add]');
    if (sticky && main) {
      /* a scroll check, not an IntersectionObserver: on a fast scroll the button goes from below the viewport to above
         it without ever intersecting, and the observer never fires */
      var foot = document.querySelector('.shopify-section-group-footer-group') || document.querySelector('body > footer');
      var ticking = false, last;
      var sync = function () {
        ticking = false;
        // Round 11: also while the main button is still below the first screen, so a buy button is always in view
        var r = main.getBoundingClientRect();
        var on = r.bottom < 0 && !(foot && foot.getBoundingClientRect().top < window.innerHeight);
        if (on === last) return;
        last = on;
        sticky.classList.toggle('is-on', on);
        sticky.setAttribute('aria-hidden', String(!on));
        sticky.querySelectorAll('button').forEach(function (b) { b.tabIndex = on ? 0 : -1; });
      };
      window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(sync); } }, { passive: true });
      sync();
    }

    /* ---------- buy box sticks only when it fits the viewport ---------- */
    var buy = root.querySelector('[data-sp-buy]');
    if (buy && 'ResizeObserver' in window) {
      var fit = function () {
        var top = parseFloat(getComputedStyle(buy).getPropertyValue('--sp-top')) || 88;
        buy.classList.toggle('is-stick', buy.offsetHeight + top + 24 < window.innerHeight);
      };
      new ResizeObserver(fit).observe(buy);
      window.addEventListener('resize', fit, { passive: true });
    }

    /* ---------- info dialogs ---------- */
    root.addEventListener('click', function (e) {
      var t = e.target.closest('[data-sp-modal]');
      if (t) {
        var d = root.querySelector('[data-sp-dialog="' + t.getAttribute('data-sp-modal') + '"]');
        if (d && d.showModal) { e.preventDefault(); d.showModal(); }
        return;
      }
      if (e.target.matches('dialog.sp-modal')) e.target.close();   /* backdrop click */
    });
  }

  /* Round 17: keep the stock / rating / points pills on one row. Try the full points text first, then shorter steps. */
  function fitChips() {
    document.querySelectorAll('[data-sp-chips]').forEach(function (row) {
      for (var step = 0; step <= 3; step++) {
        row.setAttribute('data-fit', String(step));
        if (row.scrollWidth <= row.clientWidth + 1) break;
      }
    });
  }
  var chipsTimer;
  window.addEventListener('resize', function () { clearTimeout(chipsTimer); chipsTimer = setTimeout(fitChips, 120); });
  document.addEventListener('variant:change', function () { setTimeout(fitChips, 0); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitChips);

  function boot() { document.querySelectorAll('[data-sp]').forEach(init); fitChips(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  document.addEventListener('shopify:section:load', boot);
})();
