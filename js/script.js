/* ============================================================
   SehatAI – script.js
   Global UI: mobile nav toggle, animations, shared utilities
   ============================================================ */

/* ---- Mobile Navbar Toggle ---- */
const navToggle = document.getElementById('navToggle');
const navLinks  = document.querySelector('.nav-links');

if (navToggle && navLinks) {
  navToggle.addEventListener('click', () => {
    const isOpen = navLinks.style.display === 'flex';
    navLinks.style.display = isOpen ? '' : 'flex';

    if (!isOpen) {
      navLinks.style.flexDirection = 'column';
      navLinks.style.position = 'absolute';
      navLinks.style.top = 'var(--header-h)';
      navLinks.style.left = '0';
      navLinks.style.right = '0';
      navLinks.style.background = 'rgba(10,12,20,.97)';
      navLinks.style.padding = '20px';
      navLinks.style.borderBottom = '1px solid var(--border)';
      navLinks.style.gap = '12px';
      navLinks.style.zIndex = '99';
    } else {
      navLinks.style.cssText = '';
    }
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!navToggle.contains(e.target) && !navLinks.contains(e.target)) {
      navLinks.style.cssText = '';
    }
  });
}

/* ---- Intersection Observer: animate cards into view ---- */
const observer = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.style.animationPlayState = 'running';
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.1 });

document.querySelectorAll('.feature-card').forEach((card, i) => {
  card.style.animationDelay = `${i * 0.1}s`;
  card.style.animationPlayState = 'paused';
  observer.observe(card);
});

/* ---- Global toast (if auth.js not loaded) ---- */
if (!window.showToast) {
  window.showToast = function(message, type = 'info') {
    const el = document.getElementById('toast');
    if (!el) return;
    el.textContent = message;
    el.className = `toast ${type} show`;
    setTimeout(() => el.classList.remove('show'), 3500);
  };
}