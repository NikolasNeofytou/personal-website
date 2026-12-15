// The flux: a river of Athenian-blue matter on cream that never stops moving. At each work part of the current
// pours together into that work's mark, holds while its line is read, then lets go and flows on to the next.
// After his flowing-water board (apelles studies/2026-12-15-flowing-water-sites): he kept Symphony of Vines, OceanX,
// Igloo, David Li's fluid and Lusion, and dropped every literal picture of water. The flow lives in the material.
// ?work=<id> starts at a work, ?n=<particles>, ?hold=<seconds>.
import * as THREE from 'three';

const WORKS = [
  { id: 'cinna', for: 'For riders', name: 'Cinna', line: 'Riders see where the bus actually is.', href: '../glass/cinna.html' },
  { id: 'ludi', for: 'For players', name: 'Ludi', line: 'Players book a pitch; owners get a calendar.', href: '../work/ludi.html' },
  { id: 'aristophanes', for: 'For a theatre', name: 'Aristophanes', line: 'A theatre company runs its production in it.', href: '../work/aristophanes.html' },
  { id: 'wiseprint', for: 'For a print shop', name: 'Wiseprint', line: 'A print shop prices every job at its counter.', href: '../work/wiseprint.html' },
  { id: 'plutarch', for: 'For every reader', name: 'Plutarch', line: 'Anyone looking up a Greek word, free.', href: '../work/plutarch.html' },
  { id: 'augur', for: 'For an engineer', name: 'Augur', line: 'An engineer’s relay that knows where it is.', href: '../work/augur.html' },
  { id: 'gorgias', for: 'For my father', name: 'Gorgias', line: 'For my father, to follow the Sunday Liturgy.', href: '../work/gorgias.html' },
];

// ---------- the marks, drawn in mark units (base at y=0, about 1.5 tall), y up ----------
const MARKS = {
  cinna(x) { x.beginPath(); archP(x, 1.3, 0.75, 0.65); archP(x, 0.46, 0.42, 0.23); x.fill('evenodd'); },
  ludi(x) { x.beginPath(); polyP(x, [[-0.78, 0], [0.78, 0], [0, 1.55]]); polyP(x, [[-0.15, 0.12], [0.15, 0.12], [0, 0.62]]); x.fill('evenodd'); },
  aristophanes(x) {
    x.beginPath(); x.moveTo(0, 0); x.bezierCurveTo(0.34, 0, 0.52, 0.32, 0.56, 0.7); x.bezierCurveTo(0.6, 1.12, 0.46, 1.42, 0, 1.46);
    x.bezierCurveTo(-0.46, 1.42, -0.6, 1.12, -0.56, 0.7); x.bezierCurveTo(-0.52, 0.32, -0.34, 0, 0, 0); x.closePath();
    for (const ex of [-0.22, 0.22]) { x.moveTo(ex - 0.17, 0.92); x.quadraticCurveTo(ex, 1.06, ex + 0.17, 0.95); x.quadraticCurveTo(ex, 0.86, ex - 0.17, 0.92); x.closePath(); }
    x.moveTo(0.12, 0.36); x.ellipse(0, 0.36, 0.12, 0.09, 0, 0, Math.PI * 2); x.fill('evenodd');
  },
  wiseprint(x) { x.beginPath(); polyP(x, [[-0.85, 1.2], [-0.6, 1.2], [-0.38, 0.38], [-0.12, 1.2], [0.12, 1.2], [0.38, 0.38], [0.6, 1.2], [0.85, 1.2], [0.5, 0], [0.26, 0], [0, 0.78], [-0.26, 0], [-0.5, 0]]); x.fill(); },
  plutarch(x) { x.beginPath(); polyP(x, [[-0.8, 1.35], [0.8, 1.35], [0.8, 1.1], [0.55, 1.1], [0.55, 0], [0.25, 0], [0.25, 1.1], [-0.25, 1.1], [-0.25, 0], [-0.55, 0], [-0.55, 1.1], [-0.8, 1.1]]); x.fill(); },
  augur(x) {
    x.beginPath(); x.moveTo(0.18, 0); x.lineTo(0.18, 0.95);
    for (let i = 1; i <= 120; i++) { const t = i / 120, a = t * Math.PI * 2.6, r = 0.36 * (1 - t * 0.78); x.lineTo(0.18 - 0.36 + r * Math.cos(a), 0.95 + r * Math.sin(a)); }
    x.lineWidth = 0.17; x.lineCap = 'round'; x.lineJoin = 'round'; x.stroke();
  },
  gorgias(x) {
    x.beginPath(); x.arc(0, 0.72, 0.6, 0, Math.PI * 2); x.lineWidth = 0.2; x.stroke();
    const c = 0.12, a = 0.36; x.beginPath();
    polyP(x, [[-c, a], [c, a], [c, c], [a, c], [a, -c], [c, -c], [c, -a], [-c, -a], [-c, -c], [-a, -c], [-a, c], [-c, c]].map(([u, v]) => [u, v + 0.65])); x.fill();
  },
};
function archP(x, w, h, r) { x.moveTo(-w / 2, 0); x.lineTo(w / 2, 0); x.lineTo(w / 2, h); x.arc(0, h, r, 0, Math.PI, false); x.lineTo(-w / 2, 0); x.closePath(); }
function polyP(x, pts) { pts.forEach(([u, v], i) => (i ? x.lineTo(u, v) : x.moveTo(u, v))); x.closePath(); }

// Rasterise a mark and return the filled points (mark units, centred on its box), plus how far each is from an edge.
function markPoints(id) {
  const S = 220, W = 420, H = 420, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d'); x.fillStyle = x.strokeStyle = '#000';
  x.setTransform(S, 0, 0, -S, W / 2, H - 40); MARKS[id](x);
  const d = x.getImageData(0, 0, W, H).data, on = (i, j) => i >= 0 && j >= 0 && i < W && j < H && d[(j * W + i) * 4 + 3] > 127;
  const pts = []; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) if (on(i, j)) {
    const u = (i - W / 2) / S, v = (H - 40 - j) / S;
    let edge = 0; for (const [di, dj] of [[3, 0], [-3, 0], [0, 3], [0, -3]]) if (!on(i + di, j + dj)) edge = 1;
    pts.push(u, v, edge); x0 = Math.min(x0, u); x1 = Math.max(x1, u); y0 = Math.min(y0, v); y1 = Math.max(y1, v);
  }
  const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
  for (let k = 0; k < pts.length; k += 3) { pts[k] -= cx; pts[k + 1] -= cy; }
  return { pts, h: y1 - y0, w: x1 - x0 };
}

// ---------- set up ----------
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width:700px)').matches;
const N = Math.min(60000, +params.get('n') || (phone ? 16000 : 42000));
const FORM = Math.floor(N * 0.62);                        // how many leave the current to make the mark
const T = { flow: 3.2, gather: 3.0, hold: +params.get('hold') || 7.5, release: 1.6 };

const canvas = document.getElementById('c');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setClearColor(0xF7F3EA, 1);
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 50);
let viewW = 6, viewH = 4;
function resize() {
  const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
  camera.position.set(0, 0.35, 7.2); camera.lookAt(0, 0, 0); camera.updateProjectionMatrix();
  viewH = 2 * 7.2 * Math.tan(THREE.MathUtils.degToRad(17)); viewW = viewH * camera.aspect;
}
resize(); addEventListener('resize', resize);

// particle state
const P = new Float32Array(N * 3), V = new Float32Array(N * 3), TG = new Float32Array(N * 3), SEED = new Float32Array(N);
const pos = new THREE.BufferAttribute(P, 3); pos.setUsage(THREE.DynamicDrawUsage);
const geo = new THREE.BufferGeometry(); geo.setAttribute('position', pos);
geo.setAttribute('seed', new THREE.BufferAttribute(SEED, 1));
const bandHalf = () => Math.max(0.55, viewH * 0.17);
const bandY = (x, t) => 0.32 * Math.sin(x * 0.55 + t * 0.12) + 0.12 * Math.sin(x * 1.3 - t * 0.2) - 0.05 * viewH;
for (let i = 0; i < N; i++) {
  const r = Math.random, x = (r() - 0.5) * (viewW + 3);
  P[i * 3] = x; P[i * 3 + 1] = bandY(x, 0) + (r() + r() - 1) * bandHalf(); P[i * 3 + 2] = (r() - 0.6) * 2.4;
  SEED[i] = r();
}

const mat = new THREE.ShaderMaterial({
  uniforms: { uSize: { value: 0.05 }, uScale: { value: 1 } },
  vertexShader: `
    attribute float seed; uniform float uSize, uScale; varying float vSeed, vFog;
    void main(){ vec4 mv = modelViewMatrix * vec4(position,1.0); vSeed = seed;
      vFog = smoothstep(7.0, 10.5, -mv.z);
      gl_PointSize = uSize * (0.75 + 0.5*seed) * uScale / -mv.z; gl_Position = projectionMatrix * mv; }`,
  fragmentShader: `
    varying float vSeed, vFog;
    void main(){ vec2 c = gl_PointCoord*2.0-1.0; c.y = -c.y; float r2 = dot(c,c); if (r2 > 1.0) discard;
      vec3 n = vec3(c, sqrt(1.0-r2)); vec3 L = normalize(vec3(-0.45,0.65,0.62));
      float dif = max(dot(n,L),0.0), spec = pow(max(dot(reflect(-L,n),vec3(0,0,1)),0.0), 28.0);
      vec3 blue = mix(vec3(0.051,0.369,0.686), vec3(0.04,0.3,0.6), vSeed*0.6);
      vec3 col = blue*(0.48+0.72*dif) + vec3(0.55,0.7,0.95)*spec*0.55;
      col *= 0.82 + 0.18*n.z;                                   // a touch of contact shade at the rim
      col = mix(col, vec3(0.969,0.953,0.918), vFog*0.55);
      gl_FragColor = vec4(col,1.0); }`,
});
const points = new THREE.Points(geo, mat); points.frustumCulled = false; scene.add(points);
function sizeUniform() { mat.uniforms.uScale.value = renderer.getPixelRatio() * innerHeight * 0.9; mat.uniforms.uSize.value = phone ? 0.06 : 0.044; }
sizeUniform(); addEventListener('resize', sizeUniform);

// ---------- the marks as targets ----------
const cache = {};
function setTargets(id) {
  const m = cache[id] || (cache[id] = markPoints(id));
  const k = Math.min(viewH * 0.46 / m.h, viewW * 0.62 / m.w), cx = phone ? 0 : viewW * 0.12, cy = phone ? viewH * 0.1 : viewH * 0.04;
  const n = m.pts.length / 3;
  for (let i = 0; i < FORM; i++) {
    const j = ((i * 7919) % n) * 3, jit = 0.6 / 220;
    TG[i * 3] = cx + (m.pts[j] + (Math.random() - 0.5) * jit) * k;
    TG[i * 3 + 1] = cy + (m.pts[j + 1] + (Math.random() - 0.5) * jit) * k;
    TG[i * 3 + 2] = (Math.random() - 0.5) * (m.pts[j + 2] ? 0.18 : 0.34);   // a slab, thinner at its edges
  }
}

// ---------- the story ----------
const ui = { work: document.getElementById('work'), motto: document.getElementById('motto'), nav: document.getElementById('nav') };
WORKS.forEach((w, i) => { const b = document.createElement('button'); b.textContent = w.name; b.onclick = () => go(i); ui.nav.appendChild(b); });
let idx = Math.max(0, WORKS.findIndex((w) => w.id === params.get('work')));
let phase = params.get('work') ? 'gather' : 'intro', phaseT = 0, pull = 0;
function show(i) {
  const w = WORKS[i];
  ui.work.querySelector('.for').textContent = w.for; ui.work.querySelector('h2').textContent = w.name;
  ui.work.querySelector('p').textContent = w.line; ui.work.querySelector('a').href = w.href;
  [...ui.nav.children].forEach((b, k) => b.classList.toggle('on', k === i));
}
function go(i) { if (i === idx && (phase === 'gather' || phase === 'hold')) return; idx = i; ui.work.classList.remove('on'); phase = 'release-to'; phaseT = 0; }
setTargets(WORKS[idx].id); show(idx);
if (phase !== 'intro') ui.motto.style.opacity = 0;

// pointer stirs the matter
const ptr = { x: 1e9, y: 1e9, vx: 0, vy: 0, on: false };
function toWorld(e) { return [(e.clientX / innerWidth - 0.5) * viewW, -(e.clientY / innerHeight - 0.5) * viewH + 0.35 * 0]; }
addEventListener('pointermove', (e) => { const [x, y] = toWorld(e); if (ptr.on) { ptr.vx = (x - ptr.x) * 60; ptr.vy = (y - ptr.y) * 60; } ptr.x = x; ptr.y = y; ptr.on = true; });
addEventListener('pointerleave', () => { ptr.on = false; ptr.x = 1e9; });
canvas.addEventListener('click', (e) => {
  if (phase !== 'hold') return; const [x, y] = toWorld(e);
  const cx = phone ? 0 : viewW * 0.12, cy = phone ? viewH * 0.1 : viewH * 0.04;
  if (Math.abs(x - cx) < viewW * 0.2 && Math.abs(y - cy) < viewH * 0.26) location.href = WORKS[idx].href;
});
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go((idx + 1) % WORKS.length); if (e.key === 'ArrowLeft') go((idx + WORKS.length - 1) % WORKS.length); });

// ---------- the step ----------
function step(dt, t) {
  phaseT += dt;
  if (phase === 'intro' && phaseT > T.flow + 1.5) { phase = 'gather'; phaseT = 0; ui.motto.style.opacity = 0; }
  else if (phase === 'gather' && phaseT > T.gather) { phase = 'hold'; phaseT = 0; }
  else if (phase === 'hold' && phaseT > T.hold) { idx = (idx + 1) % WORKS.length; phase = 'release-to'; phaseT = 0; ui.work.classList.remove('on'); }
  else if (phase === 'release-to' && phaseT > T.release) { setTargets(WORKS[idx].id); show(idx); phase = 'flow'; phaseT = 0; }
  else if (phase === 'flow' && phaseT > T.flow) { phase = 'gather'; phaseT = 0; }
  if (phase === 'hold' && phaseT > 0.2 && !ui.work.classList.contains('on')) ui.work.classList.add('on');
  if (phase === 'release-to' && phaseT < dt * 1.5) { for (let i = 0; i < FORM; i++) { V[i * 3] += 0.6 + Math.random() * 0.9; V[i * 3 + 1] += (Math.random() - 0.5) * 0.8; } }
  const want = phase === 'gather' ? Math.min(1, phaseT / T.gather) : phase === 'hold' ? 1 : 0;
  pull += (want - pull) * Math.min(1, dt * 3);

  const half = bandHalf(), span = viewW / 2 + 1.6, drift = 0.42, k = 9 * pull * pull, damp = Math.exp(-dt * (1.6 + 4 * pull));
  const pr = 0.55, pr2 = pr * pr;
  for (let i = 0; i < N; i++) {
    const a = i * 3; let x = P[a], y = P[a + 1], z = P[a + 2], vx = V[a], vy = V[a + 1], vz = V[a + 2];
    const s = SEED[i], former = i < FORM && pull > 0.002;
    // the current: drift downstream, curling eddies (a cheap divergence-free field from a sine stream function)
    const ph = t * 0.35 + s * 0.3;
    const fx = drift * (0.75 + 0.5 * s) + 0.32 * Math.cos(y * 2.1 + ph) * Math.sin(x * 1.3 - ph * 0.7);
    const fy = 0.32 * 1.3 / 2.1 * Math.sin(y * 2.1 + ph) * Math.cos(x * 1.3 - ph * 0.7) * -1 + 0.08 * Math.sin(z * 2 + x + t * 0.5);
    const fz = 0.12 * Math.sin(x * 0.9 + y * 1.7 + t * 0.4 + s * 6);
    const by = bandY(x, t), off = y - by, outside = Math.abs(off) - half * (0.7 + 0.45 * s);
    let ax = (fx - vx) * 1.4, ay = (fy - vy) * 1.4 - (outside > 0 ? Math.sign(off) * outside * 3.5 : 0), az = (fz - vz) * 1.4 - (z > 0.9 ? (z - 0.9) * 3 : z < -2 ? (z + 2) * 3 : 0);
    if (former) {
      const w = 1 - pull;                                     // the current loosens its hold as the mark takes them
      ax = ax * w + (TG[a] + 0.012 * Math.sin(t * 1.3 + s * 40) - x) * k;
      ay = ay * w + (TG[a + 1] + 0.012 * Math.cos(t * 1.1 + s * 30) - y) * k;
      az = az * w + (TG[a + 2] - z) * k;
    }
    if (ptr.on) {
      const dx = x - ptr.x, dy = y - ptr.y, d2 = dx * dx + dy * dy;
      if (d2 < pr2) { const f = (1 - d2 / pr2) * 14; ax += dx * f + ptr.vx * 0.5 * (1 - d2 / pr2); ay += dy * f + ptr.vy * 0.5 * (1 - d2 / pr2); az += f * 0.15; }
    }
    vx = (vx + ax * dt) * damp; vy = (vy + ay * dt) * damp; vz = (vz + az * dt) * damp;
    x += vx * dt; y += vy * dt; z += vz * dt;
    if (x > span) { x -= 2 * span; y = bandY(x, t) + (Math.random() + Math.random() - 1) * half; }
    P[a] = x; P[a + 1] = y; P[a + 2] = z; V[a] = vx; V[a + 1] = vy; V[a + 2] = vz;
  }
  ptr.vx *= 0.85; ptr.vy *= 0.85;
  pos.needsUpdate = true;
}

// ---------- run ----------
let last = performance.now(), clock = 0;
if (reduced) {                                         // a still: the mark already made, the current at rest
  phase = 'hold'; pull = 1; ui.motto.style.opacity = 0; ui.work.classList.add('on');
  for (let n = 0; n < 400; n++) step(1 / 60, n / 60);
  renderer.render(scene, camera);
  ui.nav.addEventListener('click', () => requestAnimationFrame(() => { phase = 'hold'; setTargets(WORKS[idx].id); show(idx); pull = 1; for (let n = 0; n < 300; n++) step(1 / 60, n / 60); phase = 'hold'; ui.work.classList.add('on'); renderer.render(scene, camera); }));
} else {
  (function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now; clock += dt;
    if (!document.hidden) { step(dt, clock); renderer.render(scene, camera); }
    requestAnimationFrame(frame);
  })(last);
}
window.__flux = { step: (dt, t) => step(dt, t), render: () => renderer.render(scene, camera), state: () => ({ phase, idx, pull }) };
