/* ==========================================================================
   FESTIVO Booking Page Controller (booking.html)
   Interactive Pass Checkout, QR Ticket Issuance & Live Pass Wallet Sync
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.FESTIVO_DATA;
  if (!data) return;

  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('booking');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initBookingPage(data.events || []);

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          e.target.classList.add('is-visible');
          io.unobserve(e.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(el => io.observe(el));
  } else {
    revealEls.forEach(el => el.classList.add('is-visible'));
  }
});

function initBookingPage(events) {
  const BOOKINGS_KEY = 'festivo_bookings_v1';
  const selectEl = document.getElementById('bkEventSelect');
  const qtyInput = document.getElementById('bkQtyInput');
  const summaryMount = document.getElementById('bkSummaryMount');
  const walletMount = document.getElementById('bkWalletGridMount');
  const formEl = document.getElementById('pageBookingForm');
  const confirmedBox = document.getElementById('bkConfirmedTicket');
  if (!selectEl || !events.length) return;

  selectEl.innerHTML = events.map(ev => `
    <option value="${ev.id}">${ev.title} — ${ev.fullDate} (${ev.city}) · ${ev.isFree ? 'Free' : `₹${ev.price}`}</option>
  `).join('');

  const params = new URLSearchParams(window.location.search);
  const reqEvId = params.get('event');
  if (reqEvId && events.some(e => e.id === reqEvId)) {
    selectEl.value = reqEvId;
  }

  let selectedTierVal = 1;
  let selectedTierName = 'General Admission';
  let selectedSeats = ['B4', 'B5'];
  const takenSeats = new Set(['A3', 'A4', 'A7', 'B1', 'B2', 'C6']);
  const seatRows = ['A', 'B', 'C'];

  const seatMapMount = document.getElementById('bkSeatMapMount');
  const seatStatusBadge = document.getElementById('bkSeatStatusBadge');
  const seatBoxWrap = document.getElementById('bkSeatSelectorWrap');
  const quickPickMount = document.getElementById('bkQuickPickMount');

  function renderSeatMap() {
    if (!seatMapMount) return;
    seatMapMount.innerHTML = seatRows.map(row => `
      <div class="bk-seat-row">
        <span class="bk-seat-row__lbl">${row}</span>
        ${[1, 2, 3, 4, 5, 6, 7, 8].map(num => {
          const seatId = `${row}${num}`;
          const isTaken = takenSeats.has(seatId);
          const isSel = selectedSeats.includes(seatId);
          return `<button type="button" class="bk-seat ${isSel ? 'is-selected' : ''}" data-seat-id="${seatId}" ${isTaken ? 'disabled title="Already Reserved"' : `title="Select Seat ${seatId}"`} aria-pressed="${isSel}">${seatId}</button>`;
        }).join('')}
      </div>
    `).join('');

    if (seatStatusBadge) {
      seatStatusBadge.textContent = selectedSeats.length
        ? `${selectedSeats.join(', ')} (${selectedSeats.length} ${selectedSeats.length === 1 ? 'seat' : 'seats'})`
        : 'Pick 1–10 stage seats';
    }

    seatMapMount.querySelectorAll('[data-seat-id]').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.seatId;
        if (selectedSeats.includes(id)) {
          if (selectedSeats.length > 1) {
            selectedSeats = selectedSeats.filter(s => s !== id);
          }
        } else if (selectedSeats.length < 10) {
          selectedSeats = [...selectedSeats, id].sort();
        }
        qtyInput.value = String(selectedSeats.length);
        renderSeatMap();
        updateSummary();
      });
    });
  }

  function renderQuickPickEvents() {
    if (!quickPickMount) return;
    quickPickMount.innerHTML = events.slice(0, 4).map(ev => `
      <article class="bk-quick-card reveal is-visible">
        <img src="${ev.image}" alt="${ev.title}">
        <div class="bk-quick-card__body">
          <span class="small fw-bold text-uppercase festivo-accent-text">${ev.exploreCategory}</span>
          <h3>${ev.title}</h3>
          <p class="small mb-3" style="color: var(--ink-secondary);">${ev.fullDate} &middot; ${ev.city}</p>
          <button type="button" class="btn-festivo btn-festivo--primary btn-sm mt-auto w-100" data-quick-select-event="${ev.id}">
            Book (${ev.isFree ? 'Free' : `&#8377;${ev.price}`})
          </button>
        </div>
      </article>
    `).join('');

    quickPickMount.querySelectorAll('[data-quick-select-event]').forEach(btn => {
      btn.addEventListener('click', () => {
        selectEl.value = btn.dataset.quickSelectEvent;
        updateSummary();
        document.getElementById('booking-checkout')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  }

  function getBookings() {
    try {
      const raw = localStorage.getItem(BOOKINGS_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return [
      {
        code: 'FST-2601',
        eventTitle: 'Music Fiesta 2026',
        date: 'Jan 24 – 26, 2026',
        venue: 'Chennai Convention Centre',
        tier: 'General Admission',
        qty: 2,
        total: 998
      }
    ];
  }

  function saveBookings(list) {
    try { localStorage.setItem(BOOKINGS_KEY, JSON.stringify(list)); } catch (_) {}
    document.querySelectorAll('.festivo-badge-count').forEach(el => { el.textContent = String(list.length); });
  }

  function updateSummary() {
    const ev = events.find(e => e.id === selectEl.value) || events[0];
    const qty = Math.max(1, Math.min(10, parseInt(qtyInput.value || '1', 10)));
    const total = ev.isFree ? 0 : Math.round(ev.price * selectedTierVal * qty);

    if (summaryMount) {
      summaryMount.innerHTML = `
        <img src="${ev.image}" alt="${ev.title}" class="bk-summary-img">
        <div class="small fw-bold text-uppercase festivo-accent-text">${ev.exploreCategory}</div>
        <h3 class="fs-3 mb-1">${ev.title}</h3>
        <div class="small mb-3" style="color: var(--ink-secondary);">${ev.fullDate}<br>${ev.venue}, ${ev.city}</div>
        <div class="bk-summary-row"><span>Tier</span><strong>${selectedTierName}</strong></div>
        <div class="bk-summary-row"><span>Seats Selected</span><strong>${selectedSeats.join(', ') || 'Auto-assigned'}</strong></div>
        <div class="bk-summary-row"><span>Quantity</span><strong>${qty} ${qty === 1 ? 'Pass' : 'Passes'}</strong></div>
        <div class="bk-summary-row"><span>Unit Base Price</span><strong>${ev.isFree ? 'Free' : `&#8377;${ev.price}`}</strong></div>
        <div class="bk-summary-total">
          <span>Order Total</span>
          <span class="fs-3 festivo-accent-text" style="font-family:var(--font-display);">${total === 0 ? 'Free' : `&#8377;${total}`}</span>
        </div>
      `;
    }
  }

  function renderWallet() {
    if (!walletMount) return;
    const list = getBookings();
    if (!list.length) {
      walletMount.innerHTML = `<div class="p-4 rounded-4 text-center" style="grid-column:1/-1; background:var(--bg-surface);">No active passes yet. Book your first event above!</div>`;
      return;
    }

    walletMount.innerHTML = list.map((b, idx) => `
      <div class="bk-wallet-card">
        <div>
          <div class="small fw-bold festivo-accent-text">${b.code} &middot; ${b.date}</div>
          <h3 class="fs-4 mb-1">${b.eventTitle}</h3>
          <div class="small" style="color: var(--ink-secondary);">${b.venue} &middot; ${b.tier} &times; ${b.qty}${b.seats ? ` &middot; Seats ${b.seats}` : ''}</div>
        </div>
        <div class="text-end">
          <div class="fs-4 fw-bold" style="font-family:var(--font-display);">${b.total === 0 ? 'Free' : `&#8377;${b.total}`}</div>
          <button type="button" class="btn btn-sm btn-outline-danger mt-1 bk-cancel-btn" data-bk-idx="${idx}">Cancel</button>
        </div>
      </div>
    `).join('');

    walletMount.querySelectorAll('.bk-cancel-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = getBookings();
        next.splice(parseInt(btn.dataset.bkIdx, 10), 1);
        saveBookings(next);
        renderWallet();
      });
    });
  }

  function selectTier(val, name) {
    selectedTierVal = parseFloat(val) || 1;
    selectedTierName = name;
    document.querySelectorAll('.bk-tier-card').forEach(b => {
      b.classList.toggle('is-active', b.dataset.tierName === name);
    });
    if (seatBoxWrap) {
      seatBoxWrap.classList.add('is-highlighted');
      const hint = document.getElementById('bkSeatTierHint');
      if (hint) hint.textContent = `Active Tier: ${name} — tap seats below`;
    }
    updateSummary();
  }

  document.querySelectorAll('.bk-tier-card').forEach(btn => {
    btn.addEventListener('click', () => {
      selectTier(btn.dataset.tierVal, btn.dataset.tierName);
    });
  });

  document.querySelectorAll('[data-jump-tier]').forEach(btn => {
    btn.addEventListener('click', () => {
      selectTier(btn.dataset.tierVal, btn.dataset.jumpTier);
      document.getElementById('booking-checkout')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  selectEl.addEventListener('change', updateSummary);
  qtyInput.addEventListener('input', updateSummary);
  document.getElementById('bkQtyMinus')?.addEventListener('click', () => {
    qtyInput.value = String(Math.max(1, parseInt(qtyInput.value || '1', 10) - 1));
    updateSummary();
  });
  document.getElementById('bkQtyPlus')?.addEventListener('click', () => {
    qtyInput.value = String(Math.min(10, parseInt(qtyInput.value || '1', 10) + 1));
    updateSummary();
  });

  formEl?.addEventListener('submit', e => {
    e.preventDefault();
    const nameEl = document.getElementById('bkNameInput');
    const emailEl = document.getElementById('bkEmailInput');
    const errName = document.getElementById('errBkName');
    const errEmail = document.getElementById('errBkEmail');

    nameEl.classList.remove('is-invalid');
    emailEl.classList.remove('is-invalid');
    errName.textContent = '';
    errEmail.textContent = '';

    const name = nameEl.value.trim();
    const email = emailEl.value.trim();
    let ok = true;
    if (name.length < 2) {
      nameEl.classList.add('is-invalid');
      errName.textContent = 'Please enter pass holder name.';
      ok = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      emailEl.classList.add('is-invalid');
      errEmail.textContent = 'Please enter a valid email address.';
      ok = false;
    }
    if (!ok) return;

    const ev = events.find(x => x.id === selectEl.value) || events[0];
    const qty = Math.max(1, Math.min(10, parseInt(qtyInput.value || '1', 10)));
    const total = ev.isFree ? 0 : Math.round(ev.price * selectedTierVal * qty);
    const code = `FST-${Math.floor(1000 + Math.random() * 9000)}`;

    const next = getBookings();
    next.unshift({
      code,
      eventTitle: ev.title,
      date: ev.fullDate,
      venue: ev.venue,
      tier: selectedTierName,
      qty,
      seats: selectedSeats.join(', '),
      total
    });
    saveBookings(next);
    renderWallet();

    document.getElementById('tktCode').textContent = code;
    document.getElementById('tktEventTitle').textContent = ev.title;
    document.getElementById('tktMeta').textContent = `${ev.fullDate} · ${ev.venue}, ${ev.city}`;
    document.getElementById('tktHolder').textContent = name;
    document.getElementById('tktTierQty').textContent = `${selectedTierName} × ${qty} (${selectedSeats.join(', ')})`;
    document.getElementById('tktPrice').textContent = total === 0 ? 'Free' : `₹${total}`;

    formEl.classList.add('d-none');
    confirmedBox.classList.remove('d-none');
  });

  document.getElementById('bkResetBtn')?.addEventListener('click', () => {
    formEl.reset();
    selectedSeats = ['B4', 'B5'];
    qtyInput.value = '2';
    confirmedBox.classList.add('d-none');
    formEl.classList.remove('d-none');
    renderSeatMap();
    updateSummary();
  });

  renderSeatMap();
  renderQuickPickEvents();
  updateSummary();
  renderWallet();
}
