/**
 * SUTEJA WOOD ART — Interactive Controller (Elegant Redesign 2026)
 * Header state, mobile menu, artwork modal, filters, reveal animation,
 * and WhatsApp inquiry routing.
 *
 * Subpages inside /collections/ set <body data-base="../"> so image paths resolve.
 */

document.addEventListener('DOMContentLoaded', () => {
  initHeader();
  initMobileMenu();
  initArtworkModal();
  initFilters();
  initReveal();
  initContactForm();
  setYear();
});

const BASE = document.body.dataset.base || '';
const WA_PHONE = '6289672895334';

/* 1. Sticky / Fixed Header Scroll Hide & Reveal (copied from Dewa Bike Tour) */
function initHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  let lastScrollY = window.pageYOffset || 0;
  let isHidden = false;
  let isScrolled = false;
  let consecutiveUp = 0;
  let consecutiveDown = 0;

  const onScroll = () => {
    const scrollY = window.pageYOffset || 0;
    const threshold = 40;
    const diff = scrollY - lastScrollY;
    lastScrollY = scrollY;

    // Shadow / background when scrolled away from top
    if (scrollY > threshold) {
      if (!isScrolled) {
        header.classList.add('is-scrolled', 'scrolled');
        isScrolled = true;
      }
    } else {
      if (isScrolled) {
        header.classList.remove('is-scrolled', 'scrolled');
        isScrolled = false;
      }
    }

    // Keep header visible at top of page or when mobile menu is open
    const isMobileMenuOpen = document.body.classList.contains('menu-open');
    if (isMobileMenuOpen || scrollY <= threshold) {
      if (isHidden) {
        header.classList.remove('header-hidden');
        document.body.classList.remove('header-hidden-state');
        isHidden = false;
      }
      consecutiveUp = 0;
      consecutiveDown = 0;
      return;
    }

    if (diff > 0) {
      // Scrolling DOWN
      consecutiveDown++;
      consecutiveUp = 0;
      if (consecutiveDown >= 3 && scrollY > 80 && !isHidden) {
        header.classList.add('header-hidden');
        document.body.classList.add('header-hidden-state');
        isHidden = true;
      }
    } else if (diff < 0) {
      // Scrolling UP
      consecutiveUp++;
      consecutiveDown = 0;
      if ((scrollY <= 80 || consecutiveUp >= 2) && isHidden) {
        header.classList.remove('header-hidden');
        document.body.classList.remove('header-hidden-state');
        isHidden = false;
      }
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}

/* 2. Mobile menu (fade overlay — never slides horizontally) */
function initMobileMenu() {
  const menu = document.getElementById('mobileMenu');
  const openBtn = document.getElementById('menuOpen');
  const closeBtn = document.getElementById('menuClose');
  if (!menu || !openBtn) return;

  const open = () => {
    menu.classList.add('is-open');
    document.body.classList.add('menu-open');
    openBtn.setAttribute('aria-expanded', 'true');
  };
  const close = () => {
    menu.classList.remove('is-open');
    document.body.classList.remove('menu-open');
    openBtn.setAttribute('aria-expanded', 'false');
  };

  openBtn.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  window.addEventListener('resize', () => { if (window.innerWidth > 1180) close(); });
}

/* 3. Artwork database (High-Resolution WebP photos from Suteja Wood Art Atelier) */
const ARTWORKS = {
  'dewi-goddess': {
    title: 'Dewi Saraswati Lotus Prayer Statue',
    category: 'Sacred Deity Sculptures',
    img: 'images/statue_dewi.webp',
    timber: 'Seasoned Natural Panggal Buaya Hardwood',
    desc: 'A graceful representation of the Balinese goddess of wisdom and harmony, seated in padmasana on a blooming lotus pedestal with hands joined in devotional anjali mudra and an ornate royal gelungan crown.'
  },
  'ganesha': {
    title: 'Dewi Tara Sacred Flame Goddess Statue',
    category: 'Sacred Deity Sculptures',
    img: 'images/prod_ganesha.webp',
    timber: 'Fine Natural Panggal Buaya Hardwood (Single Block)',
    desc: 'Seated in serene padmasana atop a double-lotus throne, Dewi Tara holds the sacred flame bud of enlightenment in her left hand while offering a mudra of protection and grace with her right. Hand-chiseled with intricate crown filigree.'
  },
  'penari': {
    title: 'Balinese Royal Wedding Couple (Pengantin Bali)',
    category: 'Traditional Figurative Sculptures',
    img: 'images/prod_penari.webp',
    timber: 'Seasoned Natural Panggal Buaya Hardwood',
    desc: 'A matched pair of kneeling Balinese royal figures dressed in classical court regalia and ceremonial crowns, offering the sacred anjali mudra of welcome, devotion, and lifelong harmony.'
  },
  'meditating-deity': {
    title: 'Meditating Buddha with Bodhi Leaf Halo',
    category: 'Sacred Deity Sculptures',
    img: 'images/statue_meditating.webp',
    timber: 'Select Fine-Grained Pale Hardwood',
    desc: 'Sculpted in deep dhyana meditation atop a double-lotus throne, framed by a rising sacred Bodhi leaf emblem symbolizing spiritual awakening, stillness, and inner peace.'
  },
  'monumental-deity': {
    title: 'Royal Rama & Sinta Facing Profiles',
    category: 'Mythological Sculptures',
    img: 'images/hero_statue.webp',
    timber: 'Hand-Chiseled Seasoned Balinese Hardwood',
    desc: 'Intimate facing profile study of our royal Rama and Sinta lotus sculptures, highlighting the delicate facial serenity, layered crown relief, and master chisel work of the Mas Ubud atelier.'
  },
  'garuda': {
    title: 'Rama & Sinta Royal Lotus Bust Pair',
    category: 'Mythological Sculptures',
    img: 'images/gallery_1.webp',
    timber: 'Single-Block Seasoned Pale Hardwood',
    desc: 'A matched pair of royal Balinese deity busts depicting Prince Rama and Princess Sinta rising from lotus pedestals, crowned with intricate multi-tiered praba headdresses and floral ear ornaments.'
  },
  'rama-sinta-conjoined': {
    title: 'Rama & Sinta Eternal Devotion Sculpture',
    category: 'Mythological Sculptures',
    img: 'images/statue_conjoined.webp',
    timber: 'Single-Log Natural Pale Hardwood',
    desc: 'The legendary lovers of the Ramayana epic sculpted cheek-to-cheek from a single unbroken block of wood, celebrating eternal devotion, unity, and sacred romance.'
  },
  'barong': {
    title: 'Twin Expressive Mask Sculptures (Joy & Silence)',
    category: 'Masks & Sculptural Reliefs',
    img: 'images/gallery_5.webp',
    timber: 'Natural Hand-Finished Hibiscus / Waru Wood',
    desc: 'A philosophical duo of freestanding carved mask sculptures representing joyful laughter and mindful silence (Mulat Sarira), revealing the expressive warmth of natural Balinese wood grain.'
  },
  'mask-duo-studio': {
    title: 'Contemplative Theater Mask Duo',
    category: 'Masks & Sculptural Reliefs',
    img: 'images/mask_studio.webp',
    timber: 'Natural Seasoned Pale Hardwood',
    desc: 'Hand-carved sculptural mask pair showcasing smooth organic contours, expressive facial anatomy, and satin natural timber polish.'
  },
  'hiasan': {
    title: 'Sacred Face & Barong Relief Puzzle Boxes',
    category: 'Sculptural Reliefs & Boxes',
    img: 'images/prod_hiasan.webp',
    timber: 'Kiln-Dried Solid Suar & Teak Hardwood',
    dimensions: '6 cm thickness; assorted lengths depending on design',
    desc: 'Hand-carved interlocking secret puzzle boxes featuring high-relief lids of the serene Buddha, protective Barong Ket, and Balinese mythological motifs — each opening through a hidden sliding key piece, crafted with a 6 cm thickness and available in assorted lengths depending on the design.'
  },
  'ramayana': {
    title: 'Barong Ket Guardian Secret Puzzle Box',
    category: 'Sculptural Reliefs & Boxes',
    img: 'images/gallery_2.webp',
    timber: 'Aged Solid Suar Hardwood',
    desc: 'An intricate interlocking secret compartment box crowned with a deeply chiseled 3D Barong Ket guardian mask relief. Opens via a concealed sliding wooden pin mechanism.'
  },
  'gecko-box-trio': {
    title: 'High-Relief Gecko, Butterfly & Lotus Box Trio',
    category: 'Sculptural Reliefs & Boxes',
    img: 'images/box_gecko.webp',
    timber: 'Hand-Burnished Solid Teak & Suar Wood',
    dimensions: '19.5 x 10 x 6 cm (L x W x H)',
    desc: 'A trio of animal and motif keepsake boxes topped with deeply sculpted 3D reliefs of a Balinese prosperity gecko, tropical butterfly, and blooming lotus flower, measuring 19.5 x 10 x 6 cm.'
  },
  'temple-shrine': {
    title: 'Consecrated Royal Deity Pair on Lotus Thrones',
    category: 'Mythological Sculptures',
    img: 'images/temple_bg.webp',
    timber: 'Seasoned Balinese Hardwood',
    desc: 'Front view of the twin royal deity busts seated upon carved lotus pedestals in Mas Village, Ubud, radiating timeless serenity and sacred presence.'
  },
  'kotak': {
    title: 'Nested Geometric Lattice Keepsake Chest Set (4 Sizes)',
    category: 'Keepsake Boxes & Decor',
    img: 'images/prod_kotak.webp',
    timber: 'Select Kiln-Dried Teak & Suar Hardwood',
    desc: 'A graduated four-piece set of heirloom jewelry and keepsake chests, hand-chiseled across five sides with traditional Balinese woven lattice (anyaman) and botanical border motifs.'
  },
  'kotak-flower': {
    title: 'Royal Wayang & Lotus Carved Keepsake Chests',
    category: 'Keepsake Boxes & Decor',
    img: 'images/gallery_4.webp',
    timber: 'Solid Aged Teak & Suar Hardwood',
    dimensions: '28 x 15 x 7.5 cm (L x W x H)',
    desc: 'Hand-chiseled rectangular heirloom boxes featuring a floral carving motif and a Rama & Sita relief motif, finished with natural beeswax and measuring 28 x 15 x 7.5 cm.'
  },
  'suar-table': {
    title: 'Royal Wayang & Lotus Carved Keepsake Chests',
    category: 'Keepsake Boxes & Decor',
    img: 'images/gallery_4.webp',
    timber: 'Solid Aged Teak & Suar Hardwood',
    dimensions: '28 x 15 x 7.5 cm (L x W x H)',
    desc: 'Hand-chiseled rectangular heirloom boxes featuring a floral carving motif and a Rama & Sita relief motif, finished with natural beeswax and measuring 28 x 15 x 7.5 cm.'
  },
  'diamond-chest-pair': {
    title: 'Diamond-Cutout Floral Incense & Keepsake Chests',
    category: 'Keepsake Boxes & Decor',
    img: 'images/box_incense_long.webp',
    timber: 'Seasoned Solid Suar Hardwood',
    dimensions: 'Small: 22 x 12 x 7.5 cm; Large: 28 x 15 x 7.5 cm (L x W x H)',
    desc: 'Matching large and medium rectangular wooden tissue boxes featuring deep Balinese floral scrollwork and a geometric diamond cutout on the hinged lid — available in small (22 x 12 x 7.5 cm) and large (28 x 15 x 7.5 cm) sizes.'
  },
  'souvenir': {
    title: 'Artisan Animal & Motif Secret Puzzle Boxes',
    category: 'Keepsake Boxes & Collectibles',
    img: 'images/prod_souvenir.webp',
    timber: 'Polished Two-Tone Suar & Sonokeling Wood',
    dimensions: '5 cm thickness; assorted lengths depending on motif',
    desc: 'Charming hand-carved interlocking puzzle trinket boxes sculpted in the forms of owls, sleeping cats, elephants, horses, butterflies, and tropical pineapples — each concealing a secret inner compartment, crafted with a 5 cm thickness and available in assorted lengths depending on the motif.'
  },
  'heart-puzzle-box': {
    title: 'Two-Tone Exotic Hardwood Heart Puzzle Boxes',
    category: 'Keepsake Boxes & Collectibles',
    img: 'images/box_heart.webp',
    timber: 'Natural Two-Tone Sonokeling & Suar Wood',
    dimensions: '5 cm thickness',
    desc: 'Hand-turned and interlocking heart-shaped secret keepsake boxes featuring a rich Sonokeling wood top and warm wood body with a natural contrast between deep espresso heartwood and golden sapwood, crafted with a 5 cm thickness.'
  },
  'turtle-family': {
    title: 'Hand-Carved Sea Turtle (Penyu) Family Set',
    category: 'Keepsake Boxes & Collectibles',
    img: 'images/box_turtle.webp',
    timber: 'Warm Polished Balinese Suar Wood',
    desc: 'A graduated family of five hand-carved wooden sea turtles (Penyu Bali) with detailed shell scutes, symbolizing longevity, safe journeys, and harmony with the sea.'
  },
  'souvenir-monks-5': {
    title: 'Hand-Carved Turtle Totem Incense Burner',
    category: 'Sanctuary & Home Decor',
    img: 'images/gallery_3.webp',
    timber: 'Solid Polished Teak & Suar Hardwood',
    desc: 'Sleek hand-carved wooden incense holder (Tempat Dupa) crowned with a miniature sea turtle totem, designed to catch ash cleanly while infusing your space with tranquil Balinese aroma.'
  },
  'bottle-opener': {
    title: 'Hand-Carved Wooden Bottle Opener Set',
    category: 'Keepsakes & Barware',
    img: 'images/bottle_opener.webp',
    timber: 'Polished Solid Balinese Suar & Teak Wood',
    dimensions: 'No. 1: 35 x 4.5 x 6.5 cm · No. 2: 20 x 3.5 x 5.5 cm · No. 3: 16 x 3 x 5.5 cm (L x W x H)',
    desc: 'Hand-carved wooden bottle openers crafted in three numbered sizes with solid brass opener hooks — No. 1 (35 x 4.5 x 6.5 cm), No. 2 (20 x 3.5 x 5.5 cm), and No. 3 (16 x 3 x 5.5 cm).'
  },
  'turtle-flying': {
    title: 'Flying Sea Turtle (Kura-Kura Terbang) Set',
    category: 'Keepsakes & Wildlife Carvings',
    img: 'images/turtle_flying.webp',
    timber: 'Warm Polished Balinese Suar Wood',
    dimensions: 'No. 1: 18 x 25 cm · No. 2: 15 x 19 cm · No. 3: 12 x 17 cm · No. 4: 10 x 14 cm · No. 5: 8 x 10.5 cm',
    desc: 'Graduated family of five hand-carved flying sea turtles (Kura-Kura Terbang) with detailed shell scutes and outstretched flippers — No. 1 (18 x 25 cm), No. 2 (15 x 19 cm), No. 3 (12 x 17 cm), No. 4 (10 x 14 cm), and No. 5 (8 x 10.5 cm).'
  },
  'turtle-crawling': {
    title: 'Crawling Sea Turtle (Kura-Kura Rayap) Set',
    category: 'Keepsakes & Wildlife Carvings',
    img: 'images/turtle_crawling.webp',
    timber: 'Warm Polished Balinese Suar Wood',
    dimensions: 'No. 1: 16 x 11 cm · No. 2: 13 x 10 cm · No. 3: 11 x 8 cm · No. 4: 7.5 x 6.5 cm · No. 5: 7.5 x 4.5 cm',
    desc: 'Set of five hand-carved crawling sea turtles (Kura-Kura Rayap) with natural warm grain and carved shells — No. 1 (16 x 11 cm), No. 2 (13 x 10 cm), No. 3 (11 x 8 cm), No. 4 (7.5 x 6.5 cm), and No. 5 (7.5 x 4.5 cm).'
  },
  'door-stop': {
    title: 'Hand-Carved Animal Wooden Door Stoppers',
    category: 'Home Decor & Utility',
    img: 'images/door_stop.webp',
    timber: 'Solid Seasoned Teak & Suar Hardwood',
    dimensions: 'No. 1: 6.5 x 3.5 cm (L x W)',
    desc: 'Charming hand-carved wooden door wedges topped with miniature Balinese animals including elephants, turtles, frogs, cats, owls, ducks, and dolphins — measuring 6.5 x 3.5 cm.'
  },
  'incense-holder-set': {
    title: 'Hand-Carved Animal Totem Incense Holders',
    category: 'Sanctuary & Home Decor',
    img: 'images/incense_holder_set.webp',
    timber: 'Solid Polished Teak & Suar Hardwood',
    dimensions: 'No. 1: 30 x 4.5 cm (L x W)',
    desc: 'Hand-carved wooden incense stick holders (Tatakan Dupa) crowned with assorted animal totems such as elephants, sea turtles, dolphins, and frogs — measuring 30 x 4.5 cm.'
  },
  'artisan-craft': {
    title: 'Master Chisel Detail — Dewi Saraswati Crown & Mudra',
    category: 'The Atelier',
    img: 'images/artisan_hands.webp',
    timber: 'Masterpiece Detail Study',
    desc: 'A close-up study of Master Suteja’s fine chisel work on the Dewi Saraswati sculpture, revealing multi-layered crown ornaments, serene eyes, and delicate prayer hands.'
  },
  'atelier-sanctum': {
    title: 'Rama & Sinta Royal Pair in the Ubud Garden',
    category: 'The Atelier',
    img: 'images/hero_bg.webp',
    timber: 'Mas Village Atelier Exhibition',
    desc: 'Twin crowned Rama and Sinta sculptures photographed in natural Ubud garden light, embodying the harmony of Balinese spirituality and master woodcarving.'
  }
};

/* 4. Artwork modal — triggered by any element with [data-art] */
function initArtworkModal() {
  const modal = document.getElementById('productModal');
  if (!modal) return;

  const $ = id => document.getElementById(id);
  const img = $('modalImg'), title = $('modalTitle'), desc = $('modalDesc'),
        timber = $('modalTimber'), dimsRow = $('modalDimensionsRow'),
        dims = $('modalDimensions'), tag = $('modalTag'), wa = $('modalWaBtn');
  let lastFocus = null;

  const close = () => {
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
    lastFocus?.focus();
  };

  document.querySelectorAll('[data-art]').forEach(el => {
    el.addEventListener('click', e => {
      e.preventDefault();
      const item = ARTWORKS[el.dataset.art];
      if (!item) return;
      lastFocus = el;
      if (img) { img.src = BASE + item.img; img.alt = item.title; }
      if (title) title.textContent = item.title;
      if (desc) desc.textContent = item.desc;
      if (timber) timber.textContent = item.timber;
      if (dimsRow && dims) {
        if (item.dimensions) {
          dims.textContent = item.dimensions;
          dimsRow.hidden = false;
          dimsRow.style.display = '';
        } else {
          dimsRow.hidden = true;
          dimsRow.style.display = 'none';
        }
      }
      if (tag) tag.textContent = item.category;
      if (wa) {
        const msg = encodeURIComponent(
          `Hello Suteja Wood Art,\n\nI am inquiring about this masterpiece:\n*${item.title}*\nCategory: ${item.category}\nTimber: ${item.timber}\n\nCould you please share availability, pricing, and worldwide crated shipping details? Thank you!`
        );
        wa.href = `https://wa.me/${WA_PHONE}?text=${msg}`;
      }
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');
      $('modalClose')?.focus();
    });
  });

  $('modalClose')?.addEventListener('click', close);
  modal.addEventListener('click', e => { if (e.target === modal) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && modal.classList.contains('is-open')) close(); });
}

/* 5. Category filters — buttons [data-filter], items [data-cat] */
function initFilters() {
  const buttons = document.querySelectorAll('.filter-btn[data-filter]');
  const items = document.querySelectorAll('[data-cat]');
  if (!buttons.length || !items.length) return;

  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => { b.classList.remove('active'); b.setAttribute('aria-pressed', 'false'); });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      const f = btn.dataset.filter;
      items.forEach(item => {
        const cats = (item.dataset.cat || '').split(' ');
        item.hidden = !(f === 'all' || cats.includes(f));
      });
    });
  });
}

/* 6. Reveal-on-scroll */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  if (!('IntersectionObserver' in window)) {
    els.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
  els.forEach(el => io.observe(el));
}

/* 7. Contact form → WhatsApp */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', e => {
    e.preventDefault();
    const v = n => form.querySelector(`[name="${n}"]`)?.value.trim() || '';
    const name = v('name'), phone = v('phone');
    if (!name || !phone) {
      alert('Please provide your name and WhatsApp/phone number.');
      return;
    }
    const msg = encodeURIComponent(
      `Hello Master Suteja & Team,\n\nI would like to submit an inquiry through your website:\n\n` +
      `*Full Name:* ${name}\n` +
      `*Email:* ${v('email') || 'Not provided'}\n` +
      `*WhatsApp/Phone:* ${phone}\n` +
      `*Subject:* ${v('subject') || 'Custom Commission'}\n` +
      `*Message / Project Details:* ${v('message') || 'None'}\n\nThank you!`
    );
    window.open(`https://wa.me/${WA_PHONE}?text=${msg}`, '_blank');
  });
}

/* 8. Footer year */
function setYear() {
  document.querySelectorAll('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
}
