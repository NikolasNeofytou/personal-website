/* The prologue: the Iliad told in old paintings, one frame per scroll step, before "I build software for".
   The stage is pinned while the section scrolls past; each frame pushes in slowly and pans, its words rise out
   of blur one by one and lift away, embers drift up over the fire frames, and the last frame clears to the
   cream of the hero. Without JavaScript, or with reduced motion, the frames simply stand one under another. */
(() => {
  const pro = document.querySelector('.pro'); if (!pro) return;
  // the later paintings load once the page has settled, so the first frame is all the opening waits for
  const later = () => pro.querySelectorAll('[data-srcset]').forEach((s) => { s.srcset = s.dataset.srcset; s.removeAttribute('data-srcset'); });
  if (document.readyState === 'complete') setTimeout(later, 300); else addEventListener('load', () => setTimeout(later, 300));
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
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
  // each frame has a painting (bg) and, where the figures were cut out of it, a figure layer (fg) that moves
  // more than the painting behind it, so the scene has depth as you scroll: "s0 s1 x0 x1 y0 y1" = scale and
  // translate (in %) at the start and the end of the frame
  const path = (v) => (v || '1 1 0 0 0 0').split(/\s+/).map(Number);
  const parts = frames.map((f) => ({
    f, lays: [...f.querySelectorAll('.lay')], imgs: [...f.querySelectorAll('img')], mv: [path(f.dataset.bg), path(f.dataset.fg)],
    glint: f.querySelector('.glint'), sweep: 'sweep' in f.dataset, fire: +(f.dataset.fire || 0),
    words: [...f.querySelectorAll('.w, .pro-cap > :not([data-words])')],
  }));

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const ease = (t) => t * t * (3 - 2 * t);
  const band = (p, a, b) => ease(clamp((p - a) / (b - a)));

  let P = 0, fire = 0, on = false;
  const measure = () => {
    const r = pro.getBoundingClientRect(), run = pro.offsetHeight - innerHeight;
    P = clamp(-r.top / run) * N;
    on = r.bottom > 0 && r.top < innerHeight;
    document.body.classList.toggle('in-pro', r.bottom > 60 && P < N - 0.1);
  };

  const draw = () => {
    parts.forEach((p, i) => {
      const t = P - i;                       // 0..1 while this frame is the one on stage
      const vin = i === 0 ? 1 : band(t, -0.12, 0.1);
      const vout = i === N - 1 ? 1 - band(t, 0.86, 1) : 1 - band(t, 0.9, 1.1);
      const vis = vin * vout;
      p.f.style.opacity = vis.toFixed(3);
      p.f.style.visibility = vis > 0.001 ? 'visible' : 'hidden';
      if (vis <= 0.001) return;
      const k = ease(clamp(t + 0.1, 0, 1.2) / 1.2);
      p.lays.forEach((l, j) => {
        const [s0, s1, x0, x1, y0, y1] = p.mv[j];
        l.style.transform = `translate3d(${(x0 + (x1 - x0) * k).toFixed(2)}%, ${(y0 + (y1 - y0) * k).toFixed(2)}%, 0) scale(${(s0 + (s1 - s0) * k).toFixed(4)})`;
      });
      if (p.glint) { p.glint.style.setProperty('--g', clamp((t - 0.05) / 0.8).toFixed(3)); }
      if (p.sweep) { const op = innerWidth / innerHeight < 1 ? `${(clamp(t, 0, 0.85) / 0.85 * 100).toFixed(1)}% 50%` : ''; p.imgs.forEach((im) => { im.style.objectPosition = op; }); }
      const n = p.words.length;
      p.words.forEach((w, j) => {
        const a = 0.1 + (j / Math.max(1, n)) * 0.3, rise = band(t, a, a + 0.14), lift = band(t, 0.76 + j * 0.004, 0.9);
        const y = (1 - rise) * 0.5 - lift * 0.4, blur = (1 - rise) * 10 + lift * 6;
        w.style.opacity = (rise * (1 - lift)).toFixed(3);
        w.style.transform = `translateY(${y.toFixed(3)}em)`;
        w.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : 'none';
      });
    });
    // how much fire is on stage now, for the embers and the flicker
    fire = parts.reduce((s, p) => s + p.fire * (+p.f.style.opacity || 0), 0);
    stage.style.setProperty('--clear', band(P, N - 0.18, N).toFixed(3));
  };

  // embers: a few hundred sparks that rise, sway and die; denser when a frame is burning
  const sparks = [];
  let W = 0, H = 0, dpr = 1;
  const size = () => { dpr = Math.min(1.5, devicePixelRatio || 1); W = stage.clientWidth; H = stage.clientHeight; cv.width = W * dpr; cv.height = H * dpr; };
  const spawn = () => sparks.push({ x: Math.random() * W, y: H + 10, vx: (Math.random() - 0.5) * 0.4, vy: -(0.6 + Math.random() * 1.6), r: Math.random() < 0.9 ? 0.6 + Math.random() * 1.4 : 1.8 + Math.random() * 1.6, life: 0, max: 180 + Math.random() * 260, ph: Math.random() * 6.28 });
  let last = 0;
  const tick = (now) => {
    requestAnimationFrame(tick);
    if (!on) return;
    const dt = Math.min(2, (now - last) / 16.7 || 1); last = now;
    // flicker of the firelight
    glow.style.opacity = (fire * (0.55 + 0.25 * Math.sin(now / 130) * Math.sin(now / 370) + 0.1 * Math.random())).toFixed(3);
    const want = Math.round(fire * 140);
    for (let k = 0; k < 4 && sparks.length < want; k++) spawn();
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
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
  addEventListener('resize', () => { size(); onScroll(); });
  size(); measure(); draw(); requestAnimationFrame(tick);
})();
