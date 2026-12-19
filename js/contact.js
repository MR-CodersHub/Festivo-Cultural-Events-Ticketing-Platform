/* ==========================================================================
   FESTIVO Contact Us Page Controller (contact.html)
   Interactive Enquiry Selector, Validated Message Form, FAQs & Support Process
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('contact');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initEnquiryAndForm();
  initFaqAccordion();
  initSupportProcess();
  initContactReveal();
});

/* 02 & 03. Interactive Enquiry Selector Synced With Validated Contact Form */
function initEnquiryAndForm() {
  const optionsMount = document.getElementById('enquiryOptionsMount');
  const form = document.getElementById('festivoContactForm');
  const successBox = document.getElementById('contactSuccessBox');
  const typeSelect = document.getElementById('cfEnquiryType');
  const topicKicker = document.getElementById('formTopicKicker');
  const topicHelper = document.getElementById('formTopicHelper');
  const activeBadge = document.getElementById('formActiveTagBadge');

  const enquiryTopics = [
    {
      num: '01',
      id: 'General Enquiries',
      icon: 'bi-chat-heart-fill',
      desc: 'Questions about Festivo schedules, venues, passes, or attendee details.',
      helper: 'Ask anything about Festivo passes, upcoming venues, schedules, or attendee support.',
      subjectPlaceholder: 'e.g. Question about Music Fiesta weekend schedule'
    },
    {
      num: '02',
      id: 'Event Registration Support',
      icon: 'bi-ticket-detailed-fill',
      desc: 'Booking reference help, QR pass access, name updates, or cancellations.',
      helper: 'Include your booking code (e.g. FST-1024) or event date so we can assist immediately.',
      subjectPlaceholder: 'e.g. Help with booking pass FST-1024'
    },
    {
      num: '03',
      id: 'Organising an Event',
      icon: 'bi-calendar2-plus-fill',
      desc: 'Publish concerts, campus fests, competitions, and workshops on Festivo.',
      helper: 'Tell us your expected event date, city, audience size, and category for quick onboarding.',
      subjectPlaceholder: 'e.g. Publishing our Annual College Cultural Fest'
    },
    {
      num: '04',
      id: 'Partnerships & Collaborations',
      icon: 'bi-people-fill',
      desc: 'Artist showcases, cultural guilds, sponsors, and campus media collaborations.',
      helper: 'Share your collective, brand, or artist profile to explore co-curated stages.',
      subjectPlaceholder: 'e.g. Campus partnership for Spring Carnival'
    }
  ];

  let selectedTopicId = enquiryTopics[0].id;

  function syncTopicUI(scrollToForm) {
    const topic = enquiryTopics.find(t => t.id === selectedTopicId) || enquiryTopics[0];
    if (typeSelect) typeSelect.value = topic.id;
    if (topicKicker) topicKicker.textContent = topic.id;
    if (topicHelper) topicHelper.textContent = topic.helper;
    if (activeBadge) activeBadge.innerHTML = `<i class="bi bi-chat-dots-fill"></i> Topic: ${topic.id}`;

    const subjectInput = document.getElementById('cfSubject');
    if (subjectInput) subjectInput.placeholder = topic.subjectPlaceholder;

    if (optionsMount) {
      optionsMount.querySelectorAll('.enq-option').forEach(btn => {
        const active = btn.dataset.topicId === topic.id;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-checked', String(active));
      });
    }

    if (scrollToForm && form) {
      if (form.classList.contains('d-none')) {
        form.classList.remove('d-none');
        if (successBox) successBox.classList.add('d-none');
      }
      document.getElementById('send-message').scrollIntoView({ behavior: 'smooth' });
    }
  }

  if (optionsMount) {
    optionsMount.innerHTML = enquiryTopics.map(t => `
      <button type="button"
              class="enq-option ${t.id === selectedTopicId ? 'is-active' : ''}"
              data-topic-id="${t.id}"
              role="radio"
              aria-checked="${t.id === selectedTopicId}">
        <div class="enq-option__top">
          <span class="enq-option__icon"><i class="bi ${t.icon}"></i></span>
          <span class="enq-option__num">${t.num}</span>
        </div>
        <h3 class="enq-option__title">${t.id}</h3>
        <p class="enq-option__desc">${t.desc}</p>
        <span class="enq-option__cue">Select Topic &rarr;</span>
      </button>
    `).join('');

    optionsMount.querySelectorAll('.enq-option').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedTopicId = btn.dataset.topicId;
        syncTopicUI(true);
      });
    });
  }

  if (typeSelect) {
    typeSelect.addEventListener('change', () => {
      selectedTopicId = typeSelect.value;
      syncTopicUI(false);
    });
  }

  syncTopicUI(false);

  /* Invitation CTA scrolls & focuses form */
  document.getElementById('focusFormCtaBtn')?.addEventListener('click', () => {
    document.getElementById('send-message').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('cfName')?.focus(), 400);
  });

  /* Form Validation & Submission */
  if (!form) return;

  const setFieldError = (inputId, errId, msg) => {
    const inp = document.getElementById(inputId);
    const err = document.getElementById(errId);
    if (inp) inp.classList.toggle('is-invalid', Boolean(msg));
    if (err) err.textContent = msg || '';
  };

  const clearErrors = () => {
    setFieldError('cfName', 'errCfName', '');
    setFieldError('cfEmail', 'errCfEmail', '');
    setFieldError('cfPhone', 'errCfPhone', '');
    setFieldError('cfEnquiryType', 'errCfEnquiryType', '');
    setFieldError('cfSubject', 'errCfSubject', '');
    setFieldError('cfMessage', 'errCfMessage', '');
  };

  form.addEventListener('submit', e => {
    e.preventDefault();
    clearErrors();

    const name = document.getElementById('cfName').value.trim();
    const email = document.getElementById('cfEmail').value.trim();
    const phone = document.getElementById('cfPhone').value.trim();
    const enquiryType = document.getElementById('cfEnquiryType').value;
    const subject = document.getElementById('cfSubject').value.trim();
    const message = document.getElementById('cfMessage').value.trim();

    let valid = true;
    if (name.length < 2) {
      setFieldError('cfName', 'errCfName', 'Please enter your full name (at least 2 characters).');
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      setFieldError('cfEmail', 'errCfEmail', 'Please enter a valid email address (e.g. name@domain.com).');
      valid = false;
    }

    if (phone && !/^[+\d\s()-]{7,20}$/.test(phone)) {
      setFieldError('cfPhone', 'errCfPhone', 'Please enter a valid phone number.');
      valid = false;
    }

    if (subject.length < 3) {
      setFieldError('cfSubject', 'errCfSubject', 'Please include a short subject.');
      valid = false;
    }

    if (message.length < 10) {
      setFieldError('cfMessage', 'errCfMessage', 'Please write at least 10 characters so our team can assist you properly.');
      valid = false;
    }

    if (!valid) {
      const firstInvalid = form.querySelector('.is-invalid');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    /* Persist locally + render Confirmation */
    const refCode = `FST-ENQ-${Math.floor(1000 + Math.random() * 9000)}`;
    try {
      const prev = JSON.parse(localStorage.getItem('festivo_enquiries_v1') || '[]');
      prev.unshift({ refCode, name, email, phone, enquiryType, subject, message, createdAt: new Date().toISOString() });
      localStorage.setItem('festivo_enquiries_v1', JSON.stringify(prev.slice(0, 20)));
    } catch (_) {}

    document.getElementById('succSenderName').textContent = name.split(' ')[0];
    document.getElementById('succTopicName').textContent = enquiryType;
    document.getElementById('succRefCode').textContent = refCode;
    document.getElementById('succSenderEmail').textContent = email;

    form.classList.add('d-none');
    successBox.classList.remove('d-none');
  });

  document.getElementById('sendAnotherMsgBtn')?.addEventListener('click', () => {
    form.reset();
    clearErrors();
    syncTopicUI(false);
    successBox.classList.add('d-none');
    form.classList.remove('d-none');
  });
}

/* 05. Expandable FAQ Accordion */
function initFaqAccordion() {
  const mount = document.getElementById('contactFaqMount');
  if (!mount) return;

  const faqs = [
    {
      q: 'How can I register for an event?',
      a: 'Browse any event on Explore Events, Calendar, or Home, click Book Pass or Register Free, pick your ticket tier and quantity, and submit your details. Your digital QR pass appears right away inside My Bookings.'
    },
    {
      q: 'How do I organise an event on Festivo?',
      a: 'Select "Organising an Event" in Step 01 above or click Host an Event from any page. Share your event title, city venue, dates, and category — our Creator Studio team reviews listings within 24 hours.'
    },
    {
      q: 'Can I cancel my event registration?',
      a: 'Yes. Open My Bookings from the top navigation bar, locate your reservation code, and click Cancel Pass. Refunds follow the specific production policy shown prior to registration deadlines.'
    },
    {
      q: 'How can I check my registration status?',
      a: 'All active reservations and competition entries are saved immediately inside the My Bookings pass wallet with your confirmation code (FST-XXXX), tier, and gate check-in info.'
    },
    {
      q: 'How do I report an issue?',
      a: 'Choose "Event Registration Support" above, include your booking code or event name, and describe what happened. Urgent event-day questions can also reach our desk directly at +91 98400 24710.'
    },
    {
      q: 'How can I collaborate with Festivo?',
      a: 'We partner with student councils, independent bands, theatre guilds, craft designers, and tech communities. Choose "Partnerships & Collaborations" in the enquiry form or write to partners@festivo.live.'
    }
  ];

  mount.innerHTML = faqs.map((item, idx) => `
    <div class="faq-item ${idx === 0 ? 'is-open' : ''}">
      <button type="button" class="faq-trigger" aria-expanded="${idx === 0}" aria-controls="faqPanel${idx}">
        <span>${item.q}</span>
        <span class="faq-icon"><i class="bi bi-plus-lg"></i></span>
      </button>
      <div class="faq-panel" id="faqPanel${idx}">
        ${item.a}
      </div>
    </div>
  `).join('');

  mount.querySelectorAll('.faq-trigger').forEach(btn => {
    btn.addEventListener('click', () => {
      const parent = btn.closest('.faq-item');
      const isOpen = parent.classList.contains('is-open');
      mount.querySelectorAll('.faq-item').forEach(it => {
        it.classList.remove('is-open');
        it.querySelector('.faq-trigger').setAttribute('aria-expanded', 'false');
      });
      if (!isOpen) {
        parent.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
}

/* 07. 4-Step Animated Support Process */
function initSupportProcess() {
  const mount = document.getElementById('supportProcessMount');
  if (!mount) return;

  const steps = [
    { num: '01', title: 'Reach Out', desc: 'Send your enquiry using the topic selector & message form.' },
    { num: '02', title: 'We Receive', desc: 'Your message gets tagged with a reference code and routed immediately.' },
    { num: '03', title: 'We Review', desc: 'Our dedicated support or organizer coordinator checks your request.' },
    { num: '04', title: 'We Respond', desc: 'Our team gets back via email or direct call within hours.' }
  ];

  mount.innerHTML = steps.map(s => `
    <article class="sup-step">
      <div class="sup-step__num">${s.num}</div>
      <h3 class="sup-step__title">${s.title}</h3>
      <p class="sup-step__desc">${s.desc}</p>
    </article>
  `).join('');
}

function initContactReveal() {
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
