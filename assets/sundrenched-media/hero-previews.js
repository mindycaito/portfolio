// Keep the opening posters still when a visitor prefers reduced motion.
(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const previews = document.querySelectorAll('header video.cs-clip');
  const update = () => previews.forEach(video => {
    video.muted = true;
    video.loop = true;
    video.autoplay = !motion.matches;
    if (motion.matches) video.pause();
    else video.play().catch(() => {});
  });
  motion.addEventListener('change', update);
  update();
})();
