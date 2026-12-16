/* Tiro's story page. The lines are the engine's own, from running bluepine-agent's `npm run chat`
   (src/dialogue.ts, src/el): a booking said in one breath, a read-back put right, a regular. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // the phone rings in the kitchen, three times, then Tiro answers
  const film = document.querySelector('.ti-film');
  if (still) film.classList.add('done');
  else { requestAnimationFrame(() => film.classList.add('play')); setTimeout(() => film.classList.add('done'), 3600); }

  // sticky scenes: --p, data-step and the caption for the step
  const scenes = [...document.querySelectorAll('.ti-page .scene')].map((sec) => {
    const track = sec.querySelector('.track');
    return { sec, track, n: +track.dataset.steps, step: -1, caps: [...sec.querySelectorAll('.caps li')], marks: [...sec.querySelectorAll('[data-m],[data-s],.said [data-k],.rungs [data-k]')] };
  });
  const show = (s, k) => {
    s.caps.forEach((c) => c.classList.toggle('on', +c.dataset.k === k));
    s.marks.forEach((m) => { const at = +(m.dataset.m ?? m.dataset.s ?? m.dataset.k); m.classList.toggle('on', at <= k); m.classList.toggle('cur', at === k); });
    // the conversation scrolls so its newest line stays in view
    const talk = s.sec.querySelector('.talk');
    if (talk) { const last = [...talk.querySelectorAll('.msg.on')].pop(); const inner = talk.firstElementChild; talk.style.setProperty('--y', `${Math.min(0, talk.clientHeight - (last.offsetTop + last.offsetHeight) - 8)}px`); }
  };
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), run = r.height - innerHeight;
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue;
      const p = clamp(-r.top / Math.max(1, run), 0, 1);
      s.sec.style.setProperty('--p', p.toFixed(4));
      const k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k !== s.step) { s.step = k; s.sec.dataset.step = k; show(s, k); }
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', () => { scenes.forEach((s) => (s.step = -1)); ask(); }); tick();

  // the regular's card plays once it is seen
  const reg = document.querySelector('.ti-reg');
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); reg.classList.add('in'); } }, { threshold: 0.35 }).observe(reg);
})();
