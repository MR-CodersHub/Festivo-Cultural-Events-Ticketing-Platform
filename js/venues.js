/* ==========================================================================
   FESTIVO Venues Page Controller (venues.html)
   Every Inspect Venue button routes directly to venue-details.html?id=...
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.FESTIVO_DATA;
  if (!data) return;

  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('venues');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initVenuesPage(data);
  initVenuesReveal();
});

function initVenuesPage(data) {
  const venues = data.venues || [];
  const cityMount = document.getElementById('venCityFilterMount');
  const spotMount = document.getElementById('venSpotlightMount');
  const gridMount = document.getElementById('venuesGridMount');
  const countEl = document.getElementById('venTotalCount');
  const heroImg = document.getElementById('venHeroImg');
  const heroIdxEl = document.getElementById('venHeroIdx');
  const heroNameEl = document.getElementById('venHeroName');
  const heroMetaEl = document.getElementById('venHeroMeta');
  const heroLinkEl = document.getElementById('venHeroInspectLink');
  const prevHeroBtn = document.getElementById('venHeroPrevBtn');
  const nextHeroBtn = document.getElementById('venHeroNextBtn');
  if (!venues.length) return;

  if (countEl) countEl.textContent = String(venues.length);

  let heroSlideIdx = 0;

  function renderHeroCarousel() {
    const v = venues[heroSlideIdx];
    if (!v || !heroImg) return;
    heroImg.src = v.image;
    heroImg.alt = v.name;
    if (heroIdxEl) heroIdxEl.textContent = String(heroSlideIdx + 1).padStart(2, '0');
    if (heroNameEl) heroNameEl.textContent = v.name;
    if (heroMetaEl) heroMetaEl.textContent = `${v.city} · ${v.capacity} Capacity`;
    if (heroLinkEl) heroLinkEl.href = `venue-details.html?id=${encodeURIComponent(v.id)}`;
  }

  if (prevHeroBtn) {
    prevHeroBtn.addEventListener('click', e => {
      e.stopPropagation();
      heroSlideIdx = (heroSlideIdx - 1 + venues.length) % venues.length;
      renderHeroCarousel();
    });
  }

  if (nextHeroBtn) {
    nextHeroBtn.addEventListener('click', e => {
      e.stopPropagation();
      heroSlideIdx = (heroSlideIdx + 1) % venues.length;
      renderHeroCarousel();
    });
  }

  if (heroImg) {
    heroImg.style.cursor = 'pointer';
    heroImg.title = 'Click to view next verified live space';
    heroImg.addEventListener('click', () => {
      heroSlideIdx = (heroSlideIdx + 1) % venues.length;
      renderHeroCarousel();
    });
  }

  renderHeroCarousel();

  const cities = ['All', ...Array.from(new Set(venues.map(v => v.city)))];
  let activeCity = 'All';

  function render() {
    if (cityMount) {
      cityMount.innerHTML = cities.map(c => `
        <button type="button" class="ven-city-pill ${c === activeCity ? 'is-active' : ''}" data-ven-city="${c}">
          ${c === 'All' ? 'All Cities' : c}
        </button>
      `).join('');

      cityMount.querySelectorAll('.ven-city-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          activeCity = btn.dataset.venCity;
          render();
        });
      });
    }

    const filtered = activeCity === 'All' ? venues : venues.filter(v => v.city === activeCity);
    const spot = filtered[0] || venues[0];

    if (spotMount && spot) {
      spotMount.innerHTML = `
        <div class="ven-spotlight__media">
          <img src="${spot.image}" alt="${spot.name}">
          <div class="ven-cap-badge">
            <strong>${spot.capacity}</strong>
            <span>Capacity &middot; ${spot.gates}</span>
          </div>
        </div>
        <div>
          <div class="section-kicker">${spot.city} &middot; ${spot.type}</div>
          <h2 class="section-heading fs-1 mb-2">${spot.name}</h2>
          <div class="small fw-bold mb-3 festivo-accent-text">${spot.district}</div>
          <p class="section-sub mb-2">${spot.description}</p>
          <div class="ven-specs">
            ${spot.facilities.map(f => `<span class="ven-spec-tag"><i class="bi bi-check2 me-1"></i>${f}</span>`).join('')}
          </div>
          <div class="d-flex flex-wrap gap-2">
            <a href="venue-details.html?id=${encodeURIComponent(spot.id)}" class="btn-festivo btn-festivo--primary">
              Inspect Venue Details <i class="bi bi-arrow-right"></i>
            </a>
            <a href="booking.html?event=${encodeURIComponent(spot.featuredEventId)}" class="btn-festivo btn-festivo--outline">Book Featured Event</a>
          </div>
        </div>
      `;
    }

    if (gridMount) {
      gridMount.innerHTML = filtered.map(v => `
        <article class="ven-card">
          <div class="ven-card__media">
            <img src="${v.image}" alt="${v.name}" loading="lazy">
            <span class="ven-card__city">${v.city}</span>
            <span class="ven-card__cap">${v.capacity} Cap.</span>
          </div>
          <div class="ven-card__body">
            <span class="ven-card__type">${v.type}</span>
            <h3 class="ven-card__title">${v.name}</h3>
            <p class="ven-card__desc">${v.description}</p>
            <div class="mt-auto d-flex gap-2">
              <a href="venue-details.html?id=${encodeURIComponent(v.id)}" class="btn-festivo btn-festivo--outline btn-sm flex-fill">
                Inspect Venue <i class="bi bi-arrow-right"></i>
              </a>
              <a href="booking.html?event=${encodeURIComponent(v.featuredEventId)}" class="btn-festivo btn-festivo--primary btn-sm">
                Book
              </a>
            </div>
          </div>
        </article>
      `).join('');
    }
  }

  render();
}

function initVenuesReveal() {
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
