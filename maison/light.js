// Light on a wall: sunlight thrown up off moving water drifts across a cream wall all the time; each work is an object
// placed in that light, and the shape it throws (shadow, and the blue light its glass gathers) is the work's mark.
import { makeObjects } from './light-objects.js';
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
const T = { intro: 4.5, rise: 2.4, hold: +params.get('hold') || 9, sink: 2.0, gap: 1.6 };
const canvas = document.getElementById('c');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: !!params.get('capture') });
const VS = `#version 300 es
in vec2 p; out vec2 vUv; void main(){ vUv = p*0.5+0.5; gl_Position = vec4(p,0.0,1.0); }`;
const FS = `#version 300 es
precision highp float; in vec2 vUv; out vec4 o;
uniform sampler2D uMask; uniform float uTime, uStone, uAspect;
// light thrown up from moving water onto a wall: the classic tileable water caustic, carried slowly downstream
float caustic(vec2 uv, float t){
  vec2 p = mod(uv*6.28318, 6.28318) - 250.0, i = p; float c = 1.0, inten = 0.005;
  for (int n = 0; n < 5; n++) { float tt = t*(1.0 - 3.5/float(n+1));
    i = p + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0/length(vec2(p.x/(sin(i.x + tt)/inten), p.y/(cos(i.y + tt)/inten))); }
  c /= 5.0; c = 1.17 - pow(c, 1.4); return pow(abs(c), 8.0); }
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
void main(){
  vec2 q = vec2(vUv.x*uAspect, vUv.y), flow = vec2(uTime*0.035, 0.0);
  // the sun comes through a tall opening on the left and lies across the wall as a slanting band
  float s = (q.x - 0.35*uAspect) + (q.y - 0.5)*0.55;
  float beam = smoothstep(-0.55*uAspect, -0.15*uAspect, s) * (1.0 - smoothstep(0.30*uAspect, 0.62*uAspect, s));
  beam *= smoothstep(-0.05, 0.25, vUv.y) * (1.0 - smoothstep(0.92, 1.1, vUv.y));
  float c1 = caustic(q*0.55 - flow, uTime*0.45), c2 = caustic(q*0.9 - flow*1.6 + 3.1, uTime*0.38);
  float water = c1*0.65 + c2*0.45;
  // the shadow the object throws: the work's mark, soft at its edges, and inside it the light the glass gathers,
  // tinted Athenian blue
  float m = texture(uMask, vUv).r*uStone, mSoft = texture(uMask, vUv + vec2(0.004, -0.003)).r*uStone;
  float shade = smoothstep(0.25, 0.75, mSoft);
  float L = beam*(0.38 + 0.9*water);
  vec3 sun = vec3(1.0, 0.86, 0.62), cream = vec3(0.935, 0.905, 0.85);
  float plaster = 0.97 + 0.03*hash(floor(vUv*vec2(900.0*uAspect, 900.0)));
  vec3 col = cream*plaster*(0.70 + 0.02*sin(vUv.y*3.0)) + cream*sun*L*0.55*(1.0 - 0.92*shade);
  vec3 blue = vec3(0.051,0.369,0.686);
  float gather = caustic(q*1.4 - flow*2.4 + 7.0, uTime*0.6);
  col = mix(col, col*vec3(0.80,0.86,0.95), shade*0.55);
  col += blue*shade*(0.10 + 0.55*gather)*beam + vec3(0.55,0.75,1.0)*shade*gather*gather*0.35*beam;
  // a thin bright edge where the light grazes past the object
  float edge = smoothstep(0.35, 0.5, m)*(1.0 - smoothstep(0.5, 0.65, m));
  col += sun*edge*0.10*beam*(0.6 + water);
  o = vec4(col, 1.0); }`;
const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh)); return sh; };
const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, FS));
gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr); gl.useProgram(pr);
const U = (n) => gl.getUniformLocation(pr, n);
const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
const maskTex = gl.createTexture(), maskCv = document.createElement('canvas');

function size() { const dpr = Math.min(devicePixelRatio, 2); canvas.width = Math.round(innerWidth * dpr); canvas.height = Math.round(innerHeight * dpr); paintMask(current); }
let current = null;
function paintMask(id) {
  current = id; const W = 900, H = Math.round(W * innerHeight / innerWidth); maskCv.width = W; maskCv.height = H;
  const x = maskCv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  if (id) {
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const t = tmp.getContext('2d'); t.fillStyle = t.strokeStyle = '#fff';
    const s = Math.min(H * 0.3, W * 0.28), cx = phone ? W * 0.5 : W * 0.6, cy = phone ? H * 0.42 : H * 0.555;
    t.setTransform(s, 0, 0, -s, cx, cy + s * 0.72); MARKS[id](t);
    x.filter = `blur(${Math.max(2, W * 0.007)}px)`; x.drawImage(tmp, 0, 0); x.filter = 'none';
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
const OBJ = makeObjects(document.getElementById('o'), phone);
size(); paintMask(WORKS[idx].id); OBJ.set(WORKS[idx].id); show(idx);
if (phase !== 'intro') ui.motto.style.opacity = 0;
addEventListener('resize', size);
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go((idx + 1) % WORKS.length); if (e.key === 'ArrowLeft') go((idx + WORKS.length - 1) % WORKS.length); });
canvas.addEventListener('click', (e) => { if (phase !== 'hold') return; const d = maskCv.getContext('2d').getImageData(Math.floor(e.clientX / innerWidth * maskCv.width), Math.floor(e.clientY / innerHeight * maskCv.height), 1, 1).data[0]; if (d > 100) location.href = WORKS[idx].href; });

function step(dt) {
  time += dt; phaseT += dt;
  if (phase === 'intro' && phaseT > T.intro) { phase = 'rise'; phaseT = 0; ui.motto.style.opacity = 0; }
  else if (phase === 'rise' && phaseT > T.rise) { phase = 'hold'; phaseT = 0; ui.work.classList.add('on'); }
  else if (phase === 'hold' && phaseT > T.hold) { idx = (idx + 1) % WORKS.length; phase = 'sink'; phaseT = 0; ui.work.classList.remove('on'); }
  else if (phase === 'sink' && phaseT > T.sink) { phase = 'gap'; phaseT = 0; paintMask(WORKS[idx].id); OBJ.set(WORKS[idx].id); show(idx); }
  else if (phase === 'gap' && phaseT > T.gap) { phase = 'rise'; phaseT = 0; }
  const want = phase === 'rise' ? Math.min(1, phaseT / T.rise) : phase === 'hold' ? 1 : phase === 'sink' ? 1 - Math.min(1, phaseT / T.sink) : 0;
  stone = want * want * (3 - 2 * want);
}
function draw() {
  gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, canvas.width, canvas.height); gl.useProgram(pr);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, maskTex); gl.uniform1i(U('uMask'), 0);
  gl.uniform1f(U('uTime'), time); gl.uniform1f(U('uStone'), stone); gl.uniform1f(U('uAspect'), innerWidth / innerHeight);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
  OBJ.render(time, stone);
}
let last = performance.now();
if (reduced) { phase = 'hold'; stone = 1; ui.motto.style.opacity = 0; ui.work.classList.add('on'); draw(); }
else (function frame(now) { const dt = Math.min(1 / 30, (now - last) / 1000); last = now; if (!document.hidden && !window.__hold) { step(dt); draw(); } requestAnimationFrame(frame); })(last);
window.__stream = { step: (dt) => step(dt), draw, state: () => ({ phase, idx, stone }) };
