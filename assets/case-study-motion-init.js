/* Case study motion, step 1 of 2. Runs in <head> before the page paints: it turns
   the motion layer on (so blocks can start hidden without a flash) and arms a
   failsafe. If case-study-motion.js has not started 3s after the page has
   finished parsing (blocked, failed to load, broken), cm-fail is added, which
   shows everything and turns every effect off. Content is never left hidden. */
(function () {
  var d = document.documentElement;
  d.classList.add('cm-on');
  document.addEventListener('DOMContentLoaded', function () {
    setTimeout(function () { if (!window.__cmReady) d.classList.add('cm-fail'); }, 3000);
  });
})();
