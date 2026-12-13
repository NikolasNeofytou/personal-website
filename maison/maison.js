// The treasury: seven works as cut-glass objects on velvet, one light moving over them.
import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

const WORKS = [
  { id: 'cinna', name: 'Cinna', line: 'Riders see where the bus actually is.', href: '../glass/cinna.html', tint: 0x2fa3a0 },
  { id: 'ludi', name: 'Ludi', line: 'Players book a pitch; owners get a calendar.', href: '../work/ludi.html', tint: 0x2f6fb0 },
  { id: 'aristophanes', name: 'Aristophanes', line: 'A theatre company runs its production in it.', href: '../work/aristophanes.html', tint: 0x9a2a2e },
  { id: 'wiseprint', name: 'Wiseprint', line: 'A print shop prices every job at its counter.', href: '../work/wiseprint.html', tint: 0x8d8f99 },
  { id: 'plutarch', name: 'Plutarch', line: 'Anyone looking up a Greek word, free.', href: '../work/plutarch.html', tint: 0x2b5478 },
  { id: 'augur', name: 'Augur', line: 'An engineer’s relay that knows where it is.', href: '../work/augur.html', tint: 0xe0664a },
  { id: 'gorgias', name: 'Gorgias', line: 'For my father, to follow the Sunday Liturgy.', href: '../work/gorgias.html', tint: 0x3e8a5e },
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
  for (const k of ['position', 'normal']) {
    const x = A.getAttribute(k).array, y = B.getAttribute(k).array, z = new Float32Array(x.length + y.length);
    z.set(x); z.set(y, x.length); g.setAttribute(k, new THREE.BufferAttribute(z, 3));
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
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.2;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(small ? 40 : 30, 1, 0.1, 100);

// velvet: a deep garnet that falls to black at the edges
function velvet() {
  const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
  const g = x.createRadialGradient(512, 430, 40, 512, 520, 720);
  g.addColorStop(0, '#5a1219'); g.addColorStop(0.45, '#2a080c'); g.addColorStop(1, '#070102');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  const img = x.getImageData(0, 0, 1024, 1024), d = img.data; // the pile of the cloth
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 7; d[i] += n; d[i + 1] += n * 0.4; d[i + 2] += n * 0.4; }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
scene.background = velvet();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 1.5;
// the velvet wall behind, with a pool of warm light on it: what the glass refracts (opaque, so the glass sees it)
function wallTex() {
  const c = document.createElement('canvas'); c.width = 2048; c.height = 1024; const x = c.getContext('2d');
  x.fillStyle = '#14040a'; x.fillRect(0, 0, 2048, 1024);
  let g = x.createRadialGradient(1024, 760, 0, 1024, 760, 640);
  g.addColorStop(0, '#f3c39a'); g.addColorStop(0.08, '#c0503f'); g.addColorStop(0.3, '#6a121c'); g.addColorStop(0.7, '#260610'); g.addColorStop(1, 'rgba(20,4,10,0)');
  x.fillStyle = g; x.fillRect(0, 0, 2048, 1024);
  g = x.createLinearGradient(0, 820, 0, 1024); g.addColorStop(0, 'rgba(36,5,11,0)'); g.addColorStop(1, '#24050b');
  x.fillStyle = g; x.fillRect(0, 820, 2048, 204);
  const img = x.getImageData(0, 0, 2048, 1024), d = img.data;
  for (let i = 0; i < d.length; i += 4) { const n = (Math.random() - 0.5) * 6; d[i] += n; d[i + 1] += n * 0.5; d[i + 2] += n * 0.5; }
  x.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}
const wall = new THREE.Mesh(new THREE.PlaneGeometry(36, 18), new THREE.MeshBasicMaterial({ map: wallTex() }));
wall.position.set(0, 4.2, -9); scene.add(wall);
function floorTex() {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
  const g = x.createRadialGradient(512, 512, 0, 512, 512, 512);
  g.addColorStop(0, '#4a0d14'); g.addColorStop(0.35, '#2a060c'); g.addColorStop(1, '#0a0204');
  x.fillStyle = g; x.fillRect(0, 0, 1024, 1024);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

const key = new THREE.SpotLight(0xfff1dc, 60, 30, 0.42, 0.6, 1.4); // the one light
key.position.set(-4, 6, 5); scene.add(key); scene.add(key.target);
scene.add(new THREE.AmbientLight(0x4a1418, 0.6));

// the floor: velvet catching a little light
const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 96), new THREE.MeshBasicMaterial({ map: floorTex() }));
floor.rotation.x = -Math.PI / 2; floor.position.set(0, -0.06, -2); scene.add(floor);

function contactShadow() {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
const shadowTex = contactShadow();
const gold = new THREE.MeshPhysicalMaterial({ color: 0xc9a45c, metalness: 1, roughness: 0.28, clearcoat: 0.4 });

const ring = new THREE.Group(); scene.add(ring);
const N = WORKS.length, R = small ? 2.6 : 3.4, STEP = Math.PI * 2 / N;
ring.position.z = -R;
const items = WORKS.map((w, i) => {
  const holder = new THREE.Group();
  const a = i * STEP; holder.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.68, 0.12, 64), gold); plinth.position.y = 0.0; holder.add(plinth);
  const sh = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 2.2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = -0.05; holder.add(sh);
  const tint = new THREE.Color(w.tint);
  const glass = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(0xffffff).lerp(tint, 0.18), transmission: 1, thickness: 0.9, roughness: 0.02, ior: 1.6,
    dispersion: 4, attenuationColor: tint, attenuationDistance: 1.1, specularIntensity: 1, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 2.2,
  });
  const obj = new THREE.Mesh(MAKERS[w.id](), glass); obj.position.y = 0.08; obj.userData.i = i;
  const spin = new THREE.Group(); spin.add(obj); holder.add(spin);
  ring.add(holder);
  return { holder, spin, obj };
});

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
    const s = it.holder.scale.x + ((front ? 0.92 : 0.6) - it.holder.scale.x) * (1 - Math.exp(-dt * 5));
    it.holder.scale.setScalar(s);
    it.holder.rotation.y = -angle; // each faces the room, not the ring
    if (!reduced) it.spin.rotation.y = Math.sin(t * 0.35 + i) * (front ? 0.55 : 0.25);
  });
  look.x += (look.tx - look.x) * 0.05; look.y += (look.ty - look.y) * 0.05;
  const portrait = innerHeight > innerWidth;
  camera.position.set(look.x * 0.35, (portrait ? 1.0 : 0.9) + look.y * 0.2, portrait ? 8.6 : 7.4);
  camera.lookAt(0, portrait ? 0.15 : 0.35, -0.6);
  // the light walks slowly across, so the facets flash one after another
  const la = reduced ? 0.6 : t * 0.22;
  key.position.set(Math.cos(la) * 5, 6, 3 + Math.sin(la) * 3);
  if (!reduced) scene.environmentRotation.y = t * 0.08;
  renderer.render(scene, camera);
  if (reduced ? performance.now() < idleUntil : !document.hidden) requestAnimationFrame(frame); else running = false;
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) wake(); });
go(cur, true);
wake();
