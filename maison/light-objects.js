// The objects each work places in the light, made in code: a bus token, a football, a theatre ticket, a block of
// lead type, a book, a light bulb and a candle. Each stands on a stone ledge before the wall, lit by the same low sun.
import * as THREE from 'three';
import { RoomEnvironment } from './lib/RoomEnvironment.js';

export function makeObjects(canvas, phone) {
  const r = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.toneMapping = THREE.ACESFilmicToneMapping; r.toneMappingExposure = 1.05;
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene(), pm = new THREE.PMREMGenerator(r);
  scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.55;
  const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50);
  const sun = new THREE.DirectionalLight(0xffe2b8, 3.2); sun.position.set(-4, 3.2, 3); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2 }); sun.shadow.radius = 4;
  scene.add(sun, new THREE.HemisphereLight(0xfff6e8, 0xb8a888, 0.5));
  // the ledge: a slab of cream limestone along the foot of the wall
  const stone = new THREE.MeshStandardMaterial({ color: 0xe9dfcc, roughness: 0.92 });
  const ledge = new THREE.Mesh(new THREE.BoxGeometry(16, 0.08, 7), stone); ledge.position.set(0, -0.04, 3.05); ledge.receiveShadow = true; scene.add(ledge);

  const M = {
    brass: new THREE.MeshStandardMaterial({ color: 0xc9a253, metalness: 1, roughness: 0.32 }),
    lead: new THREE.MeshStandardMaterial({ color: 0x5c5f66, metalness: 0.85, roughness: 0.45 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xf4eee0, roughness: 0.85 }),
    wax: new THREE.MeshPhysicalMaterial({ color: 0xf3ead6, roughness: 0.55, transmission: 0.15, thickness: 0.3 }),
    glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: 0.03, transmission: 1, thickness: 0.05, ior: 1.5, transparent: true }),
    blue: new THREE.MeshStandardMaterial({ color: 0x0d5eaf, roughness: 0.6 }),
  };
  const cast = (o) => { o.traverse((m) => { if (m.isMesh) { m.castShadow = true; m.receiveShadow = true; } }); return o; };
  function texCanvas(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

  const MAKE = {
    cinna() { // a brass bus token, standing on its edge, a hole punched through it
      const g = new THREE.Group(), sh = new THREE.Shape(); sh.absarc(0, 0, 0.32, 0, Math.PI * 2, false);
      const hole = new THREE.Path(); hole.absarc(0, 0, 0.07, 0, Math.PI * 2, true); sh.holes.push(hole);
      const coin = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.045, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.012, bevelSegments: 3, curveSegments: 64 }), M.brass);
      coin.position.set(0, 0.33, 0); coin.rotation.y = 0.5; g.add(coin); return g;
    },
    ludi() { // a football: white panels, the twelve dark ones where an icosahedron's corners point
      const geo = new THREE.IcosahedronGeometry(0.27, 6).toNonIndexed(), ico = new THREE.IcosahedronGeometry(1, 0), corners = [];
      const pa = ico.attributes.position; for (let i = 0; i < pa.count; i++) { const v = new THREE.Vector3().fromBufferAttribute(pa, i).normalize(); if (!corners.some((c) => c.distanceTo(v) < 1e-3)) corners.push(v); }
      const pos = geo.attributes.position, col = new Float32Array(pos.count * 3);
      for (let i = 0; i < pos.count; i += 3) { const c = new THREE.Vector3(); for (let k = 0; k < 3; k++) c.add(new THREE.Vector3().fromBufferAttribute(pos, i + k)); c.normalize();
        const dark = corners.some((v) => v.dot(c) > 0.955); for (let k = 0; k < 3; k++) col.set(dark ? [0.06, 0.07, 0.09] : [0.95, 0.94, 0.92], (i + k) * 3); }
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
      const ball = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 })); ball.position.y = 0.27; ball.rotation.set(0.4, 0.6, 0);
      const g = new THREE.Group(); g.add(ball); return g;
    },
    aristophanes() { // a theatre ticket leaning against nothing, curled a little at its end
      const t = texCanvas(512, 256, (x, w, h) => { x.fillStyle = '#f4eee0'; x.fillRect(0, 0, w, h); x.fillStyle = '#9a2a2e'; x.fillRect(0, 0, w, 26); x.fillRect(0, h - 26, w, 26);
        x.setLineDash([6, 8]); x.strokeStyle = 'rgba(60,40,30,.5)'; x.lineWidth = 3; x.beginPath(); x.moveTo(w * 0.72, 0); x.lineTo(w * 0.72, h); x.stroke(); });
      const geo = new THREE.PlaneGeometry(0.62, 0.3, 24, 1), p = geo.attributes.position;
      for (let i = 0; i < p.count; i++) { const x = p.getX(i); p.setZ(i, 0.05 * Math.pow(Math.max(0, x / 0.31), 2)); }
      geo.computeVertexNormals();
      const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, roughness: 0.85, side: THREE.DoubleSide }));
      m.rotation.set(-1.25, 0, 0.35); m.position.y = 0.07; const g = new THREE.Group(); g.add(m); return g;
    },
    wiseprint() { // a block of lead type, its letter raised on top, lying on its side so the face shows
      const g = new THREE.Group(), body = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.62), M.lead);
      const W = [[-0.85, 1.2], [-0.6, 1.2], [-0.38, 0.38], [-0.12, 1.2], [0.12, 1.2], [0.38, 0.38], [0.6, 1.2], [0.85, 1.2], [0.5, 0], [0.26, 0], [0, 0.78], [-0.26, 0], [-0.5, 0]];
      const sh = new THREE.Shape(W.map(([x, y]) => new THREE.Vector2(x * 0.1, (y - 0.6) * 0.1)));
      const face = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.03, bevelEnabled: false }), M.lead); face.position.z = 0.31; face.rotation.y = Math.PI;
      face.scale.x = -1; body.add(face); body.position.y = 0.1; body.rotation.y = -1.0; g.add(body); return g;
    },
    plutarch() { // a cloth-bound book standing upright, slightly open
      const g = new THREE.Group(), cover = M.blue, pages = M.paper;
      const a = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.6, 0.42), cover), b = a.clone(), block = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.57, 0.4), pages);
      a.position.set(-0.075, 0.3, 0); b.position.set(0.075, 0.3, 0); block.position.set(0, 0.3, 0);
      const spine = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.6, 0.02), cover); spine.position.set(0, 0.3, -0.21);
      g.add(a, b, block, spine); g.rotation.y = 0.75; return g;
    },
    augur() { // a clear light bulb: blown glass on a brass screw, its filament glowing
      const g = new THREE.Group(), pts = [];
      for (let i = 0; i <= 40; i++) { const t = i / 40, y = 0.12 + t * 0.48, r = t < 0.25 ? 0.06 + t * 0.2 : 0.11 + 0.13 * Math.sin(Math.min(1, (t - 0.2) / 0.8) * Math.PI * 0.95); pts.push(new THREE.Vector2(Math.max(0.005, r), y)); }
      const bulb = new THREE.Mesh(new THREE.LatheGeometry(pts, 64), M.glass), base = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.06, 0.13, 32), M.brass);
      base.position.y = 0.065; const fil = new THREE.Mesh(new THREE.TorusGeometry(0.04, 0.004, 8, 32, Math.PI), new THREE.MeshBasicMaterial({ color: 0xffc070 }));
      fil.position.y = 0.38; const glow = new THREE.PointLight(0xffb060, 0.25, 1.5); glow.position.y = 0.38;
      g.add(bulb, base, fil, glow); return g;
    },
    gorgias() { // a beeswax candle, lit
      const g = new THREE.Group(), body = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.055, 0.6, 32), M.wax); body.position.y = 0.3;
      const flame = new THREE.Mesh(new THREE.SphereGeometry(0.03, 16, 12), new THREE.MeshBasicMaterial({ color: 0xffd38a })); flame.scale.set(0.8, 2.0, 0.8); flame.position.y = 0.66;
      const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.04, 6), new THREE.MeshBasicMaterial({ color: 0x222222 })); wick.position.y = 0.62;
      const glow = new THREE.PointLight(0xffaa55, 0.6, 2.0); glow.position.y = 0.7; g.add(body, wick, flame, glow); g.userData.flame = flame; g.userData.glow = glow; return g;
    },
  };
  const made = {};
  let cur = null, curId = null, rise = 0;
  function layout() {
    const w = innerWidth, h = innerHeight; r.setSize(w, h, false); cam.aspect = w / h;
    cam.position.set(0, 1.25, 5.2); cam.lookAt(0, 0.85, 0); cam.updateProjectionMatrix();
  }
  // where the object stands: to the left of the shadow it throws on desktop, under it on a phone
  function standAt() { const vh = 2 * 5.2 * Math.tan(THREE.MathUtils.degToRad(15)), vw = vh * cam.aspect; return phone ? new THREE.Vector3(0, 0, 0.1) : new THREE.Vector3(-vw * 0.12, 0, 0.1); }
  function set(id) { if (cur) scene.remove(cur); curId = id; cur = made[id] || (made[id] = cast(MAKE[id]())); cur.position.copy(standAt()); scene.add(cur); }
  function render(t, amount) {
    rise = amount;
    if (cur) { cur.visible = amount > 0.01; cur.position.y = -0.95 * (1 - amount); cur.rotation.y = (cur.userData.ry ?? (cur.userData.ry = cur.rotation.y)) + 0.12 * Math.sin(t * 0.3);
      if (cur.userData.flame) { const f = 1 + 0.12 * Math.sin(t * 13) + 0.08 * Math.sin(t * 7.3); cur.userData.flame.scale.set(0.8, 2.0 * f, 0.8); cur.userData.glow.intensity = 0.5 * f; } }
    r.render(scene, cam);
  }
  layout(); addEventListener('resize', layout);
  return { set, render };
}
