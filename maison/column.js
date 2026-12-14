// The column: one carved story winding up a column in the forum, a scene for each work.
// Scroll climbs the spiral. Test build: the rider's two relief bands fill the slots.
import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

const WORKS = [
  { id: 'cinna', name: 'Cinna', line: 'Riders see where the bus actually is.', href: '../glass/cinna.html' },
  { id: 'ludi', name: 'Ludi', line: 'Players find a game tonight.', href: 'https://nikolasneofytou.com/work/ludi.html' },
  { id: 'aristophanes', name: 'Aristophanes', line: 'A theatre fills its seats.', href: 'https://nikolasneofytou.com/work/aristophanes.html' },
  { id: 'wiseprint', name: 'Wiseprint', line: 'A print shop takes orders while it prints.', href: 'https://nikolasneofytou.com/work/wiseprint.html' },
  { id: 'plutarch', name: 'Plutarch', line: 'Every reader can look up a Greek word.', href: 'https://nikolasneofytou.com/work/plutarch.html' },
  { id: 'augur', name: 'Augur', line: 'An engineer sees the fault before it comes.', href: 'https://nikolasneofytou.com/work/augur.html' },
  { id: 'gorgias', name: 'Gorgias', line: 'Made for my father.', href: 'https://nikolasneofytou.com/work/gorgias.html' },
];
// each slot is half a turn; a scene image per slot (until each work has its own band, the rider's two alternate)
const SLOT_IMG = ['column/rider-journey.webp', 'column/rider-crowd.webp'];

const canvas = document.getElementById('scene');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); }
catch (e) { document.querySelector('.fallback').hidden = false; throw e; }
const small = innerWidth < 720;
renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.5 : 1.75));
renderer.toneMapping = THREE.NeutralToneMapping;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(small ? 42 : 32, 1, 0.1, 100);
scene.background = new THREE.Color(0xf7f3ea);
scene.fog = new THREE.Fog(0xf7f3ea, 14, 34);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.9;
const sun = new THREE.DirectionalLight(0xfff4e2, 3.0); sun.position.set(-5, 12, 7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 12, bottom: -2, near: 1, far: 40 }); sun.shadow.bias = -0.0004;
scene.add(sun, new THREE.HemisphereLight(0xf7f3ea, 0xd6cdbb, 0.55));

// paving
const pav = document.createElement('canvas'); pav.width = pav.height = 512; { const x = pav.getContext('2d'); x.fillStyle = '#EFE9DC'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(150,130,100,${Math.random() * 0.12})`; const r = Math.random() * 6 + 1; x.fillRect(Math.random() * 512, Math.random() * 512, r, r * 0.4); } x.strokeStyle = 'rgba(120,100,70,.3)'; x.lineWidth = 2; for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(0, k * 128); x.lineTo(512, k * 128); x.stroke(); x.beginPath(); x.moveTo(k * 128, 0); x.lineTo(k * 128, 512); x.stroke(); } }
const pavTex = new THREE.CanvasTexture(pav); pavTex.colorSpace = THREE.SRGBColorSpace; pavTex.wrapS = pavTex.wrapT = THREE.RepeatWrapping; pavTex.repeat.set(10, 10);
const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 96), new THREE.MeshStandardMaterial({ map: pavTex, roughness: 0.92 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

// ---------- the column ----------
const RCOL = 0.9;                       // shaft radius
const SLOTS = WORKS.length;             // one scene per work, each half a turn
const TURN_SLOTS = 2;
const ARC = Math.PI * 2 * RCOL / TURN_SLOTS;   // band length of one slot
const BAND = ARC * 9 / 21;              // band height: the 21:9 relief keeps its proportions
const BASE_H = 1.1;                     // pedestal height
const SHAFT_H = BAND * SLOTS / TURN_SLOTS + BAND;
const stoneMat = new THREE.MeshStandardMaterial({ color: 0xf1ebdf, roughness: 0.75 });
const col = new THREE.Group(); scene.add(col);
// pedestal, torus base, capital, abacus
const box = (w, h, d, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), stoneMat); m.position.y = y; m.castShadow = m.receiveShadow = true; col.add(m); };
box(2.6, 0.12, 2.6, 0.06); box(2.4, BASE_H - 0.3, 2.4, 0.12 + (BASE_H - 0.3) / 2); box(2.6, 0.18, 2.6, BASE_H - 0.09);
const lathe = (pts, y) => { const m = new THREE.Mesh(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 96), stoneMat); m.position.y = y; m.castShadow = m.receiveShadow = true; col.add(m); };
lathe([[0, 0], [1.12, 0], [1.14, 0.06], [1.08, 0.16], [0.98, 0.2], [1.02, 0.26], [0.94, 0.34], [RCOL, 0.4]], BASE_H);
const y0 = BASE_H + 0.4;
lathe([[RCOL, 0], [0.98, 0.12], [1.12, 0.28], [1.16, 0.34]], y0 + SHAFT_H);
box(2.5, 0.3, 2.5, y0 + SHAFT_H + 0.49);
// the shaft core under the band (a hair smaller, so the relief sits on it)
const core = new THREE.Mesh(new THREE.CylinderGeometry(RCOL - 0.01, RCOL - 0.01, SHAFT_H, 96, 1, true), stoneMat); core.position.y = y0 + SHAFT_H / 2; core.receiveShadow = true; col.add(core);

// the spiral band: a ribbon around the shaft, each slot carrying one relief, raised by its own light and shade
const loader = new THREE.TextureLoader();
function slotMaterial(src) {
  const t = loader.load(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const d = loader.load(src);   // the relief's own value as its height: lit tops stand out, shadowed ground sinks
  return new THREE.MeshStandardMaterial({ map: t, bumpMap: d, bumpScale: 2.2, displacementMap: d, displacementScale: 0.035, displacementBias: -0.012, roughness: 0.78, envMapIntensity: 0.5 });
}
const mats = SLOT_IMG.map(slotMaterial);
const U = small ? 160 : 260, V = small ? 40 : 64;
for (let s = 0; s < SLOTS; s++) {
  const g = new THREE.PlaneGeometry(1, 1, U, V), p = g.attributes.position, n = new THREE.Vector3();
  const nor = g.attributes.normal;
  for (let i = 0; i < p.count; i++) {
    const u = p.getX(i) + 0.5, v = p.getY(i) + 0.5;            // 0..1 along and across the band
    const a = (s + u) * Math.PI * 2 / TURN_SLOTS;               // angle around the shaft
    const y = y0 + BAND * 0.5 + (s + u) * BAND / TURN_SLOTS + (v - 0.5) * BAND * 1.0;
    p.setXYZ(i, Math.sin(a) * RCOL, y, Math.cos(a) * RCOL);
    n.set(Math.sin(a), 0, Math.cos(a)); nor.setXYZ(i, n.x, n.y, n.z);
  }
  g.computeTangents?.();
  const m = new THREE.Mesh(g, mats[s % mats.length]); m.castShadow = m.receiveShadow = true; m.userData.slot = s; col.add(m);
}
// ---------- climbing ----------
const $ = (id) => document.getElementById(id);
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
let cur = -1;
function show(i) {
  if (i === cur) return; cur = i; const w = WORKS[i];
  $('num').textContent = ROMAN[i]; $('name').textContent = w.name; $('line').textContent = w.line; $('enter').href = w.href;
}
let target = 0, t = 0;
const climb = () => { const max = document.documentElement.scrollHeight - innerHeight; target = max > 0 ? scrollY / max : 0; };
addEventListener('scroll', climb, { passive: true });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function place() {
  // the camera faces the middle of the current slot and rises with the spiral
  const s = t * (SLOTS - 1);
  const a = (s + 0.5) * Math.PI * 2 / TURN_SLOTS;
  const y = y0 + BAND * 0.5 + (s + 0.5) * BAND / TURN_SLOTS;
  const dist = small ? 4.4 : 4.6;
  camera.position.set(Math.sin(a) * dist, y + 0.35, Math.cos(a) * dist);
  camera.lookAt(Math.sin(a) * 0.2, y + (small ? -0.35 : 0.05), Math.cos(a) * 0.2);
  sun.position.set(camera.position.x - 4, y + 9, camera.position.z + 6); sun.target.position.set(0, y, 0); sun.target.updateMatrixWorld();
  show(Math.min(SLOTS - 1, Math.round(s)));
}
function size() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  // on a wide screen the column stands right of centre and the words sit at the left
  if (w >= 900) camera.setViewOffset(w, h, -w * 0.17, 0, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
addEventListener('resize', size); size(); climb();
function frame() { t += reduce ? target - t : (target - t) * 0.08; place(); renderer.render(scene, camera); requestAnimationFrame(frame); }
t = target; frame();
