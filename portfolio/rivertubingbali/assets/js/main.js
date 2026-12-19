/* RTB River Tubing Bali — main script (no dependencies) */
(function () {
  "use strict";

  var WA_NUMBER = "6285156611770";
  var PRICE = {
    online: { adult: 250000, kid: 250000 },
    onsite: { adult: 675000, kid: 525000 },
    single: 150000,
    tandem: 250000
  };

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Local file:// preview link helper (keeps online URLs clean without .html) ---------- */
  if (window.location.protocol === "file:") {
    var inSub = document.body && document.body.dataset.page === "cycling";
    $$("a[href]").forEach(function (a) {
      var h = a.getAttribute("href");
      if (h === "/cycling-tour/") a.setAttribute("href", inSub ? "index.html" : "cycling-tour/index.html");
      else if (h === "/") a.setAttribute("href", inSub ? "../index.html" : "index.html");
      else if (h && h.indexOf("/#") === 0) a.setAttribute("href", (inSub ? "../index.html" : "") + h.slice(1));
    });
  }

  /* ---------- Year ---------- */
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header on scroll ---------- */
  var header = $("#header");
  var onScroll = function () { header.classList.toggle("is-scrolled", window.scrollY > 40); };
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* ---------- Mobile menu ---------- */
  var menuBtn = $("#menuBtn");
  var setMenu = function (open) {
    document.body.classList.toggle("menu-open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
  };
  menuBtn.addEventListener("click", function () { setMenu(!document.body.classList.contains("menu-open")); });
  $$(".nav__link").forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  /* ---------- Active nav link ---------- */
  var links = $$(".nav__link");
  if ("IntersectionObserver" in window) {
    var secObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          links.forEach(function (l) { l.classList.toggle("is-active", l.getAttribute("href") === "#" + en.target.id); });
        }
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    links.forEach(function (l) {
      var h = l.getAttribute("href") || "";
      if (h.charAt(0) === "#") { var s = $(h); if (s) secObs.observe(s); }
    });

    /* ---------- Reveal on scroll ---------- */
    var revObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("is-visible"); revObs.unobserve(en.target); }
      });
    }, { threshold: 0.01, rootMargin: "0px 0px -10px 0px" });
    $$(".reveal").forEach(function (el) { revObs.observe(el); });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- Lightbox ---------- */
  var lb = $("#lightbox");
  var items = $$("#galleryGrid .gallery__item");
  if (lb && items.length) {
    var lbImg = $("img", lb);
    var lbCap = $(".lightbox__cap", lb);
    var current = 0;
    var lastFocus = null;

    var show = function (i) {
      current = (i + items.length) % items.length;
      var img = $("img", items[current]);
      lbImg.src = img.currentSrc || img.src;
      lbImg.alt = img.alt;
      lbCap.textContent = img.alt;
    };
    var openLb = function (i) { lastFocus = document.activeElement; show(i); lb.classList.add("is-open"); document.body.style.overflow = "hidden"; $(".lightbox__close", lb).focus(); };
    var closeLb = function () { lb.classList.remove("is-open"); document.body.style.overflow = ""; if (lastFocus) lastFocus.focus(); };

    items.forEach(function (btn, i) { btn.addEventListener("click", function () { openLb(i); }); });
    $(".lightbox__close", lb).addEventListener("click", closeLb);
    $(".lightbox__prev", lb).addEventListener("click", function () { show(current - 1); });
    $(".lightbox__next", lb).addEventListener("click", function () { show(current + 1); });
    lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
    document.addEventListener("keydown", function (e) {
      if (!lb.classList.contains("is-open")) return;
      if (e.key === "Escape") closeLb();
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });
    var touchX = null;
    lb.addEventListener("touchstart", function (e) { touchX = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener("touchend", function (e) {
      if (touchX === null) return;
      var dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
      touchX = null;
    });
  }

  /* ---------- i18n (EN default in HTML, ID dictionary here) ---------- */
  var ID = {
    "nav.experience": "Pengalaman", "nav.packages": "Paket", "nav.docs": "Foto & Video", "nav.gallery": "Galeri",
    "nav.cycling": "Cycling Tour", "nav.reviews": "Ulasan", "nav.location": "Lokasi", "nav.book": "Pesan Sekarang",
    "hero.reviews": "255 ulasan Google", "hero.tagline": "Let's have fun and stay safe",
    "hero.text": "Mengapung, basah-basahan, dan taklukkan jeram Sungai Pakerisan — rute 3,8 km melewati ngarai hutan tersembunyi, air terjun, dan taman batu di jantung Tampaksiring.",
    "hero.cta1": "Pesan Petualanganmu", "hero.cta2": "Lihat Harga",
    "stat.route": "Panjang rute", "stat.rapids": "Jeram grade 3", "stat.class": "Kelas sungai", "stat.rating": "Rating Google",
    "exp.badge": "Kelas Sungai", "exp.eyebrow": "Pengalaman",
    "exp.title": "Rasakan serunya <em>river tubing</em> di Bali",
    "exp.p1": "Sungai kelas III kami menawarkan 7 tantangan jeram grade 3 sepanjang rute 3,8 km — termasuk taman batu (rock garden) dan jeram lompatan panjang. Di antara jeram, bersantailah menikmati pemandangan sisi Bali yang masih alami.",
    "exp.p2": "Salah satu momen terbaik petualanganmu adalah menaklukkan jeram. Uji kemampuanmu mengendalikan ban melewati rintangan bebatuan, dan rasakan derasnya arus sungai.",
    "hl.1t": "7 Jeram Seru", "hl.1d": "Tantangan grade 3 untuk memacu adrenalin.",
    "hl.2t": "Rock Garden", "hl.2d": "Meliuk di antara rintangan batu alami.",
    "hl.3t": "Jeram Lompatan Panjang", "hl.3d": "Turunan khas yang paling dinanti.",
    "hl.4t": "Hutan & Air Terjun", "hl.4d": "Ngarai tersembunyi, tebing, dan hutan tropis.",
    "exp.cta": "Pesan Tempatmu",
    "jr.eyebrow": "Cara Kerja", "jr.title": "Petualanganmu, <em>langkah demi langkah</em>",
    "jr.lead": "Mudah, aman, dan terorganisir — cukup bawa semangat petualanganmu.",
    "jr.1t": "Pesan & Datang", "jr.1d": "Pesan lewat WhatsApp, lalu check-in di base kami di Sanding, Tampaksiring.",
    "jr.2t": "Briefing Keselamatan", "jr.2d": "Pakai helm dan pelampung, lalu dengarkan instruksi pemandu — pasti berguna!",
    "jr.3t": "Arungi Sungai", "jr.3d": "3,8 km jeram, aliran tenang, air terjun, dan hutan bersama pemandu.",
    "jr.4t": "Bawa Pulang Kenangan", "jr.4d": "Selesai dengan senyum lebar — dan dapatkan foto & video profesional.",
    "sc.title": "Jam Mulai Harian",
    "sc.lead": "Pilih sesi yang Anda inginkan — ketuk jam untuk langsung booking.",
    "sc.note1": "Silakan datang minimal <b>15 menit sebelum</b> jam mulai untuk registrasi dan briefing keselamatan.",
    "sc.note2": "Jika Anda <b>booking online</b>, pastikan Anda <b>membayar terlebih dahulu sebelum ke lokasi</b>.",
    "pk.eyebrow": "Paket & Harga", "pk.title": "Harga sederhana, keseruan <em>tak terlupakan</em>",
    "pk.lead": "Hemat lebih banyak dengan bayar online — tarif flat IDR 250.000 / orang untuk dewasa dan anak. Harga normal berlaku jika dibayar langsung di lokasi.",
    "pk.adult": "Dewasa", "pk.kid": "Anak", "pk.saveAdult": "Hemat 63% Online", "pk.saveKid": "Hemat 52% Online",
    "pk.onlineTag": "Pembayaran Online", "pk.onsiteLabel": "Bayar di lokasi",
    "pk.adultDesc": "Petualangan river tubing 3,8 km lengkap untuk dewasa.",
    "pk.kidDesc": "Harga khusus untuk petualang cilik — seru untuk seluruh keluarga.",
    "pk.inc1": "Rute 3,8 km dengan 7 jeram grade 3", "pk.inc2": "Pemandu sungai profesional",
    "pk.inc3": "Helm, pelampung & ban", "pk.inc4": "Briefing keselamatan sebelum berangkat",
    "pk.inc5": "Termasuk makan siang",
    "pk.transport": "Jika Anda ingin mengatur transportasi bersama kami, silakan kirim pesan kepada kami dan kami akan menginformasikan tarifnya.",
    "pk.bookAdult": "Pesan Tiket Dewasa", "pk.bookKid": "Pesan Tiket Anak",
    "pk.whyTitle": "Mengapa harus bayar online?",
    "pk.whyText": "Karena dengan pembayaran online, kami sebagai pelaku usaha tidak dikenakan pajak pembayaran — sehingga seluruh penghematan tersebut langsung kami berikan kepada Anda dengan harga spesial flat IDR 250.000 / orang (Dewasa & Anak).",
    "pk.note": "Harga spesial online IDR 250.000 / orang berlaku untuk pembayaran online (Dewasa & Anak). Pembayaran langsung di lokasi mengikuti harga normal (Dewasa IDR 675.000, Anak IDR 525.000).",
    "dc.eyebrow": "Dokumentasi Foto & Video", "dc.title": "Abadikan setiap <em>momen seru</em>",
    "dc.brush": "Dari petualangan tubing-mu!",
    "dc.lead": "Bawa pulang kenangan tak terlupakan dengan layanan dokumentasi foto dan video profesional kami — tanpa perlu khawatir ponselmu basah.",
    "dc.package": "Paket", "dc.perPerson": "/ orang", "dc.perTandem": "/ 2 orang",
    "dc.i1": "Foto aksi berkualitas tinggi", "dc.i2": "Momen seru tubing terekam", "dc.i3": "Pemandangan sungai yang indah", "dc.i4": "File digital",
    "dc.q1": "Jangan biarkan petualanganmu hanya jadi kenangan.", "dc.q2": "Bawa pulang dengan foto-foto keren!",
    "gl.eyebrow": "Galeri", "gl.title": "Momen di <em>Sungai Pakerisan</em>",
    "gl.lead": "Foto asli dari tamu dan tim kami. Ketuk foto untuk memperbesar.",
    "rv.eyebrow": "Ulasan Tamu", "rv.title": "Disukai para <em>petualang</em>", "rv.based": "Berdasarkan 255 ulasan Google",
    "bk.eyebrow": "Pesan Sekarang", "bk.title": "Siap <em>menaklukkan jeram?</em>",
    "bk.lead": "Isi formulir dan kirim langsung ke tim kami via WhatsApp. Kami akan segera mengonfirmasi jadwal dan menjawab pertanyaanmu.",
    "bk.call": "Telepon", "bk.formTitle": "Formulir Pemesanan", "bk.formLead": "Pilih pembayaran online untuk harga spesial IDR 250K/orang, atau bayar langsung di lokasi.",
    "bk.emailWhyTitle": "Mengapa Kami Menggunakan dodenonton@gmail.com",
    "bk.emailWhyText": "Kami sengaja menggunakan alamat Gmail pribadi (dodenonton@gmail.com) daripada email bisnis RTB karena kami berlangganan Google AI Pro—yang memerlukan akun Google pribadi dan bukan akun bisnis—serta karena kami mengelola beberapa situs wisata Bali. Menggunakan satu kotak masuk terpusat membantu kami mengelola dan membalas semua email tamu yang masuk jauh lebih cepat dan andal.",
    "bk.payLabel": "Metode pembayaran", "bk.payOnline": "Bayar Online", "bk.bestPrice": "Harga Terbaik",
    "bk.payOnlineSub": "IDR 250K / orang (Dewasa & Anak)", "bk.payOnsite": "Bayar di Lokasi", "bk.payOnsiteSub": "Dewasa 675K · Anak 525K",
    "bk.name": "Nama lengkap", "bk.date": "Tanggal tubing", "bk.country": "Asal negara/kota", "bk.optional": "(opsional)",
    "bk.time": "Jam mulai (WITA)",
    "bk.single": "Foto Single · 150K", "bk.tandem": "Foto Tandem · 250K",
    "bk.note": "Pesan", "bk.notePh": "Nama hotel, alamat jemputan, pertanyaan…",
    "bk.rem1": "Silakan datang minimal 15 menit sebelum jam mulai yang dipilih.",
    "bk.rem2": "Jika Anda booking online, pastikan Anda membayar terlebih dahulu sebelum ke lokasi.",
    "bk.sAdult": "Dewasa", "bk.sKid": "Anak", "bk.sSingle": "Foto Single", "bk.sTandem": "Foto Tandem",
    "bk.save": "Hemat dengan bayar online",
    "bk.total": "Estimasi total", "bk.submit": "Kirim Pesanan via WhatsApp",
    "bk.formNote": "Kamu akan diarahkan ke WhatsApp dengan detail pesanan yang sudah terisi.",
    "lc.eyebrow": "Temukan Kami", "lc.title": "Berlokasi di <em>Tampaksiring</em>",
    "lc.lead": "Di Sungai Pakerisan yang sakral, Gianyar — mudah dijangkau dari Ubud.",
    "lc.address": "Alamat", "lc.hours": "Jam buka & jam mulai", "lc.hoursVal": "Setiap hari · 08:00 – 16:00 WITA",
    "lc.sessions": "Jam mulai: 9:00 AM · 11:00 AM · 1:00 PM · 3:00 PM (datang 15 menit sebelumnya)",
    "lc.river": "Sungai",
    "lc.directions": "Petunjuk Arah",
    "fq.eyebrow": "FAQ", "fq.title": "Perlu <em>diketahui</em>",
    "fq.q1": "Berapa panjang rute tubing?", "fq.a1": "Rutenya sepanjang 3,8 km di Sungai Pakerisan, dengan 7 jeram grade 3, rock garden, dan jeram lompatan panjang, serta bagian sungai yang tenang dan indah.",
    "fq.q2": "Apa yang perlu dibawa?", "fq.a2": "Gunakan pakaian renang atau pakaian cepat kering dan alas kaki yang aman. Bawa baju ganti, handuk, dan sunscreen. Pouch tahan air berguna jika ingin memotret sendiri.",
    "fq.q3": "Apakah aman?", "fq.a3": "Keselamatan adalah prioritas kami — \"Let's have fun and stay safe\". Setiap tamu mendapat helm dan pelampung, briefing keselamatan, dan didampingi pemandu sepanjang perjalanan.",
    "fq.q4": "Bagaimana cara memesan dan membayar?", "fq.a4": "Gunakan formulir pemesanan di atas atau hubungi kami via WhatsApp. Bayar online untuk mendapatkan harga spesial IDR 250.000 / orang (dewasa & anak), atau bayar langsung di lokasi dengan harga normal (Dewasa IDR 675.000, Anak IDR 525.000).",
    "fq.q5": "Mengapa harga pembayaran online jauh lebih murah?", "fq.a5": "Karena dengan pembayaran online, kami sebagai pelaku usaha tidak dikenakan pajak pembayaran. Dengan begitu, kami bisa memberikan harga spesial flat IDR 250.000 / orang untuk dewasa dan anak dibandingkan harga normal di lokasi.",
    "fq.q6": "Jam mulai apa saja yang tersedia?", "fq.a6": "Kami tersedia 4 sesi setiap hari: 9:00 AM, 11:00 AM, 1:00 PM, dan 3:00 PM WITA. Silakan datang minimal 15 menit sebelum jam mulai. Jika Anda booking online, pastikan sudah melakukan pembayaran terlebih dahulu sebelum ke lokasi.",
    "cta.title": "Sungai sudah memanggil. <em>Kamu ikut?</em>",
    "cta.text": "Bergabunglah dengan ratusan tamu yang puas dan temukan sisi Bali yang liar dan indah di Sungai Pakerisan.",
    "cta.wa": "Chat via WhatsApp",
    "ft.about": "Petualangan river tubing di Sungai Pakerisan, Tampaksiring — ngarai hutan, air terjun, dan jeram grade 3.",
    "ft.explore": "Jelajahi", "ft.prices": "Harga", "ft.contact": "Kontak",
    "ft.onlineRate": "Online (Dewasa / Anak)", "ft.onsiteAdult": "Di Lokasi Dewasa", "ft.onsiteKid": "Di Lokasi Anak",
    "cy.home": "Beranda",
    "cy.title": "<em>Cycling Tour</em> Bali: Jelajahi Ubud &amp; Kintamani Downhill",
    "cy.lead": "Mencari pengalaman bersepeda yang autentik dan jauh dari keramaian di Bali? Gowes melewati panorama gunung berapi, sawah terasering yang tenang, dan desa tradisional Bali bersama partner privat kami, <a href=\"https://dewabike.com\" target=\"_blank\" rel=\"noopener\">Dewa Bike Tour (dewabike.com)</a> — lalu lanjutkan dengan river tubing di Sungai Pakerisan.",
    "cy.badge": "Blog Petualangan Bali",
    "cy.meta1": "Ubud · Kintamani · Tampaksiring",
    "cy.meta2": "4 menit baca",
    "cy.h1": "Mengapa Ikut Cycling Tour di Ubud & Kintamani?",
    "cy.p1": "Di balik pantai dan jalanan ramai di Bali, tersimpan pedesaan hijau yang damai dengan sawah terasering, hutan bambu, dan pura desa berusia ratusan tahun. Tur bersepeda berpemandu membawa Anda menikmati \"Bali yang sesungguhnya\" dengan santai — meluncur dominan menurun di udara pegunungan yang sejuk tanpa macet.",
    "cy.p2": "Bagi wisatawan yang menginginkan layanan personal tanpa rombongan besar, kami sangat merekomendasikan pemesanan langsung melalui <a href=\"https://dewabike.com\" target=\"_blank\" rel=\"noopener\">dewabike.com</a> (<strong>Dewa Bike Tour</strong>). Dengan rating 5.0★ di Google dari 150+ ulasan, Dewa Bike melayani <strong>100% private Ubud bike tour &amp; Kintamani downhill cycling</strong> — sehingga Anda bersepeda khusus bersama keluarga, pasangan, atau teman sesuai ritme Anda sendiri.",
    "cy.h2": "Rute Cycling Tour Populer di Dewa Bike Tour",
    "cy.p3": "Baik ingin meluncur santai dari dataran tinggi Gunung Batur maupun menikmati jalur persawahan Ubud, tersedia tiga pilihan rute fleksibel di dewabike.com:",
    "cy.r1Tag": "Terpopuler · 18 km", "cy.r1Title": "Kintamani Downhill",
    "cy.r1Desc": "Mulai dari panorama Gunung Batur dan Danau Batur, lalu bersepeda dominan menurun selama 2 hingga 2,5 jam melewati desa yang tenang dan sawah hijau.",
    "cy.r2Tag": "Jalur Pedesaan", "cy.r2Title": "Ubud Rice Fields",
    "cy.r2Desc": "Fokus langsung di jalur persawahan tersembunyi Ubud, terasering hijau, dan kehidupan desa lokal tanpa perjalanan jauh ke Kintamani.",
    "cy.r3Tag": "Santai Tanpa Lelah", "cy.r3Title": "E-Bike Ubud Rice",
    "cy.r3Desc": "Nikmati sepeda listrik pedal-assist yang membuat tanjakan terasa datar — ideal untuk keluarga, pesepeda santai, atau siapa saja yang mengutamakan kenyamanan.",
    "cy.galTitle": "Momen dari Cycling Tour",
    "cy.galLead": "Foto asli tamu Dewa Bike Tour saat menjelajahi sawah Ubud, rumah tradisional Bali, dan panorama Kintamani. Ketuk foto untuk memperbesar.",
    "cy.h3": "Pengalaman Seru Sepanjang Perjalanan",
    "cy.p4": "Durasi tur bersepeda rata-rata 2 hingga 2,5 jam dan penuh momen budaya autentik yang tidak bisa dinikmati dari dalam mobil:",
    "cy.c1": "Berhenti berfoto di spot panorama Gunung Batur dan Danau Batur (rute Kintamani)",
    "cy.c2": "Mengunjungi rumah tradisional Bali untuk mengenal arsitektur dan keseharian warga lokal",
    "cy.c3": "Singgah di pura desa yang asri, sekolah dasar setempat, serta kebun rempah/kopi",
    "cy.c4": "Jalur pedesaan sepi dan pematang sawah indah jauh dari kemacetan jalan utama",
    "cy.c5": "Pilihan paket Regular (termasuk makan siang & jemputan hotel) atau Saving (ride only), plus tarif khusus KTP/KITAS",
    "cy.h4": "Kombinasi Seharian Terbaik: Cycling Pagi + River Tubing Sore",
    "cy.p5": "Karena Ubud, Kintamani, dan base sungai kami di Sanding (Tampaksiring) berada di jalur Bali tengah yang berdekatan, menggabungkan cycling pagi dari <a href=\"https://dewabike.com\" target=\"_blank\" rel=\"noopener\">dewabike.com</a> dengan river tubing sore di <strong>RTB River Tubing Bali</strong> menjadi salah satu paket petualangan terbaik di Bali:",
    "cy.it1": "<strong>Cycling Tour Pagi:</strong> Jemputan hotel dan bersepeda santai 2–2,5 jam melintasi Kintamani dan sawah Ubud bersama <a href=\"https://dewabike.com\" target=\"_blank\" rel=\"noopener\">Dewa Bike Tour</a>.",
    "cy.it2": "<strong>Tiba di Tampaksiring:</strong> Langsung menuju base RTB River Tubing Bali (datang minimal 15 menit sebelum jam mulai).",
    "cy.it3": "<strong>River Tubing Sore:</strong> Segarkan diri di rute 3,8 km Sungai Pakerisan Kelas III dengan 7 jeram grade-3, air terjun, dan makan siang — cukup <strong>IDR 250.000 / pax</strong> jika bayar online.",
    "cy.h5": "Tips Singkat Sebelum Bersepeda",
    "cy.p6": "Kenakan pakaian ringan yang menyerap keringat, sepatu kets atau sandal bertali yang nyaman, serta sunscreen. Bawa tas kecil berisi pakaian renang dan baju ganti kering jika berencana lanjut river tubing. Untuk melihat paket terbaru, rute, dan ketersediaan tur 100% privat, kunjungi langsung <a href=\"https://dewabike.com\" target=\"_blank\" rel=\"noopener\">https://dewabike.com</a>.",
    "cy.ctaTitle": "Siap Bersepeda Bersama <em>Dewa Bike Tour?</em>",
    "cy.ctaText": "Lihat semua paket cycling Ubud & Kintamani, E-Bike, serta opsi kombinasi Cycling + Tubing langsung di website partner kami.",
    "cy.visitBtn": "Kunjungi dewabike.com",
    "cy.tubingBtn": "Pesan River Tubing (IDR 250K)",
    "cy.side1Title": "Sekilas Dewa Bike Tour",
    "cy.side1Desc": "Tur bersepeda 100% privat di Ubud & Kintamani dengan pemandu lokal Bali yang ramah.",
    "cy.f1k": "Rating", "cy.f2k": "Tipe tur", "cy.f2v": "100% Privat", "cy.f3k": "Jarak", "cy.f4k": "Durasi", "cy.f4v": "2 – 2,5 Jam", "cy.f5k": "Website",
    "cy.side2Title": "Lanjut River Tubing!",
    "cy.side2Desc": "Segarkan diri setelah bersepeda dengan petualangan 3,8 km Sungai Pakerisan — 7 jeram + makan siang. Tarif flat online IDR 250K / pax."
  };

  // Cache original English content so we can switch back
  var EN = {};
  $$("[data-i18n]").forEach(function (el) { var k = el.dataset.i18n; if (!(k in EN)) EN[k] = el.textContent; });
  $$("[data-i18n-html]").forEach(function (el) { EN[el.dataset.i18nHtml] = el.innerHTML; });
  $$("[data-i18n-ph]").forEach(function (el) { EN[el.dataset.i18nPh] = el.placeholder; });

  var isCycling = document.body && document.body.dataset.page === "cycling";
  var TITLES = {
    en: document.title,
    id: isCycling
      ? "Panduan Cycling Tour Bali — Ubud & Kintamani Downhill bersama Dewa Bike Tour | RTB River Tubing Bali"
      : "RTB River Tubing Bali — Petualangan Sungai Pakerisan Dekat Ubud (Online IDR 250K)"
  };
  var lang = "en";
  var setLang = function (l, persist) {
    lang = l === "id" ? "id" : "en";
    var dict = lang === "id" ? ID : EN;
    $$("[data-i18n]").forEach(function (el) { var v = dict[el.dataset.i18n]; if (v != null) el.textContent = v; });
    $$("[data-i18n-html]").forEach(function (el) { var v = dict[el.dataset.i18nHtml]; if (v != null) el.innerHTML = v; });
    $$("[data-i18n-ph]").forEach(function (el) { var v = dict[el.dataset.i18nPh]; if (v != null) el.placeholder = v; });
    document.documentElement.lang = lang;
    document.title = TITLES[lang];
    $$(".lang-toggle button").forEach(function (b) {
      var on = b.dataset.lang === lang;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", String(on));
    });
    if (persist) { try { localStorage.setItem("rtb-lang-pref", lang); } catch (e) {} }
  };
  $$(".lang-toggle button").forEach(function (b) { b.addEventListener("click", function () { setLang(b.dataset.lang, true); }); });

  var urlLang = null;
  try { urlLang = new URLSearchParams(window.location.search).get("lang"); } catch (e) {}
  var saved = null;
  try { saved = localStorage.getItem("rtb-lang-pref"); } catch (e) {}
  if (urlLang === "id" || urlLang === "en") setLang(urlLang, false);
  else if (saved === "id" || saved === "en") setLang(saved, false);

  /* ---------- Booking form ---------- */
  var form = $("#bookingForm");
  if (!form) return;
  var fmt = function (n) { return "IDR " + n.toLocaleString("id-ID"); };
  var num = function (id) { var v = parseInt($(id).value, 10); return isNaN(v) || v < 0 ? 0 : Math.min(v, 50); };

  var dateInput = $("#fDate");
  var today = new Date();
  var pad = function (n) { return (n < 10 ? "0" : "") + n; };
  dateInput.min = today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());

  var getPayMode = function () {
    var checked = $('input[name="pay"]:checked', form);
    return checked && checked.value === "onsite" ? "onsite" : "online";
  };

  var update = function () {
    var mode = getPayMode();
    var rates = {
      adult: PRICE[mode].adult,
      kid: PRICE[mode].kid,
      single: PRICE.single,
      tandem: PRICE.tandem
    };
    $("#lblAdultPrice").textContent = "IDR " + (rates.adult / 1000) + "K";
    $("#lblKidPrice").textContent = "IDR " + (rates.kid / 1000) + "K";

    var q = { adult: num("#fAdult"), kid: num("#fKid"), single: num("#fSingle"), tandem: num("#fTandem") };
    var total = 0;
    [["adult", "Adult"], ["kid", "Kid"], ["single", "Single"], ["tandem", "Tandem"]].forEach(function (p) {
      var sub = q[p[0]] * rates[p[0]];
      total += sub;
      $("#s" + p[1] + "Qty").textContent = q[p[0]];
      $("#s" + p[1]).textContent = fmt(sub);
      $("#row" + p[1]).hidden = q[p[0]] === 0;
    });

    var onsiteTubing = q.adult * PRICE.onsite.adult + q.kid * PRICE.onsite.kid;
    var onlineTubing = q.adult * PRICE.online.adult + q.kid * PRICE.online.kid;
    var save = mode === "online" ? (onsiteTubing - onlineTubing) : 0;
    $("#rowSave").hidden = save <= 0;
    $("#sSave").textContent = fmt(save);

    $("#sTotal").textContent = fmt(total);
    return { mode: mode, rates: rates, q: q, total: total };
  };

  $$(".stepper", form).forEach(function (st) {
    var input = $("input", st);
    $$("button", st).forEach(function (b) {
      b.addEventListener("click", function () {
        var v = (parseInt(input.value, 10) || 0) + parseInt(b.dataset.step, 10);
        input.value = Math.max(0, Math.min(50, v));
        update();
      });
    });
  });
  form.addEventListener("input", update);
  form.addEventListener("change", update);

  // "Book Adult / Kid" buttons pre-select a ticket
  $$("[data-pick]").forEach(function (b) {
    b.addEventListener("click", function () {
      var id = b.dataset.pick === "kid" ? "#fKid" : "#fAdult";
      if (num(id) === 0) { $(id).value = 1; update(); }
      setTimeout(function () { $("#fName").focus({ preventScroll: true }); }, 600);
    });
  });

  // Schedule pills pre-select the chosen start time in the booking form
  $$("[data-pick-time]").forEach(function (b) {
    b.addEventListener("click", function () {
      var target = $('input[name="time"][value="' + b.dataset.pickTime + '"]', form);
      if (target) target.checked = true;
      setTimeout(function () { $("#fName").focus({ preventScroll: true }); }, 600);
    });
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var name = $("#fName"), date = $("#fDate");
    var data = update();
    var bad = null;
    [name, date].forEach(function (el) { el.style.borderColor = ""; if (!el.value.trim()) { el.style.borderColor = "#e2382b"; bad = bad || el; } });
    if (bad) { bad.focus(); return; }
    if (data.q.adult + data.q.kid === 0) { $("#fAdult").value = 1; data = update(); }

    var timeEl = $('input[name="time"]:checked', form);
    var startTime = timeEl ? timeEl.value : "9:00 AM";
    var d = new Date(date.value + "T00:00:00");
    var dateStr = isNaN(d) ? date.value : d.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    var L = lang === "id"
      ? { hi: "Halo RTB River Tubing Bali, saya ingin memesan river tubing:", name: "Nama", date: "Tanggal", time: "Jam mulai", from: "Asal", pay: "Pembayaran", payOnline: "Bayar Online (Harga Spesial)", payOnsite: "Bayar di Lokasi", adult: "Dewasa", kid: "Anak", single: "Foto Single", tandem: "Foto Tandem", total: "Estimasi total", note: "Pesan", end: "Mohon konfirmasi ketersediaannya. Terima kasih!" }
      : { hi: "Hello RTB River Tubing Bali, I would like to book river tubing:", name: "Name", date: "Date", time: "Start time", from: "From", pay: "Payment", payOnline: "Online Payment (Special Rate)", payOnsite: "Pay on Location", adult: "Adult", kid: "Kid", single: "Photo Single", tandem: "Photo Tandem", total: "Estimated total", note: "Message", end: "Please confirm availability. Thank you!" };

    var payLabel = data.mode === "online" ? L.payOnline : L.payOnsite;
    var lines = [L.hi, "", "• " + L.name + ": " + name.value.trim(), "• " + L.date + ": " + dateStr, "• " + L.time + ": " + startTime + " WITA"];
    var country = $("#fCountry").value.trim();
    if (country) lines.push("• " + L.from + ": " + country);
    lines.push("• " + L.pay + ": " + payLabel);
    if (data.q.adult) lines.push("• " + L.adult + ": " + data.q.adult + " × " + fmt(data.rates.adult));
    if (data.q.kid) lines.push("• " + L.kid + ": " + data.q.kid + " × " + fmt(data.rates.kid));
    if (data.q.single) lines.push("• " + L.single + ": " + data.q.single + " × " + fmt(data.rates.single));
    if (data.q.tandem) lines.push("• " + L.tandem + ": " + data.q.tandem + " × " + fmt(data.rates.tandem));
    lines.push("", L.total + ": " + fmt(data.total));
    var note = $("#fNote").value.trim();
    if (note) lines.push("", L.note + ": " + note);
    lines.push("", L.end);

    window.open("https://wa.me/" + WA_NUMBER + "?text=" + encodeURIComponent(lines.join("\n")), "_blank", "noopener");
  });

  update();
})();
