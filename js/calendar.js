/* ==========================================================================
   FESTIVO Interactive Event Calendar Controller (calendar.html)
   Supports Monthly, Weekly, Daily views, Search, Category Filters, Today Jump,
   Conditional Today Highlight, 7-Day Selector, Timeline & Countdown Spotlight
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.FESTIVO_DATA;
  if (!data) return;

  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('calendar');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initInteractiveCalendarPlanner(data);
  initCalendarReveal();
});

function initInteractiveCalendarPlanner(data) {
  const rawEvents = data.events || [];
  const categories = data.exploreCategories || [];

  /* Normalize calendar ISO date strings cleanly for exact Date math */
  const monthIdxMap = { DEC: 11, JAN: 0, FEB: 1, MAR: 2, APR: 3 };
  const events = rawEvents.map(ev => {
    const year = ev.month === 'DEC' ? 2026 : 2027;
    const mIdx = monthIdxMap[ev.month] !== undefined ? monthIdxMap[ev.month] : 0;
    const dNum = parseInt(ev.day, 10) || 1;
    const dateKey = `${year}-${String(mIdx + 1).padStart(2, '0')}-${String(dNum).padStart(2, '0')}`;
    return { ...ev, year, monthIdx: mIdx, dayNum: dNum, dateKey };
  }).sort((a, b) => a.dateKey.localeCompare(b.dateKey));

  const catColors = {
    'Music & Singing': '#861657',
    Dance: '#D56AA0',
    'Theatre & Drama': '#A64253',
    'Cinema & Short Films': '#3B5998',
    'Fashion Shows': '#C85A8E',
    'Art & Photography': '#2E7D32',
    'Cultural Events': '#D97706',
    'Technical Events': '#0284C7'
  };

  /* Real client "Today" with safe December 18, 2026 fallback check */
  const now = new Date();
  const todayKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;

  const totalBadgeEl = document.getElementById('calHeroEventTotal');
  if (totalBadgeEl) totalBadgeEl.textContent = String(events.length);

  /* URL param support (?month=JAN, etc.) */
  const params = new URLSearchParams(window.location.search);
  const paramMonth = params.get('month');
  let initialDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (paramMonth && monthIdxMap[paramMonth] !== undefined) {
    const targetYr = paramMonth === 'DEC' ? 2026 : 2027;
    initialDate = new Date(targetYr, monthIdxMap[paramMonth], 1);
  } else if (now.getFullYear() < 2026 || now.getFullYear() > 2027) {
    initialDate = new Date(2026, 11, 18);
  }

  const state = {
    view: 'month', // 'month' | 'week' | 'day'
    cursorYear: initialDate.getFullYear(),
    cursorMonth: initialDate.getMonth(),
    selectedDateKey: `${initialDate.getFullYear()}-${String(initialDate.getMonth() + 1).padStart(2, '0')}-${String(initialDate.getDate()).padStart(2, '0')}`,
    search: '',
    category: 'All'
  };

  if (paramMonth) {
    const firstMatch = events.find(e => e.month === paramMonth);
    if (firstMatch) state.selectedDateKey = firstMatch.dateKey;
  }

  const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const dayNamesShort = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  function getFilteredEvents() {
    const q = state.search.trim().toLowerCase();
    return events.filter(ev => {
      const mCat = state.category === 'All' || ev.exploreCategory === state.category;
      const mQuery = !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.exploreCategory.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q);
      return mCat && mQuery;
    });
  }

  function renderCategoryBars() {
    const topBar = document.getElementById('calTopCatBarMount');
    const browseGrid = document.getElementById('calBrowseCatsMount');
    const listCats = [{ id: 'All', title: 'All Categories', displayTitle: 'All Categories', image: 'assets/images/arena-stage.jpg' }, ...categories];

    if (topBar) {
      topBar.innerHTML = listCats.map(c => {
        const dotColor = catColors[c.id] || '#861657';
        return `
          <button type="button" class="cat-marker-pill ${state.category === c.id ? 'is-active' : ''}" data-cal-cat="${c.id}">
            <span class="cat-marker-pill__dot" style="background: ${dotColor};"></span>
            <span>${c.displayTitle || c.title}</span>
          </button>
        `;
      }).join('');

      topBar.querySelectorAll('[data-cal-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.category = btn.dataset.calCat;
          refreshAll();
        });
      });
    }

    if (browseGrid) {
      browseGrid.innerHTML = categories.map(c => {
        const count = events.filter(e => e.exploreCategory === c.id).length;
        const dotColor = catColors[c.id] || '#861657';
        return `
          <button type="button" class="cal-cat-tile ${state.category === c.id ? 'is-active' : ''}" data-browse-cat="${c.id}">
            <img src="${c.image}" alt="${c.displayTitle || c.title}" loading="lazy">
            <div>
              <span class="d-inline-block rounded-circle me-1" style="width:8px; height:8px; background:${dotColor};"></span>
              <span class="cal-cat-tile__count">${count} ${count === 1 ? 'Date' : 'Dates'}</span>
              <h3 class="cal-cat-tile__name">${c.displayTitle || c.title}</h3>
            </div>
          </button>
        `;
      }).join('');

      browseGrid.querySelectorAll('[data-browse-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          state.category = btn.dataset.browseCat;
          const first = events.find(e => e.exploreCategory === state.category);
          if (first) {
            state.cursorYear = first.year;
            state.cursorMonth = first.monthIdx;
            state.selectedDateKey = first.dateKey;
          }
          refreshAll();
          document.getElementById('explore-calendar').scrollIntoView({ behavior: 'smooth' });
        });
      });
    }
  }

  function renderMainCalendar() {
    const mainMount = document.getElementById('calMainGridMount');
    const sideMount = document.getElementById('calSidePanelMount');
    const periodTitle = document.getElementById('calPeriodTitle');
    if (!mainMount || !sideMount) return;

    const filtered = getFilteredEvents();
    const byDate = new Map();
    for (const ev of filtered) {
      if (!byDate.has(ev.dateKey)) byDate.set(ev.dateKey, []);
      byDate.get(ev.dateKey).push(ev);
    }

    document.querySelectorAll('[data-cal-view]').forEach(b => b.classList.toggle('is-active', b.dataset.calView === state.view));

    if (state.view === 'month') {
      if (periodTitle) periodTitle.textContent = `${monthNames[state.cursorMonth]} ${state.cursorYear}`;

      const firstDow = new Date(state.cursorYear, state.cursorMonth, 1).getDay();
      const daysInMonth = new Date(state.cursorYear, state.cursorMonth + 1, 0).getDate();

      let cells = '';
      for (let i = 0; i < firstDow; i++) {
        cells += `<div class="cal-day-cell is-pad" aria-hidden="true"></div>`;
      }
      for (let d = 1; d <= daysInMonth; d++) {
        const key = `${state.cursorYear}-${String(state.cursorMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
        const dayEvs = byDate.get(key) || [];
        const isToday = key === todayKey;
        const isSel = key === state.selectedDateKey;
        cells += `
          <button type="button"
                  class="cal-day-cell ${dayEvs.length ? 'has-events' : ''} ${isToday ? 'is-today' : ''} ${isSel ? 'is-selected' : ''}"
                  data-select-date="${key}">
            <div class="cal-day-cell__top">
              <span>${d}</span>
              ${isToday ? '<span class="cal-today-tag">Today</span>' : ''}
            </div>
            <div class="cal-day-chips">
              ${dayEvs.slice(0, 2).map(ev => `
                <span class="cal-mini-chip">
                  <span style="width:6px;height:6px;border-radius:50%;flex-shrink:0;background:${catColors[ev.exploreCategory] || '#861657'};"></span>
                  ${ev.title}
                </span>
              `).join('')}
              ${dayEvs.length > 2 ? `<span class="small fw-bold" style="font-size:0.64rem;">+${dayEvs.length - 2} more</span>` : ''}
            </div>
          </button>
        `;
      }

      mainMount.innerHTML = `
        <div class="cal-month-weekdays">
          ${dayNamesShort.map(d => `<span>${d}</span>`).join('')}
        </div>
        <div class="cal-month-grid">${cells}</div>
      `;
    } else if (state.view === 'week') {
      const [sy, sm, sd] = state.selectedDateKey.split('-').map(Number);
      const base = new Date(sy, sm - 1, sd);
      const sunday = new Date(base.getFullYear(), base.getMonth(), base.getDate() - base.getDay());
      const endDay = new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() + 6);
      if (periodTitle) {
        periodTitle.textContent = `${monthNames[sunday.getMonth()].slice(0, 3)} ${sunday.getDate()} – ${monthNames[endDay.getMonth()].slice(0, 3)} ${endDay.getDate()}`;
      }

      let cols = '';
      for (let i = 0; i < 7; i++) {
        const cur = new Date(sunday.getFullYear(), sunday.getMonth(), sunday.getDate() + i);
        const key = `${cur.getFullYear()}-${String(cur.getMonth() + 1).padStart(2, '0')}-${String(cur.getDate()).padStart(2, '0')}`;
        const dayEvs = byDate.get(key) || [];
        const isSel = key === state.selectedDateKey;
        cols += `
          <button type="button" class="cal-week-col ${isSel ? 'is-selected' : ''}" data-select-date="${key}">
            <div class="cal-week-col__head">
              <div class="cal-week-col__dow">${dayNamesShort[cur.getDay()]}</div>
              <div class="cal-week-col__num">${cur.getDate()}</div>
            </div>
            <div class="cal-day-chips">
              ${dayEvs.length ? dayEvs.map(ev => `
                <div class="p-2 rounded-2 small" style="background: rgba(134, 22, 87, 0.12); color: inherit;">
                  <strong class="d-block">${ev.time}</strong>
                  <span>${ev.title}</span>
                </div>
              `).join('') : '<span class="small opacity-50">No events</span>'}
            </div>
          </button>
        `;
      }
      mainMount.innerHTML = `<div class="cal-week-cols">${cols}</div>`;
    } else {
      const [sy, sm, sd] = state.selectedDateKey.split('-').map(Number);
      const cur = new Date(sy, sm - 1, sd);
      if (periodTitle) periodTitle.textContent = `${dayNamesShort[cur.getDay()]}, ${monthNames[cur.getMonth()].slice(0, 3)} ${cur.getDate()}`;
      const dayEvs = byDate.get(state.selectedDateKey) || [];

      mainMount.innerHTML = dayEvs.length ? `
        <div class="cal-daily-list">
          ${dayEvs.map(ev => `
            <article class="cal-daily-slot">
              <div class="cal-daily-time">${ev.time}</div>
              <div>
                <div class="small fw-bold festivo-accent-text">${ev.exploreCategory} &middot; ${ev.status}</div>
                <h4 class="h5 mb-1">${ev.title}</h4>
                <div class="small mb-2" style="color: var(--ink-secondary);">${ev.venue}, ${ev.city}</div>
                <button type="button" class="btn-festivo btn-festivo--primary btn-sm" data-cal-detail="${ev.id}">View Details</button>
              </div>
            </article>
          `).join('')}
        </div>
      ` : `
        <div class="p-4 text-center">
          <i class="bi bi-calendar2-x fs-1 festivo-accent-text d-block mb-2"></i>
          <h4 class="h5 mb-1">No events scheduled on ${monthNames[cur.getMonth()]} ${cur.getDate()}</h4>
          <p class="small mb-3" style="color: var(--ink-secondary);">Switch back to Monthly view or jump directly to the next scheduled festival date.</p>
          <button type="button" class="btn-festivo btn-festivo--primary btn-sm" id="jumpNextAvailableBtn">Jump to Next Event</button>
        </div>
      `;
    }

    mainMount.querySelectorAll('[data-select-date]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedDateKey = btn.dataset.selectDate;
        renderMainCalendar();
      });
    });

    /* Right Side Selected-Date Details Panel */
    const [sy, sm, sd] = state.selectedDateKey.split('-').map(Number);
    const selObj = new Date(sy, sm - 1, sd);
    const selList = byDate.get(state.selectedDateKey) || [];

    sideMount.innerHTML = `
      <div class="cal-side-head">
        <div class="small fw-bold text-uppercase festivo-accent-text">${dayNamesShort[selObj.getDay()]} &middot; Selected Date</div>
        <h3 class="cal-side-date">${monthNames[selObj.getMonth()]} ${selObj.getDate()}, ${selObj.getFullYear()}</h3>
        <span class="small" style="color: var(--ink-muted);">${selList.length} ${selList.length === 1 ? 'Event' : 'Events'} Scheduled</span>
      </div>
      ${selList.length ? `
        <div class="cal-side-cards">
          ${selList.map(ev => `
            <article class="cal-side-card">
              <img src="${ev.image}" alt="${ev.title}" loading="lazy">
              <div class="cal-side-card__body">
                <div class="cal-side-card__cat">${ev.time} &middot; ${ev.exploreCategory}</div>
                <h4 class="cal-side-card__title">${ev.title}</h4>
                <div class="small mb-3" style="color: var(--ink-secondary);">
                  <i class="bi bi-geo-alt-fill festivo-accent-text me-1"></i>${ev.venue}, ${ev.city}
                </div>
                <div class="d-flex flex-wrap gap-2">
                  <button type="button" class="btn-festivo btn-festivo--primary btn-sm flex-fill" data-cal-detail="${ev.id}">View Details</button>
                  <button type="button" class="btn-festivo btn-festivo--outline btn-sm" data-open-booking="${ev.id}">${ev.isFree ? 'Free' : `&#8377;${ev.price}`}</button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      ` : `
        <div class="p-3 text-center rounded-3" style="background: var(--bg-soft);">
          <p class="small mb-3" style="color: var(--ink-secondary);">Nothing booked for this specific day under active filters.</p>
          <button type="button" class="btn-festivo btn-festivo--primary btn-sm w-100" id="sideJumpNextBtn">
            Next Scheduled Date <i class="bi bi-arrow-right"></i>
          </button>
        </div>
      `}
    `;

    ['jumpNextAvailableBtn', 'sideJumpNextBtn'].forEach(id => {
      const btn = document.getElementById(id);
      if (btn) {
        btn.addEventListener('click', () => {
          const nextEv = filtered.find(e => e.dateKey > state.selectedDateKey) || filtered[0];
          if (nextEv) {
            state.cursorYear = nextEv.year;
            state.cursorMonth = nextEv.monthIdx;
            state.selectedDateKey = nextEv.dateKey;
            refreshAll();
          }
        });
      }
    });
  }

  /* 03. Vertical Chronological Timeline */
  function renderTimeline() {
    const mount = document.getElementById('calTimelineMount');
    if (!mount) return;
    const list = getFilteredEvents();

    if (!list.length) {
      mount.innerHTML = `<div class="p-4 text-center rounded-4" style="background: var(--bg-surface);">No upcoming events match your search or category filter.</div>`;
      return;
    }

    mount.innerHTML = list.map(ev => `
      <article class="tl-item">
        <div class="tl-date">
          <span class="tl-date__mon">${ev.month} ${ev.year}</span>
          <span class="tl-date__day">${ev.day}</span>
        </div>
        <img src="${ev.image}" alt="${ev.title}" class="tl-thumb" loading="lazy">
        <div>
          <span class="small fw-bold festivo-accent-text">${ev.exploreCategory} &middot; ${ev.time}</span>
          <h3 class="tl-title">${ev.title}</h3>
          <div class="tl-meta"><i class="bi bi-geo-alt-fill me-1"></i>${ev.venue}, ${ev.city} &middot; <strong>${ev.isFree ? 'Free' : `&#8377;${ev.price}`}</strong></div>
        </div>
        <button type="button" class="btn-festivo btn-festivo--outline btn-sm" data-cal-detail="${ev.id}">
          View Details <i class="bi bi-arrow-right"></i>
        </button>
      </article>
    `).join('');
  }

  /* 04. Conditional "Events Happening Today" Section */
  function renderHappeningToday() {
    const sec = document.getElementById('cal-today');
    const mount = document.getElementById('calTodayMount');
    if (!sec || !mount) return;

    const todayEvs = events.filter(e => e.dateKey === todayKey);
    if (!todayEvs.length) {
      sec.classList.add('d-none');
      return;
    }

    sec.classList.remove('d-none');
    mount.innerHTML = `
      <div class="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <div class="section-kicker section-kicker--light">Live On Today's Date (${todayKey})</div>
          <h2 class="section-heading" style="color: #FCF0CC;">Events Happening Today</h2>
        </div>
        <button type="button" class="btn-festivo btn-festivo--ivory btn-sm" data-quick-mode="today">Focus in Calendar</button>
      </div>
      <div class="cal-today-grid">
        ${todayEvs.map(ev => `
          <article class="cal-today-card">
            <img src="${ev.image}" alt="${ev.title}">
            <div>
              <span class="badge rounded-pill mb-1" style="background: #BBDBB4; color: #2D1120;">${ev.status}</span>
              <h3 class="h4 mb-1" style="color: #FFFFFF;">${ev.title}</h3>
              <div class="small mb-2" style="color: rgba(252, 240, 204, 0.85);">
                <i class="bi bi-clock me-1"></i>${ev.time} &middot; <i class="bi bi-geo-alt-fill mx-1"></i>${ev.venue}, ${ev.city}
              </div>
              <button type="button" class="btn-festivo btn-festivo--ivory btn-sm" data-open-booking="${ev.id}">
                ${ev.isFree ? 'Register Free' : `Book · ₹${ev.price}`}
              </button>
            </div>
          </article>
        `).join('')}
      </div>
    `;
  }

  /* 05. Seven-Day Horizontal Week Strip ("This Week at Festivo") */
  function initWeekSection() {
    const stripMount = document.getElementById('calWeekStripMount');
    const eventsMount = document.getElementById('calWeekEventsMount');
    const rangeLbl = document.getElementById('calWeekRangeLabel');
    if (!stripMount || !eventsMount) return;

    const baseDate = new Date(now.getFullYear() === 2026 ? 2026 : 2026, now.getFullYear() === 2026 ? now.getMonth() : 11, now.getFullYear() === 2026 ? now.getDate() : 18);
    const weekStart = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() - baseDate.getDay());
    const days = Array.from({ length: 7 }, (_, i) => new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + i));
    let activeWeekKey = todayKey;

    if (rangeLbl) {
      rangeLbl.textContent = `${monthNames[days[0].getMonth()].slice(0, 3)} ${days[0].getDate()} – ${monthNames[days[6].getMonth()].slice(0, 3)} ${days[6].getDate()}, ${days[6].getFullYear()}`;
    }

    function renderWeekStrip() {
      stripMount.innerHTML = days.map(dObj => {
        const key = `${dObj.getFullYear()}-${String(dObj.getMonth() + 1).padStart(2, '0')}-${String(dObj.getDate()).padStart(2, '0')}`;
        const count = events.filter(e => e.dateKey === key).length;
        return `
          <button type="button" class="week7-day ${key === activeWeekKey ? 'is-selected' : ''}" data-week-key="${key}">
            <span class="week7-day__dow">${dayNamesShort[dObj.getDay()]}</span>
            <span class="week7-day__num">${dObj.getDate()}</span>
            <span class="week7-day__badge">${count} ${count === 1 ? 'Event' : 'Events'}</span>
          </button>
        `;
      }).join('');

      const matching = events.filter(e => e.dateKey === activeWeekKey);
      eventsMount.innerHTML = matching.length ? `
        <div class="d-grid gap-3">
          ${matching.map(ev => `
            <div class="d-flex flex-wrap justify-content-between align-items-center gap-3 p-3 rounded-3" style="background: var(--bg-soft);">
              <div class="d-flex align-items-center gap-3">
                <img src="${ev.image}" alt="${ev.title}" style="width:74px;height:62px;object-fit:cover;border-radius:10px;">
                <div>
                  <div class="small fw-bold festivo-accent-text">${ev.time} &middot; ${ev.exploreCategory}</div>
                  <h4 class="h5 mb-0">${ev.title}</h4>
                  <div class="small" style="color: var(--ink-secondary);">${ev.venue}, ${ev.city}</div>
                </div>
              </div>
              <div class="d-flex gap-2">
                <button type="button" class="btn-festivo btn-festivo--outline btn-sm" data-cal-detail="${ev.id}">View Details</button>
                <button type="button" class="btn-festivo btn-festivo--primary btn-sm" data-open-booking="${ev.id}">${ev.isFree ? 'Free' : `₹${ev.price}`}</button>
              </div>
            </div>
          `).join('')}
        </div>
      ` : `<div class="p-3 text-center small" style="color: var(--ink-secondary);">No events scheduled for this day — click a highlighted date count (like <strong>Dec 18</strong> or <strong>Dec 20</strong>) above to inspect!</div>`;

      stripMount.querySelectorAll('.week7-day').forEach(btn => {
        btn.addEventListener('click', () => {
          activeWeekKey = btn.dataset.weekKey;
          renderWeekStrip();
        });
      });
    }

    renderWeekStrip();
  }

  /* 07. Featured Don't Miss Dates Spotlight + Countdown */
  function initSpotlight() {
    const mount = document.getElementById('calSpotlightMount');
    if (!mount) return;
    const feat = events.find(e => e.id === 'music-fiesta') || events[0];

    mount.innerHTML = `
      <div class="cal-spot-card__media">
        <img src="${feat.image}" alt="${feat.title}" loading="lazy">
      </div>
      <div>
        <div class="section-kicker">Marquee Season Highlight</div>
        <h3 class="section-heading fs-1 mb-2">${feat.title}</h3>
        <p class="section-sub mb-3">${feat.description}</p>
        <div class="d-grid gap-1 small mb-3" style="color: var(--ink-secondary);">
          <div><i class="bi bi-calendar-event festivo-accent-text me-2"></i><strong>Date:</strong> ${feat.fullDate}</div>
          <div><i class="bi bi-geo-alt-fill festivo-accent-text me-2"></i><strong>Venue:</strong> ${feat.venue}, ${feat.city}</div>
          <div><i class="bi bi-hourglass-split festivo-accent-text me-2"></i><strong>Registration Deadline:</strong> ${feat.deadline}</div>
        </div>
        <div class="cal-countdown">
          <div><strong id="calSpotD">00</strong><span>Days</span></div>
          <div><strong id="calSpotH">00</strong><span>Hrs</span></div>
          <div><strong id="calSpotM">00</strong><span>Min</span></div>
          <div><strong id="calSpotS">00</strong><span>Sec</span></div>
        </div>
        <div class="d-flex flex-wrap gap-2">
          <button type="button" class="btn-festivo btn-festivo--primary" data-cal-detail="${feat.id}">
            Explore Event <i class="bi bi-arrow-right"></i>
          </button>
          <a href="events.html" class="btn-festivo btn-festivo--outline">All Upcoming Events</a>
        </div>
      </div>
    `;

    function tick() {
      const diff = Math.max(0, new Date(feat.isoDate).getTime() - Date.now());
      const d = document.getElementById('calSpotD');
      if (!d) return;
      d.textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
      document.getElementById('calSpotH').textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
      document.getElementById('calSpotM').textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
      document.getElementById('calSpotS').textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
    }
    tick();
    setInterval(tick, 1000);
  }

  /* Quick Navigation, Prev/Next Period, View Switcher, Search & Modals */
  function jumpToToday(targetView) {
    state.cursorYear = now.getFullYear() === 2026 ? 2026 : 2026;
    state.cursorMonth = now.getFullYear() === 2026 ? now.getMonth() : 11;
    state.selectedDateKey = todayKey;
    if (targetView) state.view = targetView;
    refreshAll();
    document.getElementById('explore-calendar').scrollIntoView({ behavior: 'smooth' });
  }

  document.querySelectorAll('[data-cal-view]').forEach(btn => {
    btn.addEventListener('click', () => {
      state.view = btn.dataset.calView;
      renderMainCalendar();
    });
  });

  document.getElementById('calTodayJumpBtn')?.addEventListener('click', () => jumpToToday('day'));

  document.getElementById('calPrevPeriodBtn')?.addEventListener('click', () => {
    if (state.view === 'month') {
      const d = new Date(state.cursorYear, state.cursorMonth - 1, 1);
      state.cursorYear = d.getFullYear();
      state.cursorMonth = d.getMonth();
      state.selectedDateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
    } else {
      const [y, m, dNum] = state.selectedDateKey.split('-').map(Number);
      const next = new Date(y, m - 1, dNum - (state.view === 'week' ? 7 : 1));
      state.cursorYear = next.getFullYear();
      state.cursorMonth = next.getMonth();
      state.selectedDateKey = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
    }
    renderMainCalendar();
  });

  document.getElementById('calNextPeriodBtn')?.addEventListener('click', () => {
    if (state.view === 'month') {
      const d = new Date(state.cursorYear, state.cursorMonth + 1, 1);
      state.cursorYear = d.getFullYear();
      state.cursorMonth = d.getMonth();
      state.selectedDateKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
    } else {
      const [y, m, dNum] = state.selectedDateKey.split('-').map(Number);
      const next = new Date(y, m - 1, dNum + (state.view === 'week' ? 7 : 1));
      state.cursorYear = next.getFullYear();
      state.cursorMonth = next.getMonth();
      state.selectedDateKey = `${next.getFullYear()}-${String(next.getMonth() + 1).padStart(2, '0')}-${String(next.getDate()).padStart(2, '0')}`;
    }
    renderMainCalendar();
  });

  document.body.addEventListener('click', e => {
    const qBtn = e.target.closest('[data-quick-mode]');
    if (qBtn) {
      const mode = qBtn.dataset.quickMode;
      jumpToToday(mode === 'today' ? 'day' : mode);
      return;
    }

    const detBtn = e.target.closest('[data-cal-detail]');
    if (detBtn) {
      e.preventDefault();
      openDetailModal(detBtn.dataset.calDetail);
    }
  });

  const searchForm = document.getElementById('calSearchForm');
  const searchInput = document.getElementById('calSearchInput');
  if (searchForm && searchInput) {
    searchForm.addEventListener('submit', e => {
      e.preventDefault();
      state.search = searchInput.value;
      const first = getFilteredEvents()[0];
      if (first) {
        state.cursorYear = first.year;
        state.cursorMonth = first.monthIdx;
        state.selectedDateKey = first.dateKey;
      }
      refreshAll();
      document.getElementById('explore-calendar').scrollIntoView({ behavior: 'smooth' });
    });
    searchInput.addEventListener('input', () => {
      state.search = searchInput.value;
      refreshAll();
    });
  }

  function openDetailModal(evId) {
    const ev = events.find(x => x.id === evId) || events[0];
    const modalEl = document.getElementById('calDetailModal');
    const bodyEl = document.getElementById('calDetailBody');
    if (!ev || !modalEl || !bodyEl) return;

    document.getElementById('calDetailCat').textContent = `${ev.exploreCategory} · ${ev.dateLabel}`;
    document.getElementById('calDetailTitle').textContent = ev.title;
    bodyEl.innerHTML = `
      <div class="row g-4 align-items-center">
        <div class="col-md-5">
          <img src="${ev.image}" alt="${ev.title}" class="rounded-4 w-100" style="aspect-ratio:4/3; object-fit:cover;">
        </div>
        <div class="col-md-7">
          <p class="small mb-3" style="color: var(--ink-secondary);">${ev.description}</p>
          <div class="d-grid gap-2 small mb-4">
            <div><i class="bi bi-calendar3 festivo-accent-text me-2"></i><strong>Date &amp; Time:</strong> ${ev.fullDate}</div>
            <div><i class="bi bi-geo-alt-fill festivo-accent-text me-2"></i><strong>Venue:</strong> ${ev.venue}, ${ev.city}</div>
            <div><i class="bi bi-hourglass-split festivo-accent-text me-2"></i><strong>Deadline:</strong> ${ev.deadline}</div>
            <div><i class="bi bi-people-fill festivo-accent-text me-2"></i><strong>Registered:</strong> ${ev.registered} Attendees</div>
          </div>
          <button type="button" class="btn-festivo btn-festivo--primary" data-open-booking="${ev.id}" data-bs-dismiss="modal">
            ${ev.isFree ? 'Register Free Pass' : `Book Passes · ₹${ev.price}`} <i class="bi bi-arrow-right"></i>
          </button>
        </div>
      </div>
    `;
    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function refreshAll() {
    renderCategoryBars();
    renderMainCalendar();
    renderTimeline();
  }

  renderHappeningToday();
  initWeekSection();
  initSpotlight();
  refreshAll();
}

function initCalendarReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }
  const obs = new IntersectionObserver((entries, o) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        o.unobserve(entry.target);
      }
    });
  }, { threshold: 0.08, rootMargin: '0px 0px -20px 0px' });
  targets.forEach(el => obs.observe(el));
}
