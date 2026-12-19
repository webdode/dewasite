/**
 * Gekko Tubing Bali — Interactive Scroll River Journey, Booking Estimator & UI Logic
 * Supports crawlable bilingual pages ("/" for English default, "/id/" for Indonesian)
 * while maintaining seamless progressive interactivity.
 */

(() => {
    'use strict';

    // --- 1. State & Constants ---
    const PRICE_PER_PERSON = 300000;
    const TOTAL_RIVER_METERS = 2000;
    const WHATSAPP_NUMBER = '6285156611770';
    const OFFICIAL_EMAIL = 'dodenonton@gmail.com';

    let currentGuests = 2;
    let currentLang = (document.documentElement.lang || 'en').toLowerCase().startsWith('id') ? 'id' : 'en';
    let masterRiverPath = null;
    let masterPathLength = 0;
    let toastTimeout = null;
    let ticking = false;

    const translations = window.GEKKO_TRANSLATIONS || {};

    // Cached DOM elements
    const riverJourney = document.getElementById('river-journey');
    const riverSvgBase = document.getElementById('river-svg-base');
    const riverSvgOverlay = document.getElementById('river-svg-overlay');
    const tuberActor = document.getElementById('tuber-actor');
    const hudMeters = document.getElementById('hud-meters');
    const hudTotalMeters = document.getElementById('hud-total-meters');
    const hudPercent = document.getElementById('hud-percent');
    const hudBar = document.getElementById('hud-bar');
    const hudLocation = document.getElementById('hud-location');
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');

    // --- 2. Bilingual Sync (Progressive enhancement for static "/" and "/en/" pages) ---
    function setLanguage(lang) {
        if (!translations[lang]) return;
        currentLang = lang;
        const dict = translations[lang];

        document.documentElement.lang = lang;
        if (dict.meta_title) {
            document.title = dict.meta_title;
        }

        document.querySelectorAll('[data-i18n]').forEach((el) => {
            const key = el.getAttribute('data-i18n');
            if (dict[key] !== undefined) {
                el.innerHTML = dict[key];
            }
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
            const key = el.getAttribute('data-i18n-placeholder');
            if (dict[key] !== undefined) {
                el.setAttribute('placeholder', dict[key]);
            }
        });

        if (hudTotalMeters) {
            hudTotalMeters.textContent = lang === 'id' ? '/ 2.000 m' : '/ 2,000 m';
        }

        const waFinish = document.getElementById('wa-finish-cta');
        if (waFinish) {
            const msg = lang === 'id'
                ? 'Halo Gekko Tubing Bali! Saya ingin memesan paket River Tubing IDR 300K (Transfer Online).'
                : 'Hello Gekko Tubing Bali! I would like to book the IDR 300K River Tubing package (Online Transfer).';
            waFinish.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
        }

        const waFloat = document.getElementById('wa-float-btn');
        if (waFloat) {
            const msg = lang === 'id'
                ? 'Halo Gekko Tubing Bali! Saya ingin bertanya tentang River Tubing.'
                : 'Hello Gekko Tubing Bali! I have a question about River Tubing.';
            waFloat.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msg)}`;
        }

        updatePriceDisplay();
        updateRiverProgress();
    }

    // --- 3. Trip Selector & Live Booking Calculator ---
    function selectTrip(tripName, btnEl) {
        const inputTrip = document.getElementById('input-trip');
        if (inputTrip) inputTrip.value = tripName;

        document.querySelectorAll('.trip-card').forEach((card) => {
            card.className = 'trip-card text-left p-4 rounded-2xl border-2 border-ice-200 bg-ice-50 text-navy-900 hover:border-royal-600 transition-all hover:-translate-y-0.5 cursor-pointer';
            card.setAttribute('aria-pressed', 'false');
            const badge = card.querySelector('.trip-badge');
            const time = card.querySelector('.trip-time');
            const sub = card.querySelector('.trip-sub');
            const icon = card.querySelector('.trip-icon');
            if (badge) badge.className = 'trip-badge px-2.5 py-0.5 rounded-full bg-royal-600 text-white text-[11px] font-extrabold';
            if (time) time.className = 'trip-time font-display font-black text-xl sm:text-2xl text-navy-900';
            if (sub) sub.className = 'trip-sub text-xs text-slate-500 mt-0.5';
            if (icon) {
                icon.classList.remove('text-sky-300');
                icon.classList.add('text-royal-600');
            }
        });

        if (btnEl) {
            btnEl.className = 'trip-card text-left p-4 rounded-2xl border-2 border-royal-600 bg-royal-600 text-white shadow-lg shadow-royal-600/20 transition-all hover:-translate-y-0.5 cursor-pointer';
            btnEl.setAttribute('aria-pressed', 'true');
            const badge = btnEl.querySelector('.trip-badge');
            const time = btnEl.querySelector('.trip-time');
            const sub = btnEl.querySelector('.trip-sub');
            const icon = btnEl.querySelector('.trip-icon');
            if (badge) badge.className = 'trip-badge px-2.5 py-0.5 rounded-full bg-brandred-500 text-white text-[11px] font-black';
            if (time) time.className = 'trip-time font-display font-black text-xl sm:text-2xl text-white';
            if (sub) sub.className = 'trip-sub text-xs text-blue-100 mt-0.5';
            if (icon) {
                icon.classList.remove('text-royal-600');
                icon.classList.add('text-sky-300');
            }
        }
    }

    function updateGuests(delta) {
        currentGuests = Math.max(1, Math.min(30, currentGuests + delta));
        const countEl = document.getElementById('guest-count');
        if (countEl) countEl.textContent = String(currentGuests);
        updatePriceDisplay();
    }

    function updatePriceDisplay() {
        const total = currentGuests * PRICE_PER_PERSON;
        const formatted = total.toLocaleString('en-US');
        const totalEl = document.getElementById('total-price');
        const breakdownEl = document.getElementById('price-breakdown');

        if (totalEl) totalEl.textContent = `IDR ${formatted}`;
        if (breakdownEl) {
            const label = currentLang === 'id'
                ? 'Peserta'
                : (currentGuests > 1 ? 'Guests' : 'Guest');
            breakdownEl.textContent = `${currentGuests} ${label} × IDR 300,000`;
        }
    }

    function buildBookingMessage() {
        const trip = (document.getElementById('input-trip')?.value || 'TRIP A (9:00 AM)').trim();
        const date = (document.getElementById('input-date')?.value || '').trim();
        const name = (document.getElementById('input-name')?.value || '').trim();
        const email = (document.getElementById('input-email')?.value || '').trim();
        const notes = (document.getElementById('input-notes')?.value || '').trim();
        const total = (currentGuests * PRICE_PER_PERSON).toLocaleString('en-US');

        if (currentLang === 'id') {
            const lines = [
                'Halo Gekko Tubing Bali!',
                'Saya ingin memesan River Tubing:',
                `• Nama: ${name || '-'}`,
            ];
            if (email) lines.push(`• Email: ${email}`);
            lines.push(
                `• Tanggal: ${date || '-'}`,
                `• Jadwal: ${trip}`,
                `• Jumlah Peserta: ${currentGuests} Orang`,
                `• Estimasi Total: IDR ${total}`
            );
            if (notes) lines.push(`• Catatan: ${notes}`);
            return lines.join('\n');
        }

        const lines = [
            'Hello Gekko Tubing Bali!',
            'I would like to book River Tubing:',
            `• Name: ${name || '-'}`,
        ];
        if (email) lines.push(`• Email: ${email}`);
        lines.push(
            `• Date: ${date || '-'}`,
            `• Session: ${trip}`,
            `• Guests: ${currentGuests}`,
            `• Estimated Total: IDR ${total}`
        );
        if (notes) lines.push(`• Notes: ${notes}`);
        return lines.join('\n');
    }

    function showToast(msg) {
        const toast = document.getElementById('toast');
        const toastMsg = document.getElementById('toast-msg');
        if (!toast || !toastMsg) return;

        toastMsg.textContent = msg;
        toast.classList.remove('hidden');
        toast.classList.add('toast-animate');

        if (toastTimeout) clearTimeout(toastTimeout);
        toastTimeout = setTimeout(() => {
            toast.classList.add('hidden');
            toast.classList.remove('toast-animate');
        }, 3200);
    }

    function validateBookingForm() {
        const dict = translations[currentLang] || {};
        const nameInput = document.getElementById('input-name');
        const dateInput = document.getElementById('input-date');

        if (!dateInput || !dateInput.value) {
            showToast(dict.toast_fill_date || 'Please select a date.');
            dateInput?.focus();
            return false;
        }
        if (!nameInput || !nameInput.value.trim()) {
            showToast(dict.toast_fill_name || 'Please enter your name.');
            nameInput?.focus();
            return false;
        }
        return true;
    }

    function handleWhatsAppBooking(e) {
        if (e) e.preventDefault();
        if (!validateBookingForm()) return;

        const dict = translations[currentLang] || {};
        const message = buildBookingMessage();
        showToast(dict.toast_opening_wa || 'Opening WhatsApp...');
        window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    }

    function handleEmailBooking() {
        if (!validateBookingForm()) return;

        const dict = translations[currentLang] || {};
        const trip = (document.getElementById('input-trip')?.value || 'TRIP A (9:00 AM)').trim();
        const date = (document.getElementById('input-date')?.value || '').trim();
        const subject = currentLang === 'id'
            ? `Pemesanan Gekko Tubing Bali — ${trip} (${date})`
            : `Gekko Tubing Bali Booking — ${trip} (${date})`;
        const body = buildBookingMessage();

        showToast(dict.toast_opening_email || 'Opening Email app...');
        window.location.href = `mailto:${OFFICIAL_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    }

    function copyBookingSummary() {
        const dict = translations[currentLang] || {};
        const message = buildBookingMessage();
        if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(message).then(() => {
                showToast(dict.toast_copied || 'Copied!');
            }).catch(() => {
                fallbackCopyText(message, dict.toast_copied || 'Copied!');
            });
        } else {
            fallbackCopyText(message, dict.toast_copied || 'Copied!');
        }
    }

    function fallbackCopyText(text, successMsg) {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        try {
            document.execCommand('copy');
            showToast(successMsg);
        } catch (_) {
            // Silently ignore if unsupported
        }
        document.body.removeChild(ta);
    }

    // --- 4. Smart Header, Mobile Drawer & FAQ Accordion ---
    function updateHeaderOnScroll() {
        const navbar = document.getElementById('navbar');
        const progressBar = document.getElementById('header-progress-bar');
        const scrollY = window.scrollY || window.pageYOffset || 0;

        if (navbar) {
            navbar.classList.toggle('is-scrolled', scrollY > 16);
        }

        if (progressBar) {
            const docH = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const pct = Math.max(0, Math.min(100, (scrollY / docH) * 100));
            progressBar.style.width = `${pct.toFixed(1)}%`;
        }

        // Clear anchor active states when scrolled back to the top hero
        if (scrollY < 240) {
            document.querySelectorAll('header nav a[href^="#"]').forEach((link) => {
                if (link.getAttribute('aria-current') !== 'page') {
                    link.classList.remove('nav-link-active');
                }
            });
        }
    }

    function setupMobileMenu() {
        if (!mobileMenuBtn || !mobileMenu) return;
        const backdrop = document.getElementById('mobile-menu-backdrop');

        const setOpenState = (open) => {
            mobileMenu.classList.toggle('hidden', !open);
            if (backdrop) backdrop.classList.toggle('hidden', !open);
            mobileMenuBtn.setAttribute('aria-expanded', String(open));
            const icon = mobileMenuBtn.querySelector('i');
            if (icon) {
                icon.classList.toggle('fa-bars', !open);
                icon.classList.toggle('fa-xmark', open);
            }
        };

        const closeMenu = () => setOpenState(false);

        mobileMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            const willOpen = mobileMenu.classList.contains('hidden');
            setOpenState(willOpen);
        });

        mobileMenu.querySelectorAll('a').forEach((link) => {
            link.addEventListener('click', closeMenu);
        });

        if (backdrop) {
            backdrop.addEventListener('click', closeMenu);
        }

        document.addEventListener('click', (e) => {
            if (!mobileMenu.classList.contains('hidden')) {
                const navbar = document.getElementById('navbar');
                if (navbar && !navbar.contains(e.target)) {
                    closeMenu();
                }
            }
        });

        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && !mobileMenu.classList.contains('hidden')) {
                closeMenu();
                mobileMenuBtn.focus();
            }
        });

        window.addEventListener('resize', () => {
            if (window.innerWidth >= 1024 && !mobileMenu.classList.contains('hidden')) {
                closeMenu();
            }
        });
    }

    function setupFaqAccordion() {
        const faqItems = document.querySelectorAll('.faq-item');
        faqItems.forEach((item) => {
            const trigger = item.querySelector('.faq-trigger');
            if (!trigger) return;

            trigger.addEventListener('click', () => {
                const isOpen = item.getAttribute('data-open') === 'true';

                faqItems.forEach((other) => {
                    other.setAttribute('data-open', 'false');
                    const otherBtn = other.querySelector('.faq-trigger');
                    if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
                });

                if (!isOpen) {
                    item.setAttribute('data-open', 'true');
                    trigger.setAttribute('aria-expanded', 'true');
                }
            });
        });
    }

    // --- 5. Synchronized Dual-Layer SVG River & Real-Time Overlap Tuber ---
    function createRiverSvgMarkup(d, gradId, trackId, bankWidth, riverWidth, innerWidth, milestoneMarkup) {
        return `
            <defs>
                <linearGradient id="${gradId}" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stop-color="#38BDF8"/>
                    <stop offset="48%" stop-color="#2563EB"/>
                    <stop offset="100%" stop-color="#1D4ED8"/>
                </linearGradient>
            </defs>
            <path d="${d}" fill="none" stroke="#DBEAFE" stroke-width="${bankWidth}" stroke-linecap="round" stroke-linejoin="round"/>
            <path id="${trackId}" d="${d}" fill="none" stroke="url(#${gradId})" stroke-width="${riverWidth}" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="${d}" fill="none" stroke="#60A5FA" stroke-width="${innerWidth}" stroke-linecap="round" stroke-linejoin="round" opacity="0.55"/>
            <path d="${d}" fill="none" stroke="#BAE6FD" stroke-width="10" stroke-linecap="round" class="river-foam-secondary" opacity="0.35"/>
            <path d="${d}" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" class="river-foam" opacity="0.82"/>
            ${milestoneMarkup}
        `;
    }

    function buildRiverPaths() {
        if (!riverJourney || !riverSvgBase || !riverSvgOverlay) return;

        const W = riverJourney.clientWidth;
        const H = riverJourney.scrollHeight;
        if (!W || !H) return;

        const cx = W / 2;
        const amp = Math.min(W * 0.28, 320);
        const segments = 6;
        const segH = H / segments;

        let d = `M ${cx} 0`;
        for (let i = 0; i < segments; i++) {
            const yStart = i * segH;
            const yEnd = (i + 1) * segH;
            const dir = i % 2 === 0 ? 1 : -1;
            const xCtrl = cx + dir * amp;
            const yCtrl1 = yStart + segH * 0.35;
            const yCtrl2 = yStart + segH * 0.65;
            d += ` C ${xCtrl} ${yCtrl1}, ${xCtrl} ${yCtrl2}, ${cx} ${yEnd}`;
        }

        const riverWidth = W < 640 ? 92 : 148;
        const bankWidth = riverWidth + (W < 640 ? 22 : 34);
        const innerWidth = riverWidth - (W < 640 ? 24 : 38);

        riverSvgBase.setAttribute('viewBox', `0 0 ${W} ${H}`);
        riverSvgBase.innerHTML = createRiverSvgMarkup(d, 'riverWaterGradBase', 'main-river-track', bankWidth, riverWidth, innerWidth, '');

        masterRiverPath = riverSvgBase.querySelector('#main-river-track');
        let milestoneMarkup = '';

        if (masterRiverPath) {
            masterPathLength = masterRiverPath.getTotalLength();

            const rapidFractions = [0.16, 0.33, 0.50, 0.67, 0.84];
            rapidFractions.forEach((frac) => {
                const pt = masterRiverPath.getPointAtLength(frac * masterPathLength);
                milestoneMarkup += `
                    <g opacity="0.55">
                        <circle cx="${pt.x.toFixed(1)}" cy="${pt.y.toFixed(1)}" r="${W < 640 ? 18 : 26}" fill="none" stroke="#E0F2FE" stroke-width="2" stroke-dasharray="6 6"/>
                        <circle cx="${(pt.x + 14).toFixed(1)}" cy="${(pt.y - 10).toFixed(1)}" r="4" fill="#FFFFFF" opacity="0.8"/>
                        <circle cx="${(pt.x - 16).toFixed(1)}" cy="${(pt.y + 12).toFixed(1)}" r="3" fill="#FFFFFF" opacity="0.7"/>
                    </g>
                `;
            });

            riverSvgBase.innerHTML = createRiverSvgMarkup(d, 'riverWaterGradBase', 'main-river-track', bankWidth, riverWidth, innerWidth, milestoneMarkup);
            masterRiverPath = riverSvgBase.querySelector('#main-river-track');
            masterPathLength = masterRiverPath.getTotalLength();
        }

        riverSvgOverlay.setAttribute('viewBox', `0 0 ${W} ${H}`);
        riverSvgOverlay.innerHTML = createRiverSvgMarkup(d, 'riverWaterGradOverlay', 'overlay-river-track', bankWidth, riverWidth, innerWidth, '');

        updateRiverProgress();
    }

    function updateRiverProgress() {
        if (!masterRiverPath || !masterPathLength || !riverJourney || !tuberActor) return;

        const rect = riverJourney.getBoundingClientRect();
        const scrollable = Math.max(1, riverJourney.scrollHeight - window.innerHeight);
        const scrolled = Math.max(0, -rect.top);
        const progress = Math.max(0, Math.min(1, scrolled / scrollable));

        const dist = progress * masterPathLength;
        const pt = masterRiverPath.getPointAtLength(dist);
        const ptNext = masterRiverPath.getPointAtLength(Math.min(masterPathLength, dist + 2));
        const angle = Math.atan2(ptNext.y - pt.y, ptNext.x - pt.x) * (180 / Math.PI) - 90;

        tuberActor.style.transform = `translate3d(${pt.x}px, ${pt.y}px, 0) translate(-50%, -50%) rotate(${angle}deg)`;

        const tuberRect = tuberActor.getBoundingClientRect();
        const contentCards = document.querySelectorAll('.content-card');
        let isOverlapping = false;

        for (let i = 0; i < contentCards.length; i++) {
            const cardRect = contentCards[i].getBoundingClientRect();
            if (
                tuberRect.right > cardRect.left &&
                tuberRect.left < cardRect.right &&
                tuberRect.bottom > cardRect.top &&
                tuberRect.top < cardRect.bottom
            ) {
                isOverlapping = true;
                break;
            }
        }

        tuberActor.style.opacity = isOverlapping ? '0.16' : '1';

        const meters = Math.round(progress * TOTAL_RIVER_METERS);
        const pct = Math.round(progress * 100);
        const locale = currentLang === 'id' ? 'id-ID' : 'en-US';

        if (hudMeters) hudMeters.textContent = `${meters.toLocaleString(locale)} m`;
        if (hudPercent) hudPercent.textContent = `${pct}%`;
        if (hudBar) hudBar.style.width = `${pct}%`;

        let stageIndex = 0;
        let loc = '';
        if (currentLang === 'id') {
            if (pct < 12) { loc = 'Titik Start'; stageIndex = 0; }
            else if (pct < 32) { loc = 'Hutan Tropis & Keamanan'; stageIndex = 1; }
            else if (pct < 52) { loc = '7 Jeram & Air Terjun'; stageIndex = 2; }
            else if (pct < 70) { loc = 'Paket IDR 300K'; stageIndex = 3; }
            else if (pct < 90) { loc = 'Jadwal Trip & Persiapan'; stageIndex = 4; }
            else { loc = 'Garis Finish (2.000 m)'; stageIndex = 5; }
        } else {
            if (pct < 12) { loc = 'Start Point'; stageIndex = 0; }
            else if (pct < 32) { loc = 'Tropical Jungle & Safety'; stageIndex = 1; }
            else if (pct < 52) { loc = '7 Rapids & Waterfall'; stageIndex = 2; }
            else if (pct < 70) { loc = 'IDR 300K Package'; stageIndex = 3; }
            else if (pct < 90) { loc = 'Trip Schedule & Prep'; stageIndex = 4; }
            else { loc = 'Finish Line (2,000 m)'; stageIndex = 5; }
        }

        if (hudLocation) hudLocation.textContent = loc;

        document.querySelectorAll('.hud-dot').forEach((dot, idx) => {
            if (idx <= stageIndex) {
                dot.classList.add('bg-sky-400', 'scale-110');
                dot.classList.remove('bg-white/25');
            } else {
                dot.classList.remove('bg-sky-400', 'scale-110');
                dot.classList.add('bg-white/25');
            }
        });
    }

    // --- 6. Scroll Reveal & Active Nav Highlight ---
    function setupObservers() {
        const revealEls = document.querySelectorAll('.reveal-card');
        if ('IntersectionObserver' in window) {
            const revealObs = new IntersectionObserver((entries, obs) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                        obs.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

            revealEls.forEach((el) => revealObs.observe(el));

            const sectionIds = ['checkpoint-1', 'checkpoint-2', 'package', 'schedule', 'preparation', 'faq'];
            const navLinks = document.querySelectorAll('header nav a[href^="#"]');
            const navObs = new IntersectionObserver((entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        const activeHref = `#${entry.target.id}`;
                        navLinks.forEach((link) => {
                            link.classList.toggle('nav-link-active', link.getAttribute('href') === activeHref);
                        });
                    }
                });
            }, { rootMargin: '-30% 0px -55% 0px', threshold: 0 });

            sectionIds.forEach((id) => {
                const sec = document.getElementById(id);
                if (sec) navObs.observe(sec);
            });
        } else {
            revealEls.forEach((el) => el.classList.add('is-visible'));
        }
    }

    // --- 7. Date Picker Defaults ---
    function setupDateInput() {
        const dateInput = document.getElementById('input-date');
        if (!dateInput) return;

        const now = new Date();
        const pad = (n) => String(n).padStart(2, '0');
        const formatLocalDate = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

        dateInput.min = formatLocalDate(now);

        const tomorrow = new Date(now);
        tomorrow.setDate(tomorrow.getDate() + 1);
        dateInput.value = formatLocalDate(tomorrow);
    }

    // --- 8. Event Listeners & Public Exports ---
    window.setLanguage = setLanguage;
    window.selectTrip = selectTrip;
    window.updateGuests = updateGuests;
    window.handleWhatsAppBooking = handleWhatsAppBooking;
    window.handleEmailBooking = handleEmailBooking;
    window.copyBookingSummary = copyBookingSummary;

    window.addEventListener('scroll', () => {
        if (!ticking) {
            window.requestAnimationFrame(() => {
                updateHeaderOnScroll();
                updateRiverProgress();
                ticking = false;
            });
            ticking = true;
        }
    }, { passive: true });

    window.addEventListener('resize', () => {
        buildRiverPaths();
        updateHeaderOnScroll();
    });

    if (window.ResizeObserver && riverJourney) {
        new ResizeObserver(() => buildRiverPaths()).observe(riverJourney);
    }

    function init() {
        setupDateInput();
        setupMobileMenu();
        setupFaqAccordion();
        setupObservers();
        updatePriceDisplay();
        buildRiverPaths();
        updateHeaderOnScroll();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    window.addEventListener('load', () => {
        buildRiverPaths();
        updateHeaderOnScroll();
    });
})();
