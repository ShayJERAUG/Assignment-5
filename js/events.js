/**
 * events.js: events filter (All / Workshops / Fundraisers) + accessible modal.
 * Event data lives in the HTML (works without JS, readable by search engines);
 * this module only enhances it.
 */
const FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function init() {
  initFilter();
  initModal();
}

/* ---------- Filter ---------- */
function initFilter() {
  const buttons = [...document.querySelectorAll('[data-filter]')];
  const cards = [...document.querySelectorAll('[data-event]')];
  const status = document.getElementById('filter-status');
  const labels = { all: 'all events', workshop: 'workshops', fundraiser: 'fundraisers' };

  function apply(filter) {
    let shown = 0;
    cards.forEach((card) => {
      const match = filter === 'all' || card.dataset.category === filter;
      card.hidden = !match;
      if (match) shown += 1;
    });
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.filter === filter)));
    // Announced politely to screen readers via the aria-live region.
    if (status) status.textContent = `Showing ${shown} of ${cards.length}: ${labels[filter]}.`;
  }

  buttons.forEach((b) => b.addEventListener('click', () => apply(b.dataset.filter)));
  apply('all');
}

/* ---------- Modal ---------- */
function initModal() {
  const modal = document.getElementById('event-modal');
  const panel = document.getElementById('modal-panel');
  if (!modal || !panel) return;

  const els = {
    title: document.getElementById('modal-title'),
    tag: document.getElementById('modal-tag'),
    date: document.getElementById('modal-date'),
    time: document.getElementById('modal-time'),
    place: document.getElementById('modal-place'),
    details: document.getElementById('modal-details'),
  };
  const closeButtons = modal.querySelectorAll('[data-modal-close]');
  const background = [...document.querySelectorAll('body > header, body > main, body > footer, body > a.skip-link')];
  let lastTrigger = null;

  function open(card, trigger) {
    lastTrigger = trigger;
    els.title.textContent = card.querySelector('h3').textContent;
    els.tag.textContent = card.dataset.categoryLabel;
    els.date.textContent = card.dataset.dateLabel;
    els.time.textContent = card.dataset.time;
    els.place.textContent = card.dataset.location;
    els.details.textContent = card.dataset.details;

    modal.hidden = false;
    document.body.classList.add('overflow-hidden');
    background.forEach((el) => el.setAttribute('inert', ''));
    els.title.focus(); // focus a static heading, not the dialog container (W3C APG modal pattern)
    document.addEventListener('keydown', onKeydown);
  }

  function close() {
    modal.hidden = true;
    document.body.classList.remove('overflow-hidden');
    background.forEach((el) => el.removeAttribute('inert'));
    document.removeEventListener('keydown', onKeydown);
    if (lastTrigger) lastTrigger.focus(); // return focus to where the user was
  }

  // Esc closes; Tab / Shift+Tab are trapped inside the dialog.
  function onKeydown(e) {
    if (e.key === 'Escape') {
      e.preventDefault();
      close();
      return;
    }
    if (e.key !== 'Tab') return;
    const items = [...panel.querySelectorAll(FOCUSABLE)].filter((el) => !el.closest('[hidden]'));
    if (!items.length) {
      e.preventDefault();
      els.title.focus();
      return;
    }
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && (document.activeElement === first || document.activeElement === els.title)) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    } else if (!panel.contains(document.activeElement)) {
      e.preventDefault();
      first.focus();
    }
  }

  document.querySelectorAll('[data-event] [data-open-modal]').forEach((btn) => {
    btn.addEventListener('click', () => open(btn.closest('[data-event]'), btn));
  });
  closeButtons.forEach((b) => b.addEventListener('click', close));
  // Click on the dimmed backdrop (but not inside the panel) closes too.
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
}
