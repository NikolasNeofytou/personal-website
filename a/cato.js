/* Cato's page. The film is Cato's own launch screen: a bundle of Lissajous traces, two signals plotted against each
   other, settling from anti-phase into phase as the bench comes up. Below it, each .scene has a tall track with a
   pinned frame: how far you are through it picks the step (data-step). The sixty sweeps, the phase matrix and its
   key are drawn here; the bands, glyphs and colours are Cato's own (= coincident, ≈ within band, ∠ drifting, ✕ anti-phase). */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const NS = 'http://www.w3.org/2000/svg';

  // ---- the film
  const film = document.querySelector('.ca-film'), cv = film.querySelector('canvas'), g = cv.getContext('2d');
  const phiEl = film.querySelector('[data-phi]'), phlEl = film.querySelector('[data-phl]');
  let W = 0, H = 0, dpr = 1;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const N = 54, STEPS = 300;
  const paint = (phi, prog) => {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
    const narrow = W < 860, cx = W * 0.5, cy = H * (narrow ? 0.52 : 0.42);
    const A = W * (narrow ? 0.4 : 0.34), B = H * (narrow ? 0.17 : 0.26);
    for (let i = 0; i < N; i++) {
      const f = i / (N - 1), local = clamp((prog - f * 0.62) / 0.34, 0, 1);
      if (local <= 0) continue;
      const lag = f * 0.62, accent = i > N - 9, upto = Math.round(STEPS * local);
      g.beginPath();
      for (let s = 0; s <= upto; s++) {
        const th = (s / STEPS) * Math.PI * 2;
        const x = cx + A * Math.sin(th * 3 + lag * 0.16), y = cy + B * Math.sin(th * 3 + phi + lag * 0.35);
        s ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.strokeStyle = accent ? `rgba(31,111,208,${(0.08 + f * 0.4).toFixed(3)})` : `rgba(20,24,29,${(0.02 + f * 0.06).toFixed(3)})`;
      g.lineWidth = accent ? 1.5 : 0.9; g.lineJoin = 'round'; g.stroke();
    }
    film.style.setProperty('--prog', prog.toFixed(3));
    const deg = Math.abs(phi) * 180 / Math.PI;
    phiEl.textContent = deg.toFixed(1) + '°';
    phlEl.textContent = deg > 10 ? 'anti-phase' : deg > 4 ? 'drifting' : deg > 1 ? 'within band' : 'coincident';
  };
  let raf = 0, t0 = 0, seen = false;
  const DUR = 4600;
  const run = () => {
    cancelAnimationFrame(raf); film.classList.remove('done');
    if (still) { paint(0, 1); film.classList.add('done'); return; }
    t0 = performance.now();
    const tick = (now) => {
      const el = now - t0, e = Math.min(1, el / DUR), ease = 1 - Math.pow(1 - e, 3);
      const settle = e < 1 ? Math.sin(e * 30) * 0.09 * Math.pow(1 - e, 2) : 0;
      const phi = e < 1 ? Math.PI * (1 - ease) + settle : Math.sin(el / 2400) * 0.022;
      paint(phi, e);
      if (e >= 1) { film.classList.add('done'); if (seen) raf = requestAnimationFrame(breathe); return; }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
  };
  size(); paint(Math.PI, 0);
  addEventListener('resize', () => { size(); if (still || film.classList.contains('done')) paint(0, 1); });
  film.querySelector('.replay').addEventListener('click', run);
  // after it settles, the traces breathe gently while the film is on screen
  const breathe = (now) => { paint(Math.sin(now / 2400) * 0.022, 1); if (seen) raf = requestAnimationFrame(breathe); };
  new IntersectionObserver((es) => {
    const was = seen; seen = es[0].isIntersecting;
    if (!seen || was) return;
    if (!t0) run();
    else if (!still && film.classList.contains('done')) raf = requestAnimationFrame(breathe);
  }, { threshold: 0.3 }).observe(film);

  // ---- sixty sweeps: insertion loss falls with frequency (skin effect ~√f, dielectric ~f); a few carry a resonance dip
  const sx = document.querySelector('.ca-sixty'), svg = sx.querySelector('svg');
  const X = (f) => 20 + (f / 6) * 570, Y = (db) => 14 - db * 64; // 0 dB at the top, −4.5 dB near the floor
  const rnd = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const grid = svg.querySelector('.grid');
  for (let db = 0; db >= -4; db -= 1) {
    const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', 20); l.setAttribute('x2', 590); l.setAttribute('y1', Y(db)); l.setAttribute('y2', Y(db)); grid.append(l);
    const t = document.createElementNS(NS, 'text'); t.setAttribute('x', 0); t.setAttribute('y', Y(db) + 3); t.textContent = db; grid.append(t);
  }
  for (let f = 0; f <= 6; f += 2) { const t = document.createElementNS(NS, 'text'); t.setAttribute('x', X(f) - 4); t.setAttribute('y', 312); t.textContent = f + (f === 6 ? ' GHz' : ''); grid.append(t); }
  const curve = (k, dip) => {
    let d = '';
    for (let i = 0; i <= 120; i++) {
      const f = 0.01 + (i / 120) * 5.99;
      let db = -(k * (0.9 * Math.sqrt(f) + 0.2 * f)) + 0.03 * Math.sin(f * 9 + k * 20);
      if (dip) db -= dip.a * Math.exp(-((f - dip.f) ** 2) / 0.006);
      d += (i ? 'L' : 'M') + X(f).toFixed(1) + ' ' + Y(db).toFixed(1);
    }
    return d;
  };
  const tr = svg.querySelector('.tr'), BAD = new Set([11, 37, 52]);
  for (let i = 0; i < 60; i++) {
    const p = document.createElementNS(NS, 'path'), k = 0.86 + rnd() * 0.06;
    p.setAttribute('d', curve(k, BAD.has(i) ? { f: 2.1 + rnd() * 2.6, a: 0.9 + rnd() * 0.5 } : null));
    if (BAD.has(i)) { p.classList.add('bad'); const t = document.createElementNS(NS, 'path'); t.setAttribute('d', curve(k, null)); t.classList.add('twin'); tr.append(t); }
    tr.append(p);
  }
  svg.querySelector('.one .real').setAttribute('d', curve(0.89, null));
  let flat = '';
  for (let i = 0; i <= 120; i++) { const f = 0.01 + (i / 120) * 5.99; flat += (i ? 'L' : 'M') + X(f).toFixed(1) + ' ' + Y(-0.04 * Math.sqrt(f) + 0.02 * Math.sin(f * 13)).toFixed(1); }
  svg.querySelector('.one .flat').setAttribute('d', flat);

  // ---- the phase matrix: 8 cables, 28 pairs, a glyph and a tint per band
  const GL = {
    eq: { c: '#0e8a52', t: '#e6f4ec', n: 'together', d: '<path d="M3 8h18M3 16h18"/>' },
    ap: { c: '#1f6fd0', t: '#e7f0fb', n: 'within band', d: '<path d="M3 9c3-3 6-3 9 0s6 3 9 0M3 17c3-3 6-3 9 0s6 3 9 0"/>' },
    an: { c: '#5c6773', t: '#eef1f5', n: 'drifting', d: '<path d="M20 20H4L16 4"/>' },
    x: { c: '#c8342b', t: '#fbeae9', n: 'opposite', d: '<path d="M5 5l14 14M19 5L5 19"/>' },
    self: { c: '#c4ccd6', t: 'transparent', d: '<circle cx="12" cy="12" r="2" fill="currentColor" stroke="none"/>' },
  };
  const icon = (k) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GL[k].d}</svg>`;
  const phase = [0, 0.6, 2.2, 0.3, 3.1, 1.4, 6.8, 0.9]; // degrees each cable sits from the batch's reference
  const band = (a, b) => { if (a === b) return 'self'; const d = Math.abs(phase[a] - phase[b]); return d < 1 ? 'eq' : d < 4 ? 'ap' : d < 10 ? 'an' : 'x'; };
  phase[6] = 13.5;
  const mx = document.querySelector('.ca-glyph .mx');
  let html = '<span></span>' + phase.map((_, j) => `<span>${41 + j}</span>`).join('');
  for (let i = 0; i < 8; i++) {
    html += `<span>${41 + i}</span>`;
    for (let j = 0; j < 8; j++) { const k = band(i, j); html += `<b class="${k}" style="--c:${GL[k].c};--t:${GL[k].t}">${icon(k)}</b>`; }
  }
  mx.innerHTML = html;
  document.querySelector('.ca-glyph .key').innerHTML = ['eq', 'ap', 'an', 'x'].map((k) => `<li style="--c:${GL[k].c};--t:${GL[k].t}">${icon(k)}${GL[k].n}</li>`).join('');

  // ---- the scenes
  const scenes = [...document.querySelectorAll('.scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1, caps: [...sec.querySelectorAll('[data-k]')] }));
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), runH = r.height - innerHeight;
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue;
      const p = clamp(-r.top / Math.max(1, runH), 0, 1);
      const k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k !== s.step) { s.step = k; s.sec.dataset.step = k; s.caps.forEach((c) => c.classList.toggle('on', +c.dataset.k === k)); }
    }
  };
  let queued = false;
  addEventListener('scroll', () => { if (!queued) { queued = true; requestAnimationFrame(() => { queued = false; tick(); }); } }, { passive: true });
  addEventListener('resize', tick); tick();
})();
