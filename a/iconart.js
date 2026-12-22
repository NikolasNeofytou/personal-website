/* Each work's icon is a crop of a larger picture: the icon's own art, carried on past its edges until it covers
   the screen. The picture is drawn in the icon's units (the icon is the square 0..1024) and placed so that square
   sits exactly in the slot beside the name; the slot is a pane over it. On first sight the art grows out from the
   icon to the edges of the screen. */
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const el = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const art = (n) => fetch(`/a/art-${n}.json`).then((r) => r.json()); // traced from each app's own icon
  const mix = (a, b, u) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - u) + parseInt(b.substr(i + 1, 2), 16) * u).toString(16).padStart(2, '0')).join('');

  const ART = {
    // Apelles: the line Protogenes could not split, as one Song brushstroke (art-apelles.svg, 288 grid): ink washes
    // dark to light round the finest line in seal red. Its tail runs on down past the icon; outward the stroke keeps
    // widening round the same lifted point, each wash a shade nearer the night, and far from the icon it all fades.
    async apelles(g) {
      const src = await fetch('/a/art-apelles.svg').then((r) => r.text());
      const svg = new DOMParser().parseFromString(src, 'image/svg+xml');
      const U = 1024 / 288, TIP = [216, 95], ax = [-246, 223], L = Math.hypot(...ax), dir = [ax[0] / L, ax[1] / L], FAR = 40000;
      const bands = [...svg.querySelectorAll('path')].map((p) => {
        const P = p.getAttribute('d').match(/-?[\d.]+/g).map(Number), Q = [];
        for (let i = 0; i < P.length; i += 2) Q.push([P[i], P[i + 1]]);
        // carry both ends of the tail on down the stroke's own direction
        Q.unshift([Q[0][0] + dir[0] * 3000, Q[0][1] + dir[1] * 3000]); Q.push([Q[Q.length - 1][0] + dir[0] * 3000, Q[Q.length - 1][1] + dir[1] * 3000]);
        return { Q, fill: p.getAttribute('fill') };
      });
      const d = (Q, f = 1) => 'M' + Q.map(([x, y]) => `${((TIP[0] + (x - TIP[0]) * f) * U).toFixed(1)} ${((TIP[1] + (y - TIP[1]) * f) * U).toFixed(1)}`).join('L') + 'Z';
      const defs = el('defs', {}), rg = el('radialGradient', { id: 'ap-fg', gradientUnits: 'userSpaceOnUse', cx: 512, cy: 512, r: 1700 });
      [[0, 1], [0.42, 1], [1, 0.05]].forEach(([o, op]) => rg.append(el('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': op })));
      const m = el('mask', { id: 'ap-fade', maskUnits: 'userSpaceOnUse', x: -FAR, y: -FAR, width: 2 * FAR, height: 2 * FAR });
      m.append(el('rect', { x: -FAR, y: -FAR, width: 2 * FAR, height: 2 * FAR, fill: 'url(#ap-fg)' })); defs.append(rg, m); g.append(defs);
      g.append(el('rect', { x: -FAR, y: -FAR, width: 2 * FAR, height: 2 * FAR, fill: '#11151C', 'data-k': 99 }));
      const OUT = 9, A = bands[0].Q;
      for (let k = OUT; k >= 1; k--) {
        const f = 1 + 0.24 * k * (1 + 0.12 * k), u = k / OUT;
        g.append(el('path', { d: d(A, f), fill: k % 2 ? mix('#222b37', '#11151C', u) : mix('#1d2530', '#11151C', u), mask: 'url(#ap-fade)', 'data-k': k }));
      }
      bands.forEach(({ Q, fill }) => g.append(el('path', { d: d(Q), fill, mask: 'url(#ap-fade)', 'data-k': 0 })));
    },
    // Aiantas: the app's purple tile and its A, and round it the rings the club's website draws behind every card
    // (squad-sheet site/assets/art-crest-rings.svg): gold hairline, purple band, dashed gold, lilac, wider purple.
    // Outward they keep going, each ring a shade nearer the night, as the record reaches further: the match, the
    // village, the league.
    aiantas(g) {
      const R = 512, C = 512, FAR = 40000;
      g.append(el('rect', { x: -FAR, y: -FAR, width: 2 * FAR, height: 2 * FAR, fill: '#0b0b0b', 'data-k': 99 }));
      // far from the tile the rings fall away into the night, so the words beside it stand on the dark
      const defs = el('defs', {}), rg = el('radialGradient', { id: 'ai-fg', gradientUnits: 'userSpaceOnUse', cx: C, cy: C, r: 6 * R });
      [[0, 1], [0.3, 1], [0.6, 0.35], [1, 0.12]].forEach(([o, op]) => rg.append(el('stop', { offset: o, 'stop-color': '#fff', 'stop-opacity': op })));
      const m = el('mask', { id: 'ai-fade', maskUnits: 'userSpaceOnUse', x: -FAR, y: -FAR, width: 2 * FAR, height: 2 * FAR });
      m.append(el('rect', { x: -FAR, y: -FAR, width: 2 * FAR, height: 2 * FAR, fill: 'url(#ai-fg)' })); defs.append(rg, m); g.append(defs);
      const rings = [[1.21, '#bc9b4a', 0.016], [1.38, '#5c2d91', 0.14], [1.58, '#bc9b4a', 0.008, 1], [1.89, '#8a5cc7', 0.011], [2.32, '#5c2d91', 0.24], [2.74, '#bc9b4a', 0.008], [3.21, '#8a5cc7', 0.011, 1], [3.79, '#5c2d91', 0.37]];
      for (let k = 1; k <= 6; k++) { const u = k / 7, r = 3.79 * Math.pow(1.3, k); rings.push([r * 1.1, mix('#bc9b4a', '#0b0b0b', 0.35 + u * 0.55), 0.008], [r * 1.3, mix('#5c2d91', '#0b0b0b', 0.25 + u * 0.6), 0.37 * Math.pow(1.3, k)]); }
      rings.forEach(([r, stroke, w, dash], i) => g.append(el('circle', { cx: C, cy: C, r: r * R, fill: 'none', stroke, 'stroke-width': Math.max(6, w * R), 'stroke-dasharray': dash ? `${R * 0.06} ${R * 0.2}` : 'none', mask: 'url(#ai-fade)', 'data-k': Math.min(14, 1 + Math.floor(i / 1.5)) })));
      [-1, 1].forEach((s) => {
        const x = C + s * 1.58 * R, r = R * 0.09, p = [];
        for (let i = 0; i < 10; i++) { const rr = i % 2 ? r * 0.45 : r, a = (i * 36 - 90) * Math.PI / 180; p.push(`${x + rr * Math.cos(a)} ${C + rr * Math.sin(a)}`); }
        g.append(el('polygon', { points: p.join(' '), fill: '#bc9b4a', 'data-k': 2 }));
      });
      g.append(el('rect', { x: 0, y: 0, width: 1024, height: 1024, rx: 230, fill: '#6A1B9A', 'data-k': 0 }));
      const A = (pts) => 'M' + pts.map(([x, y]) => `${512 + (x - 512) * 0.95} ${512 + (y - 512) * 0.95}`).join('L') + 'Z';
      g.append(el('path', { d: A([[440, 250], [584, 250], [744, 780], [628, 780], [600, 668], [424, 668], [396, 780], [280, 780]]) + A([[446, 576], [578, 576], [512, 318]]), fill: '#fff', 'fill-rule': 'evenodd', 'data-k': 0 }));
    },
    // VANA: the violin's scroll (apelles studies/2026-12-16-vana-mark, volute.mjs, 288 grid): a log spiral widening as
    // it unwinds, three bands round a dark eye, the pegbox running down. Outward the scroll repeats round the same eye,
    // each larger and a shade nearer the night, the pegboxes all running on down off the screen.
    vana(g) {
      const U = 1024 / 288, X = 128, Y = 128, A = 9.5, TURNS = 2.25, B = 0.17;
      const band = (k, s, tail) => {
        const N = 160, T = TURNS * 2 * Math.PI, rot = -T, grow = Math.exp(2 * Math.PI * B) - 1, o = [], i = [];
        for (let j = 0; j <= N; j++) {
          const t = (j / N) * T, r = A * Math.exp(B * t), w = Math.min(k * grow * r, r * 1.9) / 2, a = t + rot;
          o.push([X + (r + w) * s * Math.cos(a), Y + (r + w) * s * Math.sin(a)]); i.push([X + Math.max(r - w, 0) * s * Math.cos(a), Y + Math.max(r - w, 0) * s * Math.sin(a)]);
        }
        const a = T + rot, tx = -Math.sin(a), ty = Math.cos(a), [ox, oy] = o[N], [ix, iy] = i[N];
        const P = [...o, [ox + tx * tail, oy + ty * tail], [ix + tx * tail, iy + ty * tail], ...i.reverse()];
        return 'M' + P.map(([x, y]) => `${(x * U).toFixed(1)} ${(y * U).toFixed(1)}`).join('L') + 'Z';
      };
      g.append(el('rect', { x: -40000, y: -40000, width: 80000, height: 80000, fill: '#1C0B0E', 'data-k': 99 }));
      const OUT = 8;
      for (let k = OUT; k >= 1; k--) {
        const s = 1 + 0.62 * k * (1 + 0.1 * k), u = k / OUT;
        g.append(el('path', { d: band(0.92, s, 9000), fill: k % 2 ? mix('#3a1a20', '#1C0B0E', u) : mix('#31151a', '#1C0B0E', u), 'data-k': k }));
      }
      [[0.92, '#97404A'], [0.55, '#C98A88'], [0.2, '#F1E8DE']].forEach(([k, fill]) => g.append(el('path', { d: band(k, 1, 9000), fill, 'data-k': 0 })));
      g.append(el('circle', { cx: X * U, cy: Y * U, r: A * 1.6 * U, fill: '#1C0B0E', 'data-k': 0 }));
    },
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
      // Plutarch's mark from the Apelles study (2026-12-13, his pick B): a Π nested in four bands, each capital
      // overhanging its column, dark to light inward, a dark door at the foot. Outward the same Π keeps nesting, each
      // band wider by the same step and a shade nearer the ink, its columns running on down past the icon.
      const INK = '#0F1E2C', U = 1024 / 288, FAR = 40000;
      g.append(el('rect', { x: -FAR, y: -FAR, width: 2 * FAR, height: 2 * FAR, fill: INK, 'data-k': 99 }));
      const band = (hw, top, fill, k) => {
        const p = el('path', { d: `M${(144 - hw - 13) * U} ${top * U}H${(144 + hw + 13) * U}V${(top + 22.1) * U}H${(144 + hw) * U}V${FAR}H${(144 - hw) * U}V${(top + 22.1) * U}H${(144 - hw - 13) * U}Z`, fill, 'data-k': k });
        g.append(p);
      };
      const OUT = 11;
      for (let k = OUT; k >= 1; k--) band(103 + 26 * k, 50 - 22.1 * k, k % 2 ? mix('#22466a', INK, k / OUT) : mix('#1b3a58', INK, k / OUT), k);
      [[103, 50, '#2B5478'], [77, 72.1, '#557592'], [51, 94.2, '#8FA9C0'], [25, 116.3, '#C9D6E2']].forEach(([hw, t, f]) => band(hw, t, f, 0));
      g.append(el('rect', { x: 119 * U, y: 138.4 * U, width: 50 * U, height: FAR, fill: '#EEF2F6', 'data-k': 0 }));
      g.append(el('rect', { x: 132 * U, y: 154 * U, width: 24 * U, height: FAR, fill: INK, 'data-k': 0 }));
    },

    // fons: the willow (fons/design/logo): water that rises in one line and falls back in even pairs. The icon has
    // three pairs; outward the pairs carry on by the same measurements, each a step nearer the night, passing behind
    // the icon's own tile, and the icon's lines run on down past its bottom edge until they fade.
    fons(g) {
      const U = 16, FAR = 2600, NAVY = '#142A3C', NIGHT = '#0c1a26'; // the icon's 64-unit grid in the 1024 square
      const defs = el('defs', {}), fall = el('linearGradient', { id: 'fo-fall', gradientUnits: 'userSpaceOnUse', x1: 0, y1: 64, x2: 0, y2: 150 });
      fall.append(el('stop', { offset: 0, 'stop-color': '#fff', 'stop-opacity': 0.55 }), el('stop', { offset: 1, 'stop-color': '#fff', 'stop-opacity': 0 }));
      const m = el('mask', { id: 'fo-m', maskUnits: 'userSpaceOnUse', x: 0, y: 40, width: 64, height: 120 });
      m.append(el('rect', { x: 0, y: 40, width: 64, height: 120, fill: 'url(#fo-fall)' }));
      const tile = el('clipPath', { id: 'fo-t' }); tile.append(el('rect', { width: 64, height: 64, rx: 14.4 }));
      defs.append(fall, m, tile); g.append(defs);
      g.append(el('rect', { x: -40000, y: -40000, width: 80000, height: 80000, fill: NIGHT, 'data-k': 99 }));
      // pair n, its two sides as two shapes (as one, their overlap at the centre would cancel out): lines 4.2 wide and 4.2 apart, joined at the top by half an ellipse springing from 33 - 2n
      const pair = (n, to) => {
        const y = 33 - 2 * n, X = 2.1 + 8.4 * n, R = 4.2 * n + 2.1, r = R - 4.2, H = 5.25 * n + 2.1, h = H - 4.2;
        const side = (s) => { const x = (d) => +(32 + s * d).toFixed(2), f = s < 0 ? 0 : 1; return `M${x(-2.1)} ${y}A${R} ${H} 0 0 ${f} ${x(X)} ${y}V${to}H${x(X - 4.2)}V${y}A${r} ${h} 0 0 ${1 - f} ${x(2.1)} ${y}Z`; };
        return [side(-1), side(1)];
      };
      const OUT = 56, on = el('g', { transform: `scale(${U})` });
      for (let n = OUT; n >= 4; n--) g.append(...pair(n, FAR).map((d) => el('path', { d, transform: `scale(${U})`, fill: mix('#2b5674', NIGHT, Math.min(1, ((n - 4) / 30) ** 0.6)), 'data-k': Math.min(12, 1 + Math.floor((n - 4) / 2.5)) })));
      const lines = (to) => [[3, '#5F93B5'], [2, '#9FC2DA'], [1, '#D6E6F0']].flatMap(([n, fill]) => pair(n, to).map((d) => el('path', { d, fill })))
        .concat(el('path', { d: `M29.9 ${to}V25A2.1 2.1 0 0 1 34.1 25V${to}Z`, fill: '#FFFFFF' }));
      on.setAttribute('mask', 'url(#fo-m)'); on.setAttribute('data-k', 1); on.append(...lines(160)); g.append(on);
      const own = el('g', { transform: `scale(${U})`, 'clip-path': 'url(#fo-t)', 'data-k': 0 });
      own.append(el('rect', { width: 64, height: 64, fill: NAVY }), ...lines(64)); g.append(own);
    },

    // Tiro: the stylus from the brand study (art-tiro.svg, 288 grid): bands of the blue-hour sea, dark to light,
    // round the deep line down the shaft. Outward the bands keep widening and darkening, and the shaft runs on up
    // off the screen.
    async tiro(g) {
      const src = await fetch('/a/art-tiro.svg').then((r) => r.text());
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
