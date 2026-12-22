/* The prologue: the creed of the Populares, in their own six marks (the cap, the bell, the torch, the dove,
   the broken chain, the laurel; drawn from the card's own files, never redrawn). Each mark rings outward in
   echoes of itself, and scrolling flies you through them: the rings grow past you and the next mark is born
   in the centre, so the six beats are one continuous flight. The ground and the line change colour beat by
   beat in the site's palette, and the last beat lands on cream, where "I build software for" begins.
   Around each mark a scene of its own opens, drawn in the same line, and a short note says what the mark means:
   the cap stands in an assembly whose outer rows light first; the bell rings out over the screen; the torch lights
   a straight road being laid toward it; the dove's door opens and a flock flies out; the chain lies over the
   flowing Rubicon with broken links drifting downstream; the laurel stands in the whole assembly, every row lit.
   Without JavaScript, or with reduced motion, the six beats stand one under another, each with its mark. */
(() => {
  const pp = document.querySelector('.pp'); if (!pp) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stage = pp.querySelector('.pp-stage'), cv = pp.querySelector('.pp-cv'), cx = cv.getContext('2d');
  const beats = [...pp.querySelectorAll('.pp-b')], N = beats.length, idx = [...pp.querySelectorAll('.pp-idx li')], idxEl = pp.querySelector('.pp-idx');
  pp.classList.add('live');

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const band = (p, a, b) => ease(clamp((p - a) / (b - a)));
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
  const rgb = (c, a = 1) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  // the words of each line rise on their own
  beats.forEach((b) => b.querySelectorAll('[data-words]').forEach((el) => {
    const ws = el.textContent.trim().split(/\s+/); el.textContent = '';
    ws.forEach((w, i) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.append(s); if (i < ws.length - 1) el.append(' '); });
  }));
  const B = beats.map((b) => ({
    el: b, sym: b.dataset.sym, bg: hex(b.dataset.bg), fg: hex(b.dataset.fg), tx: b.dataset.tx,
    words: [...b.querySelectorAll('.w, .pp-cap > :not([data-words])')], ex: b.querySelector('.pp-ex'), img: null,
  }));

  // each mark, white on clear at 1024 px, ready to be tinted
  const sheet = {};
  B.forEach((b) => {
    if (sheet[b.sym]) return;
    const im = new Image(); im.decoding = 'async';
    im.onload = () => {
      const c = document.createElement('canvas'); c.width = c.height = 1024;
      const g = c.getContext('2d'); g.drawImage(im, 0, 0, 1024, 1024);
      g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, 1024, 1024);
      sheet[b.sym] = c; draw();
    };
    im.src = `/assets/populares/${b.sym}.svg`; sheet[b.sym] = null;
  });
  const tint = {};   // one tinted copy per mark, redone when its colour changes
  const tinted = (sym, col) => {
    const src = sheet[sym]; if (!src) return null;
    const key = col.join(','), t = tint[sym] || (tint[sym] = { c: document.createElement('canvas'), k: '' });
    if (t.k !== key) {
      t.c.width = t.c.height = 1024; const g = t.c.getContext('2d');
      g.drawImage(src, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = rgb(col); g.fillRect(0, 0, 1024, 1024); t.k = key;
    }
    return t.c;
  };

  let W = 0, H = 0, dpr = 1, P = 0, on = false, base = 1, cxp = 0, cyp = 0, far = 1, crowd = [];
  const rnd = (seed) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    const tall = W / H < 0.8;
    base = Math.min(W, H * 1.1) * (tall ? 0.28 : 0.21); cxp = W / 2; cyp = H * (tall ? 0.29 : 0.37);
    far = Math.hypot(Math.max(cxp, W - cxp), Math.max(cyp, H - cyp));
    // the assembly: heads seen from above, in rows round the mark, like the people gathered in the Forum
    const r = rnd(11), R0 = base * 0.95, step = tall ? 20 : 24, gap = tall ? 17 : 21; crowd = [];
    for (let rr = R0; rr < far; rr += step) {
      const n = Math.floor(2 * Math.PI * rr / gap), off = r() * 6.283;
      for (let m = 0; m < n; m++) {
        const a = off + (m / n) * 6.283, d = rr + (r() - 0.5) * 7, x = cxp + Math.cos(a) * d, y = cyp + Math.sin(a) * d;
        if (x > -8 && x < W + 8 && y > -8 && y < H + 8) crowd.push([x, y, (rr - R0) / (far - R0), r()]);
      }
    }
  };
  const measure = () => {
    const r = pp.getBoundingClientRect(), run = pp.offsetHeight - innerHeight;
    P = clamp(-r.top / run) * N;
    on = r.bottom > 0 && r.top < innerHeight;
  };

  // the flight: four rings per beat; it slows while the words are up and speeds between beats
  const RING = 4, R = 1.3;
  const flight = (p) => { const i = Math.min(N - 1, Math.floor(p)), t = p - i; return RING * (i + t + 0.55 * Math.sin(2 * Math.PI * t) / (2 * Math.PI)); };
  const symOf = (j) => B[clamp(Math.floor((j + 1) / RING), 0, N - 1)].sym;

  const draw = (now = performance.now()) => {
    if (!W) size();
    // colours: hold a beat's ground and line, and cross to the next one over the cut
    const i = Math.min(N - 1, Math.floor(P)), t = P - i, k = i < N - 1 ? band(t, 0.82, 1) : 0, nb = B[Math.min(N - 1, i + 1)];
    const bg = mix(B[i].bg, nb.bg, k), fg = mix(B[i].fg, nb.fg, k);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    cx.fillStyle = rgb(bg); cx.fillRect(0, 0, W, H);
    const s = flight(P);
    // the scene round this beat's mark, opening after the cut and closing before the next
    const sa = band(t, 0.03, 0.2) * (i < N - 1 ? 1 - band(t, 0.8, 0.97) : 1);
    if (sa > 0.005) {
      scene(B[i].sym, t, sa, fg, bg, now);
      // keep the side index and the note on clean ground: the scene thins out behind them
      const sr = stage.getBoundingClientRect();
      [idxEl, B[i].ex].forEach((el) => {
        if (!el) return; const r = el.getBoundingClientRect(); if (!r.width) return;
        const x = r.left - sr.left, y = r.top - sr.top;
        for (let k = 0; k < 7; k++) { const e = 34 - k * 5; cx.fillStyle = rgb(bg, 0.2 * sa); cx.fillRect(x - e, y - e, r.width + e * 2, r.height + e * 2); }
      });
    }
    // the rings, from the smallest (being born in the centre) to the largest (flying past)
    const j0 = Math.floor(s) - 9, j1 = Math.floor(s) + 7;
    for (let j = j1; j >= j0; j--) {
      const r = s - j, sc = base * Math.pow(R, r);               // r = 0: the mark itself
      if (sc < 4 || sc > Math.hypot(W, H) * 2.6) continue;
      const img = tinted(symOf(j), fg); if (!img) continue;
      // brightest at the mark, fading toward the centre and as it flies past
      let a = r >= 0 ? 1 - band(r, 0.3, 3.6) : 1 - band(-r, 0.2, 3.2);
      a *= 0.5 + 0.5 * Math.max(0, 1 - Math.abs(r));
      if (a < 0.01) continue;
      const rot = (j % 2 ? 1 : -1) * 0.012 * r + Math.sin(now / 4000 + j) * 0.004;
      cx.save(); cx.globalAlpha = a; cx.translate(cxp, cyp); cx.rotate(rot);
      cx.drawImage(img, -sc, -sc, sc * 2, sc * 2); cx.restore();
    }
    cx.globalAlpha = 1;
    // a veil of the ground under the words, so they read over the rings
    const vg = cx.createLinearGradient(0, H * 0.5, 0, H);
    vg.addColorStop(0, rgb(bg, 0)); vg.addColorStop(0.45, rgb(bg, 0.78)); vg.addColorStop(1, rgb(bg, 0.92));
    cx.fillStyle = vg; cx.fillRect(0, H * 0.5, W, H * 0.5);
    // the words
    B.forEach((b, n) => {
      const tt = P - n, vis = tt > -0.2 && tt < 1.05;
      b.el.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) return;
      const L = b.words.length;
      if (b.ex) { const ea = band(tt, 0.3, 0.46) * (n === N - 1 ? 1 : 1 - band(tt, 0.76, 0.88)); b.ex.style.opacity = ea.toFixed(3); b.ex.style.transform = `translateY(calc(-50% + ${((1 - ea) * 12).toFixed(1)}px))`; }
      b.words.forEach((w, m) => {
        const a0 = 0.1 + (m / Math.max(1, L)) * 0.28, rise = band(tt, a0, a0 + 0.14), lift = n === N - 1 ? 0 : band(tt, 0.74 + m * 0.004, 0.88);
        const y = (1 - rise) * 0.5 - lift * 0.4, bl = (1 - rise) * 10 + lift * 6;
        w.style.opacity = (rise * (1 - lift)).toFixed(3);
        w.style.transform = `translateY(${y.toFixed(3)}em)`;
        w.style.filter = bl > 0.2 ? `blur(${bl.toFixed(1)}px)` : 'none';
      });
    });
    const dk = dark(bg);
    stage.style.setProperty('--tx', dk ? '#f7f3ea' : '#16181d');
    stage.style.setProperty('--ac', dk ? '#8fb0d6' : '#0d5eaf');
    document.body.classList.toggle('in-pro', dk && pp.getBoundingClientRect().bottom > 60 && P < N - 0.05);
    idx.forEach((li, n) => { li.style.setProperty('--on', band(P - n, 0.1, 0.35).toFixed(3)); li.classList.toggle('now', P - n > 0.1 && P - n < 1.05); });
    stage.style.setProperty('--end', band(P, N - 0.25, N).toFixed(3));
  };

  // ---- the six scenes ----
  const dark = (c) => (c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11) < 140;
  const dots = (lit, sa, fg, ac) => {           // lit(q, k) -> 0..1 for each head; drawn in five shades
    const bins = [[], [], [], [], []];
    for (const p of crowd) { const l = lit(p[2], p[3]); bins[Math.min(4, Math.floor(l * 5))].push(p, l); }
    bins.forEach((b, k) => {
      if (!b.length) return; const l = (k + 0.5) / 5;
      cx.fillStyle = rgb(k >= 3 ? fg : ac, sa * (0.16 + 0.74 * l)); cx.beginPath();
      for (let n = 0; n < b.length; n += 2) { const p = b[n], z = 1.1 + 1.3 * b[n + 1]; cx.moveTo(p[0] + z, p[1]); cx.arc(p[0], p[1], z, 0, 6.283); }
      cx.fill();
    });
  };
  const scene = (sym, t, sa, fg, bg, now) => {
    const ac = dark(bg) ? hex('#8fb0d6') : hex('#0d5eaf');
    cx.save(); cx.lineCap = 'round';
    if (sym === 'cap') {
      // start with the people left out: the outermost rows light first, and the light comes in toward the cap
      dots((q, k) => band(t, 0.1 + (1 - q) * 0.42 + k * 0.04, 0.2 + (1 - q) * 0.42 + k * 0.04), sa, fg, ac);
    } else if (sym === 'bell') {
      // the bell rings out over the whole town
      const sp = Math.max(46, base * 0.34), ph = (now / 38 + P * 260) % sp;
      cx.lineWidth = 1.2;
      for (let k = 0; k < 40; k++) {
        const rr = base * 0.7 + ph + k * sp; if (rr > far) break;
        cx.strokeStyle = rgb(fg, sa * 0.5 * (1 - rr / far) ** 1.2); cx.beginPath(); cx.arc(cxp, cyp, rr, 0, 6.283); cx.stroke();
      }
    } else if (sym === 'torch') {
      // the torch lights a straight road, laid stone by stone toward it, with a milestone every few stones
      const g = cx.createRadialGradient(cxp, cyp - base * 0.3, 0, cxp, cyp - base * 0.3, base * 3);
      g.addColorStop(0, rgb(ac, 0.28 * sa)); g.addColorStop(1, rgb(ac, 0)); cx.fillStyle = g; cx.fillRect(0, 0, W, H);
      const vy = cyp + base * 0.56, hw = (y) => W * 0.62 * (y - vy) / (H - vy), lay = band(t, 0.06, 0.62), top = H - (H - vy) * lay;
      cx.strokeStyle = rgb(fg, 0.55 * sa); cx.lineWidth = 1.3; cx.beginPath();
      cx.moveTo(cxp - hw(H + 40), H + 40); cx.lineTo(cxp - hw(top), top); cx.moveTo(cxp + hw(H + 40), H + 40); cx.lineTo(cxp + hw(top), top); cx.stroke();
      cx.lineWidth = 1;
      for (let k = 0; k < 60; k++) {
        const y = vy + (H + 40 - vy) / (1 + 0.16 * k); if (y < top) break;
        const w = hw(y); cx.strokeStyle = rgb(fg, 0.3 * sa); cx.beginPath(); cx.moveTo(cxp - w, y); cx.lineTo(cxp + w, y); cx.stroke();
        if (k % 2 === 0) { cx.strokeStyle = rgb(ac, 0.6 * sa); cx.beginPath(); cx.moveTo(cxp, y); cx.lineTo(cxp, y - (y - vy) * 0.05); cx.stroke(); }
        if (k % 5 === 2) {                       // the milestone
          const mh = (y - vy) * 0.22, mw = mh * 0.28, mx = cxp + w * 1.1;
          cx.strokeStyle = rgb(fg, 0.75 * sa); cx.lineWidth = 1.2; cx.beginPath();
          cx.moveTo(mx - mw / 2, y); cx.lineTo(mx - mw / 2, y - mh); cx.arc(mx, y - mh, mw / 2, Math.PI, 0); cx.lineTo(mx + mw / 2, y); cx.stroke(); cx.lineWidth = 1;
        }
      }
    } else if (sym === 'dove') {
      // the door opens and a flock flies out of it, to everyone
      const open = band(t, 0.04, 0.34), dw = base * 0.74, y0 = cyp - base * 0.95, y1 = cyp + base * 0.86;
      cx.strokeStyle = rgb(fg, 0.5 * sa); cx.lineWidth = 1.3; cx.strokeRect(cxp - dw, y0, dw * 2, y1 - y0);
      [-1, 1].forEach((sd) => {
        const hx = cxp + sd * dw, lw = dw * (1 - open * 0.82), sk = base * 0.12 * open;
        cx.beginPath(); cx.moveTo(hx, y0); cx.lineTo(hx - sd * lw, y0 + sk); cx.lineTo(hx - sd * lw, y1 - sk); cx.lineTo(hx, y1); cx.stroke();
      });
      const img = tinted('dove', fg); if (img) {
        const r = rnd(5), fly = band(t, 0.16, 0.9);
        for (let k = 0; k < 26; k++) {
          const a = -Math.PI / 2 + (r() - 0.5) * Math.PI * 1.9, sp = 0.35 + 0.65 * r(), sz = base * (0.16 + 0.12 * r());
          const d = base * 0.5 + fly * far * sp * 1.15 + Math.sin(now / 900 + k) * 4;
          const x = cxp + Math.cos(a) * d, y = cyp + Math.sin(a) * d * 0.8 - fly * base * 0.4 * r();
          const al = sa * band(fly * sp, 0.02, 0.12) * (1 - band(d / far, 0.75, 1.05)); if (al < 0.01) continue;
          const z = sz * (0.7 + 0.6 * fly);
          cx.save(); cx.globalAlpha = al * 0.85; cx.translate(x, y); if (Math.cos(a) < 0) cx.scale(-1, 1);
          cx.rotate(Math.sin(now / 500 + k * 1.7) * 0.06); cx.drawImage(img, -z, -z, z * 2, z * 2); cx.restore();
        }
      }
    } else if (sym === 'chain') {
      // the Rubicon flows across the screen; broken links drift away downstream
      cx.lineWidth = 1.2;
      for (let k = 0; k < 14; k++) {
        const y = cyp - base * 0.5 + k * base * 0.11, amp = base * 0.03 * (1 + (k % 3)), ph = now / 650 + k * 0.9 + P * 3;
        cx.strokeStyle = rgb(k % 4 === 1 ? ac : fg, sa * (0.18 + 0.22 * Math.sin((k / 13) * Math.PI)));
        cx.beginPath();
        for (let x = -10; x <= W + 10; x += 14) { const yy = y + Math.sin(x / (base * 0.42) - ph) * amp; x < 0 ? cx.moveTo(x, yy) : cx.lineTo(x, yy); }
        cx.stroke();
      }
      const img = tinted('chain', fg); if (img) {
        const r = rnd(9);
        for (let k = 0; k < 7; k++) {
          const sz = base * (0.1 + 0.08 * r()), y = cyp - base * 0.4 + r() * base * 1.4, sp = 0.5 + r();
          const x = ((r() * (W + 300) + now / 28 * sp + P * 420) % (W + 300)) - 150;
          if (Math.abs(x - cxp) < base * 0.6 && Math.abs(y - cyp) < base * 0.6) continue;
          cx.save(); cx.globalAlpha = sa * 0.55; cx.translate(x, y); cx.rotate(now / 3000 * sp + k); cx.drawImage(img, -sz, -sz, sz * 2, sz * 2); cx.restore();
        }
      }
    } else if (sym === 'laurel') {
      // the same assembly as the first beat, now every row lit, the light going out from the laurel to the edges
      cx.translate(cxp, cyp); cx.rotate(now / 120000); cx.translate(-cxp, -cyp);
      dots((q, k) => 0.35 + 0.65 * band(t, 0.06 + q * 0.4 + k * 0.03, 0.16 + q * 0.4 + k * 0.03), sa, fg, ac);
    }
    cx.restore();
  };

  let queued = false;
  const onScroll = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; measure(); draw(); }); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { size(); onScroll(); });
  // a slow breath while the page waits, so the marks are never quite still
  const tick = (now) => { requestAnimationFrame(tick); if (on) draw(now); };
  size(); measure(); draw(); requestAnimationFrame(tick);
})();
