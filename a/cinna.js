/* Cinna's page below the film. Each .scene has a tall track with a pinned frame: how far you are through the
   track picks its step (data-step on the section) and its progress (--p). The night map leans in on the 425,
   the window's strip slides past, and the places rail moves by its paddles. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scenes = [...document.querySelectorAll('.scene')].map((sec) => {
    const track = sec.querySelector('.track'), n = +track.dataset.steps;
    return { sec, track, n, step: -1, caps: [...sec.querySelectorAll('[data-k]')] };
  });
  const win = document.querySelector('.window'), strip = win && win.querySelector('.strip'), pane = win && win.querySelector('.pane');
  const dots = win ? [...win.querySelectorAll('.stops i')] : [];
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), run = r.height - innerHeight;
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue;
      const p = Math.min(1, Math.max(0, -r.top / Math.max(1, run)));
      s.sec.style.setProperty('--p', p.toFixed(4));
      const k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k !== s.step) {
        s.step = k; s.sec.dataset.step = k;
        s.caps.forEach((c) => c.classList.toggle('on', +c.dataset.k === k));
        dots.length && s.sec === win && dots.forEach((d, i) => d.classList.toggle('on', i <= k));
      }
      if (s.sec.classList.contains('night')) {
        // the last quarter leans in on the 425 and lights its road
        const u = Math.min(1, Math.max(0, (p - 0.7) / 0.22));
        s.sec.zoom = u; s.sec.hi = Math.min(1, Math.max(0, (p - 0.66) / 0.1));
        still && s.sec.redraw && s.sec.redraw();
      }
      if (s.sec === win) {
        const span = strip.scrollWidth - pane.clientWidth;
        strip.style.transform = `translate3d(${(-p * span).toFixed(1)}px,0,0)`;
      }
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); tick();

  // the places: paddles, and the drawn loops play only while seen
  const rail = document.querySelector('.island .rail');
  if (rail) {
    const pads = [...document.querySelectorAll('.island .pad')];
    const step = () => { const c = rail.querySelector('li'); return c.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 0); };
    pads.forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: step() * +b.dataset.dir, behavior: still ? 'auto' : 'smooth' })));
    const ends = () => { pads[0].disabled = rail.scrollLeft < 4; pads[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 4; };
    rail.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();
    if (!still) {
      const io = new IntersectionObserver((es) => es.forEach((e) => {
        const v = e.target;
        if (e.isIntersecting) { if (v.preload === 'none') v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
      }), { threshold: 0.4 });
      rail.querySelectorAll('video').forEach((v) => io.observe(v));
    }
  }
})();
