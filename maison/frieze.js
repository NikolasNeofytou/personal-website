// The frieze as one continuous world: a single glass band runs through one Cyprus over one day.
// Each scene and the passage painted between it and the next are laid end to end; where they overlap
// they hold the same pixels, so they melt into one another. Scrolling down carries you along the band,
// slowing at each scene so its people can be read, and the caption follows whoever is in front of you.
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
import { glass } from './frieze-glass.js';
const STEP = 1.3, SEAM = 0.65; // in picture widths: scene i starts at i·STEP, the passage after it at i·STEP + SEAM

const world = document.getElementById('world'), cap = document.getElementById('cap'), mark = document.getElementById('mark'), run = document.getElementById('run');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const small = matchMedia('(max-width:899px)');
const src = (name) => `frieze/${name}${small.matches ? '-s' : ''}.webp`;

const tiles = [];
function tile(name, at, kind, i) {
  const el = document.createElement('div');
  el.className = `tile ${kind}`;
  el.innerHTML = `<img alt="" decoding="async" ${i > 2 ? 'loading="lazy"' : ''}><i class="glint"></i>`;
  const img = el.firstChild, g = el.querySelector('.glint');
  img.src = src(name);
  const set = () => { g.style.backgroundImage = `url(${img.currentSrc || img.src})`; };
  img.complete ? set() : img.addEventListener('load', set, { once: true });
  el.light = { x: 0.5, y: 0.45, tx: 0.5, ty: 0.45, on: 0 };
  world.appendChild(el);
  tiles.push({ el, at, kind });
}
SCENES.forEach((s, i) => tile(s, i * STEP, `scene${i === 0 ? ' first' : i === SCENES.length - 1 ? ' last' : ''}`, i));
for (let i = 0; i < SCENES.length - 1; i++) tile(`seam-${i}`, i * STEP + SEAM, 'seam', i);
SCENES.forEach(() => mark.appendChild(document.createElement('i')));
const ticks = [...mark.children];

let W = 0, H = 0;
function layout() {
  const vh = innerHeight, vw = innerWidth;
  // on a wide screen the band fills the width; on a phone it is taller than the width allows, so you pan through it
  H = Math.round(small.matches ? Math.min(vh - 260, Math.max(vw * 9 / 21 * 1.7, vh * 0.42)) : Math.min(vw * 9 / 21, vh - 210));
  W = Math.round(H * 21 / 9);
  world.style.height = `${H}px`;
  tiles.forEach((t) => { t.el.style.width = `${W}px`; t.el.style.height = `${H}px`; t.el.style.left = `${Math.round(t.at * W)}px`; });
  run.style.height = `${SCENES.length * (small.matches ? 120 : 100)}vh`;
}
// the live glass: the band drawn as a real slab in WebGL; without it (or with reduced motion) the pictures stand as they are
const stage = world.parentElement;
const gl = reduce ? null : glass({ stage, world, tiles, band: [0.222, 0.712], small: small.matches });
if (gl) stage.classList.add('live');
const relayout = () => { layout(); if (gl) gl.resize(innerWidth, H, W); };
addEventListener('resize', relayout); relayout();

// scroll → where along the band you stand, measured in scenes (0 = first scene centred)
let target = 0, pos = 0;
function read() {
  const max = run.offsetHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  const raw = p * (SCENES.length - 1), k = Math.floor(raw), f = raw - k;
  // linger on each scene, then travel through the passage at an even pace
  const g = Math.min(1, Math.max(0, (f - 0.22) / 0.78));
  target = Math.min(SCENES.length - 1, k + (g < 1 ? g * g * (3 - 2 * g) * 0.15 + g * 0.85 : 1));
}
addEventListener('scroll', read, { passive: true }); read();

let shown = -1;
function caption(i) {
  if (i === shown) return; shown = i;
  const s = SCENES[i], work = WORKS[s];
  const w = SCENES.slice(0, i).filter((x) => WORKS[x]).length;
  const [k, name, line] = work ? [`${ROMAN[w]} of VII`, work[0], work[1]] : CH[s];
  cap.classList.add('swap');
  setTimeout(() => {
    cap.innerHTML = `<span class="k">${k}</span><h2>${name}</h2><p>${line}</p>${work ? `<a href="${work[2]}">Enter</a>` : ''}`;
    cap.classList.remove('swap');
  }, reduce ? 0 : 220);
  ticks.forEach((t, j) => t.classList.toggle('on', j === i));
}

// the light: on a mouse it follows the pointer over the glass; otherwise it drifts slowly along the band
let px = -1, py = -1, held = 0;
addEventListener('pointermove', (e) => { px = e.clientX; py = e.clientY; held = performance.now(); });
addEventListener('pointerdown', (e) => { px = e.clientX; py = e.clientY; held = performance.now(); });
document.addEventListener('pointerleave', () => { held = 0; });
const hover = matchMedia('(hover:hover)');
const lamp = { x: innerWidth / 2, y: 0, on: 0 };

function frame(t) {
  pos += reduce ? target - pos : (target - pos) * 0.1;
  const centre = (pos * STEP + 0.5) * W;
  const shift = innerWidth / 2 - centre;
  world.style.transform = `translate3d(${shift.toFixed(1)}px,0,0)`;
  caption(Math.round(pos));
  if (!reduce) {
    const live = held && t - held < (hover.matches ? 1e9 : 2500);
    const r = world.getBoundingClientRect();
    const lx = live ? px : innerWidth * (0.5 + 0.36 * Math.sin(t / 3400)), ly = live ? py : r.top + H * (0.45 + 0.18 * Math.sin(t / 2100));
    tiles.forEach((tl) => {
      if (!tl.kind.startsWith('scene')) return;
      const L = tl.el.light, left = r.left + tl.at * W;
      const on = left < innerWidth && left + W > 0;
      L.tx = (lx - left) / W; L.ty = (ly - r.top) / H;
      L.x += (L.tx - L.x) * 0.14; L.y += (L.ty - L.y) * 0.14;
      L.on += ((on ? (live ? 1 : 0.45) : 0) - L.on) * 0.08;
      tl.el.style.setProperty('--lx', `${(L.x * 100).toFixed(2)}%`);
      tl.el.style.setProperty('--ly', `${(L.y * 100).toFixed(2)}%`);
      tl.el.style.setProperty('--lo', L.on.toFixed(3));
    });
    if (gl) { lamp.on += ((live ? 1 : 0.55) - lamp.on) * 0.08; lamp.x += (lx - lamp.x) * 0.14; lamp.y += (ly - r.top - lamp.y) * 0.14; gl.draw(shift, lamp); }
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
