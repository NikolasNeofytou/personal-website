/* Aiantas's story page. The mark is the club's ring: the app's purple tile with its A, and round it the rings the club
   website draws behind every card (squad-sheet site/assets/art-crest-rings.svg: a gold hairline, a purple band, a dashed
   gold ring, a lilac one, a wider purple band). Each scene is another ring outward, one more circle of people the
   record reaches: the coach, the match, the village, the league. The data is the club's own, as the coach published
   it on 10 Nov 2026 (squad-sheet design/published.json): the squad's numbers, the match at Menoú, the season's
   results and the league's programme. Players appear by number only. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mk = (p, n, a = {}, txt) => { const e = p.appendChild(document.createElementNS(NS, n)); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
  const mix = (a, b, u) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - u) + parseInt(b.substr(i + 1, 2), 16) * u).toString(16).padStart(2, '0')).join('');
  const C = { night: '#0b0b0b', tile: '#6A1B9A', purple: '#5c2d91', lilac: '#8a5cc7', gold: '#bc9b4a', cream: '#fae7a6', paper: '#f6f6f4', ink: '#141414', mute: '#5b5751', win: '#34D07A', draw: '#9AA8B8', loss: '#FF7A62' };
  const f1 = (v) => v.toFixed(1);
  const pol = (cx, cy, r, deg) => { const a = (deg - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  const arc = (cx, cy, r, d0, d1) => { // clockwise from d0 to d1 degrees, 0 at the top
    if (d1 - d0 >= 359.99) return `M${f1(cx)} ${f1(cy - r)}A${f1(r)} ${f1(r)} 0 1 1 ${f1(cx)} ${f1(cy + r)}A${f1(r)} ${f1(r)} 0 1 1 ${f1(cx)} ${f1(cy - r)}`;
    const [x0, y0] = pol(cx, cy, r, d0), [x1, y1] = pol(cx, cy, r, d1);
    return `M${f1(x0)} ${f1(y0)}A${f1(r)} ${f1(r)} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${f1(x1)} ${f1(y1)}`;
  };
  // the app icon's A, on a 1024 square centred on 512, as a path (a condensed bold A, its counter cut out)
  const A = (cx, cy, s) => {
    const P = (pts) => 'M' + pts.map(([x, y]) => `${f1(cx + (x - 512) * s)} ${f1(cy + (y - 512) * s)}`).join('L') + 'Z';
    return P([[440, 250], [584, 250], [744, 780], [628, 780], [600, 668], [424, 668], [396, 780], [280, 780]]) + P([[446, 576], [578, 576], [512, 318]]);
  };
  const star = (g, x, y, r, fill, cls) => {
    const p = []; for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = (i * 36 - 90) * Math.PI / 180; p.push(`${f1(x + rr * Math.cos(a))} ${f1(y + rr * Math.sin(a))}`); }
    return mk(g, 'polygon', { points: p.join(' '), fill, class: cls || '' });
  };

  // the rings, in units of the tile's radius, as art-crest-rings.svg spaces them (230, 262, 300, 360, 440, 520, 610,
  // 720 round a 190 crest), carried on outward a shade nearer the night each time
  const RINGS = [
    [1.21, C.gold, 0.016], [1.38, C.purple, 0.14], [1.58, C.gold, 0.008, '0.02 0.05'], [1.89, C.lilac, 0.011],
    [2.32, C.purple, 0.24], [2.74, C.gold, 0.008], [3.21, C.lilac, 0.011, '0.01 0.07'], [3.79, C.purple, 0.37],
  ];
  for (let k = 1; k <= 6; k++) { const u = k / 7, r = 3.79 * Math.pow(1.3, k); RINGS.push([r * 1.1, mix(C.gold, C.night, 0.35 + u * 0.55), 0.008], [r * 1.3, mix(C.purple, C.night, 0.25 + u * 0.6), 0.37 * Math.pow(1.3, k)]); }

  // ── the film: the tile and its A, then the rings come out of it one by one, the two stars on the first
  const film = document.querySelector('.ai-film');
  if (film) {
    const svg = film.querySelector('.art'), g = film.querySelector('.world');
    const draw = () => {
      g.replaceChildren();
      const W = svg.clientWidth, H = svg.clientHeight, phone = W < 820;
      const R = phone ? Math.min(W * 0.13, H * 0.075) : Math.min(H * 0.1, W * 0.07);
      const cx = phone ? W * 0.5 : W * 0.64, cy = phone ? H * 0.34 : H * 0.46;
      mk(g, 'rect', { x: 0, y: 0, width: W, height: H, fill: C.night });
      RINGS.forEach(([r, stroke, w, dash], i) => mk(g, 'circle', { cx, cy, r: f1(r * R), fill: 'none', stroke, 'stroke-width': f1(Math.max(1, w * R)), 'stroke-dasharray': dash ? dash.split(' ').map((v) => f1(v * R * 6)).join(' ') : 'none', class: 'rg', style: `--i:${i}` }));
      [-1, 1].forEach((s) => star(g, cx + s * 1.58 * R, cy, R * 0.09, C.gold, 'st'));
      mk(g, 'rect', { x: f1(cx - R), y: f1(cy - R), width: f1(2 * R), height: f1(2 * R), rx: f1(R * 0.375), fill: C.tile, class: 'tile' });
      mk(g, 'path', { d: A(cx, cy, (2 * R) / 1024 * 0.95), fill: '#fff', 'fill-rule': 'evenodd', class: 'tile' });
    };
    draw(); addEventListener('resize', draw);
    if (still) film.classList.add('play', 'done');
    else requestAnimationFrame(() => { film.classList.add('play'); setTimeout(() => film.classList.add('done'), 1900); });
  }

  // ── the data, as published
  const SQUAD = ['2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '16', '17', '18', '19', '22', '23', '24', '30', '40', '61', '77', '95', '98', '99'];
  // Αστέρας Μενεού 0–4, 30 Oct: [number, started, minutes]; goals [minute, scorer]
  const MEN = [['3', 1, 90], ['4', 1, 90], ['5', 1, 45], ['6', 1, 72], ['9', 1, 90], ['10', 1, 90], ['11', 1, 90], ['17', 1, 90], ['18', 1, 72], ['19', 1, 45], ['98', 1, 90], ['2', 0, 45], ['12', 0, 45], ['7', 0, 18], ['61', 0, 18]];
  const MEN_G = [[21, '5'], [45, '9'], [56, '9'], [69, '9']];
  const SEASON = [['Βεργίνα', 1, 0, 1], ['Αγγλισίδες', 2, 3, 1], ['Ονήσιλος', 6, 1, 1], ['Κώμα Γυαλού', 2, 0, 1], ['Ξυλοτύμπου', 2, 3, 1], ['Θύελλα', 3, 0, 1], ['Ομόνοια', 3, 2, 1],
    ['Κόρνος', 0, 3, 0], ['Ομόνοια', 2, 3, 0], ['Διγενής', 2, 1, 0], ['Αστέρας', 4, 0, 0], ['Ορφέας', 1, 1, 0]];
  const CLUBS = ['Αίαντας', 'Κόρνος', 'Ομόνοια', 'Διγενής', 'Αστέρας', 'Ορφέας', 'Άδωνις', 'Αετός'];
  const LEAGUE = [[1, 1, 0, '3–0'], [1, 2, 3, '1–0'], [1, 6, 5, '2–0'], [1, 7, 4, '9–1'], [2, 7, 6, '8–1'], [2, 4, 3, '1–2'], [2, 5, 1, '2–0'], [2, 0, 2, '2–3'], [3, 3, 0, '1–2'], [3, 1, 7, '0–3'],
    [3, 2, 5, '4–0'], [3, 6, 4, '8–3'], [4, 7, 2, '3–3'], [4, 4, 0, '0–4'], [4, 5, 3, '3–0'], [4, 6, 1, '2–1'], [5, 1, 4, '7–0'], [5, 2, 6, '2–0'], [5, 0, 5, '1–1'], [5, 3, 7, '0–7'],
    [6, 7, 0], [6, 4, 5], [6, 1, 2], [6, 6, 3], [7, 3, 1], [7, 2, 4], [7, 5, 7], [7, 0, 6]];
  const PTS = CLUBS.map(() => 0);
  LEAGUE.forEach(([, h, a, s]) => { if (!s) return; const [x, y] = s.split('–').map(Number); PTS[h] += x > y ? 3 : x === y ? 1 : 0; PTS[a] += y > x ? 3 : x === y ? 1 : 0; });

  const box = (svg) => { const W = svg.clientWidth, H = svg.clientHeight; svg.setAttribute('viewBox', `0 0 ${W} ${H}`); svg.replaceChildren(); return { W, H, cx: W / 2, cy: H / 2, R: Math.min(W, H) / 2 }; };

  // ── the touchline: the squad's 26 numbers round the ring, marked here / away / excused
  const AWAY = new Set(['8', '24', '95']), EXC = new Set(['13', '77']);
  const drawTouch = (k) => {
    const svg = document.querySelector('.ai-touch .ring'), { cx, cy, R } = box(svg), r = R * 0.8, n = SQUAD.length, nr = clamp(R * 0.085, 13, 22);
    mk(svg, 'circle', { cx, cy, r: f1(r), class: 'trk' + (k === 2 ? ' off' : '') + (k === 3 ? ' sync' : '') });
    SQUAD.forEach((num, i) => {
      const [x, y] = pol(cx, cy, r, (i / n) * 360), st = k === 0 ? '' : AWAY.has(num) ? 'away' : EXC.has(num) ? 'exc' : 'here';
      const g = mk(svg, 'g', { class: `pl ${st}`, style: `--i:${i}` });
      mk(g, 'circle', { cx: f1(x), cy: f1(y), r: f1(nr) });
      mk(g, 'text', { x: f1(x), y: f1(y + nr * 0.36) }, num);
    });
        const mid = [['26', 'players, 2026–27'], ['One tap', 'a player, one hand'], ['No signal', 'saved on this phone'], ['Synced', 'one season, every phone']][k];
    mk(svg, 'text', { x: cx, y: cy - 2, class: 'big' + (k >= 1 ? ' word' : '') }, mid[0]);
    mk(svg, 'text', { x: cx, y: cy + R * 0.14, class: 'sub' }, mid[1]);
    if (k === 2) { const g = mk(svg, 'g', { class: 'bars' }); for (let i = 0; i < 4; i++) mk(g, 'rect', { x: f1(cx - 22 + i * 12), y: f1(cy - R * 0.3 - (i + 1) * 7), width: 8, height: f1((i + 1) * 7), rx: 1.5 }); mk(g, 'line', { x1: f1(cx - 28), y1: f1(cy - R * 0.3 - 32), x2: f1(cx + 28), y2: f1(cy - R * 0.3 + 4) }); }
  };

  // ── match day: one ring a player, the clock round the outside; a ring is the ninety minutes, its arc his time on
  const drawMins = (k) => {
    const svg = document.querySelector('.ai-mins .clock'), { cx, cy, R } = box(svg), Ro = R * 0.84, Ri = R * 0.3, n = MEN.length, step = (Ro - Ri) / (n - 1);
    const deg = (m) => (m / 90) * 360, w = Math.max(2.5, step * 0.55);
    mk(svg, 'circle', { cx, cy, r: f1(Ro + step * 1.6), class: 'dial' });
    [0, 15, 30, 45, 60, 75].forEach((m) => { const [x0, y0] = pol(cx, cy, Ro + step * 1.1, deg(m)), [x1, y1] = pol(cx, cy, Ro + step * 2.1, deg(m)); mk(svg, 'line', { x1: f1(x0), y1: f1(y0), x2: f1(x1), y2: f1(y1), class: 'tick' }); });
    const [tx, ty] = pol(cx, cy, Ro + step * 3.2, 0); mk(svg, 'text', { x: f1(tx), y: f1(ty + 4), class: 'mn' }, "0′ / 90′");
    let total = 0;
    MEN.forEach(([num, started, mins], i) => {
      const r = Ro - i * step, from = started ? 0 : 90 - mins, to = started ? mins : 90; total += mins;
      mk(svg, 'circle', { cx, cy, r: f1(r), class: 'lane', 'stroke-width': f1(w) });
      if (k === 0 && started) mk(svg, 'path', { d: arc(cx, cy, r, 0, 360), class: 'plan', 'stroke-width': f1(w), style: `--i:${i}` });
      if (k >= 1) mk(svg, 'path', { d: arc(cx, cy, r, deg(from), deg(to)), class: 'on' + (started ? '' : ' sub'), 'stroke-width': f1(w), style: `--i:${i}` });
      if (k >= 2) MEN_G.forEach(([m, s], j) => { if (s !== num) return; const [x, y] = pol(cx, cy, r, deg(m)); star(svg, x, y, Math.max(5, w * 1.1), C.gold, 'goal').style.setProperty('--i', j); });
    });
    if (k >= 1) [45, 72].forEach((m) => { const [x, y] = pol(cx, cy, Ro + step * 1.6, deg(m)); mk(svg, 'circle', { cx: f1(x), cy: f1(y), r: 4.5, class: 'ev' }); const [lx, ly] = pol(cx, cy, Ro + step * 3.2, deg(m)); mk(svg, 'text', { x: f1(lx), y: f1(ly + 4), class: 'mn' }, `${m}′`); });
    if (k >= 2) MEN_G.forEach(([m], j) => { if (m === 45) return; const [lx, ly] = pol(cx, cy, Ro + step * 3.2, deg(m)); mk(svg, 'text', { x: f1(lx), y: f1(ly + 4), class: 'mn g', style: `--i:${j}` }, `${m}′`); });
    const mid = [['11', 'start'], ['4', 'changes'], ['0–4', 'full time'], [total.toLocaleString('en'), 'minutes, derived']][k];
    mk(svg, 'text', { x: cx, y: cy + 4, class: 'big' }, mid[0]); mk(svg, 'text', { x: cx, y: cy + Ri * 0.5, class: 'sub' }, mid[1]);
  };

  // ── the website: the season's results round the ring, coloured as the full-time card colours them
  const drawSeason = (k) => {
    const svg = document.querySelector('.ai-village .season'), { cx, cy, R } = box(svg), r = R * 0.62, n = SEASON.length, gap = 3, w = R * 0.16;
    mk(svg, 'circle', { cx, cy, r: f1(r - w * 0.9), class: 'hair' }); mk(svg, 'circle', { cx, cy, r: f1(r + w * 0.9), class: 'hair dash' });
    SEASON.forEach(([opp, us, them, friendly], i) => {
      if (k === 0 && !friendly) return;
      const d0 = (i / n) * 360 + gap / 2, d1 = ((i + 1) / n) * 360 - gap / 2, res = us > them ? 'win' : us === them ? 'draw' : 'loss';
      mk(svg, 'path', { d: arc(cx, cy, r, d0, d1), class: `res ${res}${friendly ? ' fr' : ''}${k === 2 && i === n - 1 ? ' live' : ''}`, 'stroke-width': f1(friendly ? w * 0.62 : w), style: `--i:${i}` });
      if (k >= 1) { const [x, y] = pol(cx, cy, r + w * 1.55, (d0 + d1) / 2); mk(svg, 'text', { x: f1(x), y: f1(y + 4), class: 'sc', style: `--i:${i}` }, `${us}–${them}`); }
    });
    if (k === 3) for (let i = 0; i < 11; i++) { const [x, y] = pol(cx, cy, r + w * 2.6, (i / 11) * 360 + 16); mk(svg, 'circle', { cx: f1(x), cy: f1(y), r: f1(Math.max(4, R * 0.025)), class: 'spon', style: `--i:${i}` }); }
    const mid = [['Publish', 'one button, his phone'], ['12', 'results, a page each'], ['1–1', 'live, as it changes'], ['€20', 'season ticket']][k];
    mk(svg, 'text', { x: cx, y: cy + 4, class: 'big' + (k === 0 ? ' word' : '') }, mid[0]); mk(svg, 'text', { x: cx, y: cy + R * 0.16, class: 'sub' }, mid[1]);
  };

  // ── the league: eight clubs round the ring, a chord for every match between two of them
  const drawLeague = (k) => {
    const svg = document.querySelector('.ai-league .chords'), { cx, cy, R } = box(svg), phone = svg.clientWidth < 600, r = R * (phone ? 0.6 : 0.68), n = CLUBS.length;
    const at = (i, rr = r) => pol(cx, cy, rr, (i / n) * 360);
    mk(svg, 'circle', { cx, cy, r: f1(r), class: 'hair' });
    LEAGUE.forEach(([round, h, a, s], j) => {
      const ours = h === 0 || a === 0;
      if (!s && k < 3) return; if (s && k === 0 && !ours) return;
      const [x0, y0] = at(h), [x1, y1] = at(a), mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
      mk(svg, 'path', { d: `M${f1(x0)} ${f1(y0)}Q${f1(cx + (mx - cx) * 0.25)} ${f1(cy + (my - cy) * 0.25)} ${f1(x1)} ${f1(y1)}`, class: 'ch' + (ours ? ' ours' : '') + (s ? '' : ' next'), style: `--i:${j % 8}` });
    });
    const order = [...CLUBS.keys()].sort((a, b) => PTS[b] - PTS[a]);
    CLUBS.forEach((name, i) => {
      const [x, y] = at(i), [lx, ly] = at(i, r + (phone ? 20 : 26)), right = lx > cx + 4, left = lx < cx - 4;
      const g = mk(svg, 'g', { class: 'club' + (i === 0 ? ' us' : '') + (k === 2 ? ' signed' : '') });
      if (k === 2) mk(g, 'circle', { cx: f1(x), cy: f1(y), r: phone ? 13 : 16, class: 'seal' });
      mk(g, 'circle', { cx: f1(x), cy: f1(y), r: phone ? 7 : 9, class: 'node' });
      const t = mk(g, 'text', { x: f1(lx), y: f1(ly + 5), 'text-anchor': right ? 'start' : left ? 'end' : 'middle', lang: 'el' }, name);
      if (k >= 1) mk(t, 'tspan', { class: 'pts', dx: 6 }, `${PTS[i]}`);
      if (k >= 1 && PTS[i] === PTS[order[0]]) t.classList.add('top');
    });
    mk(svg, 'circle', { cx, cy, r: f1(R * 0.2), class: 'hub' });
    const mid = [['5', 'our league matches'], ['20', 'scores, one table'], ['1', 'sheet a match, signed'], ['8', 'still to play']][k];
    mk(svg, 'text', { x: cx, y: cy + 4, class: 'big' }, mid[0]); mk(svg, 'text', { x: cx, y: cy + R * 0.13, class: 'sub' }, mid[1]);
  };

  // ── sticky scenes: [data-k] the current step only; each scene redraws on its step
  const DRAW = { 'ai-touch': drawTouch, 'ai-mins': drawMins, 'ai-village': drawSeason, 'ai-league': drawLeague };
  const scenes = [...document.querySelectorAll('.ai-page .scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1, draw: DRAW[[...sec.classList].find((c) => DRAW[c])] }));
  const tick = (force) => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), span = r.height - innerHeight;
      if (!force && s.step >= 0 && (r.bottom < -innerHeight || r.top > innerHeight * 2)) continue;
      const p = clamp(-r.top / Math.max(1, span), 0, 1), k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k === s.step && !force) continue;
      s.step = k; s.sec.dataset.step = k; s.draw?.(k);
      s.sec.querySelectorAll('[data-k]').forEach((e) => { const j = +e.dataset.k; e.classList.toggle('on', j === k); e.classList.toggle('past', j < k); });
    }
  };
  let raf = 0, w0 = innerWidth;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { if (Math.abs(innerWidth - w0) < 2) return; w0 = innerWidth; tick(true); });
  if (document.fonts) document.fonts.ready.then(() => tick(true));
  tick(true);
})();
