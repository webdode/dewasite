(function () {
  'use strict';

  var header = document.getElementById('header');
  var burger = document.getElementById('burger');
  var nav = document.getElementById('nav');

  /* Sticky header state */
  function onScroll() {
    header.classList.toggle('is-solid', window.scrollY > 40);
  }
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Mobile menu */
  function setMenu(open) {
    burger.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
    header.classList.toggle('menu-open', open);
  }
  burger.addEventListener('click', function () {
    setMenu(burger.getAttribute('aria-expanded') !== 'true');
  });
  nav.addEventListener('click', function (e) {
    if (e.target.tagName === 'A') setMenu(false);
  });

  /* Reveal on scroll */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -30px 0px' });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* Lightbox for all [data-lightbox] figures (works without localhost / file://) */
  var lb = document.getElementById('lightbox');
  var lbImg = document.getElementById('lbImg');
  var lbCap = document.getElementById('lbCap');
  var lbClose = document.getElementById('lbClose');
  var lbPrev = document.getElementById('lbPrev');
  var lbNext = document.getElementById('lbNext');

  var triggers = Array.prototype.slice.call(document.querySelectorAll('[data-lightbox] img'));
  var items = [];
  var seen = {};
  triggers.forEach(function (img) {
    var src = img.getAttribute('src');
    if (!seen[src]) {
      seen[src] = items.length;
      items.push({ src: src, alt: img.getAttribute('alt') || '' });
    }
    var idx = seen[src];
    img.parentNode.addEventListener('click', function () { openLightbox(idx); });
  });

  var current = 0;
  function showSlide(i) {
    if (!items.length) return;
    current = (i + items.length) % items.length;
    lbImg.src = items[current].src;
    lbImg.alt = items[current].alt;
    lbCap.textContent = items[current].alt;
  }
  function openLightbox(i) {
    showSlide(i);
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function closeLightbox() {
    lb.hidden = true;
    document.body.style.overflow = '';
  }

  lbClose.addEventListener('click', function (e) { e.stopPropagation(); closeLightbox(); });
  lbPrev.addEventListener('click', function (e) { e.stopPropagation(); showSlide(current - 1); });
  lbNext.addEventListener('click', function (e) { e.stopPropagation(); showSlide(current + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLightbox(); });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { setMenu(false); closeLightbox(); }
    if (!lb.hidden && e.key === 'ArrowLeft') showSlide(current - 1);
    if (!lb.hidden && e.key === 'ArrowRight') showSlide(current + 1);
  });
})();
