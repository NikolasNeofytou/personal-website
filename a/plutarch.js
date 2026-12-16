/* Plutarch's page. The film builds the mark from the Apelles study (2026-12-13, the nested Π, his pick B): the door
   first, then each band of the Π from the inside out, on past the icon's edges. The scenes below use the dictionary's real
   behaviour and data (plutarch README, lib/readings.ts, lib/cypriot-rules.ts, data/seed-words.json, ADR 002). */
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (p, n, a = {}, txt) => { const e = p.appendChild(document.createElementNS(NS, n)); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
  const PAPER = '#F5F7F9', WARM = '#E8967A';

  // the film: the nested Π of the Apelles study (his pick B), built band by band from the door outward, then
  // carried on past the icon's edges, each band a shade nearer the ink
  const film = document.querySelector('.pl-film'), svg = film.querySelector('.stage'), INK = '#0F1E2C';
  const mix = (a, b, u) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - u) + parseInt(b.substr(i + 1, 2), 16) * u).toString(16).padStart(2, '0')).join('');
  const world = el(svg, 'g', { class: 'world' });
  const OUT = 9, BANDS = [[25, 116.3, '#C9D6E2'], [51, 94.2, '#8FA9C0'], [77, 72.1, '#557592'], [103, 50, '#2B5478']];
  for (let k = 1; k <= OUT; k++) BANDS.push([103 + 26 * k, 50 - 22.1 * k, k % 2 ? mix('#22466a', INK, k / OUT) : mix('#1b3a58', INK, k / OUT)]);
  for (let i = BANDS.length - 1; i >= 0; i--) {
    const [hw, t, f] = BANDS[i];
    el(world, 'path', { d: `M${144 - hw - 13} ${t}H${144 + hw + 13}V${t + 22.1}H${144 + hw}V4000H${144 - hw}V${t + 22.1}H${144 - hw - 13}Z`, fill: f, class: 'b', style: `--i:${i}` });
  }
  el(world, 'rect', { x: 119, y: 138.4, width: 50, height: 4000, fill: '#EEF2F6', class: 'b', style: '--i:-1' });
  el(world, 'rect', { x: 132, y: 154, width: 24, height: 4000, fill: INK, class: 'door' });
  let tm = [];
  const play = () => {
    tm.forEach(clearTimeout); tm = [];
    film.classList.remove('play', 'done');
    if (still) { film.classList.add('play', 'done'); return; }
    void film.offsetWidth; film.classList.add('play');
    tm.push(setTimeout(() => film.classList.add('done'), 3400));
  };
  film.querySelector('.replay').addEventListener('click', play);
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); play(); } }, { threshold: 0.4 }).observe(film);

  // search: what is typed at each step, and which result it finds
  const search = document.querySelector('.pl-search'), typed = search.querySelector('.typed');
  const Q = ['ΘΑΛΑΣΣΑ', '  θαλασσα ', 'έκανες', 'καλοτζιαίριν'], R = [0, 0, 2, 3];
  let typing = 0, shown = -1;
  const type = (k) => {
    clearInterval(typing); const q = Q[k]; let n = 0;
    search.querySelectorAll('.r').forEach((r) => r.classList.remove('on'));
    const hit = () => search.querySelector(`.r[data-r="${R[k]}"]`).classList.add('on');
    if (still) { typed.textContent = q.replace(/ /g, ' '); hit(); return; }
    typed.textContent = '';
    typing = setInterval(() => { n++; typed.textContent = q.slice(0, n).replace(/ /g, ' '); if (n >= q.length) { clearInterval(typing); setTimeout(hit, 250); } }, 70);
  };

  // the family of γράφω (ADR 002's word_family: attested lists plus words that share the root)
  const fam = document.querySelector('.pl-xray .family');
  const KIN = ['γραφή', 'ξαναγράφω', 'συγγραφέας', 'συγγραφή', 'συγγράφω'];
  KIN.forEach((w, i) => {
    const a = -Math.PI / 2 + (i / KIN.length) * Math.PI * 2, x = Math.cos(a) * 150, y = Math.sin(a) * 92;
    el(fam, 'line', { x1: 0, y1: 0, x2: x * 0.78, y2: y * 0.78, class: 'tie', style: `--i:${i}` });
    el(fam, 'text', { x, y: y + 6, class: 'kin' + (w === 'συγγραφέας' ? ' me' : ''), style: `--i:${i}` }, w);
  });
  el(fam, 'circle', { cx: 0, cy: 0, r: 38, class: 'hub' });
  el(fam, 'text', { x: 0, y: 7, class: 'root' }, 'γράφω');

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const scenes = [...document.querySelectorAll('.scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1, caps: [...sec.querySelectorAll('[data-k]')] }));
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), run = r.height - innerHeight;
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue;
      const p = clamp(-r.top / Math.max(1, run), 0, 1);
      s.sec.style.setProperty('--p', p.toFixed(4));
      const k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k !== s.step) {
        s.step = k; s.sec.dataset.step = k; s.caps.forEach((c) => c.classList.toggle('on', +c.dataset.k === k));
        if (s.sec === search && k !== shown) { shown = k; type(k); }
      }
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); tick();

  // the Cypriot rewrite runs once it is seen
  const cy = document.querySelector('.pl-cy');
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); cy.classList.add('in'); } }, { threshold: 0.35 }).observe(cy);
})();
