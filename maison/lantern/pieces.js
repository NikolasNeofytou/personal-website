// The lantern's pieces: each work's mark as a pierced brass panel. A piece is data: `sil` traces the mark's
// silhouette (kept clear of the plate's background piercing) and `holes` cuts the openings, both in mark units
// (base at y=0, about 1.5 tall, y up). White = where the lamp's light gets through.
const TAU = Math.PI * 2;

function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
function poly(x, pts) { pts.forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v))); x.closePath(); }
function arch(x, w, h, r) { x.moveTo(-w / 2, 0); x.lineTo(w / 2, 0); x.lineTo(w / 2, h); x.arc(0, h, r, 0, Math.PI, false); x.lineTo(-w / 2, 0); x.closePath(); }
// a row of punched dots along whatever path is current
function dots(x, gap, r) { x.save(); x.setLineDash([0.0001, gap]); x.lineCap = 'round'; x.lineWidth = r * 2; x.stroke(); x.restore(); }
// a narrow slot along the current path
function slot(x, w) { x.save(); x.lineWidth = w; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke(); x.restore(); }
// a leaf-shaped opening from (u,v) pointing at angle a
function leaf(x, u, v, a, len, wid) {
  const c = Math.cos(a), s = Math.sin(a), n = [-s, c];
  const tip = [u + c * len, v + s * len], mid = [u + c * len * 0.5, v + s * len * 0.5];
  x.moveTo(u, v);
  x.quadraticCurveTo(mid[0] + n[0] * wid, mid[1] + n[1] * wid, tip[0], tip[1]);
  x.quadraticCurveTo(mid[0] - n[0] * wid, mid[1] - n[1] * wid, u, v); x.closePath();
}
// a four-point star opening
function star(x, u, v, r) { x.moveTo(u + r, v); for (let i = 1; i < 8; i++) { const a = i * TAU / 8, rr = i % 2 ? r * 0.28 : r; x.lineTo(u + Math.cos(a) * rr, v + Math.sin(a) * rr); } x.closePath(); }

const maskPath = (x) => {
  x.moveTo(0, 0); x.bezierCurveTo(0.34, 0, 0.52, 0.32, 0.56, 0.7); x.bezierCurveTo(0.6, 1.12, 0.46, 1.42, 0, 1.46);
  x.bezierCurveTo(-0.46, 1.42, -0.6, 1.12, -0.56, 0.7); x.bezierCurveTo(-0.52, 0.32, -0.34, 0, 0, 0); x.closePath();
};
const W_PTS = [[-0.85, 1.2], [-0.6, 1.2], [-0.38, 0.38], [-0.12, 1.2], [0.12, 1.2], [0.38, 0.38], [0.6, 1.2], [0.85, 1.2], [0.5, 0], [0.26, 0], [0, 0.78], [-0.26, 0], [-0.5, 0]];
const PI_PTS = [[-0.8, 1.35], [0.8, 1.35], [0.8, 1.1], [0.55, 1.1], [0.55, 0], [0.25, 0], [0.25, 1.1], [-0.25, 1.1], [-0.25, 0], [-0.55, 0], [-0.55, 1.1], [-0.8, 1.1]];
const spiral = (t) => { const a = t * Math.PI * 2.6, r = 0.36 * (1 - t * 0.78); return [0.18 - 0.36 + r * Math.cos(a), 0.95 + r * Math.sin(a)]; };

export const PIECES = {
  // Cinna, for riders: the arch of the stop, its stones cut as voussoirs, the shelter's slats in the doorway,
  // and the route running through the plate as a line of stops
  cinna: {
    sil(x) { x.beginPath(); arch(x, 1.3, 0.75, 0.65); x.fill(); },
    holes(x) {
      x.beginPath(); arch(x, 1.3, 0.75, 0.65); slot(x, 0.022);
      x.save(); x.beginPath(); arch(x, 1.22, 0.75, 0.61); arch(x, 0.56, 0.42, 0.28); x.clip('evenodd');
      for (let a = -0.15; a <= Math.PI + 0.15; a += Math.PI / 21) {
        x.beginPath(); x.moveTo(Math.cos(a) * 0.32, 0.6 + Math.sin(a) * 0.32); x.lineTo(Math.cos(a) * 0.9, 0.6 + Math.sin(a) * 0.9); slot(x, 0.03);
      }
      for (let v = 0.06; v < 0.62; v += 0.075) { x.beginPath(); x.moveTo(-0.63, v); x.lineTo(-0.36, v); x.moveTo(0.36, v); x.lineTo(0.63, v); slot(x, 0.028); }
      x.restore();
      x.beginPath(); arch(x, 0.46, 0.42, 0.23); x.fill();
      x.beginPath(); arch(x, 0.56, 0.42, 0.28); slot(x, 0.014);
      x.save(); x.beginPath(); arch(x, 0.46, 0.42, 0.23); x.clip();
      x.globalCompositeOperation = 'destination-out';
      for (let v = 0.07; v < 0.62; v += 0.085) { x.beginPath(); x.moveTo(-0.3, v); x.lineTo(0.3, v); slot(x, 0.026); }
      x.restore();
    },
    route(x) {
      x.beginPath(); x.moveTo(-1.1, -0.12); x.bezierCurveTo(-0.5, -0.32, 0.3, 0.05, 1.1, -0.2); dots(x, 0.05, 0.011);
      for (const t of [0.18, 0.5, 0.82]) { const u = -1.1 + t * 2.2; x.beginPath(); x.arc(u, -0.17 + Math.sin(t * 6) * 0.03, 0.03, 0, TAU); x.fill(); }
    },
  },
  // Ludi, for players: the peak cut as a goal net of small hexagons, its doorway left open
  ludi: {
    sil(x) { x.beginPath(); poly(x, [[-0.78, 0], [0.78, 0], [0, 1.55]]); x.fill(); },
    holes(x) {
      x.beginPath(); poly(x, [[-0.78, 0], [0.78, 0], [0, 1.55]]); slot(x, 0.022);
      x.save(); x.beginPath(); poly(x, [[-0.7, 0.04], [0.7, 0.04], [0, 1.44]]); poly(x, [[-0.21, 0.08], [0.21, 0.08], [0, 0.72]]); x.clip('evenodd');
      const r = 0.05, dx = r * Math.sqrt(3), dy = r * 1.5;
      for (let j = 0, v = 0; v < 1.6; j++, v += dy) for (let u = -0.9 + (j % 2) * dx / 2; u < 0.9; u += dx) {
        x.beginPath(); for (let k = 0; k < 6; k++) { const a = TAU * k / 6 + Math.PI / 6; x[k ? 'lineTo' : 'moveTo'](u + Math.cos(a) * r * 0.78, v + Math.sin(a) * r * 0.78); } x.closePath(); x.fill();
      }
      x.restore();
      x.beginPath(); poly(x, [[-0.15, 0.12], [0.15, 0.12], [0, 0.62]]); x.fill();
    },
  },
  // Aristophanes, for a theatre: the mask's outline, open eyes and mouth, rows of punched dots following its
  // face, brows of dots, and a fan of slender cuts rising from the brow like stage light
  aristophanes: {
    sil(x) { x.beginPath(); maskPath(x); x.fill(); },
    holes(x) {
      x.beginPath(); maskPath(x); slot(x, 0.022);
      for (const k of [0.9, 0.8, 0.7]) { x.save(); x.translate(0, 0.73 * (1 - k)); x.scale(k, k); x.beginPath(); maskPath(x); x.restore(); dots(x, 0.045, 0.012); }
      for (const ex of [-0.22, 0.22]) {
        x.beginPath(); x.moveTo(ex - 0.17, 0.92); x.quadraticCurveTo(ex, 1.06, ex + 0.17, 0.95); x.quadraticCurveTo(ex, 0.86, ex - 0.17, 0.92); x.closePath(); x.fill();
        x.beginPath(); x.moveTo(ex - 0.2, 1.06); x.quadraticCurveTo(ex, 1.2, ex + 0.2, 1.08); dots(x, 0.04, 0.014);
      }
      for (let i = -3; i <= 3; i++) { x.beginPath(); leaf(x, i * 0.035, 1.16, Math.PI / 2 + i * 0.2, 0.2 - Math.abs(i) * 0.02, 0.018); x.fill(); }
      x.beginPath(); x.ellipse(0, 0.36, 0.12, 0.09, 0, 0, TAU); x.fill();
      for (const s of [-1, 1]) { x.beginPath(); x.arc(s * 0.3, 0.55, 0.07, 0, TAU * 0.8); dots(x, 0.03, 0.01); }
    },
  },
  // Wiseprint, for a print shop: the W filled with a halftone screen, dots growing as the letter rises,
  // the way a press makes a tone out of ink and paper
  wiseprint: {
    sil(x) { x.beginPath(); poly(x, W_PTS); x.fill(); },
    holes(x) {
      x.beginPath(); poly(x, W_PTS); slot(x, 0.02);
      x.save(); x.beginPath(); poly(x, W_PTS); x.clip(); x.rotate(0.26);
      const g = 0.052;
      for (let v = -0.6; v < 1.8; v += g) for (let u = -1.4; u < 1.4; u += g) {
        const y = u * Math.sin(-0.26) + v * Math.cos(-0.26), t = Math.min(1, Math.max(0, y / 1.2));
        const r = g * (0.14 + 0.34 * t * t);
        x.beginPath(); x.arc(u, v, r, 0, TAU); x.fill();
      }
      x.restore();
    },
  },
  // Plutarch, for every reader: the Π cut as lines of text, words of many lengths, a page you can read
  // the light through; the door between its legs stays dark
  plutarch: {
    sil(x) { x.beginPath(); poly(x, PI_PTS); x.fill(); },
    holes(x) {
      x.beginPath(); poly(x, PI_PTS); slot(x, 0.02);
      x.save(); x.beginPath(); poly(x, PI_PTS); x.clip(); const R = rng(7);
      for (let v = 0.06; v < 1.34; v += 0.062) {
        let u = -0.78 + R() * 0.06;
        while (u < 0.78) { const w = 0.025 + R() * 0.12; x.beginPath(); x.moveTo(u, v); x.lineTo(u + w, v); slot(x, 0.013); u += w + 0.032; }
      }
      x.restore();
      x.beginPath(); x.moveTo(-0.25, 0); x.lineTo(-0.25, 1.1); x.lineTo(0.25, 1.1); x.lineTo(0.25, 0); dots(x, 0.04, 0.012);
    },
  },
  // Augur, for an engineer: the augur's staff as a chain of beads coiling inward, in a field of stars,
  // with a few cuts that zig-zag like a spark across the coil
  augur: {
    sil(x) { x.beginPath(); x.arc(-0.18, 0.95, 0.5, 0, TAU); x.rect(0.06, 0, 0.24, 0.95); x.fill(); },
    holes(x) {
      for (let v = 0.03; v < 0.9; v += 0.095) { x.beginPath(); x.arc(0.18, v, 0.042, 0, TAU); x.fill(); }
      for (let i = 0; i <= 30; i++) { const t = i / 30, [u, v] = spiral(t); x.beginPath(); x.arc(u, v, 0.045 * (1 - t * 0.6), 0, TAU); x.fill(); }
      x.beginPath(); for (let i = 0; i <= 120; i++) { const [u, v] = spiral(i / 120); x[i ? 'lineTo' : 'moveTo'](u, v); } slot(x, 0.012);
      const R = rng(11);
      x.save(); x.beginPath(); x.arc(-0.18, 0.95, 0.52, 0, TAU); x.clip();
      for (let i = 0; i < 70; i++) { const a = R() * TAU, d = Math.sqrt(R()) * 0.5, u = -0.18 + Math.cos(a) * d, v = 0.95 + Math.sin(a) * d; x.beginPath(); star(x, u, v, 0.008 + R() * 0.022); x.fill(); }
      x.restore();
      for (const [u0, v0, a] of [[-0.62, 1.32, -0.6], [0.22, 1.36, -2.4], [-0.66, 0.55, 0.5]]) {
        x.beginPath(); x.moveTo(u0, v0); let u = u0, v = v0;
        for (let k = 0; k < 5; k++) { const s = k % 2 ? 0.5 : -0.5; u += Math.cos(a + s) * 0.06; v += Math.sin(a + s) * 0.06; x.lineTo(u, v); }
        slot(x, 0.014);
      }
    },
  },
  // Gorgias, for my father: a laurel wreath, every leaf its own cut, around an open cross
  gorgias: {
    sil(x) { x.beginPath(); x.arc(0, 0.72, 0.74, 0, TAU); x.fill(); },
    holes(x) {
      x.beginPath(); x.arc(0, 0.72, 0.6, Math.PI * 0.58, Math.PI * 2.42); slot(x, 0.016);
      for (let a = Math.PI * 0.62; a < Math.PI * 2.4; a += Math.PI / 13) {
        const side = a < Math.PI * 1.5 ? 1 : -1, u = Math.cos(a) * 0.6, v = 0.72 + Math.sin(a) * 0.6, tan = a + side * Math.PI / 2;
        x.beginPath(); leaf(x, u, v, tan + 0.75, 0.15, 0.04); x.fill();
        x.beginPath(); leaf(x, u, v, tan - 0.75, 0.15, 0.04); x.fill();
      }
      const c = 0.12, a = 0.36; x.beginPath();
      poly(x, [[-c, a], [c, a], [c, c], [a, c], [a, -c], [c, -c], [c, -a], [-c, -a], [-c, -c], [-a, -c], [-a, c], [-c, c]].map(([u, v]) => [u, v + 0.72])); x.fill();
      x.beginPath(); x.arc(0, 0.72, 0.44, 0, TAU); dots(x, 0.045, 0.011);
    },
  },
};

// the plate a piece is cut into: a lantern panel with an ogee top, a border of punched dots and a sparse field
// of small stars. Returns the panel outline as a function so it can be filled, stroked or clipped.
export function panel(w, h) {
  const p = (x) => { const r = w * 0.5; x.moveTo(0, h); x.lineTo(0, h * 0.28); x.bezierCurveTo(0, h * 0.12, r * 0.7, h * 0.1, r, 0); x.bezierCurveTo(w - r * 0.7, h * 0.1, w, h * 0.12, w, h * 0.28); x.lineTo(w, h); x.closePath(); };
  return p;
}

// cut a whole panel: opaque white where light passes, transparent where brass stays. size = panel width in pixels.
export function cut(id, Wp, Hp) {
  const c = document.createElement('canvas'); c.width = Wp; c.height = Hp; const x = c.getContext('2d');
  const P = panel(Wp, Hp), piece = PIECES[id], R = rng(id.length * 97 + 3);
  x.fillStyle = '#fff'; x.strokeStyle = '#fff';
  // border dots and background stars
  x.save(); x.beginPath(); P(x); x.clip();
  x.save(); x.translate(Wp / 2, Hp / 2); x.scale(0.93, 0.95); x.translate(-Wp / 2, -Hp / 2); x.beginPath(); P(x); x.restore();
  x.save(); x.setLineDash([0.1, Wp * 0.03]); x.lineCap = 'round'; x.lineWidth = Wp * 0.012; x.stroke(); x.restore();
  for (let i = 0; i < 60; i++) { const u = Wp * (0.12 + R() * 0.76), v = Hp * (0.2 + R() * 0.72); x.beginPath(); star(x, u, v, Wp * (0.006 + R() * 0.01)); x.fill(); }
  // the piece itself, set on the panel
  const s = Wp * 0.48, cx = Wp / 2, cy = Hp * 0.86;
  x.setTransform(s, 0, 0, -s, cx, cy);
  x.save(); x.globalCompositeOperation = 'destination-out'; piece.sil(x); x.lineWidth = 0.14; x.stroke(); x.restore();
  x.fillStyle = '#fff'; x.strokeStyle = '#fff';
  piece.holes(x); if (piece.route) piece.route(x);
  x.restore();
  return c;
}
