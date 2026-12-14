// The river: the whole continuous world (every scene and the passages between them) is carried in one river of
// liquid glass. It widens into a still pool at each work, so its people can be read, and narrows into a channel
// between them. The water never stops: calm when you stand still, rough while you move. Its course is drawn new
// on every visit (Heraclitus, as Plutarch quotes him: no one steps in the same river twice).
import * as THREE from 'three';

const WORKS = {
  cinna: ['Cinna', 'Riders see where the bus actually is.'],
  ludi: ['Ludi', 'Players find a game tonight.'],
  aristophanes: ['Aristophanes', 'A theatre fills its seats.'],
  wiseprint: ['Wiseprint', 'A print shop takes orders while it prints.'],
  plutarch: ['Plutarch', 'Every reader can look up a Greek word.'],
  augur: ['Augur', 'An engineer sees the fault before it comes.'],
};
const CH = {
  opening: ['Dawn · the city waits', 'For the public good', 'Seven people, each waiting for something small.'],
  workshop: ['Morning · the workshop', 'Made among them', 'Small tools, built for real days.'],
  triumph: ['The next dawn', 'The public, crowned', 'Not one man’s victory: everyone’s.'],
};
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const SCENES = ['opening', 'workshop', 'cinna', 'ludi', 'aristophanes', 'wiseprint', 'plutarch', 'augur', 'triumph'];
const N = SCENES.length, STEP = 1.3, SEAM = 0.65; // the world's layout, in picture widths (as on the frieze)
const small = matchMedia('(max-width:899px)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = document.getElementById('stage'), cap = document.getElementById('cap');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (g) => g * g * (3 - 2 * g);
const seed = new URLSearchParams(location.search).get('seed') ?? Math.random() * 1000; // a new course every visit

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
stage.appendChild(renderer.domElement);
const loader = new THREE.TextureLoader(), cache = new Map();
const blank = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); blank.needsUpdate = true;
function tex(name) {
  if (!name) return blank;
  if (!cache.has(name)) {
    const t = loader.load(`frieze/${name}${small ? '-s' : ''}.webp`);
    t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false;
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; cache.set(name, t);
  }
  return cache.get(name);
}

const mat = new THREE.ShaderMaterial({
  uniforms: {
    s0: { value: blank }, s1: { value: blank }, m0: { value: blank }, m1: { value: blank }, m2: { value: blank },
    k: { value: 0 }, c: { value: 0.5 }, time: { value: 0 }, seed: { value: seed }, rough: { value: 0 },
    view: { value: new THREE.Vector4() }, end: { value: (N - 1) * STEP + 1 }, lamp: { value: new THREE.Vector2(0.4, 0.3) },
  },
  vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: /* glsl */`
    precision highp float;
    uniform sampler2D s0, s1, m0, m1, m2; // scene k, scene k+1, passage k-1, k, k+1
    uniform float k, c, time, seed, rough, end; uniform vec4 view; uniform vec2 lamp;
    const float STEP = ${STEP.toFixed(2)}, SEAM = ${SEAM.toFixed(2)};
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p){ return noise(p) * 0.55 + noise(p * 2.1 + 3.1) * 0.3 + noise(p * 4.3 + 7.7) * 0.15; }
    vec4 at(sampler2D t, float s0_, vec2 p){ float u = p.x - s0_; return (u < 0.0 || u > 1.0) ? vec4(0.0) : vec4(texture2D(t, vec2(u, 1.0 - p.y)).rgb, 1.0); }
    // the world at a point: scenes, with the passages painted between them laid over
    vec3 world(vec2 p){
      p.y = clamp(p.y, 0.002, 0.998);
      vec4 o = vec4(0.0);
      vec4 a = at(s0, k * STEP, p); if (a.a > 0.0) o = a;
      vec4 b = at(s1, (k + 1.0) * STEP, p); if (b.a > 0.0) o = b;
      vec4 e = at(m0, (k - 1.0) * STEP + SEAM, p); if (e.a > 0.0) o = e;
      vec4 f = at(m1, k * STEP + SEAM, p); if (f.a > 0.0) o = f;
      vec4 g = at(m2, (k + 1.0) * STEP + SEAM, p); if (g.a > 0.0) o = g;
      return o.a > 0.0 ? o.rgb : vec3(0.16, 0.2, 0.24);
    }
    // how much of a pool the river is here: 1 at a work, 0 in the channel between two works
    float pool(float s){ float d = abs(fract((s - 0.5) / STEP + 0.5) - 0.5) * STEP; return 1.0 - smoothstep(0.47, 0.64, d); }
    void main(){
      vec3 paper = vec3(0.969, 0.953, 0.918);
      vec2 px = vec2(gl_FragCoord.x, view.w - gl_FragCoord.y); // y down, in device px
      float s = c + (px.x - view.z * 0.5) / view.x; // along the river, in picture widths
      float y = (px.y - view.y) / view.x * (2688.0 / 1152.0); // across, 0..1 is the picture's height
      float P = pool(s);
      // the course: straight through each pool, wandering in the channels, different on every visit
      float wander = (sin(s * 2.3 + seed) * 0.6 + sin(s * 5.1 + seed * 1.7) * 0.4) * 0.34 * (1.0 - P);
      float mid = 0.5 + wander;
      float bank = (fbm(vec2(s * 7.0 + seed, time * 0.05)) - 0.5) * 0.06;
      float half_ = mix(0.11, 0.5, P) + bank;
      float ends = smoothstep(-0.25, 0.05, s) * (1.0 - smoothstep(end - 0.05, end + 0.25, s)); // a spring and a mouth
      half_ *= ends;
      float d = abs(y - mid) - half_;
      float w = 1.2 / view.x * 2.333;
      float water = 1.0 - smoothstep(-w, w, d);
      // the bank: its damp edge and the shade the water throws
      vec3 col = paper * (1.0 - 0.10 * exp(-max(d, 0.0) * 40.0));
      if (water > 0.0) {
        // where you are in the water: straightened in the channels so the world runs through them
        vec2 p = vec2(s, mix(y, 0.5 + (y - mid) / max(half_, 0.001) * 0.5 * mix(0.3, 1.0, P), 1.0 - P));
        // the current: always moving, harder in the channels and while you travel
        float amp = (0.0025 + 0.022 * (1.0 - P) + 0.03 * rough);
        vec2 q = vec2(s * 9.0 - time * 0.9, y * 6.0);
        vec2 flow = vec2(fbm(q) - 0.5, fbm(q + 11.3) - 0.5);
        vec2 dp = flow * amp * vec2(1.0, 2.0);
        vec3 wc;
        wc.r = world(p + dp * 1.08).r; wc.g = world(p + dp).g; wc.b = world(p + dp * 0.92).b;
        // the water's skin: ripples catch the light, the edge thickens into glass and splits into colour
        float rim = exp(-abs(d) * 90.0);
        // broad swells only, never specks: the light lies along the water in long soft bands
        vec2 Q = vec2(s * 2.2 - time * 0.25, y * 1.4);
        vec2 gq = vec2(noise(Q + vec2(0.15, 0.0)) - noise(Q - vec2(0.15, 0.0)), noise(Q + vec2(0.0, 0.15)) - noise(Q - vec2(0.0, 0.15)));
        vec3 n = normalize(vec3(-gq * (1.2 + 2.0 * (1.0 - P) + 2.0 * rough), 1.0));
        vec2 uvn = vec2(px.x / view.z, px.y / view.w);
        vec3 L = normalize(vec3(lamp - uvn, 0.7));
        float spec = pow(max(dot(reflect(-L, n), vec3(0, 0, 1)), 0.0), 14.0);
        wc = mix(wc, wc * vec3(0.9, 0.97, 1.04), 0.25 * (1.0 - P));
        wc += spec * 0.12 + rim * 0.35;
        wc.r += rim * 0.08; wc.b += exp(-abs(d + 0.01) * 90.0) * 0.12;
        col = mix(col, wc, water);
      }
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const scn = new THREE.Scene(); scn.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
const cam = new THREE.Camera();

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight, dpr = renderer.getPixelRatio();
  renderer.setSize(w, h, false);
  // a pool is one picture: as large as the screen allows, leaving room for the words
  const H = small ? Math.min(h - 280, w * 1.1 / 2.333 * 1.7) : Math.min(h - 260, w * 0.94 / 2.333);
  const W = H * 2688 / 1152, top = small ? (h - H) / 2 - 20 : (h - 150 - H) / 2 + 60;
  mat.uniforms.view.value.set(W * dpr, top * dpr, w * dpr, h * dpr);
}
addEventListener('resize', resize); resize();

let target = 0, pos = 0;
function read() {
  const run = document.getElementById('run'), max = run.offsetHeight - innerHeight;
  const p = max > 0 ? clamp(scrollY / max) : 0, raw = p * (N - 1), k = Math.floor(raw), f = raw - k;
  target = Math.min(N - 1, k + ease(clamp((f - 0.25) / 0.75)));
}
addEventListener('scroll', read, { passive: true }); read();

let shown = -1;
function caption(i) {
  if (i === shown) return; shown = i;
  const s = SCENES[i], work = WORKS[s];
  const w = SCENES.slice(0, i).filter((x) => WORKS[x]).length;
  const [k, name, line] = work ? [`${ROMAN[w]} of VII`, work[0], work[1]] : CH[s];
  cap.classList.add('swap');
  setTimeout(() => { cap.innerHTML = `<div class="k">${k}</div><h2>${name}</h2><p>${line}</p>`; cap.classList.remove('swap'); }, 180);
}

const lamp = { x: 0.4, y: 0.3, tx: 0.4, ty: 0.3, at: 0 };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { lamp.tx = e.clientX / innerWidth; lamp.ty = e.clientY / innerHeight; lamp.at = performance.now(); } });

let rough = 0, last = 0;
function frame(now) {
  const prev = pos;
  pos += (target - pos) * (reduce ? 1 : 0.06);
  // the water roughens while you travel and settles when you stop
  rough += (clamp(Math.abs(pos - prev) * 30) - rough) * 0.08;
  const k = Math.min(N - 2, Math.floor(pos)), u = mat.uniforms;
  u.k.value = k; u.c.value = pos * STEP + 0.5;
  u.s0.value = tex(SCENES[k]); u.s1.value = tex(SCENES[k + 1]);
  u.m0.value = tex(k > 0 ? `seam-${k - 1}` : null); u.m1.value = tex(`seam-${k}`); u.m2.value = tex(k + 1 < N - 1 ? `seam-${k + 1}` : null);
  u.time.value = reduce ? 0 : now / 1000; u.rough.value = reduce ? 0 : rough;
  if (now - lamp.at > 2500) { lamp.tx = 0.5 + 0.3 * Math.sin(now * 0.00025); lamp.ty = 0.32 + 0.1 * Math.sin(now * 0.0004); }
  lamp.x += (lamp.tx - lamp.x) * 0.08; lamp.y += (lamp.ty - lamp.y) * 0.08; u.lamp.value.set(lamp.x, lamp.y);
  caption(Math.round(pos));
  renderer.render(scn, cam);
  last = now;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// warm the next pictures so the river never shows an empty bed
SCENES.forEach((s) => tex(s)); for (let i = 0; i < N - 1; i++) tex(`seam-${i}`);
