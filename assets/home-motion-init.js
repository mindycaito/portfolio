/* Home page motion: runs first, in <head>, before anything paints.
   Turns the hidden "before" states on, and switches them back off if the motion script never
   loads or never finishes setting up, so the page can never stay blank. Visitors who ask for
   reduced motion never get the hidden states, so they see the page exactly as it is without motion. */
(function () {
  var d = document.documentElement;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  d.classList.add('mx-on');
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () { if (!window.__mxReady) d.classList.add('mx-fail'); }, 3500);
    setTimeout(function () { if (!window.__mxArmed) d.classList.add('mx-fail'); }, 11000);
  });
})();
