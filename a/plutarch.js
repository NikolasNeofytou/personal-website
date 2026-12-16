/* Plutarch's page. The film builds the mark, direction C of plutarch-logo (Parallel lives): on Prussian ink, the faint
   lines of Plutarch's own Life of Alexander; two columns rise, the lintel comes down on them, the one warm note lands
   between, and more pairs stand outward under the lintel, each fainter. The scenes below use the dictionary's real
   behaviour and data (plutarch README, lib/readings.ts, lib/cypriot-rules.ts, data/seed-words.json, ADR 002). */
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (p, n, a = {}, txt) => { const e = p.appendChild(document.createElementNS(NS, n)); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
  const PAPER = '#F5F7F9', WARM = '#E8967A';

  // the film, in the icon's 96-unit grid: lintel y 26 (8 thick, x 20–76), columns at x 34 and 62 from y 30 to 74, dot (48, 54)
  const film = document.querySelector('.pl-film'), svg = film.querySelector('.stage');
  const T = 'Τὸν Ἀλεξάνδρου τοῦ βασιλέως βίον καὶ τὸν Καίσαρος, ὑφ᾽ οὗ κατελύθη Πομπήιος, ἐν τούτῳ τῷ βιβλίῳ γράφοντες, διὰ τὸ πλῆθος τῶν ὑποκειμένων πράξεων οὐδὲν ἄλλο προεροῦμεν ἢ παραιτησόμεθα τοὺς ἀναγινώσκοντας, ἐὰν μὴ πάντα μηδὲ καθ᾽ ἕκαστον ἐξειργασμένως τι τῶν περιβοήτων ἀπαγγέλλωμεν. ';
  const text = el(svg, 'g', { class: 'lines' });
  for (let i = -9; i < 18; i++) { const off = ((i * 53) % T.length + T.length) % T.length; el(text, 'text', { x: -520, y: i * 15, style: `--i:${i + 9}` }, (T.slice(off) + T + T).slice(0, 230)); }
  const W = 8, beam = el(svg, 'g', { class: 'beam' });
  el(beam, 'rect', { x: -480, y: 22, width: 1056, height: W, class: 'run' });
  const pairs = el(svg, 'g', { class: 'pairs' });
  for (let k = 1; k <= 7; k++) for (const side of [-1, 1]) for (const x of [34, 62]) el(pairs, 'rect', { x: x + side * k * 84 - W / 2, y: 30, width: W, height: 44, style: `--k:${k};--a:${(0.42 * Math.pow(0.7, k - 1)).toFixed(3)}` });
  const mark = el(svg, 'g', { class: 'mark' });
  el(mark, 'rect', { x: 30, y: 30, width: W, height: 44, class: 'col c1' });
  el(mark, 'rect', { x: 58, y: 30, width: W, height: 44, class: 'col c2' });
  el(mark, 'rect', { x: 20, y: 22, width: 56, height: W, class: 'lintel' });
  el(mark, 'circle', { cx: 48, cy: 54, r: 4.5, class: 'dot', fill: WARM });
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
