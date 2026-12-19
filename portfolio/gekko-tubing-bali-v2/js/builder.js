/* Gekko Tubing Bali v2 — Package Builder
   Config comes from data/packages.json (embedded by scripts/build_pages.py as #builder-data). */
(function () {
  'use strict';

  var dataEl = document.getElementById('builder-data');
  var form = document.getElementById('builder-form');
  if (!dataEl || !form) return;

  var DATA = JSON.parse(dataEl.textContent);
  var LANG = DATA.lang;
  var PKG = DATA.pkg;
  var UI = DATA.ui;
  var BASE = PKG.base;
  var MAX = PKG.max_guests || 30;
  var ADDONS = {};
  PKG.addons.forEach(function (a) { ADDONS[a.id] = a; });

  var ICON_FOR = { tubing: 'waves' };
  PKG.addons.forEach(function (a) { ICON_FOR[a.id] = a.icon; });

  /* ---------- State ---------- */
  var state = freshState();
  function freshState() {
    return {
      guests: PKG.default_guests || 2,
      pay: 'online',
      addons: {}, // id -> { qty: n, follow: bool }
      date: '',
      session: PKG.sessions[0].id
    };
  }

  /* ---------- Helpers ---------- */
  var nf = new Intl.NumberFormat(LANG === 'id' ? 'id-ID' : 'en-US');
  function money(n) { return (LANG === 'id' ? 'Rp ' : 'IDR ') + nf.format(n); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function tpl(str, vars) { return str.replace(/\{(\w+)\}/g, function (_, k) { return vars[k]; }); }
  function iconSvg(name) { return '<svg class="ic" aria-hidden="true"><use href="#i-' + name + '"/></svg>'; }
  function escHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function sessionById(id) { return PKG.sessions.filter(function (s) { return s.id === id; })[0] || PKG.sessions[0]; }
  function hoursLabel(min) {
    var h = Math.round((min / 60) * 2) / 2;
    var txt = (h % 1 === 0 ? String(h) : (LANG === 'id' ? String(h).replace('.', ',') : String(h)));
    return txt + (LANG === 'id' ? ' jam' : (h === 1 ? ' hr' : ' hrs'));
  }
  function minLabel(min) {
    if (min >= 60) return hoursLabel(min);
    return min + (LANG === 'id' ? ' mnt' : ' min');
  }
  function todayISO() {
    var d = new Date();
    d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
    return d.toISOString().slice(0, 10);
  }
  function prettyDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    var d = new Date(+p[0], +p[1] - 1, +p[2]);
    try {
      return d.toLocaleDateString(LANG === 'id' ? 'id-ID' : 'en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
    } catch (e) { return iso; }
  }

  /* ---------- Pricing ---------- */
  function basePrice() { return state.pay === 'cash' ? BASE.price_cash : BASE.price_online; }

  function addonLine(id) {
    var a = ADDONS[id];
    var sel = state.addons[id];
    var g = state.guests;
    var est = a.confirmed ? '' : '*';
    if (a.pricing === 'per_person') {
      var q = Math.min(sel.qty, g);
      return { qty: q, amount: q * a.price, detail: q + ' × ' + money(a.price) + est };
    }
    if (a.pricing === 'group') {
      var extra = Math.max(0, g - (a.group_size || 4));
      var amt = a.price + extra * (a.extra_price || 0);
      var det = money(a.price) + est + ' (1–' + a.group_size + ')';
      if (extra) det += ' + ' + extra + ' × ' + money(a.extra_price);
      return { qty: g, amount: amt, detail: det };
    }
    if (a.pricing === 'per_vehicle') {
      var cars = Math.ceil(g / (a.capacity || 6));
      var carWord = LANG === 'id' ? 'mobil' : (cars > 1 ? 'cars' : 'car');
      return { qty: cars, amount: cars * a.price, detail: cars + ' ' + carWord + ' × ' + money(a.price) + est };
    }
    return { qty: 1, amount: a.price, detail: money(a.price) + est };
  }

  function compute() {
    var lines = [];
    var g = state.guests;
    var bp = basePrice();
    lines.push({
      id: 'tubing',
      name: BASE.name[LANG],
      detail: g + ' × ' + money(bp) + ' · ' + (state.pay === 'cash' ? UI.b_pay_cash : UI.b_pay_online),
      amount: g * bp
    });
    PKG.addons.forEach(function (a) {
      if (!state.addons[a.id]) return;
      var l = addonLine(a.id);
      lines.push({ id: a.id, name: a.name[LANG], detail: l.detail, amount: l.amount, qty: l.qty });
    });
    var total = lines.reduce(function (s, l) { return s + l.amount; }, 0);
    return { lines: lines, total: total, saving: g * (BASE.price_cash - BASE.price_online) };
  }

  function dayPlan() {
    var items = [{ id: 'tubing', order: 2.5, name: BASE.name[LANG].split(' —')[0], min: BASE.duration_min }];
    PKG.addons.forEach(function (a) {
      if (!state.addons[a.id]) return;
      if (a.id === 'photo') return; // happens during tubing
      items.push({ id: a.id, order: a.order || 9, name: a.name[LANG], min: a.duration_min || 0 });
    });
    items.sort(function (x, y) { return x.order - y.order; });
    var total = items.reduce(function (s, i) { return s + i.min; }, 0);
    return { items: items, total: total };
  }

  /* ---------- DOM refs ---------- */
  var el = {
    guestsOut: $('#guests-out'),
    guestsMinus: $('#guests-minus'),
    guestsPlus: $('#guests-plus'),
    date: $('#in-date'),
    name: $('#in-name'),
    email: $('#in-email'),
    notes: $('#in-notes'),
    meta: $('#sum-meta'),
    lines: $('#sum-lines'),
    total: $('#sum-total'),
    save: $('#sum-save'),
    dayList: $('#day-list'),
    dayTotal: $('#day-total'),
    mbTotal: $('#mb-total'),
    mobilebar: $('#b-mobilebar'),
    summary: $('#summary')
  };
  el.date.min = todayISO();

  /* ---------- Render ---------- */
  var lastTotal = null;
  function render() {
    var c = compute();
    var g = state.guests;

    // guests
    el.guestsOut.textContent = g;
    el.guestsMinus.disabled = g <= 1;
    el.guestsPlus.disabled = g >= MAX;

    // pay radios
    $all('input[name="pay"]', form).forEach(function (r) { r.checked = r.value === state.pay; });
    $all('input[name="session"]', form).forEach(function (r) { r.checked = r.value === state.session; });
    if (el.date.value !== state.date) el.date.value = state.date;

    // add-on cards
    $all('.addon', form).forEach(function (card) {
      var id = card.getAttribute('data-addon');
      var a = ADDONS[id];
      var sel = state.addons[id];
      var on = !!sel;
      card.classList.toggle('is-on', on);
      card.querySelector('.addon-toggle').setAttribute('aria-pressed', on ? 'true' : 'false');
      var qtyBox = card.querySelector('.addon-qty');
      var calc = card.querySelector('[data-calc]');
      if (qtyBox) {
        qtyBox.hidden = !on;
        if (on) {
          if (sel.follow || sel.qty > g) sel.qty = sel.follow ? g : Math.min(sel.qty, g);
          card.querySelector('[data-qty]').textContent = sel.qty;
          card.querySelector('[data-step="-1"]').disabled = sel.qty <= 1;
          card.querySelector('[data-step="1"]').disabled = sel.qty >= g;
        }
      }
      if (calc) {
        calc.hidden = !on;
        if (on) calc.textContent = '= ' + money(addonLine(id).amount);
      }
    });

    // presets
    var chosen = Object.keys(state.addons).sort().join(',');
    $all('.preset', form).forEach(function (b) {
      var p = PKG.presets.filter(function (x) { return x.id === b.getAttribute('data-preset'); })[0];
      b.setAttribute('aria-pressed', p && p.addons.slice().sort().join(',') === chosen ? 'true' : 'false');
    });

    // summary meta
    var s = sessionById(state.session);
    var metaParts = [];
    if (state.date) metaParts.push(prettyDate(state.date));
    metaParts.push('TRIP ' + s.id + ' · ' + s.time[LANG]);
    metaParts.push(g + ' ' + (LANG === 'id' ? 'orang' : (g > 1 ? 'guests' : 'guest')));
    el.meta.textContent = state.date ? metaParts.join(' · ') : UI.b_sum_empty + ' · ' + metaParts.slice(0).join(' · ');

    // lines
    el.lines.innerHTML = c.lines.map(function (l) {
      return '<li><span>' + escHtml(l.name) + '</span><small>' + escHtml(l.detail) + '</small><b>' + money(l.amount) + '</b></li>';
    }).join('');

    // total
    el.total.textContent = money(c.total);
    el.mbTotal.textContent = money(c.total);
    if (lastTotal !== null && lastTotal !== c.total) {
      el.total.classList.remove('bump');
      void el.total.offsetWidth;
      el.total.classList.add('bump');
    }
    lastTotal = c.total;

    // saving note
    if (state.pay === 'online') {
      el.save.textContent = tpl(UI.b_save, { amount: money(c.saving) });
      el.save.classList.remove('is-warn');
    } else {
      el.save.textContent = tpl(UI.b_cash_note, { amount: money(c.saving) });
      el.save.classList.add('is-warn');
    }

    // day plan
    var d = dayPlan();
    el.dayList.innerHTML = d.items.map(function (i) {
      return '<li>' + iconSvg(ICON_FOR[i.id] || 'check') + '<span>' + escHtml(i.name) + '</span>' + (i.min ? '<em>' + minLabel(i.min) + '</em>' : '') + '</li>';
    }).join('');
    el.dayTotal.textContent = tpl(UI.b_day_total, { h: hoursLabel(d.total) });
  }

  /* ---------- Events ---------- */
  el.guestsMinus.addEventListener('click', function () { setGuests(state.guests - 1); });
  el.guestsPlus.addEventListener('click', function () { setGuests(state.guests + 1); });
  function setGuests(n) {
    state.guests = Math.max(1, Math.min(MAX, n));
    render();
  }

  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'pay') state.pay = t.value;
    if (t.name === 'session') state.session = t.value;
    if (t === el.date) { state.date = t.value; t.classList.remove('is-invalid'); }
    render();
  });
  el.name.addEventListener('input', function () { el.name.classList.remove('is-invalid'); });

  form.addEventListener('click', function (e) {
    var preset = e.target.closest('.preset');
    if (preset) {
      var p = PKG.presets.filter(function (x) { return x.id === preset.getAttribute('data-preset'); })[0];
      state.addons = {};
      p.addons.forEach(function (id) { if (ADDONS[id]) state.addons[id] = { qty: state.guests, follow: true }; });
      render();
      return;
    }
    var toggle = e.target.closest('.addon-toggle');
    if (toggle) {
      var id = toggle.closest('.addon').getAttribute('data-addon');
      if (state.addons[id]) delete state.addons[id];
      else state.addons[id] = { qty: state.guests, follow: true };
      render();
      return;
    }
    var stepBtn = e.target.closest('.addon [data-step]');
    if (stepBtn) {
      var aid = stepBtn.closest('.addon').getAttribute('data-addon');
      var sel = state.addons[aid];
      if (!sel) return;
      sel.qty = Math.max(1, Math.min(state.guests, sel.qty + Number(stepBtn.getAttribute('data-step'))));
      sel.follow = sel.qty === state.guests;
      render();
    }
  });

  $('#b-reset').addEventListener('click', function () {
    state = freshState();
    el.name.value = '';
    el.email.value = '';
    el.notes.value = '';
    history.replaceState(null, '', location.pathname + '#builder');
    render();
  });

  /* ---------- Messages ---------- */
  function buildMessage() {
    var c = compute();
    var s = sessionById(state.session);
    var name = el.name.value.trim();
    var email = el.email.value.trim();
    var notes = el.notes.value.trim();
    var id = LANG === 'id';
    var L = [];
    L.push(id ? 'Halo Gekko Tubing Bali!' : 'Hello Gekko Tubing Bali!');
    L.push(id ? 'Saya ingin memesan paket berikut:' : 'I would like to book this package:');
    L.push('');
    L.push('• ' + (id ? 'Nama' : 'Name') + ': ' + (name || '-'));
    if (email) L.push('• Email: ' + email);
    L.push('• ' + (id ? 'Tanggal' : 'Date') + ': ' + (state.date ? prettyDate(state.date) + ' (' + state.date + ')' : '-'));
    L.push('• ' + (id ? 'Jadwal' : 'Session') + ': TRIP ' + s.id + ' (' + s.time[LANG] + ')');
    L.push('• ' + (id ? 'Jumlah Peserta' : 'Guests') + ': ' + state.guests + (id ? ' Orang' : ''));
    L.push('• ' + (id ? 'Pembayaran' : 'Payment') + ': ' + (state.pay === 'cash' ? UI.b_pay_cash : UI.b_pay_online));
    L.push('');
    L.push(id ? 'Rincian paket:' : 'Package details:');
    c.lines.forEach(function (l, i) {
      L.push((i + 1) + '. ' + l.name + ' — ' + l.detail + ' = ' + money(l.amount));
    });
    L.push('');
    L.push((id ? 'Estimasi Total' : 'Estimated Total') + ': ' + money(c.total));
    if (c.lines.some(function (l) { return ADDONS[l.id] && !ADDONS[l.id].confirmed; })) {
      L.push(id ? '(* harga estimasi, mohon dikonfirmasi)' : '(* estimated price, please confirm)');
    }
    if (notes) { L.push(''); L.push((id ? 'Catatan' : 'Notes') + ': ' + notes); }
    L.push('');
    L.push((id ? 'Link paket' : 'Package link') + ': ' + shareUrl());
    return L.join('\n');
  }

  function validate() {
    if (!el.name.value.trim()) {
      el.name.classList.add('is-invalid');
      el.name.focus();
      window.gekkoToast && window.gekkoToast(UI.b_name_needed);
      return false;
    }
    if (!state.date) {
      el.date.classList.add('is-invalid');
      el.date.focus();
      window.gekkoToast && window.gekkoToast(UI.b_date_needed);
      return false;
    }
    return true;
  }

  $('#b-wa').addEventListener('click', function () {
    if (!validate()) return;
    window.open('https://wa.me/' + PKG.whatsapp + '?text=' + encodeURIComponent(buildMessage()), '_blank', 'noopener');
  });
  $('#b-mail').addEventListener('click', function () {
    if (!validate()) return;
    var subject = (LANG === 'id' ? 'Pemesanan Paket — Gekko Tubing Bali — ' : 'Package Booking — Gekko Tubing Bali — ') + (state.date || '');
    location.href = 'mailto:' + PKG.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(buildMessage());
  });
  $('#b-copy').addEventListener('click', function () { copy(buildMessage(), UI.toast_copied); });
  $('#b-share').addEventListener('click', function () { copy(shareUrl(), UI.toast_link); });

  function copy(text, okMsg) {
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
      window.gekkoToast && window.gekkoToast(okMsg);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { window.gekkoToast && window.gekkoToast(okMsg); }, fallback);
    } else {
      fallback();
    }
  }

  /* ---------- Share link (state <-> URL) ---------- */
  function shareUrl() {
    var q = new URLSearchParams();
    q.set('g', state.guests);
    q.set('pay', state.pay);
    q.set('s', state.session);
    if (state.date) q.set('d', state.date);
    var a = Object.keys(state.addons).map(function (id) {
      var sel = state.addons[id];
      return ADDONS[id].pricing === 'per_person' && !sel.follow ? id + '-' + sel.qty : id;
    });
    if (a.length) q.set('a', a.join(','));
    var base = location.protocol === 'file:' ? location.href.split(/[?#]/)[0] : location.origin + location.pathname;
    return base + '?' + q.toString() + '#builder';
  }

  function loadFromUrl() {
    var q = new URLSearchParams(location.search);
    if (!q.has('g') && !q.has('a')) return false;
    var g = parseInt(q.get('g'), 10);
    if (g >= 1 && g <= MAX) state.guests = g;
    if (q.get('pay') === 'cash' || q.get('pay') === 'online') state.pay = q.get('pay');
    if (q.get('s') && PKG.sessions.some(function (s) { return s.id === q.get('s'); })) state.session = q.get('s');
    var d = q.get('d');
    if (d && /^\d{4}-\d{2}-\d{2}$/.test(d) && d >= todayISO()) state.date = d;
    (q.get('a') || '').split(',').forEach(function (tok) {
      if (!tok) return;
      var parts = tok.split('-');
      var id = parts[0];
      if (!ADDONS[id]) return;
      var n = parseInt(parts[1], 10);
      state.addons[id] = n ? { qty: Math.min(n, state.guests), follow: false } : { qty: state.guests, follow: true };
    });
    return true;
  }

  /* ---------- Mobile sticky total bar ---------- */
  if ('IntersectionObserver' in window && el.mobilebar) {
    var builderVisible = false;
    var summaryVisible = false;
    var sync = function () { el.mobilebar.classList.toggle('is-on', builderVisible && !summaryVisible); };
    new IntersectionObserver(function (en) { builderVisible = en[0].isIntersecting; sync(); }, { threshold: 0 }).observe(form);
    new IntersectionObserver(function (en) { summaryVisible = en[0].isIntersecting; sync(); }, { threshold: 0.15 }).observe(el.summary);
  }

  // Presets in the URL like ?preset=adrenaline (handy for blog / Instagram links)
  (function () {
    var p = new URLSearchParams(location.search).get('preset');
    var found = PKG.presets.filter(function (x) { return x.id === p; })[0];
    if (found) found.addons.forEach(function (id) { if (ADDONS[id]) state.addons[id] = { qty: state.guests, follow: true }; });
  })();
  loadFromUrl();
  render();
})();
