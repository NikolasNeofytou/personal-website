/* Apelles's story page, from its vision board ("a painter that blends history's styles for one audience") and the
   apelles repo: the 124 tradition cards (library/traditions), the first blend (library/blends.md, free-field-one-corner,
   studies/2026-11-16-blend-free-field-one-corner with its drafts, verdicts and resonance.json). */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  // the opening: Pliny's contest told by the mark itself. Apelles' line (the outer washes), Protogenes' finer one
  // inside it (the light washes), then Apelles' finest, in seal red, through both. Each is laid as one brushstroke
  // from the tail up to the point where the brush lifts.
  const film = document.querySelector('.ap-film'), stage = film.querySelector('.stage');
  const NS = 'http://www.w3.org/2000/svg', mk = (n, a) => { const e = document.createElementNS(NS, n); for (const k in a) e.setAttribute(k, a[k]); return e; };
  const built = fetch('art-apelles.svg').then((r) => r.text()).then((src) => {
    const doc = new DOMParser().parseFromString(src, 'image/svg+xml'), ax = [-246, 223], L = Math.hypot(...ax), dir = [ax[0] / L, ax[1] / L];
    const defs = mk('defs', {}); stage.append(defs);
    const HAND = [0, 0, 0, 1, 1, 2]; // which hand laid each wash
    [0, 1, 2].forEach((h) => {
      const m = mk('mask', { id: `ap-hand${h}`, maskUnits: 'userSpaceOnUse', x: -2000, y: -2000, width: 4000, height: 4000 });
      m.append(mk('path', { class: 'brush', d: `M${216 + dir[0] * 900} ${95 + dir[1] * 900}L${216 - dir[0] * 40} ${95 - dir[1] * 40}`, stroke: '#fff', 'stroke-width': 420, 'stroke-linecap': 'round', fill: 'none', pathLength: 1 }));
      defs.append(m);
    });
    [...doc.querySelectorAll('path')].forEach((p, i) => {
      const P = p.getAttribute('d').match(/-?[\d.]+/g).map(Number), Q = [];
      for (let j = 0; j < P.length; j += 2) Q.push([P[j], P[j + 1]]);
      Q.unshift([Q[0][0] + dir[0] * 900, Q[0][1] + dir[1] * 900]); Q.push([Q[Q.length - 1][0] + dir[0] * 900, Q[Q.length - 1][1] + dir[1] * 900]);
      stage.append(mk('path', { d: 'M' + Q.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z', fill: p.getAttribute('fill'), mask: `url(#ap-hand${HAND[i]})` }));
    });
  });
  const tale = [...film.querySelectorAll('.tale li')];
  let tms = [];
  const play = () => {
    tms.forEach(clearTimeout); tms = [];
    film.classList.remove('done'); film.dataset.hand = -1; tale.forEach((li) => li.classList.remove('on'));
    if (still) { film.dataset.hand = 2; film.classList.add('done'); return; }
    void film.offsetWidth;
    [0, 1, 2].forEach((h) => tms.push(setTimeout(() => { film.dataset.hand = h; tale.forEach((li, j) => li.classList.toggle('on', j === h)); }, 500 + h * 2300)));
    tms.push(setTimeout(() => { tale.forEach((li) => li.classList.remove('on')); film.classList.add('done'); }, 500 + 3 * 2300));
  };
  film.querySelector('.replay').addEventListener('click', play);
  built.then(() => requestAnimationFrame(() => requestAnimationFrame(play)));

  // the library: every tradition's name, three slow rows
  const NAMES = ["Egyptian New Kingdom tomb painting", "Etruscan tomb painting", "Roman wall painting, Pompeian Second Style", "Roman wall painting, Pompeian Third Style", "Roman wall painting, Pompeian Fourth Style", "Achaemenid Persian relief", "Byzantine icon", "Middle Byzantine wall mosaic", "Komnenian fresco in Cyprus", "Painted churches of the Troodos", "Palaeologan painting", "Franco-Byzantine Cyprus", "Cretan school", "The living icon tradition", "Liturgical textiles and precious objects", "Chalcolithic cruciform figures", "Red Polished ware and plank figures", "Base Ring ware", "White Slip ware", "Cypro-Geometric and Cypro-Archaic painted pottery", "Cypriot votive terracottas and limestone sculpture", "Paphos and Kourion floor mosaics", "Coinage of the Cypriot city-kingdoms", "Roman glass from Cyprus", "Lusignan Gothic, Venetian and Ottoman Cyprus", "The village frieze", "Cypriot naïve painting", "Modernism of the young Republic", "After 1974: the black-and-white woodcut", "Turkish Cypriot art and the shared emblem", "Contemporary Cypriot art", "Ukiyo-e landscape print", "Ukiyo-e prints of beauties and actors", "Chinese ink landscape, Northern Song", "Southern Song court painting, one-corner", "Rinpa", "Korean minhwa", "Gothic manuscript illumination", "Russian icon painting", "Florentine Renaissance", "Venetian Renaissance", "Northern Renaissance", "Italian Baroque tenebrism", "Spanish Golden Age bodegón", "Spanish Golden Age court painting", "Dutch Golden Age interior", "Theophilos and Greek folk mural painting", "Greek island embroidery and costume", "Lefkara lace", "Fythkiotika", "Cypriot red-clay folk pottery", "Carved dowry chests", "Karagiozis shadow theatre", "Tamata", "Cypriot small crafts", "Cycladic marble figures", "Minoan and Theran wall painting", "Kamares ware", "Mycenaean pottery and gold", "Attic Geometric vase painting", "Corinthian Orientalizing animal friezes", "Attic black-figure vase painting", "Red-figure vase painting", "White-ground vase painting", "Greek sculpture in painted marble", "Ancient Greek panel and tomb painting", "Hellenistic pebble mosaic", "Fayum mummy portraits", "Munich School academic realism", "\"Greek light\" post-impressionism", "Neo-Byzantine return", "Generation of the '30s", "Postwar hellenocentric figuration", "Greek abstraction and the avant-garde", "Neo-Byzantine street art", "Nelly's 1930s monumental photography", "EOT / GNTO tourism poster", "Greek mid-century woodcut", "Greek film posters and hand-painted cinema billboards", "Cypriot posters, stamps, currency and airline graphics", "Heritage-led brand design", "Ottoman Iznik tilework", "Ottoman court miniature", "Islamic geometric pattern and arabesque", "Persian miniature", "Mughal miniature", "French Impressionism", "Divisionism", "Cézanne's solid planes", "Van Gogh's impasto", "Synthetism and Cloisonnism", "Toulouse-Lautrec's flat-colour poster", "Art Nouveau theatre poster", "Belgian Art Nouveau whiplash", "Vienna Secession and Wiener Werkstätte", "Klimt's golden style", "Italian Futurism", "Futurist advertising", "German Expressionist woodcut", "Der Blaue Reiter", "Finnish National Romanticism", "Scandinavian Modern design", "Swiss International Typographic Style", "Polish Poster School", "French Art Deco affiche", "Italian commercial poster", "Bauhaus graphic design", "De Stijl", "Pop Art", "Russian Constructivism and Soviet poster", "Spanish Civil War poster", "Cuban film poster", "OSPAAAL solidarity poster", "Mexican muralism", "WPA Federal Art Project poster", "Madhubani painting", "Kalighat painting", "Kente", "Adinkra", "Bogolan", "Ghanaian hand-painted movie poster", "Andean textiles"];
  const rows = [...document.querySelectorAll('.ap-styles .rows p')], third = Math.ceil(NAMES.length / 3);
  rows.forEach((r, i) => { const s = NAMES.slice(i * third, (i + 1) * third).join('  ·  '); r.textContent = s + '  ·  ' + s; });

  // the two grammars (library/traditions: cypro-archaic-free-field, song-one-corner); the blend takes
  // composition and space from Song and the rest from the jug, without ornament
  const SLOTS = ['medium', 'line', 'shape', 'palette', 'composition', 'space', 'figures', 'light', 'ornament'];
  const G = {
    frame: { medium: 'matt black and brick-red paint on pale buff clay', line: 'compass circles, ruled bands; figures in outline', shape: 'a slightly naive animal, dotted and hatched', palette: 'buff ground, matt black, one brick red', composition: 'a single motif floating alone on a bare field', space: 'flat; lots of empty clay', figures: 'one bird, or a bull sniffing a lotus', light: 'no shading, no gloss', ornament: 'concentric rings, bands, lotus, zigzags' },
    donor: { medium: 'ink and light colour on silk', line: 'angular brushwork, soft graded washes', shape: '—', palette: 'ink greys and pale washes on warm silk', composition: 'all the mass in one lower corner', space: 'two-thirds left empty as mist', figures: 'a small scholar under a pine', light: '—', ornament: '—' },
  };
  const FROM = { composition: 'donor', space: 'donor', ornament: 'none' };
  for (const side of ['frame', 'donor']) {
    const dl = document.querySelector('.ap-grammar .' + side + ' dl');
    SLOTS.forEach((k) => { const use = (FROM[k] || 'frame') === side; dl.insertAdjacentHTML('beforeend', '<div class="' + (use ? 'use' : 'drop') + '"><dt>' + k + '</dt><dd>' + G[side][k] + '</dd></div>'); });
  }

  // sticky scenes: [data-k] the current step only; [data-r] stays once reached
  const scenes = [...document.querySelectorAll('.ap-page .scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1 }));
  const run = document.querySelector('.ap-loop .run');
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), span = r.height - innerHeight;
      if (s.step >= 0 && (r.bottom < -innerHeight || r.top > innerHeight * 2)) continue;
      const p = clamp(-r.top / Math.max(1, span), 0, 1), k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k === s.step) continue;
      s.step = k; s.sec.dataset.step = k;
      s.sec.querySelectorAll('[data-k]').forEach((e) => { const j = +e.dataset.k; e.classList.toggle('on', j === k); e.classList.toggle('past', j < k); });
      s.sec.querySelectorAll('[data-r]').forEach((e) => e.classList.toggle('on', +e.dataset.r <= k));
      if (s.sec.contains(run)) run.style.strokeDashoffset = (1 - (k + 1) / 6).toFixed(3);
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  tick();
})();
