// The frieze: the column's story unrolled flat, so every scene is seen whole and sharp.
// Scrolling down carries it sideways; each scene holds still for a moment before the next slides in.
const WORKS = {
  cinna: ['Cinna', 'Riders see where the bus actually is.', '../glass/cinna.html'],
  ludi: ['Ludi', 'Players find a game tonight.', 'https://nikolasneofytou.com/work/ludi.html'],
  aristophanes: ['Aristophanes', 'A theatre fills its seats.', 'https://nikolasneofytou.com/work/aristophanes.html'],
  wiseprint: ['Wiseprint', 'A print shop takes orders while it prints.', 'https://nikolasneofytou.com/work/wiseprint.html'],
  plutarch: ['Plutarch', 'Every reader can look up a Greek word.', 'https://nikolasneofytou.com/work/plutarch.html'],
  augur: ['Augur', 'An engineer sees the fault before it comes.', 'https://nikolasneofytou.com/work/augur.html'],
  gorgias: ['Gorgias', 'Made for my father.', 'https://nikolasneofytou.com/work/gorgias.html'],
};
const CH = {
  need: ['The city in need', 'For the public good', 'Seven works, made for the people who use them.'],
  shop: ['The workshop', 'Made among them', 'Small tools, built for real days.'],
  triumph: ['The triumph', 'The public, crowned', 'Not one man’s victory: everyone’s.'],
};
const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
const STORY = ['need-1:need', 'need-2:need', 'workshop:shop', 'cinna', 'ludi', 'aristophanes', 'wiseprint', 'plutarch', 'augur', 'gorgias', 'triumph-1:triumph', 'triumph-2:triumph', 'triumph-3:triumph', 'crown:triumph'];
const track = document.getElementById('track'), mark = document.getElementById('mark'), run = document.getElementById('run');
let w = 0;
STORY.forEach((s, i) => {
  const [img, ch] = s.split(':');
  const f = document.createElement('figure'); f.className = 'scene';
  const work = WORKS[img];
  const [k, name, line] = work ? [`${ROMAN[w]} of VII`, work[0], work[1]] : CH[ch];
  f.innerHTML = `<picture><source media="(max-width:899px)" srcset="frieze/${img}-s.webp"><img src="frieze/${img}.webp" alt="" width="2688" height="1152" ${i > 1 ? 'loading="lazy"' : ''} decoding="async"></picture>
    <figcaption><span class="k">${k}</span><h2>${name}</h2><p>${line}</p>${work ? `<a href="${work[2]}">Enter</a>` : ''}</figcaption>`;
  if (work) w++;
  track.appendChild(f); mark.appendChild(document.createElement('i'));
});
const N = STORY.length, ticks = [...mark.children];
// each scene gets one screen of scroll: it holds for most of it, then slides on
run.style.height = `${N * 100}vh`;
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
let target = 0, x = 0;
function read() {
  const max = run.offsetHeight - innerHeight, p = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
  const raw = p * (N - 1), k = Math.floor(raw), f = raw - k;
  const g = Math.min(1, Math.max(0, (f - 0.55) / 0.45));
  target = Math.min(N - 1, k + g * g * (3 - 2 * g));
}
function frame() {
  x += reduce ? target - x : (target - x) * 0.14;
  track.style.transform = `translate3d(${-x * 100}vw,0,0)`;
  const at = Math.round(x); ticks.forEach((t, i) => t.classList.toggle('on', i === at));
  requestAnimationFrame(frame);
}
addEventListener('scroll', read, { passive: true }); read(); frame();
