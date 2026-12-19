/* ==========================================================================
   FESTIVO Dedicated Event Detail Page Controller (event-details.html)
   Active Navbar Item: Explore Events (events.html)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.FESTIVO_DATA;
  if (!data) return;

  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('events');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initEventDetailsPage(data);
});

function initEventDetailsPage(data) {
  const events = data.events || [];
  const venues = data.venues || [];
  const performers = data.performers || [];

  const params = new URLSearchParams(window.location.search);
  const reqId = params.get('id') || '';
  const ev = events.find(e => e.id === reqId) || events[0];
  if (!ev) return;

  document.title = `FESTIVO · ${ev.title} — Event Details`;

  const breadcrumbMount = document.getElementById('eventDetailBreadcrumb');
  if (breadcrumbMount) {
    breadcrumbMount.innerHTML = `
      <a href="index.html">Home</a>
      <i class="bi bi-chevron-right"></i>
      <a href="events.html" class="is-section">Explore Events</a>
      <i class="bi bi-chevron-right"></i>
      <span>${ev.title}</span>
    `;
  }

  const matchedVenue = venues.find(v =>
    v.name.toLowerCase() === ev.venue.toLowerCase() || v.city === ev.city
  ) || venues[0];

  const matchedPerformer = performers.find(p => p.eventId === ev.id) ||
    performers.find(p => p.city === ev.city) ||
    performers[0];

  const heroMount = document.getElementById('event-detail-hero');
  if (heroMount) {
    heroMount.innerHTML = `
      <div class="det-hero__banner">
        <img src="${ev.image}" alt="" class="det-hero__bg">
        <div class="det-hero__glow" aria-hidden="true"></div>

        <div class="det-hero__left">
          <a href="events.html" class="det-back-link">
            <i class="bi bi-arrow-left"></i> Back to Explore Events
          </a>
          <div class="det-badges">
            <span class="det-badge det-badge--ivory">${ev.exploreCategory || ev.category}</span>
            <span class="det-badge">${ev.status}</span>
            <span class="det-badge">${ev.eventType}</span>
          </div>
          <h1 class="det-hero__title">${ev.title}</h1>
          <p class="det-hero__desc">${ev.description}</p>

          <div class="det-hero__meta">
            <span><i class="bi bi-calendar3"></i> ${ev.fullDate}</span>
            <span><i class="bi bi-geo-alt-fill"></i> ${ev.venue}, ${ev.city}</span>
            <span><i class="bi bi-people-fill"></i> ${ev.registered.toLocaleString()} Confirmed</span>
          </div>

          <div class="det-countdown" aria-label="Event countdown">
            <div class="det-countdown__unit"><strong id="edDays">00</strong><span>Days</span></div>
            <div class="det-countdown__unit"><strong id="edHours">00</strong><span>Hours</span></div>
            <div class="det-countdown__unit"><strong id="edMins">00</strong><span>Mins</span></div>
            <div class="det-countdown__unit"><strong id="edSecs">00</strong><span>Secs</span></div>
          </div>

          <div class="d-flex flex-wrap gap-3">
            <a href="booking.html?event=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--ivory">
              ${ev.isFree ? 'Reserve Free Pass' : `Book Passes · ₹${ev.price}`} <i class="bi bi-arrow-right"></i>
            </a>
            ${matchedVenue ? `
              <a href="venue-details.html?id=${encodeURIComponent(matchedVenue.id)}" class="btn-festivo btn-festivo--outline-light">
                Inspect Venue <i class="bi bi-geo-alt"></i>
              </a>
            ` : ''}
          </div>
        </div>

        <div class="det-hero__right">
          <div class="det-hero__frame">
            <img src="${ev.image}" alt="${ev.title}">
            <div class="det-hero__frame-tag">
              <strong>${ev.isFree ? 'FREE' : `₹${ev.price}`}</strong> Entry Pass &middot; Closes ${ev.deadline}
            </div>
          </div>
        </div>
      </div>
    `;
    startCountdown(ev.isoDate);
  }

  /* 02. Overview & Host Venue */
  const overviewMount = document.getElementById('eventDetailOverviewMount');
  if (overviewMount) {
    overviewMount.innerHTML = `
      <div class="det-overview-grid">
        <div class="det-panel">
          <div class="section-kicker">Event Overview &amp; Experience</div>
          <h2 class="section-heading mb-3">About <span class="split-accent">${ev.title}</span></h2>
          <p class="section-sub mb-3">
            ${ev.description} Hosted at <strong>${ev.venue}</strong> in <strong>${ev.city}</strong>, this Season 2026 signature event welcomes attendees with express digital QR check-in, curated audio-visual staging, and live community moments.
          </p>

          <div class="det-highlights">
            <div class="det-hl-card">
              <h4>Schedule &amp; Doors</h4>
              <p>${ev.fullDate} · Doors open 45 mins before main curtain at ${ev.time}.</p>
            </div>
            <div class="det-hl-card">
              <h4>Pass Categories</h4>
              <p>General Admission (${ev.isFree ? 'Free' : `₹${ev.price}`}), VIP Bay, and All-Season Passes available.</p>
            </div>
            <div class="det-hl-card">
              <h4>Registration Cut-off</h4>
              <p>Online passes close on ${ev.deadline} with instant QR ticket issuance.</p>
            </div>
            <div class="det-hl-card">
              <h4>Format &amp; Discipline</h4>
              <p>${ev.eventType} under Festivo's ${ev.exploreCategory} showcase.</p>
            </div>
          </div>

          ${matchedPerformer ? `
            <div class="mt-4 pt-3 border-top" style="border-color: var(--border-subtle) !important;">
              <div class="section-kicker">Featured Performer Tie-In</div>
              <div class="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div class="d-flex align-items-center gap-3">
                  <img src="${matchedPerformer.image}" alt="${matchedPerformer.name}" style="width:64px; height:64px; border-radius:50%; object-fit:cover; border:2px solid #861657;">
                  <div>
                    <h3 class="h5 mb-0">${matchedPerformer.name}</h3>
                    <div class="small" style="color: var(--ink-secondary);">${matchedPerformer.genre} &middot; ${matchedPerformer.setInfo}</div>
                  </div>
                </div>
                <a href="performers.html" class="btn-festivo btn-festivo--outline btn-sm">
                  View Performers <i class="bi bi-arrow-right"></i>
                </a>
              </div>
            </div>
          ` : ''}
        </div>

        <aside class="det-panel">
          <div class="section-kicker">Host Venue &amp; Quick Pass</div>
          <h3 class="h4 mb-2">${matchedVenue ? matchedVenue.name : ev.venue}</h3>
          <p class="small mb-2" style="color: var(--ink-secondary);">
            ${matchedVenue ? `${matchedVenue.district} · Capacity ${matchedVenue.capacity}` : `${ev.venue}, ${ev.city}`}
          </p>
          ${matchedVenue ? `
            <div class="det-venue-mini">
              <img src="${matchedVenue.image}" alt="${matchedVenue.name}">
              <div class="det-venue-mini__body">
                <div class="d-flex flex-wrap gap-1 mb-3">
                  ${matchedVenue.facilities.map(f => `<span class="badge rounded-pill" style="background:var(--bg-surface); color:var(--ink-primary); border:1px solid var(--border-subtle);">${f}</span>`).join('')}
                </div>
                <div class="d-grid gap-2">
                  <a href="venue-details.html?id=${encodeURIComponent(matchedVenue.id)}" class="btn-festivo btn-festivo--outline btn-sm w-100">
                    Open Venue Detail Page <i class="bi bi-arrow-up-right"></i>
                  </a>
                  <a href="booking.html?event=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--primary btn-sm w-100">
                    Proceed to Booking <i class="bi bi-ticket-perforated-fill"></i>
                  </a>
                </div>
              </div>
            </div>
          ` : ''}
        </aside>
      </div>
    `;
  }

  /* 03. Evening Run-of-Show Timeline */
  const scheduleMount = document.getElementById('eventDetailScheduleMount');
  if (scheduleMount) {
    const [hr, min] = (ev.time || '18:00').split(':').map(n => parseInt(n, 10) || 0);
    const fmt = addMins => {
      const total = hr * 60 + min + addMins;
      const h = Math.floor((total % 1440) / 60);
      const m = total % 60;
      return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
    };

    const chapters = [
      { step: '01', time: fmt(-45), title: 'Gates & QR Check-In', desc: 'Express digital pass scanning, wristband issue, and courtyard craft kiosks open.' },
      { step: '02', time: fmt(0), title: 'Opening Act & Welcome', desc: `Stage lights up at ${ev.venue} with curated warm-up performers and host welcome.` },
      { step: '03', time: fmt(55), title: `${ev.title} Headline`, desc: `Core ${ev.exploreCategory} showcase, competitive highlights, and live stage sets.` },
      { step: '04', time: fmt(145), title: 'Encore & Artist Meetup', desc: 'Closing finale, audience applause reel, and lounge meet-and-greet zone.' }
    ];

    scheduleMount.innerHTML = chapters.map(ch => `
      <article class="det-timeline-card">
        <div class="det-timeline-card__top">
          <span class="det-timeline-card__step">${ch.step}</span>
          <span class="det-timeline-card__time"><i class="bi bi-clock me-1"></i>${ch.time}</span>
        </div>
        <h3>${ch.title}</h3>
        <p>${ch.desc}</p>
      </article>
    `).join('');
  }

  /* 04. Pass Tiers & Attendee Guidelines */
  const passesMount = document.getElementById('eventDetailPassesMount');
  if (passesMount) {
    const genPrice = ev.isFree ? 0 : ev.price;
    const vipPrice = ev.isFree ? 0 : Math.round(ev.price * 1.55);
    const allPrice = ev.isFree ? 0 : Math.round(ev.price * 2.1);

    passesMount.innerHTML = `
      <div class="sec-head-row">
        <div>
          <div class="section-kicker">Passes &amp; Entry Guide</div>
          <h2 class="section-heading">Pass Tiers <span class="split-accent">&amp; Know Before You Go</span></h2>
        </div>
        <a href="booking.html?event=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--primary btn-sm">
          Select Your Tier <i class="bi bi-arrow-right"></i>
        </a>
      </div>

      <div class="det-passes-grid mb-4">
        <article class="det-tier-card">
          <span class="det-tier-card__kicker">01 &middot; Standard Entry</span>
          <h3>General Admission</h3>
          <div class="det-tier-card__price">${genPrice === 0 ? 'FREE' : `₹${genPrice}`}</div>
          <p>Main floor &amp; open terrace seating with instant mobile QR code gate scanning.</p>
          <a href="booking.html?event=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--outline btn-sm w-100 mt-auto">Choose General</a>
        </article>
        <article class="det-tier-card det-tier-card--featured">
          <span class="det-tier-card__kicker">02 &middot; Most Popular</span>
          <h3>VIP Front Bay</h3>
          <div class="det-tier-card__price">${vipPrice === 0 ? 'FREE' : `₹${vipPrice}`}</div>
          <p>Priority gate lane, elevated stage-front viewing bay, and complimentary lounge refreshment pass.</p>
          <a href="booking.html?event=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--ivory btn-sm w-100 mt-auto">Choose VIP Bay</a>
        </article>
        <article class="det-tier-card">
          <span class="det-tier-card__kicker">03 &middot; Backstage</span>
          <h3>All-Season Access</h3>
          <div class="det-tier-card__price">${allPrice === 0 ? 'FREE' : `₹${allPrice}`}</div>
          <p>Curated soundcheck walkthrough, creator meetup lounge access, and multi-event pass wallet sync.</p>
          <a href="booking.html?event=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--outline btn-sm w-100 mt-auto">Choose All-Season</a>
        </article>
      </div>

      <div class="det-rules-strip">
        <div><i class="bi bi-qr-code-scan"></i> <strong>Digital QR Only:</strong> Carry your FST pass code on phone; no paper printouts needed.</div>
        <div><i class="bi bi-person-badge"></i> <strong>Valid Photo ID:</strong> Match pass holder name with college or government ID at gate.</div>
        <div><i class="bi bi-universal-access"></i> <strong>Accessible Seating:</strong> Step-free ramps &amp; dedicated crew support at ${ev.venue}.</div>
        <div><i class="bi bi-shield-check"></i> <strong>Support Desk:</strong> Changes or enquiries handled anytime via Festivo Contact.</div>
      </div>
    `;
  }

  /* 05. Organiser & Stage Atmosphere Banner */
  const communityMount = document.getElementById('eventDetailCommunityMount');
  if (communityMount) {
    communityMount.innerHTML = `
      <div class="det-community-banner">
        <div class="det-community-banner__media">
          <img src="assets/images/crowd-sunset.jpg" alt="Festival audience enjoying live performance at sunset" loading="lazy">
        </div>
        <div class="det-community-banner__body">
          <span class="det-badge mb-2" style="width:fit-content;">Live Season 2026 &middot; ${ev.city}</span>
          <h2>Ready to Be Part of <span class="split-accent--on-dark">${ev.title}?</span></h2>
          <p>
            Join ${ev.registered.toLocaleString()}+ confirmed festivalgoers heading to ${ev.venue}. Lock your pass before ${ev.deadline} or reach out for group student bookings.
          </p>
          <div class="d-flex flex-wrap gap-3">
            <a href="booking.html?event=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--ivory">
              Confirm Pass Now <i class="bi bi-arrow-right"></i>
            </a>
            <a href="contact.html" class="btn-festivo btn-festivo--outline-light">
              Group Enquiry
            </a>
          </div>
        </div>
      </div>
    `;
  }

  /* 06. Related Events */
  const relatedMount = document.getElementById('eventDetailRelatedMount');
  if (relatedMount) {
    const others = events.filter(x => x.id !== ev.id);
    const sameCat = others.filter(x => x.exploreCategory === ev.exploreCategory);
    const rest = others.filter(x => x.exploreCategory !== ev.exploreCategory);
    const picks = [...sameCat, ...rest].slice(0, 3);

    relatedMount.innerHTML = picks.map(item => `
      <article class="det-rel-card">
        <div class="det-rel-card__media">
          <img src="${item.image}" alt="${item.title}" loading="lazy">
          <span class="det-rel-card__badge">${item.exploreCategory}</span>
        </div>
        <div class="det-rel-card__body">
          <div class="small fw-bold festivo-accent-text">${item.fullDate}</div>
          <h3 class="det-rel-card__title">${item.title}</h3>
          <p class="small mb-3" style="color: var(--ink-secondary);">${item.venue}, ${item.city}</p>
          <div class="mt-auto d-flex gap-2">
            <a href="event-details.html?id=${encodeURIComponent(item.id)}" class="btn-festivo btn-festivo--outline btn-sm flex-fill">
              Event Details <i class="bi bi-arrow-right"></i>
            </a>
            <a href="booking.html?event=${encodeURIComponent(item.id)}" class="btn-festivo btn-festivo--primary btn-sm">
              ${item.isFree ? 'Free' : `₹${item.price}`}
            </a>
          </div>
        </div>
      </article>
    `).join('');
  }
}

function startCountdown(isoStr) {
  function tick() {
    const target = new Date(isoStr).getTime();
    const diff = Math.max(0, target - Date.now());
    const d = document.getElementById('edDays');
    const h = document.getElementById('edHours');
    const m = document.getElementById('edMins');
    const s = document.getElementById('edSecs');
    if (!d) return;
    d.textContent = String(Math.floor(diff / 86400000)).padStart(2, '0');
    h.textContent = String(Math.floor((diff / 3600000) % 24)).padStart(2, '0');
    m.textContent = String(Math.floor((diff / 60000) % 60)).padStart(2, '0');
    s.textContent = String(Math.floor((diff / 1000) % 60)).padStart(2, '0');
  }
  tick();
  setInterval(tick, 1000);
}
