/* Dewasite Web Design — main.js */
(function () {
  'use strict';

  // ====== KONFIGURASI ======
  // Ganti nomor WhatsApp & email di sini (format internasional tanpa + dan spasi).
  var WA_NUMBER = '6285156611770';
  var EMAIL_ADDRESS = 'gatotmananta@gmail.com';

  var doc = document.documentElement;
  doc.classList.add('js');
  var isEn = (doc.lang || '').toLowerCase().indexOf('en') === 0;
  var basePath = doc.dataset.base || '';

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  // Bantu link ganti bahasa tetap bekerja saat dibuka langsung lewat file://
  if (window.location.protocol === 'file:') {
    $$('.lang-switch a, a[hreflang]').forEach(function (a) {
      var h = a.getAttribute('href');
      if (h === 'en/') a.setAttribute('href', 'en/index.html');
      else if (h === '../') a.setAttribute('href', '../index.html');
    });
  }

  // Sinkronkan semua link WhatsApp dengan WA_NUMBER
  $$('a[data-wa]').forEach(function (a) {
    a.href = a.href.replace(/wa\.me\/\d+/, 'wa.me/' + WA_NUMBER);
  });

  // Tahun di footer
  var y = $('#year'); if (y) y.textContent = new Date().getFullYear();

  // ====== Header & navigasi ======
  var header = $('.site-header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 24); };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  var toggle = $('#navToggle');
  var setNav = function (open) {
    document.body.classList.toggle('nav-open', open);
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', isEn ? (open ? 'Close menu' : 'Open menu') : (open ? 'Tutup menu' : 'Buka menu'));
  };
  toggle.addEventListener('click', function () { setNav(!document.body.classList.contains('nav-open')); });
  $$('#mainNav a').forEach(function (a) { a.addEventListener('click', function () { setNav(false); }); });

  // Tandai menu aktif sesuai section
  var navLinks = $$('#mainNav a[href^="#"]');
  if ('IntersectionObserver' in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        navLinks.forEach(function (l) { l.classList.toggle('is-active', l.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach(function (l) { var s = $(l.getAttribute('href')); if (s) secObs.observe(s); });
  }

  // ====== Reveal saat scroll ======
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); revObs.unobserve(e.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    reveals.forEach(function (el, i) {
      var parent = el.parentElement;
      var sibs = parent ? $$(':scope > .reveal', parent) : [];
      var idx = sibs.indexOf(el);
      if (idx > 0) el.style.transitionDelay = Math.min(idx * 70, 420) + 'ms';
      revObs.observe(el);
    });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  }

  // ====== Counter statistik ======
  var counters = $$('[data-count]');
  var runCounter = function (el) {
    var target = +el.dataset.count, suffix = el.dataset.suffix || '', t0 = null;
    var step = function (t) {
      if (!t0) t0 = t;
      var p = Math.min((t - t0) / 1400, 1), v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = v + (p === 1 ? suffix : '');
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var cObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) { runCounter(e.target); cObs.unobserve(e.target); } });
    });
    counters.forEach(function (c) { cObs.observe(c); });
  }

  // ====== Filter portofolio ======
  var filters = $$('.filter');
  var cards = $$('.work-card');
  var applyFilter = function (f) {
    filters.forEach(function (b) {
      var on = b.dataset.filter === f;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    var visibleRegular = 0;
    cards.forEach(function (c) {
      if (c.dataset.cat === 'cta') return;
      var show = f === 'all' || c.dataset.cat === f;
      c.classList.toggle('is-hidden', !show);
      if (show) {
        c.classList.add('is-in');
        if (!c.classList.contains('work-featured')) visibleRegular++;
      }
    });
    cards.forEach(function (c) {
      if (c.dataset.cat !== 'cta') return;
      var showCta = visibleRegular % 2 === 1;
      c.classList.toggle('is-hidden', !showCta);
      if (showCta) c.classList.add('is-in');
    });
  };
  filters.forEach(function (btn) {
    btn.addEventListener('click', function () { applyFilter(btn.dataset.filter); });
  });
  var initialFilter = ($('.filter.is-active') || filters[0]);
  if (initialFilter) applyFilter(initialFilter.dataset.filter);

  // ====== Modal pratinjau tampilan (desktop / ponsel) ======
  var modal = $('#preview');
  var frameWrap = $('#previewFrame');
  var previewImg = $('#previewImg');
  var titleEl = $('#previewTitle');
  var openLink = $('#previewOpen');
  var currentSlug = '';
  var lastFocus = null;

  var setDevice = function (d) {
    frameWrap.dataset.device = d;
    $$('.preview-devices button').forEach(function (b) { b.classList.toggle('is-active', b.dataset.device === d); });
    if (!currentSlug) return;
    var src = basePath + 'images/portfolio/' + currentSlug + '-' + d + '.webp';
    if (previewImg.getAttribute('src') !== src) {
      frameWrap.classList.remove('is-loaded');
      previewImg.src = src;
    }
  };

  var openPreview = function (card) {
    currentSlug = card.dataset.slug;
    var title = card.dataset.title || currentSlug;
    var live = card.dataset.live || '';
    lastFocus = document.activeElement;
    titleEl.textContent = title;
    previewImg.alt = (isEn ? 'Website preview — ' : 'Tampilan website ') + title;
    if (live) {
      openLink.href = live;
      openLink.hidden = false;
    } else {
      openLink.href = '#';
      openLink.hidden = true;
    }
    setDevice(window.innerWidth < 700 ? 'mobile' : 'desktop');
    if (previewImg.complete && previewImg.naturalWidth) frameWrap.classList.add('is-loaded');
    modal.hidden = false;
    document.body.classList.add('no-scroll');
    $('.preview-close', modal).focus();
  };

  var closePreview = function () {
    modal.hidden = true;
    document.body.classList.remove('no-scroll');
    currentSlug = '';
    if (lastFocus) lastFocus.focus();
  };

  previewImg.addEventListener('load', function () {
    frameWrap.classList.add('is-loaded');
  });

  $$('[data-preview]').forEach(function (el) {
    el.addEventListener('click', function () { openPreview(el.closest('.work-card')); });
  });
  $$('[data-close]', modal).forEach(function (el) { el.addEventListener('click', closePreview); });
  $$('.preview-devices button').forEach(function (b) {
    b.addEventListener('click', function () { setDevice(b.dataset.device); });
  });
  document.addEventListener('keydown', function (e) {
    if (modal.hidden) return;
    if (e.key === 'Escape') closePreview();
    if (e.key === 'Tab') {
      var f = $$('button, a[href]', $('.preview-toolbar', modal)).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  // ====== Form kontak -> WhatsApp & Email ======
  var form = $('#contactForm');
  var emailBtn = $('#sendEmailBtn');
  if (form) {
    var getFormData = function () {
      var nama = form.nama.value.trim();
      if (!nama) {
        form.nama.classList.add('is-invalid');
        form.nama.focus();
        return null;
      }
      form.nama.classList.remove('is-invalid');
      return {
        nama: nama,
        bisnis: form.bisnis.value.trim() || '-',
        jenis: form.jenis.value,
        paket: (form.querySelector('input[name="paket"]:checked') || {}).value || '-',
        pesan: form.pesan.value.trim()
      };
    };

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var d = getFormData();
      if (!d) return;
      var lines = isEn ? [
        'Hello Dewasite Web Design! 👋',
        '',
        '*Name:* ' + d.nama,
        '*Business:* ' + d.bisnis,
        '*Website type:* ' + d.jenis,
        '*Package:* ' + d.paket
      ] : [
        'Halo Dewasite Web Design! 👋',
        '',
        '*Nama:* ' + d.nama,
        '*Bisnis:* ' + d.bisnis,
        '*Jenis website:* ' + d.jenis,
        '*Paket:* ' + d.paket
      ];
      if (d.pesan) lines.push('', isEn ? '*Message:*' : '*Pesan:*', d.pesan);
      window.open('https://wa.me/' + WA_NUMBER + '?text=' + encodeURIComponent(lines.join('\n')), '_blank', 'noopener');
    });

    if (emailBtn) {
      emailBtn.addEventListener('click', function () {
        var d = getFormData();
        if (!d) return;
        var subject = (isEn ? 'Website Design Inquiry — ' : 'Permintaan Pembuatan Website — ') + d.nama + (d.bisnis !== '-' ? ' (' + d.bisnis + ')' : '');
        var lines = isEn ? [
          'Hello Dewasite Web Design Team,',
          '',
          'I would like to inquire about building a website with the following details:',
          '',
          '• Name: ' + d.nama,
          '• Business Name: ' + d.bisnis,
          '• Website Type: ' + d.jenis,
          '• Preferred Package: ' + d.paket
        ] : [
          'Halo Tim Dewasite Web Design,',
          '',
          'Saya ingin berkonsultasi mengenai pembuatan website dengan rincian berikut:',
          '',
          '• Nama: ' + d.nama,
          '• Nama Bisnis: ' + d.bisnis,
          '• Jenis Website: ' + d.jenis,
          '• Paket yang Diminati: ' + d.paket
        ];
        if (d.pesan) lines.push('', isEn ? 'Message / Requirements:' : 'Pesan / Kebutuhan:', d.pesan);
        lines.push('', isEn ? 'Thank you,' : 'Terima kasih,', d.nama);
        window.location.href = 'mailto:' + EMAIL_ADDRESS + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      });
    }

    form.nama.addEventListener('input', function () { form.nama.classList.remove('is-invalid'); });
  }
})();
