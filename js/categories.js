/* ==========================================================================
   FESTIVO Categories Magazine Page Controller (categories.html)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.FESTIVO_DATA;
  if (!data) return;

  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('categories');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initCategoriesPage(data);
  initCategoriesReveal();
});

function initCategoriesPage(data) {
  const categories = data.exploreCategories || [];
  const events = data.events || [];

  const getLabel = c => c.displayTitle || c.title;
  const detailUrl = c => `category-details.html?cat=${encodeURIComponent(c.id)}`;

  /* 01. Hero Quick Links & Search */
  const heroLinksMount = document.getElementById('heroQuickCatsMount');
  const catSearchForm = document.getElementById('catSearchForm');
  const catSearchInput = document.getElementById('catSearchInput');

  if (heroLinksMount) {
    heroLinksMount.innerHTML = categories.map(c => `
      <a href="${detailUrl(c)}" class="cat-quick-link">${getLabel(c)}</a>
    `).join('');
  }

  let searchQuery = '';

  /* 02. Discover All Categories — Asymmetric Magazine Spread */
  function renderMagazineGrid() {
    const mount = document.getElementById('magCategoriesMount');
    if (!mount) return;

    const q = searchQuery.trim().toLowerCase();
    const list = categories.filter(c => {
      if (!q) return true;
      return getLabel(c).toLowerCase().includes(q) ||
        c.tagline.toLowerCase().includes(q) ||
        (c.formats || []).some(f => f.toLowerCase().includes(q));
    });

    if (!list.length) {
      mount.innerHTML = `
        <div class="mag-empty">
          <h3 class="h4 mb-2">No categories matched "${searchQuery}"</h3>
          <button type="button" class="btn-festivo btn-festivo--primary btn-sm" id="resetCatSearchBtn">Show All 8 Categories</button>
        </div>
      `;
      document.getElementById('resetCatSearchBtn').addEventListener('click', () => {
        searchQuery = '';
        if (catSearchInput) catSearchInput.value = '';
        renderMagazineGrid();
      });
      return;
    }

    mount.innerHTML = list.map(c => {
      const catEvents = events.filter(e => e.exploreCategory === c.id);
      return `
        <a href="${detailUrl(c)}" class="mag-tile">
          <img src="${c.image}" alt="${getLabel(c)}" loading="lazy">
          <div class="mag-tile__scrim"></div>
          <div class="mag-tile__top">
            <span class="mag-tile__count">${catEvents.length} ${catEvents.length === 1 ? 'Event' : 'Events'}</span>
            <span class="mag-tile__arrow"><i class="bi bi-arrow-up-right"></i></span>
          </div>
          <div class="mag-tile__body">
            <h3 class="mag-tile__title">${getLabel(c)}</h3>
            <p class="mag-tile__sub">${c.tagline}</p>
          </div>
        </a>
      `;
    }).join('');
  }

  renderMagazineGrid();

  if (catSearchForm && catSearchInput) {
    catSearchForm.addEventListener('submit', e => {
      e.preventDefault();
      searchQuery = catSearchInput.value;
      renderMagazineGrid();
      document.getElementById('discover-categories').scrollIntoView({ behavior: 'smooth' });
    });
    catSearchInput.addEventListener('input', () => {
      searchQuery = catSearchInput.value;
      renderMagazineGrid();
    });
  }

  /* 03. Popular Right Now — Top 3 Ranked by Actual Registered Attendees */
  const popularMount = document.getElementById('popularSpreadMount');
  if (popularMount) {
    const ranked = categories
      .map(c => {
        const list = events.filter(e => e.exploreCategory === c.id);
        const totalReg = list.reduce((s, e) => s + (e.registered || 0), 0);
        return { ...c, totalReg, eventCount: list.length };
      })
      .sort((a, b) => b.totalReg - a.totalReg)
      .slice(0, 3);

    const [top, second, third] = ranked;
    popularMount.innerHTML = `
      <article class="pop-lead">
        <img src="${top.image}" alt="${getLabel(top)}" loading="lazy">
        <div class="pop-lead__scrim"></div>
        <div class="pop-lead__body">
          <span class="pop-pill">${top.popularBadge} &middot; ${top.totalReg.toLocaleString()} Registered</span>
          <h3 class="pop-lead__title">${getLabel(top)}</h3>
          <p class="pop-lead__desc">${top.detailDesc}</p>
          <a href="${detailUrl(top)}" class="btn-festivo btn-festivo--ivory btn-sm">
            Explore Category <i class="bi bi-arrow-right"></i>
          </a>
        </div>
      </article>

      <div class="pop-side-stack">
        ${[second, third].map(item => `
          <article class="pop-mini">
            <img src="${item.image}" alt="${getLabel(item)}" class="pop-mini__img" loading="lazy">
            <div class="pop-mini__body">
              <span class="pop-mini__stat">${item.popularBadge} &middot; ${item.totalReg.toLocaleString()} Attendees</span>
              <h3 class="pop-mini__title">${getLabel(item)}</h3>
              <p class="pop-mini__sub">${item.tagline}</p>
              <a href="${detailUrl(item)}" class="pop-mini__link">
                Explore Category <i class="bi bi-arrow-right"></i>
              </a>
            </div>
          </article>
        `).join('')}
      </div>
    `;
  }

  /* 04. Find Your Kind of Experience — Interest Selector */
  const interestPillsMount = document.getElementById('interestPillsMount');
  const interestResultsMount = document.getElementById('interestResultsMount');
  const allInterests = [
    { name: 'Performing Arts', icon: 'bi-mic-fill' },
    { name: 'Creative Arts', icon: 'bi-palette-fill' },
    { name: 'Entertainment', icon: 'bi-stars' },
    { name: 'Technology', icon: 'bi-cpu-fill' },
    { name: 'Competitions', icon: 'bi-trophy-fill' },
    { name: 'Cultural Activities', icon: 'bi-brightness-high-fill' }
  ];
  let selectedInterest = 'Performing Arts';

  function renderInterestDiscovery() {
    if (!interestPillsMount || !interestResultsMount) return;

    interestPillsMount.innerHTML = allInterests.map(it => `
      <button type="button" class="interest-pill ${it.name === selectedInterest ? 'is-active' : ''}" data-interest="${it.name}">
        <i class="bi ${it.icon}"></i> ${it.name}
      </button>
    `).join('');

    const matches = categories.filter(c => (c.interests || []).includes(selectedInterest));
    interestResultsMount.innerHTML = matches.map(c => {
      const evCount = events.filter(e => e.exploreCategory === c.id).length;
      return `
        <a href="${detailUrl(c)}" class="interest-match-card">
          <div class="interest-match-card__thumb">
            <img src="${c.image}" alt="${getLabel(c)}" loading="lazy">
          </div>
          <div class="interest-match-card__body">
            <div class="interest-match-card__meta">${evCount} ${evCount === 1 ? 'Event' : 'Events'} &middot; ${c.popularBadge}</div>
            <h3 class="interest-match-card__title">${getLabel(c)}</h3>
            <p class="interest-match-card__formats">${(c.formats || []).slice(0, 3).join(' &middot; ')}</p>
          </div>
          <span class="interest-match-card__cta">Explore <i class="bi bi-arrow-right"></i></span>
        </a>
      `;
    }).join('');

    interestPillsMount.querySelectorAll('.interest-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedInterest = btn.dataset.interest;
        renderInterestDiscovery();
      });
    });
  }

  renderInterestDiscovery();

  /* 05. Events Across Every Category — Horizontal Editorial Rails */
  const showcaseMount = document.getElementById('categoryShowcaseMount');
  if (showcaseMount) {
    const railCategoryIds = ['Music & Singing', 'Dance', 'Cultural Events', 'Technical Events'];
    const rails = railCategoryIds.map(id => categories.find(c => c.id === id)).filter(Boolean);

    showcaseMount.innerHTML = rails.map(cat => {
      const catEvents = events.filter(e => e.exploreCategory === cat.id).slice(0, 3);
      return `
        <div class="showcase-rail-row">
          <div class="showcase-rail-info">
            <span class="showcase-rail-info__kicker">${cat.popularBadge}</span>
            <h3 class="showcase-rail-info__title">${getLabel(cat)}</h3>
            <ul class="showcase-rail-info__formats">
              ${(cat.formats || []).slice(0, 3).map(f => `<li><i class="bi bi-check2"></i> ${f}</li>`).join('')}
            </ul>
            <a href="${detailUrl(cat)}" class="btn-festivo btn-festivo--primary btn-sm">
              Explore Category <i class="bi bi-arrow-right"></i>
            </a>
          </div>

          <div class="showcase-rail-cards">
            ${catEvents.map(ev => `
              <article class="rail-ev-card">
                <div class="rail-ev-card__img">
                  <img src="${ev.image}" alt="${ev.title}" loading="lazy">
                  <span class="rail-ev-card__price">${ev.isFree ? 'Free' : `&#8377;${ev.price}`}</span>
                </div>
                <div class="rail-ev-card__body">
                  <div class="rail-ev-card__date">${ev.fullDate}</div>
                  <h4 class="rail-ev-card__title">${ev.title}</h4>
                  <div class="rail-ev-card__venue">${ev.venue}, ${ev.city}</div>
                  <div class="mt-auto d-flex gap-2">
                    <a href="event-details.html?id=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--outline btn-sm flex-fill">
                      Details
                    </a>
                    <a href="booking.html?event=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--primary btn-sm">
                      ${ev.isFree ? 'Free' : 'Book'}
                    </a>
                  </div>
                </div>
              </article>
            `).join('')}
          </div>
        </div>
      `;
    }).join('');
  }

  /* 06. Featured Category of the Month (Dance & Performance Spotlight) */
  const featuredMount = document.getElementById('featuredCategoryMount');
  if (featuredMount) {
    const featCat = categories.find(c => c.id === 'Dance') || categories[1];
    featuredMount.innerHTML = `
      <div class="featured-month__media">
        <img src="${featCat.image}" alt="${getLabel(featCat)}" loading="lazy">
        <span class="featured-month__pill">Featured Category of the Month</span>
      </div>
      <div class="featured-month__body">
        <div class="section-kicker">Season Spotlight Discipline</div>
        <h2 class="section-heading mb-3">${getLabel(featCat)}</h2>
        <p class="section-sub mb-4">${featCat.detailDesc}</p>
        <div class="featured-month__formats">
          ${(featCat.formats || []).map(f => `<span class="format-tag">${f}</span>`).join('')}
        </div>
        <a href="${detailUrl(featCat)}" class="btn-festivo btn-festivo--primary">
          Explore This Category <i class="bi bi-arrow-right"></i>
        </a>
      </div>
    `;
  }

  /* 07. From Every Talent to Every Stage — Storytelling Flow */
  const talentMount = document.getElementById('talentToStageMount');
  if (talentMount) {
    const stories = [
      {
        num: '01',
        talent: 'Photography & Visual Art',
        arrowTarget: 'Curated Exhibitions',
        catId: 'Art & Photography',
        image: 'assets/images/exhibition-modern.jpg'
      },
      {
        num: '02',
        talent: 'Singing & Songwriting',
        arrowTarget: 'Music Competitions',
        catId: 'Music & Singing',
        image: 'assets/images/cat-music.jpg'
      },
      {
        num: '03',
        talent: 'Classical & Western Dance',
        arrowTarget: 'Live Stage Performances',
        catId: 'Dance',
        image: 'assets/images/cat-dance.jpg'
      },
      {
        num: '04',
        talent: 'Filmmaking & Storytelling',
        arrowTarget: 'Short-Film Festivals',
        catId: 'Cinema & Short Films',
        image: 'assets/images/cat-cinema.jpg'
      }
    ];

    talentMount.innerHTML = stories.map(st => `
      <a href="category-details.html?cat=${encodeURIComponent(st.catId)}" class="talent-step">
        <div class="talent-step__media">
          <img src="${st.image}" alt="${st.talent} becoming ${st.arrowTarget}" loading="lazy">
          <span class="talent-step__num">${st.num}</span>
        </div>
        <div class="talent-step__flow">
          <span class="talent-step__from">${st.talent}</span>
          <i class="bi bi-arrow-down"></i>
          <h3 class="talent-step__to">${st.arrowTarget}</h3>
        </div>
      </a>
    `).join('');
  }
}

function initCategoriesReveal() {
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
