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
  const markSrc = fetch('/a/art-apelles.svg').then((r) => r.text());
  // draws the mark into an svg; HAND[i] says which brush (mask) lays wash i
  const drawMark = (stage, pre, HAND) => markSrc.then((src) => {
    const doc = new DOMParser().parseFromString(src, 'image/svg+xml'), ax = [-246, 223], L = Math.hypot(...ax), dir = [ax[0] / L, ax[1] / L];
    const defs = mk('defs', {}); stage.append(defs);
    [...new Set(HAND)].forEach((h) => {
      const m = mk('mask', { id: `${pre}${h}`, maskUnits: 'userSpaceOnUse', x: -2000, y: -2000, width: 4000, height: 4000 });
      m.append(mk('path', { class: 'brush', d: `M${216 + dir[0] * 900} ${95 + dir[1] * 900}L${216 - dir[0] * 40} ${95 - dir[1] * 40}`, stroke: '#fff', 'stroke-width': 420, 'stroke-linecap': 'round', fill: 'none', pathLength: 1 }));
      defs.append(m);
    });
    [...doc.querySelectorAll('path')].forEach((p, i) => {
      const P = p.getAttribute('d').match(/-?[\d.]+/g).map(Number), Q = [];
      for (let j = 0; j < P.length; j += 2) Q.push([P[j], P[j + 1]]);
      Q.unshift([Q[0][0] + dir[0] * 900, Q[0][1] + dir[1] * 900]); Q.push([Q[Q.length - 1][0] + dir[0] * 900, Q[Q.length - 1][1] + dir[1] * 900]);
      stage.append(mk('path', { d: 'M' + Q.map((q) => q.map((v) => v.toFixed(1)).join(' ')).join('L') + 'Z', fill: p.getAttribute('fill'), mask: `url(#${pre}${HAND[i]})` }));
    });
  });
  const built = drawMark(stage, 'ap-hand', [0, 0, 0, 1, 1, 2]); // Apelles, Protogenes, Apelles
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


  // ── the library as one line: every tradition card (apelles library/traditions: name, years, region,
  // sensitivity), laid by its dates on a scale of years ago. Cyprus is the core, as the seal line is the mark's;
  // Greece and Byzantium the light washes round it; the far world the outer washes.
  const T = [["Egyptian New Kingdom tomb painting",-1400,-1300,"Ancient world","open","egyptian-tomb-painting"],["Etruscan tomb painting",-480,-450,"Ancient world","open","etruscan-tomb-painting"],["Roman wall painting, Pompeian Second Style",-90,-20,"Ancient world","open","pompeian-second-style"],["Roman wall painting, Pompeian Third Style",-20,60,"Ancient world","open","pompeian-third-style"],["Roman wall painting, Pompeian Fourth Style",60,79,"Ancient world","open","pompeian-fourth-style"],["Achaemenid Persian relief",-515,-465,"Ancient world","open","achaemenid-relief"],["Byzantine icon",500,2026,"Byzantium","sacred","byzantine-icon"],["Middle Byzantine wall mosaic",500,1200,"Byzantium","sacred","middle-byzantine-mosaic"],["Komnenian fresco in Cyprus",1100,1200,"Byzantium","sacred","komnenian-fresco-cyprus"],["Painted churches of the Troodos",1000,1600,"Byzantium","sacred","troodos-painted-churches"],["Palaeologan painting",1261,1460,"Byzantium","sacred","palaeologan"],["Franco-Byzantine Cyprus",1192,1571,"Byzantium","sacred","franco-byzantine-cyprus"],["Cretan school",1400,1669,"Byzantium","sacred","cretan-school"],["The living icon tradition",1900,2026,"Byzantium","sacred","living-icon"],["Liturgical textiles and precious objects",900,1700,"Byzantium","sacred","liturgical-objects"],["Chalcolithic cruciform figures",-3500,-2300,"Cyprus","charged","cypriot-cruciform-figures"],["Red Polished ware and plank figures",-2400,-1725,"Cyprus","open","cypriot-red-polished"],["Base Ring ware",-1600,-1200,"Cyprus","open","cypriot-base-ring"],["White Slip ware",-1450,-1200,"Cyprus","open","cypriot-white-slip"],["Cypro-Geometric and Cypro-Archaic painted pottery",-1050,-480,"Cyprus","open","cypro-archaic-free-field"],["Cypriot votive terracottas and limestone sculpture",-750,-300,"Cyprus","open","cypriot-votive-sculpture"],["Paphos and Kourion floor mosaics",200,450,"Cyprus","open","cypriot-roman-mosaic"],["Coinage of the Cypriot city-kingdoms",-550,-275,"Cyprus","open","cypriot-kingdom-coinage"],["Roman glass from Cyprus",1,300,"Cyprus","open","cypriot-roman-glass"],["Lusignan Gothic, Venetian and Ottoman Cyprus",1192,1878,"Cyprus","charged","lusignan-ottoman-cyprus"],["The village frieze",1930,1984,"Cyprus","open","cypriot-village-frieze"],["Cypriot naïve painting",1957,1974,"Cyprus","open","cypriot-naive"],["Modernism of the young Republic",1960,1974,"Cyprus","open","cyprus-republic-modernism"],["After 1974: the black-and-white woodcut",1974,2005,"Cyprus","charged","cyprus-after-1974"],["Turkish Cypriot art and the shared emblem",1947,2026,"Cyprus","charged","cyprus-shared-emblem"],["Contemporary Cypriot art",1986,2026,"Cyprus","open","cyprus-contemporary"],["Ukiyo-e landscape print",1830,1858,"East Asia","open","ukiyo-e-landscape"],["Ukiyo-e prints of beauties and actors",1765,1830,"East Asia","open","ukiyo-e-figures"],["Chinese ink landscape",950,1090,"East Asia","open","shan-shui"],["Southern Song court painting, one-corner",1160,1230,"East Asia","open","song-one-corner"],["Rinpa",1600,1830,"East Asia","open","rinpa"],["Korean minhwa",1800,1910,"East Asia","open","minhwa"],["Gothic manuscript illumination",1405,1416,"Europe","sacred","gothic-illumination"],["Russian icon painting",1411,1508,"Europe","sacred","russian-icon"],["Florentine Renaissance",1438,1512,"Europe","open","florentine-renaissance"],["Venetian Renaissance",1475,1576,"Europe","open","venetian-renaissance"],["Northern Renaissance",1433,1533,"Europe","open","northern-renaissance"],["Italian Baroque tenebrism",1600,1640,"Europe","open","caravaggesque-baroque"],["Spanish Golden Age bodegón",1618,1618,"Europe","open","spanish-bodegon"],["Spanish Golden Age court painting",1656,1656,"Europe","open","spanish-court-portrait"],["Dutch Golden Age interior",1610,1658,"Europe","open","dutch-golden-age"],["Theophilos and Greek folk mural painting",1897,1934,"Greece","open","theophilos"],["Greek island embroidery and costume",1600,1900,"Greece","open","greek-island-embroidery"],["Lefkara lace",1489,2026,"Cyprus","living","lefkara-lace"],["Fythkiotika",1192,2026,"Cyprus","living","fythkiotika"],["Cypriot red-clay folk pottery",1700,2026,"Cyprus","living","kornos-pottery"],["Carved dowry chests",1700,1960,"Cyprus","open","dowry-chest"],["Karagiozis shadow theatre",1880,2026,"Greece","living","karagiozis"],["Tamata",1800,2026,"Greece","sacred","tamata"],["Cypriot small crafts",1900,2026,"Cyprus","living","cypriot-small-crafts"],["Cycladic marble figures",-3300,-2000,"Greece","open","cycladic-figures"],["Minoan and Theran wall painting",-1700,-1450,"Greece","open","minoan-theran-fresco"],["Kamares ware",-2100,-1600,"Greece","open","kamares-ware"],["Mycenaean pottery and gold",-1650,-1100,"Greece","open","mycenaean"],["Attic Geometric vase painting",-900,-700,"Greece","open","attic-geometric"],["Corinthian Orientalizing animal friezes",-700,-550,"Greece","open","corinthian-animal-frieze"],["Attic black-figure vase painting",-635,-480,"Greece","open","black-figure-vase"],["Red-figure vase painting",-530,-320,"Greece","open","red-figure-vase"],["White-ground vase painting",-500,-400,"Greece","open","white-ground-vase"],["Greek sculpture in painted marble",-650,-30,"Greece","charged","greek-sculpture-painted"],["Ancient Greek panel and tomb painting",-550,-100,"Greece","charged","greek-tomb-painting"],["Hellenistic pebble mosaic",-400,-100,"Greece","charged","hellenistic-pebble-mosaic"],["Fayum mummy portraits",-30,250,"Ancient world","open","fayum-portrait"],["Munich School academic realism",1860,1914,"Greece","open","munich-school"],["\"Greek light\" post-impressionism",1900,1939,"Greece","open","greek-light"],["Neo-Byzantine return",1923,1965,"Greece","open","neo-byzantine-return"],["Generation of the '30s",1929,1965,"Greece","open","generation-30s"],["Postwar hellenocentric figuration",1955,2022,"Greece","open","postwar-hellenocentric"],["Greek abstraction and the avant-garde",1950,2017,"Greece","open","greek-abstraction"],["Neo-Byzantine street art",1995,2023,"Greece","sacred","neo-byzantine-street"],["Nelly's 1930s monumental photography",1924,1939,"Greece","open","nellys-photography"],["Junta-era state imagery",1967,1974,"Greece","excluded","junta-imagery"],["EOT / GNTO tourism poster",1929,1967,"Greece","open","eot-poster"],["Greek mid-century woodcut",1935,1985,"Greece","open","greek-woodcut"],["Greek film posters and hand-painted cinema billboards",1945,2020,"Greece","open","greek-cinema-billboard"],["Cypriot posters, stamps, currency and airline graphics",1947,2017,"Cyprus","open","cypriot-emblem-graphics"],["Heritage-led brand design",1997,2026,"Greece","open","athens-2004-heritage"],["Ottoman Iznik tilework",1557,1616,"Middle East and Islamic world","charged","iznik-tile"],["Ottoman court miniature",1558,1720,"Middle East and Islamic world","charged","ottoman-miniature"],["Islamic geometric pattern and arabesque",1338,1500,"Middle East and Islamic world","open","islamic-geometric"],["Persian miniature",1480,1530,"Middle East and Islamic world","open","persian-miniature"],["Mughal miniature",1562,1630,"South Asia","open","mughal-miniature"],["French Impressionism",1874,1886,"International modern","open","french-impressionism"],["Divisionism",1886,1905,"International modern","open","divisionism"],["Cézanne's solid planes",1886,1905,"International modern","open","cezanne-planes"],["Van Gogh's impasto",1886,1890,"International modern","open","van-gogh-impasto"],["Synthetism and Cloisonnism",1888,1905,"International modern","open","synthetism"],["Toulouse-Lautrec's flat-colour poster",1891,1900,"International modern","open","lautrec-poster"],["Art Nouveau theatre poster",1894,1902,"International modern","open","mucha-poster"],["Belgian Art Nouveau whiplash",1892,1905,"International modern","open","art-nouveau-whiplash"],["Vienna Secession and Wiener Werkstätte",1897,1932,"International modern","open","vienna-secession"],["Klimt's golden style",1903,1908,"International modern","open","klimt-gold"],["Italian Futurism",1909,1916,"International modern","open","futurism"],["Futurist advertising",1924,1931,"International modern","charged","futurist-advertising"],["German Expressionist woodcut",1905,1912,"International modern","open","brucke-woodcut"],["Der Blaue Reiter",1911,1914,"International modern","open","blaue-reiter"],["Finnish National Romanticism",1890,1910,"International modern","open","finnish-national-romantic"],["Scandinavian Modern design",1950,1970,"International modern","open","scandinavian-modern"],["Swiss International Typographic Style",1950,1970,"International modern","open","swiss-style"],["Polish Poster School",1950,1989,"International modern","open","polish-poster"],["French Art Deco affiche",1923,1939,"International modern","open","art-deco-affiche"],["Italian commercial poster",1895,1960,"International modern","open","italian-poster"],["Bauhaus graphic design",1919,1933,"International modern","open","bauhaus"],["De Stijl",1917,1931,"International modern","open","de-stijl"],["Pop Art",1955,1970,"Americas","open","pop-art"],["Russian Constructivism and Soviet poster",1919,1933,"International modern","charged","constructivism"],["Spanish Civil War poster",1936,1939,"International modern","charged","spanish-civil-war-poster"],["Cuban film poster",1960,1989,"Americas","charged","cuban-film-poster"],["OSPAAAL solidarity poster",1966,1989,"Americas","charged","ospaaal-poster"],["Mexican muralism",1920,1955,"Americas","open","mexican-muralism"],["WPA Federal Art Project poster",1936,1943,"Americas","open","wpa-poster"],["Madhubani",1960,2026,"South Asia","living","madhubani"],["Kalighat painting",1830,1930,"South Asia","open","kalighat"],["Kente",1900,2026,"Africa","living","kente"],["Adinkra",1900,2026,"Africa","living","adinkra"],["Bogolan",1900,2026,"Africa","living","bogolan"],["Ghanaian hand-painted movie poster",1980,2005,"Africa","living","ghana-movie-poster"],["Andean textiles",1450,1600,"Americas","living","andean-textile"],["Aboriginal Australian painting",1971,2026,"Oceania","excluded","aboriginal-australian"]];
  const LANES = [ // from the top; d = distance from home
    { name: 'Asia', regions: ['East Asia', 'South Asia'], d: 3 },
    { name: 'Europe and the modern world', regions: ['Europe', 'International modern'], d: 2 },
    { name: 'Greece', regions: ['Greece'], d: 1 },
    { name: 'Cyprus', regions: ['Cyprus'], d: 0 },
    { name: 'Byzantium', regions: ['Byzantium'], d: 1 },
    { name: 'Ancient and Islamic world', regions: ['Ancient world', 'Middle East and Islamic world'], d: 2 },
    { name: 'Africa, the Americas, Oceania', regions: ['Africa', 'Americas', 'Oceania'], d: 3 }];
  const FILL = ['#B23A2A', '#E8E6DE', '#9EAABA', '#62738A'];
  const ago = (y) => (Math.log(5700) - Math.log(2100 - y)) / (Math.log(5700) - Math.log(74)); // 3500 BC → 0, today → 1
  const yr = (y) => (y < 0 ? `${-y} BC` : y === 0 ? 'AD 1' : `${y}`);
  const TICKS = [-3000, -1000, 0, 1000, 1500, 1800, 1900, 1950, 2000];
  const timeline = (svg, tall) => {
    svg.textContent = '';
    const W = tall ? 760 : 1600, H = tall ? 1300 : 720, A0 = tall ? 70 : 200, A1 = tall ? H - 40 : W - 40; // time axis span
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const TH = tall ? 9 : 7, GAP = 3, PAD = tall ? 10 : 8, along = (y) => A0 + ago(y) * (A1 - A0);
    // pack each lane's cards into tracks so none overlap
    const lanes = LANES.map((L) => {
      const items = T.filter((t) => L.regions.includes(t[3])).map((t) => ({ t, a: along(t[1]), b: Math.max(along(t[2]), along(t[1]) + 8) })).sort((p, q) => p.a - q.a);
      const ends = [];
      items.forEach((it) => { let k = ends.findIndex((e) => e + 5 <= it.a); if (k < 0) { k = ends.length; ends.push(0); } ends[k] = it.b; it.k = k; });
      return { ...L, items, n: ends.length };
    });
    const total = lanes.reduce((s, L) => s + L.n * (TH + GAP) + 2 * PAD, 0), C0 = tall ? 40 : 70, C1 = tall ? W - 40 : H - 70;
    let c = C0 + ((C1 - C0) - total) / 2;
    const ticks = mk('g', { class: 'ticks' }), segs = mk('g', { class: 'segs' }), names = mk('g', { class: 'names' });
    TICKS.forEach((y) => {
      const a = along(y);
      ticks.append(tall ? mk('line', { x1: 30, x2: W - 30, y1: a, y2: a }) : mk('line', { x1: a, x2: a, y1: 40, y2: H - 40 }));
      const tx = mk('text', tall ? { x: 4, y: a - 6 } : { x: a + 6, y: H - 30 }); tx.textContent = yr(y); ticks.append(tx);
    });
    lanes.forEach((L, li) => {
      const g = mk('g', { class: `lane d${L.d}`, 'data-lane': li }), h = L.n * (TH + GAP) - GAP + 2 * PAD;
      g.append(tall ? mk('rect', { class: 'ground', x: c, y: A0 - 10, width: h, height: A1 - A0 + 20, rx: h / 2 }) : mk('rect', { class: 'ground', x: A0 - 10, y: c, width: A1 - A0 + 20, height: h, rx: h / 2 }));
      L.items.forEach(({ t, a, b, k }) => {
        const o = c + PAD + k * (TH + GAP), r = tall ? mk('rect', { x: o, y: a, width: TH, height: b - a, rx: TH / 2 }) : mk('rect', { x: a, y: o, width: b - a, height: TH, rx: TH / 2 });
        r.setAttribute('fill', FILL[L.d]); r.setAttribute('class', 'seg' + (t[4] === 'excluded' ? ' ex' : '')); r.dataset.id = t[5];
        const tt = mk('title', {}); tt.textContent = `${t[0]}, ${yr(t[1])}${t[2] !== t[1] ? '–' + yr(t[2]) : ''}`; r.append(tt);
        g.append(r);
      });
      if (!tall) { const tx = mk('text', { x: A0 - 24, y: c + h / 2 + 5, 'text-anchor': 'end', class: `d${L.d}` }); tx.textContent = L.name; names.append(tx); }
      else if (L.d === 0) { const tx = mk('text', { x: c + h / 2, y: A0 - 18, 'text-anchor': 'middle', class: 'd0' }); tx.textContent = L.name; names.append(tx); }
      segs.append(g); c += h;
    });
    svg.append(ticks, segs, names);
    return { along, tall };
  };
  const tls = [...document.querySelectorAll('svg.tl')];
  let tallNow = null;
  const layout = () => {
    const tall = innerWidth < innerHeight * 0.9;
    if (tall === tallNow) return; tallNow = tall;
    tls.forEach((svg) => timeline(svg, tall));
    document.querySelectorAll('.ap-blend svg.tl .seg').forEach((s) => s.classList.toggle('lit', ['cypro-archaic-free-field', 'song-one-corner'].includes(s.dataset.id)));
  };
  layout(); addEventListener('resize', layout);
  // the line lays itself down when first seen
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target); } }), { rootMargin: '-35% 0px -35% 0px' });
  document.querySelectorAll('.ap-time, .ap-gate').forEach((s) => io.observe(s));

  // ── the gate: the same cards sorted by what each says it may lend
  const KINDS = ['open', 'sacred', 'charged', 'living', 'excluded'];
  KINDS.forEach((k) => {
    const row = document.querySelector(`.ap-gate [data-kind="${k}"]`); if (!row) return;
    const list = T.filter((t) => t[4] === k), svg = row.querySelector('svg');
    const per = 42, cw = 24, chh = 22, cols = Math.min(per, list.length), rowsN = Math.ceil(list.length / per);
    svg.setAttribute('viewBox', `0 0 ${per * cw} ${rowsN * chh}`);
    list.forEach((t, i) => {
      const x = (i % per) * cw + 3, y = Math.floor(i / per) * chh + 4;
      // one small brushstroke: thick at its tail, lifting to a point, like the mark
      const p = mk('path', { d: `M${x} ${y + 14} C ${x + 4} ${y + 6}, ${x + 12} ${y + 1}, ${x + 18} ${y} C ${x + 14} ${y + 5}, ${x + 8} ${y + 12}, ${x + 5} ${y + 17} Z`, style: `--i:${i}` });
      const tt = mk('title', {}); tt.textContent = t[0]; p.append(tt); svg.append(p);
    });
    row.querySelector('.n').textContent = list.length;
  });

  // ── the method: each stage lays one finer wash of the mark, the verdict last, in seal red
  const refine = document.querySelector('.ap-refine .stage');
  if (refine) drawMark(refine, 'ap-st', [0, 1, 2, 3, 4, 5]);

  // sticky scenes: [data-k] the current step only; [data-r] stays once reached
  const scenes = [...document.querySelectorAll('.ap-page .scene')].map((sec) => ({ sec, track: sec.querySelector('.track'), n: +sec.querySelector('.track').dataset.steps, step: -1 }));
  const tick = () => {
    for (const s of scenes) {
      const r = s.track.getBoundingClientRect(), span = r.height - innerHeight;
      if (s.step >= 0 && (r.bottom < -innerHeight || r.top > innerHeight * 2)) continue;
      const p = clamp(-r.top / Math.max(1, span), 0, 1), k = Math.min(s.n - 1, Math.floor(p * s.n));
      if (k === s.step) continue;
      s.step = k; s.sec.dataset.step = k;
      s.sec.querySelectorAll('[data-k]').forEach((e) => { const j = +e.dataset.k; e.classList.toggle('on', j === k); e.classList.toggle('past', j < k); });
      s.sec.querySelectorAll('[data-r]').forEach((e) => e.classList.toggle('on', +e.dataset.r <= k));
    }
  };
  let raf = 0;
  const ask = () => { if (!raf) raf = requestAnimationFrame(() => { raf = 0; tick(); }); };
  addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask);
  tick();
})();
