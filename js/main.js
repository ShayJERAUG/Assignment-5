/**
 * main.js: the only script loaded by every page (type="module" defer).
 * It handles the mobile nav and footer year, then dynamically imports
 * page-specific, non-critical modules only when that page needs them.
 */
const VERSION = '1.0.0'; // keep in sync with ?v= in the HTML (see README: cache busting)

/* ---------- Mobile navigation ---------- */
function initNav() {
  const toggle = document.getElementById('nav-toggle');
  const menu = document.getElementById('primary-nav');
  if (!toggle || !menu) return;

  const mq = window.matchMedia('(min-width: 768px)');

  const setOpen = (open) => {
    toggle.setAttribute('aria-expanded', String(open));
    toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    menu.hidden = !open && !mq.matches;
  };

  // Start collapsed on mobile; always visible on desktop.
  setOpen(false);
  mq.addEventListener('change', () => setOpen(false));

  toggle.addEventListener('click', () => {
    setOpen(toggle.getAttribute('aria-expanded') !== 'true');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      toggle.focus();
    }
  });
}

/* ---------- Footer year ---------- */
function setYear() {
  document.querySelectorAll('[data-year]').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });
}

/* ---------- Non-critical, page-specific modules (dynamic import) ---------- */
function loadPageModules() {
  const page = document.body.dataset.page;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (page === 'events') {
    import(`./events.js?v=${VERSION}`).then((m) => m.init()).catch(console.error);
  }
  if (page === 'get-involved') {
    import(`./form.js?v=${VERSION}`).then((m) => m.init()).catch(console.error);
  }
  if (document.querySelector('[data-count]') && !reducedMotion) {
    import(`./stats.js?v=${VERSION}`).then((m) => m.init()).catch(console.error);
  }
}

initNav();
setYear();
loadPageModules();
