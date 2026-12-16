/* Gorgias's story page. The words are the app's own: the Liturgy's text from its corpus (AGES and the Church
   of Cyprus's Liturgy), 25 October 2026 as the October Τυπικόν orders it, the 39 slots of its Ordo, and its
   interface lines (app/assets/ui_el.json). The cross is the brand study's mark (art-gorgias.svg, 288 grid). */
(() => {
  const NS = 'http://www.w3.org/2000/svg', still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const el = (p, n, a = {}) => { const e = p.appendChild(document.createElementNS(NS, n)); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const mix = (a, b, u) => '#' + [0, 2, 4].map((i) => Math.round(parseInt(a.substr(i + 1, 2), 16) * (1 - u) + parseInt(b.substr(i + 1, 2), 16) * u).toString(16).padStart(2, '0')).join('');

  // the opening: the gold door lights, then each band of the cross runs out from it to the edges, core first
  const film = document.querySelector('.go-film'), g = film.querySelector('.world'), FAR = 4000, C = 144;
  const BANDS = [[17, '#EFE4C6'], [27, '#9AAED0'], [38, '#5470A6'], [50, '#2F477C'], [62, '#1F2F55']];
  const OUT = 9, outer = [];
  for (let k = 1; k <= OUT; k++) outer.push([62 + 12 * k * (1 + 0.16 * k), k % 2 ? mix('#1b2a4c', '#0e1420', k / OUT) : mix('#172440', '#0e1420', k / OUT)]);
  const all = [...BANDS, ...outer]; // inside out
  for (let i = all.length - 1; i >= 0; i--) {
    const [hw, fill] = all[i];
    el(g, 'rect', { x: C - hw, y: C - FAR, width: 2 * hw, height: 2 * FAR, fill, class: 'b v', style: `--i:${i}` });
    el(g, 'rect', { x: C - FAR, y: C - hw, width: 2 * FAR, height: 2 * hw, fill, class: 'b h', style: `--i:${i}` });
  }
  const defs = el(g, 'defs'), rg = el(defs, 'radialGradient', { id: 'goGlow' });
  el(rg, 'stop', { offset: 0, 'stop-color': '#F3D58A', 'stop-opacity': 0.9 }); el(rg, 'stop', { offset: 1, 'stop-color': '#D0AC58', 'stop-opacity': 0 });
  el(g, 'circle', { cx: C, cy: C, r: 46, fill: 'url(#goGlow)', class: 'glow' });
  el(g, 'rect', { x: 133, y: 133, width: 22, height: 22, fill: '#D0AC58', class: 'door' });
  if (still) film.classList.add('play', 'done');
  else { requestAnimationFrame(() => requestAnimationFrame(() => film.classList.add('play'))); setTimeout(() => film.classList.add('done'), 3900); }

  // the whole service: the Ordo's 39 slots, his place on the Creed
  const SLOTS = ['Εὐλογημένη ἡ Βασιλεία', 'Εἰρηνικά', 'Ἀντίφωνον Αʹ', 'Μικρὰ Συναπτή', 'Ἀντίφωνον Βʹ', 'Μικρὰ Συναπτή', 'Ἀντίφωνον Γʹ', 'Μικρὰ Εἴσοδος', 'Ἀπολυτίκιον Ἀναστάσιμον', 'Ἀπολυτίκιον τοῦ Ἁγίου', 'Ἀπολυτίκιον τοῦ Ἀπ. Βαρνάβα', 'Ἀπολυτίκιον τοῦ Ναοῦ', 'Κοντάκιον', 'Τρισάγιον', 'Προκείμενον', 'Ἀπόστολος', 'Ἀλληλουάριον', 'Εὐαγγέλιον', 'Κήρυγμα', 'Ἐκτενής', 'Ὑπὲρ τῶν Κατηχουμένων', 'Ὅσοι πιστοί', 'Χερουβικὸς Ὕμνος', 'Μεγάλη Εἴσοδος', 'Πληρωτικά', 'Ἀγαπήσωμεν ἀλλήλους', 'Σύμβολον τῆς Πίστεως', 'Ἀναφορά', 'Ἄξιόν ἐστιν', 'Πληρωτικά', 'Πάτερ ἡμῶν', 'Εἷς Ἅγιος', 'Κοινωνικόν', 'Θεία Κοινωνία', 'Εἴδομεν τὸ φῶς', 'Ὀπισθάμβωνος', 'Εἴη τὸ ὄνομα Κυρίου', 'Ἀπόλυσις', 'Ἀντίδωρον'];
  const whole = document.querySelector('.go-lost .whole'), HERE = 26;
  SLOTS.forEach((s, i) => { const li = document.createElement('li'); li.textContent = s; if (i < HERE) li.className = 'done'; if (i === HERE) li.className = 'here'; whole.append(li); });

  // the pews that follow the chanter (planned)
  const pews = document.querySelector('.go-next .pews');
  for (let i = 0; i < 36; i++) { const p = document.createElement('i'); p.style.setProperty('--i', (i % 12) + Math.floor(i / 12) * 2); pews.append(p); }

  // sticky scenes
  const TAPS = [0, 1, 2, 3, 4, 140, 141];
  const ticks = document.querySelector('.go-read .ticks');
  for (let i = 1; i <= 141; i++) ticks.append(document.createElement('i'));
  const scenes = [...document.querySelectorAll('.go-page .scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1 }));
  const read = document.querySelector('.go-read'), light = document.querySelector('.go-light'), meter = light.querySelector('.meter');
  let day = false;
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), run = r.height - innerHeight;
      if (r.bottom < -innerHeight || r.top > innerHeight * 2) continue;
      const p = clamp(-r.top / Math.max(1, run), 0, 1);
      if (s.sec === light) {
        // the room brightens through the service; the ground follows with its two thresholds
        const b = 0.18 + 0.72 * p; meter.style.setProperty('--b', b.toFixed(3));
        if (!day && b >= 0.65) day = true; else if (day && b < 0.45) day = false;
        light.classList.toggle('day', day);
      }
      const k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k === s.step) continue;
      const prev = s.step; s.step = k; s.sec.dataset.step = k;
      s.sec.querySelectorAll('[data-k]').forEach((e) => { const j = +e.dataset.k; e.classList.toggle('on', j === k); e.classList.toggle('past', j < k); });
      if (s.sec === read) {
        read.querySelector('.count .n').innerHTML = k === 0 ? 'The title page' : k === 6 ? '<b>141 taps</b>, the whole Liturgy' : `<b>Tap ${TAPS[k]}</b> of 141`;
        [...ticks.children].forEach((t, i) => t.classList.toggle('on', i < TAPS[k]));
        if (prev >= 0 && !still) { const t = read.querySelector('.tap'); t.classList.remove('go'); void t.offsetWidth; t.classList.add('go'); }
      }
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  if (document.fonts) document.fonts.ready.then(tick); tick();
})();
