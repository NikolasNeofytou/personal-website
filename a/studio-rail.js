/* The studio rail: the paddles move it one piece at a time and dim at either end. */
(() => {
  const rail = document.querySelector('.studio .rail'); if (!rail) return;
  const pads = [...document.querySelectorAll('.studio .pad')];
  const step = () => { const s = rail.querySelector('.slide'); return s ? s.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 0) : rail.clientWidth * 0.8; };
  pads.forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: step() * +b.dataset.dir, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })));
  const ends = () => { pads[0].disabled = rail.scrollLeft < 4; pads[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 4; };
  rail.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();
})();

/* The studio's process: the stage in the middle of the screen chooses what the plate shows. */
(() => {
  const beats = [...document.querySelectorAll('.process .beat')], vis = [...document.querySelectorAll('#plate .vis')];
  if (!beats.length) return;
  // on a phone the plate isn't pinned: each stage carries its own copy, above its words
  beats.forEach((b) => { const v = vis.find((x) => x.dataset.k === b.dataset.k); if (!v) return;
    const pl = document.createElement('div'); pl.className = 'plate'; pl.setAttribute('aria-hidden', 'true');
    const c = v.cloneNode(true); c.classList.add('on'); c.querySelectorAll('img').forEach((i) => { i.alt = ''; }); pl.append(c); b.prepend(pl); });
  const io = new IntersectionObserver((es) => {
    for (const e of es) if (e.isIntersecting) {
      const k = e.target.dataset.k;
      beats.forEach((b) => b.classList.toggle('on', b === e.target));
      vis.forEach((v) => v.classList.toggle('on', v.dataset.k === k));
    }
  }, { rootMargin: '-45% 0px -45% 0px' });
  beats.forEach((b) => io.observe(b));
})();
