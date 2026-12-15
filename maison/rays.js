// Rays: low sun through a high opening cut in the shape of each work. The beams hang in the dusty air of a dim room
// and throw the work's shape large on the wall; clouds pass the sun and dust drifts, so the light is never still.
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

// ---------- set up ----------
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width:700px)').matches;
const T = { intro: 4.5, rise: 2.6, hold: +params.get('hold') || 9, sink: 2.2, gap: 1.2 };
const canvas = document.getElementById('c');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: !!params.get('capture') });
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float');
const VS = `#version 300 es
in vec2 p; out vec2 vUv; void main(){ vUv = p*0.5+0.5; gl_Position = vec4(p,0.0,1.0); }`;
const HEAD = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(hash(i),hash(i+vec2(1,0)),f.x), mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float a = 0.5, s = 0.0; for (int i = 0; i < 4; i++) { s += a*noise(p); p *= 2.03; a *= 0.5; } return s; }
`;
// 1. what lets light through, seen from the sun: a high opening cut in the shape of the work (the rest of the
//    window is shuttered), with clouds passing in front of the sun so the light is never still
const OCC = HEAD + `uniform sampler2D uMask; uniform float uTime, uStone, uAspect; uniform vec2 uSun;
void main(){
  float m = texture(uMask, vUv).r;
  float cloud = 0.55 + 0.45*smoothstep(0.25, 0.75, fbm(vUv*3.0 + vec2(uTime*0.07, uTime*0.02)));
  float chink = smoothstep(0.985, 1.0, noise(vUv*vec2(60.0, 9.0) + vec2(0.0, uTime*0.3))) * 0.25;   // stray light through gaps
  float sun = exp(-length((vUv - uSun)*vec2(uAspect,1.0))*14.0) * 0.35;                               // the sun itself
  o = vec4(m*uStone*cloud + chink*(1.0 - uStone*0.5) + sun, 0, 0, 1); }`;
// 2. the rays: march from each point back towards the sun, gathering the light the opening lets through
const RAYS = HEAD + `uniform sampler2D uOcc; uniform vec2 uSun; uniform float uTime;
void main(){
  const int N = 110; vec2 d = (vUv - uSun) * (0.92 / float(N)), c = vUv;
  float illum = 1.0, sum = 0.0, j = hash(vUv*913.0 + uTime) * 1.0;
  c -= d*j;
  for (int i = 0; i < N; i++) { c -= d; sum += texture(uOcc, c).r * illum; illum *= 0.988; }
  o = vec4(sum / float(N) * 7.0, 0, 0, 1); }`;
// 3. the room: a dim plaster wall at dusk, the rays hanging in the dusty air, and where they land, the work's shape
//    thrown large and bright on the wall
const SHOW = HEAD + `uniform sampler2D uRays, uMask; uniform vec2 uSun; uniform float uTime, uStone, uAspect, uThrow;
void main(){
  vec3 wallLo = vec3(0.028,0.075,0.150), wallHi = vec3(0.060,0.135,0.235);
  float vign = 1.0 - 0.55*length((vUv - vec2(0.55,0.45))*vec2(uAspect*0.8, 1.0));
  vec3 col = mix(wallLo, wallHi, vUv.y*0.6 + 0.2) * vign;
  col *= 0.94 + 0.06*noise(vUv*vec2(420.0*uAspect, 420.0));
  float r = texture(uRays, vUv).r;
  float haze = 0.75 + 0.5*fbm(vUv*vec2(4.0*uAspect, 4.0) + vec2(-uTime*0.05, uTime*0.012));   // dust drifting through the beams
  vec3 gold = vec3(1.0, 0.82, 0.55), cream = vec3(0.97, 0.95, 0.90);
  col += gold * (r * 0.55 * haze + r*r*0.12);
  // the throw: the opening's shape cast large where the rays meet the wall
  vec2 src = uSun + (vUv - uSun) / uThrow; float p = texture(uMask, src).r * uStone;
  float cloud = 0.6 + 0.4*smoothstep(0.25, 0.75, fbm(src*3.0 + vec2(uTime*0.07, uTime*0.02)));
  col += mix(gold, cream, 0.6) * smoothstep(0.35, 0.8, p) * 0.95 * cloud;
  col += gold * smoothstep(0.05, 0.6, p) * 0.18;
  // motes: specks of dust that only show where a ray catches them
  vec2 g = vUv*vec2(uAspect, 1.0)*140.0 + vec2(-uTime*1.4, uTime*0.6); vec2 id = floor(g), f = fract(g) - 0.5;
  float h = hash(id), mote = step(0.965, h) * smoothstep(0.12, 0.0, length(f + 0.3*vec2(sin(uTime + h*40.0), cos(uTime*0.8 + h*30.0)) - 0.0));
  col += cream * mote * smoothstep(0.08, 0.5, r) * 0.6;
  col = col / (1.0 + col*0.6);
  o = vec4(pow(col, vec3(0.95)), 1.0); }`;

function prog(fs) {
  const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
  const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, fs)); gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
  const u = {}; const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(pr, i); u[a.name] = gl.getUniformLocation(pr, a.name); }
  return { pr, u };
}
const P = { occ: prog(OCC), rays: prog(RAYS), show: prog(SHOW) };
const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
function target(w, h) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h };
}
function run(p, out, tex, uni) {
  gl.useProgram(p.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null); gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height);
  let unit = 0; for (const [name, t] of Object.entries(tex)) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u[name], unit++); }
  for (const [name, v] of Object.entries(uni)) { const loc = p.u[name]; if (loc == null) continue; Array.isArray(v) ? gl.uniform2f(loc, v[0], v[1]) : gl.uniform1f(loc, v); }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
let occT, raysT; const maskTex = gl.createTexture(), maskCv = document.createElement('canvas');
const THROW = 2.6;
const sunAt = (t) => phone ? [0.18 + 0.03 * Math.sin(t * 0.05), 1.08] : [0.06 + 0.03 * Math.sin(t * 0.05), 1.12 + 0.02 * Math.sin(t * 0.031)];
// the opening sits near the sun, so that thrown THROW times larger its shape lands on the middle of the wall
function landing() { return phone ? [0.5, 0.5] : [0.6, 0.45]; }
function size() {
  const dpr = Math.min(devicePixelRatio, 2); canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr);
  const w = Math.round(canvas.width / 3), h = Math.round(canvas.height / 3); occT = target(w, h); raysT = target(w, h); paintMask(current);
}
let current = null;
function paintMask(id) {
  current = id; const W = 900, H = Math.round(W * innerHeight / innerWidth); maskCv.width = W; maskCv.height = H;
  const x = maskCv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  if (id) {
    const sun = sunAt(0), land = landing(), a = [sun[0] + (land[0] - sun[0]) / THROW, sun[1] + (land[1] - sun[1]) / THROW];   // where the opening must be
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const t = tmp.getContext('2d'); t.fillStyle = t.strokeStyle = '#fff';
    const s = Math.min(H * 0.34, W * 0.3) / THROW, cx = a[0] * W, cy = (1 - a[1]) * H;
    t.setTransform(s, 0, 0, -s, cx, cy + s * 0.72); MARKS[id](t);
    x.filter = `blur(${Math.max(1, W * 0.0015)}px)`; x.drawImage(tmp, 0, 0); x.filter = 'none';
  }
  gl.bindTexture(gl.TEXTURE_2D, maskTex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCv); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
}

// ---------- the story ----------
const ui = { work: document.getElementById('work'), motto: document.getElementById('motto'), nav: document.getElementById('nav') };
WORKS.forEach((w, i) => { const b = document.createElement('button'); b.textContent = w.name; b.onclick = () => go(i); ui.nav.appendChild(b); });
let idx = Math.max(0, WORKS.findIndex((w) => w.id === params.get('work')));
let phase = params.get('work') ? 'rise' : 'intro', phaseT = 0, stone = 0, time = 0;
function show(i) { const w = WORKS[i]; ui.work.querySelector('.for').textContent = w.for; ui.work.querySelector('h2').textContent = w.name; ui.work.querySelector('p').textContent = w.line; ui.work.querySelector('a').href = w.href; [...ui.nav.children].forEach((b, k) => b.classList.toggle('on', k === i)); }
function go(i) { if (i === idx && (phase === 'rise' || phase === 'hold')) return; idx = i; ui.work.classList.remove('on'); phase = 'sink'; phaseT = 0; }
size(); paintMask(WORKS[idx].id); show(idx);
if (phase !== 'intro') ui.motto.style.opacity = 0;
addEventListener('resize', size);
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go((idx + 1) % WORKS.length); if (e.key === 'ArrowLeft') go((idx + WORKS.length - 1) % WORKS.length); });
canvas.addEventListener('click', () => { if (phase === 'hold') location.href = WORKS[idx].href; });

function step(dt) {
  time += dt; phaseT += dt;
  if (phase === 'intro' && phaseT > T.intro) { phase = 'rise'; phaseT = 0; ui.motto.style.opacity = 0; }
  else if (phase === 'rise' && phaseT > T.rise) { phase = 'hold'; phaseT = 0; ui.work.classList.add('on'); }
  else if (phase === 'hold' && phaseT > T.hold) { idx = (idx + 1) % WORKS.length; phase = 'sink'; phaseT = 0; ui.work.classList.remove('on'); }
  else if (phase === 'sink' && phaseT > T.sink) { phase = 'gap'; phaseT = 0; paintMask(WORKS[idx].id); show(idx); }
  else if (phase === 'gap' && phaseT > T.gap) { phase = 'rise'; phaseT = 0; }
  const want = phase === 'rise' ? Math.min(1, phaseT / T.rise) : phase === 'hold' ? 1 : phase === 'sink' ? 1 - Math.min(1, phaseT / T.sink) : 0;
  stone = want * want * (3 - 2 * want);
}
function draw() {
  const sun = sunAt(time), A = innerWidth / innerHeight, u = { uTime: time, uStone: stone, uAspect: A, uSun: sun, uThrow: THROW };
  run(P.occ, occT, { uMask: maskTex }, u);
  run(P.rays, raysT, { uOcc: occT.t }, u);
  run(P.show, null, { uRays: raysT.t, uMask: maskTex }, u);
}
let last = performance.now();
if (reduced) { phase = 'hold'; stone = 1; ui.motto.style.opacity = 0; ui.work.classList.add('on'); draw(); }
else (function frame(now) { const dt = Math.min(1 / 30, (now - last) / 1000); last = now; if (!document.hidden && !window.__hold) { step(dt); draw(); } requestAnimationFrame(frame); })(last);
window.__stream = { step: (dt) => step(dt), draw, state: () => ({ phase, idx, stone }) };
