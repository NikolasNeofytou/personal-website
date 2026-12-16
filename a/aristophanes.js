/* Aristophanes' page. The film plays the app's own mark motion: the thyrsus draws itself once, then the title.
   Below it, each .scene has a tall track with a pinned frame (data-step, --p). In the script scene the app's lines
   light word by word as if read aloud, and hers wait; the frieze slides the nineteen scene pictures past. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = '../assets/apps/aristophanes/';

  const film = document.querySelector('.ar-film'), draw = film.querySelector('.draw');
  let timer = 0;
  const play = () => {
    clearTimeout(timer); film.classList.remove('done', 'play');
    if (still) { film.classList.add('done'); return; }
    draw.src = `${A}thyrsus_reveal_day.webp?r=${Date.now()}`; // an animated WebP plays once, from the start, on each load
    void film.offsetWidth; film.classList.add('play');
    timer = setTimeout(() => film.classList.add('done'), 3900);
  };
  film.querySelector('.replay').addEventListener('click', play);
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); play(); } }, { threshold: 0.4 }).observe(film);

  // the revellers dance through once, when their band is seen
  const rev = document.querySelector('.ar-band .rev');
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); rev.src = still ? `${A}thyrsus_still_day.png` : rev.dataset.src; } }, { threshold: 0.5 }).observe(rev);

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const script = document.querySelector('.ar-script'), lines = [...script.querySelectorAll('.lines li')];
  const frieze = document.querySelector('.ar-frieze'), strip = frieze.querySelector('.strip'), pane = frieze.querySelector('.pane');
  const scenes = [...document.querySelectorAll('.scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1, caps: [...sec.querySelectorAll('[data-k]')] }));
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), run = r.height - innerHeight;
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue;
      const p = clamp(-r.top / Math.max(1, run), 0, 1);
      s.sec.style.setProperty('--p', p.toFixed(4));
      const k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k !== s.step) { s.step = k; s.sec.dataset.step = k; s.caps.forEach((c) => c.classList.toggle('on', +c.dataset.k === k)); }
      if (s.sec === script) {
        // one line a step; within a step the line is said word by word
        const q = clamp(p * s.n - k, 0, 1);
        lines.forEach((li, i) => {
          li.classList.toggle('past', i < k); li.classList.toggle('now', i === k);
          const ws = li.querySelectorAll('i'), lit = i < k ? ws.length : i === k ? Math.round(clamp(q * 1.35, 0, 1) * ws.length) : 0;
          ws.forEach((w, j) => w.classList.toggle('lit', j < lit));
        });
      }
      if (s.sec === frieze) strip.style.transform = `translate3d(${(-p * Math.max(0, strip.scrollWidth - pane.clientWidth)).toFixed(1)}px,0,0)`;
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); tick();
})();
