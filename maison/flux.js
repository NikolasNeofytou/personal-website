// The flux: a river of Athenian-blue matter on cream that never stops moving. At each work part of the current
// pours together into that work's mark, holds while its line is read, then lets go and flows on to the next.
// After his flowing-water board (apelles studies/2026-12-15-flowing-water-sites): he kept Symphony of Vines, OceanX,
// Igloo, David Li's fluid and Lusion, and dropped every literal picture of water. The flow lives in the material.
// ?work=<id> starts at a work, ?n=<particles>, ?hold=<seconds>, ?look=glass|beads, ?ground=ruled|plain, ?shape=stone|form.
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
  return { pts, h: y1 - y0, w: x1 - x0, cx, cy };
}

// ---------- set up ----------
const params = new URLSearchParams(location.search);
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const phone = matchMedia('(max-width:700px)').matches;
const N = Math.min(60000, +params.get('n') || (phone ? 22000 : 42000));
const FORM = Math.floor(N * 0.5);                        // how many leave the current to make the mark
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
const velAttr = new THREE.BufferAttribute(V, 3); velAttr.setUsage(THREE.DynamicDrawUsage); geo.setAttribute('vel', velAttr);
const WT = new Float32Array(N), CYC = new Float32Array(N).map(() => Math.random());   // each bead's hold on the mark, and where it is in its turn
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
function sizeUniform() { mat.uniforms.uScale.value = renderer.getPixelRatio() * innerHeight * 0.9; mat.uniforms.uSize.value = phone ? 0.05 : 0.044; }
sizeUniform(); addEventListener('resize', sizeUniform);

// ---------- liquid glass (default; ?look=beads shows the plain beads) ----------
// The beads are splatted as soft blobs into a thickness field, blurred until they melt into one body, and that body
// is drawn as glass: its slope bends the ground behind it (split a little by colour at the edges), it takes on
// Athenian blue as it thickens, its rim catches white light, and it casts a blue shadow on the cream.
const LOOK = params.get('look') || 'glass';
const ground = document.createElement('canvas'), gx = ground.getContext('2d');
const motto = document.createElement('canvas'), mx = motto.getContext('2d');
const groundTex = new THREE.CanvasTexture(ground), mottoTex = new THREE.CanvasTexture(motto);
const RULED = params.get('ground') !== 'plain';
function paintGround() {
  const dpr = renderer.getPixelRatio(), w = Math.round(innerWidth * dpr), h = Math.round(innerHeight * dpr);
  ground.width = motto.width = w; ground.height = motto.height = h;
  gx.fillStyle = '#F7F3EA'; gx.fillRect(0, 0, w, h);
  if (RULED) {                                   // a fine ruling, so the glass has something to bend
    gx.strokeStyle = 'rgba(13,94,175,0.075)'; gx.lineWidth = Math.max(1, dpr);
    const step = Math.round(22 * dpr); for (let y = step / 2; y < h; y += step) { gx.beginPath(); gx.moveTo(0, y); gx.lineTo(w, y); gx.stroke(); }
  }
  mx.clearRect(0, 0, w, h); mx.fillStyle = '#1d2430'; mx.textAlign = 'center'; mx.textBaseline = 'alphabetic';
  const big = Math.min(w * 0.11, 120 * dpr, h * 0.12), cy = h * 0.5;
  mx.font = `400 ${big}px "EB Garamond", Georgia, serif`; mx.fillText('Nikolas Neofytou', w / 2, cy);
  mx.globalAlpha = 0.72; mx.font = `italic 400 ${big * 0.24}px "EB Garamond", Georgia, serif`;
  mx.fillText('ποταμῷ οὐκ ἔστιν ἐμβῆναι δὶς τῷ αὐτῷ', w / 2, cy + big * 0.55);
  mx.font = `italic 400 ${big * 0.2}px "EB Garamond", Georgia, serif`; mx.fillText('No one steps in the same river twice.', w / 2, cy + big * 0.84);
  mx.globalAlpha = 1; groundTex.needsUpdate = mottoTex.needsUpdate = true;
}
const stoneCv = document.createElement('canvas'), stoneTmp = document.createElement('canvas'), stoneTex = new THREE.CanvasTexture(stoneCv);
let stoneId = null;
function paintStone(id) {                      // the work's mark in screen space, its shoulders softened, as the stone under the water
  stoneId = id; if (!id) return;
  const m = cache[id] || (cache[id] = markPoints(id)), W = Math.round(innerWidth / 2), H = Math.round(innerHeight / 2);
  const k = Math.min(viewH * 0.42 / m.h, viewW * 0.58 / m.w), cx = phone ? 0 : viewW * 0.12, cy = phone ? viewH * 0.1 : viewH * 0.04;
  const px = H / viewH, sx = (cx / viewW + 0.5) * W, sy = (0.5 - cy / viewH) * H;
  for (const c of [stoneCv, stoneTmp]) { c.width = W; c.height = H; }
  const t = stoneTmp.getContext('2d'); t.fillStyle = '#000'; t.fillRect(0, 0, W, H); t.fillStyle = t.strokeStyle = '#fff';
  t.setTransform(k * px, 0, 0, -k * px, sx - m.cx * k * px, sy + m.cy * k * px); MARKS[id](t); t.setTransform(1, 0, 0, 1, 0, 0);
  const c = stoneCv.getContext('2d'); c.filter = `blur(${Math.max(2, H * 0.006)}px)`; c.drawImage(stoneTmp, 0, 0); c.filter = 'none';
  stoneTex.needsUpdate = true;
}
const HALF = { type: THREE.HalfFloatType, depthBuffer: false, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
let rtA = new THREE.WebGLRenderTarget(4, 4, HALF), rtB = new THREE.WebGLRenderTarget(4, 4, HALF);
const splat = new THREE.ShaderMaterial({
  uniforms: { uSize: mat.uniforms.uSize, uScale: mat.uniforms.uScale },
  // each bead is a soft blob, stretched along the way it is moving, so the glass reads as streams, not lumps
  vertexShader: `uniform float uSize, uScale; attribute vec3 vel; varying vec2 vDir; varying float vSt;
    void main(){ vec4 mv = modelViewMatrix*vec4(position,1.0); vec4 p0 = projectionMatrix*mv;
      vec4 p1 = projectionMatrix*(modelViewMatrix*vec4(position + vel*0.22, 1.0));
      vec2 d = (p1.xy/p1.w - p0.xy/p0.w) * 0.5 * uScale / 0.9;     // in pixels of the splat target, roughly
      float base = uSize*4.0*uScale/-mv.z, len = length(d);
      vSt = clamp(1.0 + len/base*1.2, 1.0, 3.0); vDir = len > 1e-4 ? vec2(d.x, -d.y)/len : vec2(1.0,0.0);
      gl_PointSize = base*vSt; gl_Position = p0; }`,
  fragmentShader: `varying vec2 vDir; varying float vSt;
    void main(){ vec2 c = gl_PointCoord*2.0-1.0; float al = dot(c,vDir), ac = dot(c,vec2(-vDir.y,vDir.x))*vSt;
      float r2 = al*al + ac*ac; if (r2>1.0) discard; gl_FragColor = vec4(exp(-r2*3.0)*(0.55+0.45/vSt)); }`,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false, transparent: true,
});
const splatPoints = new THREE.Points(geo, splat); splatPoints.frustumCulled = false;
const splatScene = new THREE.Scene(); splatScene.add(splatPoints);
const quadCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quadGeo = new THREE.PlaneGeometry(2, 2);
const fsVert = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.0,1.0); }`;
const blur = new THREE.ShaderMaterial({
  uniforms: { tSrc: { value: null }, uDir: { value: new THREE.Vector2() } }, vertexShader: fsVert,
  fragmentShader: `uniform sampler2D tSrc; uniform vec2 uDir; varying vec2 vUv;
    void main(){ float w[5]; w[0]=0.2270; w[1]=0.1946; w[2]=0.1216; w[3]=0.0541; w[4]=0.0162;
      float s = texture2D(tSrc,vUv).r*w[0]; for(int i=1;i<5;i++){ s += texture2D(tSrc,vUv+uDir*float(i)).r*w[i] + texture2D(tSrc,vUv-uDir*float(i)).r*w[i]; }
      gl_FragColor = vec4(s); }`,
});
const glass = new THREE.ShaderMaterial({
  uniforms: { tThick: { value: null }, tGround: { value: groundTex }, tMotto: { value: mottoTex }, uMotto: { value: 1 }, tStone: { value: null }, uStone: { value: 0 }, uTexel: { value: new THREE.Vector2() }, uAspect: { value: 1 } },
  vertexShader: fsVert,
  fragmentShader: `uniform sampler2D tThick, tGround, tMotto, tStone; uniform float uMotto, uAspect, uStone; uniform vec2 uTexel; varying vec2 vUv;
    // the water's height: its own thickness, raised where it runs over the stone, so the stone shows as a smooth
    // standing swell in the shape of the work, rippled by the water that keeps running over it
    float th(vec2 uv){ float w = 1.0 - exp(-texture2D(tThick,uv).r*16.0); float s = texture2D(tStone,uv).r*uStone;
      return max(w, s*0.78) + w*s*0.22; }
    vec3 back(vec2 uv){ vec3 g = texture2D(tGround,uv).rgb; vec4 m = texture2D(tMotto,uv); return mix(g, m.rgb, m.a*uMotto); }
    void main(){
      float t = th(vUv);
      float dx = th(vUv+vec2(uTexel.x,0.0)) - th(vUv-vec2(uTexel.x,0.0));
      float dy = th(vUv+vec2(0.0,uTexel.y)) - th(vUv-vec2(0.0,uTexel.y));
      vec3 n = normalize(vec3(-dx*13.0, -dy*13.0, 1.0));
      float a = smoothstep(0.42, 0.5, t);
      // the ground, with the body's shadow falling down and to the right, tinted by the blue it passed through
      float sh = th(vUv + vec2(-0.010/uAspect, 0.016));
      vec3 bg = back(vUv) * mix(vec3(1.0), vec3(0.80,0.87,0.97), smoothstep(0.25,0.75,sh)*0.55*(1.0-a));
      // light gathered by the lens onto the ground just inside the shadow: a soft caustic
      float ca = smoothstep(0.35,0.6,th(vUv + vec2(-0.006/uAspect, 0.010))) * (1.0-smoothstep(0.25,0.5,t));
      bg -= vec3(0.10,0.05,0.0)*ca*0.25;   // a faint blue cast where the light came through
      // through the glass: bent ground, split by colour, absorbed towards Athenian blue as it thickens
      vec2 off = n.xy * (0.05 + 0.03*t) * vec2(1.0/uAspect, 1.0);
      vec3 col = vec3(back(vUv - off*1.00).r, back(vUv - off*1.06).g, back(vUv - off*1.13).b);
      vec3 absorb = exp(-vec3(0.85,0.36,0.08) * smoothstep(0.5,1.0,t));
      col *= absorb; col = mix(col, vec3(0.051,0.369,0.686), 0.04 + 0.08*smoothstep(0.6,1.0,t));
      float fres = pow(1.0 - n.z, 1.6);
      vec3 L = normalize(vec3(-0.45,0.6,0.66)); vec3 H = normalize(L + vec3(0,0,1));
      float spec = pow(max(dot(n,H),0.0), 90.0)*1.4 + pow(max(dot(n,H),0.0), 12.0)*0.12;
      float rim = smoothstep(0.42,0.46,t) * (1.0 - smoothstep(0.46,0.56,t));
      float band = smoothstep(0.5,0.6,t) * (1.0 - smoothstep(0.62,0.8,t));   // the darker band just inside the lip, where the edge bends the most     // the bright lip at the edge
      col *= 1.0 - band*0.22*vec3(1.0,0.8,0.5);
      col = mix(col, vec3(0.98,0.99,1.0), clamp(fres*0.28 + rim*0.75, 0.0, 0.9));
      col += vec3(1.0)*spec;
      gl_FragColor = vec4(mix(bg, col, a), 1.0);
    }`,
});
const quad = new THREE.Mesh(quadGeo, glass), quadScene = new THREE.Scene(); quadScene.add(quad);
const blurQuad = new THREE.Mesh(quadGeo, blur), blurScene = new THREE.Scene(); blurScene.add(blurQuad);
function glassSize() {
  const dpr = renderer.getPixelRatio(), w = Math.max(2, Math.round(innerWidth * dpr / 2)), h = Math.max(2, Math.round(innerHeight * dpr / 2));
  rtA.setSize(w, h); rtB.setSize(w, h); if (stoneId) paintStone(stoneId); glass.uniforms.uTexel.value.set(1.5 / w, 1.5 / h); glass.uniforms.uAspect.value = innerWidth / innerHeight;
  paintGround();
}
if (LOOK === 'glass') { glassSize(); addEventListener('resize', glassSize); document.fonts && document.fonts.ready.then(paintGround); ui_motto_hide(); }
function ui_motto_hide() { const m = document.getElementById('motto'); m.style.color = 'transparent'; m.dataset.glass = '1'; }
function draw() {
  if (LOOK !== 'glass') { renderer.render(scene, camera); return; }
  const shown = document.getElementById('motto').style.opacity !== '0';
  glass.uniforms.uMotto.value += ((shown ? 1 : 0) - glass.uniforms.uMotto.value) * 0.04;
  glass.uniforms.tStone.value = stoneTex; glass.uniforms.uStone.value += ((STONE && (phase === 'gather' || phase === 'hold') ? Math.min(1, pull * 1.2) : 0) - glass.uniforms.uStone.value) * 0.05;
  splat.uniforms.uScale.value = mat.uniforms.uScale.value * 0.5;
  renderer.setRenderTarget(rtA); renderer.setClearColor(0x000000, 0); renderer.clear(); renderer.render(splatScene, camera);
  for (let k = 0; k < 3; k++) {
    const s = (1.4 + k * 1.1) * (phone ? 0.6 : Math.min(1, innerWidth / 1440));
    blur.uniforms.tSrc.value = rtA.texture; blur.uniforms.uDir.value.set(s / rtA.width, 0); renderer.setRenderTarget(rtB); renderer.render(blurScene, quadCam);
    blur.uniforms.tSrc.value = rtB.texture; blur.uniforms.uDir.value.set(0, s / rtA.height); renderer.setRenderTarget(rtA); renderer.render(blurScene, quadCam);
  }
  renderer.setRenderTarget(null); renderer.setClearColor(0xF7F3EA, 1);
  glass.uniforms.tThick.value = rtA.texture; renderer.render(quadScene, quadCam);
}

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

// ---------- the work as a stone in the river (default; ?shape=form pours the water into the mark instead) ----------
// Water keeps no shape of its own. Here none of it is held: each work stands in the current as an unseen stone,
// and the shape is drawn by the water parting round it, lapping at its edges and closing again behind it.
const STONE = params.get('shape') !== 'form', STONE_PARTS = params.has('part');   // ?part: the water also parts round it
const OB = { g: null, n: 0, x0: 0, y0: 0, cell: 1, cx: 0, cy: 0, h: 1 };
function setStone(id) {
  const m = cache[id] || (cache[id] = markPoints(id));
  const k = Math.min(viewH * 0.36 / m.h, viewW * 0.55 / m.w), cx = phone ? 0 : viewW * 0.12, cy = phone ? viewH * 0.1 : viewH * 0.04;
  const G = 160, pad = 0.18, w = m.w * k, h = m.h * k, size = Math.max(w, h) * (1 + 2 * pad), cell = size / G;
  const x0 = cx - size / 2, y0 = cy - size / 2, g = new Float32Array(G * G);
  for (let j = 0; j < m.pts.length; j += 3) {
    const gi = Math.floor((cx + m.pts[j] * k - x0) / cell), gj = Math.floor((cy + m.pts[j + 1] * k - y0) / cell);
    if (gi >= 0 && gj >= 0 && gi < G && gj < G) g[gj * G + gi] = 1;
  }
  // a signed distance, in world units: positive inside the stone, negative outside (two-pass chamfer each way)
  const chamfer = (inside) => {
    const d = new Float32Array(G * G), BIG = 1e6;
    for (let q = 0; q < G * G; q++) d[q] = (g[q] > 0.5) === inside ? BIG : 0;
    const A = 1, B = Math.SQRT2;
    for (let y = 0; y < G; y++) for (let x = 0; x < G; x++) { const q = y * G + x; let v = d[q]; if (!v) continue;
      if (x > 0) v = Math.min(v, d[q - 1] + A); if (y > 0) { v = Math.min(v, d[q - G] + A); if (x > 0) v = Math.min(v, d[q - G - 1] + B); if (x < G - 1) v = Math.min(v, d[q - G + 1] + B); } d[q] = v; }
    for (let y = G - 1; y >= 0; y--) for (let x = G - 1; x >= 0; x--) { const q = y * G + x; let v = d[q]; if (!v) continue;
      if (x < G - 1) v = Math.min(v, d[q + 1] + A); if (y < G - 1) { v = Math.min(v, d[q + G] + A); if (x < G - 1) v = Math.min(v, d[q + G + 1] + B); if (x > 0) v = Math.min(v, d[q + G - 1] + B); } d[q] = v; }
    return d;
  };
  const din = chamfer(true), dout = chamfer(false), sdf = new Float32Array(G * G);
  for (let q = 0; q < G * G; q++) sdf[q] = (g[q] > 0.5 ? din[q] - 0.5 : 0.5 - dout[q]) * cell;
  g.set(sdf);
  Object.assign(OB, { g, n: G, x0, y0, cell, cx, cy, h });
}
function stoneAt(x, y, out) {                       // the stone's field (0 outside, 1 deep inside) and its slope
  const fx = (x - OB.x0) / OB.cell - 0.5, fy = (y - OB.y0) / OB.cell - 0.5, G = OB.n;
  const i = Math.floor(fx), j = Math.floor(fy);
  if (!OB.g || i < 1 || j < 1 || i >= G - 2 || j >= G - 2) { out[0] = -1; out[1] = out[2] = 0; return; }
  const u = fx - i, v = fy - j, g = OB.g, at = (a, b) => g[b * G + a];
  const f = (at(i, j) * (1 - u) + at(i + 1, j) * u) * (1 - v) + (at(i, j + 1) * (1 - u) + at(i + 1, j + 1) * u) * v;
  out[0] = f; out[1] = (at(i + 1, j) - at(i - 1, j) + at(i + 1, j + 1) - at(i - 1, j + 1)) / (4 * OB.cell);
  out[2] = (at(i, j + 1) - at(i, j - 1) + at(i + 1, j + 1) - at(i + 1, j - 1)) / (4 * OB.cell);
}
const SA = [0, 0, 0];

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
setTargets(WORKS[idx].id); if (STONE) { setStone(WORKS[idx].id); paintStone(WORKS[idx].id); } show(idx);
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
  else if (phase === 'release-to' && phaseT > T.release) { setTargets(WORKS[idx].id); if (STONE) { setStone(WORKS[idx].id); paintStone(WORKS[idx].id); } show(idx); phase = 'flow'; phaseT = 0; }
  else if (phase === 'flow' && phaseT > T.flow) { phase = 'gather'; phaseT = 0; }
  if (phase === 'hold' && phaseT > 0.2 && !ui.work.classList.contains('on')) ui.work.classList.add('on');
  if (phase === 'release-to' && phaseT < dt * 1.5) { for (let i = 0; i < FORM; i++) if (WT[i] > 0.3) { V[i * 3] += 0.8 + Math.random() * 1.0; V[i * 3 + 1] += (Math.random() - 0.5) * 0.8; } }
  const want = phase === 'gather' ? Math.min(1, phaseT / T.gather) : phase === 'hold' ? 1 : 0;
  pull += (want - pull) * Math.min(1, dt * 3);

  const half = bandHalf(), span = viewW / 2 + 1.6, drift = 0.78, damp0 = Math.exp(-dt * 1.6);
  const holding = phase === 'gather' || phase === 'hold';
  const pr = 0.55, pr2 = pr * pr;
  for (let i = 0; i < N; i++) {
    const a = i * 3; let x = P[a], y = P[a + 1], z = P[a + 2], vx = V[a], vy = V[a + 1], vz = V[a + 2];
    const s = SEED[i];
    // the mark is never still: every bead takes a turn of about nine seconds; for the last part of it the bead lets go,
    // is carried off downstream, and another is drawn in from the river, so glass keeps pouring in and out of the shape
    let wt = WT[i];
    if (i < FORM && !STONE) {
      const turn = (CYC[i] + t / 9) % 1, member = holding && turn > 0.16 ? pull : 0;
      if (wt > 0.6 && member < 0.5 && pull > 0.9) { vx += (0.9 + s) * dt * 8; vy += (s - 0.5) * 0.6 * dt * 8; }   // let go with a push downstream
      wt += (member - wt) * Math.min(1, dt * (member > wt ? 1.6 : 4));
      WT[i] = wt;
    }
    const former = wt > 0.002, k = 9 * wt * wt, damp = former ? Math.exp(-dt * (1.6 + 4 * wt)) : damp0;
    // the current: drift downstream, curling eddies (a cheap divergence-free field from a sine stream function)
    const ph = t * 0.35 + s * 0.3;
    const fx = drift * (0.75 + 0.5 * s) + 0.45 * Math.cos(y * 2.1 + ph) * Math.sin(x * 1.3 - ph * 0.7);
    const fy = 0.45 * 1.3 / 2.1 * Math.sin(y * 2.1 + ph) * Math.cos(x * 1.3 - ph * 0.7) * -1 + 0.08 * Math.sin(z * 2 + x + t * 0.5);
    const fz = 0.12 * Math.sin(x * 0.9 + y * 1.7 + t * 0.4 + s * 6);
    // with a stone in it the river widens and moves over to meet it, so the stone stands in open water
    const sp = STONE ? pull : 0;
    const by = bandY(x, t) * (1 - sp) + (OB.cy + 0.18 * Math.sin(x * 0.5 + t * 0.15)) * sp;
    const off = y - by, outside = Math.abs(off) - (STONE ? Math.max(half, OB.h * 0.55) : half) * (0.7 + 0.45 * s);
    let ax = (fx - vx) * 1.4, ay = (fy - vy) * 1.4 - (outside > 0 ? Math.sign(off) * outside * 3.5 : 0), az = (fz - vz) * 1.4 - (z > 0.9 ? (z - 0.9) * 3 : z < -2 ? (z + 2) * 3 : 0);
    if (former) {
      const w = 1 - wt, tx = TG[a], ty = TG[a + 1];                // the current loosens its hold as the mark takes them
      // a swell runs through the shape downstream, so its glass moves like water held in a form
      const sw = Math.sin(tx * 5.5 - t * 3.2 + ty * 2.0), sw2 = Math.cos(ty * 6.0 - t * 2.3 + tx * 1.5);
      ax = ax * w + (tx + 0.022 * sw2 - x) * k + 0.12 * wt * (0.6 + 0.4 * sw);
      ay = ay * w + (ty + 0.026 * sw - y) * k;
      az = az * w + (TG[a + 2] + 0.05 * sw - z) * k;
    }
    if (STONE && STONE_PARTS && sp > 0.01) {
      stoneAt(x, y, SA);
      // near the stone the current turns to run along its face and quickens, as water does round a rock
      const R = 0.4;
      if (SA[0] > -R) {
        const gl0 = Math.hypot(SA[1], SA[2]) + 1e-6, nx = -SA[1] / gl0, ny = -SA[2] / gl0;
        const wgt = sp * Math.min(1, (SA[0] + R) / R) ** 2, fn = fx * nx + fy * ny;
        if (fn < 0) {
          let tx = -ny, ty = nx; if (fx * tx + fy * ty < 0) { tx = -tx; ty = -ty; }
          const sp2 = Math.hypot(fx, fy) * 1.35;
          ax += ((tx * sp2) - vx) * 2.2 * wgt - fn * nx * 1.4 * wgt; ay += ((ty * sp2) - vy) * 2.2 * wgt - fn * ny * 1.4 * wgt;
        }
      }
      const edge = 0.05;                                                        // the water's lip stands off the stone by this much
      if (SA[0] > -edge) {
        const gl = Math.hypot(SA[1], SA[2]) + 1e-6, ox = -SA[1] / gl, oy = -SA[2] / gl;   // outward from the stone
        const depth = SA[0] + edge, push = sp * Math.min(40, 30 * depth / edge);
        ax += ox * push; ay += oy * push;
        const vn = vx * ox + vy * oy;                                         // what runs into the stone slides along it
        if (vn < 0) { ax -= vn * ox * 10 * sp; ay -= vn * oy * 10 * sp; }
        if (SA[0] > 0) { x += ox * SA[0] * 0.5 * sp; y += oy * SA[0] * 0.5 * sp; }   // never left standing inside
      }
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
  pos.needsUpdate = true; velAttr.needsUpdate = true;
}

// ---------- run ----------
let last = performance.now(), clock = 0;
if (reduced) {                                         // a still: the mark already made, the current at rest
  phase = 'hold'; pull = 1; ui.motto.style.opacity = 0; ui.work.classList.add('on');
  for (let n = 0; n < 400; n++) step(1 / 60, n / 60);
  draw();
  ui.nav.addEventListener('click', () => requestAnimationFrame(() => { phase = 'hold'; setTargets(WORKS[idx].id); show(idx); pull = 1; for (let n = 0; n < 300; n++) step(1 / 60, n / 60); phase = 'hold'; ui.work.classList.add('on'); draw(); }));
} else {
  (function frame(now) {
    const dt = Math.min(0.033, (now - last) / 1000); last = now; clock += dt;
    if (!document.hidden) { step(dt, clock); draw(); }
    requestAnimationFrame(frame);
  })(last);
}
window.__flux = { P, OB, step: (dt, t) => step(dt, t), render: () => draw(), state: () => ({ phase, idx, pull }) };
window.__flux.thick = () => { const w = rtA.width, h = rtA.height, b = new Uint16Array(w * h * 4); renderer.readRenderTargetPixels(rtA, 0, 0, w, h, b); let mx = 0, s = 0, c = 0; for (let i = 0; i < b.length; i += 4) { const v = THREE.DataUtils.fromHalfFloat(b[i]); if (v > mx) mx = v; if (v > 0.01) { s += v; c++; } } return { mx, mean: s / Math.max(1, c), cover: c / (w * h) }; };
