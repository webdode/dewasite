/* Gekko Tubing Bali v2 — shared site behaviour (header, menu, reveal, route, gallery, toast) */
(function () {
  'use strict';

  var doc = document;
  var header = doc.getElementById('site-header');

  /* Toast (shared with builder.js) */
  var toastEl = doc.getElementById('toast');
  var toastTimer;
  window.gekkoToast = function (msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2400);
  };

  /* Header shadow on scroll */
  function onScroll() {
    if (header) header.classList.toggle('is-scrolled', window.scrollY > 8);
    updateRoute();
  }

  /* Mobile menu */
  var menuBtn = doc.getElementById('menu-btn');
  var nav = doc.getElementById('main-nav');
  function setMenu(open) {
    if (!menuBtn || !nav) return;
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    nav.classList.toggle('is-open', open);
    doc.body.classList.toggle('menu-open', open);
  }
  if (menuBtn && nav) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') setMenu(false);
    });
  }

  /* Reveal on scroll */
  var revealEls = doc.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('is-in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -10% 0px', threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* River route progress line */
  var routeList = doc.getElementById('route-list');
  function updateRoute() {
    if (!routeList) return;
    var r = routeList.getBoundingClientRect();
    var vh = window.innerHeight;
    var p = (vh * 0.6 - r.top) / r.height;
    p = Math.max(0, Math.min(1, p));
    routeList.style.setProperty('--p', p.toFixed(3));
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', updateRoute);
  onScroll();

  /* Hide floating WhatsApp button when builder mobile bar / footer is visible */
  var waFloat = doc.getElementById('wa-float');
  var builder = doc.getElementById('builder');
  if (waFloat && builder && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      waFloat.classList.toggle('is-hidden', entries[0].isIntersecting && window.innerWidth <= 960);
    }, { threshold: 0.05 }).observe(builder);
  }

  /* Gallery: filter + lightbox */
  var grid = doc.getElementById('g-grid');
  if (grid) {
    var chips = doc.querySelectorAll('.chip[data-filter]');
    var items = Array.prototype.slice.call(grid.querySelectorAll('.g-item'));
    chips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.getAttribute('data-filter');
        chips.forEach(function (c) { c.setAttribute('aria-pressed', c === chip ? 'true' : 'false'); });
        items.forEach(function (it) {
          it.classList.toggle('is-hidden', f !== 'all' && it.getAttribute('data-category') !== f);
        });
      });
    });

    var lb = doc.getElementById('lightbox');
    var lbImg = doc.getElementById('lb-img');
    var lbCap = doc.getElementById('lb-cap');
    var current = 0;
    function visible() { return items.filter(function (it) { return !it.classList.contains('is-hidden'); }); }
    function show(item) {
      var im = item.querySelector('img');
      lbImg.src = im.currentSrc || im.src;
      lbImg.alt = im.alt;
      lbCap.textContent = item.querySelector('figcaption').textContent;
      current = visible().indexOf(item);
    }
    function step(d) {
      var v = visible();
      if (!v.length) return;
      current = (current + d + v.length) % v.length;
      show(v[current]);
    }
    grid.addEventListener('click', function (e) {
      var btn = e.target.closest('.g-open');
      if (!btn || !lb) return;
      show(btn.closest('.g-item'));
      if (typeof lb.showModal === 'function') lb.showModal(); else lb.setAttribute('open', '');
    });
    if (lb) {
      lb.addEventListener('click', function (e) {
        var b = e.target.closest('[data-lb]');
        if (b) {
          var a = b.getAttribute('data-lb');
          if (a === 'close') lb.close();
          if (a === 'prev') step(-1);
          if (a === 'next') step(1);
        } else if (e.target === lb) {
          lb.close();
        }
      });
      lb.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') step(-1);
        if (e.key === 'ArrowRight') step(1);
      });
    }
  }
})();
