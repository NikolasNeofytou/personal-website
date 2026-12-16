/* Each work's core, drawn behind its screen. A section asks with data-core="<work>"; its drawing runs only while
   the section is on screen, and holds still under reduced motion.
   cinna: Larnaca at night from Cinna's own recording of the national feed (Mon 26 Oct 2026): the streets
   (© OpenStreetMap contributors), every route in teal, and the buses moving along their recorded tracks. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const lerp = (a, b, u) => a + (b - a) * u;

  const CORES = {
    cinna(sec, cv) {
      let D = null, W, H, dpr, base, view;
      fetch('../glass/cinna-evening.json').then((r) => r.json()).then((d) => { D = d; layout(); }).catch(() => {});
      const P = (ls) => { const p = new Path2D(); ls.forEach((l) => { p.moveTo(l[0], l[1]); for (let i = 2; i < l.length; i += 2) p.lineTo(l[i], l[i + 1]); }); return p; };
      // the city: wide enough to fill the screen, its centre pushed right on desktop so the words keep a calm side
      const layout = () => {
        W = cv.offsetWidth; H = cv.offsetHeight; dpr = Math.min(2, devicePixelRatio || 1);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        if (!D) return;
        const v = [-7000, -4600, 3400, 4600], wide = W >= 900;
        const s = Math.max(W / (v[2] - v[0]), H / (v[3] - v[1])) * (wide ? 1.05 : 1.6);
        const cx = (v[0] + v[2]) / 2 + (wide ? -900 : -1800), cy = (v[1] + v[3]) / 2 - 300;
        view = { s, ox: W * (wide ? 0.62 : 0.5) - cx * s, oy: H * 0.5 - cy * s };
        // the streets and routes don't move: draw them once
        base = document.createElement('canvas'); base.width = cv.width; base.height = cv.height;
        const g = base.getContext('2d');
        g.setTransform(dpr * s, 0, 0, dpr * s, dpr * view.ox, dpr * view.oy); g.lineCap = g.lineJoin = 'round';
        const L = D.layers;
        g.fillStyle = 'rgba(111,198,201,.04)'; g.fill(P(L.parks));
        g.strokeStyle = 'rgba(247,243,234,.06)'; g.lineWidth = 0.9 / s; g.stroke(P(L.secondary));
        g.strokeStyle = 'rgba(247,243,234,.11)'; g.lineWidth = 1.2 / s; g.stroke(P(L.primary));
        g.strokeStyle = 'rgba(247,243,234,.17)'; g.lineWidth = 1.8 / s; g.stroke(P(L.trunk));
        g.strokeStyle = 'rgba(31,138,143,.42)'; g.lineWidth = 1.6 / s; g.stroke(P(D.routes));
        g.strokeStyle = 'rgba(111,198,201,.55)'; g.lineWidth = 2.4 / s; g.stroke(P([D.route]));
        draw(performance.now());
      };
      const at = (tr, k) => {
        const n = tr.length / 2; let i = Math.min(n - 2, Math.floor(k)); const u = k - i;
        const x0 = tr[2 * i], y0 = tr[2 * i + 1], x1 = tr[2 * i + 2], y1 = tr[2 * i + 3];
        if (x0 == null || x1 == null) return null;
        return [lerp(x0, x1, u), lerp(y0, y1, u)];
      };
      const LOOP = 48000; // the recording's 36 samples, once round in 48 s
      const draw = (now) => {
        if (!D || !base) return;
        const g = cv.getContext('2d');
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height); g.drawImage(base, 0, 0);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        const n = D.buses[0].length / 2 - 1.001, k = still ? n * 0.4 : ((now % LOOP) / LOOP) * n;
        const X = (x) => view.ox + x * view.s, Y = (y) => view.oy + y * view.s;
        for (const tr of D.buses) {
          // a short trail behind each bus, then the bus
          for (let j = 4; j >= 0; j--) {
            const p = at(tr, Math.max(0, k - j * 0.12)); if (!p) continue;
            const a = j ? 0.12 * (1 - j / 5) : 0.95, r = j ? 2.2 : 3;
            g.fillStyle = `rgba(143,224,226,${a})`; g.beginPath(); g.arc(X(p[0]), Y(p[1]), r, 0, 6.2832); g.fill();
          }
          const p = at(tr, k); if (!p) continue;
          const q = g.createRadialGradient(X(p[0]), Y(p[1]), 0, X(p[0]), Y(p[1]), 14);
          q.addColorStop(0, 'rgba(111,198,201,.35)'); q.addColorStop(1, 'rgba(111,198,201,0)');
          g.fillStyle = q; g.beginPath(); g.arc(X(p[0]), Y(p[1]), 14, 0, 6.2832); g.fill();
        }
      };
      addEventListener('resize', layout);
      layout();
      return draw;
    },
  };

  document.querySelectorAll('section[data-core]').forEach((sec) => {
    const make = CORES[sec.dataset.core]; if (!make) return;
    const cv = document.createElement('canvas'); cv.className = 'core-bg'; cv.setAttribute('aria-hidden', 'true');
    sec.prepend(cv);
    const draw = make(sec, cv);
    let on = false, raf = 0;
    const loop = (now) => { draw(now); if (on && !still) raf = requestAnimationFrame(loop); };
    new IntersectionObserver(([e]) => { on = e.isIntersecting; cancelAnimationFrame(raf); if (on) raf = requestAnimationFrame(loop); }).observe(sec);
  });
})();
