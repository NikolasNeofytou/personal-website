/* The prologue: the creed of the Populares, in their own six marks (the cap, the bell, the torch, the dove,
   the broken chain, the laurel; drawn from the card's own files, never redrawn). Each mark rings outward in
   echoes of itself, and scrolling flies you through them: the rings grow past you and the next mark is born
   in the centre, so the six beats are one continuous flight. The ground and the line change colour beat by
   beat in the site's palette, and the last beat lands on cream, where "I build software for" begins.
   Without JavaScript, or with reduced motion, the six beats stand one under another, each with its mark. */
(() => {
  const pp = document.querySelector('.pp'); if (!pp) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const stage = pp.querySelector('.pp-stage'), cv = pp.querySelector('.pp-cv'), cx = cv.getContext('2d');
  const beats = [...pp.querySelectorAll('.pp-b')], N = beats.length, idx = [...pp.querySelectorAll('.pp-idx li')];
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
    words: [...b.querySelectorAll('.w, .pp-cap > :not([data-words])')], img: null,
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

  let W = 0, H = 0, dpr = 1, P = 0, on = false;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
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
    const s = flight(P), base = Math.min(W, H * 1.1) * (W / H < 0.8 ? 0.3 : 0.21), cxp = W / 2, cyp = H * (W / H < 0.8 ? 0.34 : 0.37);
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
      b.words.forEach((w, m) => {
        const a0 = 0.1 + (m / Math.max(1, L)) * 0.28, rise = band(tt, a0, a0 + 0.14), lift = n === N - 1 ? 0 : band(tt, 0.74 + m * 0.004, 0.88);
        const y = (1 - rise) * 0.5 - lift * 0.4, bl = (1 - rise) * 10 + lift * 6;
        w.style.opacity = (rise * (1 - lift)).toFixed(3);
        w.style.transform = `translateY(${y.toFixed(3)}em)`;
        w.style.filter = bl > 0.2 ? `blur(${bl.toFixed(1)}px)` : 'none';
      });
    });
    const dark = (bg[0] * 0.3 + bg[1] * 0.59 + bg[2] * 0.11) < 140;
    stage.style.setProperty('--tx', dark ? '#f7f3ea' : '#16181d');
    stage.style.setProperty('--ac', dark ? '#8fb0d6' : '#0d5eaf');
    document.body.classList.toggle('in-pro', dark && pp.getBoundingClientRect().bottom > 60 && P < N - 0.05);
    idx.forEach((li, n) => { li.style.setProperty('--on', band(P - n, 0.1, 0.35).toFixed(3)); li.classList.toggle('now', P - n > 0.1 && P - n < 1.05); });
    stage.style.setProperty('--end', band(P, N - 0.25, N).toFixed(3));
  };

  let queued = false;
  const onScroll = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; measure(); draw(); }); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { size(); onScroll(); });
  // a slow breath while the page waits, so the marks are never quite still
  const tick = (now) => { requestAnimationFrame(tick); if (on) draw(now); };
  size(); measure(); draw(); requestAnimationFrame(tick);
})();
