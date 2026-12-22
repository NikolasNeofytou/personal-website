/* The prologue: the creed of the Populares, in their own six marks (the cap, the bell, the torch, the dove,
   the broken chain, the laurel; drawn from the card's own files, never redrawn). One mark at a time, large and
   sharp, with a short note on what it meant in Rome; scrolling hands each one over to the next. The ground and
   the line change colour beat by beat in the site's palette, and the last beat lands on cream, where
   "I build software for" begins. Without JavaScript, or with reduced motion, the six beats stand one under
   another, each with its mark. */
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

  let W = 0, H = 0, dpr = 1, P = 0, on = false, base = 1, cxp = 0, cyp = 0;
  const size = () => {
    dpr = Math.min(2, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * dpr; cv.height = H * dpr;
    const tall = W / H < 0.8;
    base = Math.min(W, H * 1.1) * (tall ? 0.36 : 0.27); cxp = W / 2; cyp = H * (tall ? 0.29 : 0.36);
  };
  const measure = () => {
    const r = pp.getBoundingClientRect(), run = pp.offsetHeight - innerHeight;
    P = clamp(-r.top / run) * N;
    on = r.bottom > 0 && r.top < innerHeight;
  };

  const draw = (now = performance.now()) => {
    if (!W) size();
    // one mark at a time, large and sharp, on its own ground. At the cut the next ground opens as a circle from
    // the centre of the mark and carries the next mark in with it: no colours are mixed, so nothing goes grey.
    const i = Math.min(N - 1, Math.floor(P)), t = P - i, nb = B[Math.min(N - 1, i + 1)];
    const k = i < N - 1 ? band(t, 0.8, 0.98) : 0;
    const bg = k > 0.5 ? nb.bg : B[i].bg;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const mark = (b, sc) => {
      const img = tinted(b.sym, b.fg); if (!img) return;
      cx.save(); cx.translate(cxp, cyp); cx.drawImage(img, -sc, -sc, sc * 2, sc * 2); cx.restore();
    };
    const breathe = 1 + Math.sin(now / 2400) * 0.006;
    cx.fillStyle = rgb(B[i].bg); cx.fillRect(0, 0, W, H);
    mark(B[i], base * breathe * (1 + k * 0.25));
    if (k > 0) {
      const far = Math.hypot(Math.max(cxp, W - cxp), Math.max(cyp, H - cyp));
      cx.save(); cx.beginPath(); cx.arc(cxp, cyp, k * far, 0, 6.2832); cx.clip();
      cx.fillStyle = rgb(nb.bg); cx.fillRect(0, 0, W, H);
      mark(nb, base * (0.86 + 0.14 * k)); cx.restore();
    }
    cx.globalAlpha = 1;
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
    const dk = (bg[0] * 0.3 + bg[1] * 0.59 + bg[2] * 0.11) < 140;
    stage.style.setProperty('--tx', dk ? '#f7f3ea' : '#16181d');
    stage.style.setProperty('--ac', dk ? '#8fb0d6' : '#0d5eaf');
    document.body.classList.toggle('in-pro', dk && pp.getBoundingClientRect().bottom > 60 && P < N - 0.05);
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
