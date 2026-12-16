/* Each work's icon is a crop of a larger picture: the icon's own art, carried on past its edges until it covers
   the screen. The picture is drawn in the icon's units (the icon is the square 0..1024) and placed so that square
   sits exactly in the slot beside the name; the slot is a pane over it. On first sight the art grows out from the
   icon to the edges of the screen. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const art = (n) => fetch(`art-${n}.json`).then((r) => r.json()); // traced from each app's own icon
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

    // Ludi: a peak inside a peak, round a flame. Outward each peak climbs a step and darkens; all run off the bottom.
    ludi(g) {
      const tri = (ay, left, fill, k) => { const Y = 30000, t = (Y - ay) / (1000 - ay), hw = (512 - left) * t;
        g.append(el('path', { d: `M512 ${ay}L${512 + hw} ${Y}L${512 - hw} ${Y}Z`, fill, 'data-k': k })); };
      g.append(el('rect', { x: -40000, y: -40000, width: 80000, height: 80000, fill: '#04141b', 'data-k': 99 }));
      for (let k = 14; k >= 1; k--) { const u = k / 14; tri(163 - 126 * k, 24 - 90 * k, k % 2 ? mix('#0d3a4c', '#03121a', u) : mix('#0b3445', '#041821', u), k); }
      g.append(el('rect', { x: 0, y: 0, width: 1024, height: 1024, fill: '#0a2e3d', 'data-k': 0 }));
      [[163, 24, '#0f4054'], [286, 115, '#165a72'], [413, 205, '#2b7e96'], [539, 295, '#5ea8bc'], [664, 384, '#a0c9d5'], [791, 460, '#dae9eb'], [897, 484, '#d8961f']]
        .forEach(([a, l, f]) => tri(a, l, f, 0));
    },

    // Aristophanes: the thyrsus in its ivy. Outward the ivy keeps growing: the icon's own leaf, again and again,
    // darker the further it is from the staff.
    async aristophanes(g) {
      const D = await art('aristophanes');
      const defs = el('defs', {}), clip = el('clipPath', { id: 'ar-leaf' });
      clip.append(el('polygon', { points: '680,555 990,570 990,955 600,955 620,760' }));
      const leaf = el('g', { id: 'ar-l', 'clip-path': 'url(#ar-leaf)' }); leaf.append(el('path', { d: D.layers[0].d }));
      defs.append(clip, leaf); g.append(defs);
      g.append(el('rect', { x: -40000, y: -40000, width: 80000, height: 80000, fill: D.bg, 'data-k': 99 }));
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 150; i++) {
        const a = rnd() * 6.283, r = 700 + Math.pow(rnd(), 0.7) * 5200, x = 512 + Math.cos(a) * r * 1.5, y = 512 + Math.sin(a) * r;
        const u = Math.min(1, r / 5900), sc = 0.7 + rnd() * 1.1 + u * 0.8;
        g.append(el('use', { href: '#ar-l', fill: mix('#5c1a1f', '#26100f', u), transform: `translate(${x} ${y}) rotate(${rnd() * 360}) scale(${sc}) translate(-800 -760)`, 'data-k': 1 + Math.floor(u * 10) }));
      }
      // the staff runs on out of the icon: one turn of it (its fluting and a ribbon wrap) repeated down its own axis
      const turn = el('clipPath', { id: 'ar-turn' }); turn.append(el('polygon', { points: '264,673 622,873 510,1074 152,874' }));
      const outside = el('clipPath', { id: 'ar-out' }); outside.append(el('path', { d: 'M-40000 -40000H40000V40000H-40000ZM0 0V1024H1024V0Z', 'clip-rule': 'evenodd' }));
      const one = el('g', { id: 'ar-t', 'clip-path': 'url(#ar-turn)' });
      D.layers.forEach((l) => one.append(el('path', { d: l.d, fill: l.fill })));
      defs.append(turn, outside, one);
      const staff = el('g', { 'clip-path': 'url(#ar-out)', 'data-k': 1 });
      for (let k = 1; k <= 14; k++) staff.append(el('use', { href: '#ar-t', transform: `translate(${-112 * k} ${201 * k})` }));
      g.append(staff);
      g.append(el('rect', { x: 0, y: 0, width: 1024, height: 1024, fill: D.bg, 'data-k': 0 }));
      D.layers.forEach((l) => g.append(el('path', { d: l.d, fill: l.fill, 'data-k': 0 })));
    },

    // Plutarch: the Π as the first letter of a page. Around it, Plutarch's own opening to Alexander:
    // "we are not writing histories, but lives".
    plutarch(g) {
      // Plutarch's mark, Parallel lives: Π as two columns under one lintel, Prussian ink on cool paper, the one warm
      // note between them. Outward the lintel runs on across the screen and more pairs of columns stand under it,
      // fading into the ink, over the faint lines of the Life of Alexander.
      const INK = '#0F1E2C', PAPER = '#F5F7F9', WARM = '#E8967A', S = 1024 / 96;
      g.append(el('rect', { x: -40000, y: -40000, width: 80000, height: 80000, fill: INK, 'data-k': 99 }));
      const T = 'Τὸν Ἀλεξάνδρου τοῦ βασιλέως βίον καὶ τὸν Καίσαρος, ὑφ᾽ οὗ κατελύθη Πομπήιος, ἐν τούτῳ τῷ βιβλίῳ γράφοντες, διὰ τὸ πλῆθος τῶν ὑποκειμένων πράξεων οὐδὲν ἄλλο προεροῦμεν ἢ παραιτησόμεθα τοὺς ἀναγινώσκοντας, ἐὰν μὴ πάντα μηδὲ καθ᾽ ἕκαστον ἐξειργασμένως τι τῶν περιβοήτων ἀπαγγέλλωμεν, ἀλλὰ τὰ πλεῖστα ἐπιτέμνοντες, μὴ συκοφαντεῖν. οὔτε γὰρ ἱστορίας γράφομεν, ἀλλὰ βίους, οὔτε ταῖς ἐπιφανεστάταις πράξεσι πάντως ἔνεστι δήλωσις ἀρετῆς ἢ κακίας, ἀλλὰ πρᾶγμα βραχὺ πολλάκις καὶ ῥῆμα καὶ παιδιά τις ἔμφασιν ἤθους ἐποίησε μᾶλλον ἢ μάχαι μυριόνεκροι καὶ παρατάξεις αἱ μέγισται καὶ πολιορκίαι πόλεων. ';
      for (let i = -14; i < 22; i++) {
        const y = 512 + i * 150, off = ((i * 97) % T.length + T.length) % T.length;
        const t = el('text', { x: -6000, y, 'font-size': 104, 'font-family': "'EB Garamond', Georgia, serif", fill: PAPER, 'fill-opacity': 0.05, 'data-k': 1 + Math.min(10, Math.abs(i)) });
        t.textContent = (T.slice(off) + T + T + T).slice(0, 640); g.append(t);
      }
      const W = 8 * S, LY = 26 * S, TOP = 30 * S, FOOT = 74 * S, L = 34 * S, R = 62 * S, GAP = R - L;
      // the lintel, carried on to both edges, brightest over the icon
      const beam = el('linearGradient', { id: 'pl-beam', x1: -6000, y1: 0, x2: 7024, y2: 0, gradientUnits: 'userSpaceOnUse' });
      [[0, 0], [0.4, 0.18], [0.47, 0.5], [0.53, 0.5], [0.6, 0.18], [1, 0]].forEach(([o, a]) => beam.append(el('stop', { offset: o, 'stop-color': PAPER, 'stop-opacity': a })));
      const defs = el('defs', {}); defs.append(beam); g.append(defs);
      g.append(el('rect', { x: -6000, y: LY - W / 2, width: 13024, height: W, fill: 'url(#pl-beam)', 'data-k': 2 }));
      // pairs of columns outward, each a step fainter
      for (let k = 12; k >= 1; k--) {
        const a = (0.42 * Math.pow(0.7, k - 1)).toFixed(3);
        for (const side of [-1, 1]) {
          for (const x of [L, R]) {
            const cx = x + side * k * 3 * GAP;
            g.append(el('rect', { x: cx - W / 2, y: TOP, width: W, height: FOOT - TOP, fill: PAPER, 'fill-opacity': a, 'data-k': k }));
          }
        }
      }
      // the icon itself
      g.append(el('rect', { x: 20 * S, y: LY - W / 2, width: 56 * S, height: W, fill: PAPER, 'data-k': 0 }));
      for (const x of [L, R]) g.append(el('rect', { x: x - W / 2, y: TOP, width: W, height: FOOT - TOP, fill: PAPER, 'data-k': 0 }));
      g.append(el('circle', { cx: 48 * S, cy: 54 * S, r: 4.5 * S, fill: WARM, 'data-k': 0 }));
    },

    // fons: the fountain's jet climbs, turns over and falls into its pool. Outward the pool's rings keep spreading
    // across the whole water, each a shade deeper, and the sky over it darkens towards evening.
    async fons(g) {
      const src = await fetch('art-fons.svg').then((r) => r.text());
      const icon = new DOMParser().parseFromString(src, 'image/svg+xml').documentElement;
      const U = 16; // the icon's 64-unit grid in the 1024 square
      const defs = el('defs', {}), sky = el('linearGradient', { id: 'fo-sky', x1: 0, y1: -2400, x2: 0, y2: 0, gradientUnits: 'userSpaceOnUse' });
      sky.append(el('stop', { offset: 0, 'stop-color': '#0d1c26' }), el('stop', { offset: 1, 'stop-color': '#33698C' }));
      defs.append(sky); g.append(defs);
      g.append(el('rect', { x: -40000, y: -40000, width: 80000, height: 80000, fill: '#33698C', 'data-k': 99 }));
      g.append(el('rect', { x: -40000, y: -40000, width: 80000, height: 40000, fill: 'url(#fo-sky)', 'data-k': 99 }));
      // the rings past the icon's five: each 8.8 units wider; their far edge closes on a horizon behind the basin,
      // their near edge comes on down towards you
      const HOR = 22, OUT = 34;
      for (let n = OUT; n >= 6; n--) {
        const rx = 8.8 * n, e = rx - 44, top = HOR + (35.28 - HOR) * Math.exp(-e / 90), bot = 68.72 + e * 0.55, u = (n - 6) / (OUT - 6);
        const fill = n % 2 ? mix('#2c5f80', '#0f2230', u) : mix('#26506C', '#0b1b26', u);
        g.append(el('ellipse', { cx: 32 * U, cy: ((top + bot) / 2) * U, rx: rx * U, ry: ((bot - top) / 2) * U, fill, 'data-k': Math.min(12, 1 + Math.floor((n - 6) / 2.4)) }));
      }
      // light on the crests of the rings
      let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      for (let i = 0; i < 90; i++) {
        const n = 6 + Math.floor(rnd() * 22), rx = 8.8 * n, e = rx - 44, top = HOR + (35.28 - HOR) * Math.exp(-e / 90), bot = 68.72 + e * 0.55;
        const th = rnd() * Math.PI * 2, cx = 32 + rx * Math.cos(th), cy = (top + bot) / 2 + ((bot - top) / 2) * Math.sin(th), w = 0.6 + rnd() * 1.6 * (1 + (cy - 52) / 60);
        g.append(el('ellipse', { cx: cx * U, cy: cy * U, rx: w * U, ry: w * 0.3 * U, fill: '#E4EDF4', 'fill-opacity': (0.08 + rnd() * 0.16).toFixed(2), 'data-k': 2 + Math.floor(rnd() * 8) }));
      }
      // the icon itself, as drawn in fons/design/logo/fons-icon.svg, without its tile
      const own = el('g', { transform: `scale(${U})`, 'data-k': 0 });
      [...icon.children].forEach((c, i) => { if (c.localName === 'metadata' || (i < 2 && c.localName === 'rect')) return; own.append(document.importNode(c, true)); });
      g.append(own);
    },

    // Tiro: the stylus from the brand study (art-tiro.svg, 288 grid): bands of the blue-hour sea, dark to light,
    // round the deep line down the shaft. Outward the bands keep widening and darkening, and the shaft runs on up
    // off the screen.
    async tiro(g) {
      const src = await fetch('art-tiro.svg').then((r) => r.text());
      const svg = new DOMParser().parseFromString(src, 'image/svg+xml');
      const U = 1024 / 288, pts = [...svg.querySelectorAll('polygon')].map((p) => ({ fill: p.getAttribute('fill'), P: p.getAttribute('points').trim().split(/\s+/).map((q) => q.split(',').map(Number)) }));
      const ax = [250, -433], len = Math.hypot(...ax), dir = [ax[0] / len, ax[1] / len];
      // carry each band's two far points on up the shaft, far past the screen
      const far = (P) => P.map(([x, y], i) => (i === 0 || i === 4 ? [x + dir[0] * 6000, y + dir[1] * 6000] : [x, y]));
      const poly = (P, fill, k) => g.append(el('polygon', { points: far(P).map(([x, y]) => `${(x * U).toFixed(1)},${(y * U).toFixed(1)}`).join(' '), fill, 'data-k': k }));
      g.append(el('rect', { x: -40000, y: -40000, width: 80000, height: 80000, fill: '#0F1B28', 'data-k': 99 }));
      // outward bands: each step as far again beyond the outermost as it lies beyond the next, growing a little
      const A = pts[0].P, B = pts[1].P, OUT = 9;
      for (let k = OUT; k >= 1; k--) {
        const f = k * (1 + k * 0.18), u = k / OUT;
        poly(A.map(([x, y], i) => [x + (x - B[i][0]) * f * 1.6, y + (y - B[i][1]) * f * 1.6]), k % 2 ? mix('#163454', '#0f1b28', u) : mix('#132c47', '#0f1b28', u), k);
      }
      pts.forEach(({ P, fill }) => poly(P, fill, 0));
      const line = svg.querySelector('path'), d = line.getAttribute('d').match(/[-\d.]+/g).map(Number);
      g.append(el('path', { d: `M${d[0] * U} ${d[1] * U}L${(d[2] + dir[0] * 6000) * U} ${(d[3] + dir[1] * 6000) * U}`, stroke: line.getAttribute('stroke'), 'stroke-width': 8 * U, 'data-k': 0 }));
    },

    // Gorgias: the nested Greek cross from the brand study (art-gorgias.svg, 288 grid): five bands, lapis to a warm
    // core, round a gold door. Its arms already run off all four edges; outward the bands keep widening, each a step
    // darker, until the night of the church closes the corners.
    gorgias(g) {
      const U = 1024 / 288, C = 144 * U, FAR = 40000;
      // past the icon every arm fades into the night, as a lamp's light does in a dark church, so the words beside
      // it (to the right, or above on a phone) stand on the dark
      const defs = el('defs', {});
      const fader = (id, along) => {
        const a = along === 'x', lg = el('linearGradient', { id: id + 'g', gradientUnits: 'userSpaceOnUse', x1: a ? -480 : 0, y1: a ? 0 : -480, x2: a ? 1504 : 0, y2: a ? 0 : 1504 });
        [[0, 0.06], [480 / 1984, 1], [1504 / 1984, 1], [1, 0.06]].forEach(([o, op]) => lg.append(el('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': op })));
        const m = el('mask', { id, maskUnits: 'userSpaceOnUse', x: -FAR, y: -FAR, width: 2 * FAR, height: 2 * FAR });
        m.append(el('rect', { x: -FAR, y: -FAR, width: 2 * FAR, height: 2 * FAR, fill: `url(#${id}g)` }));
        defs.append(lg, m);
      };
      fader('go-mx', 'x'); fader('go-my', 'y'); g.append(defs);
      g.append(el('rect', { x: -FAR, y: -FAR, width: 2 * FAR, height: 2 * FAR, fill: '#0E1420', 'data-k': 99 }));
      const cross = (hw, fill, k) => {
        const w = hw * U;
        g.append(el('rect', { x: C - w, y: -FAR, width: 2 * w, height: 2 * FAR, fill, mask: 'url(#go-my)', 'data-k': k }),
          el('rect', { x: -FAR, y: C - w, width: 2 * FAR, height: 2 * w, fill, mask: 'url(#go-mx)', 'data-k': k }));
      };
      // past the outermost band (62) each step is wider than the last, as the icon's own steps grow outward
      const OUT = 11;
      for (let k = OUT; k >= 1; k--) {
        const hw = 62 + 12 * k * (1 + 0.16 * k), u = k / OUT;
        cross(hw, k % 2 ? mix('#1b2a4c', '#0e1420', u) : mix('#172440', '#0e1420', u), k);
      }
      [[62, '#1F2F55'], [50, '#2F477C'], [38, '#5470A6'], [27, '#9AAED0'], [17, '#EFE4C6']].forEach(([hw, f]) => cross(hw, f, 0));
      g.append(el('rect', { x: 133 * U, y: 133 * U, width: 22 * U, height: 22 * U, fill: '#D0AC58', 'data-k': 0 }));
    },
  };

  document.querySelectorAll('section.iconart').forEach((sec) => {
    const make = ART[sec.dataset.art]; if (!make) return;
    const svg = sec.querySelector('.field'), g = svg.querySelector('.world'), slot = sec.querySelector('.slot');
    const ready = Promise.resolve(make(g));
    const fit = () => {
      const r = sec.getBoundingClientRect(), q = slot.getBoundingClientRect(), k = q.width / 1024;
      g.setAttribute('transform', `translate(${q.left - r.left} ${q.top - r.top}) scale(${k})`);
      // the growth starts from the icon's centre
      sec.style.setProperty('--ox', `${q.left - r.left + q.width / 2}px`); sec.style.setProperty('--oy', `${q.top - r.top + q.height / 2}px`);
    };
    fit(); addEventListener('resize', fit);
    if (document.fonts) document.fonts.ready.then(fit);
    if (still) { sec.classList.add('on'); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); ready.then(() => { fit(); requestAnimationFrame(() => sec.classList.add('on')); }); } }, { threshold: 0.5 });
    io.observe(sec);
  });
})();
