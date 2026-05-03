/* ============================================================
   SehatAI – auth.js
   Login & Signup handlers with JWT storage
   ============================================================ */

/* ---- Toast helper (re-used across pages) ---- */
function showToast(message, type = 'info') {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = message;
  el.className = `toast ${type} show`;
  setTimeout(() => el.classList.remove('show'), 3500);
}

/* ---- Field validation helper ---- */
function setError(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}
function clearErrors() {
  document.querySelectorAll('.field-error').forEach(e => e.textContent = '');
  document.querySelectorAll('.form-input').forEach(e => e.classList.remove('error'));
}
function markError(inputId, errorId, msg) {
  const input = document.getElementById(inputId);
  if (input) input.classList.add('error');
  setError(errorId, msg);
}

/* ---- Toggle password visibility ---- */
const togglePwdBtn = document.getElementById('togglePwd');
if (togglePwdBtn) {
  togglePwdBtn.addEventListener('click', () => {
    const pwdInput = document.getElementById('password');
    if (pwdInput.type === 'password') {
      pwdInput.type = 'text';
      togglePwdBtn.textContent = '🙈';
    } else {
      pwdInput.type = 'password';
      togglePwdBtn.textContent = '👁';
    }
  });
}

/* ---- Button loading state helper ---- */
function setLoading(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  const text = btn.querySelector('.btn-text');
  const spinner = btn.querySelector('.btn-spinner');
  btn.disabled = loading;
  if (text) text.style.display = loading ? 'none' : '';
  if (spinner) spinner.style.display = loading ? 'inline-block' : 'none';
}

/* ============================================================
   LOGIN
   ============================================================ */
const loginForm = document.getElementById('loginForm');
if (loginForm) {
  // Redirect if already logged in
  if (localStorage.getItem('sehat_token')) {
    window.location.href = 'dashboard.html';
  }

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    // Client-side validation
    let valid = true;
    if (!email) { markError('email', 'emailError', 'Email is required.'); valid = false; }
    if (!password) { markError('password', 'passwordError', 'Password is required.'); valid = false; }
    if (!valid) return;

    setLoading('loginBtn', true);

    try {
      const res = await apiRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.token) {
        localStorage.setItem('sehat_token', data.token);
        localStorage.setItem('sehat_user', JSON.stringify(data.user || { email }));
        showToast('Welcome back! Redirecting…', 'success');
        setTimeout(() => window.location.href = 'dashboard.html', 900);
      } else {
        showToast(data.message || 'Invalid credentials. Please try again.', 'error');
        markError('password', 'passwordError', data.message || 'Incorrect email or password.');
      }
    } catch (err) {
      showToast('Network error. Please check your connection.', 'error');
    } finally {
      setLoading('loginBtn', false);
    }
  });
}

/* ============================================================
   SIGNUP
   ============================================================ */
const signupForm = document.getElementById('signupForm');
if (signupForm) {
  // Redirect if already logged in
  if (localStorage.getItem('sehat_token')) {
    window.location.href = 'dashboard.html';
  }

  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const name     = document.getElementById('name').value.trim();
    const email    = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;

    // Client-side validation
    let valid = true;
    if (!name)  { markError('name', 'nameError', 'Full name is required.'); valid = false; }
    if (!email) { markError('email', 'emailError', 'Email is required.'); valid = false; }
    if (!password || password.length < 8) {
      markError('password', 'passwordError', 'Password must be at least 8 characters.');
      valid = false;
    }
    if (!valid) return;

    setLoading('signupBtn', true);

    try {
      const res = await apiRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({ name, email, password }),
      });

      const data = await res.json();

      if (res.ok && data.token) {
        localStorage.setItem('sehat_token', data.token);
        localStorage.setItem('sehat_user', JSON.stringify(data.user || { name, email }));
        showToast('Account created! Welcome to SehatAI 🎉', 'success');
        setTimeout(() => window.location.href = 'dashboard.html', 900);
      } else {
        showToast(data.message || 'Signup failed. Please try again.', 'error');
        if (data.message && data.message.toLowerCase().includes('email')) {
          markError('email', 'emailError', data.message);
        }
      }
    } catch (err) {
      showToast('Network error. Please check your connection.', 'error');
    } finally {
      setLoading('signupBtn', false);
    }
  });
}