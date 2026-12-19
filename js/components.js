/* ==========================================================================
   FESTIVO Reusable Navigation (with Light/Dark Toggle), Footer & Modals
   ========================================================================== */

(function () {
  const STORAGE_KEY = 'festivo_bookings_v1';
  const THEME_KEY = 'festivo_theme_v1';
  const USER_KEY = 'festivo_user_v1';

  function getSavedTheme() {
    try {
      return localStorage.getItem(THEME_KEY) || 'light';
    } catch (_) {
      return 'light';
    }
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(THEME_KEY, theme); } catch (_) {}
    document.querySelectorAll('[data-theme-icon]').forEach(icon => {
      icon.className = theme === 'dark' ? 'bi bi-sun-fill' : 'bi bi-moon-stars-fill';
    });
    document.querySelectorAll('[data-theme-label]').forEach(lbl => {
      lbl.textContent = theme === 'dark' ? 'Light Mode' : 'Dark Mode';
    });
  }

  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  function getBookings() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return [
      {
        code: 'FST-2084',
        eventTitle: 'Music Fiesta 2026',
        date: 'Jan 24 – 26, 2026 · 18:00',
        venue: 'Chennai Convention Centre',
        tier: 'General Admission',
        qty: 2,
        total: 998
      }
    ];
  }

  function saveBookings(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (_) {}
    updateBookingsBadge();
  }

  function updateBookingsBadge() {
    const badge = document.getElementById('navBookingsCount');
    if (badge) badge.textContent = String(getBookings().length);
  }

  function ensureFavicon() {
    let iconLink = document.querySelector('link[rel="icon"]');
    if (!iconLink) {
      iconLink = document.createElement('link');
      iconLink.rel = 'icon';
      document.head.appendChild(iconLink);
    }
    iconLink.type = 'image/jpeg';
    iconLink.href = 'assets/images/festivo-logo.jpg';
  }

  function getSavedUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      if (!raw) return null;
      return raw.startsWith('{') ? JSON.parse(raw) : { name: raw.split('@')[0], email: raw };
    } catch (_) {
      return null;
    }
  }

  function renderNavbar(activeKey) {
    ensureFavicon();
    const mount = document.getElementById('festivo-navbar-mount');
    if (!mount) return;

    const isHome = activeKey === 'home';
    const links = [
      { key: 'home', label: 'Home', href: isHome ? '#hero' : 'index.html' },
      { key: 'about', label: 'About Us', href: 'about.html' },
      { key: 'events', label: 'Explore Events', href: 'events.html' },
      { key: 'categories', label: 'Categories', href: 'categories.html' },
      { key: 'venues', label: 'Venues', href: 'venues.html' },
      { key: 'performers', label: 'Performers', href: 'performers.html' },
      { key: 'booking', label: 'Booking', href: 'booking.html' },
      { key: 'contact', label: 'Contact', href: 'contact.html' }
    ];

    mount.innerHTML = `
      <header class="festivo-nav" id="festivoNavbar" role="banner">
        <div class="festivo-nav__shell">
          <a href="index.html" class="festivo-brand-logo" aria-label="Festivo Home">
            <img src="assets/images/festivo-logo.jpg" alt="Festivo" class="festivo-brand__img">
            <span class="festivo-brand-logo__text">
              <span class="festivo-brand-logo__name">FESTIVO</span>
              <span class="festivo-brand-logo__sub">Live &middot; Culture</span>
            </span>
          </a>

          <nav aria-label="Primary navigation" class="festivo-nav__center">
            <ul class="festivo-nav__links">
              ${links.map(l => `
                <li>
                  <a href="${l.href}"
                     class="festivo-nav__link ${l.key === activeKey ? 'is-active' : ''}"
                     data-nav-key="${l.key}"
                     ${l.action ? `data-modal-action="${l.action}"` : ''}>
                    ${l.label}
                  </a>
                </li>
              `).join('')}
            </ul>
          </nav>

          <div class="festivo-nav__actions">
            <button type="button" class="theme-toggle-btn" id="themeToggleBtn" aria-label="Toggle Light or Dark Theme" title="Switch Light / Dark Theme">
              <i class="bi bi-moon-stars-fill" data-theme-icon></i>
            </button>
            <div class="festivo-profile-wrap">
              <button type="button" class="festivo-nav__profile" id="openAuthBtn" aria-label="Account Menu: Login or Sign Up" aria-expanded="false" aria-controls="festivoProfileMenu" title="Login / Sign Up">
                <i class="bi bi-person"></i>
              </button>
              <div class="festivo-profile-menu" id="festivoProfileMenu" role="menu" aria-label="Member Account Options">
                <div class="festivo-profile-menu__head" id="profileMenuHeader">
                  <div class="festivo-profile-menu__title">Member Access</div>
                  <div class="festivo-profile-menu__sub">Sign in or create an account</div>
                </div>
                <a href="login.html" class="festivo-profile-menu__item" role="menuitem">
                  <i class="bi bi-box-arrow-in-right"></i>
                  <span>Login</span>
                </a>
                <a href="register.html" class="festivo-profile-menu__item" role="menuitem">
                  <i class="bi bi-person-plus"></i>
                  <span>Sign Up</span>
                </a>
                <button type="button" class="festivo-profile-menu__item" id="dropdownMyBookingsBtn" role="menuitem">
                  <i class="bi bi-ticket-perforated"></i>
                  <span>My Bookings</span>
                  <span class="festivo-badge-count ms-auto" id="navBookingsCount">1</span>
                </button>
                <button type="button" class="festivo-profile-menu__item d-none text-danger" id="dropdownLogoutBtn" role="menuitem">
                  <i class="bi bi-box-arrow-left"></i>
                  <span>Sign Out</span>
                </button>
              </div>
            </div>
            <a href="booking.html" class="festivo-nav__cta">
              <i class="bi bi-ticket-perforated-fill"></i>
              <span>Get Tickets</span>
            </a>
            <button type="button" class="festivo-burger" data-bs-toggle="offcanvas" data-bs-target="#festivoMobileDrawer" aria-label="Open menu">
              <span></span><span></span><span></span>
            </button>
          </div>
        </div>
      </header>

      <div class="offcanvas offcanvas-end festivo-drawer" tabindex="-1" id="festivoMobileDrawer" aria-labelledby="festivoDrawerLabel">
        <div class="offcanvas-header px-4 pt-4">
          <span class="festivo-brand__word" id="festivoDrawerLabel">FESTIVO</span>
          <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
        <div class="offcanvas-body px-4 d-flex flex-column justify-content-between pb-4">
          <div class="d-flex flex-column mt-2">
            ${links.map(l => `
              <a href="${l.href}"
                 class="festivo-drawer__link ${l.key === activeKey ? 'is-active' : ''}"
                 data-drawer-link
                 ${l.action ? `data-modal-action="${l.action}"` : ''}>
                <span>${l.label}</span>
                <i class="bi bi-arrow-up-right fs-6"></i>
              </a>
            `).join('')}
          </div>
          <div class="d-grid gap-2 mt-4">
            <button type="button" class="btn-festivo btn-festivo--outline w-100" id="mobileThemeToggleBtn">
              <i class="bi bi-moon-stars-fill" data-theme-icon></i>
              <span data-theme-label>Dark Mode</span>
            </button>
            <a href="booking.html" class="btn-festivo btn-festivo--primary w-100" data-drawer-link>
              Get Tickets
            </a>
            <div class="d-flex gap-2">
              <a href="login.html" class="btn-festivo btn-festivo--outline flex-fill" data-drawer-link>
                Login
              </a>
              <a href="register.html" class="btn-festivo btn-festivo--outline flex-fill" data-drawer-link>
                Sign Up
              </a>
            </div>
            <button type="button" class="btn-festivo btn-festivo--outline w-100" id="mobileMyBookingsBtn" data-bs-dismiss="offcanvas">
              My Bookings
            </button>
          </div>
        </div>
      </div>
    `;

    applyTheme(getSavedTheme());
    updateBookingsBadge();
    initNavbarBehavior();
  }

  function renderFooter() {
    const mount = document.getElementById('festivo-footer-mount');
    if (!mount) return;

    const p = window.location.pathname;
    const onSubpage = !p.endsWith('index.html') && p.endsWith('.html');
    const prefix = onSubpage ? 'index.html' : '';

    mount.innerHTML = `
      <footer class="festivo-footer" role="contentinfo">
        <div class="festivo-container">
          <div class="festivo-footer__grid">
            <!-- Left Column: Brand Name + 2-3 Line Overview + Social Icons -->
            <div class="festivo-footer__brand-col">
              <a href="index.html" class="festivo-footer__brand" aria-label="Festivo Home">
                <img src="assets/images/festivo-logo.jpg" alt="Festivo" class="festivo-brand__img">
                <div>
                  <div class="festivo-footer__wordmark">FESTIVO</div>
                  <div class="festivo-footer__tagline">Live &middot; Culture &middot; Community</div>
                </div>
              </a>
              <p class="festivo-footer__desc">
                Festivo unites live music concerts, classical and contemporary dance, indie cinema premieres,
                fashion showcases, and city cultural celebrations into one seamless experience platform.
                Discover curated stages, lock instant digital passes, and step into unforgettable moments.
              </p>
              <div class="festivo-footer__socials" aria-label="Festivo social media">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" class="festivo-social-btn" aria-label="Instagram">
                  <i class="bi bi-instagram"></i>
                </a>
                <a href="https://linkedin.com" target="_blank" rel="noopener noreferrer" class="festivo-social-btn" aria-label="LinkedIn">
                  <i class="bi bi-linkedin"></i>
                </a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" class="festivo-social-btn" aria-label="Facebook">
                  <i class="bi bi-facebook"></i>
                </a>
                <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" class="festivo-social-btn" aria-label="YouTube">
                  <i class="bi bi-youtube"></i>
                </a>
              </div>
            </div>

            <!-- Column 2: Explore (Main 6 links) -->
            <div>
              <div class="festivo-footer__col-title">Explore</div>
              <ul class="festivo-footer__list">
                <li><a href="${prefix || '#hero'}" class="festivo-footer__link">Home</a></li>
                <li><a href="about.html" class="festivo-footer__link">About Us</a></li>
                <li><a href="events.html" class="festivo-footer__link">Explore Events</a></li>
                <li><a href="venues.html" class="festivo-footer__link">Venues</a></li>
                <li><a href="performers.html" class="festivo-footer__link">Performers</a></li>
                <li><a href="booking.html" class="festivo-footer__link">Booking</a></li>
              </ul>
            </div>

            <!-- Column 3: Support -->
            <div>
              <div class="festivo-footer__col-title">Support</div>
              <ul class="festivo-footer__list">
                <li><a href="categories.html" class="festivo-footer__link">Categories</a></li>
                <li><a href="calendar.html" class="festivo-footer__link">Event Calendar</a></li>
                <li><a href="faq.html" class="festivo-footer__link">FAQs</a></li>
                <li><a href="login.html" class="festivo-footer__link">Login</a></li>
                <li><a href="register.html" class="festivo-footer__link">Sign Up</a></li>
                <li><button type="button" class="festivo-footer__link" id="footerMyBookingsBtn">My Bookings</button></li>
              </ul>
            </div>

            <!-- Column 4: Company -->
            <div>
              <div class="festivo-footer__col-title">Company</div>
              <ul class="festivo-footer__list">
                <li><a href="about.html" class="festivo-footer__link">About Company</a></li>
                <li><a href="contact.html" class="festivo-footer__link">Contact Us</a></li>
                <li><button type="button" class="festivo-footer__link" data-modal-action="host">Organizer Studio</button></li>
                <li><a href="privacy.html" class="festivo-footer__link">Privacy Policy</a></li>
                <li><a href="terms.html" class="festivo-footer__link">Terms &amp; Conditions</a></li>
              </ul>
            </div>

            <!-- Column 5: Contact -->
            <div>
              <div class="festivo-footer__col-title">Contact</div>
              <ul class="festivo-footer__contact-list">
                <li>
                  <i class="bi bi-geo-alt-fill"></i>
                  <span>24 Cultural Arts Avenue,<br>Anna Salai, Chennai 600002</span>
                </li>
                <li>
                  <i class="bi bi-telephone-fill"></i>
                  <a href="tel:+919840024710" class="festivo-footer__link">+91 98400 24710</a>
                </li>
                <li>
                  <i class="bi bi-envelope-fill"></i>
                  <a href="mailto:hello@festivo.live" class="festivo-footer__link">hello@festivo.live</a>
                </li>
                <li>
                  <i class="bi bi-clock-fill"></i>
                  <span>Mon – Sun · 10:00 AM – 9:00 PM</span>
                </li>
              </ul>
            </div>
          </div>

          <div class="festivo-footer__bottom">
            <span>&copy; 2026 Festivo Live Cultural Experiences. All rights reserved.</span>
            <div class="festivo-footer__bottom-links">
              <a href="faq.html">FAQs</a>
              <a href="privacy.html">Privacy Policy</a>
              <a href="terms.html">Terms &amp; Conditions</a>
            </div>
            <button type="button" class="festivo-footer__top-btn" id="backToTopBtn">
              Back to Top <i class="bi bi-arrow-up"></i>
            </button>
          </div>
        </div>
      </footer>
    `;
  }

  function renderModals() {
    const mount = document.getElementById('festivo-modals-mount');
    if (!mount) return;
    const events = window.FESTIVO_DATA ? window.FESTIVO_DATA.events : [];

    mount.innerHTML = `
      <!-- Ticket Booking Modal -->
      <div class="modal fade festivo-modal" id="bookingModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <div class="section-kicker mb-1">Festivo Instant Pass</div>
                <h3 class="modal-title mb-0">Reserve Your Experience</h3>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-4">
              <form id="bookingForm" class="row g-3">
                <div class="col-12">
                  <label class="form-label fw-semibold small" for="bookingEventSelect">Select Event</label>
                  <select class="form-select" id="bookingEventSelect" required>
                    ${events.map(e => `<option value="${e.id}">${e.title} — ${e.fullDate} (${e.venue}) · ${e.price === 0 ? 'Free' : `₹${e.price}`}</option>`).join('')}
                  </select>
                </div>
                <div class="col-md-7">
                  <label class="form-label fw-semibold small" for="bookingTierSelect">Ticket Tier</label>
                  <select class="form-select" id="bookingTierSelect">
                    <option value="1">General Admission (1.0x)</option>
                    <option value="1.55">VIP Experience (1.55x)</option>
                    <option value="2.1">All-Season Pass (2.1x)</option>
                  </select>
                </div>
                <div class="col-md-5">
                  <label class="form-label fw-semibold small" for="bookingQtyInput">Quantity</label>
                  <input type="number" class="form-control" id="bookingQtyInput" min="1" max="10" value="2" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-semibold small" for="bookingNameInput">Pass Holder Name</label>
                  <input type="text" class="form-control" id="bookingNameInput" placeholder="Alex Rivera" required>
                </div>
                <div class="col-md-6">
                  <label class="form-label fw-semibold small" for="bookingEmailInput">Email for QR Pass</label>
                  <input type="email" class="form-control" id="bookingEmailInput" placeholder="alex@festivo.live" required>
                </div>
                <div class="col-12 d-flex flex-wrap justify-content-between align-items-center pt-3 mt-2 border-top">
                  <div>
                    <div class="small fw-bold text-uppercase festivo-accent-text">Total</div>
                    <div class="fs-3 fw-bold" style="font-family: var(--font-display);" id="bookingTotalDisplay">&#8377;998</div>
                  </div>
                  <button type="submit" class="btn-festivo btn-festivo--primary">
                    Confirm &amp; Issue Pass <i class="bi bi-arrow-right"></i>
                  </button>
                </div>
              </form>
              <div id="bookingConfirmBox" class="d-none text-center py-3">
                <div class="section-kicker justify-content-center">Pass Issued</div>
                <h4 class="display-6 fw-bold my-2" style="font-family: var(--font-display);" id="confirmedCode">FST-0000</h4>
                <p class="mb-4" style="color: var(--ink-secondary);" id="confirmedSummary"></p>
                <div class="d-flex justify-content-center gap-2 flex-wrap">
                  <button type="button" class="btn-festivo btn-festivo--primary" id="viewPassesAfterBookBtn">View in My Bookings</button>
                  <button type="button" class="btn-festivo btn-festivo--outline" data-bs-dismiss="modal">Close</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- My Bookings Modal -->
      <div class="modal fade festivo-modal" id="myBookingsModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered modal-lg">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <div class="section-kicker mb-1">Pass Wallet</div>
                <h3 class="modal-title mb-0">My Bookings</h3>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-4" id="myBookingsBody"></div>
          </div>
        </div>
      </div>

      <!-- Auth Modal -->
      <div class="modal fade festivo-modal" id="authModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <div class="section-kicker mb-1">Member Access</div>
                <h3 class="modal-title mb-0" id="authModalTitle">Login</h3>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-4">
              <div class="d-flex gap-2 mb-3">
                <button type="button" class="btn-festivo btn-festivo--primary btn-sm flex-fill" id="tabLoginBtn">Login</button>
                <button type="button" class="btn-festivo btn-festivo--outline btn-sm flex-fill" id="tabRegisterBtn">Register</button>
              </div>
              <form id="authForm" class="d-grid gap-3">
                <div id="authNameWrap" class="d-none">
                  <label class="form-label fw-semibold small" for="authNameInput">Full Name</label>
                  <input type="text" class="form-control" id="authNameInput" placeholder="Your name">
                </div>
                <div>
                  <label class="form-label fw-semibold small" for="authEmailInput">Email Address</label>
                  <input type="email" class="form-control" id="authEmailInput" placeholder="you@festivo.live" required>
                </div>
                <div>
                  <label class="form-label fw-semibold small" for="authPassInput">Password</label>
                  <input type="password" class="form-control" id="authPassInput" placeholder="••••••••" required>
                </div>
                <button type="submit" class="btn-festivo btn-festivo--primary w-100 mt-1" id="authSubmitBtn">Sign In</button>
                <div id="authStatusMsg" class="small text-center d-none" style="color: var(--brand-accent); font-weight: 600;"></div>
              </form>
            </div>
          </div>
        </div>
      </div>

      <!-- Info Modal -->
      <div class="modal fade festivo-modal" id="infoModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header">
              <div>
                <div class="section-kicker mb-1" id="infoModalKicker">Festivo Information</div>
                <h3 class="modal-title mb-0" id="infoModalTitle">Contact Us</h3>
              </div>
              <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
            </div>
            <div class="modal-body p-4" id="infoModalBody"></div>
          </div>
        </div>
      </div>
    `;

    initModalInteractions();
  }

  function initNavbarBehavior() {
    const navbar = document.getElementById('festivoNavbar');
    if (!navbar) return;

    const onScroll = () => {
      navbar.classList.toggle('is-scrolled', window.scrollY > 24);
      highlightActiveSection();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    const themeBtn = document.getElementById('themeToggleBtn');
    const mobileThemeBtn = document.getElementById('mobileThemeToggleBtn');
    if (themeBtn) themeBtn.addEventListener('click', toggleTheme);
    if (mobileThemeBtn) mobileThemeBtn.addEventListener('click', toggleTheme);

    document.querySelectorAll('[data-drawer-link]').forEach(link => {
      link.addEventListener('click', () => {
        const drawerEl = document.getElementById('festivoMobileDrawer');
        if (drawerEl && window.bootstrap) {
          const instance = window.bootstrap.Offcanvas.getInstance(drawerEl);
          if (instance) instance.hide();
        }
      });
    });
  }

  function highlightActiveSection() {
    if (window.location.pathname.endsWith('calendar.html')) {
      document.querySelectorAll('.festivo-nav__link[data-nav-key]').forEach(link => {
        link.classList.toggle('is-active', link.dataset.navKey === 'calendar');
      });
      return;
    }
    if (window.location.pathname.endsWith('about.html')) {
      document.querySelectorAll('.festivo-nav__link[data-nav-key]').forEach(link => {
        link.classList.toggle('is-active', link.dataset.navKey === 'about');
      });
      return;
    }
    if (window.location.pathname.endsWith('events.html')) {
      document.querySelectorAll('.festivo-nav__link[data-nav-key]').forEach(link => {
        link.classList.toggle('is-active', link.dataset.navKey === 'events');
      });
      return;
    }
    if (window.location.pathname.endsWith('categories.html') || window.location.pathname.endsWith('category-details.html')) {
      document.querySelectorAll('.festivo-nav__link[data-nav-key]').forEach(link => {
        link.classList.toggle('is-active', link.dataset.navKey === 'categories');
      });
      return;
    }
    if (window.location.pathname.endsWith('contact.html')) {
      document.querySelectorAll('.festivo-nav__link[data-nav-key]').forEach(link => {
        link.classList.toggle('is-active', link.dataset.navKey === 'contact');
      });
      return;
    }
    if (window.location.pathname.endsWith('venues.html')) {
      document.querySelectorAll('.festivo-nav__link[data-nav-key]').forEach(link => {
        link.classList.toggle('is-active', link.dataset.navKey === 'venues');
      });
      return;
    }
    if (window.location.pathname.endsWith('performers.html')) {
      document.querySelectorAll('.festivo-nav__link[data-nav-key]').forEach(link => {
        link.classList.toggle('is-active', link.dataset.navKey === 'performers');
      });
      return;
    }
    if (window.location.pathname.endsWith('booking.html')) {
      document.querySelectorAll('.festivo-nav__link[data-nav-key]').forEach(link => {
        link.classList.toggle('is-active', link.dataset.navKey === 'booking');
      });
      return;
    }

    const map = [
      { id: 'hero', key: 'home' },
      { id: 'categories', key: 'categories' },
      { id: 'events', key: 'events' }
    ];
    let currentKey = 'home';
    const scrollPos = window.scrollY + 180;

    for (const item of map) {
      const el = document.getElementById(item.id);
      if (el && el.offsetTop <= scrollPos) {
        currentKey = item.key;
      }
    }

    document.querySelectorAll('.festivo-nav__link[data-nav-key]').forEach(link => {
      if (link.dataset.navKey === 'contact') return;
      link.classList.toggle('is-active', link.dataset.navKey === currentKey);
    });
  }

  function openBookingModal(eventId, tierVal) {
    const modalEl = document.getElementById('bookingModal');
    const select = document.getElementById('bookingEventSelect');
    const tierSelect = document.getElementById('bookingTierSelect');
    const form = document.getElementById('bookingForm');
    const confirmBox = document.getElementById('bookingConfirmBox');
    if (!modalEl || !select) return;

    if (eventId && Array.from(select.options).some(o => o.value === eventId)) {
      select.value = eventId;
    }
    if (tierVal && tierSelect) {
      tierSelect.value = tierVal;
    }
    form.classList.remove('d-none');
    confirmBox.classList.add('d-none');
    recalculateBookingTotal();

    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function recalculateBookingTotal() {
    const select = document.getElementById('bookingEventSelect');
    const tierSelect = document.getElementById('bookingTierSelect');
    const qtyInput = document.getElementById('bookingQtyInput');
    const totalEl = document.getElementById('bookingTotalDisplay');
    const events = window.FESTIVO_DATA ? window.FESTIVO_DATA.events : [];
    if (!select || !tierSelect || !qtyInput || !totalEl) return;

    const ev = events.find(e => e.id === select.value) || events[0];
    const mult = parseFloat(tierSelect.value) || 1;
    const qty = Math.max(1, parseInt(qtyInput.value || '1', 10));
    const totalVal = Math.round((ev ? ev.price : 499) * mult * qty);
    totalEl.textContent = totalVal === 0 ? 'Free' : `₹${totalVal}`;
  }

  function renderBookingsList() {
    const body = document.getElementById('myBookingsBody');
    if (!body) return;
    const list = getBookings();

    if (!list.length) {
      body.innerHTML = `
        <div class="text-center py-4">
          <p class="mb-3" style="color: var(--ink-secondary);">You have no active festival passes yet.</p>
          <button type="button" class="btn-festivo btn-festivo--primary" data-open-booking="solstice-pulse" data-bs-dismiss="modal">Book Your First Event</button>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <div class="d-grid gap-3">
        ${list.map((b, idx) => `
          <div class="p-3 rounded-3 d-flex flex-wrap justify-content-between align-items-center gap-3"
               style="background: var(--bg-soft); border: 1px solid var(--border-subtle);">
            <div>
              <div class="small fw-bold festivo-accent-text">${b.code} · ${b.date}</div>
              <div class="fs-5 fw-bold" style="font-family: var(--font-display);">${b.eventTitle}</div>
              <div class="small" style="color: var(--ink-secondary);">${b.venue} · ${b.tier} × ${b.qty}</div>
            </div>
            <div class="text-end">
              <div class="fs-4 fw-bold" style="font-family: var(--font-display);">&#8377;${b.total}</div>
              <button type="button" class="btn btn-sm btn-outline-danger mt-1 remove-booking-btn" data-idx="${idx}">Cancel Pass</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    body.querySelectorAll('.remove-booking-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const next = getBookings();
        next.splice(parseInt(btn.dataset.idx, 10), 1);
        saveBookings(next);
        renderBookingsList();
      });
    });
  }

  function openMyBookings() {
    renderBookingsList();
    const modalEl = document.getElementById('myBookingsModal');
    if (modalEl) window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function openAuth(mode = 'login') {
    const modalEl = document.getElementById('authModal');
    if (!modalEl) return;
    setAuthMode(mode);
    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function setAuthMode(mode) {
    const isReg = mode === 'register';
    document.getElementById('authModalTitle').textContent = isReg ? 'Create Festivo Account' : 'Login';
    document.getElementById('authNameWrap').classList.toggle('d-none', !isReg);
    document.getElementById('authSubmitBtn').textContent = isReg ? 'Create Account' : 'Sign In';
    document.getElementById('tabLoginBtn').className = `btn-festivo btn-sm flex-fill ${!isReg ? 'btn-festivo--primary' : 'btn-festivo--outline'}`;
    document.getElementById('tabRegisterBtn').className = `btn-festivo btn-sm flex-fill ${isReg ? 'btn-festivo--primary' : 'btn-festivo--outline'}`;
    document.getElementById('authStatusMsg').classList.add('d-none');
  }

  function openInfoModal(kind) {
    const modalEl = document.getElementById('infoModal');
    const titleEl = document.getElementById('infoModalTitle');
    const kickerEl = document.getElementById('infoModalKicker');
    const bodyEl = document.getElementById('infoModalBody');
    if (!modalEl || !bodyEl) return;

    const memories = window.FESTIVO_DATA ? window.FESTIVO_DATA.memories : [];

    const contentMap = {
      contact: {
        kicker: 'Concierge & Press Desk',
        title: 'Contact Festivo',
        html: `
          <p class="small" style="color: var(--ink-secondary);">Questions about group passes, competition entries, or artist showcases? Send us a direct note.</p>
          <form id="contactModalForm" class="d-grid gap-3">
            <input type="text" class="form-control" placeholder="Your Name" required>
            <input type="email" class="form-control" placeholder="Email Address" required>
            <textarea class="form-control" rows="3" placeholder="Tell us about your event or inquiry..." required></textarea>
            <button type="submit" class="btn-festivo btn-festivo--primary w-100">Send Inquiry</button>
          </form>
        `
      },
      host: {
        kicker: 'Organizer Studio',
        title: 'Host Your Event on Festivo',
        html: `
          <p class="small" style="color: var(--ink-secondary);">Launch concerts, campus fests, film screenings, or cultural nights with built-in registrations and reach.</p>
          <form id="hostModalForm" class="d-grid gap-3">
            <input type="text" class="form-control" placeholder="Event Title (e.g. Autumn Cultural Gala)" required>
            <select class="form-select" required>
              <option value="">Choose Category</option>
              <option>Music &amp; Singing</option>
              <option>Dance &amp; Performance</option>
              <option>Cinema &amp; Short Films</option>
              <option>Fashion &amp; Lifestyle</option>
              <option>Art &amp; Creativity</option>
              <option>Cultural Celebrations</option>
            </select>
            <input type="text" class="form-control" placeholder="City &amp; Venue" required>
            <input type="email" class="form-control" placeholder="Organizer Email" required>
            <button type="submit" class="btn-festivo btn-festivo--primary w-100">Submit Event Proposal</button>
          </form>
        `
      },
      memories: {
        kicker: 'Festival Archive',
        title: 'Moments Worth Remembering',
        html: `
          <div class="row g-2">
            ${memories.map(m => `
              <div class="col-6">
                <div class="rounded-3 overflow-hidden border" style="border-color: var(--border-subtle) !important;">
                  <img src="${m.image}" alt="${m.title}" style="width:100%; height:115px; object-fit:cover;">
                  <div class="p-2 small">
                    <div class="fw-bold festivo-accent-text" style="font-size:0.7rem;">${m.tag}</div>
                    <div class="fw-semibold" style="font-size:0.78rem;">${m.title}</div>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        `
      },
      faqs: {
        kicker: 'Experience Guide',
        title: 'Frequently Asked Questions',
        html: `
          <div class="d-grid gap-3 small">
            <div><strong class="festivo-accent-text">How do I receive my tickets?</strong><p class="mb-0 mt-1" style="color: var(--ink-secondary);">All passes appear immediately in My Bookings as QR-ready digital tickets.</p></div>
            <div><strong class="festivo-accent-text">How can I perform or compete?</strong><p class="mb-0 mt-1" style="color: var(--ink-secondary);">Use "Register for Competitions" or "Showcase Your Talent" in Section 05 to lock in your stage slot.</p></div>
            <div><strong class="festivo-accent-text">Can communities host campus or city fests?</strong><p class="mb-0 mt-1" style="color: var(--ink-secondary);">Yes — click "Host an Event" to publish your event, manage registrations, and reach Festivo audiences.</p></div>
          </div>
        `
      },
      privacy: {
        kicker: 'Legal & Trust',
        title: 'Privacy Policy',
        html: `<p class="small mb-0" style="color: var(--ink-secondary);">Festivo stores pass reservations locally in your browser session for instant access and never sells attendee data to third parties.</p>`
      },
      terms: {
        kicker: 'Legal & Entry',
        title: 'Terms & Conditions',
        html: `<p class="small mb-0" style="color: var(--ink-secondary);">All tickets are issued for the specified event date and venue. Entry is subject to standard venue safety checks and age guidance listed per production.</p>`
      }
    };

    const chosen = contentMap[kind] || contentMap.contact;
    kickerEl.textContent = chosen.kicker;
    titleEl.textContent = chosen.title;
    bodyEl.innerHTML = chosen.html;

    const contactForm = document.getElementById('contactModalForm');
    if (contactForm) {
      contactForm.addEventListener('submit', e => {
        e.preventDefault();
        bodyEl.innerHTML = `<div class="text-center py-3"><div class="section-kicker justify-content-center">Message Received</div><p class="mt-2 mb-0" style="color: var(--ink-secondary);">Our Festivo production concierge will reply within 24 hours.</p></div>`;
      });
    }
    const hostForm = document.getElementById('hostModalForm');
    if (hostForm) {
      hostForm.addEventListener('submit', e => {
        e.preventDefault();
        bodyEl.innerHTML = `<div class="text-center py-3"><div class="section-kicker justify-content-center">Proposal Submitted</div><p class="mt-2 mb-0" style="color: var(--ink-secondary);">Your event brief is with the Festivo Organizer Studio. We will send onboarding details shortly.</p></div>`;
      });
    }

    window.bootstrap.Modal.getOrCreateInstance(modalEl).show();
  }

  function initModalInteractions() {
    document.body.addEventListener('click', e => {
      const bookTrigger = e.target.closest('[data-open-booking]');
      if (bookTrigger) {
        e.preventDefault();
        openBookingModal(bookTrigger.dataset.openBooking, bookTrigger.dataset.openTier);
        return;
      }

      const actionTrigger = e.target.closest('[data-modal-action]');
      if (actionTrigger) {
        e.preventDefault();
        openInfoModal(actionTrigger.dataset.modalAction);
        return;
      }

      const authTrigger = e.target.closest('[data-auth-mode]');
      if (authTrigger) {
        e.preventDefault();
        openAuth(authTrigger.dataset.authMode);
        return;
      }

      if (e.target.closest('#openMyBookingsBtn, #mobileMyBookingsBtn, #footerMyBookingsBtn, #dropdownMyBookingsBtn')) {
        e.preventDefault();
        const menu = document.getElementById('festivoProfileMenu');
        if (menu) menu.classList.remove('is-open');
        openMyBookings();
        return;
      }

      const profileBtn = e.target.closest('#openAuthBtn');
      const profileMenu = document.getElementById('festivoProfileMenu');
      if (profileBtn && profileMenu) {
        e.preventDefault();
        const nextState = !profileMenu.classList.contains('is-open');
        profileMenu.classList.toggle('is-open', nextState);
        profileBtn.setAttribute('aria-expanded', String(nextState));
        return;
      }

      if (profileMenu && !e.target.closest('.festivo-profile-wrap')) {
        profileMenu.classList.remove('is-open');
        const btn = document.getElementById('openAuthBtn');
        if (btn) btn.setAttribute('aria-expanded', 'false');
      }

      if (e.target.closest('#dropdownLogoutBtn')) {
        e.preventDefault();
        try { localStorage.removeItem(USER_KEY); } catch (_) {}
        syncProfileMenuUser();
        if (profileMenu) profileMenu.classList.remove('is-open');
        return;
      }

      if (e.target.closest('#mobileAuthBtn')) {
        e.preventDefault();
        window.location.href = 'login.html';
        return;
      }

      if (e.target.closest('#backToTopBtn')) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    });

    ['bookingEventSelect', 'bookingTierSelect', 'bookingQtyInput'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', recalculateBookingTotal);
    });

    const bookingForm = document.getElementById('bookingForm');
    if (bookingForm) {
      bookingForm.addEventListener('submit', e => {
        e.preventDefault();
        const select = document.getElementById('bookingEventSelect');
        const tierSelect = document.getElementById('bookingTierSelect');
        const qty = Math.max(1, parseInt(document.getElementById('bookingQtyInput').value || '1', 10));
        const ev = window.FESTIVO_DATA.events.find(x => x.id === select.value) || window.FESTIVO_DATA.events[0];
        const tierLabel = tierSelect.options[tierSelect.selectedIndex].text.split(' (')[0];
        const mult = parseFloat(tierSelect.value) || 1;
        const total = Math.round(ev.price * mult * qty);
        const code = `FST-${Math.floor(1000 + Math.random() * 9000)}`;

        const next = getBookings();
        next.unshift({
          code,
          eventTitle: ev.title,
          date: ev.fullDate,
          venue: ev.venue,
          tier: tierLabel,
          qty,
          total
        });
        saveBookings(next);

        bookingForm.classList.add('d-none');
        document.getElementById('confirmedCode').textContent = code;
        document.getElementById('confirmedSummary').textContent = `${qty}× ${tierLabel} for ${ev.title} (${ev.fullDate}) — ${total === 0 ? 'Free Pass' : `₹${total}`}`;
        document.getElementById('bookingConfirmBox').classList.remove('d-none');
      });
    }

    const viewAfterBtn = document.getElementById('viewPassesAfterBookBtn');
    if (viewAfterBtn) {
      viewAfterBtn.addEventListener('click', () => {
        window.bootstrap.Modal.getOrCreateInstance(document.getElementById('bookingModal')).hide();
        setTimeout(openMyBookings, 220);
      });
    }

    const tabLogin = document.getElementById('tabLoginBtn');
    const tabReg = document.getElementById('tabRegisterBtn');
    if (tabLogin) tabLogin.addEventListener('click', () => setAuthMode('login'));
    if (tabReg) tabReg.addEventListener('click', () => setAuthMode('register'));

    const authForm = document.getElementById('authForm');
    if (authForm) {
      authForm.addEventListener('submit', e => {
        e.preventDefault();
        const email = document.getElementById('authEmailInput').value;
        try { localStorage.setItem(USER_KEY, email); } catch (_) {}
        const msg = document.getElementById('authStatusMsg');
        msg.textContent = `Welcome to Festivo, ${email}. Your member profile is active.`;
        msg.classList.remove('d-none');
      });
    }
    function syncProfileMenuUser() {
      const head = document.getElementById('profileMenuHeader');
      const logoutBtn = document.getElementById('dropdownLogoutBtn');
      if (!head) return;
      const user = getSavedUser();
      if (user && user.email) {
        head.innerHTML = `<div class="festivo-profile-menu__title">${user.name || 'Festivo Member'}</div><div class="festivo-profile-menu__sub">${user.email}</div>`;
        if (logoutBtn) logoutBtn.classList.remove('d-none');
      } else {
        head.innerHTML = `<div class="festivo-profile-menu__title">Member Access</div><div class="festivo-profile-menu__sub">Sign in or create an account</div>`;
        if (logoutBtn) logoutBtn.classList.add('d-none');
      }
    }

    syncProfileMenuUser();

    document.addEventListener('keydown', ev => {
      if (ev.key === 'Escape') {
        const menu = document.getElementById('festivoProfileMenu');
        if (menu) menu.classList.remove('is-open');
      }
    });
  }

  window.FestivoComponents = {
    renderNavbar,
    renderFooter,
    renderModals,
    openBookingModal,
    openMyBookings,
    toggleTheme
  };
})();
