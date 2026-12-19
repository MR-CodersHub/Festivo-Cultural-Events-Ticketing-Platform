/* ==========================================================================
   FESTIVO Dedicated Venue Detail Page Controller (venue-details.html)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.FESTIVO_DATA;
  if (!data) return;

  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('venues');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initVenueDetailsPage(data);
});

function initVenueDetailsPage(data) {
  const venues = data.venues || [];
  const events = data.events || [];

  const params = new URLSearchParams(window.location.search);
  const reqId = params.get('id') || '';
  const venue = venues.find(v => v.id === reqId) || venues[0];
  if (!venue) return;

  document.title = `FESTIVO · ${venue.name} — Venue Details`;

  const heroMount = document.getElementById('venue-detail-hero');
  if (heroMount) {
    heroMount.innerHTML = `
      <div class="det-hero__banner">
        <img src="${venue.image}" alt="" class="det-hero__bg">
        <div class="det-hero__glow" aria-hidden="true"></div>

        <div class="det-hero__left">
          <a href="venues.html" class="det-back-link">
            <i class="bi bi-arrow-left"></i> Back to All Venues
          </a>
          <div class="det-badges">
            <span class="det-badge det-badge--ivory">${venue.city}</span>
            <span class="det-badge">${venue.type}</span>
            <span class="det-badge">Capacity ${venue.capacity}</span>
          </div>
          <h1 class="det-hero__title">${venue.name}</h1>
          <p class="det-hero__desc">${venue.description}</p>
          <div class="det-hero__meta">
            <span><i class="bi bi-geo-alt-fill"></i> ${venue.district}</span>
            <span><i class="bi bi-door-open-fill"></i> ${venue.gates}</span>
          </div>
          <div class="d-flex flex-wrap gap-3">
            <a href="booking.html?event=${encodeURIComponent(venue.featuredEventId)}" class="btn-festivo btn-festivo--ivory">
              Book Events Here <i class="bi bi-arrow-right"></i>
            </a>
            <a href="event-details.html?id=${encodeURIComponent(venue.featuredEventId)}" class="btn-festivo btn-festivo--outline-light">
              View Featured Event
            </a>
          </div>
        </div>

        <div class="det-hero__right">
          <div class="det-hero__frame">
            <img src="${venue.image}" alt="${venue.name}">
            <div class="det-hero__frame-tag">
              <strong>${venue.capacity}</strong> Verified Guest Capacity
            </div>
          </div>
        </div>
      </div>
    `;
  }

  const specsMount = document.getElementById('venueDetailSpecsMount');
  if (specsMount) {
    specsMount.innerHTML = `
      <div class="mb-4">
        <div class="small fw-bold text-uppercase mb-2 festivo-accent-text">Switch Festivo Venue</div>
        <div class="det-switcher">
          ${venues.map(v => `
            <a href="venue-details.html?id=${encodeURIComponent(v.id)}" class="det-switch-link ${v.id === venue.id ? 'is-active' : ''}">
              ${v.name}
            </a>
          `).join('')}
        </div>
      </div>

      <div class="det-overview-grid">
        <div class="det-panel">
          <div class="section-kicker">Architecture &amp; Guest Comfort</div>
          <h2 class="section-heading mb-3">Facilities &amp; <span class="split-accent">Stage Specs</span></h2>
          <p class="section-sub mb-3">
            ${venue.description} Located at <strong>${venue.district}</strong>, every gate supports instant mobile QR scanning, clear acoustic lines, and step-free accessibility.
          </p>
          <div class="det-highlights">
            ${venue.facilities.map((fac, idx) => `
              <div class="det-hl-card">
                <h4>0${idx + 1} &middot; ${fac}</h4>
                <p>Dedicated on-site infrastructure active across every scheduled Season 2026 showcase.</p>
              </div>
            `).join('')}
          </div>
        </div>

        <aside class="det-panel">
          <div class="section-kicker">Quick Venue Brief</div>
          <h3 class="h4 mb-3">${venue.city} Edition</h3>
          <div class="d-grid gap-3 small mb-4">
            <div><i class="bi bi-building festivo-accent-text me-2"></i><strong>Space Type:</strong> ${venue.type}</div>
            <div><i class="bi bi-people-fill festivo-accent-text me-2"></i><strong>Total Capacity:</strong> ${venue.capacity} Attendees</div>
            <div><i class="bi bi-geo-alt-fill festivo-accent-text me-2"></i><strong>District &amp; Transit:</strong> ${venue.district}</div>
            <div><i class="bi bi-qr-code-scan festivo-accent-text me-2"></i><strong>Gate Check-In:</strong> ${venue.gates}</div>
          </div>
          <a href="booking.html?event=${encodeURIComponent(venue.featuredEventId)}" class="btn-festivo btn-festivo--primary w-100">
            Reserve Pass for This Venue <i class="bi bi-arrow-right"></i>
          </a>
        </aside>
      </div>
    `;
  }

  const eventsMount = document.getElementById('venueDetailEventsMount');
  if (eventsMount) {
    const venueEvents = events.filter(e =>
      e.venue.toLowerCase() === venue.name.toLowerCase() || e.city === venue.city
    );
    const list = venueEvents.length ? venueEvents.slice(0, 6) : events.slice(0, 3);

    eventsMount.innerHTML = list.map(ev => `
      <article class="det-rel-card">
        <div class="det-rel-card__media">
          <img src="${ev.image}" alt="${ev.title}" loading="lazy">
          <span class="det-rel-card__badge">${ev.exploreCategory}</span>
        </div>
        <div class="det-rel-card__body">
          <div class="small fw-bold festivo-accent-text">${ev.fullDate} &middot; ${ev.time}</div>
          <h3 class="det-rel-card__title">${ev.title}</h3>
          <p class="small mb-3" style="color: var(--ink-secondary);">${ev.venue}, ${ev.city}</p>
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
