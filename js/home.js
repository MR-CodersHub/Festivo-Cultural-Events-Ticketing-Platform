/* ==========================================================================
   FESTIVO Homepage Interactivity & 10-Section Controllers
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.FESTIVO_DATA;
  if (!data) return;

  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('home');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initHeroInteractive();
  initCategoriesMosaic(data.categories, data.events);
  initSpotlightSection(data.events);
  initCalendarSection(data.events);
  initParticipateSection(data.involvement);
  initJourneySection(data.journeySteps);
  initMemoriesCollage(data.memories);
  initPlatformStats(data);
  initScrollReveal();
});

/* 01. Hero Interactive Featured Event & Vibe Switcher */
function initHeroInteractive() {
  const card = document.getElementById('heroFeaturedCard');
  const imgEl = document.getElementById('heroFeatImg');
  const titleEl = document.getElementById('heroFeatTitle');
  const dateEl = document.getElementById('heroFeatDate');
  const venueEl = document.getElementById('heroFeatVenue');
  const priceEl = document.getElementById('heroFeatPrice');
  const bookBtn = document.getElementById('heroFeatBtn');
  const prevBtn = document.getElementById('heroFeatPrev');
  const nextBtn = document.getElementById('heroFeatNext');
  const vibeBtns = document.querySelectorAll('.hero-vibe-btn');
  if (!card || !imgEl) return;

  const spotlights = [
    {
      id: 'music-fiesta',
      title: 'Music Fiesta 2026',
      date: 'Jan 24 – 26, 2026',
      venue: 'Chennai Convention Centre',
      price: '₹499',
      image: 'assets/images/arena-stage.jpg'
    },
    {
      id: 'lumina-lanterns',
      title: 'Lumina Cultural Lantern Gala',
      date: 'Mar 07, 2026',
      venue: 'Harborfront Promenade',
      price: '₹399',
      image: 'assets/images/cat-culture.jpg'
    },
    {
      id: 'natya-pulse',
      title: 'Natya & Rhythm Collective',
      date: 'Jan 31, 2026',
      venue: 'Kalakshetra Open Pavilion',
      price: '₹549',
      image: 'assets/images/cat-dance.jpg'
    },
    {
      id: 'afterglow-art',
      title: 'Afterglow Gallery Walk',
      date: 'Feb 22, 2026',
      venue: 'Foundry Modern Wing',
      price: '₹299',
      image: 'assets/images/exhibition-modern.jpg'
    }
  ];

  let idx = 0;

  function showSlide(nextIdx) {
    idx = (nextIdx + spotlights.length) % spotlights.length;
    const item = spotlights[idx];
    card.classList.add('is-swapping');

    setTimeout(() => {
      imgEl.src = item.image;
      imgEl.alt = item.title;
      titleEl.textContent = item.title;
      dateEl.textContent = item.date;
      venueEl.textContent = item.venue;
      priceEl.textContent = item.price;
      bookBtn.setAttribute('data-open-booking', item.id);
      card.classList.remove('is-swapping');
    }, 150);

    vibeBtns.forEach((b, i) => b.classList.toggle('is-active', i === idx));
  }

  vibeBtns.forEach(btn => {
    btn.addEventListener('click', () => showSlide(parseInt(btn.dataset.heroIdx, 10)));
  });

  if (prevBtn) prevBtn.addEventListener('click', () => showSlide(idx - 1));
  if (nextBtn) nextBtn.addEventListener('click', () => showSlide(idx + 1));
}

/* 02. Discover the World of Events — Asymmetric 6-Category Mosaic */
function initCategoriesMosaic(categories, events) {
  const mount = document.getElementById('categoriesMosaicMount');
  if (!mount) return;

  mount.innerHTML = categories.map(cat => {
    const count = events.filter(e => e.category === cat.id).length;
    return `
      <button type="button" class="cat-tile ${cat.span}" data-jump-cat="${cat.id}">
        <img src="${cat.image}" alt="${cat.title}" loading="lazy">
        <div class="cat-tile__scrim"></div>
        <div class="cat-tile__body">
          <span class="cat-tile__count">${count} ${count === 1 ? 'Event' : 'Events'}</span>
          <h3 class="cat-tile__title">${cat.title}</h3>
          <p class="cat-tile__sub">${cat.subtitle}</p>
        </div>
      </button>
    `;
  }).join('');

  mount.querySelectorAll('.cat-tile').forEach(tile => {
    tile.addEventListener('click', () => {
      const cat = tile.dataset.jumpCat;
      const filterBtn = document.querySelector(`.cal-cat-tab[data-cal-cat="${cat}"]`);
      if (filterBtn) filterBtn.click();
      const calEl = document.getElementById('calendar');
      if (calEl) calEl.scrollIntoView({ behavior: 'smooth' });
    });
  });
}

/* 03. The Events Everyone Is Talking About — Spotlight + Live Countdown + Previews */
function initSpotlightSection(events) {
  const mainMount = document.getElementById('spotlightMainMount');
  const railMount = document.getElementById('spotlightRailMount');
  if (!mainMount || !railMount || !events.length) return;

  let activeIdx = 0;
  let countdownTimer = null;

  function updateCountdown(isoStr) {
    const dEl = document.getElementById('cdDays');
    const hEl = document.getElementById('cdHours');
    const mEl = document.getElementById('cdMins');
    const sEl = document.getElementById('cdSecs');
    if (!dEl) return;

    const target = new Date(isoStr).getTime();
    const diff = Math.max(0, target - Date.now());
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    dEl.textContent = String(days).padStart(2, '0');
    hEl.textContent = String(hours).padStart(2, '0');
    mEl.textContent = String(mins).padStart(2, '0');
    sEl.textContent = String(secs).padStart(2, '0');
  }

  function render() {
    const ev = events[activeIdx];
    const previews = events.slice(0, 5);

    mainMount.innerHTML = `
      <article class="spotlight-main">
        <img src="${ev.image}" alt="${ev.title}" class="spotlight-main__img">
        <div class="spotlight-main__scrim"></div>
        <div class="spotlight-main__body">
          <div class="spotlight-badges">
            <span class="spotlight-badge">${ev.category}</span>
            <span class="spotlight-badge spotlight-badge--soft">${ev.fullDate} · ${ev.venue}</span>
          </div>
          <h3 class="spotlight-main__title">${ev.title}</h3>
          <p class="spotlight-main__desc">${ev.description}</p>

          <div class="countdown-bar" aria-label="Countdown to ${ev.title}">
            <div class="countdown-unit"><strong id="cdDays">00</strong><span>Days</span></div>
            <div class="countdown-unit"><strong id="cdHours">00</strong><span>Hours</span></div>
            <div class="countdown-unit"><strong id="cdMins">00</strong><span>Mins</span></div>
            <div class="countdown-unit"><strong id="cdSecs">00</strong><span>Secs</span></div>
          </div>

          <div class="d-flex flex-wrap gap-2">
            <a href="event-details.html?id=${encodeURIComponent(ev.id)}" class="btn-festivo btn-festivo--primary">
              Explore Event <i class="bi bi-arrow-right"></i>
            </a>
            <button type="button" class="btn-festivo btn-festivo--outline-light" data-open-booking="${ev.id}">
              Book · &#8377;${ev.price}
            </button>
          </div>
        </div>
      </article>
    `;

    railMount.innerHTML = previews.map((item, i) => `
      <button type="button" class="spotlight-preview ${i === activeIdx ? 'is-active' : ''}" data-spot-idx="${i}">
        <div class="spotlight-preview__thumb">
          <img src="${item.image}" alt="${item.title}" loading="lazy">
        </div>
        <div>
          <div class="spotlight-preview__meta">${item.dateLabel} · ${item.category}</div>
          <div class="spotlight-preview__title">${item.title}</div>
          <div class="spotlight-preview__venue">${item.venue}</div>
        </div>
        <i class="bi bi-arrow-up-right" style="color: var(--ink-muted);"></i>
      </button>
    `).join('');

    clearInterval(countdownTimer);
    updateCountdown(ev.isoDate);
    countdownTimer = setInterval(() => updateCountdown(ev.isoDate), 1000);

    railMount.querySelectorAll('.spotlight-preview').forEach(btn => {
      btn.addEventListener('click', () => {
        activeIdx = parseInt(btn.dataset.spotIdx, 10);
        render();
      });
    });
  }

  render();
}

/* 04. Your Next Celebration Starts Here — Interactive Monthly Event Calendar */
function initCalendarSection(events) {
  const monthMount = document.getElementById('calMonthTabs');
  const catMount = document.getElementById('calCatTabs');
  const datesMount = document.getElementById('calDatesStrip');
  const panelMount = document.getElementById('calSelectedPanel');
  if (!datesMount || !panelMount) return;

  const months = ['All', 'DEC', 'JAN', 'FEB', 'MAR', 'APR'];
  const cats = [
    'All',
    'Music & Singing',
    'Dance & Performance',
    'Cinema & Short Films',
    'Fashion & Lifestyle',
    'Art & Creativity',
    'Cultural Celebrations'
  ];

  let activeMonth = 'All';
  let activeCat = 'All';
  let selectedDateKey = `${events[0].month}-${events[0].day}`;

  function render() {
    monthMount.innerHTML = months.map(m => `
      <button type="button" class="pill-tab ${m === activeMonth ? 'is-active' : ''}" data-cal-month="${m}">
        ${m === 'All' ? 'All Months' : `${m} 2026`}
      </button>
    `).join('');

    catMount.innerHTML = cats.map(c => `
      <button type="button" class="pill-tab cal-cat-tab ${c === activeCat ? 'is-active' : ''}" data-cal-cat="${c}">
        ${c}
      </button>
    `).join('');

    const filtered = events.filter(e =>
      (activeMonth === 'All' || e.month === activeMonth) &&
      (activeCat === 'All' || e.category === activeCat)
    );

    if (!filtered.length) {
      datesMount.innerHTML = '';
      panelMount.innerHTML = `
        <div class="p-4 text-center w-100">
          <p class="mb-2 fw-semibold">No events scheduled for this exact month &amp; category filter.</p>
          <button type="button" class="btn-festivo btn-festivo--outline btn-sm" id="resetCalFiltersBtn">Show All Dates</button>
        </div>
      `;
      document.getElementById('resetCalFiltersBtn').addEventListener('click', () => {
        activeMonth = 'All';
        activeCat = 'All';
        render();
      });
    } else {
      // Group matching events by unique Month-Day so multiple events on the same date (e.g. JAN 24) display cleanly
      const dateGroupsMap = new Map();
      for (const ev of filtered) {
        const key = `${ev.month}-${ev.day}`;
        if (!dateGroupsMap.has(key)) {
          dateGroupsMap.set(key, { key, month: ev.month, day: ev.day, items: [] });
        }
        dateGroupsMap.get(key).items.push(ev);
      }
      const dateGroups = Array.from(dateGroupsMap.values());

      if (!dateGroupsMap.has(selectedDateKey)) {
        selectedDateKey = dateGroups[0].key;
      }

      datesMount.innerHTML = dateGroups.map(g => {
        const count = g.items.length;
        const primaryCat = g.items[0].category.split(' & ')[0];
        return `
          <button type="button" class="cal-date-pill ${g.key === selectedDateKey ? 'is-selected' : ''}" data-date-key="${g.key}">
            <span class="cal-date-pill__top">
              <span class="cal-date-pill__mon">${g.month}</span>
              ${count > 1 ? `<span class="cal-date-pill__multi">${count} Events</span>` : ''}
            </span>
            <span class="cal-date-pill__day">${g.day}</span>
            <span class="cal-date-pill__cat">${primaryCat}</span>
          </button>
        `;
      }).join('');

      const selectedGroup = dateGroupsMap.get(selectedDateKey) || dateGroups[0];
      const dayEvents = selectedGroup.items;

      panelMount.innerHTML = `
        <div class="cal-panel-header">
          <div>
            <span class="cal-panel-date-badge">${selectedGroup.month} ${selectedGroup.day}, 2026</span>
            <span class="cal-panel-sub">${dayEvents.length} ${dayEvents.length === 1 ? 'Event Scheduled' : 'Events Scheduled on This Date'}</span>
          </div>
          <a href="calendar.html?month=${selectedGroup.month}" class="cal-panel-all-link">
            Open Full Calendar Page <i class="bi bi-arrow-up-right"></i>
          </a>
        </div>
        <div class="cal-day-events ${dayEvents.length > 1 ? 'is-multi' : ''}">
          ${dayEvents.map(activeEv => `
            <article class="cal-event-card">
              <div class="cal-selected-panel__media">
                <img src="${activeEv.image}" alt="${activeEv.title}" loading="lazy">
                <span class="cal-event-card__time"><i class="bi bi-clock"></i> ${activeEv.time}</span>
              </div>
              <div class="cal-event-card__body">
                <div class="section-kicker">${activeEv.category} &middot; ${activeEv.fullDate}</div>
                <h3 class="cal-event-card__title">${activeEv.title}</h3>
                <p class="cal-event-card__desc">${activeEv.description}</p>
                <div class="cal-event-card__meta">
                  <span><i class="bi bi-geo-alt-fill festivo-accent-text"></i> ${activeEv.venue}, ${activeEv.city}</span>
                  <span><i class="bi bi-people-fill festivo-accent-text"></i> ${activeEv.registered} Registered</span>
                </div>
                <div class="cal-event-card__foot">
                  <button type="button" class="btn-festivo btn-festivo--primary btn-sm" data-open-booking="${activeEv.id}">
                    Book Passes &middot; &#8377;${activeEv.price} <i class="bi bi-arrow-right"></i>
                  </button>
                </div>
              </div>
            </article>
          `).join('')}
        </div>
      `;

      datesMount.querySelectorAll('.cal-date-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          selectedDateKey = btn.dataset.dateKey;
          render();
        });
      });
    }

    monthMount.querySelectorAll('[data-cal-month]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeMonth = btn.dataset.calMonth;
        render();
      });
    });

    catMount.querySelectorAll('[data-cal-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.calCat;
        render();
      });
    });
  }

  render();
}

/* 05. More Than Just an Audience — Uniform Baseline 4-Part Creative Cards */
function initParticipateSection(items) {
  const mount = document.getElementById('participateMount');
  if (!mount) return;

  mount.innerHTML = items.map(item => `
    <article class="participate-item">
      <div class="participate-item__media">
        <img src="${item.image}" alt="${item.title}" loading="lazy">
        <span class="participate-item__num">${item.num}</span>
      </div>
      <div class="participate-item__body">
        <h3 class="participate-item__title">${item.title}</h3>
        <p class="participate-item__desc">${item.desc}</p>
        <div class="participate-item__foot">
          ${item.href ? `
            <a href="${item.href}" class="participate-item__link">
              <span>${item.cta}</span> <i class="bi bi-arrow-right"></i>
            </a>
          ` : item.modal ? `
            <button type="button" class="participate-item__link" data-modal-action="${item.modal}">
              <span>${item.cta}</span> <i class="bi bi-arrow-right"></i>
            </button>
          ` : `
            <button type="button" class="participate-item__link" data-open-booking="natya-pulse">
              <span>${item.cta}</span> <i class="bi bi-arrow-right"></i>
            </button>
          `}
        </div>
      </div>
    </article>
  `).join('');
}

/* 06. The Festivo Experience — Animated Interactive 4-Stage Walkthrough */
function initJourneySection(steps) {
  const mount = document.getElementById('journeyStepsMount');
  const detailMount = document.getElementById('journeyDetailMount');
  if (!mount || !steps.length) return;

  let activeIdx = 0;
  let autoTimer = null;
  let isPaused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function render() {
    mount.innerHTML = steps.map((s, idx) => `
      <button type="button" class="journey-step ${idx === activeIdx ? 'is-active' : ''} ${idx < activeIdx ? 'is-done' : ''}" data-j-idx="${idx}" aria-pressed="${idx === activeIdx}">
        <div class="journey-step__node-wrap">
          <span class="journey-step__pulse" aria-hidden="true"></span>
          <div class="journey-step__node">
            <i class="bi ${s.icon}"></i>
          </div>
          <span class="journey-step__num">${s.num}</span>
        </div>
        <h3 class="journey-step__title">${s.title}</h3>
        <p class="journey-step__tagline">${s.tagline}</p>
        <p class="journey-step__desc">${s.desc}</p>
      </button>
    `).join('');

    if (detailMount) {
      const cur = steps[activeIdx];
      const pct = ((activeIdx + 1) / steps.length) * 100;
      const ctaHtml = cur.ctaHref
        ? `<a href="${cur.ctaHref}" class="btn-festivo btn-festivo--primary btn-sm">${cur.ctaLabel} <i class="bi bi-arrow-right"></i></a>`
        : cur.ctaAction === 'bookings'
          ? `<button type="button" class="btn-festivo btn-festivo--primary btn-sm" id="journeyBookingsTrigger">${cur.ctaLabel} <i class="bi bi-arrow-right"></i></button>`
          : `<button type="button" class="btn-festivo btn-festivo--primary btn-sm" data-modal-action="${cur.ctaModal}">${cur.ctaLabel} <i class="bi bi-arrow-right"></i></button>`;

      detailMount.innerHTML = `
        <div class="journey-detail__progress">
          <div class="journey-detail__bar" style="width: ${pct}%;"></div>
        </div>
        <div class="journey-detail__inner">
          <div class="journey-detail__badge">
            <i class="bi ${cur.icon}"></i>
            <span>Stage ${cur.num} of 0${steps.length} &middot; ${cur.title}</span>
          </div>
          <p class="journey-detail__copy">${cur.detail}</p>
          <div class="journey-detail__actions">
            ${ctaHtml}
            <button type="button" class="btn-festivo btn-festivo--outline btn-sm" id="journeyNextStepBtn">
              Next Step <i class="bi bi-chevron-right"></i>
            </button>
          </div>
        </div>
      `;

      const bookTrig = document.getElementById('journeyBookingsTrigger');
      if (bookTrig && window.FestivoComponents) {
        bookTrig.addEventListener('click', () => window.FestivoComponents.openMyBookings());
      }

      const nextBtn = document.getElementById('journeyNextStepBtn');
      if (nextBtn) {
        nextBtn.addEventListener('click', () => {
          activeIdx = (activeIdx + 1) % steps.length;
          isPaused = true;
          clearInterval(autoTimer);
          render();
        });
      }
    }

    mount.querySelectorAll('.journey-step').forEach(node => {
      node.addEventListener('click', () => {
        activeIdx = parseInt(node.dataset.jIdx, 10);
        isPaused = true;
        clearInterval(autoTimer);
        render();
      });
    });
  }

  render();

  if (!isPaused) {
    autoTimer = setInterval(() => {
      if (!isPaused) {
        activeIdx = (activeIdx + 1) % steps.length;
        render();
      }
    }, 4200);
  }
}

/* 07. Moments Worth Remembering — Irregular Photo Collage */
function initMemoriesCollage(memories) {
  const mount = document.getElementById('memoriesCollageMount');
  if (!mount) return;

  mount.innerHTML = memories.map(m => `
    <figure class="mem-tile ${m.tileClass} mb-0">
      <img src="${m.image}" alt="${m.title}" loading="lazy">
      <figcaption class="mem-tile__cap">
        <div class="mem-tile__tag">${m.tag}</div>
        <h3 class="mem-tile__title">${m.title}</h3>
      </figcaption>
    </figure>
  `).join('');
}

/* 08. Numbers Behind the Celebration — Redesigned Bento Metrics + Count-Up */
function initPlatformStats(data) {
  const mount = document.getElementById('platformStatsMount');
  const summaryMount = document.getElementById('platformSummaryBarMount');
  if (!mount) return;

  const eventsHosted = data.events.length;
  const activeParticipants = data.events.reduce((sum, ev) => sum + (ev.registered || 0), 0);
  const creativeCategories = data.categories.length;
  const communitiesCount = data.communities.length;
  const uniqueCities = Array.from(new Set(data.events.map(e => e.city)));

  const stats = [
    {
      num: eventsHosted,
      suffix: '+',
      icon: 'bi-calendar2-check-fill',
      tag: 'Season 2026',
      label: 'Events Hosted',
      sub: 'Across concerts, dance, film, art & fests'
    },
    {
      num: activeParticipants,
      suffix: '',
      icon: 'bi-people-fill',
      tag: 'Verified Passes',
      label: 'Active Participants',
      sub: 'Confirmed festivalgoers in active lineup'
    },
    {
      num: creativeCategories,
      suffix: '',
      icon: 'bi-grid-3x3-gap-fill',
      tag: 'Disciplines',
      label: 'Creative Categories',
      sub: 'Curated cultural worlds in one platform'
    },
    {
      num: communitiesCount,
      suffix: '',
      icon: 'bi-stars',
      tag: 'Collectives',
      label: 'Organizing Communities',
      sub: 'Partner guilds powering live stages'
    }
  ];

  mount.innerHTML = stats.map((st, idx) => `
    <article class="stat-tile">
      <div class="stat-tile__head">
        <span class="stat-tile__icon"><i class="bi ${st.icon}"></i></span>
        <span class="stat-tile__tag">0${idx + 1} &middot; ${st.tag}</span>
      </div>
      <div class="stat-tile__num" data-count-target="${st.num}" data-count-suffix="${st.suffix}">
        ${st.num.toLocaleString()}${st.suffix}
      </div>
      <div class="stat-tile__lbl">${st.label}</div>
      <p class="stat-tile__sub">${st.sub}</p>
    </article>
  `).join('');

  if (summaryMount) {
    summaryMount.innerHTML = `
      <div class="stats-summary__cities">
        <span class="stats-summary__dot"></span>
        <strong>Live Across ${uniqueCities.length} Cities:</strong>
        <span>${uniqueCities.join(' · ')}</span>
      </div>
      <a href="calendar.html" class="stats-summary__link">
        Browse Full Schedule <i class="bi bi-arrow-right"></i>
      </a>
    `;
  }

  // Smooth count-up animation when stats enter view
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    let animated = false;
    const obs = new IntersectionObserver(entries => {
      if (animated || !entries.some(e => e.isIntersecting)) return;
      animated = true;
      mount.querySelectorAll('.stat-tile__num').forEach(el => {
        const target = parseInt(el.dataset.countTarget, 10);
        const suffix = el.dataset.countSuffix || '';
        const duration = 900;
        const start = performance.now();
        function frame(now) {
          const t = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * eased).toLocaleString() + suffix;
          if (t < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
      obs.disconnect();
    }, { threshold: 0.25 });
    obs.observe(mount);
  }
}

/* Scroll Reveal */
function initScrollReveal() {
  const targets = document.querySelectorAll('.reveal');
  if (!targets.length) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('is-visible'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -24px 0px' });

  targets.forEach(el => observer.observe(el));
}
