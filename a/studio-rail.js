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

/* The book: how far you are through the track picks the step; the camera, the boxes and the loops follow. */
(() => {
  const sec = document.querySelector('.books'); if (!sec) return;
  const track = sec.querySelector('.track'), frame = document.getElementById('bframe'), view = document.getElementById('bview');
  const caps = [...sec.querySelectorAll('.caps li')], ch = frame.querySelector('.loop.ch'), whole = frame.querySelector('.loop.whole');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  // ?loops=orig plays the loops as first made, to compare with the 2x upscale (Kairos's SeedVR2)
  if (new URLSearchParams(location.search).get('loops') === 'orig') [ch, whole].forEach((v) => { v.src = v.dataset.orig; });
  const FOCUS = [73, 45, 2.4]; // Book XXI, as on the shelf
  const edge = (v, z) => Math.min(0, Math.max(100 - 100 * z, v));
  let step = -1;
  const set = (k) => {
    if (k === step) return; step = k; frame.dataset.step = k;
    caps.forEach((c, i) => c.classList.toggle('on', i === k));
    const [fx, fy, z] = FOCUS;
    view.style.transform = k === 3 || k === 4 ? `translate(${edge(50 - z * fx, z)}%, ${edge(50 - z * fy, z)}%) scale(${z})` : '';
    if (still) return;
    if (k === 4) { ch.preload = 'auto'; ch.play().catch(() => {}); } else ch.pause();
    if (k === 5) { whole.preload = 'auto'; whole.play().catch(() => {}); } else whole.pause();
    if (k === 3) ch.preload = 'auto';
  };
  const tick = () => {
    const r = track.getBoundingClientRect(), span = r.height - innerHeight;
    const p = Math.min(0.999, Math.max(0, -r.top / span));
    set(Math.floor(p * caps.length));
  };
  addEventListener('scroll', tick, { passive: true }); addEventListener('resize', tick); tick();
})();
