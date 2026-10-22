document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('form');
  const message = document.querySelector('.auth-message');
  const requestedPage = new URLSearchParams(window.location.search).get('next');
  const isSafeNextPage = requestedPage && !requestedPage.includes('://') && !requestedPage.startsWith('//');
  const nextPage = isSafeNextPage ? requestedPage : 'index.html';

  // Password visibility toggle
  document.querySelectorAll('[data-toggle-pwd]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetId = btn.getAttribute('data-toggle-pwd');
      const input = document.getElementById(targetId);
      if (!input) return;
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      const icon = btn.querySelector('i');
      if (icon) {
        icon.className = isPassword ? 'fa fa-eye-slash' : 'fa fa-eye';
      }
    });
  });

  // Demo Admin credentials auto-fill
  const demoAdminBtn = document.getElementById('demo-admin-btn');
  if (demoAdminBtn) {
    demoAdminBtn.addEventListener('click', () => {
      const emailInput = document.getElementById('login-email');
      const passwordInput = document.getElementById('login-password');
      if (emailInput && passwordInput) {
        emailInput.value = 'admin@culinaryking.com';
        passwordInput.value = 'admin1234';
        emailInput.focus();
        if (message) {
          message.className = 'auth-message success-state';
          message.innerHTML = '<i class="fa fa-info-circle"></i> Admin credentials filled! Click Log In to continue.';
        }
      }
    });
  }

  if (!form || !message) return;

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    message.className = 'auth-message';
    message.textContent = '';

    if (!form.checkValidity()) {
      message.innerHTML = '<i class="fa fa-exclamation-circle"></i> Please complete all fields with valid details.';
      return;
    }

    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<span>Please wait...</span> <i class="fa fa-spinner fa-spin"></i>';
    }

    const isSignup = form.id === 'signup-form';
    const payload = Object.fromEntries(new FormData(form));
    const endpoint = isSignup ? '/api/auth/signup' : '/api/auth/login';

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'same-origin',
        body: JSON.stringify(payload)
      });
      const result = await response.json();

      if (!response.ok) {
        message.className = 'auth-message';
        message.innerHTML = `<i class="fa fa-exclamation-triangle"></i> ${result.message || 'Authentication failed.'}`;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
        return;
      }

      message.className = 'auth-message success-state';
      message.innerHTML = '<i class="fa fa-check-circle"></i> Success! Preparing your gourmet dashboard...';

      setTimeout(() => {
        window.location.href = nextPage;
      }, 500);

    } catch (error) {
      message.className = 'auth-message';
      message.innerHTML = '<i class="fa fa-times-circle"></i> The server is unavailable. Please try again later.';
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    }
  });
});
