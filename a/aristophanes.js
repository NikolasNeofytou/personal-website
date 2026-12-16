/* Aristophanes' page. The film plays the app's own mark motion: the thyrsus draws itself once, then the title.
   Below it, each .scene has a tall track with a pinned frame (data-step, --p). In the script scene the app's lines
   light word by word as if read aloud, and hers wait; the frieze slides the nineteen scene pictures past. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const A = '/assets/apps/aristophanes/';

  const film = document.querySelector('.ar-film'), draw = film.querySelector('.draw');
  let timer = 0;
  const play = () => {
    clearTimeout(timer); film.classList.remove('done', 'play');
    if (still) { film.classList.add('done'); return; }
    draw.src = `${A}thyrsus_reveal_day.webp?r=${Date.now()}`; // an animated WebP plays once, from the start, on each load
    void film.offsetWidth; film.classList.add('play');
    timer = setTimeout(() => film.classList.add('done'), 3900);
  };
  film.querySelector('.replay').addEventListener('click', play);
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); play(); } }, { threshold: 0.4 }).observe(film);

  // the revellers dance through once, when their band is seen
  const rev = document.querySelector('.ar-band .rev');
  new IntersectionObserver((es, io) => { if (es[0].isIntersecting) { io.disconnect(); rev.src = still ? `${A}thyrsus_still_day.png` : rev.dataset.src; } }, { threshold: 0.5 }).observe(rev);


  // ── the cup: a red-figure kylix seen from above. The thyrsus in the tondo, then one band for each ring of the
  // North Star (docs/FUTURE.md): practice, the play's nineteen scenes, the company, the audience, and what is next.
  const NS = 'http://www.w3.org/2000/svg', mk = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const cup = document.querySelector('.ar-cup .kylix');
  if (cup) {
    const C = 500, INK = '#1A1612', PAPER = '#F4F2EA', OX = '#7A1F24', CLAY = '#C8743F';
    const defs = mk('defs', {}), world = mk('g', { class: 'world' }); cup.append(defs, world);
    const ring = (r0, r1, fill, k, extra = {}) => world.append(mk('path', { d: `M${C - r1} ${C}a${r1} ${r1} 0 1 0 ${2 * r1} 0a${r1} ${r1} 0 1 0 ${-2 * r1} 0ZM${C - r0} ${C}a${r0} ${r0} 0 1 1 ${2 * r0} 0a${r0} ${r0} 0 1 1 ${-2 * r0} 0Z`, fill, 'fill-rule': 'evenodd', class: 'band', 'data-r': k, ...extra }));
    const words = (r, text, fill, k, size, id, whole = true) => {
      defs.append(mk('path', { id, d: whole ? `M${C} ${C - r}a${r} ${r} 0 1 1 -0.01 0` : `M${C - r} ${C}a${r} ${r} 0 0 1 ${2 * r} 0` }));
      const t = mk('text', { class: 'ins', fill, 'font-size': size, 'data-r': k }), tp = mk('textPath', whole ? { href: `#${id}`, textLength: (2 * Math.PI * r * 0.985).toFixed(1), lengthAdjust: 'spacing' } : { href: `#${id}`, startOffset: '50%', 'text-anchor': 'middle' });
      tp.textContent = text; t.append(tp); world.append(t);
    };
    // the handles, either side, then the outer wall and lip
    [-1, 1].forEach((s) => world.append(mk('path', { class: 'band', 'data-r': 5, d: `M${C + s * 430} ${C - 70} C ${C + s * 540} ${C - 80}, ${C + s * 540} ${C + 80}, ${C + s * 430} ${C + 70}`, fill: 'none', stroke: INK, 'stroke-width': 26, 'stroke-linecap': 'round' })));
    ring(440, 470, INK, 5); ring(436, 440, CLAY, 5);
    // next: a band still being painted, its outline dashed
    ring(372, 436, PAPER, 5); [380, 428].forEach((r) => world.append(mk('circle', { cx: C, cy: C, r, fill: 'none', stroke: INK, 'stroke-width': 2, 'stroke-dasharray': '10 10', class: 'band', 'data-r': 5 })));
    words(397, 'NEXT · WHAT TO PRACTISE TODAY · REHEARSING TOGETHER FROM HOME · WHAT’S ON IN TOWN · ', INK, 5, 22, 'ar-w5');
    // the audience
    ring(316, 372, OX, 4); words(337, 'THE AUDIENCE · TICKETS · ADMIT ONCE AT THE DOOR · THE AUDIENCE · TICKETS · ADMIT ONCE AT THE DOOR · ', PAPER, 4, 22, 'ar-w4');
    // the company
    ring(264, 316, INK, 3); words(283, 'THE COMPANY · CALENDAR · CALL BOARD · WARDROBE · ROLES · DIRECTOR · COSTUME · SOUND · MUSIC · CAST · ', PAPER, 3, 21, 'ar-w3');
    // the play: nineteen scene medallions on a clay band
    ring(176, 264, CLAY, 2); ring(258, 264, INK, 2); ring(176, 182, INK, 2);
    for (let i = 0; i < 19; i++) {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / 19, x = C + 220 * Math.cos(a), y = C + 220 * Math.sin(a), cid = `ar-m${i}`;
      const cp = mk('clipPath', { id: cid }); cp.append(mk('circle', { cx: x, cy: y, r: 31 })); defs.append(cp);
      world.append(mk('circle', { cx: x, cy: y, r: 34, fill: INK, class: 'band', 'data-r': 2 }), mk('circle', { cx: x, cy: y, r: 31, fill: PAPER, class: 'band', 'data-r': 2 }));
      world.append(mk('image', { href: `${A}scenes/${String(i + 1).padStart(2, '0')}.webp`, x: x - 31, y: y - 31, width: 62, height: 62, preserveAspectRatio: 'xMidYMid slice', 'clip-path': `url(#${cid})`, class: 'band', 'data-r': 2 }));
    }
    // practice
    ring(124, 176, OX, 1); words(143, 'RUN LINES · SELF-KARAOKE · CUE ON SILENCE · KEPT TAKES · SAY IT TO SOMEONE · ', PAPER, 1, 19, 'ar-w1');
    // the tondo: one actor, the thyrsus, her part's name painted beside it as on a vase
    ring(116, 124, INK, 0); world.append(mk('circle', { cx: C, cy: C, r: 116, fill: CLAY, class: 'band', 'data-r': 0 }));
    words(96, 'ΛΥΣΙΣΤΡΑΤΗ', INK, 0, 17, 'ar-w0', false);
    fetch('/a/art-thyrsus.svg').then((r) => r.text()).then((src) => {
      const doc = new DOMParser().parseFromString(src, 'image/svg+xml'), g = mk('g', { transform: `translate(${C - 32} ${C - 85}) scale(${170 / 1815})`, class: 'band', 'data-r': 0 });
      [...doc.documentElement.childNodes].forEach((n) => { if (n.nodeType === 1) g.append(document.importNode(n, true)); });
      world.append(g);
    });
  }

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const script = document.querySelector('.ar-script'), lines = [...script.querySelectorAll('.lines li')];
  const scenes = [...document.querySelectorAll('.scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1, caps: [...sec.querySelectorAll('[data-k]')] }));
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), run = r.height - innerHeight;
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue;
      const p = clamp(-r.top / Math.max(1, run), 0, 1);
      s.sec.style.setProperty('--p', p.toFixed(4));
      const k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k !== s.step) { s.step = k; s.sec.dataset.step = k; s.caps.forEach((c) => c.classList.toggle('on', +c.dataset.k === k)); s.sec.querySelectorAll('[data-r]').forEach((e) => e.classList.toggle('on', +e.dataset.r <= k)); }
      if (s.sec === script) {
        // one line a step; within a step the line is said word by word
        const q = clamp(p * s.n - k, 0, 1);
        lines.forEach((li, i) => {
          li.classList.toggle('past', i < k); li.classList.toggle('now', i === k);
          const ws = li.querySelectorAll('i'), lit = i < k ? ws.length : i === k ? Math.round(clamp(q * 1.35, 0, 1) * ws.length) : 0;
          ws.forEach((w, j) => w.classList.toggle('lit', j < lit));
        });
      }
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); tick();
})();
