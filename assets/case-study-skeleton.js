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
// Scroll reveals are handled by assets/case-study-motion.js, shared by all four case studies.
