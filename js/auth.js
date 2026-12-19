/* ==========================================================================
   FESTIVO Frontend Authentication Controller (login.html & register.html)
   Pure frontend validation + Google/Apple mock OAuth + local session sync
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  if (window.FestivoComponents) {
    window.FestivoComponents.renderNavbar('auth');
    window.FestivoComponents.renderFooter();
    window.FestivoComponents.renderModals();
  }

  initPasswordToggles();
  initForgotPassword();
  initLoginForm();
  initRegisterForm();
  initSocialAuthButtons();
});

function initPasswordToggles() {
  document.querySelectorAll('[data-toggle-pw]').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.dataset.togglePw);
      if (!target) return;
      const isPw = target.type === 'password';
      target.type = isPw ? 'text' : 'password';
      const icon = btn.querySelector('i');
      if (icon) icon.className = isPw ? 'bi bi-eye-slash' : 'bi bi-eye';
    });
  });
}

function initForgotPassword() {
  const openBtn = document.getElementById('forgotPwBtn');
  const closeBtn = document.getElementById('closeForgotPwBtn');
  const panel = document.getElementById('forgotPwPanel');
  const sendBtn = document.getElementById('sendResetBtn');
  const emailEl = document.getElementById('forgotPwEmail');
  const errEl = document.getElementById('errForgotPw');
  const okEl = document.getElementById('forgotPwSuccess');
  const targetEl = document.getElementById('forgotPwTarget');
  if (!openBtn || !panel) return;

  openBtn.addEventListener('click', () => {
    panel.classList.toggle('d-none');
    if (errEl) errEl.textContent = '';
    if (okEl) okEl.classList.add('d-none');
  });

  if (closeBtn) {
    closeBtn.addEventListener('click', () => panel.classList.add('d-none'));
  }

  if (sendBtn && emailEl) {
    sendBtn.addEventListener('click', () => {
      const val = emailEl.value.trim();
      if (errEl) errEl.textContent = '';
      if (okEl) okEl.classList.add('d-none');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        if (errEl) errEl.textContent = 'Enter a valid email address to receive reset steps.';
        return;
      }
      if (targetEl) targetEl.textContent = val;
      if (okEl) okEl.classList.remove('d-none');
    });
  }
}

function saveLocalUser(userObj) {
  try {
    localStorage.setItem('festivo_user_v1', JSON.stringify(userObj));
  } catch (_) {}
}

function showAuthSuccess(formId, boxId, labelId, emailElId, displayName, email) {
  const form = document.getElementById(formId);
  const box = document.getElementById(boxId);
  const lbl = document.getElementById(labelId);
  const em = document.getElementById(emailElId);
  if (form) form.classList.add('d-none');
  if (box) box.classList.remove('d-none');
  if (lbl) lbl.textContent = displayName;
  if (em) em.textContent = email;
}

function initLoginForm() {
  const form = document.getElementById('festivoLoginForm');
  if (!form) return;

  const idInput = document.getElementById('loginIdentity');
  const pwInput = document.getElementById('loginPassword');
  const errId = document.getElementById('errLoginIdentity');
  const errPw = document.getElementById('errLoginPassword');

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    errId.textContent = '';
    errPw.textContent = '';

    const identity = idInput.value.trim();
    const password = pwInput.value;

    if (identity.length < 3) {
      errId.textContent = 'Enter your registered email address or username (min 3 characters).';
      valid = false;
    } else if (identity.includes('@') && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identity)) {
      errId.textContent = 'Please enter a valid email address.';
      valid = false;
    }

    if (password.length < 6) {
      errPw.textContent = 'Password must be at least 6 characters.';
      valid = false;
    }

    if (!valid) return;

    const cleanName = identity.includes('@') ? identity.split('@')[0] : identity;
    const cleanEmail = identity.includes('@') ? identity : `${identity}@festivo.live`;
    saveLocalUser({ name: cleanName, username: cleanName, email: cleanEmail, provider: 'Festivo' });
    showAuthSuccess('festivoLoginForm', 'loginSuccessBox', 'loginUserLabel', 'loginEmailLabel', cleanName, cleanEmail);
  });
}

function initRegisterForm() {
  const form = document.getElementById('festivoRegisterForm');
  if (!form) return;

  const nameEl = document.getElementById('regName');
  const userEl = document.getElementById('regUsername');
  const emailEl = document.getElementById('regEmail');
  const pwEl = document.getElementById('regPassword');
  const confirmEl = document.getElementById('regConfirmPassword');
  const agreeEl = document.getElementById('regAgreeTerms');

  const errName = document.getElementById('errRegName');
  const errUser = document.getElementById('errRegUsername');
  const errEmail = document.getElementById('errRegEmail');
  const errPw = document.getElementById('errRegPassword');
  const errConf = document.getElementById('errRegConfirm');
  const errAgree = document.getElementById('errRegAgree');

  form.addEventListener('submit', e => {
    e.preventDefault();
    let valid = true;
    [errName, errUser, errEmail, errPw, errConf, errAgree].forEach(el => { if (el) el.textContent = ''; });

    if (nameEl.value.trim().length < 2) {
      errName.textContent = 'Please enter your full name.';
      valid = false;
    }
    if (!/^[a-zA-Z0-9._-]{3,24}$/.test(userEl.value.trim())) {
      errUser.textContent = 'Username must be 3–24 characters (letters, numbers, . or _).';
      valid = false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailEl.value.trim())) {
      errEmail.textContent = 'Enter a valid email address (e.g. name@domain.com).';
      valid = false;
    }
    if (pwEl.value.length < 6) {
      errPw.textContent = 'Create a password with at least 6 characters.';
      valid = false;
    }
    if (confirmEl.value !== pwEl.value || !confirmEl.value) {
      errConf.textContent = 'Passwords do not match. Re-enter identically.';
      valid = false;
    }
    if (!agreeEl.checked) {
      errAgree.textContent = 'Please agree to the Privacy Policy and Terms & Conditions.';
      valid = false;
    }

    if (!valid) return;

    const fullName = nameEl.value.trim();
    const email = emailEl.value.trim();
    saveLocalUser({ name: fullName, username: userEl.value.trim(), email, provider: 'Festivo' });
    showAuthSuccess('festivoRegisterForm', 'regSuccessBox', 'regUserLabel', 'regEmailLabel', fullName, email);
  });
}

function initSocialAuthButtons() {
  document.querySelectorAll('[data-social-provider]').forEach(btn => {
    btn.addEventListener('click', () => {
      const provider = btn.dataset.socialProvider;
      const isLogin = Boolean(document.getElementById('festivoLoginForm'));
      const demoName = `${provider} Guest`;
      const demoEmail = `${provider.toLowerCase()}@festivo.live`;
      saveLocalUser({ name: demoName, username: demoName.toLowerCase().replace(/\s+/g, ''), email: demoEmail, provider });

      if (isLogin) {
        showAuthSuccess('festivoLoginForm', 'loginSuccessBox', 'loginUserLabel', 'loginEmailLabel', demoName, `${provider} Account Linked (${demoEmail})`);
      } else {
        showAuthSuccess('festivoRegisterForm', 'regSuccessBox', 'regUserLabel', 'regEmailLabel', demoName, `${provider} Account Registered (${demoEmail})`);
      }
    });
  });
}
