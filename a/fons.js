/* fons' page. The film plays the app's own launch clip once it is seen, then the promise. Below it, each .scene has a
   tall track with a pinned frame: how far you are through it picks the step (data-step) and the progress (--p). The
   price scene runs fons' pricing engine (packages/core/src/pricing.ts: pressurePct, maxPctFor, priceAt) on its demo
   evening as the clock moves from 15:00 to 21:00. The till scene counts a hold down and shows the code. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // the film
  const film = document.querySelector('.fo-film'), clip = film.querySelector('video');
  const end = () => { film.classList.add('done'); };
  const play = () => {
    film.classList.remove('done');
    if (still) { end(); return; }
    clip.currentTime = 0; clip.play().catch(end);
  };
  clip.addEventListener('ended', end);
  setTimeout(() => { if (clip.paused && !film.classList.contains('done')) end(); }, 6000); // the app's own 6 s rail
  film.querySelector('.replay').addEventListener('click', play);
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); play(); } }, { threshold: 0.4 }).observe(film);

  // the map's film plays while it is seen; under reduced motion it waits for a tap
  const map = document.querySelector('.fo-map video');
  if (still) map.controls = true;
  else new IntersectionObserver((es) => (es[0].isIntersecting ? map.play().catch(() => { map.controls = true; }) : map.pause()), { threshold: 0.25 }).observe(map);

  // the engine, as in fons (ADR 004): pressure = sales an hour needed ÷ the normal rate
  const MIN = 10, MAX = 50, clamp = (x, a, b) => Math.min(b, Math.max(a, x)), round5 = (x) => Math.round(x / 5) * 5;
  const pressurePct = (n, h, base) => clamp(round5(MIN + 10 * (n / Math.max(0.25, h) / Math.max(0.1, base) - 1)), MIN, MAX);
  const maxPctFor = (o, f) => (f >= o ? 0 : Math.floor(((1 - f / o) * 100 + 1e-9) / 5) * 5);
  const priceAt = (o, pct, f) => {
    const cents = Math.round(o * 100), tenths = Math.round((cents * (100 - pct)) / 1000);
    const short = pct >= MIN && Math.round((1 - tenths / 10 / o) * 100) < MIN;
    return Math.min(o, Math.max(f, ((short ? tenths - 1 : tenths) * 10) / 100));
  };
  const euro = (x) => x.toFixed(2).replace('.', ',') + ' €';
  const PRICE = 9.5, FLOOR = 5.5, N = 13, BASE = 1.2, UNTIL = 22;

  const pr = document.querySelector('.fo-price');
  const q = (s) => pr.querySelector(s);
  const showPrice = (p) => {
    const t = 15 + p * 6, hrs = Math.max(0.25, UNTIL - t), mins = Math.round(t * 60);
    const want = pressurePct(N, hrs, BASE), cap = maxPctFor(PRICE, FLOOR), pct = Math.min(want, cap);
    const price = priceAt(PRICE, pct, FLOOR), shown = Math.round((1 - price / PRICE) * 100);
    q('.hhmm').textContent = `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`;
    q('.left').textContent = hrs >= 1.5 ? `${Math.round(hrs)} hours to go` : hrs >= 0.75 ? 'an hour to go' : `${Math.round(hrs * 60)} minutes to go`;
    q('.now').textContent = euro(price); q('.pct').textContent = `−${shown}%`;
    q('.need').textContent = `~${Math.max(1, Math.round(N / hrs))} sales an hour`;
    pr.classList.toggle('at-floor', want > cap);
    pr.style.setProperty('--off', (shown / 50).toFixed(3));
    pr.style.setProperty('--day', ((t - 15) / 7).toFixed(3));
  };

  const till = document.querySelector('.fo-till'), mins = till.querySelector('.mins');

  const scenes = [...document.querySelectorAll('.scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1, caps: [...sec.querySelectorAll('[data-k]')] }));
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), run = r.height - innerHeight;
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue;
      const p = clamp(-r.top / Math.max(1, run), 0, 1);
      s.sec.style.setProperty('--p', p.toFixed(4));
      const k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k !== s.step) { s.step = k; s.sec.dataset.step = k; s.caps.forEach((c) => c.classList.toggle('on', +c.dataset.k === k)); }
      if (s.sec === pr) showPrice(clamp(p * 1.08, 0, 1));
      if (s.sec === till) {
        // the hold runs down through the first step, then stays where it is
        const u = clamp(p * s.n, 0, 1), left = 20 * 60 * (1 - u * 0.62);
        mins.textContent = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`;
        till.style.setProperty('--hold', (left / 1200).toFixed(4));
      }
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); tick();
})();
