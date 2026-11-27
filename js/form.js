/**
 * form.js: client-side validation for the contact / volunteer form.
 * Validates: full name, email, postal address, telephone (Trinidad and Tobago formats).
 * Errors are written to aria-live regions and linked with aria-describedby.
 */

/* Accepts: 868-555-1234, 868 555 1234, (868) 555-1234, 8685551234,
   +1 868 555 1234, +1-868-555-1234, 1 868 555 1234, and local 555-1234. */
const PHONE_FULL = /^(?:\+?1[\s.-]?)?\(?868\)?[\s.-]?\d{3}[\s.-]?\d{4}$/;
const PHONE_LOCAL = /^\d{3}[\s.-]?\d{4}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const NAME = /^[\p{L}][\p{L}\s'’.-]{1,}$/u;

const validators = {
  fullName(v) {
    if (!v) return 'Please enter your full name.';
    if (!NAME.test(v) || v.split(/\s+/).length < 2) return 'Enter your first and last name using letters only.';
    return '';
  },
  email(v) {
    if (!v) return 'Please enter your email address.';
    if (!EMAIL.test(v)) return 'Enter a valid email address, like name@example.com.';
    return '';
  },
  phone(v) {
    if (!v) return 'Please enter your telephone number.';
    if (!PHONE_FULL.test(v) && !PHONE_LOCAL.test(v)) return 'Use a Trinidad and Tobago number, like 868-555-1234 or +1 868 555 1234.';
    return '';
  },
  address(v) {
    if (!v) return 'Please enter your postal address.';
    if (v.length < 8 || !/[A-Za-z]/.test(v) || v.split(/\s+/).length < 2) return 'Enter your full postal address, for example: 12 Marine Square, Port of Spain.';
    return '';
  },
  message(v) {
    if (!v) return 'Please tell us a little about how you would like to help.';
    if (v.length < 10) return 'Please write at least 10 characters.';
    return '';
  },
};

export function init() {
  const form = document.getElementById('volunteer-form');
  if (!form) return;
  const submit = form.querySelector('[type="submit"]');
  const status = document.getElementById('form-status');
  const submitLabel = submit.textContent;
  let submitting = false;

  const fieldFor = (name) => form.elements[name];
  const errorFor = (name) => document.getElementById(`${name}-error`);

  function check(name) {
    const field = fieldFor(name);
    const message = validators[name](field.value.trim());
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
    errorFor(name).textContent = message; // inside an aria-live="polite" region
    return !message;
  }

  // Validate on blur; once touched, re-validate while typing.
  Object.keys(validators).forEach((name) => {
    const field = fieldFor(name);
    field.addEventListener('blur', () => field.value !== '' && check(name));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') check(name);
    });
  });

  function showStatus(type, text) {
    status.className = `form-status ${type === 'ok' ? 'form-status-ok' : 'form-status-error'}`;
    status.textContent = text;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (submitting) return; // blocks double submit
    status.textContent = '';
    status.className = '';

    const results = Object.keys(validators).map((n) => [n, check(n)]);
    const firstBad = results.find(([, ok]) => !ok);
    if (firstBad) {
      fieldFor(firstBad[0]).focus();
      showStatus('error', 'Please fix the highlighted fields and try again.');
      return;
    }

    submitting = true;
    submit.disabled = true;
    submit.textContent = 'Sending…';
    form.setAttribute('aria-busy', 'true');

    try {
      // Placeholder endpoint: validate-only "demo mode" until a real Formspree ID is added.
      if (form.action.includes('YOUR_FORM_ID')) {
        await new Promise((r) => setTimeout(r, 700));
        showStatus('ok', 'Demo mode: your details passed validation. Add a real Formspree form ID to get-involved.html to start receiving messages.');
        form.reset();
      } else {
        const res = await fetch(form.action, {
          method: 'POST',
          body: new FormData(form),
          headers: { Accept: 'application/json' },
        });
        if (!res.ok) throw new Error('Request failed');
        showStatus('ok', 'Thank you! Your message has been sent. We will reply within three working days.');
        form.reset();
      }
    } catch (err) {
      showStatus('error', 'Sorry, something went wrong sending your message. Please try again or email us directly.');
    } finally {
      form.removeAttribute('aria-busy');
      submit.textContent = submitLabel;
      // Re-enable after a short pause so rapid repeat clicks cannot double-post.
      setTimeout(() => {
        submit.disabled = false;
        submitting = false;
      }, 3000);
    }
  });
}
