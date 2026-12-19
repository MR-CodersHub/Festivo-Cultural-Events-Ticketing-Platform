/* ==========================================================================
   FESTIVO Explore Events Page Controller (events.html)
   Functional filtering, sorting, pagination, countdown spotlight, calendar & details
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.FESTIVO_DATA;
  if (!data) return;

  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('events');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initExploreEventsPage(data);
  initEventsReveal();
});

function initExploreEventsPage(data) {
  const events = data.events || [];
  const categories = data.exploreCategories || [];

  const badgeCountEl = document.getElementById('heroEventsBadgeCount');
  if (badgeCountEl) badgeCountEl.textContent = String(events.length);

  /* Shared Directory State */
  const params = new URLSearchParams(window.location.search);
  const state = {
    query: params.get('q') || '',
    category: params.get('cat') || 'All',
    dateRange: 'All',
    location: 'All',
    eventType: 'All',
    pricing: 'All',
    sortBy: 'upcoming',
    limit: 6
  };

  /* 02. Image-Led Explore by Category (Balanced 4x2 Grid) */
  function renderExploreCategories(cats) {
    const mount = document.getElementById('exploreCategoriesMount');
    if (!mount) return;

    mount.innerHTML = cats.map(c => {
      const count = events.filter(ev => ev.exploreCategory === c.id).length;
      return `
        <button type="button" class="excat-card" data-pick-cat="${c.id}">
          <div class="excat-card__media">
            <img src="${c.image}" alt="${c.title}" loading="lazy">
            <span class="excat-card__badge">${count} ${count === 1 ? 'Event' : 'Events'}</span>
          </div>
          <div class="excat-card__body">
            <h3 class="excat-card__title">${c.title}</h3>
            <p class="excat-card__sub">${c.tagline}</p>
          </div>
        </button>
      `;
    }).join('');

    mount.querySelectorAll('.excat-card').forEach(tile => {
      tile.addEventListener('click', () => {
        state.category = tile.dataset.pickCat;
        state.limit = 6;
        syncFilterInputs();
        renderDirectory();
        document.getElementById('all-events').scrollIntoView({ behavior: 'smooth' });
      });
    });
  }

  renderExploreCategories(categories);

  /* 03. Combined Spotlight + Trending Highlights */
  renderCombinedSpotlight(events);

  /* 04. Render Both Desktop Sidebar & Mobile Drawer Filter Forms + Directory */
  renderFilterPanels('desktop');
  renderFilterPanels('mobile');
  bindHeroControls();
  renderDirectory();

  /* 05. Interactive Month Calendar */
  initMonthCalendarWidget(events);

  /* 06. Recently Added Horizontal Feed */
  renderRecentFeed(events);

  /* 07. Host Venues Section */
  renderEventsVenues(data.venues || []);

  function renderCombinedSpotlight(list) {
    const mount = document.getElementById('combinedSpotlightMount');
    if (!mount || !list.length) return;

    const sortedPopular = [...list].sort((a, b) => b.popularScore - a.popularScore);
    const featured = sortedPopular[0];
    const trending = sortedPopular.slice(1, 5);

    mount.innerHTML = `
      <article class="ev-spot-main">
        <img src="${featured.image}" alt="${featured.title}" class="ev-spot-main__img">
        <div class="ev-spot-main__scrim"></div>
        <div class="ev-spot-main__body">
          <div class="d-flex flex-wrap gap-2 mb-3">
            <span class="ev-pill-badge ev-pill-badge--accent">Don't Miss Spotlight</span>
            <span class="ev-pill-badge">${featured.exploreCategory}</span>
            <span class="ev-pill-badge">${featured.status}</span>
          </div>
          <h3 class="ev-spot-main__title">${featured.title}</h3>
          <p class="ev-spot-main__desc">${featured.description}</p>
          <div class="ev-spot-main__meta">
            <span><i class="bi bi-calendar3"></i> ${featured.fullDate}</span>
            <span><i class="bi bi-geo-alt-fill"></i> ${featured.venue}, ${featured.city}</span>
          </div>

          <div class="ev-countdown" aria-label="Registration countdown">
            <div class="ev-countdown__unit"><strong id="evCdDays">00</strong><span>Days</span></div>
            <div class="ev-countdown__unit"><strong id="evCdHours">00</strong><span>Hours</span></div>
            <div class="ev-countdown__unit"><strong id="evCdMins">00</strong><span>Mins</span></div>
            <div class="ev-countdown__unit"><strong id="evCdSecs">00</strong><span>Secs</span></div>
          </div>

          <div class="d-flex flex-wrap gap-2">
            <a href="event-details.html?id=${encodeURIComponent(featured.id)}" class="btn-festivo btn-festivo--ivory btn-sm">
              Explore Event <i class="bi bi-arrow-right"></i>
            </a>
            <a href="booking.html?event=${encodeURIComponent(featured.id)}" class="btn-festivo btn-festivo--outline-light btn-sm">
              Reserve &middot; &#8377;${featured.price}
            </a>
          </div>
        </div>
      </article>

      <div class="ev-trending-col">
        <div class="ev-trending-head">
          <span class="fw-bold small text-uppercase letter-spacing-1 festivo-accent-text">Trending Now</span>
          <span class="small" style="color: var(--ink-muted);">Most popular picks</span>
        </div>
        <div class="ev-trending-list">
          ${trending.map(ev => `
            <article class="ev-trend-card">
              <div class="ev-trend-card__thumb">
                <img src="${ev.image}" alt="${ev.title}" loading="lazy">
              </div>
              <div class="ev-trend-card__info">
                <div class="ev-trend-card__top">
                  <span class="festivo-accent-text fw-bold">${ev.exploreCategory}</span>
                  <span class="ev-status-tag">${ev.status}</span>
                </div>
                <h4 class="ev-trend-card__title">${ev.title}</h4>
                <div class="ev-trend-card__meta">${ev.dateLabel} &middot; ${ev.venue}</div>
              </div>
              <a href="event-details.html?id=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--outline btn-sm ev-trend-card__btn">
                View Details
              </a>
            </article>
          `).join('')}
        </div>
      </div>
    `;

    startSpotlightCountdown(featured.isoDate);
  }

  function startSpotlightCountdown(isoDate) {
    function tick() {
      const target = new Date(isoDate).getTime();
      const diff = Math.max(0, target - Date.now());
      const d = document.getElementById('evCdDays');
      const h = document.getElementById('evCdHours');
      const m = document.getElementById('evCdMins');
      const s = document.getElementById('evCdSecs');
      if (!d) return;
      d.textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
      h.textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
      m.textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
      s.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
    }
    tick();
    setInterval(tick, 1000);
  }

  function buildFilterFormHtml(prefix) {
    const uniqueCities = Array.from(new Set(events.map(e => e.city)));
    return `
      <form class="ev-filter-form" data-filter-prefix="${prefix}">
        <div class="ev-filter-title">
          <i class="bi bi-funnel-fill festivo-accent-text"></i>
          <span>Find Events Your Way</span>
        </div>

        <div class="ev-filter-group">
          <label class="ev-filter-label" for="${prefix}FilterSearch">Search Events</label>
          <input type="search" class="ev-input" id="${prefix}FilterSearch" data-field="query" placeholder="Title, keyword, venue..." value="${state.query}">
        </div>

        <div class="ev-filter-group">
          <label class="ev-filter-label" for="${prefix}FilterCat">Event Category</label>
          <select class="ev-select w-100" id="${prefix}FilterCat" data-field="category">
            <option value="All">All Categories (8)</option>
            ${categories.map(c => `<option value="${c.id}" ${state.category === c.id ? 'selected' : ''}>${c.title}</option>`).join('')}
          </select>
        </div>

        <div class="ev-filter-group">
          <label class="ev-filter-label" for="${prefix}FilterDate">Date Range</label>
          <select class="ev-select w-100" id="${prefix}FilterDate" data-field="dateRange">
            <option value="All">All Upcoming Dates</option>
            <option value="JAN">January 2026</option>
            <option value="FEBMAR">February – March 2026</option>
            <option value="APR">April 2026</option>
          </select>
        </div>

        <div class="ev-filter-group">
          <label class="ev-filter-label" for="${prefix}FilterLoc">Location</label>
          <select class="ev-select w-100" id="${prefix}FilterLoc" data-field="location">
            <option value="All">All Cities</option>
            ${uniqueCities.map(city => `<option value="${city}">${city}</option>`).join('')}
          </select>
        </div>

        <div class="ev-filter-group">
          <label class="ev-filter-label" for="${prefix}FilterType">Event Type</label>
          <select class="ev-select w-100" id="${prefix}FilterType" data-field="eventType">
            <option value="All">All Formats</option>
            <option value="Concert & Festival">Concert &amp; Festival</option>
            <option value="Competition">Competition</option>
            <option value="Exhibition & Screening">Exhibition &amp; Screening</option>
            <option value="Workshop & Residency">Workshop &amp; Residency</option>
          </select>
        </div>

        <div class="ev-filter-group">
          <span class="ev-filter-label d-block">Entry Pricing</span>
          <div class="ev-pricing-pills">
            <button type="button" class="pill-tab ${state.pricing === 'All' ? 'is-active' : ''}" data-price-opt="All">All</button>
            <button type="button" class="pill-tab ${state.pricing === 'Free' ? 'is-active' : ''}" data-price-opt="Free">Free</button>
            <button type="button" class="pill-tab ${state.pricing === 'Paid' ? 'is-active' : ''}" data-price-opt="Paid">Paid</button>
          </div>
        </div>

        <div class="ev-filter-actions">
          <button type="submit" class="btn-festivo btn-festivo--primary btn-sm w-100">Apply Filters</button>
          <button type="button" class="btn-festivo btn-festivo--outline btn-sm w-100" data-clear-filters>Clear Filters</button>
        </div>
      </form>
    `;
  }

  function renderFilterPanels(prefix) {
    const mount = document.getElementById(prefix === 'desktop' ? 'desktopFilterPanelMount' : 'mobileFilterPanelMount');
    if (!mount) return;
    mount.innerHTML = buildFilterFormHtml(prefix);

    const form = mount.querySelector('.ev-filter-form');
    form.querySelectorAll('[data-price-opt]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.pricing = btn.dataset.priceOpt;
        form.querySelectorAll('[data-price-opt]').forEach(b => b.classList.toggle('is-active', b.dataset.priceOpt === state.pricing));
      });
    });

    form.addEventListener('submit', e => {
      e.preventDefault();
      state.query = form.querySelector('[data-field="query"]').value;
      state.category = form.querySelector('[data-field="category"]').value;
      state.dateRange = form.querySelector('[data-field="dateRange"]').value;
      state.location = form.querySelector('[data-field="location"]').value;
      state.eventType = form.querySelector('[data-field="eventType"]').value;
      state.limit = 6;
      syncFilterInputs();
      renderDirectory();

      if (prefix === 'mobile' && window.bootstrap) {
        const dr = document.getElementById('mobileFiltersDrawer');
        const inst = window.bootstrap.Offcanvas.getInstance(dr);
        if (inst) inst.hide();
      }
    });

    form.querySelector('[data-clear-filters]').addEventListener('click', clearAllFilters);
  }

  function clearAllFilters() {
    state.query = '';
    state.category = 'All';
    state.dateRange = 'All';
    state.location = 'All';
    state.eventType = 'All';
    state.pricing = 'All';
    state.limit = 6;
    syncFilterInputs();
    renderDirectory();
  }

  function syncFilterInputs() {
    const heroSearch = document.getElementById('heroSearchInput');
    if (heroSearch) heroSearch.value = state.query;

    document.querySelectorAll('.ev-filter-form').forEach(form => {
      form.querySelector('[data-field="query"]').value = state.query;
      form.querySelector('[data-field="category"]').value = state.category;
      form.querySelector('[data-field="dateRange"]').value = state.dateRange;
      form.querySelector('[data-field="location"]').value = state.location;
      form.querySelector('[data-field="eventType"]').value = state.eventType;
      form.querySelectorAll('[data-price-opt]').forEach(b => b.classList.toggle('is-active', b.dataset.priceOpt === state.pricing));
    });
  }

  function bindHeroControls() {
    const heroForm = document.getElementById('heroSearchForm');
    const heroInput = document.getElementById('heroSearchInput');
    const sortSelect = document.getElementById('sortEventsSelect');

    if (heroForm) {
      heroForm.addEventListener('submit', e => {
        e.preventDefault();
        state.query = heroInput ? heroInput.value : '';
        state.limit = 6;
        syncFilterInputs();
        renderDirectory();
        document.getElementById('all-events').scrollIntoView({ behavior: 'smooth' });
      });
    }

    document.querySelectorAll('.ev-hero-pill[data-quick-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.quickCat;
        state.limit = 6;
        syncFilterInputs();
        renderDirectory();
        document.getElementById('all-events').scrollIntoView({ behavior: 'smooth' });
      });
    });

    if (sortSelect) {
      sortSelect.addEventListener('change', () => {
        state.sortBy = sortSelect.value;
        renderDirectory();
      });
    }
  }

  function getFilteredAndSorted() {
    const q = state.query.trim().toLowerCase();
    const filtered = events.filter(ev => {
      const mQuery = !q ||
        ev.title.toLowerCase().includes(q) ||
        ev.exploreCategory.toLowerCase().includes(q) ||
        ev.city.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q);
      const mCat = state.category === 'All' || ev.exploreCategory === state.category;
      const mDate = state.dateRange === 'All' ||
        (state.dateRange === 'JAN' && ev.month === 'JAN') ||
        (state.dateRange === 'FEBMAR' && (ev.month === 'FEB' || ev.month === 'MAR')) ||
        (state.dateRange === 'APR' && ev.month === 'APR');
      const mLoc = state.location === 'All' || ev.city === state.location;
      const mType = state.eventType === 'All' || ev.eventType === state.eventType;
      const mPrice = state.pricing === 'All' ||
        (state.pricing === 'Free' && ev.isFree) ||
        (state.pricing === 'Paid' && !ev.isFree);
      return mQuery && mCat && mDate && mLoc && mType && mPrice;
    });

    const sorted = [...filtered];
    if (state.sortBy === 'popular') {
      sorted.sort((a, b) => b.popularScore - a.popularScore);
    } else if (state.sortBy === 'recent') {
      sorted.sort((a, b) => b.addedOrder - a.addedOrder);
    } else {
      sorted.sort((a, b) => new Date(a.isoDate) - new Date(b.isoDate));
    }
    return sorted;
  }

  function renderDirectory() {
    const mount = document.getElementById('eventsDirectoryMount');
    const countText = document.getElementById('resultsCountText');
    const chipsMount = document.getElementById('activeFilterChips');
    const loadMoreMount = document.getElementById('eventsLoadMoreMount');
    if (!mount) return;

    const results = getFilteredAndSorted();
    const visible = results.slice(0, state.limit);

    if (countText) {
      countText.textContent = `Showing ${visible.length} of ${results.length} matching events`;
    }

    if (chipsMount) {
      const chips = [];
      if (state.query.trim()) chips.push(`Search: "${state.query.trim()}"`);
      if (state.category !== 'All') chips.push(state.category);
      if (state.dateRange !== 'All') chips.push(state.dateRange);
      if (state.location !== 'All') chips.push(state.location);
      if (state.eventType !== 'All') chips.push(state.eventType);
      if (state.pricing !== 'All') chips.push(state.pricing);

      chipsMount.innerHTML = chips.map(ch => `<span class="ev-chip">${ch}</span>`).join('');
    }

    if (!visible.length) {
      mount.innerHTML = `
        <div class="ev-empty-box">
          <i class="bi bi-calendar2-x fs-1 mb-2 d-block festivo-accent-text"></i>
          <h3 class="h5 fw-bold mb-1">No events matched those exact filters</h3>
          <p class="small mb-3" style="color: var(--ink-secondary);">Clear or relax one of your filters to view more 2026 events.</p>
          <button type="button" class="btn-festivo btn-festivo--primary btn-sm" id="emptyClearBtn">Clear All Filters</button>
        </div>
      `;
      document.getElementById('emptyClearBtn').addEventListener('click', clearAllFilters);
      if (loadMoreMount) loadMoreMount.innerHTML = '';
      return;
    }

    mount.innerHTML = visible.map(ev => `
      <article class="ev-card">
        <div class="ev-card__poster">
          <img src="${ev.image}" alt="${ev.title}" loading="lazy">
          <span class="ev-card__price">${ev.isFree ? 'Free' : `&#8377;${ev.price}`}</span>
          <span class="ev-card__date-tag">${ev.dateLabel}</span>
        </div>
        <div class="ev-card__body">
          <div class="ev-card__top-row">
            <span class="ev-card__cat">${ev.exploreCategory}</span>
            <span class="ev-status-tag">${ev.status}</span>
          </div>
          <h3 class="ev-card__title">${ev.title}</h3>
          <p class="ev-card__desc">${ev.description}</p>
          <div class="ev-card__meta">
            <span><i class="bi bi-clock festivo-accent-text"></i> ${ev.fullDate}</span>
            <span><i class="bi bi-geo-alt-fill festivo-accent-text"></i> ${ev.venue}, ${ev.city}</span>
            <span><i class="bi bi-hourglass-split festivo-accent-text"></i> Reg. closes ${ev.deadline}</span>
          </div>
          <div class="ev-card__foot">
            <a href="event-details.html?id=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--primary btn-sm flex-fill">
              View Details <i class="bi bi-arrow-right"></i>
            </a>
            <a href="booking.html?event=${encodeURIComponent(ev.id)}" class="ev-card__ticket-btn" title="Quick Book Pass" aria-label="Book pass for ${ev.title}">
              <i class="bi bi-ticket-perforated-fill"></i>
            </a>
          </div>
        </div>
      </article>
    `).join('');

    if (loadMoreMount) {
      if (visible.length < results.length) {
        const remaining = results.length - visible.length;
        loadMoreMount.innerHTML = `
          <button type="button" class="btn-festivo btn-festivo--outline" id="loadMoreEventsBtn">
            Load More Events (${remaining} remaining) <i class="bi bi-plus-circle"></i>
          </button>
        `;
        document.getElementById('loadMoreEventsBtn').addEventListener('click', () => {
          state.limit += 6;
          renderDirectory();
        });
      } else if (results.length > 6) {
        loadMoreMount.innerHTML = `<span class="small fw-semibold" style="color: var(--ink-muted);">All ${results.length} matching events displayed</span>`;
      } else {
        loadMoreMount.innerHTML = '';
      }
    }
  }

  /* 05. Interactive Real Monthly Calendar Widget */
  function initMonthCalendarWidget(list) {
    const daysMount = document.getElementById('evCalDaysMount');
    const selectedMount = document.getElementById('evCalSelectedMount');
    const monthLabel = document.getElementById('evCalMonthLabel');
    const monthBadge = document.getElementById('evCalMonthBadge');
    const prevBtn = document.getElementById('evCalPrevBtn');
    const nextBtn = document.getElementById('evCalNextBtn');
    if (!daysMount || !selectedMount) return;

    const months = [
      { key: 'JAN', name: 'January 2026', daysInMonth: 31, startDay: 4 },
      { key: 'FEB', name: 'February 2026', daysInMonth: 28, startDay: 0 },
      { key: 'MAR', name: 'March 2026', daysInMonth: 31, startDay: 0 },
      { key: 'APR', name: 'April 2026', daysInMonth: 30, startDay: 3 }
    ];
    let mIdx = 0;
    let selectedDayNum = 24;

    function renderCal() {
      const m = months[mIdx];
      const monthEvents = list.filter(e => e.month === m.key);
      if (monthLabel) monthLabel.textContent = m.name;
      if (monthBadge) monthBadge.textContent = `${monthEvents.length} ${monthEvents.length === 1 ? 'Event' : 'Events'} in ${m.key}`;

      const byDay = new Map();
      for (const ev of monthEvents) {
        const dNum = parseInt(ev.day, 10);
        if (!byDay.has(dNum)) byDay.set(dNum, []);
        byDay.get(dNum).push(ev);
      }

      if (!byDay.has(selectedDayNum)) {
        selectedDayNum = monthEvents.length ? parseInt(monthEvents[0].day, 10) : 1;
      }

      let cells = '';
      for (let i = 0; i < m.startDay; i++) {
        cells += `<span class="ev-cal-cell is-pad" aria-hidden="true"></span>`;
      }
      for (let d = 1; d <= m.daysInMonth; d++) {
        const hasEvents = byDay.has(d);
        const count = hasEvents ? byDay.get(d).length : 0;
        const isSel = d === selectedDayNum;
        cells += `
          <button type="button"
                  class="ev-cal-cell ${hasEvents ? 'has-event' : ''} ${isSel ? 'is-selected' : ''}"
                  data-cal-day="${d}">
            <span>${d}</span>
            ${hasEvents ? `<span class="ev-cal-dot" title="${count} event(s)"></span>` : ''}
          </button>
        `;
      }
      daysMount.innerHTML = cells;

      let legendEl = daysMount.parentElement.querySelector('.ev-cal-legend');
      if (!legendEl) {
        legendEl = document.createElement('div');
        legendEl.className = 'ev-cal-legend';
        daysMount.parentElement.appendChild(legendEl);
      }
      legendEl.innerHTML = `
        <span><span class="ev-cal-dot d-inline-block me-1"></span> Highlighted Event Dates</span>
        <div class="ev-cal-month-pills">
          ${months.map((mo, i) => `
            <button type="button" class="ev-cal-mon-btn ${i === mIdx ? 'is-active' : ''}" data-pick-m="${i}">${mo.key}</button>
          `).join('')}
        </div>
      `;
      legendEl.querySelectorAll('[data-pick-m]').forEach(btn => {
        btn.addEventListener('click', () => {
          mIdx = parseInt(btn.dataset.pickM, 10);
          renderCal();
        });
      });

      const dayList = byDay.get(selectedDayNum) || [];
      const nextDateEv = monthEvents.find(e => parseInt(e.day, 10) !== selectedDayNum);
      if (!dayList.length) {
        selectedMount.innerHTML = `
          <div class="p-4 text-center my-auto">
            <div class="section-kicker justify-content-center">${m.key} ${String(selectedDayNum).padStart(2, '0')}, 2026</div>
            <h3 class="ev-cal-item__title mb-2">Open Cultural Date</h3>
            <p class="small mb-3" style="color: var(--ink-secondary);">No live festivals scheduled on this exact day in ${m.name}.</p>
            <a href="calendar.html?month=${m.key}" class="btn-festivo btn-festivo--primary btn-sm">
              View ${m.name} on Calendar Page <i class="bi bi-arrow-up-right"></i>
            </a>
          </div>
        `;
      } else {
        selectedMount.innerHTML = `
          <div class="ev-cal-day-head">
            <div>
              <span class="ev-cal-badge">${m.key} ${String(selectedDayNum).padStart(2, '0')}, 2026</span>
              <span class="small fw-semibold ms-2" style="color: var(--ink-secondary);">${dayList.length} ${dayList.length === 1 ? 'Event Scheduled' : 'Events Sorted by Time'}</span>
            </div>
            <a href="calendar.html?month=${m.key}" class="small fw-bold festivo-accent-text">
              Open ${m.key} Calendar <i class="bi bi-arrow-up-right"></i>
            </a>
          </div>
          <div class="ev-cal-day-items">
            ${[...dayList].sort((a, b) => a.time.localeCompare(b.time)).map(ev => `
              <article class="ev-cal-item">
                <img src="${ev.image}" alt="${ev.title}" loading="lazy">
                <div class="flex-fill">
                  <div class="small fw-bold festivo-accent-text">${ev.time} &middot; ${ev.exploreCategory}</div>
                  <h4 class="ev-cal-item__title">${ev.title}</h4>
                  <div class="small mb-2" style="color: var(--ink-secondary);"><i class="bi bi-geo-alt-fill festivo-accent-text me-1"></i>${ev.venue}, ${ev.city}</div>
                  <div class="d-flex flex-wrap gap-2">
                    <a href="event-details.html?id=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--primary btn-sm">View Details <i class="bi bi-arrow-right"></i></a>
                    <a href="booking.html?event=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--outline btn-sm">${ev.isFree ? 'Free Pass' : `Book · &#8377;${ev.price}`}</a>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
          <div class="ev-cal-panel-foot">
            <span class="small" style="color: var(--ink-secondary);">
              ${nextDateEv ? `<strong>Up next in ${m.key}:</strong> ${nextDateEv.title} (${nextDateEv.dateLabel})` : `Showing complete ${m.name} stage schedule`}
            </span>
            <a href="events.html#all-events" class="btn-festivo btn-festivo--outline btn-sm">
              Browse All Events
            </a>
          </div>
        `;
      }

      daysMount.querySelectorAll('.ev-cal-cell[data-cal-day]').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedDayNum = parseInt(btn.dataset.calDay, 10);
          renderCal();
        });
      });
    }

    if (prevBtn) prevBtn.addEventListener('click', () => { mIdx = (mIdx - 1 + months.length) % months.length; renderCal(); });
    if (nextBtn) nextBtn.addEventListener('click', () => { mIdx = (mIdx + 1) % months.length; renderCal(); });
    renderCal();
  }

  /* 06. Recently Added Events — 4-Column Redesigned Showcase Strip */
  function renderRecentFeed(list) {
    const mount = document.getElementById('recentEventsMount');
    if (!mount) return;

    const newest = [...list].sort((a, b) => b.addedOrder - a.addedOrder).slice(0, 4);
    mount.innerHTML = newest.map(ev => `
      <article class="ev-recent-card">
        <div class="ev-recent-card__media">
          <img src="${ev.image}" alt="${ev.title}" loading="lazy">
          <span class="ev-recent-card__new">New</span>
          <span class="ev-recent-card__date">${ev.publishedDate}</span>
        </div>
        <div class="ev-recent-card__body">
          <div class="ev-recent-card__cat">${ev.exploreCategory}</div>
          <h3 class="ev-recent-card__title">${ev.title}</h3>
          <div class="ev-recent-card__meta">${ev.fullDate} &middot; ${ev.city}</div>
          <div class="ev-recent-card__foot">
            <span class="ev-status-tag">${ev.status}</span>
            <a href="event-details.html?id=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--primary btn-sm">
              View <i class="bi bi-arrow-right"></i>
            </a>
          </div>
        </div>
      </article>
    `).join('');
  }

  /* 07. Host Venues Showcase — Links Straight to Venue Detail Page */
  function renderEventsVenues(venuesList) {
    const mount = document.getElementById('eventsVenuesMount');
    if (!mount || !venuesList.length) return;

    mount.innerHTML = venuesList.slice(0, 3).map(v => `
      <article class="ev-venue-mini-card">
        <div class="ev-venue-mini-card__media">
          <img src="${v.image}" alt="${v.name}" loading="lazy">
          <span class="ev-venue-mini-card__city">${v.city}</span>
        </div>
        <div class="ev-venue-mini-card__body">
          <span class="small fw-bold festivo-accent-text">${v.type} &middot; ${v.capacity} Cap.</span>
          <h3 class="ev-venue-mini-card__title">${v.name}</h3>
          <p class="small mb-3" style="color: var(--ink-secondary);">${v.district}</p>
          <div class="mt-auto d-flex gap-2">
            <a href="venue-details.html?id=${encodeURIComponent(v.id)}" class="btn-festivo btn-festivo--outline btn-sm flex-fill">
              Inspect Venue <i class="bi bi-arrow-right"></i>
            </a>
            <a href="event-details.html?id=${encodeURIComponent(v.featuredEventId)}" class="btn-festivo btn-festivo--primary btn-sm">
              Lead Event
            </a>
          </div>
        </div>
      </article>
    `).join('');
  }
}

function initEventsReveal() {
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
