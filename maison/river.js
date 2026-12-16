// The river. A real river runs towards you between two pale banks, the sky lying on its surface. Out of its waves
// each work rises as a figure of water, stands for a while, and sinks back; then the next one forms. A figure that
// has risen can be touched: it lights, and a click steps into the work. A new work is one more entry in FIGS.
import * as THREE from 'three';

const FIGS = [
  // id, name, line, link, picture (figures on a clear ground: alpha is the figure)
  ['cinna', 'Cinna', 'Riders see where the bus actually is.', '../glass/cinna.html', 'river/cinna.webp'],
];
const small = matchMedia('(max-width:899px)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = document.getElementById('stage'), cap = document.getElementById('cap'), nav = document.getElementById('stones');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const seed = +(new URLSearchParams(location.search).get('seed') ?? Math.random() * 100);

const renderer = new THREE.WebGLRenderer({ antialias: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
stage.appendChild(renderer.domElement);
const loader = new THREE.TextureLoader();
const pics = FIGS.map((f) => { const t = loader.load(f[4]); t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; });
const ASPECT = 2048 / 662;

const mat = new THREE.ShaderMaterial({
  uniforms: {
    fig: { value: pics[0] }, rise: { value: 0 }, hover: { value: 0 }, time: { value: 0 }, seed: { value: seed },
    res: { value: new THREE.Vector2() }, box: { value: new THREE.Vector4() }, sun: { value: new THREE.Vector2(0.64, 0.8) },
  },
  vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: /* glsl */`
    precision highp float;
    uniform sampler2D fig; uniform float rise, hover, time, seed; uniform vec2 res, sun; uniform vec4 box;
    const float HZ = 0.66, CAM = 1.5; // the horizon's height on screen; the eye's height above the water
    const float ASP = ${ASPECT.toFixed(4)};
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
      return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y); }
    float fbm(vec2 p){ return noise(p) * 0.5 + noise(p * 2.03 + 3.1) * 0.28 + noise(p * 4.07 + 7.7) * 0.14 + noise(p * 8.1 + 1.3) * 0.08; }
    const vec3 cream = vec3(0.969, 0.953, 0.918);
    vec3 sky(float up){ return mix(cream, vec3(0.80, 0.87, 0.95), smoothstep(0.0, 0.5, up)); }
    float course(float z){ return 3.2 * sin(z * 0.07 + seed) + 1.2 * sin(z * 0.16 + seed * 1.7) - 3.2 * sin(6.0 * 0.07 + seed) - 1.2 * sin(6.0 * 0.16 + seed * 1.7); } // centred where the figures stand
    float halfw(float z){ return 3.4 + 0.7 * sin(z * 0.09 + seed * 0.5) + (noise(vec2(z * 0.8, seed)) - 0.5) * 0.5; }
    // the water's surface: long ripples carried towards you, two copies sliding in turn so they never stop
    float surf(vec2 w){
      float ph = time * 0.35, f1 = fract(ph), f2 = fract(ph + 0.5), k = 1.0 - abs(1.0 - 2.0 * f1);
      vec2 a = vec2(w.x * 1.6, w.y * 0.55 + f1 * 1.2), b = vec2(w.x * 1.6 + 3.7, w.y * 0.55 + f2 * 1.2 + 1.9);
      return mix(fbm(b), fbm(a), k) + 0.35 * fbm(vec2(w.x * 0.4 - time * 0.05, w.y * 0.2 + time * 0.25));
    }
    vec3 water(vec2 uv, vec2 bend, out float isWater){
      float yy = uv.y;
      isWater = 0.0;
      if (yy >= HZ) {
        // above the horizon: sky, and far hills in a haze
        float up = (yy - HZ) / (1.0 - HZ);
        vec3 c = sky(up);
        // two ranges of hills in the haze, the far one paler (the Troodos seen from the plain)
        float far = HZ + 0.012 + 0.11 * pow(fbm(vec2(uv.x * 1.4 + seed, 1.0)), 1.6);
        float near = HZ + 0.004 + 0.06 * pow(fbm(vec2(uv.x * 3.1 + seed * 2.0, 5.0)), 2.2);
        c = mix(c, mix(c, vec3(0.62, 0.68, 0.76), 0.5), smoothstep(far + 0.002, far - 0.002, yy));
        c = mix(c, mix(c, vec3(0.52, 0.56, 0.52), 0.55), smoothstep(near + 0.002, near - 0.002, yy));
        float sg = exp(-length((uv - sun) * vec2(1.0, 1.4)) * 9.0);
        return c + vec3(1.0, 0.92, 0.75) * sg * 0.25;
      }
      float z = CAM / (HZ - yy);
      float x = (uv.x - 0.5) * (res.x / res.y) * z;
      float off = (x - course(z)) / halfw(z);
      float fog = smoothstep(12.0, 70.0, z);
      if (abs(off) > 1.0) {
        // the banks: pale stone, darker where wet, fading into haze
        float edge = abs(off) - 1.0;
        // limestone and dry earth, with low scrub further from the water
        float grain = fbm(vec2(x * 1.2, z * 0.9));
        vec3 c = mix(vec3(0.90, 0.86, 0.78), vec3(0.83, 0.78, 0.68), grain);
        float scrub = smoothstep(0.55, 0.7, fbm(vec2(x * 0.7 + 9.0, z * 0.5))) * smoothstep(0.15, 0.6, edge);
        c = mix(c, vec3(0.55, 0.58, 0.45), scrub * 0.55);
        c *= 1.0 - 0.22 * exp(-edge * 10.0); // damp at the water's edge
        return mix(c, cream, fog);
      }
      isWater = 1.0;
      vec2 w = vec2(x, z);
      float e = 0.06 * (1.0 + z * 0.05);
      float detail = 1.0 - smoothstep(6.0, 40.0, z); // far water is smooth; near water shows its ripples
      vec2 g = vec2(surf(w + vec2(e, 0.0)) - surf(w - vec2(e, 0.0)), surf(w + vec2(0.0, e)) - surf(w - vec2(0.0, e))) / (2.0 * e);
      vec3 n = normalize(vec3(-g.x * 0.35 * detail + bend.x, 1.0, -g.y * 0.35 * detail + bend.y));
      vec3 v = normalize(vec3(x, -CAM, z));
      vec3 r = reflect(v, n);
      float fres = 0.03 + 0.97 * pow(1.0 - clamp(-dot(v, n), 0.0, 1.0), 5.0);
      // the river's own body: Athenian blue, deepest mid-stream, lighter over the shallows at the banks
      vec3 body = mix(vec3(0.05, 0.27, 0.52), vec3(0.20, 0.45, 0.62), smoothstep(0.5, 1.0, abs(off)));
      vec3 c = mix(body, sky(clamp(r.y, 0.0, 1.0)), fres);
      // the sun's path on the water: broad and soft
      vec3 sd = normalize(vec3((sun.x - 0.5) * 3.0, (sun.y - HZ) * 2.0, 1.0));
      c += vec3(1.0, 0.93, 0.8) * pow(max(dot(r, sd), 0.0), 40.0) * 0.35 * (0.5 + 0.5 * detail);
      // a thin bright line where the water meets the stone
      c += 0.12 * exp(-(1.0 - abs(off)) * 40.0);
      return mix(c, cream, fog * 0.9);
    }
    void main(){
      vec2 uv = gl_FragCoord.xy / res;
      float iw;
      vec3 col = water(uv, vec2(0.0), iw);
      // the figure of water: where it stands, it is made of the river itself, bent and lit
      vec2 fu = (gl_FragCoord.xy - box.xy) / box.zw; // 0..1 over the figure's picture, y up
      if (fu.x > 0.0 && fu.x < 1.0 && fu.y > -0.6 && fu.y < 1.0) {
        float wob = (noise(vec2(fu.x * 18.0, fu.y * 6.0 - time * 1.5)) - 0.5) * 0.02 * (1.0 - rise);
        if (fu.y >= 0.0) {
          vec4 f = texture2D(fig, vec2(fu.x + wob, fu.y));
          f.a *= smoothstep(0.0, 0.02, fu.x) * smoothstep(1.0, 0.98, fu.x);
          // it rises from the water line: its top edge is a moving water-front
          float front = rise * 1.18 - 0.09 + (fbm(vec2(fu.x * 9.0, time * 0.8)) - 0.5) * 0.16;
          float shown = smoothstep(front, front - 0.05, fu.y);
          float a = f.a * shown;
          if (a > 0.002) {
            float d = 2.0 / box.z;
            float ax = texture2D(fig, fu + vec2(d, 0.0)).a - texture2D(fig, fu - vec2(d, 0.0)).a;
            float ay = texture2D(fig, fu + vec2(0.0, d * ASP)).a - texture2D(fig, fu - vec2(0.0, d * ASP)).a;
            float iw2;
            // it is made of the river: inside it you see the water beneath its feet, bent by its shape and rising through it
            float by = box.y / res.y;
            vec2 inside = vec2(uv.x + ax * 0.06, by - 0.015 - (uv.y - by) * 0.35 + ay * 0.04);
            vec3 through = water(inside, vec2(ax, ay) * 0.6, iw2);
            float lum = dot(f.rgb, vec3(0.333));
            vec3 c = through * 0.92 + vec3(0.85, 0.93, 1.0) * clamp((lum - 0.5) * 1.0, 0.0, 0.42); // clear water, lit only on its cut lines
            // water running down inside it, and its rim catching the sky
            c += vec3(0.9, 0.95, 1.0) * pow(noise(vec2(fu.x * 40.0, fu.y * 8.0 + time * 1.2)), 6.0) * 0.18;
            c += length(vec2(ax, ay)) * 0.35;
            c = mix(c, vec3(0.10, 0.36, 0.62), 0.18); // it keeps the river's blue
            c += hover * 0.12;
            col = mix(col, c, a);
          }
          // where it meets the river: the water is pulled up around its feet
          float foot = exp(-fu.y * 60.0) * texture2D(fig, vec2(fu.x, 0.02)).a * rise;
          col = mix(col, vec3(0.92, 0.95, 0.98), foot * 0.35);
        } else {
          // its reflection, broken by the ripples
          float yb = -fu.y;
          float rx = (noise(vec2(fu.x * 30.0, yb * 20.0 - time * 2.0)) - 0.5) * 0.02 * (1.0 + yb * 6.0);
          vec4 f = texture2D(fig, vec2(fu.x + rx, yb * 1.05));
          float front = rise * 1.18 - 0.09;
          float a = f.a * smoothstep(front, front - 0.05, yb) * (1.0 - smoothstep(0.0, 0.55, yb)) * 0.4 * iw;
          col = mix(col, mix(col, f.rgb, 0.6) + 0.05, a);
        }
      }
      gl_FragColor = vec4(col, 1.0);
    }`,
});
const scn = new THREE.Scene(); scn.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));
const cam = new THREE.Camera();

// where the figure stands: on the water, mid-stream, a little way off
let rect = { x: 0, y: 0, w: 0, h: 0 };
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight, dpr = renderer.getPixelRatio();
  renderer.setSize(w, h, false);
  mat.uniforms.res.value.set(w * dpr, h * dpr);
  const fw = small ? w * 1.25 : Math.min(w * 0.78, (h * 0.5) * ASPECT);
  const fh = fw / ASPECT, base = h * (1 - 0.66) + h * (small ? 0.2 : 0.17); // css px from the top to its feet
  rect = { x: (w - fw) / 2, y: base - fh, w: fw, h: fh };
  mat.uniforms.box.value.set(rect.x * dpr, (h - base) * dpr, fw * dpr, fh * dpr);
}
addEventListener('resize', resize); resize();

// each work rises, stands, and sinks back; then the next forms
const RISE = 2.6, HOLD = 9, SINK = 2.2;
let cur = 0, phase = 'rise', t0 = 0, rise = 0, hovering = false, hv = 0, next = null;
function caption() {
  const f = FIGS[cur];
  cap.classList.add('swap');
  setTimeout(() => { cap.innerHTML = `<div class="k">${cur + 1} of ${FIGS.length}</div><h2>${f[1]}</h2><p>${f[2]}</p><a href="${f[3]}">Step in</a>`; cap.classList.remove('swap'); }, 200);
  [...nav.children].forEach((b, j) => b.classList.toggle('on', j === cur));
}
FIGS.forEach((f, i) => { const b = document.createElement('button'); b.textContent = f[1]; b.onclick = () => { next = i; if (phase !== 'sink') { phase = 'sink'; t0 = performance.now(); } }; nav.appendChild(b); });
if (FIGS.length < 2) nav.style.display = 'none';
caption();

const inFig = (e) => { const r = stage.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; return x > rect.x && x < rect.x + rect.w && y > rect.y && y < rect.y + rect.h * 1.02; };
stage.addEventListener('pointermove', (e) => { hovering = rise > 0.8 && inFig(e); stage.style.cursor = hovering ? 'pointer' : 'default'; });
stage.addEventListener('click', (e) => { if (rise > 0.8 && inFig(e)) location.href = FIGS[cur][3]; });

function frame(now) {
  const s = (now - t0) / 1000;
  if (phase === 'rise') { rise = reduce ? 1 : clamp(s / RISE); if (rise >= 1) { phase = 'hold'; t0 = now; } }
  else if (phase === 'hold') { rise = 1; if (s > HOLD) { phase = 'sink'; t0 = now; } }
  else { rise = reduce ? 0 : 1 - clamp(s / SINK); if (rise <= 0) { cur = next ?? (cur + 1) % FIGS.length; next = null; mat.uniforms.fig.value = pics[cur]; caption(); phase = 'rise'; t0 = now; } }
  const u = mat.uniforms;
  u.rise.value = rise * rise * (3 - 2 * rise);
  hv += ((hovering ? 1 : 0) - hv) * 0.12; u.hover.value = hv;
  u.time.value = reduce ? 0 : now / 1000;
  renderer.render(scn, cam);
  requestAnimationFrame(frame);
}
requestAnimationFrame((n) => { t0 = n; frame(n); });
