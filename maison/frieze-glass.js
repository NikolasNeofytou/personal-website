// The band as real glass. The world is drawn in WebGL, and inside the band the city is seen through a thick slab:
// - it shifts a little against the city outside as the band passes you (a slab displaces what is behind it by the angle you see it at),
// - the etched figures bend the light around their edges (the picture's own brightness gradients are read as the cut),
// - the bevelled mouldings split light into colour,
// - and a lamp (the pointer, or a slow drift) catches the cuts and the edges.
import * as THREE from 'three';

const VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D map;
uniform vec2 texel;      // 1 / texture size
uniform float tileX;     // tile's left edge on screen, px
uniform vec2 tileSize;   // tile width, height in px
uniform float vw;        // viewport width, px
uniform vec2 light;      // lamp position on the canvas, px from top-left
uniform float lightOn;
uniform vec2 band;       // band top and bottom, as fractions from the top of the picture
float lum(vec3 c){ return dot(c, vec3(0.299, 0.587, 0.114)); }
vec3 tex(vec2 uv){ return texture2D(map, clamp(uv, vec2(0.0005), vec2(0.9995))).rgb; }
void main(){
  vec2 uv = vUv; float t = 1.0 - uv.y;
  float inBand = smoothstep(band.x - 0.003, band.x + 0.003, t) * (1.0 - smoothstep(band.y - 0.003, band.y + 0.003, t));
  // where this point is on screen, -0.5 (left) .. 0.5 (right)
  float sx = (tileX + uv.x * tileSize.x - vw * 0.5) / vw;
  // the slab displaces the city behind it towards the middle of the view
  vec2 off = vec2(-sx * 0.010, 0.0) * inBand;
  // the cut: brightness gradients of the etching, read as a surface
  vec2 e = texel * 3.0;
  float cl = lum(tex(uv - vec2(e.x, 0.0))), cr = lum(tex(uv + vec2(e.x, 0.0))), cu = lum(tex(uv - vec2(0.0, e.y))), cd = lum(tex(uv + vec2(0.0, e.y)));
  vec2 g = vec2(cr - cl, cd - cu) * 0.5;
  off += g * 0.0035 * inBand;
  // the mouldings: within a hair of the band's edges the glass splits light
  float edge = (1.0 - smoothstep(0.0, 0.022, abs(t - band.x))) + (1.0 - smoothstep(0.0, 0.022, abs(t - band.y)));
  float disp = 0.0016 * edge;
  vec3 col = vec3(tex(uv + off + vec2(disp, 0.0)).r, tex(uv + off).g, tex(uv + off - vec2(disp, 0.0)).b);
  // the lamp
  vec2 p = vec2(tileX + uv.x * tileSize.x, t * tileSize.y);
  float d = distance(p, light) / tileSize.y;
  float glow = exp(-d * d * 22.0) * lightOn;
  vec3 n = normalize(vec3(-g * 14.0, 1.0));
  vec3 L = normalize(vec3((light - p) / tileSize.y * vec2(1.0, -1.0), 0.45));
  float spec = pow(max(dot(reflect(-L, n), vec3(0.0, 0.0, 1.0)), 0.0), 18.0);
  col += inBand * glow * (spec * smoothstep(0.02, 0.12, length(g)) * 0.9 + 0.015) * vec3(1.0, 0.97, 0.92);
  // the edges flare in colour where the lamp passes
  float hue = uv.x * 18.0 + t * 4.0;
  vec3 rainbow = 0.5 + 0.5 * cos(6.2831 * (vec3(0.0, 0.33, 0.67) + hue));
  col += edge * glow * mix(vec3(1.0), rainbow, 0.6) * 0.55;
  gl_FragColor = vec4(col, 1.0);
}`;

export function glass({ stage, world, tiles, band, small }) {
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false, powerPreference: 'high-performance' });
  } catch (e) { return null; }
  if (!renderer.getContext()) return null;
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const canvas = renderer.domElement;
  canvas.className = 'glass';
  canvas.setAttribute('aria-hidden', 'true');
  stage.insertBefore(canvas, world.nextSibling);
  const scene = new THREE.Scene();
  const cam = new THREE.OrthographicCamera(0, 1, 0, -1, -10, 10);
  const geo = new THREE.PlaneGeometry(1, 1);
  const loader = new THREE.TextureLoader();
  const light = new THREE.Vector2(), size = new THREE.Vector2();
  let vw = 1, H = 1, W = 1;

  const quads = tiles.map((tl, i) => {
    const mat = new THREE.ShaderMaterial({
      vertexShader: VERT, fragmentShader: FRAG,
      uniforms: { map: { value: null }, texel: { value: new THREE.Vector2(1 / 2688, 1 / 1152) }, tileX: { value: 0 }, tileSize: { value: size }, vw: { value: 1 }, light: { value: light }, lightOn: { value: 0 }, band: { value: new THREE.Vector2(band[0], band[1]) } },
      depthTest: false, depthWrite: false,
    });
    const m = new THREE.Mesh(geo, mat);
    m.renderOrder = tl.kind === 'seam' ? 1 : 0;
    m.visible = false;
    scene.add(m);
    return { tl, m, mat, state: 'none', src: tl.el.querySelector('img').getAttribute('src') };
  });

  function load(q) {
    q.state = 'loading';
    loader.load(q.src, (tx) => {
      tx.colorSpace = THREE.NoColorSpace; // sample the picture's own values and write them back unchanged
      tx.minFilter = THREE.LinearFilter; tx.generateMipmaps = false;
      q.mat.uniforms.map.value = tx;
      q.mat.uniforms.texel.value.set(1 / tx.image.width, 1 / tx.image.height);
      q.state = 'ready';
    }, undefined, () => { q.state = 'none'; });
  }
  function unload(q) {
    const tx = q.mat.uniforms.map.value; if (tx) tx.dispose();
    q.mat.uniforms.map.value = null; q.state = 'none';
  }

  function resize(w, h, tileW) {
    vw = innerWidth; H = h; W = tileW;
    renderer.setSize(vw, H);
    cam.left = 0; cam.right = vw; cam.top = 0; cam.bottom = -H; cam.updateProjectionMatrix();
    size.set(W, H);
    canvas.style.top = `${world.offsetTop}px`;
  }

  // shift: the world's translateX in px; lamp: {x, y, on} relative to the canvas
  function draw(shift, lamp) {
    light.set(lamp.x, lamp.y);
    let ready = true;
    for (const q of quads) {
      const left = q.tl.at * W + shift;
      const near = left < vw * 2 && left + W > -vw;
      if (near && q.state === 'none') load(q);
      if (!near && q.state === 'ready' && (left > vw * 4 || left + W < -vw * 3)) unload(q);
      const vis = left < vw && left + W > 0;
      q.m.visible = vis && q.state === 'ready';
      if (vis && q.state !== 'ready') ready = false;
      if (!q.m.visible) continue;
      q.m.position.set(left + W / 2, -H / 2, 0);
      q.m.scale.set(W, H, 1);
      q.mat.uniforms.tileX.value = left;
      q.mat.uniforms.vw.value = vw;
      q.mat.uniforms.lightOn.value = lamp.on;
    }
    renderer.render(scene, cam);
    // until the tiles in view have arrived on the GPU, the plain pictures stay visible underneath
    canvas.style.opacity = ready ? '1' : '0';
  }
  return { resize, draw };
}
