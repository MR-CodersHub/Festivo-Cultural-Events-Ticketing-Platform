/* ==========================================================================
   FESTIVO Performers Page Controller (performers.html)
   Links every performer's scheduled performance directly to event-details.html
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.FESTIVO_DATA;
  if (!data) return;

  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('performers');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initPerformersPage(data);
  initPerformersReveal();
});

function initPerformersPage(data) {
  const performers = data.performers || [];
  const tabsMount = document.getElementById('perfGroupTabsMount');
  const spotMount = document.getElementById('perfSpotlightMount');
  const gridMount = document.getElementById('perfGridMount');
  const countBadge = document.getElementById('perfCountBadge');
  if (!performers.length) return;

  if (countBadge) countBadge.textContent = String(performers.length);

  const groups = ['All', ...Array.from(new Set(performers.map(p => p.group)))];
  let activeGroup = 'All';
  let activeSpotId = performers[0].id;

  function render() {
    if (tabsMount) {
      tabsMount.innerHTML = groups.map(g => `
        <button type="button" class="perf-tab-pill ${g === activeGroup ? 'is-active' : ''}" data-perf-group="${g}">
          ${g === 'All' ? 'All Performers' : g}
        </button>
      `).join('');

      tabsMount.querySelectorAll('.perf-tab-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          activeGroup = btn.dataset.perfGroup;
          render();
        });
      });
    }

    const filtered = activeGroup === 'All' ? performers : performers.filter(p => p.group === activeGroup);
    if (!filtered.some(p => p.id === activeSpotId)) activeSpotId = filtered[0].id;
    const spot = filtered.find(p => p.id === activeSpotId) || performers[0];

    if (spotMount && spot) {
      spotMount.innerHTML = `
        <div class="perf-spotlight__media">
          <img src="${spot.image}" alt="${spot.name}">
        </div>
        <div>
          <div class="section-kicker">${spot.group} &middot; ${spot.city}</div>
          <h2 class="section-heading fs-1 mb-2">${spot.name}</h2>
          <div class="small fw-bold mb-3 festivo-accent-text">${spot.genre} &middot; ${spot.setInfo}</div>
          <p class="section-sub mb-4">${spot.bio}</p>
          <div class="d-flex flex-wrap gap-2">
            <a href="event-details.html?id=${encodeURIComponent(spot.eventId)}" class="btn-festivo btn-festivo--primary">
              View Event Details <i class="bi bi-arrow-right"></i>
            </a>
            <a href="booking.html?event=${encodeURIComponent(spot.eventId)}" class="btn-festivo btn-festivo--outline">Book Pass Now</a>
          </div>
        </div>
      `;
    }

    if (gridMount) {
      gridMount.innerHTML = filtered.map(p => `
        <article class="perf-card">
          <div class="perf-card__media">
            <img src="${p.image}" alt="${p.name}" loading="lazy">
            <span class="perf-card__tag">${p.city}</span>
          </div>
          <div class="perf-card__body">
            <span class="perf-card__genre">${p.genre}</span>
            <h3 class="perf-card__name">${p.name}</h3>
            <p class="perf-card__bio">${p.bio}</p>
            <div class="perf-card__set"><i class="bi bi-calendar-event festivo-accent-text me-1"></i>${p.setInfo}</div>
            <div class="mt-auto d-flex gap-2">
              <button type="button" class="btn-festivo btn-festivo--outline btn-sm flex-fill" data-spot-perf="${p.id}">
                Profile
              </button>
              <a href="event-details.html?id=${encodeURIComponent(p.eventId)}" class="btn-festivo btn-festivo--primary btn-sm">
                Event Details
              </a>
            </div>
          </div>
        </article>
      `).join('');

      gridMount.querySelectorAll('[data-spot-perf]').forEach(btn => {
        btn.addEventListener('click', () => {
          activeSpotId = btn.dataset.spotPerf;
          render();
          document.getElementById('performer-spotlight').scrollIntoView({ behavior: 'smooth' });
        });
      });
    }
  }

  render();
}

function initPerformersReveal() {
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
