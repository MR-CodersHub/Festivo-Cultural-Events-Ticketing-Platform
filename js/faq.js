/* ==========================================================================
   FESTIVO Dedicated FAQs Page Controller (faq.html)
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('faq');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initFaqPage();
});

function initFaqPage() {
  const mount = document.getElementById('faqPageMount');
  const pillsMount = document.getElementById('faqCategoryPillsMount');
  const searchInput = document.getElementById('faqSearchInput');
  if (!mount) return;

  const faqs = [
    { cat: 'Passes & Seating', q: 'How do I book an event pass and select my seat?', a: 'Open Explore Events or Booking, select your event and Digital Pass tier (General, VIP Bay, or All-Season), then click seats directly on the interactive stage map before confirming your digital QR pass.' },
    { cat: 'Passes & Seating', q: 'How does gate check-in work with digital QR passes?', a: 'Every completed booking issues a unique FST code and digital QR pass stored in your Pass Wallet. Show it on your phone screen at any express lane 45 minutes prior to doors.' },
    { cat: 'Passes & Seating', q: 'Can I change or cancel my event registration?', a: 'Paid passes remain eligible for full credit swaps or refunds up to 48 hours prior to the event start time via the Contact Desk.' },
    { cat: 'Events & Venues', q: 'How do I inspect venue facilities and accessibility?', a: 'Click Venues in the top navigation or click any Venue Detail link inside an Event Details page to inspect capacity, gate count, acoustic specs, and metro transit proximity.' },
    { cat: 'Performers & Organisers', q: 'How can our college club or band perform on a Festivo stage?', a: 'Submit an Artist Application or Organise Event request on Contact Us. Our production curation team schedules auditions across all 5 Season 2026 cities.' },
    { cat: 'Performers & Organisers', q: 'Do group or student delegations receive pass discounts?', a: 'Yes — bookings of 10 or more passes for colleges and cultural clubs qualify for dedicated bay seating and bulk concessions via Contact Support.' },
    { cat: 'Account & Privacy', q: 'How is my local account and pass data handled?', a: 'Your Pass Wallet, theme preference, and demo login/registration state are saved locally in browser storage with full transparency outlined in our Privacy Policy.' },
    { cat: 'Account & Privacy', q: 'Where can I review Privacy Policy and Terms & Conditions?', a: 'Direct links are always accessible on Login, Register, Booking checkout, Contact, and inside the footer across every Festivo page.' }
  ];

  const categories = ['All', ...Array.from(new Set(faqs.map(f => f.cat)))];
  let activeCat = 'All';
  let query = '';
  let openIdx = 0;

  function render() {
    if (pillsMount) {
      pillsMount.innerHTML = categories.map(c => `
        <button type="button" class="faq-pill ${c === activeCat ? 'is-active' : ''}" data-faq-cat="${c}">
          ${c}
        </button>
      `).join('');

      pillsMount.querySelectorAll('.faq-pill').forEach(btn => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.faqCat;
          openIdx = 0;
          render();
        });
      });
    }

    const q = query.trim().toLowerCase();
    const filtered = faqs.filter(f =>
      (activeCat === 'All' || f.cat === activeCat) &&
      (!q || f.q.toLowerCase().includes(q) || f.a.toLowerCase().includes(q) || f.cat.toLowerCase().includes(q))
    );

    if (!filtered.length) {
      mount.innerHTML = `<div class="leg-card"><h3 class="h5 mb-1">No matching questions</h3><p class="mb-0">Try clearing your search or contact our team directly via <a href="contact.html" class="festivo-accent-text fw-bold">Contact Us</a>.</p></div>`;
      return;
    }

    mount.innerHTML = filtered.map((item, idx) => `
      <div class="faq-item ${idx === openIdx ? 'is-open' : ''}">
        <button type="button" class="faq-q" data-faq-idx="${idx}" aria-expanded="${idx === openIdx}">
          <span><small class="d-block small text-uppercase fw-bold festivo-accent-text" style="font-family:var(--font-sans); font-size:0.7rem;">${item.cat}</small>${item.q}</span>
          <i class="bi ${idx === openIdx ? 'bi-dash-circle' : 'bi-plus-circle'}"></i>
        </button>
        <div class="faq-a">
          <div class="faq-a__inner">${item.a}</div>
        </div>
      </div>
    `).join('');

    mount.querySelectorAll('.faq-q').forEach(btn => {
      btn.addEventListener('click', () => {
        const clicked = parseInt(btn.dataset.faqIdx, 10);
        openIdx = openIdx === clicked ? -1 : clicked;
        render();
      });
    });
  }

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      query = searchInput.value;
      openIdx = 0;
      render();
    });
  }

  render();
}
