// Keep the embedded prototype at a true mobile viewport as its frame scales.
document.querySelectorAll('.cs-mobile-webpage').forEach(screen => {
  const fit = () => {
    const width = screen.getBoundingClientRect().width;
    if (width) screen.style.setProperty('--cs-preview-scale', width / 348);
  };
  fit();
  if ('ResizeObserver' in window) new ResizeObserver(fit).observe(screen);
  else window.addEventListener('resize', fit);
});
const reveals = document.querySelectorAll('[data-reveal]');
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.style.opacity = '1';
    entry.target.style.transform = 'none';
    observer.unobserve(entry.target);
  }), {threshold: 0.08});
  reveals.forEach(el => observer.observe(el));
} else reveals.forEach(el => { el.style.opacity = '1'; el.style.transform = 'none'; });
