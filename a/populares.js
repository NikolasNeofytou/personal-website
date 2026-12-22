/* The prologue: the creed of the Populares, in their own six marks (the cap, the bell, the torch, the dove,
   the broken chain, the laurel; drawn from the card's own files, never redrawn). Like the works' icons further
   down the page, each mark is the heart of a bigger picture: its own outline carried outward in copies about its
   centre, each a step larger and a shade nearer the ground, until it fills the screen (outlines traced from the
   card's files into art-populares.json). The picture grows out of the mark as its beat arrives, and the next
   beat's picture opens as a circle from the centre of the mark. The last beat lands on cream, where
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
    words: [...b.querySelectorAll('.w, .pp-cap > :not([data-words])')], img: null,
  }));

  // the outlines of the bigger pictures
  let ART = null;
  fetch('/a/art-populares.json?v=20261222pb').then((r) => r.json()).then((j) => {
    ART = j;
    for (const k in ART) {
      const a = ART[k]; a.cols = []; const cs = a.ramp.map(hex), n = NC;
      for (let i = 0; i < n; i++) { const t = (i / (n - 1)) * (cs.length - 1), q = Math.min(cs.length - 2, Math.floor(t)), f = t - q; a.cols.push(cs[q].map((v, c) => Math.round(v + (cs[q + 1][c] - v) * f))); }
      a.paths = a.outline.map((pl) => pl);
    }
    draw();
  });
  const NC = 14, GROW = 1.2;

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
    const tall = W / H < 0.9;
    // the mark's square: right of the words on a wide screen, as the works' icons sit; above them on a phone
    base = Math.min(W, H * 1.1) * (tall ? 0.27 : 0.18); cxp = W * (tall ? 0.5 : 0.68); cyp = H * (tall ? 0.3 : 0.47);
  };
  const measure = () => {
    const r = pp.getBoundingClientRect(), run = pp.offsetHeight - innerHeight;
    P = clamp(-r.top / run) * N;
    on = r.bottom > 0 && r.top < innerHeight;
  };

  const draw = (now = performance.now()) => {
    if (!W) size();
    // one beat's picture at a time; at the cut the next opens as a circle from the centre of the mark
    const i = Math.min(N - 1, Math.floor(P)), t = P - i, nb = B[Math.min(N - 1, i + 1)];
    const k = i < N - 1 ? band(t, 0.8, 0.98) : 0;
    const bg = hex((ART && ART[(k > 0.5 ? nb : B[i]).sym].ground) || (k > 0.5 ? nb : B[i]).el.dataset.bg);
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
    picture(B[i], P - i, now);
    if (k > 0) {
      const far = Math.hypot(Math.max(cxp, W - cxp), Math.max(cyp, H - cyp));
      cx.save(); cx.beginPath(); cx.arc(cxp, cyp, k * far, 0, 6.2832); cx.clip(); picture(nb, P - i - 1, now); cx.restore();
    }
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
    const dk = (bg[0] * 0.3 + bg[1] * 0.59 + bg[2] * 0.11) < 140;
    stage.style.setProperty('--tx', dk ? '#f7f3ea' : '#16181d');
    stage.style.setProperty('--ac', dk ? '#8fb0d6' : '#0d5eaf');
    document.body.classList.toggle('in-pro', dk && pp.getBoundingClientRect().bottom > 60 && P < N - 0.05);
    idx.forEach((li, n) => { li.style.setProperty('--on', band(P - n, 0.1, 0.35).toFixed(3)); li.classList.toggle('now', P - n > 0.1 && P - n < 1.05); });
    stage.style.setProperty('--end', band(P, N - 0.25, N).toFixed(3));
  };

  // the bigger picture: copies of the mark's outline about its centre, the outermost growing in as the beat arrives
  const picture = (b, tt, now) => {
    const a = ART && ART[b.sym];
    if (!a) { cx.fillStyle = rgb(b.bg); cx.fillRect(0, 0, W, H); return; }
    cx.fillStyle = rgb(hex(a.ground)); cx.fillRect(0, 0, W, H);
    const sz = base * 2, X0 = cxp - base, Y0 = cyp - base, ax = X0 + a.anchor[0] * sz, ay = Y0 + a.anchor[1] * sz;
    const grow = (NC - 1) * band(tt, -0.22, 0.3), breathe = 1 + Math.sin(now / 2600) * 0.004;
    for (let n = Math.ceil(grow); n >= 0; n--) {
      const sc = Math.pow(GROW, Math.min(n, grow)) * breathe;
      cx.save(); cx.translate(ax, ay); cx.scale(sc, sc); cx.translate(-ax, -ay);
      cx.fillStyle = rgb(a.cols[n]); cx.beginPath();
      a.paths.forEach((pl) => { pl.forEach(([x, y], m) => (m ? cx.lineTo(X0 + x * sz, Y0 + y * sz) : cx.moveTo(X0 + x * sz, Y0 + y * sz))); cx.closePath(); });
      cx.fill('evenodd'); cx.restore();
    }
    // the mark itself, in its line, drawn from the card's own file
    const img = tinted(b.sym, hex(a.line));
    if (img) { const kk = sz / a.box[2]; cx.drawImage(img, X0 - a.box[0] * kk, Y0 - a.box[1] * kk, 1024 * kk, 1024 * kk); }
    // the icon's pane, as round the works' icons
    const pw = sz * 1.2, r = pw * 0.22, px = cxp - pw / 2, py = cyp - pw / 2, dk = hex(a.ground).reduce((s, v) => s + v, 0) < 420;
    cx.strokeStyle = dk ? 'rgba(255,255,255,0.28)' : 'rgba(13,94,175,0.3)'; cx.lineWidth = 1;
    cx.beginPath(); cx.roundRect ? cx.roundRect(px, py, pw, pw, r) : cx.rect(px, py, pw, pw); cx.stroke();
  };

  let queued = false;
  const onScroll = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; measure(); draw(); }); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { size(); onScroll(); });
  // a slow breath while the page waits, so the marks are never quite still
  const tick = (now) => { requestAnimationFrame(tick); if (on) draw(now); };
  size(); measure(); draw(); requestAnimationFrame(tick);
})();
