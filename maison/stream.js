// The stream: a fullscreen river seen from above, a real fluid simulation (stable fluids on the GPU). Each work rises
// in the current as a cream stone in the shape of its mark; the water has to go round it, tearing into eddies and white
// water behind it, and closes again when it sinks. All the water moves, all the time. ?work=<id>, ?hold=<s>.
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
const T = { intro: 4.5, rise: 2.2, hold: +params.get('hold') || 9, sink: 2.0, gap: 2.5 };
const canvas = document.getElementById('c');
const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: !!params.get('capture') });
gl.getExtension('EXT_color_buffer_float'); gl.getExtension('EXT_color_buffer_half_float');

const VS = `#version 300 es
in vec2 p; out vec2 vUv; void main(){ vUv = p*0.5+0.5; gl_Position = vec4(p,0.0,1.0); }`;
function prog(fs) {
  const mk = (t, s) => { const sh = gl.createShader(t); gl.shaderSource(sh, s); gl.compileShader(sh); if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) + s.slice(0, 200)); return sh; };
  const pr = gl.createProgram(); gl.attachShader(pr, mk(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, mk(gl.FRAGMENT_SHADER, '#version 300 es\nprecision highp float; in vec2 vUv; out vec4 o;\n' + fs));
  gl.bindAttribLocation(pr, 0, 'p'); gl.linkProgram(pr);
  const u = {}; const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(pr, i); u[a.name] = gl.getUniformLocation(pr, a.name); }
  return { pr, u };
}
const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

function target(w, h) {
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
  return { t, f, w, h };
}
const pair = (w, h) => { const a = target(w, h), b = target(w, h); return { r: a, w: b, swap() { const x = this.r; this.r = this.w; this.w = x; } }; };

// ---------- the physics: a stable-fluids river (advect, vorticity, project), the work as a solid stone in it ----------
const P = {
  advect: prog(`uniform sampler2D uVel, uSrc, uMask; uniform vec2 uTexel; uniform float uDt, uKeep, uStone;
    void main(){ vec2 v = texture(uVel, vUv).xy; vec2 c = vUv - uDt*v*uTexel; o = uKeep*texture(uSrc, c); }`),
  force: prog(`uniform sampler2D uVel, uMask; uniform vec2 uTexel, uPtr, uPtrV; uniform float uU, uDt, uStone, uPtrOn, uAspect, uTime;
    float solid(vec2 uv){ return smoothstep(0.55, 0.75, texture(uMask, uv).r * uStone); }
    void main(){ vec2 v = texture(uVel, vUv).xy;
      // the river keeps its current: a gentle pull towards the stream speed everywhere, the full speed at the source
      float swell = 1.0 + 0.12*sin(vUv.y*9.0 + uTime*0.7) + 0.08*sin(vUv.y*23.0 - uTime*1.3);
      v.x += (uU*swell - v.x) * (vUv.x < 0.02 ? 1.0 : 0.35*uDt);
      v.y *= vUv.x < 0.02 ? 0.0 : 1.0;
      vec2 d = (vUv - uPtr) * vec2(uAspect, 1.0); float f = exp(-dot(d,d)/0.004) * uPtrOn; v += uPtrV * f;
      v *= 1.0 - solid(vUv);
      o = vec4(v, 0.0, 1.0); }`),
  curl: prog(`uniform sampler2D uVel; uniform vec2 uTexel;
    void main(){ float l = texture(uVel, vUv - vec2(uTexel.x,0)).y, r = texture(uVel, vUv + vec2(uTexel.x,0)).y;
      float b = texture(uVel, vUv - vec2(0,uTexel.y)).x, t = texture(uVel, vUv + vec2(0,uTexel.y)).x; o = vec4(0.5*(r - l - t + b), 0, 0, 1); }`),
  vort: prog(`uniform sampler2D uVel, uCurl, uMask; uniform vec2 uTexel; uniform float uEps, uDt, uStone;
    void main(){ float l = texture(uCurl, vUv - vec2(uTexel.x,0)).x, r = texture(uCurl, vUv + vec2(uTexel.x,0)).x;
      float b = texture(uCurl, vUv - vec2(0,uTexel.y)).x, t = texture(uCurl, vUv + vec2(0,uTexel.y)).x, c = texture(uCurl, vUv).x;
      vec2 f = 0.5*vec2(abs(t) - abs(b), abs(r) - abs(l)); f /= length(f) + 1e-4; f *= uEps*c*vec2(1,-1);
      vec2 v = texture(uVel, vUv).xy + f*uDt; v = clamp(v, vec2(-400.0), vec2(400.0));
      v *= 1.0 - smoothstep(0.55, 0.75, texture(uMask, vUv).r * uStone); o = vec4(v, 0, 1); }`),
  div: prog(`uniform sampler2D uVel, uMask; uniform vec2 uTexel; uniform float uStone;
    float sol(vec2 uv){ return step(0.65, texture(uMask, uv).r * uStone); }
    vec2 vel(vec2 uv){ return texture(uVel, uv).xy * (1.0 - sol(uv)); }
    void main(){ float l = vel(vUv - vec2(uTexel.x,0)).x, r = vel(vUv + vec2(uTexel.x,0)).x, b = vel(vUv - vec2(0,uTexel.y)).y, t = vel(vUv + vec2(0,uTexel.y)).y;
      if (vUv.x > 1.0 - uTexel.x) r = vel(vUv).x;               // the river leaves freely on the right
      o = vec4(0.5*(r - l + t - b), 0, 0, 1); }`),
  pres: prog(`uniform sampler2D uP, uDiv, uMask; uniform vec2 uTexel; uniform float uStone;
    float sol(vec2 uv){ return step(0.65, texture(uMask, uv).r * uStone); }
    float pr(vec2 uv, float c){ return mix(texture(uP, uv).x, c, sol(uv)); }
    void main(){ float c = texture(uP, vUv).x;
      float s = pr(vUv - vec2(uTexel.x,0), c) + pr(vUv + vec2(uTexel.x,0), c) + pr(vUv - vec2(0,uTexel.y), c) + pr(vUv + vec2(0,uTexel.y), c);
      if (vUv.x > 1.0 - uTexel.x) s = 0.0 + pr(vUv - vec2(uTexel.x,0), c) + pr(vUv - vec2(0,uTexel.y), c) + pr(vUv + vec2(0,uTexel.y), c);
      o = vec4(0.25*(s - texture(uDiv, vUv).x), 0, 0, 1); }`),
  grad: prog(`uniform sampler2D uP, uVel, uMask; uniform vec2 uTexel; uniform float uStone;
    void main(){ float c = texture(uP, vUv).x;
      float l = texture(uP, vUv - vec2(uTexel.x,0)).x, r = texture(uP, vUv + vec2(uTexel.x,0)).x, b = texture(uP, vUv - vec2(0,uTexel.y)).x, t = texture(uP, vUv + vec2(0,uTexel.y)).x;
      vec2 v = texture(uVel, vUv).xy - 0.5*vec2(r - l, t - b);
      v *= 1.0 - smoothstep(0.55, 0.75, texture(uMask, vUv).r * uStone); o = vec4(v, 0, 1); }`),
  // the water's skin: streaks fed in upstream from slowly drifting noise, carried by the current, with white water
  // born where the river is torn hardest (against the stone and in the eddies behind it)
  dye: prog(`uniform sampler2D uDye, uVel, uCurl, uMask; uniform vec2 uTexel, uDyeTexel; uniform float uDt, uTime, uStone;
    float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
    float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f); return mix(mix(h(i),h(i+vec2(1,0)),f.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x), f.y); }
    void main(){ vec2 v = texture(uVel, vUv).xy; vec4 d = texture(uDye, vUv - uDt*v*uTexel);
      float src = n(vec2(vUv.y*14.0, uTime*0.45)) * 0.7 + n(vec2(vUv.y*47.0, uTime*1.1)) * 0.3;
      if (vUv.x < 0.012) d.r = src;
      float c = abs(texture(uCurl, vUv).x), m = texture(uMask, vUv).r * uStone;
      float edge = smoothstep(0.25, 0.6, m) * (1.0 - smoothstep(0.62, 0.72, m));
      d.g = d.g*0.97 + (smoothstep(10.0, 30.0, c)*0.03 + edge*0.18)*uDt*60.0*0.2;
      d.r = mix(d.r, 0.5, 0.0015);
      o = vec4(d.r, min(d.g, 1.0), 0.0, 1.0); }`),
  // the picture: Athenian blue water seen from above, lit by a low sun; the stone in cream travertine
  show: prog(`uniform sampler2D uDye, uMask, uVel; uniform vec2 uDyeTexel; uniform float uStone, uAspect, uTime;
    float H(vec2 uv){ vec4 d = texture(uDye, uv); return d.r*0.8 + d.g*0.5; }
    void main(){
      vec2 e = uDyeTexel*2.5; float hx = H(vUv + vec2(e.x,0)) - H(vUv - vec2(e.x,0)), hy = H(vUv + vec2(0,e.y)) - H(vUv - vec2(0,e.y));
      vec3 n = normalize(vec3(-hx*4.0, -hy*4.0, 1.0));
      vec4 d = texture(uDye, vUv); float speed = length(texture(uVel, vUv).xy);
      vec3 deep = vec3(0.020,0.165,0.345), mid = vec3(0.051,0.369,0.686), light = vec3(0.42,0.66,0.90);
      vec3 col = mix(deep, mid, smoothstep(0.15, 0.85, d.r));
      col = mix(col, light, smoothstep(0.62, 1.0, d.r)*0.55);
      vec3 L = normalize(vec3(-0.5, 0.55, 0.65)), V = vec3(0,0,1), Hh = normalize(L + V);
      float spec = pow(max(dot(n, Hh), 0.0), 36.0);
      float sky = pow(1.0 - n.z, 1.2);
      col += vec3(0.75,0.85,0.95)*spec*0.35 + vec3(0.6,0.75,0.9)*sky*0.5;
      col = mix(col, vec3(0.93,0.95,0.96), smoothstep(0.2, 0.8, d.g)*0.75);     // white water
      // the stone: cream travertine, lit from the upper left, wet and darker at its foot, its shadow on the water
      float m = texture(uMask, vUv).r * uStone, ms = texture(uMask, vUv + vec2(-0.006/uAspect, 0.009)).r * uStone;
      col *= 1.0 - 0.35*smoothstep(0.4, 0.8, ms)*(1.0 - smoothstep(0.5,0.7,m));
      float s = smoothstep(0.6, 0.7, m);
      float gx = texture(uMask, vUv + vec2(0.003,0)).r - texture(uMask, vUv - vec2(0.003,0)).r, gy = texture(uMask, vUv + vec2(0,0.004)).r - texture(uMask, vUv - vec2(0,0.004)).r;
      float lit = clamp(0.88 + (-gx*0.5 + gy*0.6)*3.0, 0.6, 1.08);
      vec3 stone = vec3(0.969,0.953,0.918) * lit * mix(0.82, 1.0, smoothstep(0.7, 0.95, m));
      col = mix(col, stone, s);
      o = vec4(col, 1.0); }`),
};

// ---------- sizes ----------
let sim, dye, curlT, divT, presT, maskTex, SW, SH, DW, DH;
const maskCv = document.createElement('canvas');
function build() {
  const dpr = Math.min(devicePixelRatio, 2), w = innerWidth, h = innerHeight;
  canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
  SW = phone ? 150 : 240; SH = Math.round(SW * h / w); DW = phone ? 540 : 1024; DH = Math.round(DW * h / w);
  sim = pair(SW, SH); dye = pair(DW, DH); curlT = target(SW, SH); divT = target(SW, SH); presT = pair(SW, SH);
  // start with the river already running: streaks everywhere
  const init = new Float32Array(DW * DH * 4);
  for (let y = 0; y < DH; y++) { const v = 0.5 + 0.35 * Math.sin(y * 0.09) * Math.sin(y * 0.023 + 1); for (let x = 0; x < DW; x++) { const q = (y * DW + x) * 4; init[q] = v; init[q + 3] = 1; } }
  for (const t of [dye.r, dye.w]) { gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, DW, DH, 0, gl.RGBA, gl.FLOAT, init); }
  const vel = new Float32Array(SW * SH * 4); for (let q = 0; q < vel.length; q += 4) vel[q] = U();
  for (const t of [sim.r, sim.w]) { gl.bindTexture(gl.TEXTURE_2D, t.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, SW, SH, 0, gl.RGBA, gl.FLOAT, vel); }
  if (!maskTex) maskTex = gl.createTexture();
  paintMask(current);
}
const U = () => SW * 0.23;                          // the current: about a quarter of the screen a second

// the work's mark, drawn where the stone stands, its edge softened so the stone can rise out of the water
let current = null;
function paintMask(id) {
  current = id; const W = 768, H = Math.round(W * innerHeight / innerWidth); maskCv.width = W; maskCv.height = H;
  const x = maskCv.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
  if (id) {
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; const t = tmp.getContext('2d');
    t.fillStyle = t.strokeStyle = '#fff';
    const s = Math.min(H * 0.30, W * 0.3), cx = phone ? W * 0.5 : W * 0.62, cy = phone ? H * 0.45 : H * 0.47;
    t.setTransform(s, 0, 0, -s, cx, cy + s * 0.72); MARKS[id](t);
    x.filter = `blur(${Math.max(2, W * 0.006)}px)`; x.drawImage(tmp, 0, 0); x.filter = 'none';
  }
  gl.bindTexture(gl.TEXTURE_2D, maskTex); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, maskCv);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
}

function run(p, out, tex, uni) {
  gl.useProgram(p.pr); gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null);
  gl.viewport(0, 0, out ? out.w : canvas.width, out ? out.h : canvas.height);
  let unit = 0; for (const [name, t] of Object.entries(tex)) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(p.u[name], unit++); }
  for (const [name, v] of Object.entries(uni)) { const loc = p.u[name]; if (loc == null) continue; Array.isArray(v) ? gl.uniform2f(loc, v[0], v[1]) : gl.uniform1f(loc, v); }
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

// ---------- the story ----------
const ui = { work: document.getElementById('work'), motto: document.getElementById('motto'), nav: document.getElementById('nav') };
WORKS.forEach((w, i) => { const b = document.createElement('button'); b.textContent = w.name; b.onclick = () => go(i); ui.nav.appendChild(b); });
let idx = Math.max(0, WORKS.findIndex((w) => w.id === params.get('work')));
let phase = params.get('work') ? 'rise' : 'intro', phaseT = 0, stone = 0;
function show(i) { const w = WORKS[i]; ui.work.querySelector('.for').textContent = w.for; ui.work.querySelector('h2').textContent = w.name; ui.work.querySelector('p').textContent = w.line; ui.work.querySelector('a').href = w.href; [...ui.nav.children].forEach((b, k) => b.classList.toggle('on', k === i)); }
function go(i) { if (i === idx && (phase === 'rise' || phase === 'hold')) return; idx = i; ui.work.classList.remove('on'); phase = 'sink'; phaseT = 0; }
build(); paintMask(WORKS[idx].id); show(idx);
if (phase !== 'intro') ui.motto.style.opacity = 0;
addEventListener('resize', () => { build(); });
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') go((idx + 1) % WORKS.length); if (e.key === 'ArrowLeft') go((idx + WORKS.length - 1) % WORKS.length); });
const ptr = { x: 0, y: 0, vx: 0, vy: 0, on: 0 };
addEventListener('pointermove', (e) => { const x = e.clientX / innerWidth, y = 1 - e.clientY / innerHeight; if (ptr.on) { ptr.vx = (x - ptr.x) * SW * 30; ptr.vy = (y - ptr.y) * SH * 30; } ptr.x = x; ptr.y = y; ptr.on = 1; });
addEventListener('pointerleave', () => { ptr.on = 0; });
canvas.addEventListener('click', (e) => {
  if (phase !== 'hold') return; const x = e.clientX / innerWidth, y = e.clientY / innerHeight;
  const m = maskCv.getContext('2d').getImageData(Math.floor(x * maskCv.width), Math.floor(y * maskCv.height), 1, 1).data[0];
  if (m > 100) location.href = WORKS[idx].href;
});

let time = 0;
function step(dt) {
  time += dt; phaseT += dt;
  if (phase === 'intro' && phaseT > T.intro) { phase = 'rise'; phaseT = 0; ui.motto.style.opacity = 0; }
  else if (phase === 'rise' && phaseT > T.rise) { phase = 'hold'; phaseT = 0; ui.work.classList.add('on'); }
  else if (phase === 'hold' && phaseT > T.hold) { idx = (idx + 1) % WORKS.length; phase = 'sink'; phaseT = 0; ui.work.classList.remove('on'); }
  else if (phase === 'sink' && phaseT > T.sink) { phase = 'gap'; phaseT = 0; paintMask(WORKS[idx].id); show(idx); }
  else if (phase === 'gap' && phaseT > T.gap) { phase = 'rise'; phaseT = 0; }
  const want = phase === 'rise' ? Math.min(1, phaseT / T.rise) : phase === 'hold' ? 1 : phase === 'sink' ? 1 - Math.min(1, phaseT / T.sink) : 0;
  stone = want * want * (3 - 2 * want);

  const tx = [1 / SW, 1 / SH], common = { uTexel: tx, uDt: dt, uStone: stone, uTime: time, uAspect: innerWidth / innerHeight };
  run(P.force, sim.w, { uVel: sim.r.t, uMask: maskTex }, { ...common, uU: U(), uPtr: [ptr.x, ptr.y], uPtrV: [ptr.vx, ptr.vy], uPtrOn: ptr.on }); sim.swap();
  ptr.vx *= 0.8; ptr.vy *= 0.8;
  run(P.curl, curlT, { uVel: sim.r.t }, common);
  run(P.vort, sim.w, { uVel: sim.r.t, uCurl: curlT.t, uMask: maskTex }, { ...common, uEps: 7 }); sim.swap();
  run(P.div, divT, { uVel: sim.r.t, uMask: maskTex }, common);
  for (let i = 0; i < 24; i++) { run(P.pres, presT.w, { uP: presT.r.t, uDiv: divT.t, uMask: maskTex }, common); presT.swap(); }
  run(P.grad, sim.w, { uP: presT.r.t, uVel: sim.r.t, uMask: maskTex }, common); sim.swap();
  run(P.advect, sim.w, { uVel: sim.r.t, uSrc: sim.r.t, uMask: maskTex }, { ...common, uKeep: 1 }); sim.swap();
  run(P.curl, curlT, { uVel: sim.r.t }, common);
  run(P.dye, dye.w, { uDye: dye.r.t, uVel: sim.r.t, uCurl: curlT.t, uMask: maskTex }, { ...common, uDyeTexel: [1 / DW, 1 / DH] }); dye.swap();
}
function draw() { run(P.show, null, { uDye: dye.r.t, uMask: maskTex, uVel: sim.r.t }, { uDyeTexel: [1 / DW, 1 / DH], uStone: stone, uAspect: innerWidth / innerHeight, uTime: time }); }

let last = performance.now();
if (reduced) { phase = 'hold'; ui.motto.style.opacity = 0; ui.work.classList.add('on'); for (let n = 0; n < 240; n++) step(1 / 60); draw(); }
else (function frame(now) { const dt = Math.min(1 / 30, (now - last) / 1000); last = now; if (!document.hidden) { step(dt); draw(); } requestAnimationFrame(frame); })(last);
window.__stream = { step: (dt) => step(dt), draw, state: () => ({ phase, idx, stone }) };
