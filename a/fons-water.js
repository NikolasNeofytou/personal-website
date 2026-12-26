/* fons' seven lines of water, drawn: a river that flows, and that can gather into the logo.
   `shore` is the colour of the ground below the last line. fonsRiver(canvas) starts it flowing while it is seen; .gather() turns the lines into the willow. */
window.fonsRiver = (canvas, { size = 60, at = 'middle', shore } = {}) => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches, g = canvas.getContext('2d');
  const COLOUR = ['#5F93B5', '#9FC2DA', '#D6E6F0', '#fff', '#D6E6F0', '#9FC2DA', '#5F93B5'], N = 60;
  // the logo on its own 64-unit grid: half-width, height and centre of each arch, from the outside in
  const ARCH = [[12.6, 15.75, 27], [8.4, 10.5, 29], [4.2, 5.25, 31]];
  const willow = (i, s) => {
    if (i === 3) return [32, 55.6 - 30.6 * s];
    const left = i < 3, [rx, ry, cy] = ARCH[left ? i : 6 - i], u = left ? s : 1 - s, foot = 0.5; // u: from the foot up, then over to the middle
    if (u < foot) return [32 + (left ? -2 : 2) * rx, 55.6 + (cy - 55.6) * (u / foot)];
    const a = Math.PI * (1 - (u - foot) / (1 - foot));
    return [32 + (left ? -1 : 1) * rx * (1 - Math.cos(a)), cy - ry * Math.sin(a)];
  };
  let w = 0, h = 0, k = 0, from = 0, raf = 0, seen = false;
  const ease = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (2 - 2 * x) ** 3 / 2);
  const draw = (t) => {
    const u = size / 49, gap = Math.min(h / 9, 26), thick = gap * 0.52;
    g.clearRect(0, 0, w, h); g.lineCap = g.lineJoin = 'round';
    for (const i of [0, 6, 1, 5, 2, 4, 3]) { // the white line last, on top, as in the logo
      const far = Math.abs(i - 3) / 3, e = ease(Math.min(1, Math.max(0, k * 1.35 - far * 0.35)));
      const path = new Path2D();
      for (let n = 0; n <= N; n++) {
        const s = n / N, x0 = -30 + s * (w + 60);
        const y0 = h / 2 + (i - 3) * gap + Math.sin(x0 / 118 - t * 1.25) * gap * 0.75 + Math.sin(x0 / 53 - t * 1.9 + 1) * gap * 0.22;
        const [a, b] = willow(i, s), x1 = (at === 'left' ? 30 * u : w / 2) + (a - 32) * u, y1 = h / 2 + (b - 33.4) * u;
        path[n ? 'lineTo' : 'moveTo'](x0 + (x1 - x0) * e, y0 + (y1 - y0) * e);
      }
      if (shore && i === 6) { const bank = new Path2D(path); bank.lineTo(w + 30, h + 1); bank.lineTo(-30, h + 1); g.fillStyle = shore; g.fill(bank); }
      g.strokeStyle = COLOUR[i]; g.lineWidth = thick + (4.2 * u - thick) * e; g.stroke(path);
    }
  };
  const fit = () => {
    const r = Math.min(devicePixelRatio || 1, 2); w = canvas.clientWidth; h = canvas.clientHeight;
    canvas.width = w * r; canvas.height = h * r; g.setTransform(r, 0, 0, r, 0, 0); draw(performance.now() / 1000);
  };
  const tick = (ms) => {
    if (from) { k = Math.min(1, (ms - from) / 1500); if (k === 1) from = 0; }
    draw(ms / 1000);
    raf = (seen || from) && k < 1 ? requestAnimationFrame(tick) : 0;
  };
  new ResizeObserver(fit).observe(canvas); fit();
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !raf && !still && k < 1) raf = requestAnimationFrame(tick); }).observe(canvas);
  return {
    gather: () => {
      if (still) { k = 1; draw(0); return; }
      from = performance.now(); if (!raf) raf = requestAnimationFrame(tick);
    },
  };
};
