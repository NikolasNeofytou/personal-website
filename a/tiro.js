/* Tiro's story page. The lines are the engine's own, from running bluepine-agent's `npm run chat`
   (src/dialogue.ts, src/el): a booking said in one breath, a read-back put right, a regular.
   The booking is written on a wax tablet with the brand's stylus (art-tiro.svg): its point writes,
   its flat end smooths a wrong line out, as a Roman scribe's did. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const NS = 'http://www.w3.org/2000/svg';

  // the opening: the stylus mark carried out to the edges (as on the home screen); the phone rings at its point
  // three times, then the bands light from the core outward and Tiro answers
  const film = document.querySelector('.ti-film');
  (async () => {
    const g = film.querySelector('.world'), svg = film.querySelector('.art');
    const mk = (p, n, a) => { const e = p.appendChild(document.createElementNS(NS, n)); for (const k in a) e.setAttribute(k, a[k]); return e; };
    const mix = (a, b, u) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - u) + parseInt(b.substr(i + 1, 2), 16) * u).toString(16).padStart(2, '0')).join('');
    const src = await fetch('/a/art-tiro.svg').then((r) => r.text());
    const doc = new DOMParser().parseFromString(src, 'image/svg+xml');
    const U = 1024 / 288, pts = [...doc.querySelectorAll('polygon')].map((p) => ({ fill: p.getAttribute('fill'), P: p.getAttribute('points').trim().split(/\s+/).map((q) => q.split(',').map(Number)) }));
    const ax = [250, -433], len = Math.hypot(...ax), dir = [ax[0] / len, ax[1] / len];
    const far = (P) => P.map(([x, y], i) => (i === 0 || i === 4 ? [x + dir[0] * 6000, y + dir[1] * 6000] : [x, y]));
    const poly = (P, fill, cls, i) => mk(g, 'polygon', { points: far(P).map(([x, y]) => `${(x * U).toFixed(1)},${(y * U).toFixed(1)}`).join(' '), fill, class: cls, style: `--i:${i}` });
    mk(g, 'rect', { x: -40000, y: -40000, width: 80000, height: 80000, fill: '#0F1B28' });
    const A = pts[0].P, B = pts[1].P, OUT = 9;
    for (let k = OUT; k >= 1; k--) {
      const f = k * (1 + k * 0.18), u = k / OUT;
      poly(A.map(([x, y], i) => [x + (x - B[i][0]) * f * 1.6, y + (y - B[i][1]) * f * 1.6]), k % 2 ? mix('#163454', '#0f1b28', u) : mix('#132c47', '#0f1b28', u), 'out', k);
    }
    pts.forEach(({ P, fill }, i) => poly(P, fill, 'band', pts.length - 1 - i));
    const line = doc.querySelector('path'), d = line.getAttribute('d').match(/[-\d.]+/g).map(Number);
    mk(g, 'path', { d: `M${d[0] * U} ${d[1] * U}L${(d[2] + dir[0] * 6000) * U} ${(d[3] + dir[1] * 6000) * U}`, stroke: line.getAttribute('stroke'), 'stroke-width': 8 * U, class: 'band', style: '--i:5' });
    // the point, where the call comes in
    const [tx, ty] = [96 * U, 236 * U];
    for (let i = 0; i < 3; i++) mk(g, 'circle', { cx: tx, cy: ty, r: 110, class: 'ring', style: `--i:${i}` });
    const pill = mk(g, 'g', { class: 'answered', transform: `translate(${tx + 60} ${ty + 70})` });
    mk(pill, 'rect', { x: 0, y: -46, width: 330, height: 92, rx: 46 });
    mk(pill, 'text', { x: 165, y: 14 }).textContent = 'Tiro answered';
    // place the icon square: right of the words on a wide screen, high on a phone
    const fit = () => {
      const W = svg.clientWidth, H = svg.clientHeight, phone = W < 820;
      const s = phone ? Math.min(W * 0.78, H * 0.42) : Math.min(H * 0.66, W * 0.42);
      const cx = phone ? W * 0.56 : W * 0.66, cy = phone ? H * 0.34 : H * 0.46;
      g.setAttribute('transform', `translate(${cx - s / 2} ${cy - s / 2}) scale(${s / 1024})`);
    };
    fit(); addEventListener('resize', fit);
    if (still) { film.classList.add('play', 'done'); return; }
    requestAnimationFrame(() => film.classList.add('play')); setTimeout(() => film.classList.add('done'), 3300);
  })();

  // the stylus: the brand's bands, cut to a hand's length, with a flat end for smoothing
  const BANDS = [
    ['379.8,-347.5 129.8,85.5 96.0,236.0 209.4,131.5 459.4,-301.5', '#173A5E'],
    ['387.2,-338.4 137.2,94.7 100.5,228.2 197.8,129.7 447.8,-303.4', '#20568A'],
    ['394.3,-330.8 144.3,102.3 105.0,220.4 187.7,127.3 437.7,-305.8', '#4A7FB0'],
    ['401.2,-324.7 151.2,108.3 109.5,212.6 179.0,124.3 429.0,-308.7', '#93B6D4'],
    ['407.9,-320.2 157.9,112.8 114.0,204.8 171.7,120.8 421.7,-312.2', '#C9DCEC'],
  ];
  // the shaft runs along (0.5, -0.866) from the point at (96, 236); cut it 250 units up, square to the axis
  const cut = (d) => [96 + 0.5 * d, 236 - 0.866 * d], perp = [0.866, 0.5];
  const [ex, ey] = cut(250), clipPts = [cut(-20), cut(250)].flatMap(([x, y], i) => (i ? [[x + perp[0] * 70, y + perp[1] * 70], [x - perp[0] * 70, y - perp[1] * 70]] : [[x - perp[0] * 70, y - perp[1] * 70], [x + perp[0] * 70, y + perp[1] * 70]]));
  let sid = 0;
  const drawStylus = (svg) => {
    const id = `tiCut${sid++}`, el = (p, n, a) => { const e = p.appendChild(document.createElementNS(NS, n)); for (const k in a) e.setAttribute(k, a[k]); return e; };
    el(el(svg, 'clipPath', { id }), 'polygon', { points: clipPts.map((p) => p.join(',')).join(' ') });
    const g = el(svg, 'g', { 'clip-path': `url(#${id})` });
    BANDS.forEach(([points, fill]) => el(g, 'polygon', { points, fill }));
    el(g, 'path', { d: 'M131 175.4L346 -197', stroke: '#173A5E', 'stroke-width': 8 });
    // the flat end: a short spatula across the top of the shaft
    el(svg, 'polygon', { points: [[ex - perp[0] * 30, ey - perp[1] * 30], [ex + perp[0] * 30, ey + perp[1] * 30], [ex + perp[0] * 30 + 0.5 * 16, ey + perp[1] * 30 - 0.866 * 16], [ex - perp[0] * 30 + 0.5 * 16, ey - perp[1] * 30 - 0.866 * 16]].map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' '), fill: '#93B6D4' });
  };
  // where the point and the flat end sit inside the stylus box (viewBox 80 -15 200 260)
  const VB = [80, -15, 200, 260], TIP = [96, 236], END = [ex + 0.5 * 8, ey - 0.866 * 8];

  class Tablet {
    constructor(wax) {
      this.wax = wax; this.svg = wax.querySelector('.stylus'); drawStylus(this.svg);
      this.queue = Promise.resolve(); this.place(this.rest(), false);
    }
    scale() { return this.svg.getBoundingClientRect().width / VB[2]; }
    rest() { const w = this.wax.getBoundingClientRect(); return { x: w.width - 30, y: w.height * 0.42, flip: false }; }
    // put the point (or, flipped, the flat end) at x, y inside the tablet
    place({ x, y, flip }, animate = true, ms = 500) {
      const s = this.scale(), P = flip ? END : TIP, w = VB[2] * s, h = VB[3] * s;
      let px = (P[0] - VB[0]) * s, py = (P[1] - VB[1]) * s;
      if (flip) { px = w - px; py = h - py; } // rotated half a turn about the box's centre
      this.svg.style.transition = animate && !still ? `transform ${ms}ms cubic-bezier(.45,0,.25,1)` : 'none';
      this.svg.style.transform = `translate(${x - px}px, ${y - py}px)${flip ? ' rotate(180deg)' : ''}`;
      return new Promise((r) => setTimeout(r, animate && !still ? ms : 0));
    }
    at(v, f) { const w = this.wax.getBoundingClientRect(), r = v.getBoundingClientRect(); return { x: r.left - w.left + r.width * f, y: r.top - w.top + r.height * 0.78 }; }
    // write a value: the point travels along it as it is cut in
    write(v) {
      return (this.queue = this.queue.then(async () => {
        if (v.classList.contains('cut')) return;
        const ms = still ? 0 : 260 + v.textContent.length * 70;
        await this.place({ ...this.at(v, 0), flip: false }, true, 420);
        v.style.setProperty('--ms', `${ms}ms`); v.classList.add('cut');
        await this.place({ ...this.at(v, 1), flip: false }, true, ms);
      }));
    }
    // smooth a value out with the flat end
    smooth(v) {
      return (this.queue = this.queue.then(async () => {
        if (v.classList.contains('gone')) return;
        await this.place({ ...this.at(v, 1), flip: true }, true, 600);
        v.classList.add('gone');
        await this.place({ ...this.at(v, 0), flip: true }, true, 700);
        await this.place({ ...this.at(v, 0.5), flip: false }, true, 500);
      }));
    }
    park() { return (this.queue = this.queue.then(() => this.place(this.rest(), true, 600))); }
    reset(v) { v.classList.remove('cut', 'gone'); }
  }

  // a word the caller says lifts out of the line and drops onto its row
  const fly = (mark, target) => {
    if (still) return Promise.resolve();
    const a = mark.getBoundingClientRect(), b = target.getBoundingClientRect(), c = mark.cloneNode(true);
    c.className = 'ti-fly'; Object.assign(c.style, { left: `${a.left}px`, top: `${a.top}px` });
    document.body.append(c);
    const an = c.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(.8)`, opacity: 0 }], { duration: 650, easing: 'cubic-bezier(.5,0,.3,1)' });
    return an.finished.then(() => c.remove());
  };

  // sticky scenes
  const scenes = [...document.querySelectorAll('.ti-page .scene')].map((sec) => {
    const track = sec.querySelector('.track'), wax = sec.querySelector('.wax');
    return { sec, track, n: +track.dataset.steps, step: -1, lines: [...sec.querySelectorAll('.sub .ln, .rungs > li')], tab: wax && new Tablet(wax) };
  });
  const hear = scenes.find((s) => s.sec.classList.contains('ti-hear')), erase = scenes.find((s) => s.sec.classList.contains('ti-erase'));

  const onHear = (s, k, back) => {
    const rows = [...s.sec.querySelectorAll('.row')];
    if (back) rows.forEach((r) => { if (+r.dataset.at > k) { r.classList.remove('on'); s.tab.reset(r.querySelector('.v')); } });
    rows.forEach((r) => {
      if (+r.dataset.at > k || r.classList.contains('on')) return;
      r.classList.add('on');
      const v = r.querySelector('.v'), mark = s.sec.querySelector(`.ln[data-k="${r.dataset.at}"] mark[data-to="${r.dataset.r}"]`);
      (mark && k === +r.dataset.at ? fly(mark, v) : Promise.resolve()).then(() => s.tab.write(v));
    });
    s.sec.classList.toggle('lit', k >= 5); s.sec.classList.toggle('sealed', k >= 6);
    if (k >= 5 || k === 0) s.tab.park();
  };
  const onErase = (s, k, back) => {
    const old = s.sec.querySelector('.v.old'), nu = s.sec.querySelector('.v.new');
    if (back) { if (k < 2) s.tab.reset(nu); if (k < 1) old.classList.remove('gone'); }
    s.sec.classList.toggle('lit', k === 0 || k === 3);
    if (k >= 1) s.tab.smooth(old);
    if (k >= 2) s.tab.write(nu);
    if (k === 0 || k === 3) s.tab.park();
  };

  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), run = r.height - innerHeight;
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue;
      const p = clamp(-r.top / Math.max(1, run), 0, 1);
      const k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k !== s.step) {
        const back = k < s.step; s.step = k; s.sec.dataset.step = k;
        s.lines.forEach((l) => l.classList.toggle('on', +l.dataset.k === k));
        if (s === hear) onHear(s, k, back);
        if (s === erase) onErase(s, k, back);
      }
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => scenes.forEach((s) => s.tab && s.tab.park()));
  if (document.fonts) document.fonts.ready.then(tick); tick();

  // the regular's tablets settle once they are seen
  const reg = document.querySelector('.ti-reg');
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); reg.classList.add('in'); } }, { threshold: 0.35 }).observe(reg);
})();
