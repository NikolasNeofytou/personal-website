/* Apelles's story page. Everything shown is from the apelles repo: the palettes from library/palettes.md, the olive
   truths and plates from studies/2026-11-17-olive-tree, Tiro's rounds from studies/2026-12-16-tiro-mark, the bill line
   and jobs from that study's prompt.md, the Cinna poster and its words from studies/2026-11-16-cinna-launch-poster. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // the opening: four pigments laid one after another, then the name
  const film = document.querySelector('.ap-film');
  if (still) film.classList.add('play', 'done');
  else { requestAnimationFrame(() => requestAnimationFrame(() => film.classList.add('play'))); setTimeout(() => film.classList.add('done'), 3600); }

  // the colour plans (library/palettes.md): name, date, colours with their share
  const PAL = [
    ['Apelles’ four colours', 'as Pliny tells it, 4th century BC', [['#9E4A2F', .35], ['#C79A3B', .30], ['#1C1B1A', .20], ['#E9E2D0', .15]]],
    ['Apelles’ four colours', 'as Pliny tells it, 4th century BC', [['#9E4A2F', .35], ['#C79A3B', .30], ['#1C1B1A', .20], ['#E9E2D0', .15]]],
    ['Zorn', 'c. 1909', [['#C79A3B', .30], ['#F2EFE6', .30], ['#D9432F', .20], ['#1B2023', .20]]],
    ['Hokusai’s blues', 'Prussian blue, indigo key', [['#1B3A57', .37], ['#F1E9D6', .37], ['#8FA9C0', .13], ['#2E2F5B', .10], ['#E8967A', .03]]],
  ];
  const lin = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const grey = (hex) => { // CIE L* of the colour, shown as the neutral grey of the same lightness
    const [r, g, b] = [1, 3, 5].map((i) => lin(parseInt(hex.substr(i, 2), 16)));
    const Y = 0.2126 * r + 0.7152 * g + 0.0722 * b, L = Y > 0.008856 ? 116 * Math.cbrt(Y) - 16 : 903.3 * Y;
    const y = ((L + 16) / 116) ** 3, s = y <= 0.0031308 ? 12.92 * y : 1.055 * y ** (1 / 2.4) - 0.055, v = Math.round(clamp(s, 0, 1) * 255);
    return `rgb(${v},${v},${v})`;
  };
  const pal = document.querySelector('.ap-colour .pal'), hue = pal.querySelector('.hue'), val = pal.querySelector('.val');
  const showPal = (k) => {
    const [n, d, cs] = PAL[k];
    pal.querySelector('.n').textContent = n; pal.querySelector('.d').textContent = d;
    hue.innerHTML = ''; val.innerHTML = '';
    cs.forEach(([c, s], i) => {
      const a = document.createElement('i'); a.style.cssText = `flex:${s};background:${c};--i:${i}`; if (s < 0.05) a.className = 'acc'; a.title = c; hue.append(a);
      const b = document.createElement('i'); b.style.cssText = `flex:${s};background:${grey(c)};--i:${i}`; val.append(b);
    });
  };

  // sticky scenes: [data-k] is the current step only, [data-at] stays once reached
  const scenes = [...document.querySelectorAll('.ap-page .scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1 }));
  const colour = document.querySelector('.ap-colour');
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), run = r.height - innerHeight;
      if (s.step >= 0 && (r.bottom < -innerHeight || r.top > innerHeight * 2)) continue;
      const p = clamp(-r.top / Math.max(1, run), 0, 1), k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k === s.step) continue;
      s.step = k; s.sec.dataset.step = k;
      s.sec.querySelectorAll('[data-k]').forEach((e) => { const j = +e.dataset.k; e.classList.toggle('on', j === k); e.classList.toggle('past', j < k); });
      s.sec.querySelectorAll('[data-at]').forEach((e) => e.classList.toggle('on', +e.dataset.at <= k));
      if (s.sec === colour) showPal(k);
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  tick();
})();
