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
    sP: { value: blank }, s0: { value: blank }, s1: { value: blank }, mP: { value: blank }, m0: { value: blank }, m1: { value: blank },
    at: { value: new Float32Array(6) }, cen: { value: new THREE.Vector3() },
    c: { value: 0.5 }, time: { value: 0 }, seed: { value: seed }, rough: { value: 0 },
    view: { value: new THREE.Vector4() }, lamp: { value: new THREE.Vector2(0.4, 0.3) },
  },
  vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: /* glsl */`
    precision highp float;
    uniform sampler2D sP, s0, s1, mP, m0, m1; // the scenes before, here and next; the passages before, after and after next
    uniform float at[6]; uniform vec3 cen; // where each picture starts along the river; the three pools' centres
    uniform float c, time, seed, rough; uniform vec4 view; uniform vec2 lamp;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p){ return noise(p) * 0.55 + noise(p * 2.1 + 3.1) * 0.3 + noise(p * 4.3 + 7.7) * 0.15; }
    void lay(inout vec3 o, inout float a, sampler2D t, float start, vec2 p){
      float u = p.x - start; if (u < 0.0 || u > 1.0) return;
      float wgt = smoothstep(0.0, 0.035, u) * smoothstep(1.0, 0.965, u); // soft ends, so the world fades into open water
      o = mix(o, texture2D(t, vec2(u, 1.0 - p.y)).rgb, wgt); a = max(a, wgt);
    }
    vec3 world(vec2 p){
      p.y = clamp(p.y, 0.002, 0.998);
      vec3 o = vec3(0.13, 0.19, 0.24); float a = 0.0; // the river bed where no picture lies
      lay(o, a, sP, at[0], p); lay(o, a, s0, at[1], p); lay(o, a, s1, at[2], p);
      lay(o, a, mP, at[3], p); lay(o, a, m0, at[4], p); lay(o, a, m1, at[5], p);
      return o;
    }
    float pool(float s){ float d = min(abs(s - cen.x), min(abs(s - cen.y), abs(s - cen.z))); return 1.0 - smoothstep(0.47, 0.64, d); }
    // the water's surface: two sets of ripples carried by the current at different speeds, stretched along it in the channels
    float surf(vec2 q, float P){
      vec2 sc = mix(vec2(2.5, 11.0), vec2(5.0, 7.0), P);
      return fbm(vec2(q.x * sc.x - time * 0.9, q.y * sc.y)) * 0.6 + fbm(vec2(q.x * sc.x * 1.7 - time * 1.5 + 5.0, q.y * sc.y * 1.3 + time * 0.15)) * 0.4;
    }
    void main(){
      vec3 paper = vec3(0.969, 0.953, 0.918);
      vec2 px = vec2(gl_FragCoord.x, view.w - gl_FragCoord.y);
      float s = c + (px.x - view.z * 0.5) / view.x;
      float y = (px.y - view.y) / view.x * (2688.0 / 1152.0);
      float P = pool(s);
      float wander = (sin(s * 2.3 + seed) * 0.6 + sin(s * 5.1 + seed * 1.7) * 0.4) * 0.34 * (1.0 - P);
      float mid = 0.5 + wander;
      // the banks are wet and moving: the water laps along them with the current
      float bank = (fbm(vec2(s * 6.0 - time * 0.35 + seed, time * 0.2)) - 0.5) * 0.07 + sin(s * 18.0 - time * 2.2) * 0.006;
      float half_ = mix(0.11, 0.5, P) + bank;
      float d = abs(y - mid) - half_;
      float w = 1.2 / view.x * 2.333;
      float water = 1.0 - smoothstep(-w, w, d);
      vec3 col = paper * (1.0 - 0.10 * exp(-max(d, 0.0) * 40.0));
      // the damp line the water leaves on the bank, drying as it moves
      col *= 1.0 - 0.05 * exp(-max(d, 0.0) * 140.0) * (0.6 + 0.4 * sin(s * 9.0 - time * 1.3));
      if (water > 0.0) {
        vec2 p = vec2(s, mix(y, 0.5 + (y - mid) / max(half_, 0.001) * 0.5 * mix(0.3, 1.0, P), 1.0 - P));
        vec2 q = vec2(s, y);
        float e = 0.004;
        float h0 = surf(q, P);
        vec2 g = vec2(surf(q + vec2(e, 0.0), P) - h0, surf(q + vec2(0.0, e), P) - h0) / e;
        // the world seen through moving water: it sways in the pools and streams in the channels
        float amp = 0.0011 + 0.0035 * (1.0 - P) + 0.004 * rough;
        vec2 dp = g * amp;
        vec3 wc;
        wc.r = world(p + dp * 1.1).r; wc.g = world(p + dp).g; wc.b = world(p + dp * 0.9).b;
        vec3 n = normalize(vec3(-g * 0.05, 1.0));
        // light on the water: the sky's sheen where the surface tilts, and moving lines of focused light
        float fres = clamp(1.0 - n.z, 0.0, 1.0);
        wc = mix(wc, vec3(0.96, 0.97, 1.0), clamp(fres * 6.0, 0.0, 0.35));
        float ridge = 1.0 - abs(2.0 * fbm(vec2(s * 3.0 - time * 0.7, y * 4.0 + time * 0.12) + g * 0.002) - 1.0);
        wc += vec3(1.0, 0.97, 0.9) * pow(ridge, 7.0) * mix(0.16, 0.08, P);
        vec2 uvn = px / view.zw;
        vec3 L = normalize(vec3(lamp - uvn, 0.7));
        wc += pow(max(dot(reflect(-L, n), vec3(0, 0, 1)), 0.0), 10.0) * 0.08;
        wc = mix(wc, wc * vec3(0.9, 0.97, 1.04), 0.25 * (1.0 - P));
        float rim = exp(-abs(d) * 90.0);
        wc += rim * 0.32; wc.r += rim * 0.08; wc.b += exp(-abs(d + 0.01) * 90.0) * 0.12;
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

// scrolling moves you along the river; the current carries it on by itself, slow in the pools, quick in the channels,
// and round again from the triumph to the dawn, so the river never stops
const L = N * STEP + 0.4; // one full course, with open water between the last scene and the first
const centre = (i) => i * STEP + 0.5;
const poolAt = (s) => { let d = Math.min(Math.abs(s - L - 0.5), Math.abs(s - centre(N - 1) + L)); for (let i = 0; i < N; i++) d = Math.min(d, Math.abs(s - centre(i))); return 1 - ease(clamp((d - 0.47) / 0.17)); };
let target = 0, pos = 0, drift = 0;
function read() {
  const run = document.getElementById('run'), max = run.offsetHeight - innerHeight;
  target = (max > 0 ? clamp(scrollY / max) : 0) * (N - 1) * STEP;
}
addEventListener('scroll', read, { passive: true }); read();
const wrap = (x) => ((x % L) + L) % L;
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
const FLOW = reduce ? 0 : (new URLSearchParams(location.search).get('flow') ?? 0.085); // picture widths a second in a channel
function frame(now) {
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
  const prev = pos;
  pos += (target - pos) * (reduce ? 1 : 0.06);
  rough += (clamp(Math.abs(pos - prev) * 25) - rough) * 0.08; // the water roughens while you travel
  const cw = wrap(pos + 0.5 + drift);
  drift += dt * FLOW * (0.3 + 0.7 * (1 - poolAt(cw)));
  // which pictures lie around you, and where each starts along this stretch of river
  const k = Math.min(N - 1, Math.floor(cw / STEP)), u = mat.uniforms;
  const kp = (k + N - 1) % N, kn = (k + 1) % N;
  const sp = k > 0 ? (k - 1) * STEP : (N - 1) * STEP - L, sn = k < N - 1 ? (k + 1) * STEP : L;
  u.sP.value = tex(SCENES[kp]); u.s0.value = tex(SCENES[k]); u.s1.value = tex(SCENES[kn]);
  const seamAt = (j) => (j >= 0 && j <= N - 2 ? [tex(`seam-${j}`), j * STEP + SEAM] : [blank, -99]);
  const [tP, aP] = seamAt(k - 1), [t0, a0] = seamAt(k), [t1, a1] = seamAt(k + 1);
  u.mP.value = tP; u.m0.value = t0; u.m1.value = t1;
  u.at.value.set([sp, k * STEP, sn, aP, a0, a1]);
  u.cen.value.set(sp + 0.5, k * STEP + 0.5, sn + 0.5);
  u.c.value = cw;
  u.time.value = reduce ? 0 : now / 1000; u.rough.value = reduce ? 0 : rough;
  if (now - lamp.at > 2500) { lamp.tx = 0.5 + 0.3 * Math.sin(now * 0.00025); lamp.ty = 0.32 + 0.1 * Math.sin(now * 0.0004); }
  lamp.x += (lamp.tx - lamp.x) * 0.08; lamp.y += (lamp.ty - lamp.y) * 0.08; u.lamp.value.set(lamp.x, lamp.y);
  // the words follow whichever work is in front of you
  const near = Math.round((cw - 0.5) / STEP);
  caption(near >= N ? 0 : clamp(near, 0, N - 1));
  renderer.render(scn, cam);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
// warm the next pictures so the river never shows an empty bed
SCENES.forEach((s) => tex(s)); for (let i = 0; i < N - 1; i++) tex(`seam-${i}`);
