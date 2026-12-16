// The river, filmed: loops rendered in Blender (apelles studies/2026-12-14-frieze-style/river/river_scene.py).
// The river runs; a work's people rise out of it as water, stand, and sink back; then the next. Click them to step in.
// FILMS is data: a new work is a new row with its three clips and the box its figures fill in the frame.
const RIVER = { loop: 'river-film/river.mp4', poster: 'river-film/golden.jpg' };
const FILMS = [
  { id: 'cinna', name: 'Cinna', line: 'Riders see where the bus actually is.', href: '../glass/cinna.html',
    rise: 'river-film/cinna-rise.mp4', hold: 'river-film/cinna-hold.mp4', sink: 'river-film/cinna-sink.mp4',
    poster: 'river-film/golden.jpg', box: [500 / 1600, 325 / 900, 1118 / 1600, 525 / 900] },
];
const HOLD = 9, RIVER_S = 4;                   // seconds a work stands; seconds of open river between works
const FRAME_W = 1600, FRAME_H = 900;           // the films' aspect
const stage = document.getElementById('stage'), cap = document.getElementById('cap'), stones = document.getElementById('stones');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

// two video layers, so one clip can start under the other without a blank frame
const mk = () => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.setAttribute('muted', ''); v.className = 'off'; stage.appendChild(v); return v; };
const img = document.createElement('img'); img.alt = ''; img.src = RIVER.poster; stage.appendChild(img);
const layers = [mk(), mk()]; let top = 0;
const have = {};                               // which clips exist (the page works with stills alone until they do)
const probe = (u) => have[u] !== undefined ? Promise.resolve(have[u]) : fetch(u, { method: 'HEAD' }).then(r => (have[u] = r.ok)).catch(() => (have[u] = false));

function show(src, loop) {
  return new Promise(async (done) => {
    if (still || !(await probe(src))) { setTimeout(done, loop ? 0 : 1200); return; }
    const v = layers[1 - top]; v.src = src; v.loop = !!loop; v.currentTime = 0;
    v.onended = () => done();
    try { await v.play(); } catch { done(); return; }
    v.classList.remove('off'); layers[top].classList.add('off'); img.classList.add('off'); top = 1 - top;
    if (loop) done();
  });
}
const wait = (s) => new Promise(r => setTimeout(r, s * 1000));

// where the figures stand on screen, through object-fit: cover
function boxOnScreen(b) {
  const W = stage.clientWidth, H = stage.clientHeight, k = Math.max(W / FRAME_W, H / FRAME_H);
  const ox = (W - FRAME_W * k) / 2, oy = (H - FRAME_H * k) / 2;
  return [ox + b[0] * FRAME_W * k, oy + b[1] * FRAME_H * k, ox + b[2] * FRAME_W * k, oy + b[3] * FRAME_H * k];
}
let cur = 0, standing = false, next = null;
function caption(f) {
  cap.classList.add('swap');
  setTimeout(() => {
    cap.innerHTML = f ? `<div class="k">rising from the river</div><h2>${f.name}</h2><p>${f.line}</p><a href="${f.href}">Step in</a>` : '';
    cap.classList.remove('swap');
  }, 300);
  [...stones.children].forEach((b, i) => b.classList.toggle('on', f && i === cur));
}
const inBox = (e) => { const r = stage.getBoundingClientRect(), [x0, y0, x1, y1] = boxOnScreen(FILMS[cur].box), x = e.clientX - r.left, y = e.clientY - r.top; return x >= x0 && x <= x1 && y >= y0 && y <= y1; };
stage.addEventListener('pointermove', (e) => stage.classList.toggle('hot', standing && inBox(e)));
stage.addEventListener('click', (e) => { if (standing && inBox(e)) location.href = FILMS[cur].href; });

FILMS.forEach((f, i) => {
  const b = document.createElement('button'); b.textContent = f.name; b.type = 'button';
  b.onclick = () => { next = i; }; stones.appendChild(b);
});
addEventListener('keydown', (e) => { if (e.key === 'Enter' && standing) location.href = FILMS[cur].href; });

(async function run() {
  if (still) { standing = true; caption(FILMS[cur]); return; }   // reduced motion: the still, the figures clickable
  await show(RIVER.loop, true);
  for (;;) {
    await wait(RIVER_S);
    const f = FILMS[cur];
    await show(f.rise); standing = true; caption(f);
    await show(f.hold, true); await wait(HOLD);
    standing = false; caption(null); await show(f.sink);
    await show(RIVER.loop, true);
    cur = next ?? (cur + 1) % FILMS.length; next = null;
  }
})();
