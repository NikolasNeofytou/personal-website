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

  // the player card (docs/plans/player-card-v2.md, PlayerCardFront.tsx): mark 124 at top 46 of a 362-wide hero, echo rings
  // of the mark's outline at [175, 245, 325, 420] around its centroid (markTop + 0.674 x size), opacities .6 .44 .3 .18
  const card = document.querySelector('.lu-card');
  const mk = card.querySelector('.mk'), echo = card.querySelector('.echo');
  PLANES.forEach(([a, h], i) => mk.appendChild(el('path', { d: plane(a, h), fill: RAMP[i] })));
  [175, 245, 325, 420].forEach((S, i) => {
    const k = S / 180, cy = 46 + 0.674 * 124;
    echo.appendChild(el('path', { d: plane(28, 88), fill: 'none', 'stroke-width': 1.5 / k, 'stroke-linejoin': 'round', 'stroke-opacity': [0.6, 0.44, 0.3, 0.18][i], transform: `translate(${181 - 90 * k} ${cy - 129.3 * k}) scale(${k})` }));
  });
  const FACTIONS = [['AVRATA', '#D99520'], ['VENETA', '#5BA9C6'], ['PRASINA', '#5DB585'], ['RVSSATA', '#E8735A'], ['ALBATA', '#DCE9EC']];
  const tag = card.querySelector('.tag b'), facts = [...card.querySelectorAll('.factions li')];
  const setF = (i) => { card.style.setProperty('--fh', FACTIONS[i][1]); tag.textContent = FACTIONS[i][0]; facts.forEach((li, j) => li.classList.toggle('on', j === i)); };
  let fi = 3; setF(3);
  setInterval(() => { if (card.dataset.step === '1') { fi = (fi + 1) % FACTIONS.length; setF(fi); } else if (fi !== 3) { fi = 3; setF(3); } }, still ? 2400 : 1400);

  // Ludi TV (docs/plans/ludi-tv/screens.md, direction A, the matchday programme): before kick-off, live, full time
  const tv = document.querySelector('.lu-tv'), cd = tv.querySelector('.cd'), mEl = tv.querySelector('.m'), s1 = tv.querySelector('.s1'), s2 = tv.querySelector('.s2');
  const moments = [...tv.querySelectorAll('.moments li')], GOALS = [[12, 1, 0], [31, 1, 1], [44, 2, 1]];
  let secs = 600, minute = 0, last = '';
  const show = (m) => { const g = GOALS.filter(([at]) => at <= m); const sc = g.length ? g[g.length - 1] : [0, 0, 0]; s1.textContent = sc[1]; s2.textContent = sc[2]; moments.forEach((li, i) => li.classList.toggle('on', i < g.length)); mEl.textContent = m >= 50 ? 'Full time' : `${m}′`; };
  setInterval(() => {
    const st = tv.dataset.step || '0';
    if (st !== last) { last = st; if (st === '0') { secs = 600; minute = 0; } if (st === '1') minute = still ? 47 : 0; if (st === '2') minute = 50; show(st === '0' ? 0 : minute); }
    if (st === '0') { secs = Math.max(0, secs - 1); cd.textContent = `${String(Math.floor(secs / 60)).padStart(2, '0')}:${String(secs % 60).padStart(2, '0')}`; }
    if (st === '1' && minute < 47) { minute++; show(minute); }
  }, 250);

  // ten players and a ball, moving on the cage's floor (its four corners read off the painting as shown)
  const field = tv.querySelector('.play'), Q = [[6.4, 38.7], [86.4, 20.7], [153.6, 43.2], [78.4, 79.2]];
  const onPitch = (u, v) => { const [a, b, c, d] = Q, x0 = a[0] + (b[0] - a[0]) * u, y0 = a[1] + (b[1] - a[1]) * u, x1 = d[0] + (c[0] - d[0]) * u, y1 = d[1] + (c[1] - d[1]) * u; return [x0 + (x1 - x0) * v, y0 + (y1 - y0) * v]; };
  const men = Array.from({ length: 10 }, (_, i) => ({ e: field.appendChild(el('ellipse', { rx: 1.3, ry: 1.9, class: i < 5 ? 'p1' : 'p2' })), u: i < 5 ? 0.15 + (i % 3) * 0.13 : 0.85 - (i % 3) * 0.13, v: 0.2 + (i % 5) * 0.15, ph: i * 1.7 }));
  const ball = field.appendChild(el('circle', { r: 0.9, class: 'ball' }));
  const run = (t) => {
    if (tv.dataset.step === '1' && !still) {
      const T = t / 1000, bu = 0.5 + 0.32 * Math.sin(T * 0.5), bv = 0.5 + 0.3 * Math.sin(T * 0.83);
      men.forEach((m, i) => { const u = m.u * 0.6 + bu * 0.4 + 0.05 * Math.sin(T * 0.9 + m.ph), v = m.v * 0.6 + bv * 0.4 + 0.06 * Math.cos(T * 0.7 + m.ph); const [x, y] = onPitch(u, v); m.e.setAttribute('cx', x.toFixed(2)); m.e.setAttribute('cy', (y - 1.6).toFixed(2)); });
      const [x, y] = onPitch(bu, bv); ball.setAttribute('cx', x.toFixed(2)); ball.setAttribute('cy', y.toFixed(2));
    }
    requestAnimationFrame(run);
  };
  requestAnimationFrame(run);

  // the features: each tile draws itself once it is on screen
  const feat = document.querySelector('.lu-feat');
  const svg = (sel) => feat.querySelector(sel + ' svg');
  const add = (g, n, a, txt) => { const e = g.appendChild(el(n, a)); if (txt) e.textContent = txt; return e; };
  { // find my replacement: the seat moves across, the share comes back
    const g = svg('.rep');
    add(g, 'circle', { cx: 60, cy: 70, r: 26, class: 'av' }); add(g, 'text', { x: 60, y: 76, class: 'avt' }, 'E');
    add(g, 'circle', { cx: 240, cy: 70, r: 26, class: 'av' }); add(g, 'text', { x: 240, y: 76, class: 'avt' }, 'M');
    add(g, 'text', { x: 60, y: 122, class: 'cap' }, 'CAN’T MAKE IT'); add(g, 'text', { x: 240, y: 122, class: 'cap' }, 'TAKES IT');
    const seat = add(g, 'g', { class: 'seat' }); add(seat, 'rect', { x: 92, y: 52, width: 54, height: 22, rx: 11 }); add(seat, 'text', { x: 119, y: 67 }, 'SEAT');
    const coin = add(g, 'g', { class: 'coin' }); add(coin, 'circle', { cx: 200, cy: 98, r: 11 }); add(coin, 'text', { x: 200, y: 102 }, '€');
  }
  { // find us an opponent: five, VS, an empty side the first captain fills
    const g = svg('.opp');
    for (let i = 0; i < 5; i++) add(g, 'circle', { cx: 30 + (i % 3) * 26 + (i > 2 ? 13 : 0), cy: i > 2 ? 90 : 56, r: 10, class: 'us' });
    add(g, 'text', { x: 150, y: 79, class: 'vs' }, 'VS');
    add(g, 'rect', { x: 186, y: 34, width: 100, height: 76, rx: 14, class: 'block' });
    for (let i = 0; i < 5; i++) add(g, 'circle', { cx: 210 + (i % 3) * 26 + (i > 2 ? 13 : 0), cy: i > 2 ? 90 : 56, r: 10, class: 'them', style: `--i:${i}` });
    add(g, 'text', { x: 236, y: 130, class: 'cap' }, 'FIRST CLAIM WINS');
  }
  { // keeper wanted: the open seat in goal, gold, taken
    const g = svg('.gk');
    add(g, 'path', { d: 'M110 112 V40 H190 V112', class: 'goal' }); add(g, 'path', { d: 'M110 40 L122 52 H178 L190 40 M122 52 V112 M178 52 V112', class: 'net' });
    for (let i = 0; i < 6; i++) add(g, 'circle', { cx: i < 3 ? 30 + i * 22 : 226 + (i - 3) * 22, cy: 92, r: 8, class: 'us' });
    add(g, 'circle', { cx: 150, cy: 88, r: 12, class: 'keep' });
    add(g, 'text', { x: 150, y: 132, class: 'cap gold' }, 'PLAYS FREE');
  }
  { // fair teams: ten levels, two even sides, bibs and shirts
    const g = svg('.fair');
    const LV = [5, 2, 4, 3, 1, 4, 3, 2, 5, 1];
    const order = LV.map((v, i) => [v, i]).sort((a, b) => b[0] - a[0]);
    const side = {}; let a = 0, b = 0, na = 0, nb = 0;
    order.forEach(([v, i]) => { if ((a <= b && na < 5) || nb >= 5) { side[i] = [0, na++]; a += v; } else { side[i] = [1, nb++]; b += v; } });
    add(g, 'text', { x: 75, y: 18, class: 'cap h' }, 'BIBS'); add(g, 'text', { x: 225, y: 18, class: 'cap h' }, 'SHIRTS');
    LV.forEach((v, i) => {
      const x0 = 24 + i * 28, y0 = 70, [sd, k] = side[i], x1 = (sd ? 175 : 25) + k * 25, y1 = 70;
      const c = add(g, 'g', { class: 'pl' + (sd ? '' : ' bib'), style: `--dx:${x1 - x0}px;--dy:${y1 - y0}px;--i:${i}` });
      add(c, 'circle', { cx: x0, cy: y0, r: 11 }); add(c, 'text', { x: x0, y: y0 + 4 }, v);
    });
    add(g, 'text', { x: 75, y: 120, class: 'cap sum' }, `LEVEL ${a}`); add(g, 'text', { x: 225, y: 120, class: 'cap sum' }, `LEVEL ${b}`);
  }
  { // the crest (apps/mobile src/lib/crest.ts): a ring segment per seat from twelve, the field's hoops, the kickoff hour
    const g = svg('.crest'), cx = 150, cy = 70, R = 52, N = 10, gap = 0.06;
    const pt = (r, t) => `${(cx + r * Math.sin(t)).toFixed(2)} ${(cy - r * Math.cos(t)).toFixed(2)}`;
    const SEAT = ['k', 't', 't', 't', 't', 't', 't', 'o', 'o', 'o'];
    SEAT.forEach((s, i) => { const t0 = (i / N) * 2 * Math.PI + gap, t1 = ((i + 1) / N) * 2 * Math.PI - gap; add(g, 'path', { d: `M${pt(R, t0)} A${R} ${R} 0 0 1 ${pt(R, t1)}`, class: 'seg ' + s, pathLength: 1, style: `--i:${i}` }); });
    add(g, 'circle', { cx, cy, r: 42, class: 'field' });
    const clip = add(g, 'clipPath', { id: 'luCrest' }); add(clip, 'circle', { cx, cy, r: 42 });
    const hp = add(g, 'g', { 'clip-path': 'url(#luCrest)', class: 'hoops' });
    add(hp, 'rect', { x: cx - 42, y: cy - 42 + (22 / 64) * 84, width: 84, height: (7 / 64) * 84 }); add(hp, 'rect', { x: cx - 42, y: cy - 42 + (36 / 64) * 84, width: 84, height: (7 / 64) * 84 });
    add(g, 'text', { x: cx, y: cy + 8, class: 'hr' }, '20'); add(g, 'text', { x: cx, y: cy + 26, class: 'wd' }, 'TUE');
    add(g, 'text', { x: cx, y: 139, class: 'cap short' }, '3 SHORT');
  }
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.35 });
  feat.querySelectorAll('.t').forEach((t) => io.observe(t));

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
