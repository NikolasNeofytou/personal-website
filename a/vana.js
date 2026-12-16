/* VANA's story page. The mark is the violin's scroll (apelles studies/2026-12-16-vana-mark, volute.mjs): a log
   spiral that widens as it unwinds, three bands from oxblood to chalk round a dark eye, the pegbox running down.
   The app's own signature is the oxblood string with pearl dots (vana CLAUDE.md, Law 5), so the scenes are drawn
   on it. The data is the app's own: the rhythms (src/lib/rhythm.ts), the next packs (ADR-008), the shelf's
   Gerakina (src/lib/shelf.ts), the trailer's hops (src/lib/trailer.ts), the launch's hymn (src/lib/launch.ts). */
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const mk = (p, n, a = {}, txt) => { const e = p.appendChild(document.createElementNS(NS, n)); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
  const mix = (a, b, u) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - u) + parseInt(b.substr(i + 1, 2), 16) * u).toString(16).padStart(2, '0')).join('');
  const C = { night: '#1C0B0E', oxblood: '#97404A', rose: '#C98A88', chalk: '#F1E8DE', primary: '#6B2129', paper: '#F6F1E4', shell: '#F1EDE3', edge: '#82744F' };
  const f1 = (v) => v.toFixed(1);

  // the volute, as the final export draws it (288 grid): r = a·e^(bθ) from the eye, band k wide k·gap, a pegbox
  // carried straight on along the last tangent. upTo cuts the spiral short (for drawing it in), tail sets the pegbox.
  const V = { x: 128, y: 128, a: 9.5, turns: 2.25, b: 0.17, ks: [0.92, 0.55, 0.2] };
  const band = (k, { upTo = 1, tail = 160, s = 1, cx = V.x, cy = V.y } = {}) => {
    const N = 160, T = V.turns * 2 * Math.PI, rot = -T, grow = Math.exp(2 * Math.PI * V.b) - 1, n = Math.max(1, Math.round(N * upTo)), o = [], i = [];
    for (let j = 0; j <= n; j++) {
      const t = (j / N) * T, r = V.a * Math.exp(V.b * t), w = Math.min(k * grow * r, r * 1.9) / 2, ang = t + rot;
      o.push([cx + (r + w) * s * Math.cos(ang), cy + (r + w) * s * Math.sin(ang)]);
      i.push([cx + Math.max(r - w, 0) * s * Math.cos(ang), cy + Math.max(r - w, 0) * s * Math.sin(ang)]);
    }
    let pts = [...o];
    if (upTo >= 1 && tail > 0) {
      const ang = T + rot, tx = -Math.sin(ang), ty = Math.cos(ang), [ox, oy] = o[n], [ix, iy] = i[n];
      pts.push([ox + tx * tail * s, oy + ty * tail * s], [ix + tx * tail * s, iy + ty * tail * s]);
    }
    pts = pts.concat(i.reverse());
    return 'M' + pts.map(([u, v]) => `${f1(u)} ${f1(v)}`).join('L') + 'Z';
  };
  const RAMP = [C.oxblood, C.rose, C.chalk];

  // ── the film: the scroll carved from its eye outward, band by band, the pegbox running down off the screen; then
  // the scroll's larger echoes come up out of the night behind it, as on the home screen
  const film = document.querySelector('.va-film');
  if (film) {
    const g = film.querySelector('.world'), svg = film.querySelector('.art'), U = 1024 / 288;
    mk(g, 'rect', { x: -40000, y: -40000, width: 80000, height: 80000, fill: C.night });
    const outs = mk(g, 'g', { class: 'outs' }), OUT = 7;
    for (let k = OUT; k >= 1; k--) {
      const s = 1 + 0.62 * k * (1 + 0.1 * k), u = k / OUT;
      mk(outs, 'path', { d: band(0.92, { s, tail: 2400 }), fill: k % 2 ? mix('#3a1a20', C.night, u) : mix('#31151a', C.night, u), transform: `scale(${U})`, style: `--i:${k}` });
    }
    const bands = RAMP.map((fill, j) => mk(g, 'path', { fill, transform: `scale(${U})`, class: 'b' }));
    const eye = mk(g, 'circle', { cx: V.x * U, cy: V.y * U, r: V.a * 1.6 * U, fill: C.night, class: 'eye' });
    const draw = (p) => { // p 0..1: the spiral unwinds to 0.8, then the pegbox runs down
      const up = clamp(p / 0.78, 0.02, 1), tail = p < 0.78 ? 0 : 160 + (p - 0.78) / 0.22 * 2400;
      bands.forEach((b, j) => { const lag = Math.min(1, Math.round(clamp(up * 1.17 - j * 0.085, 0.01, 1) * 1000) / 1000); b.setAttribute('d', band(V.ks[j], { upTo: lag, tail: lag >= 1 ? tail : 0 })); });
    };
    const fit = () => {
      const W = svg.clientWidth, H = svg.clientHeight, phone = W < 820;
      const s = phone ? Math.min(W * 0.8, H * 0.44) : Math.min(H * 0.7, W * 0.44);
      const cx = phone ? W * 0.5 : W * 0.64, cy = phone ? H * 0.32 : H * 0.44;
      g.setAttribute('transform', `translate(${cx - s / 2} ${cy - s / 2}) scale(${s / 1024})`);
    };
    fit(); addEventListener('resize', fit);
    if (still) { draw(1); film.classList.add('play', 'done'); }
    else {
      draw(0); const t0 = performance.now() + 300, D = 2600;
      const step = (now) => { const p = clamp((now - t0) / D, 0, 1), e = 1 - Math.pow(1 - p, 2.2); draw(e); if (p < 1) requestAnimationFrame(step); else film.classList.add('done'); };
      requestAnimationFrame((n) => { film.classList.add('play'); step(n); });
    }
  }

  // ── the string with pearls: one pearl a beat, the first of each group heavy, a pulse running along at tempo
  const RH = [
    [{ en: 'A plain click', el: '', meter: '9 beats', groups: [1, 1, 1, 1, 1, 1, 1, 1, 1], bpm: 90 }],
    [{ en: 'Zeibekiko', el: 'Ζεϊμπέκικο', meter: '9/8', groups: [2, 2, 2, 3], bpm: 90 }],
    [{ en: 'Kalamatiano', el: 'Καλαματιανό', meter: '7/8', groups: [3, 2, 2], bpm: 120 }],
    [{ en: 'Hasapiko', el: 'Χασάπικο', meter: '2/4', groups: [2], bpm: 110, bars: 2 }, { en: 'Tsifteteli', el: 'Τσιφτετέλι', meter: '4/4', groups: [4], bpm: 100 }],
    [{ en: 'Lesnoto', el: 'Bulgaria', meter: '7/8', groups: [3, 2, 2], bpm: 120, next: 1 }, { en: 'Rachenitsa', el: 'Bulgaria', meter: '7/8', groups: [2, 2, 3], bpm: 120, next: 1 },
      { en: 'Kopanitsa', el: 'Bulgaria', meter: '11/8', groups: [2, 2, 3, 2, 2], bpm: 120, next: 1 }, { en: 'Slip jig', el: 'Ireland', meter: '9/8', groups: [3, 3, 3], bpm: 110, next: 1 }],
  ];
  const beatSec = document.querySelector('.va-beat');
  let pulses = [];
  const drawBeat = (k) => {
    const svg = beatSec.querySelector('.strings'); svg.replaceChildren(); pulses = [];
    const W = svg.clientWidth, H = svg.clientHeight, rows = RH[k], phone = W < 700;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const x0 = phone ? 20 : W * 0.08, x1 = W - (phone ? 20 : W * 0.08), gap = Math.min(110, H / (rows.length + 0.5));
    rows.forEach((row, ri) => {
      const y = H / 2 + (ri - (rows.length - 1) / 2) * gap, g = mk(svg, 'g', { class: 'row' + (row.next ? ' next' : ''), style: `--i:${ri}` });
      const lx = x0, sx = phone ? x0 : x0 + 190, ex = x1;
      mk(g, 'text', { x: lx, y: phone ? y - 22 : y - 4, class: 'rn' }, row.en);
      mk(g, 'text', { x: phone ? x1 : lx, y: phone ? y - 22 : y + 18, class: 'rg' + (phone ? ' r' : ''), lang: row.el && !/Bulgaria|Ireland/.test(row.el) ? 'el' : 'en' }, [row.el, row.meter, row.groups.length > 1 && row.groups.some((n) => n > 1) ? row.groups.join('+') : ''].filter(Boolean).join(' · '));
      mk(g, 'line', { x1: sx, x2: ex, y1: y, y2: y, class: 'str' });
      const beats = []; row.groups.forEach((n) => { for (let i = 0; i < n; i++) beats.push(i === 0); });
      const bars = row.bars || 1, all = Array.from({ length: bars }, () => beats).flat(), step = (ex - sx) / all.length;
      const dots = all.map((heavy, i) => mk(g, 'circle', { cx: f1(sx + step * (i + 0.5)), cy: y, r: heavy ? (phone ? 9 : 12) : (phone ? 5 : 6.5), class: 'pearl' + (heavy ? ' h' : '') }));
      // group brackets under the heavy beats
      let i0 = 0; for (let b = 0; b < bars; b++) row.groups.forEach((n) => { if (n > 1) mk(g, 'path', { d: `M${f1(sx + step * (i0 + 0.5))} ${y + 22}h${f1(step * (n - 1))}`, class: 'grp' }); i0 += n; });
      pulses.push({ dots, ms: 60000 / row.bpm, t0: performance.now(), last: -1 });
    });
  };
  if (beatSec && !still) {
    const loop = (now) => {
      for (const p of pulses) {
        const j = Math.floor((now - p.t0) / p.ms) % p.dots.length;
        if (j !== p.last) { p.dots[p.last]?.classList.remove('hit'); p.dots[j].classList.add('hit'); p.last = j; }
      }
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // ── the song on the string: a recording drawn whole beneath, the parts as pearls, a loop, the trailer's hops
  const markSec = document.querySelector('.va-mark');
  const PARTS = [['Εισαγωγή', 0], ['Κουπλέ', 0.14], ['Ρεφρέν', 0.36], ['Σόλο', 0.52], ['Κουπλέ', 0.66], ['Ρεφρέν', 0.84]];
  const drawMark = () => {
    const svg = markSec.querySelector('.tl'); svg.replaceChildren();
    const W = svg.clientWidth, H = svg.clientHeight, phone = W < 700; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const x0 = phone ? 16 : W * 0.06, x1 = W - x0, y = Math.max(140, H * 0.62), X = (u) => x0 + (x1 - x0) * u;
    // the recording: a fixed, seeded waveform, never cut
    const wave = mk(svg, 'g', { class: 'wave' }), n = Math.floor((x1 - x0) / 4);
    let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < n; i++) { const u = i / n, env = 0.35 + 0.65 * Math.abs(Math.sin(u * 9.3)) * (0.6 + 0.4 * Math.sin(u * 2.1 + 1)), h = (6 + rnd() * 24) * env; mk(wave, 'rect', { x: f1(x0 + i * 4), y: f1(y - 34 - h), width: 2.2, height: f1(h * 2), rx: 1.1 }); }
    mk(svg, 'rect', { x: x0, y: y - 2, width: x1 - x0, height: 4, rx: 2, class: 'string' });
    // the loop over the first verse, and the hops of the taste
    const [la, lb] = [PARTS[1][1], PARTS[2][1]];
    mk(svg, 'path', { d: `M${f1(X(la))} ${y - 86} Q${f1((X(la) + X(lb)) / 2)} ${y - 118} ${f1(X(lb))} ${y - 86}`, class: 'loop', 'data-r': 2, pathLength: 1 });
    mk(svg, 'rect', { x: f1(X(la)), y: y - 6, width: f1(X(lb) - X(la)), height: 12, rx: 6, class: 'lit', 'data-r': 2 });
    const chip = mk(svg, 'g', { class: 'chip', 'data-k': 2, transform: `translate(${f1((X(la) + X(lb)) / 2)} ${y - 96})` });
    mk(chip, 'rect', { x: -44, y: -32, width: 88, height: 30, rx: 15 }); mk(chip, 'text', { x: 0, y: -12 }, '75% · ↻');
    const hops = mk(svg, 'g', { class: 'hops' });
    [0, 0.4, 0.7].forEach((u, i) => { mk(hops, 'rect', { x: f1(X(u)), y: y - 7, width: f1((x1 - x0) * 0.05), height: 14, rx: 7, class: 'hop', style: `--i:${i}` }); });
    PARTS.forEach(([name, u], i) => {
      const g = mk(svg, 'g', { class: 'part', 'data-r': 1, style: `--i:${i}` });
      mk(g, 'circle', { cx: f1(X(u)), cy: y, r: phone ? 7 : 9, class: 'pearl' });
      if (!phone || i % 2 === 0) mk(g, 'text', { x: f1(X(u)), y: y + 40, lang: 'el', class: 'pn' }, name);
    });
    const pin = mk(svg, 'g', { class: 'pin', 'data-k': 3 });
    PARTS.forEach(([, u]) => mk(pin, 'path', { d: `M${f1(X(u))} ${y - 66}V${y + 4}`, class: 'pinl' }));
  };

  // ── the staff: Gerakina's opening (shelf.ts, K:G, 7/8): G3 B2 B2 | A3 G2 A2 | B3 c2 B2 | A3 G2 G2, then in Ρε
  // a fourth lower (abcTranspose rewrites the notes); on a bouzouki in its tuning the whole phrase sits on the first
  // string (D), frets 0 2 4 5
  const staffSec = document.querySelector('.va-staff');
  const PH = [['G', 3], ['B', 2], ['B', 2], ['|'], ['A', 3], ['G', 2], ['A', 2], ['|'], ['B', 3], ['c', 2], ['B', 2], ['|'], ['A', 3], ['G', 2], ['G', 2]];
  const STEP = { G: 2, A: 3, B: 4, c: 5 }, MIDI = { G: 67, A: 69, B: 71, c: 72 }, FRET = { G: 0, A: 2, B: 4, c: 5 };
  const TON = ['Ντο', 'Ντο♯', 'Ρε', 'Μι♭', 'Μι', 'Φα', 'Φα♯', 'Σολ', 'Σολ♯', 'Λα', 'Σι♭', 'Σι'];
  const tonoi = staffSec?.querySelector('.tonoi');
  if (tonoi) TON.forEach((t) => { const s = tonoi.appendChild(document.createElement('span')); s.textContent = t; s.dataset.t = t; });
  const drawStaff = (k) => {
    const svg = staffSec.querySelector('.sheet'); svg.replaceChildren();
    const W = svg.clientWidth, H = svg.clientHeight, phone = W < 700; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const gap = phone ? 11 : 15, top = H * 0.36, x0 = phone ? 12 : W * 0.08, x1 = W - x0;
    const yOf = (st) => top + 4 * gap - st * (gap / 2); // st 0 = E4, the bottom line
    const inD = k >= 1, shift = inD ? -3 : 0, roll = k === 2, tab = k === 3;
    const staffG = mk(svg, 'g', { class: 'staffg' + (roll ? ' off' : '') });
    for (let l = 0; l < 5; l++) mk(staffG, 'line', { x1: x0, x2: x1, y1: yOf(l * 2), y2: yOf(l * 2), class: 'sl' });
    mk(staffG, 'text', { x: x0 + 2, y: yOf(2) + gap * 0.62, class: 'clef', style: `font-size:${gap * 4.6}px` }, '𝄞');
    const sharps = inD ? [['F', 8], ['C', 5]] : [['F', 8]];
    sharps.forEach(([, st], i) => mk(staffG, 'text', { x: x0 + gap * 3.4 + i * gap * 0.95, y: yOf(st) + gap * 0.62, class: 'acc', style: `font-size:${gap * 1.9}px` }, '♯'));
    mk(staffG, 'text', { x: x0 + gap * 5.6, y: yOf(6) + gap * 0.72, class: 'ts', style: `font-size:${gap * 2}px` }, '7'); mk(staffG, 'text', { x: x0 + gap * 5.6, y: yOf(2) + gap * 0.72, class: 'ts', style: `font-size:${gap * 2}px` }, '8');
    const NOTES = phone ? PH.slice(0, 7) : PH;
    const nx0 = x0 + gap * 7.5, total = NOTES.reduce((a, [, l]) => a + (l || 1.2), 0), unit = (x1 - nx0 - gap) / total;
    let x = nx0;
    // the roll: one row a semitone, D4 (62) to G5 (79), drawn on paper as the app's roll is
    const rollG = mk(svg, 'g', { class: 'rollg' + (roll ? '' : ' off') }), lo = 60, hi = 76, rh = (yOf(-2) - yOf(10)) / (hi - lo);
    for (let m = lo; m <= hi; m++) mk(rollG, 'rect', { x: x0, y: f1(yOf(10) + (hi - m) * rh), width: x1 - x0, height: f1(rh - 1), class: [1, 3, 6, 8, 10].includes(m % 12) ? 'rk b' : 'rk' });
    NOTES.forEach(([p, len], i) => {
      if (p === '|') { mk(staffG, 'line', { x1: x + unit * 0.4, x2: x + unit * 0.4, y1: yOf(0), y2: yOf(8), class: 'bar' }); x += unit * 1.2; return; }
      const st = STEP[p] + shift, cx = x + unit * 0.6, cy = yOf(st), m = MIDI[p] + (inD ? -5 : 0);
      const n = mk(staffG, 'g', { class: 'note', style: `--i:${i}` });
      mk(n, 'ellipse', { cx: f1(cx), cy: f1(cy), rx: gap * 0.62, ry: gap * 0.45, transform: `rotate(-18 ${f1(cx)} ${f1(cy)})`, class: 'head' });
      mk(n, 'line', { x1: f1(cx + gap * 0.56), x2: f1(cx + gap * 0.56), y1: f1(cy), y2: f1(cy - gap * 3.3), class: 'stem' });
      if (len === 3) mk(n, 'circle', { cx: f1(cx + gap * 1.05), cy: f1(cy - (st % 2 ? 0 : gap * 0.25)), r: gap * 0.16, class: 'dotn' });
      mk(rollG, 'rect', { x: f1(x + unit * 0.15), y: f1(yOf(10) + (hi - m) * rh), width: f1(unit * len - unit * 0.3), height: f1(rh - 1), rx: 2, class: 'rn', style: `--i:${i}` });
      if (tab) { // string 1 in a circle, the fret above it
        const ty = yOf(-2) + gap * 2.6, t = mk(svg, 'g', { class: 'tab', style: `--i:${i}` });
        mk(t, 'text', { x: f1(cx), y: f1(ty), class: 'fret' }, String(FRET[p]));
        mk(t, 'circle', { cx: f1(cx), cy: f1(ty + gap * 1.5), r: gap * 0.62, class: 'cs' }); mk(t, 'text', { x: f1(cx), y: f1(ty + gap * 1.5 + gap * 0.36), class: 'csn' }, '1');
      }
      x += unit * len;
    });
    tonoi?.querySelectorAll('span').forEach((s) => s.classList.toggle('on', s.dataset.t === (inD ? 'Ρε' : 'Σολ')));
  };

  // ── the scroll between the two players, and the hymn on five strings
  const mid = document.querySelector('.va-two .mid');
  if (mid) { mk(mid, 'rect', { width: 288, height: 288, rx: 63, fill: C.night }); RAMP.forEach((fill, j) => mk(mid, 'path', { d: band(V.ks[j], { tail: 160 }), fill })); mk(mid, 'circle', { cx: V.x, cy: V.y, r: V.a * 1.6, fill: C.night }); }
  const hymn = document.querySelector('.va-hymn .staff');
  if (hymn) {
    // launch.ts: STAFF lines 420..484 on a 390 grid, PITCH_Y E5 428 G4 468 A4 476, eight notes spaced by time
    const INV = [['A4', 1, 'Ἄ-'], ['E5', 2, 'ει-'], ['E5', 1, 'δε'], ['G4', 2, 'μοῦ-'], ['G4', 1, 'σά'], ['G4', 2, 'μοι'], ['A4', 1, 'φί-'], ['A4', 2, 'λη']];
    const PY = { E5: 428, G4: 468, A4: 476 };
    [420, 436, 452, 468, 484].forEach((y) => mk(hymn, 'line', { x1: 40, x2: 350, y1: y, y2: y, class: 'hl' }));
    const tot = INV.reduce((a, [, e]) => a + e, 0); let x = 56;
    INV.forEach(([p, e, syl], i) => {
      const w = (290 / tot) * e, cx = x + 8, g = mk(hymn, 'g', { class: 'hn', style: `--i:${i}` });
      mk(g, 'circle', { cx: f1(cx), cy: PY[p], r: e === 2 ? 6.5 : 4.5, class: 'pearl' });
      mk(g, 'text', { x: f1(cx), y: 508, lang: 'grc', class: 'syl' }, syl);
      x += w;
    });
    const io = new IntersectionObserver((es) => es.forEach((en) => { if (en.isIntersecting) { hymn.classList.add('in'); io.disconnect(); } }), { rootMargin: '-25% 0px -25% 0px' });
    io.observe(hymn);
  }

  // ── sticky scenes: [data-k] the current step only; [data-r] stays once reached; each scene redraws on its step
  const DRAW = { 'va-beat': drawBeat, 'va-mark': () => {}, 'va-staff': drawStaff };
  if (markSec) drawMark();
  const scenes = [...document.querySelectorAll('.va-page .scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1, draw: DRAW[[...sec.classList].find((c) => DRAW[c])] }));
  const tick = (force) => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), span = r.height - innerHeight;
      if (!force && s.step >= 0 && (r.bottom < -innerHeight || r.top > innerHeight * 2)) continue;
      const p = clamp(-r.top / Math.max(1, span), 0, 1), k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k === s.step && !force) continue;
      s.step = k; s.sec.dataset.step = k; s.draw?.(k);
      s.sec.querySelectorAll('[data-k]').forEach((e) => { const j = +e.dataset.k; e.classList.toggle('on', j === k); e.classList.toggle('past', j < k); });
      s.sec.querySelectorAll('[data-r]').forEach((e) => e.classList.toggle('on', +e.dataset.r <= k));
    }
  };
  let raf = 0, w0 = innerWidth;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { if (Math.abs(innerWidth - w0) < 2) return; w0 = innerWidth; if (markSec) drawMark(); tick(true); });
  tick(true);
})();
