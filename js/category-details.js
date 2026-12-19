/* ==========================================================================
   FESTIVO Dedicated Category Details Page Controller (category-details.html)
   Active Navbar Item: Categories (categories.html)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.FESTIVO_DATA;
  if (!data) return;

  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('categories');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initCategoryDetailsPage(data);
});

function initCategoryDetailsPage(data) {
  const categories = data.exploreCategories || [];
  const events = data.events || [];
  const performers = data.performers || [];

  const params = new URLSearchParams(window.location.search);
  const requestedCatId = params.get('cat') || '';

  const cat = categories.find(c => c.id.toLowerCase() === requestedCatId.toLowerCase()) || categories[0];
  if (!cat) return;

  const label = cat.displayTitle || cat.title;
  document.title = `FESTIVO · ${label} — Category Details`;

  const breadcrumbMount = document.getElementById('catDetailBreadcrumb');
  if (breadcrumbMount) {
    breadcrumbMount.innerHTML = `
      <a href="index.html">Home</a>
      <i class="bi bi-chevron-right"></i>
      <a href="categories.html" class="is-section">Categories</a>
      <i class="bi bi-chevron-right"></i>
      <span>${label}</span>
    `;
  }

  const heroMount = document.getElementById('catDetailHeroMount');
  const switcherMount = document.getElementById('catDetailSwitcherMount');
  const eventsMount = document.getElementById('catDetailEventsMount');
  const eventsKicker = document.getElementById('catDetailEventsKicker');
  const eventsHeading = document.getElementById('catDetailEventsHeading');
  const allEventsLink = document.getElementById('catDetailAllEventsLink');

  const matchingEvents = events.filter(e => e.exploreCategory === cat.id);

  if (heroMount) {
    heroMount.innerHTML = `
      <img src="${cat.image}" alt="${label}" class="catdet-hero__bg">
      <div class="catdet-hero__scrim" aria-hidden="true"></div>
      <div class="festivo-container catdet-hero__inner">
        <a href="categories.html" class="d-inline-flex align-items-center gap-2 small fw-bold mb-3" style="color: #BBDBB4;">
          <i class="bi bi-arrow-left"></i> Back to All Categories
        </a>
        <div class="d-flex flex-wrap gap-2 mb-2">
          <span class="pop-pill">${cat.popularBadge}</span>
          <span class="pop-pill" style="background: rgba(252, 240, 204, 0.22); color: #FCF0CC;">${matchingEvents.length} Scheduled Events</span>
        </div>
        <h1 class="catdet-hero__title">${label}</h1>
        <p class="mb-3" style="max-width: 620px; color: rgba(252, 240, 204, 0.92);">${cat.detailDesc}</p>
        <div class="d-flex flex-wrap gap-2">
          ${(cat.formats || []).map(f => `<span class="format-tag" style="background: rgba(252, 240, 204, 0.94); color: #861657;">${f}</span>`).join('')}
        </div>
      </div>
    `;
  }

  if (switcherMount) {
    switcherMount.innerHTML = categories.map(c => {
      const cName = c.displayTitle || c.title;
      const isCurrent = c.id === cat.id;
      return `
        <a href="category-details.html?cat=${encodeURIComponent(c.id)}"
           class="cat-quick-link"
           style="${isCurrent ? 'background:#861657; border-color:#861657; color:#FCF0CC;' : ''}">
          ${cName}
        </a>
      `;
    }).join('');
  }

  if (eventsKicker) eventsKicker.textContent = `${label} · Season 2026`;
  if (eventsHeading) eventsHeading.innerHTML = `${label} <span class="split-accent">Events (${matchingEvents.length})</span>`;
  if (allEventsLink) allEventsLink.href = `events.html?cat=${encodeURIComponent(cat.id)}`;

  if (eventsMount) {
    if (!matchingEvents.length) {
      eventsMount.innerHTML = `
        <div class="p-4 rounded-4 text-center" style="grid-column: 1 / -1; background: var(--bg-surface);">
          <p class="mb-3" style="color: var(--ink-secondary);">New events for ${label} will be announced shortly.</p>
          <a href="events.html" class="btn-festivo btn-festivo--primary btn-sm">Browse All Events</a>
        </div>
      `;
    } else {
      eventsMount.innerHTML = matchingEvents.map(ev => `
        <article class="rail-ev-card" style="background: var(--bg-surface); box-shadow: var(--shadow-soft);">
          <div class="rail-ev-card__img">
            <img src="${ev.image}" alt="${ev.title}" loading="lazy">
            <span class="rail-ev-card__price">${ev.isFree ? 'Free' : `&#8377;${ev.price}`}</span>
          </div>
          <div class="rail-ev-card__body p-3">
            <div class="rail-ev-card__date mb-1">${ev.fullDate} &middot; ${ev.status}</div>
            <h3 class="rail-ev-card__title fs-4 mb-2">${ev.title}</h3>
            <p class="small mb-3" style="color: var(--ink-secondary);">${ev.description}</p>
            <div class="small fw-semibold mb-3" style="color: var(--ink-muted);">
              <i class="bi bi-geo-alt-fill festivo-accent-text me-1"></i>${ev.venue}, ${ev.city}
            </div>
            <div class="mt-auto d-flex gap-2">
              <a href="event-details.html?id=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--outline btn-sm flex-fill">
                Event Details <i class="bi bi-arrow-right"></i>
              </a>
              <a href="booking.html?event=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--primary btn-sm">
                ${ev.isFree ? 'Free' : `₹${ev.price}`}
              </a>
            </div>
          </div>
        </article>
      `).join('');
    }
  }

  /* 03. Signature Stage Formats & Category Overview */
  const formatsMount = document.getElementById('catDetailFormatsMount');
  if (formatsMount) {
    const formats = cat.formats || ['Live Mainstage', 'Open Workshops', 'Competitions', 'Artist Meetups'];
    formatsMount.innerHTML = `
      <div class="cat-head-row">
        <div>
          <div class="section-kicker">What To Expect</div>
          <h2 class="section-heading">Signature Formats <span class="split-accent">in ${label}</span></h2>
        </div>
        <a href="calendar.html" class="btn-festivo btn-festivo--outline btn-sm">
          Check Calendar Dates <i class="bi bi-calendar3"></i>
        </a>
      </div>
      <div class="catdet-formats-grid">
        ${formats.slice(0, 4).map((fmt, idx) => `
          <article class="catdet-format-card">
            <span>0${idx + 1}</span>
            <h3>${fmt}</h3>
            <p>Curated production setup, express QR seating, and interactive sessions within ${label}.</p>
          </article>
        `).join('')}
      </div>
    `;
  }

  /* 04. Featured Performers & Artists Linked to Discipline */
  const perfMount = document.getElementById('catDetailPerformersMount');
  if (perfMount) {
    const matchedPerf = performers.filter(p =>
      matchingEvents.some(e => e.id === p.eventId) ||
      p.genre.toLowerCase().includes(cat.id.split(' ')[0].toLowerCase())
    );
    const listPerf = matchedPerf.length ? matchedPerf.slice(0, 3) : performers.slice(0, 3);

    perfMount.innerHTML = `
      <div class="cat-head-row">
        <div>
          <div class="section-kicker">Season Artists &amp; Hosts</div>
          <h2 class="section-heading">Performers Shaping <span class="split-accent">${label}</span></h2>
        </div>
        <a href="performers.html" class="btn-festivo btn-festivo--outline btn-sm">
          Meet All Performers <i class="bi bi-arrow-right"></i>
        </a>
      </div>
      <div class="catdet-perf-grid">
        ${listPerf.map(p => `
          <article class="catdet-perf-card">
            <img src="${p.image}" alt="${p.name}" loading="lazy">
            <div>
              <div class="small fw-bold festivo-accent-text">${p.city} &middot; ${p.group}</div>
              <h3>${p.name}</h3>
              <p class="small mb-2" style="color: var(--ink-secondary);">${p.genre}</p>
              <a href="event-details.html?id=${encodeURIComponent(p.eventId)}" class="small fw-bold festivo-accent-text">
                View Live Event <i class="bi bi-arrow-right"></i>
              </a>
            </div>
          </article>
        `).join('')}
      </div>
    `;
  }

  /* 05. Host or Explore Closing CTA */
  const ctaMount = document.getElementById('catDetailCtaMount');
  if (ctaMount) {
    ctaMount.innerHTML = `
      <div class="cat-finale__panel">
        <span class="cat-finale__badge">Participate Or Organise &middot; ${label}</span>
        <h2 class="cat-finale__title">Have a Showcase in <span class="split-accent--on-dark">${label}?</span></h2>
        <p class="cat-finale__sub">
          Publish your competition, performance night, or workshop inside Festivo&rsquo;s ${label} directory or reserve your attendee pass today.
        </p>
        <div class="d-flex flex-wrap justify-content-center gap-3">
          <a href="booking.html${matchingEvents[0] ? `?event=${encodeURIComponent(matchingEvents[0].id)}` : ''}" class="btn-festivo btn-festivo--ivory">
            Book ${label} Pass <i class="bi bi-ticket-perforated-fill"></i>
          </a>
          <button type="button" class="btn-festivo btn-festivo--outline-light" data-modal-action="host">
            Host an Event
          </button>
        </div>
      </div>
    `;
  }
}
