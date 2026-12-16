// The river: the whole continuous world (every scene and the passages between them) is carried in one river of
// liquid glass. It widens into a still pool at each work, so its people can be read, and narrows into a channel
// between them. The water never stops: calm when you stand still, rough while you move. Its course is drawn new
// on every visit (Heraclitus, as Plutarch quotes him: no one steps in the same river twice).
import * as THREE from 'three';

const WORKS = {
  cinna: ['Cinna', 'Riders see where the bus actually is.', '../glass/cinna.html'],
  ludi: ['Ludi', 'Players find a game tonight.', 'https://nikolasneofytou.com/work/ludi.html'],
  aristophanes: ['Aristophanes', 'A theatre fills its seats.', 'https://nikolasneofytou.com/work/aristophanes.html'],
  wiseprint: ['Wiseprint', 'A print shop takes orders while it prints.', 'https://nikolasneofytou.com/work/wiseprint.html'],
  plutarch: ['Plutarch', 'Every reader can look up a Greek word.', 'https://nikolasneofytou.com/work/plutarch.html'],
  augur: ['Augur', 'An engineer sees the fault before it comes.', 'https://nikolasneofytou.com/work/augur.html'],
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
    // the river's course: an even body of water, gently wandering and breathing, different on every visit
    float mid(float s){ return 0.5 + 0.045 * sin(s * 1.7 + seed) + 0.025 * sin(s * 4.1 + seed * 2.3); }
    float halfw(float s){ return 0.475 + 0.03 * sin(s * 2.9 + seed * 0.7) + (fbm(vec2(s * 5.0 + seed, 1.0)) - 0.5) * 0.04; }
    // the surface, streaked along the current the way moving water is
    float ripple(vec2 u){ return fbm(vec2(u.x * 3.0, u.y * 13.0)) * 0.65 + fbm(vec2(u.x * 7.0 + 2.0, u.y * 26.0)) * 0.35; }
    void main(){
      vec3 paper = vec3(0.969, 0.953, 0.918);
      vec2 px = vec2(gl_FragCoord.x, view.w - gl_FragCoord.y);
      float s = c + (px.x - view.z * 0.5) / view.x;
      float y = (px.y - view.y) / view.x * (2688.0 / 1152.0);
      float m = mid(s), hw = halfw(s);
      float across = (y - m) / hw; // -1 at the near bank, 1 at the far one
      float d = (abs(y - m) - hw);
      float w = 1.3 / view.x * 2.333;
      float water = 1.0 - smoothstep(-w, w, d);
      // the bank: pale dry stone, darker and glossy where the water has just been
      float wet = exp(-max(d, 0.0) * 55.0);
      vec3 col = paper * (1.0 - 0.13 * wet) - vec3(0.02, 0.015, 0.0) * wet;
      col *= 1.0 - 0.06 * exp(-max(d, 0.0) * 12.0);
      if (water > 0.0) {
        float depth = 1.0 - across * across; // shallow at the banks, deep in the middle
        // the current: fastest mid-stream, slow at the banks, following the river's bends
        float slope = (mid(s + 0.01) - mid(s - 0.01)) / 0.02;
        vec2 dir = normalize(vec2(1.0, slope));
        float speed = 0.35 + 0.65 * depth;
        // flow-map: two copies of the surface slide downstream in turn and cross-fade, so it streams forever
        float ph = time * 0.42;
        float f1 = fract(ph), f2 = fract(ph + 0.5), w1 = 1.0 - abs(1.0 - 2.0 * f1);
        vec2 q = vec2(s, y);
        vec2 u1 = q + dir * f1 * 0.55 * speed, u2 = q + dir * f2 * 0.55 * speed + vec2(0.37, 0.19);
        float e = 0.003;
        vec2 g1 = vec2(ripple(u1 + vec2(e, 0.0)) - ripple(u1 - vec2(e, 0.0)), ripple(u1 + vec2(0.0, e)) - ripple(u1 - vec2(0.0, e))) / (2.0 * e);
        vec2 g2 = vec2(ripple(u2 + vec2(e, 0.0)) - ripple(u2 - vec2(e, 0.0)), ripple(u2 + vec2(0.0, e)) - ripple(u2 - vec2(0.0, e))) / (2.0 * e);
        vec2 g = mix(g2, g1, w1);
        // a slow swell under the ripples
        vec2 sw = vec2(noise(vec2(s * 1.5 - time * 0.3, y * 2.0)) - 0.5, noise(vec2(s * 1.5 - time * 0.3 + 4.0, y * 2.0)) - 0.5);
        float amp = (0.00045 + 0.0016 * rough) * (0.4 + 0.6 * depth);
        vec2 dp = g * amp + sw * 0.004 * depth;
        vec3 wc;
        wc.r = world(q + dp * 1.12).r; wc.g = world(q + dp).g; wc.b = world(q + dp * 0.88).b;
        // the water's own colour: clear in the shallows, a cool green-blue body in the deep
        wc = mix(wc, wc * vec3(0.8, 0.92, 0.95) + vec3(0.0, 0.015, 0.025), 0.3 * depth);
        vec3 n = normalize(vec3(-g * 0.022, 1.0));
        // the sky lying on the surface, broken by the current into long moving streaks
        float sheen = clamp(length(g) * 0.018 - 0.05, 0.0, 1.0);
        wc = mix(wc, vec3(0.93, 0.95, 0.98), sheen * 0.32);
        vec2 uvn = px / view.zw;
        vec3 Lt = normalize(vec3(lamp - uvn, 0.55));
        wc += vec3(1.0, 0.97, 0.9) * pow(max(dot(reflect(-Lt, n), vec3(0, 0, 1)), 0.0), 18.0) * 0.18;
        // light focused by the ripples onto the shallow bed
        float ridge = 1.0 - abs(2.0 * ripple(u1 * 0.7) - 1.0);
        wc += vec3(1.0, 0.96, 0.85) * pow(ridge, 8.0) * 0.07 * (1.0 - depth);
        // the bank's shade on the water, and the bright thin line where water meets stone
        wc *= 1.0 - 0.18 * exp(-abs(d) * 70.0);
        wc += 0.18 * exp(-abs(d) * 260.0);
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
  const H = small ? Math.min(h - 330, w * 1.1 / 2.333 * 1.7) : Math.min(h - 320, w * 0.94 / 2.333);
  const W = H * 2688 / 1152, top = small ? (h - 200 - H) / 2 + 40 : Math.max(70, (h - 250 - H) / 2 + 60);
  mat.uniforms.view.value.set(W * dpr, top * dpr, w * dpr, h * dpr);
}
addEventListener('resize', resize); resize();

// scrolling moves you along the river; the current carries it on by itself, slow in the pools, quick in the channels,
// and round again from the triumph to the dawn, so the river never stops
const L = N * STEP + 0.4; // one full course, with open water between the last scene and the first
const centre = (i) => i * STEP + 0.5;
const poolAt = (s) => { let d = Math.min(Math.abs(s - L - 0.5), Math.abs(s - centre(N - 1) + L)); for (let i = 0; i < N; i++) d = Math.min(d, Math.abs(s - centre(i))); return 1 - ease(clamp((d - 0.47) / 0.17)); };
// you don't scroll the river; it runs by itself. You step in on a stone, and the current hurries you to that work.
let drift = 0, chase = null;
const wrap = (x) => ((x % L) + L) % L;
let shown = -1;
function caption(i) {
  if (i === shown) return; shown = i;
  const s = SCENES[i], work = WORKS[s];
  const w = SCENES.slice(0, i).filter((x) => WORKS[x]).length;
  const [k, name, line] = work ? [`${ROMAN[w]} of VII`, work[0], work[1]] : CH[s];
  cap.classList.add('swap');
  setTimeout(() => { cap.innerHTML = `<div class="k">${k}</div><h2>${name}</h2><p>${line}</p>${work ? `<a href="${work[2]}">Step in</a>` : ''}`; cap.classList.remove('swap'); }, 180);
  stones.forEach((b, j) => b.classList.toggle('on', j === i));
  if (small) nav.scrollTo({ left: stones[i].offsetLeft - nav.clientWidth / 2 + stones[i].offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
}

const lamp = { x: 0.4, y: 0.3, tx: 0.4, ty: 0.3, at: 0 };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { lamp.tx = e.clientX / innerWidth; lamp.ty = e.clientY / innerHeight; lamp.at = performance.now(); } });

const nav = document.getElementById('stones');
const stones = SCENES.map((sc, i) => {
  const b = document.createElement('button');
  b.textContent = WORKS[sc] ? WORKS[sc][0] : { opening: 'Dawn', workshop: 'Workshop', triumph: 'Triumph' }[sc];
  b.addEventListener('click', () => { chase = i * STEP + 0.5; });
  nav.appendChild(b); return b;
});
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const cur = Math.round((wrap(0.5 + drift) - 0.5) / STEP) % N; chase = ((cur + (e.key === 'ArrowRight' ? 1 : N - 1)) % N) * STEP + 0.5; } });
stage.addEventListener('click', () => { const a = cap.querySelector('a'); if (a) location.href = a.href; });
let rough = 0, last = 0;
const FLOW = reduce ? 0 : (new URLSearchParams(location.search).get('flow') ?? 0.06); // picture widths a second in a channel
function frame(now) {
  const dt = last ? Math.min(0.1, (now - last) / 1000) : 0; last = now;
  let cw = wrap(0.5 + drift), v = FLOW * (0.45 + 0.55 * (1 - poolAt(cw))); // a gentle pause at each work, never a stop
  if (chase !== null) { // the river only runs one way: to reach a work it carries you on, round the loop if need be
    const ahead = wrap(chase - cw);
    if (ahead < 0.004 || ahead > L - 0.004) chase = null;
    else if (reduce) { drift += ahead; chase = null; } else v = Math.max(v, Math.min(2.4, ahead * 2.2 + 0.05));
  }
  drift += dt * v; cw = wrap(0.5 + drift);
  rough += (clamp((v - FLOW) * 1.2) - rough) * 0.06; // the water roughens while it hurries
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
