/* ==========================================================================
   FESTIVO About Us Page Interactivity & Redesigned Storytelling Sections
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  const data = window.FESTIVO_DATA || { events: [], categories: [], communities: [] };

  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('about');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initExpressionsStage();
  initPrinciplesSequence();
  initPeopleShowcase();
  initAboutJourney();
  initAboutImpact(data);
  initAboutReveal();
});

/* 03. One Platform. Endless Expressions. — Overlapping Natural-Color Human Collage */
function initExpressionsStage() {
  const mount = document.getElementById('expressionsStageMount');
  if (!mount) return;

  const expressions = [
    {
      num: '01',
      title: 'Singing & Live Music',
      note: 'Full-band anthems, indie guitar sets & heartfelt vocals under warm live stage lights.',
      spanClass: 'exp-card--hero-left',
      image: 'assets/images/cat-music.jpg'
    },
    {
      num: '02',
      title: 'Classical & Western Dance',
      note: 'Classical ensembles, contemporary rhythm & kinetic stage battles in motion.',
      spanClass: 'exp-card--mid-top',
      image: 'assets/images/cat-dance.jpg'
    },
    {
      num: '03',
      title: 'Theatre & Drama',
      note: 'Expressive stage storytelling, original scripts & live theatrical dialogue.',
      spanClass: 'exp-card--right-tall',
      image: 'assets/images/about-theatre.jpg'
    },
    {
      num: '04',
      title: 'Cinema & Short Films',
      note: 'Open-air twilight screenings, indie debuts & candid director conversations.',
      spanClass: 'exp-card--mid-bot',
      image: 'assets/images/cat-cinema.jpg'
    },
    {
      num: '05',
      title: 'Fashion & Lifestyle',
      note: 'Curated campus runways, slow textiles & independent stylist capsules.',
      spanClass: 'exp-card--bottom-wide',
      image: 'assets/images/cat-fashion.jpg'
    },
    {
      num: '06',
      title: 'Art & Creative Competitions',
      note: 'Daylight easel sprints, vibrant open-air murals & hands-on maker studios.',
      spanClass: 'exp-card--bottom-side',
      image: 'assets/images/about-art-outdoor.jpg'
    }
  ];

  mount.innerHTML = expressions.map(item => `
    <article class="exp-card ${item.spanClass}">
      <div class="exp-card__media">
        <img src="${item.image}" alt="${item.title}" loading="lazy">
      </div>
      <div class="exp-card__caption">
        <span class="exp-card__num">${item.num}</span>
        <h3 class="exp-card__title">${item.title}</h3>
        <p class="exp-card__note">${item.note}</p>
      </div>
    </article>
  `).join('');
}

/* 04. What Makes Festivo Different? — Dual-Tone Numbered Sequence */
function initPrinciplesSequence() {
  const mount = document.getElementById('principlesMount');
  if (!mount) return;

  const principles = [
    {
      num: '01',
      titleHead: 'Discover',
      titleAccent: 'Easily',
      copy: 'Find events that match your interests — filtered clearly by creative discipline, city, and live schedule.',
      svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <circle cx="22" cy="22" r="14" stroke="currentColor" stroke-width="2.2"/>
              <path d="M32 32L42 42" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
              <polygon points="22,14 25,22 22,30 19,22" fill="currentColor" opacity="0.45"/>
            </svg>`
    },
    {
      num: '02',
      titleHead: 'Participate',
      titleAccent: 'Freely',
      copy: 'Register and become part of celebrations — step onto open stages or reserve seats in seconds.',
      svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <path d="M10 34C10 25.163 16.268 18 24 18C31.732 18 38 25.163 38 34" stroke="currentColor" stroke-width="2.2"/>
              <circle cx="24" cy="11" r="4" fill="currentColor" opacity="0.5"/>
              <path d="M14 38H34" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
            </svg>`
    },
    {
      num: '03',
      titleHead: 'Organise',
      titleAccent: 'Confidently',
      copy: 'Manage events through one platform — launch ticketing, schedules, and registration tracking cleanly.',
      svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <rect x="8" y="10" width="32" height="28" rx="6" stroke="currentColor" stroke-width="2.2"/>
              <path d="M16 10V6M32 10V6M8 19H40" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
              <path d="M18 28L22 32L31 23" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>`
    },
    {
      num: '04',
      titleHead: 'Celebrate',
      titleAccent: 'Together',
      copy: 'Connect people through shared experiences — uniting audiences, performers, and volunteers in real spaces.',
      svg: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
              <circle cx="18" cy="24" r="10" stroke="currentColor" stroke-width="2.2"/>
              <circle cx="30" cy="24" r="10" stroke="currentColor" stroke-width="2.2" opacity="0.65"/>
              <circle cx="24" cy="24" r="3" fill="currentColor"/>
            </svg>`
    }
  ];

  mount.innerHTML = principles.map((p, idx) => `
    <article class="principle-tile ${idx % 2 === 1 ? 'is-alt' : ''}">
      <div class="principle-tile__head">
        <span class="principle-tile__num">${p.num}</span>
        <div class="principle-tile__illus">${p.svg}</div>
      </div>
      <div class="principle-tile__body">
        <h3 class="principle-tile__title">${p.titleHead} <span class="split-accent">${p.titleAccent}</span></h3>
        <p class="principle-tile__copy">${p.copy}</p>
      </div>
    </article>
  `).join('');
}

/* 06. The People Behind Every Celebration — REDESIGNED Panoramic Pass Deck */
function initPeopleShowcase() {
  const mount = document.getElementById('peopleShowcaseMount');
  if (!mount) return;

  const people = [
    {
      num: '01',
      role: 'Event Organisers',
      subtitle: 'Architects of Culture',
      quote: 'From soundcheck blueprints to closing curfews, organisers turn empty grounds into unforgettable worlds.',
      detail: 'Cultural coordinators, student council producers, and festival curators who rely on Festivo to align venues, stages, and registrations effortlessly.',
      stat: '6 Partner Collectives',
      ctaText: 'Launch Your Event',
      ctaHref: 'contact.html',
      image: 'assets/images/backstage-rehearsal.jpg'
    },
    {
      num: '02',
      role: 'Performers & Artists',
      subtitle: 'Voices That Move the Room',
      quote: 'Every spotlight becomes meaningful when the room leans in for the very first chord or choreography cue.',
      detail: 'Vocalists, classical dancers, theatre troupes, synth bands, and visual creators bringing raw craft to Festivo live stages across 5 cities.',
      stat: 'Music · Dance · Drama · Art',
      ctaText: 'Meet Featured Artists',
      ctaHref: 'performers.html',
      image: 'assets/images/perf-drums.jpg'
    },
    {
      num: '03',
      role: 'Participants',
      subtitle: 'Competitors & Dreamers',
      quote: 'Stepping onto a competition floor with teammates and rivals creates confidence that lasts far beyond results day.',
      detail: 'Young creators entering solo vocal battles, short-film screenings, runway showcases, and outdoor painting challenges in every city edition.',
      stat: 'Open Competition Tracks',
      ctaText: 'Browse Categories',
      ctaHref: 'categories.html',
      image: 'assets/images/about-art-outdoor.jpg'
    },
    {
      num: '04',
      role: 'Volunteers',
      subtitle: 'The Heartbeat Backstage',
      quote: 'Warm welcomes at the entrance, radios backstage, and tireless smiles keep thousands moving effortlessly.',
      detail: 'On-ground hospitality teams, stage hands, and check-in leads ensuring every artist and attendee feels supported from entry to encore.',
      stat: 'On-Ground Crew Network',
      ctaText: 'Join Crew Network',
      ctaHref: 'contact.html',
      image: 'assets/images/about-volunteers.jpg'
    },
    {
      num: '05',
      role: 'Audiences',
      subtitle: 'Where Applause Turns Into Memory',
      quote: 'A song or scene only completes itself when voices in the crowd echo it back together.',
      detail: 'Friends, families, and culture lovers filling seats and front rows to cheer every debut, workshop, and late-evening encore.',
      stat: '5 Cities · Thousands Gathering',
      ctaText: 'Explore Live Events',
      ctaHref: 'events.html',
      image: 'assets/images/crowd-sunset.jpg'
    }
  ];

  let activeIdx = 0;

  function render() {
    const cur = people[activeIdx];
    mount.innerHTML = `
      <div class="people-pass-bar" role="tablist" aria-label="People behind Festivo celebrations">
        ${people.map((p, idx) => `
          <button type="button"
                  class="people-pass-btn ${idx === activeIdx ? 'is-active' : ''}"
                  data-role-idx="${idx}"
                  role="tab"
                  aria-selected="${idx === activeIdx}">
            <span class="people-pass-btn__avatar">
              <img src="${p.image}" alt="${p.role}" loading="lazy">
            </span>
            <span class="people-pass-btn__meta">
              <small>${p.num}</small>
              <strong>${p.role}</strong>
            </span>
          </button>
        `).join('')}
      </div>

      <article class="people-panoramic">
        <div class="people-panoramic__media">
          <img src="${cur.image}" alt="${cur.role} at Festivo">
          <span class="people-panoramic__chip">${cur.stat}</span>
        </div>
        <div class="people-panoramic__body">
          <span class="people-panoramic__num" aria-hidden="true">${cur.num}</span>
          <div class="section-kicker">${cur.subtitle}</div>
          <h3 class="people-panoramic__title">${cur.role}</h3>
          <blockquote class="people-panoramic__quote">&ldquo;${cur.quote}&rdquo;</blockquote>
          <p class="people-panoramic__detail">${cur.detail}</p>
          <div class="people-panoramic__foot">
            <a href="${cur.ctaHref}" class="btn-festivo btn-festivo--primary">
              ${cur.ctaText} <i class="bi bi-arrow-right"></i>
            </a>
            <div class="people-panoramic__dots" aria-label="Step indicator">
              ${people.map((_, idx) => `
                <button type="button" class="people-dot ${idx === activeIdx ? 'is-active' : ''}" data-role-idx="${idx}" aria-label="Select ${people[idx].role}"></button>
              `).join('')}
            </div>
          </div>
        </div>
      </article>
    `;

    mount.querySelectorAll('[data-role-idx]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeIdx = parseInt(btn.dataset.roleIdx, 10);
        render();
      });
    });
  }

  render();
}

/* 07. How Festivo Brings Everything Together — REDESIGNED Connected Stage Ribbon */
function initAboutJourney() {
  const mount = document.getElementById('aboutJourneyMount');
  if (!mount) return;

  const steps = [
    {
      num: '01',
      title: 'Discover',
      tagline: 'Curated by Discipline & City',
      desc: 'Browse concerts, dance battles, theatre premieres, and cultural fests tuned cleanly to your tastes.',
      image: 'assets/images/cat-cinema.jpg',
      cta: 'Browse All Events',
      href: 'events.html'
    },
    {
      num: '02',
      title: 'Connect',
      tagline: 'Venues, Lineups & Dates',
      desc: 'Preview full venue specs, performing artists, set timings, and pass tiers before committing.',
      image: 'assets/images/about-volunteers.jpg',
      cta: 'Meet Performers & Venues',
      href: 'venues.html'
    },
    {
      num: '03',
      title: 'Participate',
      tagline: 'Instant Digital Passes',
      desc: 'Lock General, VIP, or Festival passes in seconds with instant QR issuance inside your wallet.',
      image: 'assets/images/cat-dance.jpg',
      cta: 'Book Your Pass',
      href: 'booking.html'
    },
    {
      num: '04',
      title: 'Celebrate',
      tagline: 'Unforgettable Live Moments',
      desc: 'Walk straight through gate check-in, catch every encore live, and carry memories all season.',
      image: 'assets/images/carnival-celebration.jpg',
      cta: 'View Event Calendar',
      href: 'calendar.html'
    }
  ];

  let activeIdx = 0;

  function render() {
    const cur = steps[activeIdx];
    mount.innerHTML = `
      <div class="aj-track" aria-hidden="true">
        <div class="aj-track__fill" style="width: ${((activeIdx + 1) / steps.length) * 100}%;"></div>
      </div>

      <div class="aj-nodes">
        ${steps.map((s, idx) => `
          <button type="button" class="aj-node ${idx === activeIdx ? 'is-active' : ''}" data-aj-idx="${idx}">
            <div class="aj-node__media">
              <img src="${s.image}" alt="${s.title}" loading="lazy">
              <span class="aj-node__badge">${s.num}</span>
            </div>
            <div class="aj-node__content">
              <span class="aj-node__tagline">${s.tagline}</span>
              <h3 class="aj-node__title">${s.title}</h3>
              <p class="aj-node__desc">${s.desc}</p>
            </div>
          </button>
        `).join('')}
      </div>

      <div class="aj-status-strip">
        <div class="aj-status-strip__info">
          <span class="aj-status-strip__pill">Chapter ${cur.num} &middot; ${cur.title}</span>
          <p class="mb-0">${cur.desc}</p>
        </div>
        <a href="${cur.href}" class="btn-festivo btn-festivo--primary btn-sm">
          ${cur.cta} <i class="bi bi-arrow-right"></i>
        </a>
      </div>
    `;

    mount.querySelectorAll('.aj-node').forEach(btn => {
      btn.addEventListener('click', () => {
        activeIdx = parseInt(btn.dataset.ajIdx, 10);
        render();
      });
    });
  }

  render();

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    setInterval(() => {
      if (!document.hidden) {
        activeIdx = (activeIdx + 1) % steps.length;
        render();
      }
    }, 4400);
  }
}

/* 08. Our Impact — Real Platform Metrics From window.FESTIVO_DATA */
function initAboutImpact(data) {
  const mount = document.getElementById('aboutImpactMount');
  if (!mount) return;

  const eventsListed = data.events ? data.events.length : 0;
  const participantsReg = data.events ? data.events.reduce((sum, ev) => sum + (ev.registered || 0), 0) : 0;
  const organisersConn = data.communities ? data.communities.length : 0;
  const categoriesCount = data.categories ? data.categories.length : 0;

  const items = [
    { num: eventsListed, suffix: '+', label: 'Events Listed', sub: 'Curated live 2026 productions' },
    { num: participantsReg, suffix: '', label: 'Participants Registered', sub: 'Active passes issued' },
    { num: organisersConn, suffix: '', label: 'Organisers Connected', sub: 'Partner cultural collectives' },
    { num: categoriesCount, suffix: '', label: 'Event Categories', sub: 'Distinct creative expressions' }
  ];

  mount.innerHTML = items.map((it, idx) => `
    <div class="impact-col">
      <span class="impact-col__index">0${idx + 1}</span>
      <div class="impact-col__num" data-impact-target="${it.num}" data-impact-suffix="${it.suffix}">
        ${it.num.toLocaleString()}${it.suffix}
      </div>
      <div class="impact-col__lbl">${it.label}</div>
      <div class="impact-col__sub">${it.sub}</div>
    </div>
  `).join('');

  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
    let animated = false;
    const obs = new IntersectionObserver(entries => {
      if (animated || !entries.some(e => e.isIntersecting)) return;
      animated = true;
      mount.querySelectorAll('.impact-col__num').forEach(el => {
        const target = parseInt(el.dataset.impactTarget, 10);
        const suffix = el.dataset.impactSuffix || '';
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
    }, { threshold: 0.2 });
    obs.observe(mount);
  }
}

/* Reveal Animation */
function initAboutReveal() {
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
