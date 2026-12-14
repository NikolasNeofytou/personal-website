// The forum: seven works on inscribed pedestals in a sunlit colonnade, made for the public good.
import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';
import { GLTFLoader } from './lib/GLTFLoader.min.js';

const WORKS = [
  { id: 'cinna', for: 'For riders', name: 'Cinna', line: 'Riders see where the bus actually is.', href: '../glass/cinna.html', tint: 0x2fa3a0 },
  { id: 'ludi', for: 'For players', name: 'Ludi', line: 'Players book a pitch; owners get a calendar.', href: '../work/ludi.html', tint: 0x2f6fb0 },
  { id: 'aristophanes', for: 'For a theatre', name: 'Aristophanes', line: 'A theatre company runs its production in it.', href: '../work/aristophanes.html', tint: 0x9a2a2e },
  { id: 'wiseprint', for: 'For a print shop', name: 'Wiseprint', line: 'A print shop prices every job at its counter.', href: '../work/wiseprint.html', tint: 0x8d8f99 },
  { id: 'plutarch', for: 'For every reader', name: 'Plutarch', line: 'Anyone looking up a Greek word, free.', href: '../work/plutarch.html', tint: 0x2b5478 },
  { id: 'augur', for: 'For an engineer', name: 'Augur', line: 'An engineer’s relay that knows where it is.', href: '../work/augur.html', tint: 0xe0664a },
  { id: 'gorgias', for: 'For my father', name: 'Gorgias', line: 'For my father, to follow the Sunday Liturgy.', href: '../work/gorgias.html', tint: 0x3e8a5e },
];
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const params = new URLSearchParams(location.search);

// ---------- the shapes, each one taken from its work ----------
function arch(w, h, r) { // rectangle with a round top, base at y=0
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h);
  s.absarc(0, h, r, 0, Math.PI, false); s.lineTo(-w / 2, 0);
  return s;
}
function archPath(w, h, r, y0) {
  const p = new THREE.Path();
  p.moveTo(-w / 2, y0); p.lineTo(-w / 2, h); p.absarc(0, h, r, Math.PI, 0, true); p.lineTo(w / 2, y0); p.lineTo(-w / 2, y0);
  return p;
}
function poly(pts, holes = []) {
  const s = new THREE.Shape(pts.map(([x, y]) => new THREE.Vector2(x, y)));
  for (const h of holes) s.holes.push(new THREE.Path(h.map(([x, y]) => new THREE.Vector2(x, y))));
  return s;
}
function ellipse(cx, cy, rx, ry, cw = false) {
  const p = new THREE.Path(); p.absellipse(cx, cy, rx, ry, 0, Math.PI * 2, cw); return p;
}
function extrude(shapes, depth = 0.34) {
  const g = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: 0.07, bevelSize: 0.05, bevelSegments: 3, curveSegments: 48 });
  g.computeBoundingBox(); const b = g.boundingBox;
  g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, -(b.min.z + b.max.z) / 2);
  return g;
}
const MAKERS = {
  cinna() { // the arch with its door, from Cinna's launch
    const s = arch(1.3, 0.75, 0.65); s.holes.push(archPath(0.46, 0.42, 0.23, 0.0001));
    return extrude(s);
  },
  ludi() { // the peak with the flame at its heart
    return extrude(poly([[-0.78, 0], [0.78, 0], [0, 1.55]], [[[-0.15, 0.12], [0.15, 0.12], [0, 0.62]]]));
  },
  aristophanes() { // the tragic mask of the Greek stage: high brow, almond eyes, open mouth
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.bezierCurveTo(0.34, 0, 0.52, 0.32, 0.56, 0.7); s.bezierCurveTo(0.6, 1.12, 0.46, 1.42, 0, 1.46);
    s.bezierCurveTo(-0.46, 1.42, -0.6, 1.12, -0.56, 0.7); s.bezierCurveTo(-0.52, 0.32, -0.34, 0, 0, 0);
    const eye = (x) => { const p = new THREE.Path(); p.moveTo(x - 0.17, 0.92); p.quadraticCurveTo(x, 1.06, x + 0.17, 0.95); p.quadraticCurveTo(x, 0.86, x - 0.17, 0.92); return p; };
    s.holes.push(eye(-0.22), eye(0.22), ellipse(0, 0.36, 0.12, 0.09, true));
    return extrude(s);
  },
  wiseprint() { // the W of the print shop
    return extrude(poly([[-0.85, 1.2], [-0.6, 1.2], [-0.38, 0.38], [-0.12, 1.2], [0.12, 1.2], [0.38, 0.38], [0.6, 1.2], [0.85, 1.2], [0.5, 0], [0.26, 0], [0, 0.78], [-0.26, 0], [-0.5, 0]]));
  },
  plutarch() { // the Π, with its door
    return extrude(poly([[-0.8, 1.35], [0.8, 1.35], [0.8, 1.1], [0.55, 1.1], [0.55, 0], [0.25, 0], [0.25, 1.1], [-0.25, 1.1], [-0.25, 0], [-0.55, 0], [-0.55, 1.1], [-0.8, 1.1]]));
  },
  augur() { // the augur's crook, the lituus
    const pts = [];
    for (let i = 0; i <= 30; i++) pts.push(new THREE.Vector3(0, i / 30 * 0.95, 0));
    for (let i = 1; i <= 120; i++) { const t = i / 120, a = t * Math.PI * 2.6, r = 0.36 * (1 - t * 0.78); pts.push(new THREE.Vector3(-0.36 + r * Math.cos(a), 0.95 + r * Math.sin(a), 0)); }
    const curve = new THREE.CatmullRomCurve3(pts);
    const g = new THREE.TubeGeometry(curve, 220, 0.085, 18, false);
    g.computeBoundingBox(); const b = g.boundingBox; g.translate(-(b.min.x + b.max.x) / 2, -b.min.y, 0);
    return g;
  },
  gorgias() { // the wreath around a cross
    const ring = new THREE.TorusGeometry(0.6, 0.1, 24, 96); ring.translate(0, 0.72, 0);
    const c = 0.12, a = 0.36;
    const cross = extrude(poly([[-c, a], [c, a], [c, c], [a, c], [a, -c], [c, -c], [c, -a], [-c, -a], [-c, -c], [-a, -c], [-a, c], [-c, c]]), 0.16);
    cross.translate(0, 0.72 - a - 0.07, 0);
    return mergeTwo(ring, cross);
  },
};
function mergeTwo(a, b) { // tiny merge, both non-indexed
  const A = a.index ? a.toNonIndexed() : a, B = b.index ? b.toNonIndexed() : b;
  const g = new THREE.BufferGeometry();
  for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) {
    const x = A.getAttribute(k).array, y = B.getAttribute(k).array, z = new Float32Array(x.length + y.length);
    z.set(x); z.set(y, x.length); g.setAttribute(k, new THREE.BufferAttribute(z, n));
  }
  return g;
}

// ---------- the room ----------
const canvas = document.getElementById('scene');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) { document.querySelector('.fallback').hidden = false; throw e; }
const small = innerWidth < 720;
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.toneMappingExposure = 1.0;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(small ? 40 : 30, 1, 0.1, 100);

// ---------- the forum: travertine in the sun, a colonnade, an inscription for the public good ----------
const CREAM = '#F7F3EA', INK = '#1D2228', BLUE = 0x0d5eaf;
await Promise.race([document.fonts.load('400 120px "EB Garamond"'), new Promise((r) => setTimeout(r, 1500))]);
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
function grain(x, w, h, amt) { const img = x.getImageData(0, 0, w, h), d = img.data; for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * amt; d[i] += n; d[i + 1] += n; d[i + 2] += n * 0.9; } x.putImageData(img, 0, 0); }
// the sky over the forum: Populares cream, a little warmer at the horizon
const skyTex = canvasTex(64, 512, (x, w, h) => { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#FBF8F1'); g.addColorStop(0.7, CREAM); g.addColorStop(1, '#EADFC8'); x.fillStyle = g; x.fillRect(0, 0, w, h); });
scene.background = skyTex;
const wall = new THREE.Mesh(new THREE.PlaneGeometry(60, 24), new THREE.MeshBasicMaterial({ map: skyTex })); // opaque, so the glass refracts it
wall.position.set(0, 9, -16); scene.add(wall);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 1.1;
// travertine: pale stone with holes and joints
function travertine(w, h, joints) {
  return canvasTex(w, h, (x) => {
    x.fillStyle = '#EFE9DC'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 2600; i++) { x.fillStyle = `rgba(${150 + Math.random() * 40},${130 + Math.random() * 30},${100 + Math.random() * 20},${Math.random() * 0.14})`; const rx = Math.random() * 7 + 1; x.fillRect(Math.random() * w, Math.random() * h, rx, rx * 0.35); }
    grain(x, w, h, 10);
    if (joints) { x.strokeStyle = 'rgba(120,100,70,.35)'; x.lineWidth = 2; const rows = 4; for (let r = 0; r <= rows; r++) { const y = r * h / rows; x.beginPath(); x.moveTo(0, y); x.lineTo(w, y); x.stroke(); for (let k = 0; k < 3; k++) { const xx = ((k + (r % 2) * 0.5) * w / 3) % w; x.beginPath(); x.moveTo(xx, y); x.lineTo(xx, y + h / rows); x.stroke(); } } }
  });
}
const paving = travertine(1024, 1024, true); paving.wrapS = paving.wrapT = THREE.RepeatWrapping; paving.repeat.set(9, 9);
const floor = new THREE.Mesh(new THREE.CircleGeometry(16, 96), new THREE.MeshStandardMaterial({ map: paving, roughness: 0.9, envMapIntensity: 0.3 }));
floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.02, -3); floor.receiveShadow = true; scene.add(floor);
const stoneTex = travertine(512, 512, false);
const stone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.85, envMapIntensity: 0.4 });

const sun = new THREE.DirectionalLight(0xfff6e8, 3.2); sun.position.set(-6, 9, 6); scene.add(sun); // the one light: the sun
sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 2048, small ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -11, right: 11, top: 11, bottom: -11, near: 1, far: 40 }); sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02; sun.target.position.set(0, 0, -4); scene.add(sun.target);
scene.add(new THREE.HemisphereLight(0xf7f3ea, 0xd6cdbb, 0.6));

function contactShadow() {
  return canvasTex(128, 128, (x) => { const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(60,45,25,.45)'); g.addColorStop(1, 'rgba(60,45,25,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); }, false);
}
const shadowTex = contactShadow();

const N = WORKS.length, R = small ? 2.6 : 3.4, STEP = Math.PI * 2 / N;
// the colonnade: an exedra of fluted Doric columns behind the works, its frieze cut with PRO BONO PUBLICO
const forum = new THREE.Group(); forum.position.z = -R; scene.add(forum);
const RC = R + 2.6, ARC0 = Math.PI * 0.62, ARC1 = Math.PI * 1.38, COLS = 13, H = 2.5;
function flutedShaft(r0, r1, h, flutes = 20, around = 160, rows = 28, depth = 0.016) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= rows; j++) {
    const t = j / rows, r = r0 + (r1 - r0) * t + 0.01 * Math.sin(Math.PI * t); // entasis: a slight swell
    for (let i = 0; i <= around; i++) {
      const th = i / around * Math.PI * 2, f = ((th * flutes) / (Math.PI * 2)) % 1, scoop = depth * Math.sqrt(Math.max(0, 1 - (2 * f - 1) ** 2));
      const rr = r - scoop; pos.push(Math.sin(th) * rr, t * h, Math.cos(th) * rr); uv.push(i / around * 2, t * 3);
    }
  }
  for (let j = 0; j < rows; j++) for (let i = 0; i < around; i++) { const a0 = j * (around + 1) + i, b0 = a0 + around + 1; idx.push(a0, b0, a0 + 1, b0, b0 + 1, a0 + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
const lathe = (pts, seg = 48) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
const shaftH = H - 0.42;
const shaftG = flutedShaft(0.175, 0.145, shaftH);
// Attic base: plinth, torus, scotia, torus
const baseG = lathe([[0, 0], [0.235, 0], [0.235, 0.05], [0.225, 0.055], [0.232, 0.08], [0.225, 0.105], [0.2, 0.11], [0.185, 0.125], [0.19, 0.14], [0.205, 0.155], [0.2, 0.175], [0.18, 0.18], [0, 0.18]]);
// Doric capital: necking, annulets, the echinus swelling out, then the square abacus
const capG = lathe([[0, 0], [0.146, 0], [0.146, 0.05], [0.152, 0.055], [0.146, 0.06], [0.152, 0.065], [0.146, 0.07], [0.165, 0.09], [0.195, 0.115], [0.218, 0.14], [0.225, 0.155], [0, 0.155]]);
const abacusG = new THREE.BoxGeometry(0.5, 0.075, 0.5);
const plinthG = new THREE.BoxGeometry(0.5, 0.06, 0.5);
const colStone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.8, envMapIntensity: 0.45 });
for (let k = 0; k < COLS; k++) {
  const t = ARC0 + (ARC1 - ARC0) * k / (COLS - 1), x = Math.sin(t) * RC, z = Math.cos(t) * RC;
  const col = new THREE.Group(); col.position.set(x, 0, z); col.rotation.y = t;
  const parts = [[plinthG, 0.03], [baseG, 0.06], [shaftG, 0.24], [capG, 0.24 + shaftH], [abacusG, 0.24 + shaftH + 0.155 + 0.0375]];
  for (const [g, y] of parts) { const m = new THREE.Mesh(g, colStone); m.position.y = y; m.castShadow = true; m.receiveShadow = true; col.add(m); }
  forum.add(col);
}
const frieze = canvasTex(4096, 256, (x, w, h) => {
  x.drawImage(stoneTex.image, 0, 0, 1024, 256); x.drawImage(stoneTex.image, 1024, 0, 1024, 256); x.drawImage(stoneTex.image, 2048, 0, 1024, 256); x.drawImage(stoneTex.image, 3072, 0, 1024, 256);
  x.font = '400 120px "EB Garamond", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
  const txt = 'PRO · BONO · PUBLICO'; const sp = 34; // Roman capitals, letterspaced, cut into the stone
  const chars = [...txt]; let tw = 0; for (const ch of chars) tw += x.measureText(ch).width + sp; tw -= sp;
  let cx = w / 2 - tw / 2;
  for (const ch of chars) { const cw = x.measureText(ch).width; x.fillStyle = 'rgba(255,255,255,.65)'; x.fillText(ch, cx + cw / 2 + 2, h / 2 + 9); x.fillStyle = '#4a3a26'; x.fillText(ch, cx + cw / 2, h / 2 + 6); cx += cw + sp; }
});
frieze.wrapS = THREE.RepeatWrapping; frieze.repeat.x = -1; // seen from inside the curve
const arcLen = ARC1 - ARC0 + 0.16, arcStart = ARC0 - 0.08;
const band = (r, h, y, mat) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(r, r, h, 160, 1, true, arcStart, arcLen), mat); m.position.y = y; m.castShadow = true; forum.add(m); return m; };
const backStone = new THREE.MeshStandardMaterial({ map: stoneTex, roughness: 0.85, side: THREE.DoubleSide, envMapIntensity: 0.4 });
const top0 = 0.24 + shaftH + 0.155 + 0.075;
band(RC + 0.24, 0.16, top0 + 0.08, backStone);            // architrave, lower fascia
band(RC + 0.26, 0.14, top0 + 0.23, backStone);            // architrave, upper fascia
band(RC + 0.25, 0.04, top0 + 0.32, backStone);            // taenia
band(RC + 0.25, 0.44, top0 + 0.56, new THREE.MeshStandardMaterial({ map: frieze, roughness: 0.85, side: THREE.BackSide, envMapIntensity: 0.4 })); // the inscribed frieze
// dentils under the cornice: small square blocks, one every few centimetres
const dentG = new THREE.BoxGeometry(0.07, 0.07, 0.07), nD = 220;
const dents = new THREE.InstancedMesh(dentG, colStone, nD); const dm = new THREE.Object3D();
for (let i = 0; i < nD; i++) { const t = arcStart + arcLen * (i + 0.5) / nD; dm.position.set(Math.sin(t) * (RC + 0.2), top0 + 0.82, Math.cos(t) * (RC + 0.2)); dm.rotation.y = t; dm.updateMatrix(); dents.setMatrixAt(i, dm.matrix); }
dents.castShadow = true; forum.add(dents);
band(RC + 0.16, 0.06, top0 + 0.9, backStone);             // the cornice's overhang
band(RC + 0.12, 0.1, top0 + 0.98, backStone);

// each work on a pedestal, inscribed with who it is for
function pedestalFace(text) {
  return canvasTex(512, 256, (x, w, h) => {
    x.drawImage(stoneTex.image, 0, 0, w, h);
    x.strokeStyle = 'rgba(120,100,70,.45)'; x.lineWidth = 3; x.strokeRect(22, 22, w - 44, h - 44);
    x.font = '400 54px "EB Garamond", Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle';
    const t = text.toUpperCase().split('').join(' ');
    x.fillStyle = 'rgba(255,255,255,.55)'; x.fillText(t, w / 2 + 1.5, h / 2 + 2.5); x.fillStyle = '#3f3222'; x.fillText(t, w / 2, h / 2 + 1);
  });
}
// cast bronze with a patina: warm metal on the faces, verdigris settling in patches
const bronzeTex = canvasTex(512, 512, (x, w, h) => {
  x.fillStyle = '#9a7442'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 160; i++) { const r = Math.random() * 60 + 20; const g = x.createRadialGradient(0, 0, 0, 0, 0, r); const v = Math.random();
    g.addColorStop(0, v < 0.25 ? 'rgba(92,140,118,.16)' : 'rgba(60,40,20,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    x.save(); x.translate(Math.random() * w, Math.random() * h); x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.restore(); }
  grain(x, w, h, 6);
});
bronzeTex.wrapS = bronzeTex.wrapT = THREE.RepeatWrapping; bronzeTex.repeat.set(0.6, 0.6);
const bronze = new THREE.MeshStandardMaterial({ map: bronzeTex, metalness: 0.9, roughness: 0.3, envMapIntensity: 1.5 });
// jasperware, as on Varro's cameos: a white relief of each work's mark on an Athenian-blue oval, in a white rim, unglazed
const jasperBlue = new THREE.MeshStandardMaterial({ color: 0x0a3a78, roughness: 0.88, envMapIntensity: 0.25 });
const jasperWhite = new THREE.MeshStandardMaterial({ color: 0xf6f2ea, roughness: 0.62, envMapIntensity: 0.5 });
const MEDAL = { rx: 0.62, ry: 0.8, t: 0.12 };
const medalDisc = (() => { const g = new THREE.CylinderGeometry(1, 1, MEDAL.t, 96); g.rotateX(Math.PI / 2); g.scale(MEDAL.rx, MEDAL.ry, 1); return g; })();
const medalRim = (() => { const sh = new THREE.Shape(); sh.absellipse(0, 0, MEDAL.rx + 0.07, MEDAL.ry + 0.07, 0, Math.PI * 2, false); sh.holes.push(ellipse(0, 0, MEDAL.rx - 0.01, MEDAL.ry - 0.01, true));
  const g = new THREE.ExtrudeGeometry(sh, { depth: MEDAL.t + 0.02, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 4, curveSegments: 96 }); g.translate(0, 0, -(MEDAL.t + 0.02) / 2); return g; })();
function cameo(id) {
  const grp = new THREE.Group();
  const disc = new THREE.Mesh(medalDisc, jasperBlue); grp.add(disc);
  const rim = new THREE.Mesh(medalRim, jasperWhite); grp.add(rim);
  // the relief: the mark, thin and softly cut, standing proud of the blue
  const g = MAKERS[id](); g.computeBoundingBox(); const b = g.boundingBox, hgt = b.max.y - b.min.y, wid = b.max.x - b.min.x;
  const k = Math.min(0.92 / hgt, 0.82 / wid);
  const relief = new THREE.Mesh(g, jasperWhite); relief.scale.set(k, k, 0.45 * k); relief.position.set(0, -hgt * k / 2, MEDAL.t / 2 - 0.02); grp.add(relief);
  // a small stand of the same stone holds it upright
  const foot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.3), stone); foot.position.y = -MEDAL.ry - 0.1; grp.add(foot);
  const neck = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.08, 0.16), stone); neck.position.y = -MEDAL.ry - 0.03; grp.add(neck);
  grp.position.y = 0; const out = new THREE.Group(); grp.position.y = MEDAL.ry + 0.14; out.add(grp); return out;
}
// the Roman object that did each work's job, modelled, not generated
const terracotta = new THREE.MeshStandardMaterial({ color: 0xb4643c, roughness: 0.8, envMapIntensity: 0.3 });
const bronzeS = new THREE.MeshStandardMaterial({ color: 0x9a7444, metalness: 0.92, roughness: 0.32, envMapIntensity: 1.4 });
const leather = new THREE.MeshStandardMaterial({ color: 0x7a4a2a, roughness: 0.7, envMapIntensity: 0.4 });
function inscribe(lines, { w = 512, h = 512, size = 70, bg = stoneTex.image, ink = '#3f3222', gap = 1.25 } = {}) {
  return canvasTex(w, h, (x) => {
    if (bg) x.drawImage(bg, 0, 0, w, h); else { x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, w, h); }
    x.font = `400 ${size}px "EB Garamond", Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    lines.forEach((l, k) => { const y = h / 2 + (k - (lines.length - 1) / 2) * size * gap; x.fillStyle = 'rgba(255,255,255,.55)'; x.fillText(l, w / 2 + 2, y + 3); x.fillStyle = ink; x.fillText(l, w / 2, y); });
  });
}
const RELICS = {
  cinna() { // a milestone: Roman roads told the traveller how far was left, as Cinna tells the rider how far the bus is
    const g = new THREE.Group();
    const tex = inscribe(['IMP · CAES', 'VIA · CYPRIA', 'M · P · IV'], { w: 1024, h: 512, size: 64 }); tex.wrapS = THREE.RepeatWrapping; tex.offset.x = 0.25;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.32, 1.25, 64, 1), [new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }), stone, stone]); col.position.y = 0.72; g.add(col);
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.12, 0.78), stone); base.position.y = 0.06; g.add(base);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.31, 0.06, 64), stone); cap.position.y = 1.37; g.add(cap);
    return g;
  },
  ludi() { // a leather ball, panels stitched, resting on a low stone
    const g = new THREE.Group();
    const seams = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#7a4a2a'; x.fillRect(0, 0, w, h); grain(x, w, h, 18);
      x.strokeStyle = 'rgba(40,22,10,.85)'; x.lineWidth = 6; for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(k * w / 6, 0); x.bezierCurveTo(k * w / 6 + 60, h / 3, k * w / 6 - 60, 2 * h / 3, k * w / 6, h); x.stroke(); }
      x.strokeStyle = 'rgba(230,210,170,.6)'; x.lineWidth = 2; x.setLineDash([6, 10]); for (let k = 0; k < 6; k++) { x.beginPath(); x.moveTo(k * w / 6 + 6, 0); x.bezierCurveTo(k * w / 6 + 66, h / 3, k * w / 6 - 54, 2 * h / 3, k * w / 6 + 6, h); x.stroke(); } });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.42, 64, 48), new THREE.MeshStandardMaterial({ map: seams, roughness: 0.65 })); ball.position.y = 0.5; ball.rotation.z = 0.4; g.add(ball);
    const ringBase = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 16, 48), stone); ringBase.rotation.x = Math.PI / 2; ringBase.position.y = 0.06; g.add(ringBase);
    return g;
  },
  aristophanes() { // a tragic mask in terracotta, curved like a face, on a short post
    const g = new THREE.Group();
    const geo = MAKERS.aristophanes(); geo.computeBoundingBox();
    const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) { const x = pos.getX(i); pos.setZ(i, pos.getZ(i) - x * x * 0.7); } geo.computeVertexNormals();
    const mask = new THREE.Mesh(geo, terracotta); mask.scale.setScalar(0.72); mask.position.set(0, 0.42, 0.05); g.add(mask);
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.07, 0.5, 24), stone); post.position.y = 0.25; post.position.z = -0.15; g.add(post);
    return g;
  },
  wiseprint() { // a bronze stamp, signaculum: raised letters to press into clay, with its ring handle
    const g = new THREE.Group();
    const plate = new THREE.Mesh(new THREE.BoxGeometry(1.0, 0.1, 0.36), bronzeS); plate.position.y = 0.12; g.add(plate);
    const letters = inscribe(['WISEPRINT'], { w: 1024, h: 256, size: 150, bg: null, ink: '#2a1c0c' });
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.94, 0.3), new THREE.MeshStandardMaterial({ map: letters, roughness: 0.6, metalness: 0.3, transparent: false })); face.position.set(0, 0.12, 0.181); g.add(face);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 16, 48), bronzeS); handle.position.y = 0.36; g.add(handle);
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.12, 16), bronzeS); stem.position.y = 0.2; g.add(stem);
    const clay = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.06, 0.55), terracotta); clay.position.y = 0.03; g.add(clay);
    g.rotation.x = -0.15; return g;
  },
  plutarch() { // a scroll, half unrolled, the Greek written on it
    const g = new THREE.Group();
    const text = canvasTex(1024, 512, (x, w, h) => { x.fillStyle = '#e9dcb8'; x.fillRect(0, 0, w, h); grain(x, w, h, 14); x.fillStyle = '#3a2a18'; x.font = '400 34px "EB Garamond", serif';
      const ws = 'ΠΛΟΥΤΑΡΧΟΥ ΒΙΟΙ ΠΑΡΑΛΛΗΛΟΙ ΛΟΓΟΣ ΡΙΖΑ ΛΕΞΙΣ ΠΛΟΥΤΟΣ ΑΡΧΗ ΓΛΩΣΣΑ'.split(' ');
      for (let col = 0; col < 3; col++) for (let r = 0; r < 9; r++) x.fillText(ws[(r * 3 + col) % ws.length], 60 + col * 330, 70 + r * 46); });
    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.55, 40, 1), new THREE.MeshStandardMaterial({ map: text, roughness: 0.9, side: THREE.DoubleSide }));
    const sp = sheet.geometry.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i); sp.setZ(i, Math.sin(x * 5) * 0.03); } sheet.geometry.computeVertexNormals();
    sheet.rotation.x = -1.1; sheet.position.set(0, 0.3, 0.05); g.add(sheet);
    const roll = (x) => { const r = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.62, 32), new THREE.MeshStandardMaterial({ color: 0xe2d2a8, roughness: 0.85 })); r.rotation.x = Math.PI / 2; r.rotation.z = 0; r.position.set(x, 0.12, 0); r.rotation.set(Math.PI / 2 - 1.1 + Math.PI / 2, 0, 0); r.rotation.set(0, 0, Math.PI / 2); r.position.set(0, 0.1, 0.25 * Math.sign(x)); return r; };
    const r1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.62, 32), new THREE.MeshStandardMaterial({ color: 0xe2d2a8, roughness: 0.85 })); r1.rotation.z = Math.PI / 2; r1.position.set(-0.56, 0.12, 0); r1.rotation.set(0, 0, Math.PI / 2);
    const r2 = r1.clone(); r2.position.x = 0.56;
    sheet.rotation.set(-Math.PI / 2 + 0.25, 0, 0); sheet.position.set(0, 0.16, 0); g.add(r1, r2);
    for (const r of [r1, r2]) { r.rotation.set(Math.PI / 2, 0, 0); }
    return g;
  },
  augur() { // the augur's crook, the lituus, in bronze, standing in a stone socket
    const g = new THREE.Group();
    const m = new THREE.Mesh(MAKERS.augur(), bronzeS); m.scale.setScalar(0.95); g.add(m);
    const sock = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.12, 32), stone); sock.position.y = 0.06; g.add(sock);
    return g;
  },
  gorgias() { // a Roman oil lamp, lit: the light his father reads the Liturgy by
    const g = new THREE.Group();
    const body = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [0.26, 0], [0.32, 0.06], [0.33, 0.12], [0.28, 0.17], [0.12, 0.19], [0.06, 0.16], [0, 0.16]].map(([a, b]) => new THREE.Vector2(a, b)), 64), terracotta); g.add(body);
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.3, 32), terracotta); nozzle.rotation.z = Math.PI / 2; nozzle.position.set(0.38, 0.09, 0); nozzle.scale.z = 0.8; g.add(nozzle);
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.03, 12, 32, Math.PI * 1.3), terracotta); handle.position.set(-0.34, 0.14, 0); handle.rotation.z = Math.PI * 0.35; g.add(handle);
    const flameTex = canvasTex(128, 256, (x) => { const gr = x.createRadialGradient(64, 170, 4, 64, 150, 90); gr.addColorStop(0, 'rgba(255,250,220,1)'); gr.addColorStop(0.3, 'rgba(255,190,90,.9)'); gr.addColorStop(1, 'rgba(255,140,40,0)'); x.fillStyle = gr; x.beginPath(); x.ellipse(64, 150, 34, 100, 0, 0, Math.PI * 2); x.fill(); }, true);
    const flame = new THREE.Sprite(new THREE.SpriteMaterial({ map: flameTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); flame.scale.set(0.16, 0.32, 1); flame.position.set(0.52, 0.27, 0); g.add(flame);
    const lampLight = new THREE.PointLight(0xffb060, 0.8, 2.5, 2); lampLight.position.set(0.52, 0.3, 0); g.add(lampLight);
    g.position.y = 0.04; g.scale.setScalar(1.25); return g;
  },
};
function relic(id) { const out = new THREE.Group(); out.add(RELICS[id]()); return out; }
const OBJ = params.get('obj') || 'relic';
const ring = new THREE.Group(); scene.add(ring);
ring.position.z = -R;
const PH = 0.62;
const items = WORKS.map((w, i) => {
  const holder = new THREE.Group();
  const a = i * STEP; holder.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
  const face = new THREE.MeshStandardMaterial({ map: pedestalFace(w.for), roughness: 0.85, envMapIntensity: 0.4 });
  const ped = new THREE.Mesh(new THREE.BoxGeometry(1.24, PH - 0.16, 0.86), [stone, stone, stone, stone, face, stone]); ped.position.y = 0.1 + (PH - 0.16) / 2; holder.add(ped);
  const mould = (w, h, d, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stone); m.position.y = y; m.castShadow = true; m.receiveShadow = true; holder.add(m); };
  mould(1.5, 0.06, 1.12, 0.03); mould(1.4, 0.04, 1.02, 0.08);                       // plinth and base moulding
  mould(1.32, 0.03, 0.94, PH - 0.045); mould(1.42, 0.05, 1.04, PH - 0.005); mould(1.5, 0.04, 1.12, PH + 0.04); // the cap, stepping out
  ped.castShadow = true; ped.receiveShadow = true;
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 2.2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.0; holder.add(sh);
  const obj = OBJ === 'cameo' ? cameo(w.id) : relic(w.id); obj.position.y = PH + 0.06; obj.traverse((o) => { o.userData.i = i; if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const spin = new THREE.Group(); spin.position.y = 0; spin.add(obj); holder.add(spin);
  ring.add(holder);
  return { holder, spin, obj };
});

// ---------- statues: who each work serves, carved in marble (statues/<id>.glb) ----------
// A statue that is not made yet keeps its relic, so the forum is never empty.
const marble = new THREE.MeshPhysicalMaterial({ color: 0xf4efe6, roughness: 0.42, clearcoat: 0.15, clearcoatRoughness: 0.5, sheen: 0.3, sheenColor: new THREE.Color(0xfff4e4), envMapIntensity: 0.7 });
const STATUES = [];                                                     // ids whose statues/<id>.glb exists
if (OBJ !== 'cameo') {
  const loader = new GLTFLoader();
  items.forEach((it, i) => {
    if (!STATUES.includes(WORKS[i].id)) return;
    loader.load(`statues/${WORKS[i].id}.glb`, (gltf) => {
      const m = gltf.scene; m.traverse((o) => { if (o.isMesh) { o.material = marble; o.castShadow = true; o.receiveShadow = true; o.userData.i = i; } });
      const box = new THREE.Box3().setFromObject(m), size = box.getSize(new THREE.Vector3());
      const k = 1.35 / size.y; m.scale.setScalar(k);                       // every figure stands 1.35 tall
      const c = box.getCenter(new THREE.Vector3()); m.position.set(-c.x * k, -box.min.y * k, -c.z * k);
      it.obj.clear(); it.obj.add(m);
    }, undefined, () => {});
  });
}

// ---------- choosing a work ----------
const $ = (id) => document.getElementById(id);
const main = document.querySelector('main'), dots = $('dots');
WORKS.forEach((w, i) => { const li = document.createElement('li'), b = document.createElement('button'); b.textContent = w.name; b.onclick = () => go(i); li.appendChild(b); dots.appendChild(li); });
let cur = Math.max(0, WORKS.findIndex((w) => w.id === params.get('work'))), target = -cur * STEP, angle = target;
function go(i, instant) {
  const n = ((i % N) + N) % N, delta = ((n - cur + N + N / 2) % N) - N / 2; // the short way round
  cur = n; target -= Math.round(delta) * STEP;
  if (instant || reduced) angle = target;
  main.classList.add('swap');
  setTimeout(() => { const w = WORKS[cur]; $('name').textContent = w.name; $('line').textContent = w.line; $('num').textContent = ROMAN[cur]; $('enter').href = w.href; $('enter').setAttribute('aria-label', 'Enter ' + w.name); main.classList.remove('swap'); }, reduced ? 0 : 260);
  [...dots.querySelectorAll('button')].forEach((b, k) => b.setAttribute('aria-current', k === cur ? 'true' : 'false'));
  wake();
}
$('prev').onclick = () => go(cur - 1); $('next').onclick = () => go(cur + 1);
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go(cur + 1); if (e.key === 'ArrowLeft') go(cur - 1); if (e.key === 'Enter' && document.activeElement === document.body) location.href = WORKS[cur].href; });
let wheelLock = 0;
addEventListener('wheel', (e) => { const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY; if (Math.abs(d) < 8 || performance.now() < wheelLock) return; wheelLock = performance.now() + 650; go(cur + (d > 0 ? 1 : -1)); }, { passive: true });
let sx = null, sy = 0, moved = false;
canvas.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; moved = false; });
addEventListener('pointerup', (e) => {
  if (sx === null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null;
  if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { go(cur + (dx < 0 ? 1 : -1)); return; }
  if (Math.abs(dx) < 6 && Math.abs(dy) < 6 && e.target === canvas) pick(e);
});
const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
function pick(e) {
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera);
  const hit = ray.intersectObjects(items.map((it) => it.obj))[0]; if (!hit) return;
  const i = hit.object.userData.i; if (i === cur) location.href = WORKS[i].href; else go(i);
}
canvas.addEventListener('pointermove', (e) => {
  ptr.set(e.clientX / innerWidth * 2 - 1, -(e.clientY / innerHeight) * 2 + 1); ray.setFromCamera(ptr, camera);
  canvas.style.cursor = ray.intersectObjects(items.map((it) => it.obj)).length ? 'pointer' : 'default';
  look.tx = ptr.x; look.ty = ptr.y; wake();
});

// ---------- the frame ----------
const look = { x: 0, y: 0, tx: 0, ty: 0 };
function size() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  const portrait = h > w; camera.fov = portrait ? 44 : 30; camera.updateProjectionMatrix();
}
addEventListener('resize', () => { size(); wake(); }); size();

const clock = new THREE.Clock(); let running = false, idleUntil = 0;
function wake() { idleUntil = performance.now() + 4000; if (!running) { running = true; clock.getDelta(); requestAnimationFrame(frame); } }
function frame() {
  const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
  angle += (target - angle) * (reduced ? 1 : 1 - Math.exp(-dt * 4.2));
  ring.rotation.y = angle;
  items.forEach((it, i) => {
    const front = i === cur;
    const s = it.holder.scale.x + ((front ? 0.84 : 0.58) - it.holder.scale.x) * (1 - Math.exp(-dt * 5));
    it.holder.scale.setScalar(s);
    it.holder.rotation.y = -angle; // each faces the room, not the ring
    if (!reduced) it.spin.rotation.y = Math.sin(t * 0.3 + i) * (front ? 0.28 : 0.18);
  });
  look.x += (look.tx - look.x) * 0.05; look.y += (look.ty - look.y) * 0.05;
  const portrait = innerHeight > innerWidth;
  camera.position.set(look.x * 0.35, (portrait ? 1.7 : 1.75) + look.y * 0.2, portrait ? 10.2 : 9.6);
  camera.lookAt(0, portrait ? 0.9 : 0.35, -1);
  // the light walks slowly across, so the facets flash one after another
  const la = reduced ? 0.6 : t * 0.05; // the sun moves a little across the forum
  sun.position.set(-6 + Math.sin(la) * 3, 9, 6);
  if (!reduced) scene.environmentRotation.y = t * 0.08;
  renderer.render(scene, camera);
  if (reduced ? performance.now() < idleUntil : !document.hidden) requestAnimationFrame(frame); else running = false;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
go(cur, true);
wake();
