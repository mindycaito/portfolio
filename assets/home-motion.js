/* HOME PAGE MOTION: plays each [data-mx] unit once, when its top edge reaches 90% of the way down the
   screen. Styles are in assets/home-motion.css. Units that arrive together are staggered (top to bottom,
   then left to right).
   This is a plain position check rather than IntersectionObserver, because Chrome treats a unit's own
   clip-path as its visible area and would never see a unit that is still clipped away. */
(function () {
  'use strict';
  window.__mxReady = true;
  var root = document.documentElement;
  var DUR = 1100, GAP = 80, LINE = .9;

  /* The page is built by support.js after load; wait for the real DOM before touching anything. */
  function whenBuilt(cb) {
    var t0 = performance.now();
    (function wait() {
      var built = !document.querySelector('x-dc') && document.querySelector('[data-mx]');
      if (built || performance.now() - t0 > 9000) cb();
      else setTimeout(wait, 50);
    })();
  }

  whenBuilt(function () {
    if (!root.classList.contains('mx-on')) { window.__mxArmed = true; return; }   /* reduced motion: leave the page alone */

    var left = [].slice.call(document.querySelectorAll('[data-mx]'));

    function play(el, delay) {
      el.style.setProperty('--mx-delay', delay + 'ms');
      el.classList.add('mx-in');
      setTimeout(function () { el.classList.add('mx-done'); }, DUR + delay + 250);
    }

    function check() {
      var vh = innerHeight, hit = [];
      left = left.filter(function (el) {
        var r = el.getBoundingClientRect();
        if (r.height === 0 && r.width === 0) return true;      /* display:none (e.g. the tablet-only blue streamer on desktop) */
        if (r.top < vh * LINE) { hit.push([el, r]); return false; }
        return true;
      });
      hit.sort(function (a, b) { return Math.abs(a[1].top - b[1].top) > 40 ? a[1].top - b[1].top : a[1].left - b[1].left; });
      hit.forEach(function (h, i) { play(h[0], Math.min(i, 4) * GAP); });
      if (!left.length) { removeEventListener('scroll', check); removeEventListener('resize', check); }
    }

    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    var iv = setInterval(check, 200);                          /* catches layout that settles after load */
    setTimeout(function () { clearInterval(iv); }, 8000);
    check();
    window.__mxArmed = true;
  });
})();
