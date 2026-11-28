/* Case study motion, step 2 of 2: the scroll-reveal shared by all four case
   studies (see case-study-motion.css for what each kind of block does).
   It looks at the blocks a page already marks with data-reveal, sorts them into
   kinds (text, media, card, tile), and reveals each one once as it scrolls into
   view; blocks that arrive together are staggered. The hero opens on load.
   Nothing is added to the layout. Pages built at runtime are handled too: blocks
   are picked up whenever they appear. */
(() => {
  const root = document.documentElement;
  if (!('IntersectionObserver' in window) || !('MutationObserver' in window)) { root.classList.add('cm-fail'); return; }

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const phone = matchMedia('(max-width: 720px)');
  const calm = () => reduce.matches || phone.matches;
  const STAGGER = [0, 90, 170, 240, 300];   // ms between blocks that arrive together
  const HERO = [0, 400, 700];               // ms: headline, mockup, intro copy
  const SETTLE = 3000;                      // ms until a block is handed back to the page's own rules
  const MEDIA = 'img, video, image-slot, canvas, iframe';
  const ARROW = /^[→↗↘↓←]$/;
  const seen = new WeakSet();

  const firstClass = el => el.classList[0] || '';
  const kindOf = el => {
    const parent = el.parentElement;
    const parentClass = parent ? String(parent.className) : '';
    const hasMedia = el.matches(MEDIA) || !!el.querySelector(MEDIA);
    const textLength = el.textContent.trim().length;
    const hasHeading = !!el.querySelector('h1, h2, h3');
    // Brand-grid tiles sit flush against each other: the text ones only fade, the rest are visuals.
    if (/brand-grid/.test(parentClass)) return hasHeading ? 'tile' : 'media';
    // A photo, mockup or visual, with at most a short caption.
    if (hasMedia && textLength < 160) return 'media';
    // A row of three or more matching blocks with a heading each: cards.
    if (hasHeading && !hasMedia && parent) {
      const group = [...parent.children].filter(c => c.hasAttribute('data-reveal') && c.tagName === el.tagName && firstClass(c) === firstClass(el));
      if (group.length >= 3) return 'card';
    }
    return 'text';
  };

  const reveal = (el, delay) => {
    el.style.setProperty('--cm-delay', delay + 'ms');
    el.classList.add('cm-in');
    setTimeout(() => el.classList.add('cm-done'), delay + SETTLE);
  };

  const io = new IntersectionObserver(entries => {
    const hit = entries.filter(e => e.isIntersecting).map(e => e.target);
    hit.sort((a, b) => {
      const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect();
      return (ra.top - rb.top) || (ra.left - rb.left);
    });
    hit.forEach((el, i) => {
      io.unobserve(el);
      reveal(el, calm() ? 0 : STAGGER[Math.min(i, STAGGER.length - 1)]);
    });
  }, { threshold: 0, rootMargin: '0px 0px -8% 0px' });

  const tag = (el, kind) => { seen.add(el); el.setAttribute('data-cm-kind', kind); };

  const adopt = el => {
    if (seen.has(el)) return;
    // A gallery reveals tile by tile instead of as one block.
    if (/(^|\s)[\w-]*(gallery|photos)(\s|$)/.test(String(el.className)) && el.children.length) {
      tag(el, 'pass');
      [...el.children].forEach(c => {
        if (seen.has(c)) return;
        tag(c, 'media');
        c.setAttribute('data-cm-gallery', '');
        io.observe(c);
      });
      return;
    }
    tag(el, kindOf(el));
    io.observe(el);
  };

  // The hero opens on load: headline, then the mockup, then the intro copy.
  const adoptHero = grid => {
    if (seen.has(grid)) return;
    seen.add(grid);
    const kids = [...grid.children];
    const mock = grid.querySelector(':scope > [data-hero-preview-pair]');
    const parts = [kids[0], mock, kids[kids.length - 1]].filter((el, i, all) => el && all.indexOf(el) === i);
    parts.forEach(el => { tag(el, el === mock ? 'media' : 'text'); });
    void root.offsetHeight;   // flush: the hidden start state must be computed before the play class is added, or nothing animates
    parts.forEach((el, i) => reveal(el, calm() ? 0 : HERO[i] || 0));
  };

  // Some pages are built by a runtime after load (their draft markup sits inside <x-dc> until then).
  // Marking up that draft would be thrown away, so wait until it has been replaced by the real page
  // (or, failing that, 8s after load).
  const building = () => !!document.querySelector('x-dc') && performance.now() < 8000;

  const scan = () => {
    if (building()) return;
    document.querySelectorAll('[data-reveal]:not([data-cm-kind])').forEach(adopt);
    document.querySelectorAll('[data-hero-preview-grid]').forEach(adoptHero);
    document.querySelectorAll('a > span').forEach(s => {
      if (!s.hasAttribute('data-cm-arrow') && ARROW.test(s.textContent.trim())) s.setAttribute('data-cm-arrow', '');
    });
  };

  // Pick up blocks whenever they appear (some pages are built by a runtime after load).
  let queued = false;
  new MutationObserver(records => {
    if (queued || !records.some(r => [...r.addedNodes].some(n => n.nodeType === 1))) return;
    queued = true;
    setTimeout(() => { queued = false; scan(); }, 0);
  }).observe(document.body, { childList: true, subtree: true });

  window.__cmReady = true;
  scan();
  setTimeout(scan, 8100);   // last resort for a runtime that never finishes
})();
