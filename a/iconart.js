/* Each work's icon is a crop of a larger picture: the icon's own art, carried on past its edges until it covers
   the screen. The picture is drawn in the icon's units (the icon is the square 0..1024) and placed so that square
   sits exactly in the slot beside the name; the slot is a pane over it. On first sight the art grows out from the
   icon to the edges of the screen. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const mix = (a, b, u) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - u) + parseInt(b.substr(i + 1, 2), 16) * u).toString(16).padStart(2, '0')).join('');

  const ART = {
    // Cinna: an arch inside an arch, down to a door. Outward, each arch is a fifth wider and a shade darker, and the
    // legs run on down past the icon's floor.
    cinna(g) {
      // the arches stand on the icon's floor; below it a still floor holds their reflection
      const FLOOR = 1024;
      const arch = (p, hw, cy, fill, k) => p.append(el('path', { d: `M${512 - hw} ${FLOOR}V${cy}A${hw} ${hw} 0 0 1 ${512 + hw} ${cy}V${FLOOR}Z`, fill, 'data-k': k }));
      const draw = (p) => {
        p.append(el('rect', { x: -40000, y: -40000, width: 80000, height: 40000 + FLOOR, fill: '#061518', 'data-k': 99 }));
        const OUT = 14;
        for (let k = OUT; k >= 1; k--) {
          const hw = 460 * Math.pow(1.22, k), u = k / OUT;
          arch(p, hw, FLOOR - hw * 0.95, k % 2 ? mix('#13464b', '#071a1d', u) : mix('#185158', '#0a2327', u), k);
        }
        [[460, 556, '#175f65'], [379, 603, '#22838a'], [307, 659, '#35a5ab'], [240, 720, '#6bc1c6'], [184, 760, '#a6dbde'], [133, 805, '#ddf1f0'], [82, 850, '#0f3b40']]
          .forEach(([hw, cy, f]) => arch(p, hw, cy, f, 0));
      };
      draw(g);
      // the floor and the reflection, fading with distance
      const defs = el('defs', {}), fade = el('linearGradient', { id: 'ia-fade', x1: 0, y1: FLOOR, x2: 0, y2: FLOOR + 900, gradientUnits: 'userSpaceOnUse' });
      fade.append(el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0.5 }), el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }));
      const m = el('mask', { id: 'ia-m', maskUnits: 'userSpaceOnUse', x: -40000, y: FLOOR, width: 80000, height: 40000 });
      m.append(el('rect', { x: -40000, y: FLOOR, width: 80000, height: 40000, fill: 'url(#ia-fade)' }));
      defs.append(fade, m); g.prepend(defs);
      g.append(el('rect', { x: -40000, y: FLOOR, width: 80000, height: 40000, fill: '#051214', 'data-k': 99 }));
      const mir = el('g', { transform: `translate(0 ${2 * FLOOR}) scale(1 -1)` }), wrap = el('g', { mask: 'url(#ia-m)' });
      draw(mir); wrap.append(mir); g.append(wrap);
      g.append(el('rect', { x: -40000, y: FLOOR, width: 80000, height: 3, fill: 'rgba(221,241,240,.18)', 'data-k': 99 }));
    },
  };

  document.querySelectorAll('section.iconart').forEach((sec) => {
    const make = ART[sec.dataset.art]; if (!make) return;
    const svg = sec.querySelector('.field'), g = svg.querySelector('.world'), slot = sec.querySelector('.slot');
    make(g);
    const fit = () => {
      const r = sec.getBoundingClientRect(), q = slot.getBoundingClientRect(), k = q.width / 1024;
      g.setAttribute('transform', `translate(${q.left - r.left} ${q.top - r.top}) scale(${k})`);
      // the growth starts from the icon's centre
      sec.style.setProperty('--ox', `${q.left - r.left + q.width / 2}px`); sec.style.setProperty('--oy', `${q.top - r.top + q.height / 2}px`);
    };
    fit(); addEventListener('resize', fit);
    if (document.fonts) document.fonts.ready.then(fit);
    if (still) { sec.classList.add('on'); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { fit(); sec.classList.add('on'); io.disconnect(); } }, { threshold: 0.5 });
    io.observe(sec);
  });
})();
