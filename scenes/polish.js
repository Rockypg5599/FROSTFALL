// scenes/polish.js — parallax depth on scroll + springy micro-interactions glue
export function initPolish() {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;
  const layers = [document.getElementById('snow'), document.getElementById('tree'), document.getElementById('fx')];
  const factors = [0.15, 0.35, 0.05];
  let ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      const y = window.scrollY || 0;
      layers.forEach((el, i) => {
        if (el) el.style.transform = `translate3d(0, ${y * factors[i]}px, 0)`;
      });
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();
}
