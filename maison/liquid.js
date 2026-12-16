// Everything flows (πάντα ῥεῖ): one body of liquid glass that never holds still. For each work it gathers into
// that work's own form and holds the whole scene inside it; between works it flows from one form into the next.
// A form is data: a few shapes drawn in a unit box. A future project adds one entry to FORMS, nothing else.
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

// Each form in a unit box (x right, y down), as unions of simple shapes; the liquid rounds and joins them.
const circle = (x, y, r) => (c) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, Math.PI * 2); };
const ellipse = (x, y, rx, ry) => (c) => { c.moveTo(x + rx, y); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); };
const rect = (x0, y0, x1, y1) => (c) => c.rect(x0, y0, x1 - x0, y1 - y0);
const poly = (...p) => (c) => { c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) c.lineTo(p[i], p[i + 1]); c.closePath(); };
const FORMS = {
  opening: [ellipse(0.5, 0.54, 0.45, 0.36)], // a drop at dawn, the city still asleep
  workshop: [poly(0.05, 0.2, 0.95, 0.2, 0.95, 0.5, 0.5, 0.94, 0.05, 0.5), ellipse(0.5, 0.52, 0.45, 0.33)], // a cupped bowl: made by hand
  cinna: [rect(0.05, 0.5, 0.95, 0.92), rect(0.06, 0.3, 0.46, 0.6), rect(0.52, 0.24, 0.64, 0.6), rect(0.7, 0.3, 0.94, 0.6), ellipse(0.26, 0.3, 0.2, 0.14), ellipse(0.58, 0.24, 0.06, 0.12), ellipse(0.82, 0.3, 0.12, 0.13)], // the aqueduct's arches, spaced so no one is cut
  ludi: [poly(0.04, 0.92, 0.5, 0.05, 0.96, 0.92), rect(0.05, 0.5, 0.95, 0.92)], // the peak
  aristophanes: [ellipse(0.5, 0.56, 0.45, 0.36), circle(0.31, 0.3, 0.16), circle(0.69, 0.3, 0.16)], // the mask's brow
  wiseprint: [poly(0.05, 0.12, 0.27, 0.42, 0.5, 0.1, 0.73, 0.42, 0.95, 0.12, 0.95, 0.92, 0.05, 0.92)], // W, a folded sheet
  plutarch: [rect(0.05, 0.34, 0.95, 0.92), rect(0.37, 0.14, 0.63, 0.92), circle(0.5, 0.16, 0.13)], // Π, a door
  augur: [rect(0.05, 0.4, 0.78, 0.92), circle(0.79, 0.36, 0.17), circle(0.62, 0.48, 0.1)], // the lituus' curl
  triumph: [(c) => { c.moveTo(0.04, 0.3); c.quadraticCurveTo(0.5, 0.0, 0.96, 0.3); c.lineTo(0.96, 0.92); c.quadraticCurveTo(0.5, 0.7, 0.04, 0.92); c.closePath(); }, circle(0.5, 0.42, 0.24)], // the laurel's sweep
};
const SCENES = Object.keys(FORMS), N = SCENES.length;
const small = matchMedia('(max-width:899px)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = document.getElementById('stage'), cap = document.getElementById('cap');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (g) => g * g * (3 - 2 * g);

// the form as a soft field: drawn white on black, then blurred, so its edge can flow and two forms can melt together
const FW = 640, FH = Math.round(640 * 1152 / 2688);
function field(form) {
  const c = document.createElement('canvas'); c.width = FW; c.height = FH;
  const x = c.getContext('2d'), raw = document.createElement('canvas'); raw.width = FW; raw.height = FH;
  const r = raw.getContext('2d'); r.fillStyle = '#000'; r.fillRect(0, 0, FW, FH);
  r.setTransform(FW, 0, 0, FH, 0, 0); r.fillStyle = '#fff';
  form.forEach((f) => { r.beginPath(); f(r); r.fill(); });
  x.fillStyle = '#000'; x.fillRect(0, 0, FW, FH); x.filter = 'blur(11px)'; x.drawImage(raw, 0, 0);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.NoColorSpace; t.minFilter = t.magFilter = THREE.LinearFilter;
  return t;
}

const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
stage.appendChild(renderer.domElement);
const loader = new THREE.TextureLoader();
const fields = SCENES.map((s) => field(FORMS[s]));
const pics = SCENES.map((s) => { const t = loader.load(`frieze/${s}${small ? '-s' : ''}.webp`); t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t; });

const mat = new THREE.ShaderMaterial({
  uniforms: {
    fA: { value: fields[0] }, fB: { value: fields[1] }, sA: { value: pics[0] }, sB: { value: pics[1] },
    t: { value: 0 }, time: { value: 0 }, box: { value: new THREE.Vector4() }, lamp: { value: new THREE.Vector2(0.4, 0.7) }, px: { value: new THREE.Vector2(1 / FW, 1 / FH) },
  },
  vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: /* glsl */`
    precision highp float;
    uniform sampler2D fA, fB, sA, sB; uniform float t, time; uniform vec4 box; uniform vec2 lamp, px;
    // the liquid never stops: its surface is always being carried, harder while it changes form
    vec2 flow(vec2 p){
      float a = 0.010 + 0.05 * sin(3.14159 * t);
      return p + a * vec2(sin(p.y * 7.0 + time * 0.55 + sin(p.x * 4.0 - time * 0.3)), cos(p.x * 6.0 - time * 0.45 + sin(p.y * 5.0 + time * 0.2)) * 0.9);
    }
    float F(vec2 p){ vec2 q = flow(p); return mix(texture2D(fA, q).r, texture2D(fB, q).r, smoothstep(0.0, 1.0, t)); }
    vec3 scene(vec2 q, vec2 uv){
      // one scene pours into the next along a moving, wavering front
      float front = t * 1.5 - 0.25 - (uv.x * 0.5 + 0.08 * sin(uv.y * 9.0 + time * 0.8));
      float m = smoothstep(-0.06, 0.06, front);
      return mix(texture2D(sA, q).rgb, texture2D(sB, q).rgb, m);
    }
    void main(){
      vec3 paper = vec3(0.969, 0.953, 0.918);
      vec2 uv = (gl_FragCoord.xy - box.xy) / box.zw;
      uv.y = 1.0 - uv.y;
      vec2 st = vec2(uv.x, 1.0 - uv.y); // textures are flipped
      float f = F(st);
      float w = fwidth(f) * 1.2 + 0.004;
      float inside = smoothstep(0.5 - w, 0.5 + w, f);
      // its shadow and the light it gathers on the paper beneath it
      float sh = F(st + vec2(-0.012, 0.05));
      vec3 col = paper * (1.0 - 0.16 * smoothstep(0.15, 0.55, sh) * (1.0 - inside));
      float caustic = smoothstep(0.30, 0.42, sh) * (1.0 - smoothstep(0.42, 0.52, sh));
      col += vec3(1.0, 0.86, 0.6) * caustic * 0.10 * (1.0 - inside);
      if (inside > 0.001) {
        vec2 g = vec2(F(st + vec2(px.x * 1.5, 0.0)) - F(st - vec2(px.x * 1.5, 0.0)), F(st + vec2(0.0, px.y * 1.5)) - F(st - vec2(0.0, px.y * 1.5)));
        float h = smoothstep(0.5, 0.95, f); // thick in the middle, thin at the rim
        float edge = 1.0 - h;
        vec2 bend = clamp(-g * 2.2 * edge, vec2(-0.035), vec2(0.035));
        // the glass bends what it holds, most at the rim, and splits it into colour there
        vec3 c;
        c.r = scene(st + bend * 1.06, uv).r; c.g = scene(st + bend, uv).g; c.b = scene(st + bend * 0.92, uv).b;
        vec3 n = normalize(vec3(-g * 9.0, 1.0));
        vec3 L = normalize(vec3(vec2(lamp.x, 1.0 - lamp.y) - st, 0.9));
        float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 40.0);
        float rim = pow(edge, 3.0);
        c = mix(c, c * vec3(0.93, 0.97, 1.03), 0.4 * edge);
        c += vec3(1.0) * (rim * 0.35 + spec * 0.55);
        col = mix(col, c, inside);
      }
      gl_FragColor = vec4(col, 1.0);
    }`,
});
mat.extensions = { derivatives: true };
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
const scn = new THREE.Scene(); scn.add(quad);
const cam = new THREE.Camera();

function resize() {
  const w = stage.clientWidth, h = stage.clientHeight, dpr = renderer.getPixelRatio();
  renderer.setSize(w, h, false);
  // the body's box: as wide as the screen allows, leaving room for the words
  const bw = small ? Math.min(w * 1.3, (h - 220) * 2688 / 1152) : Math.min(w * 0.94, (h - 200) * 2688 / 1152);
  const bh = bw * 1152 / 2688, x = (w - bw) / 2, y = (h - bh) / 2 + (small ? 10 : 20);
  mat.uniforms.box.value.set(x * dpr, (h - y - bh) * dpr, bw * dpr, bh * dpr);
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

const lamp = { x: 0.35, y: 0.3, tx: 0.35, ty: 0.3, at: 0 };
addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const b = mat.uniforms.box.value, dpr = renderer.getPixelRatio();
  lamp.tx = (e.clientX * dpr - b.x) / b.z; lamp.ty = (e.clientY * dpr - (innerHeight * dpr - b.y - b.w)) / b.w; lamp.at = performance.now();
});

function frame(now) {
  pos += (target - pos) * (reduce ? 1 : 0.07);
  const k = Math.min(N - 2, Math.floor(pos)), t = clamp(pos - k);
  const u = mat.uniforms;
  u.fA.value = fields[k]; u.fB.value = fields[k + 1]; u.sA.value = pics[k]; u.sB.value = pics[k + 1]; u.t.value = t;
  u.time.value = reduce ? 0 : now / 1000;
  if (now - lamp.at > 2500) { lamp.tx = 0.5 + 0.35 * Math.sin(now * 0.0003); lamp.ty = 0.3 + 0.15 * Math.sin(now * 0.00041); }
  lamp.x += (lamp.tx - lamp.x) * 0.08; lamp.y += (lamp.ty - lamp.y) * 0.08;
  u.lamp.value.set(lamp.x, lamp.y);
  caption(Math.round(pos));
  renderer.render(scn, cam);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
