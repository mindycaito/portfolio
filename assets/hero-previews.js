(() => {
  const pairSelector = '[data-hero-preview-pair]';
  const videoSelector = 'video[data-preview-src]';
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const enoughData = HTMLMediaElement.HAVE_FUTURE_DATA;
  const deferredSelector = '[data-preview-deferred-src], [data-preview-deferred-background]';
  const observedMedia = new WeakSet();
  const nearby = new IntersectionObserver(entries => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      nearby.unobserve(target);
      if (target.dataset.previewDeferredSrc) {
        target.setAttribute('src', target.dataset.previewDeferredSrc);
      } else {
        target.style.backgroundImage = `url("${target.dataset.previewDeferredBackground}")`;
      }
    }
  }, { rootMargin: '160px' });
  let mounted;

  function mount(pair, videos) {
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    let inView = false;
    let hasSources = false;
    let failed = false;
    let phase = 'idle';
    let attempt = 0;

    function pause() {
      if (phase === 'idle') return;
      phase = 'idle';
      attempt += 1;
      videos.forEach(video => video.pause());
    }

    function showPosters() {
      pause();
      pair.removeAttribute('data-preview-playing');
      if (!hasSources) return;
      hasSources = false;
      videos.forEach(video => {
        video.removeAttribute('src');
        video.load();
      });
    }

    function fail() {
      failed = true;
      showPosters();
    }

    function ready(video) {
      return !video.seeking && video.readyState >= enoughData;
    }

    function update() {
      if (motion.matches) {
        showPosters();
        return;
      }
      if (!inView || document.hidden) {
        pause();
        return;
      }
      if (failed) return;
      if (!hasSources) {
        hasSources = true;
        videos.forEach(video => {
          video.defaultMuted = true;
          video.muted = true;
          video.playsInline = true;
          video.preload = 'auto';
          video.src = video.dataset.previewSrc;
        });
        return;
      }
      if (phase !== 'idle' || !videos.every(ready)) return;

      // On a resume, return the leading clip to the shared position if it
      // continued briefly while the other clip was buffering.
      const position = Math.min(...videos.map(video => video.currentTime));
      const leading = videos.find(video => video.currentTime - position > 0.05);
      if (leading) {
        leading.currentTime = position;
        return;
      }

      phase = 'starting';
      const revision = ++attempt;
      Promise.all(videos.map(video => video.play())).then(() => {
        if (revision !== attempt) return;
        phase = 'playing';
        pair.setAttribute('data-preview-playing', '');
      }).catch(() => {
        if (revision === attempt) fail();
      });
    }

    for (const video of videos) {
      video.addEventListener('canplay', update, options);
      video.addEventListener('seeked', update, options);
      video.addEventListener('waiting', () => {
        if (!videos.every(ready)) pause();
      }, options);
      video.addEventListener('error', fail, options);
      video.addEventListener('ended', () => {
        if (!video.ended) return;
        pause();
        pair.removeAttribute('data-preview-playing');
        videos.forEach(clip => { clip.currentTime = 0; });
        update();
      }, options);
    }
    document.addEventListener('visibilitychange', update, options);
    motion.addEventListener('change', update, options);
    const visibility = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    visibility.observe(pair);

    return {
      pair,
      videos,
      dispose() {
        listeners.abort();
        visibility.disconnect();
        showPosters();
      },
    };
  }

  function connect() {
    // Below-hero media waits until the reader approaches it, leaving the
    // preview pair and its posters first in the startup request queue.
    for (const element of document.querySelectorAll(deferredSelector)) {
      if (observedMedia.has(element)) continue;
      observedMedia.add(element);
      nearby.observe(element);
    }
    // The standalone design export can replace the original video elements.
    if (mounted?.pair.isConnected && mounted.videos.every(video => mounted.pair.contains(video))) return;
    mounted?.dispose();
    const pair = document.querySelector(pairSelector);
    const videos = pair ? Array.from(pair.querySelectorAll(videoSelector)) : [];
    mounted = videos.length === 2 ? mount(pair, videos) : undefined;
  }

  new MutationObserver(connect).observe(document.body, { childList: true, subtree: true });
  connect();
})();
