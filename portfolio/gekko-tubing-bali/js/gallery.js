/**
 * Gekko Tubing Bali — Gallery Filter & Interactive Lightbox Controller
 */

(() => {
    'use strict';

    const filterBtns = document.querySelectorAll('.gallery-filter-btn');
    const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
    const lightbox = document.getElementById('lightbox-modal');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxCounter = document.getElementById('lightbox-counter');
    const btnClose = document.getElementById('lightbox-close');
    const btnPrev = document.getElementById('lightbox-prev');
    const btnNext = document.getElementById('lightbox-next');

    let visibleItems = galleryItems;
    let activeIndex = 0;

    // --- 1. Category Filter ---
    function applyFilter(category) {
        visibleItems = [];
        galleryItems.forEach((item) => {
            const match = category === 'all' || item.getAttribute('data-category') === category;
            item.classList.toggle('hidden', !match);
            if (match) visibleItems.push(item);
        });

        filterBtns.forEach((btn) => {
            const isSelected = btn.getAttribute('data-filter') === category;
            btn.setAttribute('aria-pressed', String(isSelected));
            if (isSelected) {
                btn.className = 'gallery-filter-btn px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all bg-royal-600 text-white shadow-md shadow-royal-600/20 cursor-pointer';
            } else {
                btn.className = 'gallery-filter-btn px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition-all bg-white text-navy-900 border border-ice-200 hover:border-royal-600 cursor-pointer';
            }
        });
    }

    filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
            applyFilter(btn.getAttribute('data-filter') || 'all');
        });
    });

    // --- 2. Lightbox Modal ---
    function showLightboxImage(idx) {
        if (!visibleItems.length || !lightbox || !lightboxImg) return;
        activeIndex = (idx + visibleItems.length) % visibleItems.length;
        const item = visibleItems[activeIndex];
        const img = item.querySelector('img');
        const cap = item.getAttribute('data-caption') || (img ? img.alt : '');

        if (img) {
            lightboxImg.src = img.src;
            lightboxImg.alt = img.alt;
        }
        if (lightboxCaption) lightboxCaption.textContent = cap;
        if (lightboxCounter) lightboxCounter.textContent = `${activeIndex + 1} / ${visibleItems.length}`;
    }

    function openLightbox(item) {
        if (!lightbox) return;
        const idx = visibleItems.indexOf(item);
        showLightboxImage(idx >= 0 ? idx : 0);
        lightbox.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
        btnClose?.focus();
    }

    function closeLightbox() {
        if (!lightbox) return;
        lightbox.classList.add('hidden');
        document.body.style.overflow = '';
    }

    galleryItems.forEach((item) => {
        const trigger = item.querySelector('.gallery-trigger');
        if (trigger) {
            trigger.addEventListener('click', () => openLightbox(item));
        }
    });

    btnClose?.addEventListener('click', closeLightbox);
    btnPrev?.addEventListener('click', () => showLightboxImage(activeIndex - 1));
    btnNext?.addEventListener('click', () => showLightboxImage(activeIndex + 1));

    lightbox?.addEventListener('click', (e) => {
        if (e.target === lightbox || e.target.id === 'lightbox-backdrop') {
            closeLightbox();
        }
    });

    document.addEventListener('keydown', (e) => {
        if (!lightbox || lightbox.classList.contains('hidden')) return;
        if (e.key === 'Escape') closeLightbox();
        else if (e.key === 'ArrowLeft') showLightboxImage(activeIndex - 1);
        else if (e.key === 'ArrowRight') showLightboxImage(activeIndex + 1);
    });
})();
