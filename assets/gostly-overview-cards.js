(() => {
  const cardGroups = [...document.querySelectorAll('[data-match-card-lines]')];
  if (!cardGroups.length) return;

  const textGroups = cardGroups.flatMap(cards =>
    ['h3', 'p'].map(selector => [...cards.querySelectorAll(selector)])
  );
  const textRange = document.createRange();

  function countLines(element) {
    textRange.selectNodeContents(element);
    return textRange.getClientRects().length;
  }

  function matchLines(elements) {
    for (const element of elements) element.style.removeProperty('max-inline-size');

    const lines = elements.map(countLines);
    const target = Math.max(...lines);
    elements.forEach((element, index) => {
      if (lines[index] === target) return;

      // Find the widest measure that adds the needed wrap without shrinking the type.
      let narrower = 0;
      let wider = element.getBoundingClientRect().width;
      while (wider - narrower > 0.0625) {
        const width = (narrower + wider) / 2;
        element.style.maxInlineSize = `${width}px`;
        if (countLines(element) >= target) narrower = width;
        else wider = width;
      }
      element.style.maxInlineSize = `${narrower}px`;
    });
  }

  let pending;
  function schedule() {
    cancelAnimationFrame(pending);
    pending = requestAnimationFrame(() => {
      textGroups.forEach(matchLines);
    });
  }

  // The card height can change after wrapping, so only react to width and type changes.
  const previousWidths = new WeakMap();
  const observer = new ResizeObserver(entries => {
    for (const {target, contentRect} of entries) {
      if (previousWidths.get(target) === contentRect.width) continue;
      previousWidths.set(target, contentRect.width);
      schedule();
    }
  });
  cardGroups.forEach(cards => observer.observe(cards));
  window.addEventListener('resize', schedule);
  document.fonts.ready.then(schedule);
  document.fonts.addEventListener('loadingdone', schedule);
  schedule();
})();
