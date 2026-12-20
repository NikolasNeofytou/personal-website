/* The prologue: the Iliad told in poster frames, one frame per scroll step, before "I build software for".
   The stage is pinned while the section scrolls past; each frame pushes in slowly and pans, its words rise out
   of blur one by one and lift away, embers drift up over the fire frames, and the last frame clears to the
   cream of the hero. Without JavaScript, or with reduced motion, the frames simply stand one under another. */
(() => {
  const pro = document.querySelector('.pro'); if (!pro) return;
  // the paintings load as they come near: the first frame is all the opening waits for, the next one
  // follows once the page has settled, and each later one two frames before it is on stage
  const allF = [...pro.querySelectorAll('.pro-f')];
  let loaded = -1;
  const loadUpTo = (k) => {
    for (let i = loaded + 1; i <= Math.min(k, allF.length - 1); i++) allF[i].querySelectorAll('[data-srcset]').forEach((s) => { s.srcset = s.dataset.srcset; s.removeAttribute('data-srcset'); });
    loaded = Math.max(loaded, Math.min(k, allF.length - 1));
  };
  const settle = () => setTimeout(() => loadUpTo(reduce ? allF.length : 1), 300);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (document.readyState === 'complete') settle(); else addEventListener('load', settle);
  if (reduce) return;
  const stage = pro.querySelector('.pro-stage'), frames = [...pro.querySelectorAll('.pro-f')];
  const glow = pro.querySelector('.pro-glow'), cv = pro.querySelector('.pro-embers'), cx = cv.getContext('2d');
  const N = frames.length;
  pro.classList.add('live');

  // split each caption line into words that can rise on their own
  frames.forEach((f) => f.querySelectorAll('[data-words]').forEach((el) => {
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    words.forEach((w, i) => { const s = document.createElement('span'); s.className = 'w'; s.textContent = w; el.append(s); if (i < words.length - 1) el.append(' '); });
  }));
  // Agamemnon's rig: the painting's figure in three cut-out parts (cloak, helmet, the golden spine). The helmet
  // lifts toward the burning city as you scroll; the spine rides on the helmet and, below the neck, hangs free
  // as a tail of vertebrae that sways joint by joint, and a glint runs down it.
  const makeRig = (cv) => {
    const base = cv.dataset.rig, cx = cv.getContext('2d'), img = {}, off = document.createElement('canvas'), ox2 = off.getContext('2d');
    let meta = null, ready = false;
    const load = (n) => new Promise((r) => { const i = new Image(); i.decoding = 'async'; i.onload = () => r(i); i.onerror = () => r(null); i.src = base + n + '.webp'; img[n] = i; });
    const start = () => fetch(base + 'agam.json').then((r) => r.json()).then((m) => { meta = m; return Promise.all(['body', 'helm', 'spine'].map(load)); }).then(() => { ready = true; });
    let cw = 0, ch = 0, dpr = 1;
    const size = () => { dpr = Math.min(2, devicePixelRatio || 1); cw = cv.clientWidth; ch = cv.clientHeight; cv.width = cw * dpr; cv.height = ch * dpr; off.width = cv.width; off.height = cv.height; };
    const draw = (now, t) => {
      if (!ready) return;
      if (cv.width !== Math.round(cv.clientWidth * Math.min(2, devicePixelRatio || 1))) size();
      const { W, H, neck, parts } = meta, sc = Math.max(cw / W, ch / H) * dpr, ox = (cv.width - W * sc) * 0.5, oy = (cv.height - H * sc) * 0.45;
      const k = clamp(t, 0, 1), px = 1362, py = neck;
      const tilt = (-3 + 4.2 * ease(k)) * Math.PI / 180, lift = -14 * ease(k);   // the head comes up to look at Troy
      const put = (c, n) => { const [x, y, w, h] = parts[n]; c.drawImage(img[n], x, y, w, h); };
      const toImg = (c) => c.setTransform(sc, 0, 0, sc, ox, oy);
      const headT = (c) => { toImg(c); c.translate(px, py + lift); c.rotate(tilt); c.translate(-px, -py); };
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, cv.width, cv.height);
      toImg(cx); put(cx, 'body');
      headT(cx); put(cx, 'helm');
      // the spine, drawn on its own sheet so the glint can be laid on it alone
      ox2.setTransform(1, 0, 0, 1, 0, 0); ox2.clearRect(0, 0, off.width, off.height);
      const [sx, sy, sw, sh] = parts.spine, sp = img.spine;
      headT(ox2); ox2.drawImage(sp, 0, 0, sw, py - sy, sx, sy, sw, py - sy);      // the part on the helmet rides with it
      // the tail: slices below the neck, each turned a little more than the one above
      const n = 14, tailH = sy + sh - py, sl = tailH / n, ph = now / 900 + k * 7;
      let ang = tilt, jx = px, jy = py;
      // where the neck joint lands after the head's turn
      jy = py + lift;
      for (let i = 0; i < n; i++) {
        const w = (i + 1) / n;
        ang += (Math.sin(ph - i * 0.55) * 0.9 + Math.sin(ph * 0.43 - i * 0.3) * 0.5) * 1.7 * w * w * Math.PI / 180 + (k - 0.5) * 0.25 * w * Math.PI / 180;
        toImg(ox2); ox2.translate(jx, jy); ox2.rotate(ang - tilt * (1 - w));
        ox2.drawImage(sp, 0, py - sy + i * sl, sw, sl + 2, sx - px, 0, sw, sl + 2);
        jx += -Math.sin(ang - tilt * (1 - w)) * sl; jy += Math.cos(ang - tilt * (1 - w)) * sl;
      }
      // glint: a band of light that runs down the vertebrae with the scroll
      const gy = oy + (sy + (sh + 120) * clamp((t - 0.05) / 0.75) - 60) * sc;
      ox2.setTransform(1, 0, 0, 1, 0, 0); ox2.globalCompositeOperation = 'source-atop';
      const g = ox2.createLinearGradient(0, gy - 110 * sc, 0, gy + 110 * sc);
      g.addColorStop(0, 'rgba(255,230,170,0)'); g.addColorStop(0.5, 'rgba(255,214,130,0.32)'); g.addColorStop(1, 'rgba(255,230,170,0)');
      ox2.fillStyle = g; ox2.fillRect(0, gy - 110 * sc, off.width, 220 * sc); ox2.globalCompositeOperation = 'source-over';
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.drawImage(off, 0, 0);
    };
    return { start, size, draw };
  };

  // each frame has a painting (bg) and, where the figures were cut out of it, a figure layer (fg) that moves
  // more than the painting behind it, so the scene has depth as you scroll: "s0 s1 x0 x1 y0 y1" = scale and
  // translate (in %) at the start and the end of the frame
  const path = (v) => (v || '1 1 0 0 0 0').split(/\s+/).map(Number);
  const parts = frames.map((f) => ({
    f, lays: [...f.querySelectorAll('.lay')], imgs: [...f.querySelectorAll('img')], mv: [path(f.dataset.bg), path(f.dataset.fg)],
    rig: f.querySelector('canvas.rig') ? makeRig(f.querySelector('canvas.rig')) : null, sweep: 'sweep' in f.dataset, fire: +(f.dataset.fire || 0),
    words: [...f.querySelectorAll('.w, .pro-cap > :not([data-words])')],
    moon: (f.dataset.moon || '50 12').split(' ').map(Number), moonm: f.dataset.moonm ? f.dataset.moonm.split(' ').map(Number) : null,
    credit: f.querySelector('.pro-credit'), out: f.dataset.out ? f.dataset.out.split(' ').map(Number) : null,
  }));
  // each cut between frames is its own move, matched to the beat of the story (data-cut on the frame that
  // comes in): the next scene opens out of the moon, a spear-thrust slash, the horse's doors opening, a
  // line of fire burning upward, or smoke that clears. The frame going out moves with its cut.
  const ring = document.createElement('div'); ring.className = 'pro-ring'; stage.append(ring);
  const edges = [0, 1].map(() => { const e = document.createElement('div'); e.className = 'pro-edge'; stage.append(e); return e; });
  const moonOf = (p) => (innerWidth / innerHeight < 0.8 ? (p.moonm || [50, 12]) : p.moon);
  const cutOf = (i) => (parts[i] && parts[i].f.dataset.cut) || 'moon';
  // the ragged top of the fire line, fixed so it does not jitter
  const teeth = Array.from({ length: 25 }, (_, n) => (n % 2 ? 6 : 0) + Math.sin(n * 2.7) * 4);
  const clipFor = (cut, r, i, now) => {
    if (r >= 1) return 'none';
    if (cut === 'slash') { const e = -25 + 150 * r; return `polygon(0 0, ${e + 12}% 0, ${e - 12}% 100%, 0 100%)`; }
    if (cut === 'gates') { const g = (50 - 50 * r).toFixed(2); return `inset(0 ${g}% 0 ${g}%)`; }
    if (cut === 'burn') {
      const top = 108 - 128 * r, f = (now || 0) / 120;
      const pts = teeth.map((d, n) => `${(n * 100 / 24).toFixed(1)}% ${(top + d + Math.sin(f + n) * 1.5).toFixed(1)}%`);
      return `polygon(0 100%, ${pts.join(', ')}, 100% 100%)`;
    }
    if (cut === 'smoke' || cut === 'rise' || cut === 'cloud') return 'none';
    const [mx, my] = moonOf(parts[i - 1]);
    return `circle(${(r * Math.hypot(innerWidth, innerHeight) * 1.05).toFixed(1)}px at ${mx}% ${my}%)`;
  };

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const band = (p, a, b) => ease(clamp((p - a) / (b - a)));


  const rigs = () => parts.filter((p) => p.rig);
  const startRigs = () => rigs().forEach((p) => { p.rig.size(); p.rig.start(); });
  if (document.readyState === 'complete') setTimeout(startRigs, 400); else addEventListener('load', () => setTimeout(startRigs, 400));
  const idx = [...stage.querySelectorAll('.pro-idx li')];
  let P = 0, fire = 0, on = false, burnCut = 0, riseAt = null, cloudAt = null;
  const alts = parts.map((p) => +(p.f.dataset.alt || 0)), altV = stage.querySelector('.pro-alt .v b'), eagle = stage.querySelector('.pro-eagle');
  const measure = () => {
    const r = pro.getBoundingClientRect(), run = pro.offsetHeight - innerHeight;
    P = clamp(-r.top / run) * N;
    if (document.readyState === 'complete') loadUpTo(Math.floor(P) + 2);
    on = r.bottom > 0 && r.top < innerHeight;
    document.body.classList.toggle('in-pro', r.bottom > 60 && P < N - 0.1);
  };

  const draw = () => {
    parts.forEach((p, i) => {
      const t = P - i;                       // 0..1 while this frame is the one on stage
      const cut = cutOf(i), w0 = cut === 'cloud' ? -0.34 : -0.16, iris = i === 0 ? 1 : band(t, w0, cut === 'cloud' ? 0.1 : 0.08);
      const vin = i === 0 ? 1 : cut === 'smoke' ? iris : cut === 'cloud' ? band(t, -0.17, -0.08) : t > w0 ? 1 : 0;
      const vout = i === N - 1 ? 1 - band(t, 0.86, 1) : 1 - band(t, 1.06, 1.1);
      const vis = vin * vout;
      if (i > 0) {
        p.f.style.clipPath = clipFor(cut, iris, i, performance.now());
        const bl = cut === 'smoke' ? (1 - iris) * 18 : 0;
        p.f.style.filter = bl > 0.3 ? `blur(${bl.toFixed(1)}px) brightness(${(0.6 + 0.4 * iris).toFixed(2)})` : '';
      }
      // the climb: a 'rise' frame comes down from above while the one below sinks away, as if the camera
      // climbed the mountain; the frame going out sinks slower than the new one comes in
      let ty = i > 0 && cut === 'rise' ? -(1 - iris) * 100 : 0;
      if (i < N - 1 && cutOf(i + 1) === 'rise') ty += band(t - 1, -0.16, 0.08) * 55;
      p.f.style.transform = ty ? `translate3d(0, ${ty.toFixed(2)}%, 0)` : '';
      p.a = vis * (i > 0 && cut !== 'smoke' && cut !== 'cloud' && cut !== 'rise' ? iris : 1);
      p.f.style.opacity = vis.toFixed(3);
      p.f.style.visibility = vis > 0.001 ? 'visible' : 'hidden';
      if (vis <= 0.001) return;
      const k = ease(clamp(t + 0.1, 0, 1.2) / 1.2);
      const ex = i === N - 1 ? 0 : band(t, 0.74, 1.08), [ox, oy, os] = p.out || [0, 0, 0];
      if (p.credit) p.credit.style.opacity = (1 - band(t, 0.8, 0.95)).toFixed(3);
      p.lays.forEach((l, j) => {
        const [s0, s1, x0, x1, y0, y1] = p.mv[j];
        let x = x0 + (x1 - x0) * k, y = y0 + (y1 - y0) * k, sc = s0 + (s1 - s0) * k;
        const nx = cutOf(i + 1), e2 = ex * ex;
        if (j === 0) {
          const [mx, my] = moonOf(p);
          l.style.transformOrigin = nx === 'moon' ? `${mx}% ${my}%` : nx === 'burn' ? '50% 100%' : '50% 50%';
          if (nx === 'moon') sc *= 1 + 0.35 * e2;
          else if (nx === 'slash') { x -= 7 * ex; sc *= 1 + 0.06 * ex; }
          else if (nx === 'gates') sc *= 1 + 0.3 * e2;
          else if (nx === 'burn') { sc *= 1 + 0.08 * ex; x += Math.sin(performance.now() / 45) * 0.25 * ex; }
          else if (nx === 'smoke') { y -= 5 * ex; sc *= 1 + 0.05 * ex; }
        } else { x += ox * ex; y += oy * ex; sc *= 1 + os * ex + (nx === 'moon' || nx === 'gates' ? 0.35 : 0.12) * e2; }
        l.style.transform = `translate3d(${x.toFixed(2)}%, ${y.toFixed(2)}%, 0) scale(${sc.toFixed(4)})`;
      });
      if (p.sweep) { const op = innerWidth / innerHeight < 1 ? `${(clamp(t, 0, 0.85) / 0.85 * 100).toFixed(1)}% 50%` : ''; p.imgs.forEach((im) => { im.style.objectPosition = op; }); }
      p.f.style.setProperty('--capa', (band(t, 0.08, 0.3) * (1 - band(t, 0.74, 0.88))).toFixed(3));
      const n = p.words.length;
      p.words.forEach((w, j) => {
        const a = 0.1 + (j / Math.max(1, n)) * 0.3, rise = band(t, a, a + 0.14), lift = band(t, 0.76 + j * 0.004, 0.9);
        const y = (1 - rise) * 0.5 - lift * 0.4, blur = (1 - rise) * 10 + lift * 6;
        w.style.opacity = (rise * (1 - lift)).toFixed(3);
        w.style.transform = `translateY(${y.toFixed(3)}em)`;
        w.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
      });
    });
    // the light at the edge of the cut: a ring of moonlight, a gold spear line, the bright seams of the doors
    const c = Math.floor(P + 0.16), tc = P - c, live = c > 0 && c < N && tc > -0.16 && tc < 0.08;
    const r = live ? band(tc, -0.16, 0.08) : 0, a = live ? Math.sin(Math.PI * Math.min(1, r * 1.15)) : 0, cut = live ? cutOf(c) : '';
    burnCut = cut === 'burn' ? a : 0;
    riseAt = cut === 'rise' ? [r, a] : null;
    // the cloud layer you climb through: from the frame before a 'cloud' frame up into it
    cloudAt = null;
    parts.forEach((q, i) => { if (i && cutOf(i) === 'cloud') { const cr = band(P - i, -0.34, 0.1); if (cr > 0 && cr < 1) cloudAt = cr; } });
    // the altitude on the side: it climbs while you pass from one stop to the next
    const fi = Math.min(N - 1, Math.floor(P)), nx = Math.min(N - 1, fi + 1), al = alts[fi] + (alts[nx] - alts[fi]) * ease(clamp((P - fi - 0.6) / 0.5));
    if (altV) { altV.textContent = (Math.round(al / 10) * 10 >= 2910 ? 2918 : Math.round(al / 10) * 10).toLocaleString('en-US'); stage.style.setProperty('--alt', (al / 2918).toFixed(4)); }
    if (cut === 'moon') {
      const R = r * Math.hypot(innerWidth, innerHeight) * 1.05, [mx, my] = moonOf(parts[c - 1]);
      ring.style.cssText = `opacity:${a.toFixed(3)};width:${(2 * R).toFixed(0)}px;height:${(2 * R).toFixed(0)}px;left:${mx}%;top:${my}%`;
    } else ring.style.opacity = '0';
    if (cut === 'slash') {
      const e = -25 + 150 * r, ang = Math.atan2(0.24 * innerWidth, innerHeight) * 180 / Math.PI;
      edges[0].style.cssText = `opacity:${a.toFixed(3)};left:${e}%;top:50%;height:160vh;transform:translate(-50%,-50%) rotate(${ang.toFixed(2)}deg)`;
      edges[1].style.opacity = '0';
    } else if (cut === 'gates') {
      const g = 50 - 50 * r;
      edges[0].style.cssText = `opacity:${a.toFixed(3)};left:${g}%;top:0;height:100%;transform:translateX(-50%)`;
      edges[1].style.cssText = `opacity:${a.toFixed(3)};left:${100 - g}%;top:0;height:100%;transform:translateX(-50%)`;
    } else edges.forEach((e) => { e.style.opacity = '0'; });
    // how much fire is on stage now, for the embers and the flicker
    fire = parts.reduce((s, p) => s + p.fire * (+p.f.style.opacity || 0), 0) + burnCut * 0.8;
    stage.style.setProperty('--clear', band(P, N - 0.18, N).toFixed(3));
    const cur = parts[Math.min(N - 1, Math.max(0, Math.floor(P + 0.1)))]; stage.dataset.place = cur.f.dataset.place || '';
    // the manifesto down the side: each article lights as its frame arrives and stays lit
    stage.style.setProperty('--idx', (1 - band(P, N - 0.95, N - 0.75)).toFixed(3));
    idx.forEach((li, i) => { li.style.setProperty('--on', band(P - i, 0.1, 0.35).toFixed(3)); li.classList.toggle('now', P - i > 0.1 && P - i < 1.05); });
  };

  // embers: a few hundred sparks that rise, sway and die; denser when a frame is burning
  const sparks = [];
  let W = 0, H = 0, dpr = 1;
  const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const spawn = () => sparks.push({ x: Math.random() * W, y: H + 10, vx: (Math.random() - 0.5) * 0.4, vy: -(0.6 + Math.random() * 1.6), r: Math.random() < 0.9 ? 0.6 + Math.random() * 1.4 : 1.8 + Math.random() * 1.6, life: 0, max: 180 + Math.random() * 260, ph: Math.random() * 6.28 });
  // the small life in each picture: the moon's haze, torches and candles that flicker, glitter on the sea,
  // wind, snow, drifting dust and mist. Points are given in the painting's own coordinates (data-lights,
  // data-glitter, % of the 16:9 frame) and mapped onto the screen through the layer's current box, so they
  // stay on their torch while the picture pushes in; data-m0 is where the phone crop starts (px of 3840).
  const pts = (v) => (v ? v.split(',').map((s) => s.trim().split(/\s+/).map(Number)) : []);
  parts.forEach((p) => {
    const d = p.f.dataset;
    p.fx = (d.fx || '').split(/\s+/).filter(Boolean); p.lights = pts(d.lights); p.glit = pts(d.glitter); p.m0 = +(d.m0 || 0);
    p.motes = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), v: 0.2 + Math.random() * 0.6, r: 0.5 + Math.random() * 1.3, ph: Math.random() * 6.3 }));
  });
  const toScreen = (p, x, y) => {
    const l = p.lays[0], im = l.querySelector('img'); if (!im || !im.naturalWidth) return null;
    const r = l.getBoundingClientRect(), sr = stage.getBoundingClientRect(), iw = im.naturalWidth, ih = im.naturalHeight;
    const mob = iw < ih;   // the phone crop: a 1420 px wide slice of the 3840 px painting, from m0
    let fx = x / 100, fy = y / 100;
    if (mob) fx = (fx * 3840 - p.m0) / 1420;
    const s = Math.max(r.width / iw, r.height / ih), at = (getComputedStyle(p.f).getPropertyValue('--at') || '50% 50%').trim().split(/\s+/).map((v) => parseFloat(v) / 100);
    return [r.left - sr.left + (r.width - iw * s) * (at[0] || 0.5) + fx * iw * s, r.top - sr.top + (r.height - ih * s) * (at[1] || 0.5) + fy * ih * s, s * iw / 2560];
  };
  // the sculptor's hammer: every strike throws chips of stone off the chisel (data-chips, a point in the
  // painting); scrolling strikes, and while the page waits at the top he strikes now and then on his own
  const chips = []; let strike = -1, flash = 0, lastStrike = 0, bolt = 0, lastP = 0;
  const hit = (now) => {
    const p = parts[0], c = p.f.dataset.chips; if (!c || (p.a || 0) < 0.05) return;
    const q = toScreen(p, ...c.split(' ').map(Number)); if (!q) return;
    lastStrike = now; flash = 1;
    for (let n = 0; n < 22; n++) chips.push({ x: q[0], y: q[1], vx: 1 + Math.random() * 5, vy: -2 - Math.random() * 5, r: 1 + Math.random() * 3.2, rot: Math.random() * 6, life: 0, max: 50 + Math.random() * 40, s: q[2] });
  };
  const drawFx = (now, dt) => {
    if (P < 0.9) {
      const k = Math.floor(P * 9);
      if (k !== strike) { if (strike >= 0 && P > lastP) hit(now); strike = k; }
      if (P < 0.12 && now - lastStrike > 2600) hit(now);
    }
    lastP = P;
    if (flash > 0.01 && parts[0].f.dataset.chips) {
      const q = toScreen(parts[0], ...parts[0].f.dataset.chips.split(' ').map(Number));
      if (q) { const R = 90 * q[2] * (1 + flash); const g = cx.createRadialGradient(q[0], q[1], 0, q[0], q[1], R); g.addColorStop(0, `rgba(255,240,205,${(0.7 * flash * (parts[0].a || 0)).toFixed(3)})`); g.addColorStop(1, 'rgba(255,240,205,0)'); cx.fillStyle = g; cx.fillRect(q[0] - R, q[1] - R, 2 * R, 2 * R); }
      flash *= Math.pow(0.86, dt);
    }
    for (let i = chips.length - 1; i >= 0; i--) {
      const c = chips[i]; c.life += dt; c.vy += 0.22 * dt; c.x += c.vx * dt; c.y += c.vy * dt; c.rot += 0.2 * dt;
      if (c.life > c.max) { chips.splice(i, 1); continue; }
      cx.save(); cx.translate(c.x, c.y); cx.rotate(c.rot); cx.fillStyle = `rgba(232,224,206,${(1 - c.life / c.max) * (parts[0].a || 0)})`;
      cx.fillRect(-c.r, -c.r * 0.6, c.r * 2, c.r * 1.2); cx.restore();
    }
    parts.forEach((p, i) => {
      const a = p.a || 0; if (a < 0.01) return;
      // the moon breathes: a soft halo that swells and fades
      const m = toScreen(p, ...(p.moon));
      if (m) {
        const R = 160 * m[2] * (1 + 0.06 * Math.sin(now / 1300 + i));
        const g = cx.createRadialGradient(m[0], m[1], R * 0.25, m[0], m[1], R * 1.6);
        g.addColorStop(0, `rgba(247,243,234,${(0.24 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(247,243,234,0)');
        cx.fillStyle = g; cx.fillRect(m[0] - R * 1.6, m[1] - R * 1.6, R * 3.2, R * 3.2);
      }
      // torches and candles: a warm glow that flickers, each on its own beat
      p.lights.forEach(([x, y, k = 1], n) => {
        const q = toScreen(p, x, y); if (!q) return;
        const f = 0.7 + 0.18 * Math.sin(now / 90 + n * 1.7) + 0.12 * Math.sin(now / 37 + n * 3.1);
        const R = 70 * k * q[2] * f;
        const g = cx.createRadialGradient(q[0], q[1], 0, q[0], q[1], R);
        g.addColorStop(0, `rgba(255,214,140,${(0.75 * a * f).toFixed(3)})`); g.addColorStop(0.35, `rgba(255,160,70,${(0.3 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(255,140,60,0)');
        cx.fillStyle = g; cx.fillRect(q[0] - R, q[1] - R, R * 2, R * 2);
      });
      // glitter on the water under the moon
      p.glit.forEach(([x, y, w = 14]) => {
        const q = toScreen(p, x, y); if (!q) return;
        const span = w / 100 * 2560 * q[2];
        for (let n = 0; n < 18; n++) {
          const tw = Math.sin(now / 260 + n * 7.3) * Math.sin(now / 610 + n * 2.1); if (tw < 0.4) continue;
          const px = q[0] + (((n * 0.618) % 1) - 0.5) * span, py = q[1] + (((n * 0.382) % 1) - 0.5) * span * 0.18;
          cx.fillStyle = `rgba(247,243,234,${(a * (tw - 0.4) * 1.2).toFixed(3)})`; cx.fillRect(px, py, 6 + n % 5 * 2, 1.4);
        }
      });
      p.motes.forEach((d) => {
        if (p.fx.includes('snow')) {
          d.y += 0.0016 * d.v * dt; d.x += 0.0011 * d.v * dt + Math.sin(now / 900 + d.ph) * 0.0003;
          if (d.y > 1) { d.y = -0.02; d.x = Math.random(); } if (d.x > 1) d.x = 0;
          cx.fillStyle = `rgba(247,243,234,${(0.7 * a).toFixed(3)})`; cx.beginPath(); cx.arc(d.x * W, d.y * H, d.r * 2, 0, 6.283); cx.fill();
        } else if (p.fx.includes('wind')) {
          d.x += 0.004 * d.v * dt; if (d.x > 1.1) { d.x = -0.1; d.y = Math.random(); }
          cx.strokeStyle = `rgba(247,243,234,${(0.22 * a * d.v).toFixed(3)})`; cx.lineWidth = 1;
          cx.beginPath(); cx.moveTo(d.x * W, d.y * H * 0.7); cx.lineTo(d.x * W + 60 * d.v, d.y * H * 0.7 - 4); cx.stroke();
        } else if (p.fx.includes('motes')) {
          d.y -= 0.00025 * d.v * dt; d.x += Math.sin(now / 2000 + d.ph) * 0.0002 * dt; if (d.y < 0) d.y = 1;
          cx.fillStyle = `rgba(255,236,190,${(0.6 * a * (0.5 + 0.5 * Math.sin(now / 700 + d.ph))).toFixed(3)})`; cx.fillRect(d.x * W, d.y * H, d.r * 1.6, d.r * 1.6);
        }
      });
      // the storm: now and then the lightning lights the whole sky
      if (p.fx.includes('storm')) {
        if (bolt < 0.02 && Math.random() < 0.006 * dt) bolt = 1;
        if (bolt > 0.02) { cx.fillStyle = `rgba(226,236,255,${(0.32 * bolt * a * (Math.random() < 0.3 ? 0.4 : 1)).toFixed(3)})`; cx.fillRect(0, 0, W, H); bolt *= Math.pow(0.8, dt); }
      }
      // low mist that drifts across the bottom of the picture
      if (p.fx.includes('mist')) for (let n = 0; n < 3; n++) {
        const x = ((now / (40000 + n * 9000) + n * 0.37) % 1.4 - 0.2) * W, y = H * (0.62 + n * 0.07), rx = W * 0.45, ry = H * 0.07;
        const g = cx.createRadialGradient(x, y, 0, x, y, rx);
        g.addColorStop(0, `rgba(200,214,236,${(0.1 * a).toFixed(3)})`); g.addColorStop(1, 'rgba(200,214,236,0)');
        cx.save(); cx.translate(x, y); cx.scale(1, ry / rx); cx.translate(-x, -y); cx.fillStyle = g; cx.fillRect(x - rx, y - rx, rx * 2, rx * 2); cx.restore();
      }
    });
    // the seam of the climb: a band of mist where the frame from above meets the one sinking away
    if (riseAt && riseAt[1] > 0.01) {
      const y = riseAt[0] * H, h = H * 0.22, g = cx.createLinearGradient(0, y - h, 0, y + h);
      g.addColorStop(0, 'rgba(200,214,236,0)'); g.addColorStop(0.5, `rgba(214,226,244,${(0.55 * riseAt[1]).toFixed(3)})`); g.addColorStop(1, 'rgba(200,214,236,0)');
      cx.fillStyle = g; cx.fillRect(0, y - h, W, 2 * h);
    }
    // the clouds: a bank of cloud rises up the screen and you come out above it
    if (cloudAt !== null) {
      const r = cloudAt, b = Math.sin(Math.PI * r);
      cx.fillStyle = `rgba(236,240,247,${(0.9 * b * b).toFixed(3)})`; cx.fillRect(0, 0, W, H);
      for (let n = 0; n < 26; n++) {
        const x = (((n * 0.377) % 1) * 1.3 - 0.15) * W + Math.sin(now / 3000 + n) * 20, y = H * (1.45 - 2.1 * r) + ((n * 0.613) % 1) * H * 0.7, R = Math.max(W, H) * (0.12 + ((n * 0.29) % 1) * 0.14);
        const g = cx.createRadialGradient(x, y, R * 0.1, x, y, R);
        g.addColorStop(0, `rgba(247,243,234,${(0.95 * Math.min(1, b * 1.6)).toFixed(3)})`); g.addColorStop(0.6, `rgba(232,236,245,${(0.6 * Math.min(1, b * 1.6)).toFixed(3)})`); g.addColorStop(1, 'rgba(225,232,244,0)');
        cx.fillStyle = g; cx.fillRect(x - R, y - R, 2 * R, 2 * R);
      }
    }
  };
  // the eagle of Zarathustra, the serpent in its talons, flies with you between the stops: across the sky
  // after the storm, and at the end ahead of you into the open doors of Olympus
  const flights = [[3.5, 4.4, (u) => [-22 + 145 * u, 70 - 50 * u - 10 * Math.sin(Math.PI * u), 0.75 + 0.3 * u]],
                   [5.5, 6.35, (u) => [-18 + 75 * u, 72 - 24 * u, 1 - 0.85 * u]]];
  const fly = (now) => {
    if (!eagle) return;
    const f = flights.find(([a, b]) => P > a && P < b);
    if (!f) { eagle.style.opacity = '0'; return; }
    const u = (P - f[0]) / (f[1] - f[0]), [x, y, s] = f[2](u), beat = Math.sin(now / 170);
    eagle.style.opacity = Math.min(1, Math.sin(Math.PI * u) * 2.2).toFixed(3);
    eagle.style.transform = `translate(-50%, -50%) translate(${x.toFixed(2)}vw, ${(y + beat * 0.6).toFixed(2)}vh) rotate(${(-8 + 6 * u).toFixed(1)}deg) scale(${s.toFixed(3)}, ${(s * (1 + 0.06 * beat)).toFixed(3)})`;
  };
  let last = 0;
  const tick = (now) => {
    requestAnimationFrame(tick);
    if (!on) return;
    parts.forEach((p, i) => { if (p.rig && +p.f.style.opacity > 0.001) p.rig.draw(now, P - i); });
    const dt = Math.min(2, (now - last) / 16.7 || 1); last = now;
    if (burnCut > 0) draw();
    // flicker of the firelight
    glow.style.opacity = (fire * (0.55 + 0.25 * Math.sin(now / 130) * Math.sin(now / 370) + 0.1 * Math.random())).toFixed(3);
    const want = Math.round(fire * 140);
    for (let k = 0; k < 4 && sparks.length < want; k++) spawn();
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    cx.globalCompositeOperation = 'source-over'; drawFx(now, dt); fly(now);
    cx.globalCompositeOperation = 'lighter';
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.life += dt; s.ph += 0.03 * dt;
      s.x += (s.vx + Math.sin(s.ph) * 0.35) * dt; s.y += s.vy * dt;
      const a = Math.sin(Math.PI * s.life / s.max) * Math.min(1, fire * 1.4);
      if (s.life > s.max || s.y < -10 || (sparks.length > want && Math.random() < 0.02)) { sparks.splice(i, 1); continue; }
      cx.fillStyle = `rgba(255,${150 + (s.r * 20 | 0)},70,${(a * 0.9).toFixed(3)})`;
      cx.beginPath(); cx.arc(s.x, s.y, s.r, 0, 6.283); cx.fill();
    }
  };

  let queued = false;
  const onScroll = () => { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; measure(); draw(); }); };
  addEventListener('scroll', onScroll, { passive: true });
  addEventListener('resize', () => { size(); rigs().forEach((p) => p.rig.size()); onScroll(); });
  size(); measure(); draw(); requestAnimationFrame(tick);
})();
