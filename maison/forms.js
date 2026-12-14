// Four sketches of forms beyond the band, all from the same glass scenes (?f=panes|lens|pages|light).
// Each is a quick study for a choice, not a finished page: the art is the same, the form changes.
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
// the light of each scene's hour, for the cast-light sketch
const SUN = { opening: '#ffe6cf', workshop: '#fff4dc', cinna: '#ffd9a8', ludi: '#ffc9a3', aristophanes: '#fff6e2', wiseprint: '#fff1d6', plutarch: '#fff8e6', augur: '#dfe9ff', triumph: '#ffe3b8' };
const N = SCENES.length;
const small = matchMedia('(max-width:899px)').matches;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const form = new URLSearchParams(location.search).get('f') || 'panes';
const stage = document.getElementById('stage'), cap = document.getElementById('cap');
document.querySelectorAll('#forms a').forEach((a) => a.classList.toggle('on', a.search === `?f=${form}`));
const cut = (s) => `forms/${s}.webp`;
const full = (s) => `frieze/${s}${small ? '-s' : ''}.webp`;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = (g) => g * g * (3 - 2 * g);

// scroll → position in scenes, lingering on each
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

// the pointer, or a slow drift on touch
const ptr = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, live: 0 };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { ptr.tx = e.clientX / innerWidth; ptr.ty = e.clientY / innerHeight; ptr.live = performance.now(); } });
function drift(t) {
  if (performance.now() - ptr.live > 2500) { ptr.tx = 0.5 + 0.28 * Math.sin(t * 0.00031); ptr.ty = 0.47 + 0.08 * Math.sin(t * 0.00047 + 1); }
  ptr.x += (ptr.tx - ptr.x) * 0.08; ptr.y += (ptr.ty - ptr.y) * 0.08;
}

// a dim, soft view of the place behind, crossfading as you go (panes and pages)
function backdrop() {
  const box = document.createElement('div');
  box.style.cssText = 'position:absolute;inset:0;overflow:hidden';
  const imgs = SCENES.map((s) => {
    const im = new Image(); im.src = full(s); im.alt = '';
    im.style.cssText = 'position:absolute;inset:-4%;width:108%;height:108%;object-fit:cover;filter:blur(14px) brightness(.42) saturate(.8);opacity:0;transition:none';
    box.appendChild(im); return im;
  });
  stage.appendChild(box);
  return (r) => imgs.forEach((im, i) => { im.style.opacity = clamp(1 - Math.abs(r - i)).toFixed(3); });
}

const forms = {
  // I. Panes in depth: each scene stands as its own sheet of glass along a street, and scrolling walks you through them.
  async panes() {
    const THREE = await import('three');
    const bg = backdrop();
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.domElement.style.position = 'absolute'; renderer.domElement.style.inset = '0';
    stage.appendChild(renderer.domElement);
    const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(small ? 62 : 40, 1, 0.05, 60);
    const loader = new THREE.TextureLoader(), SP = 3.2, PW = 4, PH = PW * 318 / 1600;
    const panes = SCENES.map((s, i) => {
      const g = new THREE.Group(), x = (i % 2 ? 1 : -1) * 0.45, ry = (i % 2 ? -1 : 1) * 0.14;
      g.position.set(x, 0, -i * SP); g.rotation.y = ry;
      const tex = loader.load(cut(s)); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 8;
      const art = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      const sheet = new THREE.Mesh(new THREE.PlaneGeometry(PW * 1.02, PH * 1.18), new THREE.MeshBasicMaterial({ color: 0x9fc3ff, transparent: true, opacity: 0.05, blending: THREE.AdditiveBlending, depthWrite: false }));
      const edge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(PW * 1.02, PH * 1.18, 0.05)), new THREE.LineBasicMaterial({ color: 0xd8e8ff, transparent: true, opacity: 0.45, blending: THREE.AdditiveBlending }));
      // the floor is wet stone: a faint upside-down copy beneath each pane
      const refl = art.clone(); refl.material = art.material.clone(); refl.scale.y = -1; refl.position.y = -PH * 1.22;
      g.add(sheet, art, edge, refl); scene.add(g);
      return { g, mats: [art.material, sheet.material, edge.material, refl.material], base: [1, 0.05, 0.45, 0.14], x };
    });
    const resize = () => { const w = stage.clientWidth, h = stage.clientHeight; renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); };
    addEventListener('resize', resize); resize();
    const D = small ? 3.0 : 3.5;
    return (t, r) => {
      bg(r);
      const k = Math.floor(r), f = r - k, a = panes[k], b = panes[Math.min(N - 1, k + 1)];
      const cx = a.x + (b.x - a.x) * f;
      cam.position.set(cx * 0.7 + (ptr.x - 0.5) * 0.5, 0.05 - (ptr.y - 0.5) * 0.25, -r * SP + D);
      cam.lookAt(cx * 0.5, 0, -r * SP - 4);
      panes.forEach((p, i) => {
        const d = cam.position.z - p.g.position.z; // distance ahead of you
        const o = clamp((d - 0.4) / 1.4) * clamp(1 - (d - 3.6) / 5) ** 1.5;
        p.mats.forEach((m, j) => { m.opacity = p.base[j] * o; });
        p.g.visible = o > 0.002;
      });
      renderer.render(scene, cam);
    };
  },

  // II. The lens: the whole screen is the city, out of focus; the glass figures appear only inside a piece of glass you hold.
  async lens() {
    const cv = document.createElement('canvas'); stage.appendChild(cv);
    const ctx = cv.getContext('2d');
    const STEP = 1.3, SEAM = 0.65;
    const load = (src) => new Promise((ok) => { const im = new Image(); im.onload = () => ok(im); im.src = src; });
    const parts = [...SCENES.map((s, i) => ({ s, at: i * STEP })), ...SCENES.slice(0, -1).map((_, i) => ({ s: `seam-${i}`, at: i * STEP + SEAM }))];
    await Promise.all(parts.map(async (p) => {
      p.img = await load(`frieze/${p.s}${small ? '-s' : ''}.webp`);
      // the city out of focus, made once
      const o = document.createElement('canvas'); o.width = 672; o.height = 288;
      const c = o.getContext('2d'); c.filter = 'blur(5px) brightness(.5) saturate(.65)'; c.drawImage(p.img, -10, -10, 692, 308); p.soft = o;
    }));
    let w = 0, h = 0, dpr = 1;
    const resize = () => { dpr = Math.min(devicePixelRatio, 2); w = stage.clientWidth; h = stage.clientHeight; cv.width = w * dpr; cv.height = h * dpr; };
    addEventListener('resize', resize); resize();
    return (t, r) => {
      const H = h, W = H * 21 / 9, x0 = w / 2 - (r * STEP * W + W / 2);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.fillStyle = '#07142a'; ctx.fillRect(0, 0, w, h);
      const draw = (key) => parts.forEach((p) => { const x = x0 + p.at * W; if (x < w && x + W > 0) ctx.drawImage(p[key], x, 0, W, H); });
      draw('soft');
      const R = Math.min(w, h) * (small ? 0.3 : 0.24), cx = ptr.x * w, cy = clamp(ptr.y, 0.25, 0.75) * h, m = 1.16;
      // a soft shadow lifts the glass off the city
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R + 18, 0, 7); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.filter = 'blur(14px)'; ctx.fill(); ctx.restore();
      ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip();
      ctx.translate(cx, cy); ctx.scale(m, m); ctx.translate(-cx, -cy); draw('img');
      ctx.restore();
      // the rim: a bright cut edge, colour split at the very edge, and one highlight
      ctx.lineWidth = 2.5; ctx.strokeStyle = 'rgba(255,255,255,.75)'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke();
      ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,160,70,.35)'; ctx.beginPath(); ctx.arc(cx, cy, R - 3, 0, 7); ctx.stroke();
      ctx.strokeStyle = 'rgba(90,160,255,.35)'; ctx.beginPath(); ctx.arc(cx, cy, R + 2.5, 0, 7); ctx.stroke();
      const g = ctx.createRadialGradient(cx, cy, R * 0.7, cx, cy, R);
      g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(210,230,255,.22)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.fill();
      ctx.save(); ctx.translate(cx - R * 0.45, cy - R * 0.55); ctx.rotate(-0.6); ctx.scale(1, 0.38);
      const s = ctx.createRadialGradient(0, 0, 0, 0, 0, R * 0.3); s.addColorStop(0, 'rgba(255,255,255,.55)'); s.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = s; ctx.beginPath(); ctx.arc(0, 0, R * 0.3, 0, 7); ctx.fill(); ctx.restore();
    };
  },

  // III. Pages: a book of glass leaves; each scene is a leaf that lifts away, and the ones to come show through it.
  async pages() {
    const bg = backdrop();
    const book = document.createElement('div');
    const PWv = small ? 94 : 82;
    book.style.cssText = `position:absolute;left:50%;top:54%;width:${PWv}vw;height:${PWv * 318 / 1600}vw;transform:translate(-50%,-50%);perspective:1100px;perspective-origin:50% -20%;transform-style:preserve-3d`;
    const leaves = SCENES.map((s, i) => {
      const el = document.createElement('div');
      el.style.cssText = 'position:absolute;inset:0;transform-origin:50% 0;transform-style:preserve-3d;border:1px solid rgba(220,235,255,.38);background:linear-gradient(180deg,rgba(190,215,255,.09),rgba(190,215,255,.03));box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 30px 60px -30px rgba(0,0,0,.6);backface-visibility:visible';
      el.innerHTML = `<img src="${cut(s)}" alt="" style="width:100%;height:100%;display:block;mix-blend-mode:screen">`;
      book.appendChild(el); return el;
    });
    stage.appendChild(book);
    return (t, r) => {
      bg(r);
      leaves.forEach((el, i) => {
        const turn = ease(clamp((r - i - 0.15) / 0.75)); // the leaf before you lifts up and over the top
        const ahead = i - r; // leaves still to come wait behind, fainter and deeper
        const z = ahead > 0 ? -ahead * 70 : 0, y = ahead > 0 ? -ahead * 14 : 0;
        el.style.transform = `translate3d(${(ptr.x - 0.5) * -12}px,${y}px,${z}px) rotateX(${turn * 172}deg)`;
        el.style.opacity = (ahead > 0 ? clamp(1 - ahead * 0.55) : clamp(1 - turn * 1.15)).toFixed(3);
        el.style.zIndex = String(100 - i);
      });
    };
  },

  // IV. Cast light: the glass itself is out of sight; the sun comes through it and draws the scene on the wall.
  async light() {
    document.body.classList.add('cream');
    stage.style.background = 'radial-gradient(120% 90% at 50% 40%,#e2d8c4,#cfc3ab)';
    const css = document.createElement('style');
    css.textContent = `.pool{position:absolute;left:50%;top:47%;width:${small ? 130 : 84}vw;aspect-ratio:1600/318;transform-origin:50% 50%}
      .pool .sun{position:absolute;inset:-6% -3%;filter:blur(16px);mix-blend-mode:screen}
      .pool .m{position:absolute;inset:0;-webkit-mask-size:100% 100%;mask-size:100% 100%}
      .pool .bar{position:absolute;left:-3%;right:-3%;height:7%;background:rgba(70,55,35,.16);filter:blur(5px)}`;
    document.head.appendChild(css);
    const pools = SCENES.map((s) => {
      const el = document.createElement('div'); el.className = 'pool';
      const line = `forms/${s}-line.webp`, m = `-webkit-mask-image:url(${line});mask-image:url(${line})`;
      // a pool of sun on the wall; the cut lines bend the light, so each prints as a bright line with a soft shade
      // beside it and a split of colour at its edges; the pane's top rail and the floor stone throw two bars of shadow
      el.innerHTML = `<div class="sun" style="background:${SUN[s]}"></div>`
        + `<div class="bar" style="top:-6%"></div><div class="bar" style="bottom:-7%"></div>`
        + `<div class="m" style="${m};background:rgba(90,65,35,.32);transform:translate(5px,4px);filter:blur(2.5px)"></div>`
        + `<div class="m" style="${m};background:rgba(255,120,40,.5);transform:translate(1.6px,0);filter:blur(1px);mix-blend-mode:multiply"></div>`
        + `<div class="m" style="${m};background:rgba(40,110,255,.4);transform:translate(-1.6px,0);filter:blur(1px);mix-blend-mode:multiply"></div>`
        + `<div class="m" style="${m};background:#fffef8;filter:blur(.5px)"></div>`
        + `<div class="m glow" style="${m};background:#fff;filter:blur(6px);opacity:.8;mix-blend-mode:screen"></div>`;
      stage.appendChild(el); return el;
    });
    return (t, r) => {
      pools.forEach((el, i) => {
        const d = i - r, o = clamp(1 - Math.abs(d) * 1.6);
        el.style.display = o > 0 ? '' : 'none';
        if (!o) return;
        // the sun moves through the day: the pool slides along the wall and its slant changes
        const sk = -16 + d * 22 + (ptr.x - 0.5) * 8, shim = reduce ? 0 : Math.sin(t * 0.0011 + i);
        el.style.transform = `translate(calc(-50% + ${d * 60}vw),-50%) perspective(1400px) rotateX(14deg) rotateY(${d * -18 - 8}deg) skewX(${sk}deg)`;
        el.style.opacity = o.toFixed(3);
        el.lastChild.style.opacity = (0.65 + shim * 0.2).toFixed(3);
      });
    };
  },
};

const draw = await forms[form in forms ? form : 'panes']();
function frame(t) {
  pos += (target - pos) * (reduce ? 1 : 0.09);
  drift(t);
  caption(Math.round(pos));
  draw(t, pos);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
