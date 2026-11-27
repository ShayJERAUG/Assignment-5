/** Count-up animation for impact stats. Real numbers are already in the HTML, so this is progressive enhancement. */
export function init() {
  const items = document.querySelectorAll('[data-count]');
  if (!('IntersectionObserver' in window)) return;

  const format = new Intl.NumberFormat('en-TT');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        animate(entry.target);
      });
    },
    { threshold: 0.4 }
  );

  function animate(el) {
    const target = Number(el.dataset.count);
    const duration = 1200;
    const start = performance.now();
    function frame(now) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3);
      el.textContent = format.format(Math.round(target * eased));
      if (t < 1) requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  items.forEach((el) => observer.observe(el));
}
