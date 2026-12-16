/* Ludi's page. The film is the app's launch, drawn from its own constants (apps/mobile LudiLaunch.tsx and
   packages/ui brand.tsx): seven Λ planes land outside-in 90 ms apart, the ramp turns through the nest every 360 ms,
   four gold rings leave the mark, and the name lands with the gold. Below, the fixture hero (FixtureHero.tsx): the
   cage at the hour of kick-off, and at night the lamps open as the mark's planes, 150 ms apart, then the gold number. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const GOLD = '#D99520', RAMP = ['#0F3F52', '#175E77', '#2B7E96', '#63A6B7', '#A3C9D3', '#DCE9EC', GOLD];
  const PLANES = [[28, 88], [50, 72], [72, 56], [94, 40], [116, 24], [138, 10], [156, 6]];
  const plane = (apex, half) => `M90 ${apex} L${90 + half} 180 L${90 - half} 180 Z`;
  const STAGGER = 90, LAND = 280, HUE = 360, RING = 1600;

  // the launch
  const film = document.querySelector('.lu-film'), ps = film.querySelector('.planes'), rs = film.querySelector('.rings');
  const paths = PLANES.map(([a, h], i) => ps.appendChild(el('path', { d: plane(a, h), fill: RAMP[i], style: `--i:${i}` })));
  for (let i = 0; i < 4; i++) rs.appendChild(el('path', { d: plane(28, 88), fill: 'none', stroke: GOLD, 'stroke-width': 1.5, 'stroke-linejoin': 'round', style: `--r:${i}` }));
  let timers = [];
  const play = () => {
    timers.forEach(clearTimeout); timers = [];
    film.classList.remove('play', 'done'); paths.forEach((p, i) => p.setAttribute('fill', RAMP[i]));
    if (still) { film.classList.add('done'); return; }
    void film.offsetWidth; film.classList.add('play');
    const landed = PLANES.length * STAGGER + LAND;
    for (let s = 1; s <= RAMP.length; s++) timers.push(setTimeout(() => paths.forEach((p, i) => p.setAttribute('fill', RAMP[(i + s) % RAMP.length])), landed + s * HUE));
    timers.push(setTimeout(() => film.classList.add('done'), landed + HUE * RAMP.length + 200));
  };
  film.querySelector('.replay').addEventListener('click', play);
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); play(); } }, { threshold: 0.4 }).observe(film);

  // the fixture hero's lamps: [head x, head y, where the beam lands x, y], source px of the 1600-wide crop
  const LAMPS = [[160, 545, 410, 800], [682, 367, 740, 700], [1412, 372, 1140, 760]];
  const BEAM = [[46, 0, '#DCE9EC', 0.16], [32, 0, '#DCE9EC', 0.18], [18, 0, '#F2F4F3', 0.28], [6, 18, '#FFF6DA', 0.55]];
  const light = document.querySelector('.lu-lit .light'), K = 1200 / 1600;
  LAMPS.forEach(([x0, y0, x1, y1], li) => {
    const ang = (-Math.atan2(x1 - x0, y1 - y0) * 180) / Math.PI, s = Math.hypot(x1 - x0, y1 - y0) / 120;
    const g = light.appendChild(el('g', { transform: `translate(${x0 * K} ${y0 * K}) rotate(${ang}) scale(${s * K})` }));
    BEAM.forEach(([half, apex, fill, op], pi) => g.appendChild(el('path', { d: `M0 ${apex} L${-half} 120 L${half} 120 Z`, fill, 'fill-opacity': op, style: `--d:${400 + li * 150 + pi * 50}ms` })));
  });

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const scenes = [...document.querySelectorAll('.scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1, caps: [...sec.querySelectorAll('[data-k]')] }));
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), run = r.height - innerHeight;
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue;
      const p = clamp(-r.top / Math.max(1, run), 0, 1);
      s.sec.style.setProperty('--p', p.toFixed(4));
      const k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k !== s.step) { s.step = k; s.sec.dataset.step = k; s.caps.forEach((c) => c.classList.toggle('on', +c.dataset.k === k)); }
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); tick();
})();
