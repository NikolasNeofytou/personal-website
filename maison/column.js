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
// The triumph of the Populares, read from the foot of the column to the top: fourteen bands, each half a turn.
// work: which work a band honours (its name and Enter show while it passes); null bands carry the chapter's words.
const CH = {
  need: { kicker: 'The city in need', name: 'For the public good', line: 'Seven works, made for the people who use them.' },
  shop: { kicker: 'The workshop', name: 'Made among them', line: 'Small tools, built for real days.' },
  triumph: { kicker: 'The triumph', name: 'The public, crowned', line: 'Not one man’s victory: everyone’s.' },
};
const STORY = [
  { img: 'need-1', ch: 'need' }, { img: 'need-2', ch: 'need' }, { img: 'workshop', ch: 'shop' },
  { img: 'cinna', work: 0 }, { img: 'ludi', work: 1 }, { img: 'aristophanes', work: 2 }, { img: 'wiseprint', work: 3 },
  { img: 'plutarch', work: 4 }, { img: 'augur', work: 5 }, { img: 'gorgias', work: 6 },
  { img: 'triumph-1', ch: 'triumph' }, { img: 'triumph-2', ch: 'triumph' }, { img: 'triumph-3', ch: 'triumph' }, { img: 'crown', ch: 'triumph' },
];
// until a band is carved, the rider's two test bands stand in for it
const MADE = new Set(STORY.map((b) => b.img));
const GLAZE = new URLSearchParams(location.search).get('glaze') || 'clear';   // clear | azure | circuit | classical | jasper | tinted | glass | silicon | stone
// the riders' band exists in every glaze; the whole column exists in glass on silicon
const GLAZED = ['circuit', 'azure', 'clear'].includes(GLAZE) ? MADE : new Set(['cinna']);
const TAKE = new URLSearchParams(location.search).get('take') || 'b';   // the riders' band in the dense Trajan manner: a | b | none
const bandSrc = (b, s) => (GLAZE === 'clear' && b.img === 'cinna' && TAKE !== 'none') ? `column/cinna-clear-${TAKE}.webp` : (GLAZE !== 'stone' && GLAZED.has(b.img)) ? `column/${b.img}-${GLAZE}.webp` : MADE.has(b.img) ? `column/${b.img}.webp` : (s % 2 ? 'column/rider-crowd.webp' : 'column/rider-journey.webp');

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
{ const c = document.createElement('canvas'); c.width = 4; c.height = 512; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 512);
  g.addColorStop(0, '#9FB8D6'); g.addColorStop(0.45, '#E9E2D2'); g.addColorStop(1, '#F7EBD6'); x.fillStyle = g; x.fillRect(0, 0, 4, 512);
  const sky = new THREE.CanvasTexture(c); sky.colorSpace = THREE.SRGBColorSpace; scene.background = sky; }
scene.fog = new THREE.Fog(0xefe4d0, 14, 34);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.03).texture;
scene.environmentIntensity = 0.9;
const sun = new THREE.DirectionalLight(0xffe3bd, 3.3);   // late sun, low and warm, as in picture C sun.position.set(-5, 12, 7); sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 12, bottom: -2, near: 1, far: 40 }); sun.shadow.bias = -0.0004;
scene.add(sun, new THREE.HemisphereLight(0xf7f3ea, 0xd6cdbb, 0.55));

// paving
const pav = document.createElement('canvas'); pav.width = pav.height = 512; { const x = pav.getContext('2d'); x.fillStyle = '#EFE9DC'; x.fillRect(0, 0, 512, 512); for (let i = 0; i < 1400; i++) { x.fillStyle = `rgba(150,130,100,${Math.random() * 0.12})`; const r = Math.random() * 6 + 1; x.fillRect(Math.random() * 512, Math.random() * 512, r, r * 0.4); } x.strokeStyle = 'rgba(120,100,70,.3)'; x.lineWidth = 2; for (let k = 0; k <= 4; k++) { x.beginPath(); x.moveTo(0, k * 128); x.lineTo(512, k * 128); x.stroke(); x.beginPath(); x.moveTo(k * 128, 0); x.lineTo(k * 128, 512); x.stroke(); } }
const pavTex = new THREE.CanvasTexture(pav); pavTex.colorSpace = THREE.SRGBColorSpace; pavTex.wrapS = pavTex.wrapT = THREE.RepeatWrapping; pavTex.repeat.set(10, 10);
const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 96), new THREE.MeshStandardMaterial({ map: pavTex, roughness: 0.92 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);

// ---------- the column ----------
const RCOL = 0.9;                       // shaft radius
const SLOTS = STORY.length;             // one band of the story per half turn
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
const CLEAR = GLAZE === 'clear';
const core = new THREE.Mesh(new THREE.CylinderGeometry(RCOL - 0.05, RCOL - 0.05, SHAFT_H, 96, 1, true), stoneMat); core.position.y = y0 + SHAFT_H / 2; core.receiveShadow = true; if (!CLEAR) col.add(core);

// the spiral band: a ribbon around the shaft, each slot carrying one relief, raised by its own light and shade
const loader = new THREE.TextureLoader();
function slotMaterial(src) {
  const t = loader.load(src); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const d = loader.load(src);   // the relief's own value as its height: lit tops stand out, shadowed ground sinks
  // a glazed band (Varro's jasper) takes a wet clear coat; bare stone stays matte;
  // glass is polished to a mirror coat, silicon is half metal with a thin-film sheen
  const m = /-(classical|jasper|tinted|glass|silicon|circuit|azure|clear)[-.]/.exec(src), kind = m ? m[1] : 'stone';
  const base = { map: t, bumpMap: d, bumpScale: 2.2, displacementMap: d, displacementScale: 0.035, displacementBias: -0.012 };
  const finish = {
    stone:   { roughness: 0.78, envMapIntensity: 0.5 },
    glass:   { roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.3, specularIntensity: 1 },
    silicon: { roughness: 0.22, metalness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.08, iridescence: 0.6, iridescenceIOR: 1.6, iridescenceThicknessRange: [180, 520], envMapIntensity: 1.2 },
    // clear glass: the silicon ground is gone, only the frosted figures and a faint body remain, so you see through the column
    clear:   { roughness: 0.08, clearcoat: 1, clearcoatRoughness: 0.03, envMapIntensity: 1.4, transparent: true, side: THREE.DoubleSide, depthWrite: false, iridescence: 0.2 },
    azure:   { roughness: 0.2, metalness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.25, envMapIntensity: 1.1 },
    circuit: { roughness: 0.2, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.05, iridescence: 0.3, envMapIntensity: 1.2 },
  }[kind] || { roughness: 0.42, clearcoat: 0.8, clearcoatRoughness: 0.22, envMapIntensity: 0.9 };
  return new THREE.MeshPhysicalMaterial({ ...base, ...finish });
}
const matCache = new Map();
const matFor = (src) => { if (!matCache.has(src)) matCache.set(src, slotMaterial(src)); return matCache.get(src); };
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
  const mat = matFor(bandSrc(STORY[s], s));
  if (CLEAR) {
    // clear glass: the far side of the spiral shows through, but faintly, so the scene in front stays the one you read
    const front = mat.clone(); front.side = THREE.FrontSide;
    const back = mat.clone(); back.side = THREE.BackSide; back.opacity = 0.16;
    const mb = new THREE.Mesh(g, back); mb.renderOrder = 0; col.add(mb);
    const mf = new THREE.Mesh(g, front); mf.renderOrder = 1; mf.castShadow = true; mf.userData.slot = s; col.add(mf);
  } else {
    const m = new THREE.Mesh(g, mat); m.castShadow = m.receiveShadow = true; m.userData.slot = s; col.add(m);
  }
}
// where one band meets the next, a carved pilaster closes the scene, as the column's sculptors framed theirs
for (let k = 0; k <= SLOTS; k++) {
  const ang = k * Math.PI * 2 / TURN_SLOTS, y = y0 + BAND * 0.5 + k * BAND / TURN_SLOTS;
  const pil = new THREE.Mesh(new THREE.BoxGeometry(0.06, BAND * 0.86, 0.03), stoneMat);
  pil.position.set(Math.sin(ang) * (RCOL + 0.012), y, Math.cos(ang) * (RCOL + 0.012)); pil.rotation.y = ang;
  pil.castShadow = pil.receiveShadow = true; col.add(pil);
}

// ---------- climbing ----------
const $ = (id) => document.getElementById(id);
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
let cur = -1;
const pane = document.querySelector('main');
function show(i) {
  if (i === cur) return; cur = i; const b = STORY[i];
  pane.classList.add('slide'); requestAnimationFrame(() => requestAnimationFrame(() => pane.classList.remove('slide')));
  const enter = $('enter'), count = document.querySelector('.count');
  if (b.work != null) {
    const w = WORKS[b.work];
    count.innerHTML = `<span id="num">${ROMAN[b.work]}</span> <i>of</i> VII · <i>for the public good</i>`;
    $('name').textContent = w.name; $('line').textContent = w.line; enter.href = w.href; enter.hidden = false;
  } else {
    const c = CH[b.ch]; count.innerHTML = `<i>${c.kicker}</i>`;
    $('name').textContent = c.name; $('line').textContent = c.line; enter.hidden = true;
  }
}
let target = 0, t = 0;
const climb = () => { const max = document.documentElement.scrollHeight - innerHeight; target = max > 0 ? scrollY / max : 0; };
addEventListener('scroll', climb, { passive: true });
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
function place() {
  // the camera faces the middle of the current slot and rises with the spiral
  // the column turns under the reader, so the story unrolls past; the eye rises with the spiral
  // each scene dwells in front of the reader, then the column turns on to the next
  const raw = t * (SLOTS - 1), k = Math.floor(raw), f = raw - k;
  // close up, the column turns steadily, so each scene pans past like a frieze read from left to right
  const s = Math.min(SLOTS - 1, k + f);
  col.rotation.y = -(s + 0.5) * Math.PI * 2 / TURN_SLOTS;
  const y = y0 + BAND * 0.5 + (s + 0.5) * BAND / TURN_SLOTS;
  const dist = small ? 3.1 : 2.75;   // close: a scene fills the view, so its detail has room
  camera.position.set(0, y + 0.22, dist);
  camera.lookAt(0, y + (small ? -0.3 : 0.08), 0.2);
  sun.position.set(-7, y + 4.5, 5); sun.target.position.set(0, y, 0); sun.target.updateMatrixWorld();
  show(Math.min(SLOTS - 1, Math.round(s)));
}
function size() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  // on a wide screen the column stands right of centre and the words sit at the left
  if (w >= 900) camera.setViewOffset(w, h, -w * 0.17, 0, w, h); else camera.clearViewOffset();
  camera.updateProjectionMatrix();
}
addEventListener('resize', size); size();
{ const at = +new URLSearchParams(location.search).get('at'); if (at) { const max = document.documentElement.scrollHeight - innerHeight; scrollTo(0, max * at / (SLOTS - 1)); } }
climb();
function frame() { t += reduce ? target - t : (target - t) * 0.1; place(); renderer.render(scene, camera); requestAnimationFrame(frame); }
t = target; frame();
