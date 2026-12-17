/* The end-of-story features: a bento of small live drawings, one per built feature, drawn here from each app's own
   decisions (the ADR each tile follows is named beside it). A tile draws itself once it is on screen; the motion is
   CSS (a.css, .fx), loops gently, and stands still under reduced motion. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const el = (p, n, a = {}, txt) => { const e = p.appendChild(document.createElementNS(NS, n)); for (const k in a) e.setAttribute(k, a[k]); if (txt != null) e.textContent = txt; return e; };
  const st = (o) => Object.entries(o).map(([k, v]) => `${k}:${v}`).join(';');

  const FX = {
    // ── Cinna (bus_wallet docs/decisions) ──
    'cinna-eta'(g) { // ADR 006: four sources, best first; the first that knows answers
      const rows = ['THE TRIP’S OWN UPDATE', 'THE BUS ON THIS TRIP', 'THE BUS ON THIS ROUTE', 'THE TIMETABLE'];
      rows.forEach((r, i) => { const y = 22 + i * 28; el(g, 'rect', { x: 8, y: y - 13, width: 170, height: 22, rx: 11, class: 'row a-pop' + (i === 2 ? ' hit' : ''), style: st({ '--i': i }) }); el(g, 'text', { x: 22, y: y + 2, class: 'cap l a-pop', style: st({ '--i': i }) }, r); });
      el(g, 'path', { d: 'M184 78 H206', class: 'ln a-draw', pathLength: 1, style: st({ '--i': 5 }) });
      el(g, 'text', { x: 252, y: 80, class: 'big a-pop', style: st({ '--i': 6 }) }, '2 min');
      el(g, 'text', { x: 252, y: 100, class: 'cap a-pop', style: st({ '--i': 6 }) }, 'AND IT IS');
    },
    'cinna-glide'(g) { // ADR 018: between fixes the bus follows its trip's shape and reaches the stop when predicted
      const d = 'M16 112 C70 112 80 40 140 44 S230 96 270 34';
      el(g, 'path', { d, class: 'route' });
      el(g, 'circle', { cx: 270, cy: 34, r: 7, class: 'stop' }); el(g, 'text', { x: 270, y: 18, class: 'cap' }, 'YOUR STOP');
      const bus = el(g, 'g', { class: 'a-path', style: st({ 'offset-path': `path('${d}')` }) }); el(bus, 'rect', { x: -9, y: -6, width: 18, height: 12, rx: 4, class: 'bus' });
      el(g, 'text', { x: 40, y: 34, class: 'big s a-out' }, '2 min'); el(g, 'text', { x: 40, y: 34, class: 'big s live a-in' }, 'Now');
    },
    'cinna-routes'(g) { // ADR 016: routes timed at the stop nearest you; a time from the first stop says so
      const R = [['425', 'from your stop', '4 min', 0], ['417', 'from your stop', '11 min', 0], ['418', 'LEAVES · FROM START', '18:40', 1]];
      R.forEach(([n, w, t, far], i) => { const y = 26 + i * 40; el(g, 'rect', { x: 6, y: y - 16, width: 288, height: 32, rx: 10, class: 'row a-pop', style: st({ '--i': i }) }); el(g, 'rect', { x: 14, y: y - 10, width: 38, height: 20, rx: 6, class: 'chip a-pop', style: st({ '--i': i }) }); el(g, 'text', { x: 33, y: y + 4, class: 'chipt a-pop', style: st({ '--i': i }) }, n); el(g, 'text', { x: 64, y: y + 4, class: (far ? 'cap' : 'sm') + ' l a-pop', style: st({ '--i': i }) }, w); el(g, 'text', { x: 282, y: y + 5, class: 'num r a-pop' + (far ? '' : ' live'), style: st({ '--i': i }) }, t); });
    },
    'cinna-where'(g) { // ADR 013: places a visitor goes come first in the search, recents kept
      el(g, 'rect', { x: 6, y: 6, width: 288, height: 34, rx: 17, class: 'field' });
      const cp = el(el(g, 'clipPath', { id: 'fxKam' }), 'rect', { x: 24, y: 8, width: 40, height: 30, class: 'a-grow', style: st({ '--i': 0 }) }); el(g, 'text', { x: 26, y: 28, class: 'type l', 'clip-path': 'url(#fxKam)', 'data-w': 1 }, 'Kam');
      el(g, 'rect', { x: 62, y: 14, width: 1.5, height: 18, class: 'caret a-blink' });
      [['Kamares Aqueduct', 'PLACE', 1], ['Kamares', 'BUS STOP', 0]].forEach(([n, k, p], i) => { const y = 66 + i * 38; el(g, 'circle', { cx: 22, cy: y, r: 9, class: (p ? 'dot' : 'dot2') + ' a-pop', style: st({ '--i': 4 + i }) }); el(g, 'text', { x: 40, y: y + 5, class: (p ? 'name' : 'sm') + ' l a-pop', style: st({ '--i': 4 + i }) }, n); el(g, 'text', { x: 290, y: y + 4, class: 'cap r a-pop', style: st({ '--i': 4 + i }) }, k); });
    },
    'cinna-park'(g) { // ADR 020 + 021: car parks on the map; Park & Ride sites and the buses that leave them
      el(g, 'path', { d: 'M0 100 H300', class: 'road' });
      el(g, 'rect', { x: 26, y: 34, width: 44, height: 44, rx: 10, class: 'pk' }); el(g, 'text', { x: 48, y: 66, class: 'pkt' }, 'P');
      for (let i = 0; i < 3; i++) el(g, 'rect', { x: 84 + i * 16, y: 62, width: 12, height: 16, rx: 3, class: 'car' });
      const bus = el(g, 'g', { class: 'a-move', style: st({ '--dx': '120px', '--dy': '0px' }) }); el(bus, 'rect', { x: 150, y: 80, width: 54, height: 18, rx: 6, class: 'bus' }); el(bus, 'circle', { cx: 162, cy: 99, r: 4, class: 'wheel' }); el(bus, 'circle', { cx: 192, cy: 99, r: 4, class: 'wheel' });
      el(g, 'text', { x: 190, y: 70, class: 'cap a-out' }, 'LEAVES IN 6 MIN');
      el(g, 'text', { x: 48, y: 124, class: 'cap' }, 'PARK & RIDE');
    },
    'cinna-fuel'(g) { // ADR 022: the observatory read every three hours, the three car fuels, the whole island
      el(g, 'circle', { cx: 56, cy: 66, r: 40, class: 'dial' });
      el(g, 'circle', { cx: 56, cy: 66, r: 40, class: 'sweep a-drain', pathLength: 1, transform: 'rotate(-90 56 66)' });
      el(g, 'text', { x: 56, y: 64, class: 'big s' }, '3 h'); el(g, 'text', { x: 56, y: 82, class: 'cap' }, 'EVERY');
      ['Unleaded 95', 'Diesel', 'Unleaded 98'].forEach((f, i) => { const y = 34 + i * 32; el(g, 'text', { x: 120, y: y + 4, class: 'sm l a-pop', style: st({ '--i': i }) }, f); el(g, 'rect', { x: 210, y: y - 7, width: 80, height: 12, rx: 6, class: 'bar' }); el(g, 'rect', { x: 210, y: y - 7, width: [60, 52, 72][i], height: 12, rx: 6, class: 'barf a-grow', style: st({ '--i': i }) }); });
      el(g, 'text', { x: 250, y: 132, class: 'cap' }, '317 STATIONS');
    },

    // ── fons (fons docs/decisions) ──
    'fons-band'(g) { // ADR 017: never under the floor, never less than 10% off
      el(g, 'path', { d: 'M20 70 H280', class: 'rail' });
      el(g, 'rect', { x: 20, y: 64, width: 150, height: 12, rx: 6, class: 'band' });
      el(g, 'text', { x: 20, y: 102, class: 'num l' }, '5,50 €'); el(g, 'text', { x: 20, y: 118, class: 'cap l' }, 'THE FLOOR');
      el(g, 'text', { x: 170, y: 102, class: 'num' }, '8,50 €'); el(g, 'text', { x: 170, y: 118, class: 'cap' }, '−11%');
      el(g, 'text', { x: 280, y: 102, class: 'num r mute' }, '9,50 €'); el(g, 'text', { x: 280, y: 118, class: 'cap r' }, 'THE MENU');
      const k = el(g, 'g', { class: 'a-bump' }); el(k, 'circle', { cx: 110, cy: 70, r: 11, class: 'knob' });
      el(g, 'text', { x: 150, y: 40, class: 'cap urgent a-in' }, 'NEVER UNDER 10% OFF');
    },
    'fons-follow'(g) { // ADR 025: follow a kitchen; one push per business per evening, 08:00–22:00
      el(g, 'rect', { x: 4, y: 52, width: 112, height: 36, rx: 18, class: 'btn a-fill' }); el(g, 'text', { x: 60, y: 75, class: 'btnt' }, 'Ακολούθησε');
      const n = el(g, 'g', { class: 'a-drop' }); el(n, 'rect', { x: 126, y: 34, width: 174, height: 72, rx: 14, class: 'note' }); el(n, 'text', { x: 138, y: 56, class: 'name s l' }, 'Ρούμελη: Μουσακάς −30%'); el(n, 'text', { x: 138, y: 76, class: 'xs l' }, '12 μερίδες στα 6,60 €'); el(n, 'text', { x: 138, y: 90, class: 'xs l' }, 'αντί για 9,50 €, ως τις 22:00.');
      el(g, 'text', { x: 216, y: 124, class: 'cap' }, 'ONE A NIGHT, AT MOST');
    },
    'fons-undo'(g) { // ADR 022: a redemption can be undone for two minutes
      el(g, 'rect', { x: 8, y: 34, width: 196, height: 56, rx: 14, class: 'row' });
      el(g, 'text', { x: 24, y: 58, class: 'mono l' }, 'R7K4'); el(g, 'text', { x: 24, y: 78, class: 'sm l' }, 'Ήρθε · 21:04');
      el(g, 'rect', { x: 116, y: 47, width: 78, height: 30, rx: 15, class: 'pill' }); el(g, 'text', { x: 155, y: 66, class: 'pillt' }, 'Αναίρεση');
      el(g, 'circle', { cx: 252, cy: 62, r: 30, class: 'dial' });
      el(g, 'circle', { cx: 252, cy: 62, r: 30, class: 'sweep a-drain', pathLength: 1, transform: 'rotate(-90 252 62)' });
      el(g, 'text', { x: 252, y: 68, class: 'num' }, '2:00');
    },
    'fons-wine'(g) { // ADR 020: wine only ever means time or stock running out
      el(g, 'rect', { x: 30, y: 44, width: 240, height: 50, rx: 25, class: 'wine a-wine' });
      el(g, 'text', { x: 150, y: 75, class: 'pillt b' }, 'Έμειναν 2 μερίδες, ως τις 22:00');
      el(g, 'text', { x: 150, y: 124, class: 'cap' }, 'WINE MEANS TIME');
    },
    'fons-evening'(g) { // ADR 024: the evening settled from what happened; «περίπου» until the owner counts
      for (let i = 0; i < 13; i++) el(g, 'rect', { x: 14 + i * 21, y: 46, width: 17, height: 34, rx: 4, class: (i < 9 ? 'cell red' : 'cell left') + ' a-pop', style: st({ '--i': i * 0.35 }) });
      el(g, 'text', { x: 14, y: 106, class: 'sm l' }, '9 redeemed');
      el(g, 'text', { x: 286, y: 106, class: 'sm r a-out' }, 'περίπου 4 left'); el(g, 'text', { x: 286, y: 106, class: 'sm r b a-in' }, '4 left, counted');
      el(g, 'text', { x: 14, y: 30, class: 'cap l' }, '13 PREPARED');
    },
    'fons-not'(g) { // REQUIREMENTS: what we are not building
      ['Points and levels', 'Delivery', 'Paying in the app', 'Generic deals'].forEach((t, i) => { const y = 24 + i * 30; el(g, 'text', { x: 20, y: y + 5, class: 'name l mute' }, t); el(g, 'path', { d: `M16 ${y} H120`, class: 'strike a-draw', pathLength: 1, style: st({ '--i': i + 1 }), 'data-strike': 1 }); });
    },

    // ── Aristophanes (aristophanes docs/decisions) ──
    'ar-cue'(g) { // ADR 029 + 030: when she stalls, the first words of her line fade in
      el(g, 'text', { x: 12, y: 24, class: 'cap l' }, 'ΛΥΣΙΣΤΡΑΤΗ');
      el(g, 'path', { d: 'M12 60 H110', class: 'flat' });
      el(g, 'text', { x: 122, y: 64, class: 'mono l a-out' }, '… silence');
      el(g, 'text', { x: 12, y: 104, class: 'gr l a-in' }, 'Μα το θεό…');
      el(g, 'text', { x: 12, y: 128, class: 'cap l a-in' }, 'THE CUE, ONLY WHEN SHE STALLS');
    },
    'ar-karaoke'(g) { // ADR 055: her own words light as she says them, on the phone
      const W = ['Μα', 'το', 'θεό,', 'χονδρόν.']; let x = 12;
      W.forEach((w, i) => { el(g, 'text', { x, y: 70, class: 'gr l a-lit', style: st({ '--i': i }), 'data-flow': 1 }, w); x += w.length * 15 + 14; });
      for (let i = 0; i < 26; i++) el(g, 'rect', { x: 12 + i * 11, y: 100 - [6, 10, 16, 8, 20, 14, 6, 18, 22, 12, 8, 16, 10, 20, 14, 8, 12, 18, 6, 10, 16, 8, 12, 6, 4, 6][i] / 2, width: 6, height: [6, 10, 16, 8, 20, 14, 6, 18, 22, 12, 8, 16, 10, 20, 14, 8, 12, 18, 6, 10, 16, 8, 12, 6, 4, 6][i], rx: 3, class: 'wave' });
      el(g, 'text', { x: 12, y: 28, class: 'cap l' }, 'SAID BY HER, HEARD ON THE PHONE');
    },
    'ar-takes'(g) { // ADR 019 + 024: takes kept, the scene played back stitched
      const B = [[0, 60, 'p'], [64, 40, 'h'], [108, 56, 'p'], [168, 34, 'h'], [206, 80, 'p']];
      B.forEach(([x, w, k], i) => { el(g, 'rect', { x: 8 + x, y: 50, width: w, height: 36, rx: 8, class: k === 'p' ? 'tp' : 'th' }); });
      el(g, 'rect', { x: 8, y: 40, width: 2, height: 56, class: 'head a-scan' });
      el(g, 'text', { x: 8, y: 118, class: 'cap l' }, 'KALONIKE, READ ALOUD');
      el(g, 'text', { x: 292, y: 118, class: 'cap r ox' }, 'HER TAKE');
      el(g, 'text', { x: 8, y: 28, class: 'sm l' }, 'Take 3 of the scene');
    },
    'ar-three'(g) { // ADR 042: said · now · coming
      el(g, 'text', { x: 12, y: 30, class: 'said l' }, 'Ά, μεγάλο.');
      el(g, 'text', { x: 12, y: 74, class: 'now l' }, 'Μα το θεό, χονδρόν.');
      el(g, 'text', { x: 12, y: 112, class: 'coming l' }, 'Και τότε πώς δεν ήλθαμε;');
      el(g, 'text', { x: 290, y: 30, class: 'cap r' }, 'SAID'); el(g, 'text', { x: 290, y: 112, class: 'cap r' }, 'COMING');
    },
    'ar-someone'(g) { // ADR 070: who she says it to, and her own «Να…»
      el(g, 'rect', { x: 8, y: 20, width: 284, height: 62, rx: 14, class: 'row' });
      el(g, 'text', { x: 24, y: 58, class: 'gr l' }, 'Μα το θεό, χονδρόν.');
      el(g, 'path', { d: 'M40 86 C40 110 70 116 98 116', class: 'arrow a-draw', pathLength: 1, style: st({ '--i': 2 }) });
      el(g, 'text', { x: 104, y: 121, class: 'sm l a-pop', style: st({ '--i': 3 }) }, 'to Kalonike'); el(g, 'text', { x: 290, y: 121, class: 'gr s r ox a-pop', style: st({ '--i': 5 }) }, '«Να…»'); el(g, 'text', { x: 290, y: 138, class: 'cap r a-pop', style: st({ '--i': 5 }) }, 'HER REASON, IN HER WORDS');
    },
    'ar-tickets'(g) { // ADR 062: an opaque token; the server admits a ticket once
      const q = el(g, 'g', {}); el(q, 'rect', { x: 18, y: 24, width: 84, height: 84, rx: 10, class: 'qrbg' });
      for (let i = 0; i < 49; i++) if ((i * 37 + 11) % 5 < 3 || [0, 6, 42, 48].includes(i)) el(q, 'rect', { x: 26 + (i % 7) * 10, y: 32 + Math.floor(i / 7) * 10, width: 9, height: 9, class: 'qrd' });
      el(g, 'rect', { x: 14, y: 22, width: 92, height: 3, class: 'laser a-laser' });
      el(g, 'text', { x: 210, y: 64, class: 'name a-ok' }, '✓ Admitted');
      el(g, 'text', { x: 210, y: 64, class: 'name ox a-again' }, 'Already in, 20:31');
      el(g, 'text', { x: 210, y: 96, class: 'cap' }, 'ONE TICKET, ONE DOOR');
    },

    // ── Plutarch (plutarch components and lib) ──
    'pl-tenses'(g) { // components/TenseDeck.tsx: one tense per card, the next peeking in
      const C = [['Ενεστώτας', 'γράφω'], ['Αόριστος', 'έγραψα'], ['Μέλλοντας', 'θα γράψω']];
      const deck = el(g, 'g', { class: 'a-deck' });
      C.forEach(([t, f], i) => { const x = 14 + i * 150; el(deck, 'rect', { x, y: 18, width: 136, height: 96, rx: 12, class: 'card' }); el(deck, 'text', { x: x + 14, y: 44, class: 'cap l' }, t.toUpperCase()); el(deck, 'text', { x: x + 14, y: 84, class: 'gr l' }, f); });
    },
    'pl-voice'(g) { // lib/greek-voice.ts: active and passive never share a cell; the endings decide
      [['γράφ', 'ω', 'ενεργητική'], ['γράφ', 'ομαι', 'παθητική']].forEach(([st, en, v], i) => { const y = 46 + i * 52; el(g, 'text', { x: 20, y, class: 'gr l', 'data-flow': 1 }, st); el(g, 'text', { x: 20, y, class: 'gr l ox a-lit', style: `--i:${i * 2}`, 'data-flow': 1 }, en); el(g, 'text', { x: 290, y: y - 4, class: 'cap r' }, v.toUpperCase()); });
      el(g, 'path', { d: 'M20 66 H290', class: 'divide' });
    },
    'pl-day'(g) { // components/WordOfTheDay.tsx: one word for everyone, each day
      el(g, 'text', { x: 150, y: 30, class: 'cap' }, 'ΛΕΞΗ ΤΗΣ ΗΜΕΡΑΣ');
      ['μεράκι', 'φιλοξενία', 'νόστος'].forEach((w, i) => el(g, 'text', { x: 150, y: 86, class: 'big gr a-day', style: `--i:${i}` }, w));
      el(g, 'text', { x: 150, y: 122, class: 'cap' }, 'THE SAME FOR EVERYONE, TODAY');
    },
    'pl-link'(g) { // lib/routes.ts: Greek permalinks
      el(g, 'rect', { x: 8, y: 46, width: 284, height: 40, rx: 20, class: 'field' });
      el(g, 'text', { x: 26, y: 72, class: 'mono l mute' }, '/λέξη/');
      const cp = el(el(g, 'clipPath', { id: 'fxPl' }), 'rect', { x: 84, y: 50, width: 120, height: 32, class: 'a-grow', style: '--i:0' });
      el(g, 'text', { x: 86, y: 72, class: 'mono l', 'clip-path': 'url(#fxPl)' }, 'ισορροπία');
      el(g, 'text', { x: 150, y: 116, class: 'cap' }, 'AN ADDRESS YOU CAN READ');
    },
    'pl-report'(g) { // components/ReportError.tsx: say what is wrong with an entry
      el(g, 'rect', { x: 8, y: 14, width: 284, height: 64, rx: 12, class: 'row' });
      el(g, 'text', { x: 22, y: 42, class: 'gr s l' }, 'Η αρμονική σχέση ανάμεσα σε αντίθετα');
      el(g, 'text', { x: 22, y: 62, class: 'gr s l' }, 'μεγέθη, τάσεις ή απόψεις.');
      el(g, 'rect', { x: 150, y: 92, width: 142, height: 32, rx: 16, class: 'pill a-fill' }); el(g, 'text', { x: 221, y: 113, class: 'btnt' }, 'Report a mistake');
    },
    'pl-export'(g) { // docs/LEXICON_CY.md: lexicon-cy, one open file with a schema
      el(g, 'rect', { x: 20, y: 16, width: 92, height: 112, rx: 10, class: 'doc' });
      ['{', '  "entries": 299,', '  "senses": 386,', '  "rules": 4', '}'].forEach((l, i) => el(g, 'text', { x: 28, y: 38 + i * 18, class: 'code l a-pop', style: `--i:${i}` }, l));
      el(g, 'path', { d: 'M126 72 H176', class: 'ln a-draw', pathLength: 1, style: '--i:5' });
      el(g, 'text', { x: 236, y: 66, class: 'name a-pop', style: '--i:6' }, 'lexicon-cy');
      el(g, 'text', { x: 236, y: 86, class: 'cap a-pop', style: '--i:6' }, 'FOR ANY APP');
    },

    // ── Tiro (bluepine-agent docs/REQUIREMENTS.md, docs/PLAN.md, the engine's own lines) ──
    'ti-ack'(g) { // PLAN run 17: «Μάλιστα.» after every spoken turn; first sound 0.72 s median on test calls
      const wave = (x0, n, cls, i0) => { for (let k = 0; k < n; k++) { const h = 6 + Math.abs(Math.sin(k * 1.7 + x0)) * 26; el(g, 'rect', { x: x0 + k * 6, y: 50 - h / 2, width: 3.5, height: h, rx: 1.7, class: cls + ' a-pop', style: st({ '--i': i0 + k * 0.06 }) }); } };
      el(g, 'text', { x: 14, y: 18, class: 'cap l' }, 'CALLER'); wave(14, 17, 'tp', 0);
      el(g, 'path', { d: 'M120 50 H168', class: 'ln a-draw', pathLength: 1, style: st({ '--i': 2 }) });
      el(g, 'text', { x: 144, y: 40, class: 'num a-pop', style: st({ '--i': 2.4 }) }, '0.72 s');
      el(g, 'text', { x: 286, y: 18, class: 'cap r' }, 'TIRO'); wave(176, 7, 'lamp', 3);
      el(g, 'rect', { x: 140, y: 88, width: 120, height: 34, rx: 17, class: 'bub a-pop', style: st({ '--i': 3.4 }) });
      el(g, 'text', { x: 200, y: 110, class: 'bubt a-pop', style: st({ '--i': 3.4 }) }, 'Μάλιστα.');
    },
    'ti-en'(g) { // REQUIREMENTS: «For English, press 2», then the same call in English
      const K = ['1', '2', '3', '4', '5', '6'];
      K.forEach((k, i) => { const x = 14 + (i % 3) * 40, y = 18 + Math.floor(i / 3) * 40; el(g, 'rect', { x, y, width: 34, height: 34, rx: 9, class: 'key' + (k === '2' ? ' hit a-pop' : ''), style: st({ '--i': 1 }) }); el(g, 'text', { x: x + 17, y: y + 22, class: 'keyt' }, k); });
      el(g, 'text', { x: 14, y: 124, class: 'cap l' }, 'FOR ENGLISH, PRESS 2');
      el(g, 'rect', { x: 140, y: 30, width: 152, height: 76, rx: 14, class: 'bub a-pop', style: st({ '--i': 2.5 }) });
      ['Of course, let’s', 'continue in English.'].forEach((l, i) => el(g, 'text', { x: 152, y: 60 + i * 20, class: 'bubt l a-pop', style: st({ '--i': 2.5 }) }, l));
    },
    'ti-date'(g) { // REQUIREMENTS: «την άλλη Τρίτη» is said back at once as a date
      el(g, 'rect', { x: 100, y: 12, width: 190, height: 36, rx: 16, class: 'bub c' });
      el(g, 'text', { x: 195, y: 36, class: 'bubt c' }, '…την άλλη Τρίτη…');
      el(g, 'rect', { x: 10, y: 60, width: 230, height: 36, rx: 16, class: 'bub a-pop', style: st({ '--i': 2 }) });
      el(g, 'text', { x: 125, y: 84, class: 'bubt a-pop', style: st({ '--i': 2 }) }, 'Για την Τρίτη 22 Δεκεμβρίου.');
      el(g, 'text', { x: 10, y: 124, class: 'cap l a-pop', style: st({ '--i': 3 }) }, '“NEXT TUESDAY” BECOMES A DATE');
    },
    'ti-noted'(g) { // REQUIREMENTS: a question asked with an answer goes to staff with the booking
      el(g, 'rect', { x: 60, y: 10, width: 230, height: 36, rx: 16, class: 'bub c' });
      el(g, 'text', { x: 175, y: 34, class: 'bubt c' }, '…για τέσσερις, έχετε πάρκινγκ;');
      el(g, 'rect', { x: 10, y: 60, width: 200, height: 68, rx: 12, class: 'note a-drop' });
      el(g, 'text', { x: 24, y: 82, class: 'cap l a-drop' }, 'FOR THE STAFF');
      el(g, 'text', { x: 24, y: 106, class: 'sm l a-drop' }, 'Asked: parking?');
      el(g, 'text', { x: 286, y: 100, class: 'cap r a-in' }, 'NOTED,');
      el(g, 'text', { x: 286, y: 114, class: 'cap r a-in' }, 'NOT PROMISED');
    },
    'ti-change'(g) { // REQUIREMENTS: found by name and day, read back before it is touched
      [['Χαραλάμπους', 'Thu 21:00 · 6', 1], ['Χαραλαμπίδης', 'Thu 20:30 · 2', 0]].forEach(([n, d, hit], i) => {
        const y = 20 + i * 44; el(g, 'rect', { x: 8, y, width: 284, height: 36, rx: 10, class: 'row' }); if (hit) el(g, 'rect', { x: 8, y, width: 284, height: 36, rx: 10, class: 'sel a-pop', style: st({ '--i': 2 }) });
        el(g, 'text', { x: 22, y: y + 23, class: 'gr s l' + (hit ? '' : ' mute') }, n); el(g, 'text', { x: 280, y: y + 22, class: 'sm r' }, d);
      });
      el(g, 'text', { x: 150, y: 128, class: 'cap a-in' }, 'READ BACK BEFORE IT IS CHANGED');
    },
    'ti-ten'(g) { // REQUIREMENTS: the tenth reply in a row that gives nothing ends the call, with an outcome
      for (let i = 0; i < 10; i++) el(g, 'rect', { x: 16 + i * 27, y: 34, width: 20, height: 34, rx: 6, class: 'tick a-lit', style: st({ '--i': i }) });
      el(g, 'text', { x: 16, y: 24, class: 'cap l' }, 'REPLIES THAT GIVE NOTHING');
      el(g, 'text', { x: 150, y: 108, class: 'name a-pop', style: st({ '--i': 11 }) }, 'The call ends, with a note for staff');
      el(g, 'text', { x: 150, y: 128, class: 'cap a-pop', style: st({ '--i': 11 }) }, 'NOTHING BOOKED ON THEM');
    },
    // ── VANA (vana src/lib/rhythm.ts, ADR-019, src/lib/drone.ts, ADR-015, Phase 10, ADR-021 + src/lib/kalesma.ts) ──
    'va-count'(g) { // rhythm.ts leadInMs: bars of the song's own rhythm; nine eighths at 90 BPM is six seconds
      const G = [2, 2, 2, 3]; let i = 0;
      el(g, 'text', { x: 14, y: 20, class: 'cap l' }, 'COUNT-IN · ZEIBEKIKO 9/8');
      G.forEach((n) => { for (let j = 0; j < n; j++, i++) el(g, 'circle', { cx: 26 + i * 31, cy: 60, r: j ? 6 : 10, class: 'vp a-lit' + (j ? '' : ' h'), style: st({ '--i': i * 0.5 }) }); });
      el(g, 'path', { d: 'M14 96 H286', class: 'route' });
      el(g, 'text', { x: 14, y: 124, class: 'num l a-pop', style: st({ '--i': 6 }) }, '6 s');
      el(g, 'text', { x: 286, y: 124, class: 'cap r a-pop', style: st({ '--i': 7 }) }, 'THEN THE MUSIC');
    },
    'va-felt'(g) { // ADR-019: an impact on every click, heavier on the accent (doum heavy, tek light), opt-in
      el(g, 'rect', { x: 110, y: 10, width: 80, height: 120, rx: 16, class: 'row' });
      el(g, 'rect', { x: 120, y: 22, width: 60, height: 84, rx: 6, class: 'field' });
      [0, 1, 2].forEach((k) => { el(g, 'path', { d: `M${96 - k * 14} ${44 + k * 0} q-10 26 0 52`, class: 'ln a-lit2', style: st({ '--i': k }) }); el(g, 'path', { d: `M${204 + k * 14} 44 q10 26 0 52`, class: 'ln a-lit2', style: st({ '--i': k }) }); });
      el(g, 'text', { x: 150, y: 70, class: 'big s ox' }, 'Ντουμ');
      el(g, 'text', { x: 150, y: 92, class: 'cap' }, 'HEAVY · ON THE CLICK');
    },
    'va-drone'(g) { // drone.ts: one recorded tone at 2^(n/12) hums any of the twelve keys
      const T = ['Ντο', 'Ρε', 'Μι', 'Φα', 'Σολ', 'Λα', 'Σι'];
      T.forEach((t, i) => { const x = 22 + i * 42; el(g, 'rect', { x: x - 17, y: 12, width: 34, height: 26, rx: 13, class: 'key' + (t === 'Ρε' ? ' hit' : '') }); el(g, 'text', { x, y: 30, class: 'keyt' + (t === 'Ρε' ? ' w' : '') }, t); });
      for (let k = 0; k < 4; k++) el(g, 'path', { d: `M14 ${80 + k * 0} ` + Array.from({ length: 12 }, (_, j) => `q11 ${j % 2 ? 9 - k * 2 : -9 + k * 2} 23 0`).join(' '), class: 'hum a-drain', pathLength: 1, style: st({ '--i': k, opacity: 0.85 - k * 0.2 }) });
      el(g, 'text', { x: 286, y: 124, class: 'cap r' }, 'THE HOME NOTE, HELD');
      el(g, 'text', { x: 14, y: 124, class: 'mono l ox' }, '× 2^(n/12)');
    },
    'va-video'(g) { // ADR-015: the official player, the selected part looped, at 1, 0.75 or 0.5
      el(g, 'rect', { x: 14, y: 8, width: 272, height: 82, rx: 10, class: 'field' });
      el(g, 'path', { d: 'M140 36 L140 62 L162 49 Z', class: 'dot' });
      el(g, 'rect', { x: 14, y: 100, width: 272, height: 6, rx: 3, class: 'row' });
      el(g, 'rect', { x: 96, y: 99, width: 80, height: 8, rx: 4, class: 'dot' });
      el(g, 'circle', { cx: 96, cy: 103, r: 6, class: 'vp h' }); el(g, 'circle', { cx: 176, cy: 103, r: 6, class: 'vp h' });
      el(g, 'circle', { cx: 0, cy: 103, r: 5, class: 'stop a-loop', style: st({ '--x0': '96px', '--x1': '176px' }) });
      [['×1', 0], ['×0,75', 1], ['×0,5', 0]].forEach(([t, on], i) => { el(g, 'text', { x: 26 + i * 56, y: 130, class: 'sm l' + (on ? ' ox b' : '') }, t); });
    },
    'va-stage'(g) { // Phase 10: one continuous recording, a marker on each advance; the chatter before the first is dropped
      const S = ['Φραγκοσυριανή', 'Γερακίνα', 'Μισιρλού'];
      el(g, 'text', { x: 14, y: 20, class: 'cap l' }, 'TONIGHT · 3 SONGS');
      el(g, 'rect', { x: 14, y: 72, width: 272, height: 6, rx: 3, class: 'row' });
      el(g, 'rect', { x: 14, y: 72, width: 272, height: 6, rx: 3, class: 'livebar a-grow' });
      [40, 130, 216].forEach((x, i) => { el(g, 'circle', { cx: x, cy: 75, r: 7, class: 'vp h a-pop', style: st({ '--i': i * 1.4 + 0.5 }) }); el(g, 'text', { x, y: 56, class: 'gr s a-pop', lang: 'el', style: st({ '--i': i * 1.4 + 0.5 }) }, S[i]); });
      el(g, 'circle', { cx: 22, cy: 112, r: 5, class: 'urgent a-blink' }); el(g, 'text', { x: 34, y: 116, class: 'cap l' }, 'ONE RECORDING, MARKED AT EVERY SONG');
    },
    'va-call'(g) { // ADR-021, kalesma.ts: the song's title bare as the title; the body never names it
      el(g, 'rect', { x: 14, y: 18, width: 272, height: 82, rx: 18, class: 'field a-drop' });
      el(g, 'rect', { x: 28, y: 32, width: 22, height: 22, rx: 6, class: 'dot a-drop' });
      el(g, 'text', { x: 60, y: 48, class: 'name l a-drop', lang: 'el' }, 'Φραγκοσυριανή');
      el(g, 'text', { x: 28, y: 72, class: 'xs l a-drop', lang: 'el' }, 'Τρεις βδομάδες από την τελευταία φορά.');
      el(g, 'text', { x: 28, y: 88, class: 'xs l a-drop', lang: 'el' }, 'Ο βρόχος είναι εκεί που τον άφησες.');
      el(g, 'text', { x: 150, y: 128, class: 'cap' }, 'OFF UNTIL HE TURNS IT ON');
    },
    'go-place'(g) { // ADR-0008 (v0.3): his place is (slot, paragraph), found again at whatever size the screen has
      el(g, 'text', { x: 14, y: 18, class: 'cap l' }, 'HIS PLACE');
      el(g, 'rect', { x: 14, y: 30, width: 150, height: 52, rx: 12, class: 'row' });
      el(g, 'text', { x: 24, y: 52, class: 'el s l' }, 'Σύμβολον τῆς Πίστεως');
      el(g, 'text', { x: 24, y: 72, class: 'xs l' }, 'slot 27 · paragraph 2');
      el(g, 'path', { d: 'M168 56 H182', class: 'ln a-draw', pathLength: 1, style: st({ '--i': 1 }) });
      [[190, 14, 96, 'A'], [206, 70, 80, 'B']].forEach(([x, y, w, t], j) => {
        el(g, 'rect', { x, y, width: w, height: w * 0.52, rx: 10, class: 'row a-pop', style: st({ '--i': 1.6 + j }) });
        el(g, 'rect', { x: x + 10, y: y + 10 + j * 4, width: 10, height: 10, class: 'door a-pop', style: st({ '--i': 1.6 + j }) });
        el(g, 'text', { x: x + w - 8, y: y + w * 0.52 - 9, class: 'xs r a-pop', style: st({ '--i': 1.6 + j }) }, j ? 'larger type' : 'any size');
      });
      el(g, 'text', { x: 14, y: 124, class: 'cap l a-pop', style: st({ '--i': 3.4 }) }, 'THE SAME PARAGRAPH, EITHER WAY');
    },
    'go-gap'(g) { // FEATURES F4: named, even when not populated
      el(g, 'text', { x: 14, y: 30, class: 'el l' }, 'Ἀπολυτίκιον τοῦ Ἀπ. Βαρνάβα');
      el(g, 'text', { x: 14, y: 52, class: 'xs l ox a-pop', style: st({ '--i': 1 }) }, 'CHANTED NOW · THE TEXT ISN’T IN THE APP YET');
      [70, 88].forEach((y, j) => el(g, 'path', { d: `M14 ${y} H${j ? 180 : 286}`, class: 'ln', style: 'stroke:var(--fx-soft2);stroke-dasharray:4 5' }));
      el(g, 'rect', { x: 196, y: 104, width: 90, height: 28, rx: 14, class: 'row hit a-pop', style: st({ '--i': 2.2 }) });
      el(g, 'text', { x: 241, y: 123, class: 'name s a-pop', style: st({ '--i': 2.2 + '; fill:#0E1420' }) }, 'tap · next');
    },
    'go-prov'(g) { // README: three sources, three licences; the provenance invariant
      el(g, 'text', { x: 14, y: 26, class: 'el l' }, 'Τοῦ λίθου σφραγισθέντος…');
      el(g, 'text', { x: 14, y: 46, class: 'xs l mute' }, 'ages:gr_GR_cog · Octoechos, tone 1');
      el(g, 'text', { x: 14, y: 76, class: 'el l' }, 'Κυριακὴ Ϛʹ Λουκᾶ');
      el(g, 'text', { x: 14, y: 96, class: 'xs l mute' }, 'Τυπικὴ Διάταξις Ὀκτ. 2026, σ. 379');
      [[30, 0], [80, 1]].forEach(([y, j]) => el(g, 'rect', { x: 226, y: y - 16, width: 60, height: 22, rx: 11, class: 'row hit a-pop', style: st({ '--i': 1 + j }) }));
      [[30, 'AGES', 0], [80, 'Τυπικόν', 1]].forEach(([y, t, j]) => el(g, 'text', { x: 256, y: y - 1, class: 'xs a-pop', style: st({ '--i': 1 + j }) + ';fill:#0E1420' }, t));
      el(g, 'text', { x: 14, y: 128, class: 'cap l a-pop', style: st({ '--i': 2.6 }) }, 'EVERY LINE SAYS WHERE IT CAME FROM');
    },
    'go-light'(g) { // design/light.dart: brightness ≥ 0.65 → parchment; < 0.45 → lapis; read only between slots
      el(g, 'rect', { x: 14, y: 20, width: 128, height: 76, rx: 12, style: 'fill:#0E1420;stroke:#2F477C' });
      el(g, 'text', { x: 78, y: 64, class: 'el', style: 'fill:#EFE4C6' }, 'Κύριε, ἐλέησον.');
      el(g, 'rect', { x: 158, y: 20, width: 128, height: 76, rx: 12, class: 'a-in', style: 'fill:#F7F3EA' });
      el(g, 'text', { x: 222, y: 64, class: 'el a-in', style: 'fill:#0E1420' }, 'Κύριε, ἐλέησον.');
      el(g, 'text', { x: 78, y: 118, class: 'xs' }, 'below 0.45');
      el(g, 'text', { x: 222, y: 118, class: 'xs' }, '0.65 and above');
      el(g, 'text', { x: 150, y: 136, class: 'cap' }, 'SCREEN BRIGHTNESS');
    },
    'go-golden'(g) { // ADRs: golden diffs, the engine's output checked against the published Τυπικόν
      const rows = [['Κυριακὴ Ϛʹ Λουκᾶ', 'title'], ['Ἦχος δʹ', 'tone'], ['Γαλ. βʹ 16–20', 'apostle'], ['Λκ. ηʹ 26–39', 'gospel']];
      el(g, 'text', { x: 14, y: 16, class: 'cap l' }, 'ENGINE'); el(g, 'text', { x: 286, y: 16, class: 'cap r' }, 'ΤΥΠΙΚΟΝ');
      rows.forEach(([t], i) => {
        const y = 38 + i * 26;
        el(g, 'text', { x: 14, y, class: 'el s l' }, t); el(g, 'text', { x: 286, y, class: 'el s r' }, t);
        el(g, 'circle', { cx: 150, cy: y - 5, r: 9, class: 'row hit a-pop', style: st({ '--i': 1 + i * 0.6 }) });
        el(g, 'path', { d: `M145 ${y - 5} l3.5 3.5 l6 -7`, class: 'ln a-draw', pathLength: 1, style: st({ '--i': 1.2 + i * 0.6 }) + ';stroke:#0E1420' });
      });
    },
    'go-free'(g) { // spike §R.2a: AGES text, worship use granted, sale restricted
      el(g, 'text', { x: 150, y: 52, class: 'big' }, '€0');
      el(g, 'text', { x: 150, y: 80, class: 'sm' }, 'worship use granted · sale restricted');
      el(g, 'path', { d: 'M96 106 H204', class: 'ln a-draw', pathLength: 1, style: st({ '--i': 1 }) });
      el(g, 'text', { x: 150, y: 128, class: 'cap a-pop', style: st({ '--i': 1.6 }) }, 'GIVEN THE WAY THE TEXT IS');
    },
    // ── Apelles (the apelles repo: CLAUDE.md, tools/ocr.mjs, colour.mjs, mark.mjs, look.mjs) ──
    'ap-bill'(g) { // CLAUDE.md: balance, the bill line, an explicit yes before any job; get_cost is free
      el(g, 'text', { x: 14, y: 26, class: 'cap l' }, 'BALANCE');
      el(g, 'text', { x: 286, y: 26, class: 'mono r' }, '2528.17');
      el(g, 'text', { x: 14, y: 56, class: 'sm l a-pop', style: st({ '--i': 1 }) }, '2 × gpt_image_2_6 at 0.25');
      el(g, 'text', { x: 286, y: 56, class: 'mono r a-pop', style: st({ '--i': 1 }) }, '−0.50');
      el(g, 'path', { d: 'M14 70 H286', class: 'ln a-draw', pathLength: 1, style: st({ '--i': 2 }) + ';stroke:var(--fx-soft2)' });
      el(g, 'rect', { x: 14, y: 90, width: 120, height: 34, rx: 17, class: 'btn a-fill' }); el(g, 'text', { x: 74, y: 112, class: 'btnt' }, 'Yes, go');
      el(g, 'text', { x: 286, y: 112, class: 'cap r a-in' }, 'NOTHING RUNS BEFORE');
    },
    'ap-ocr'(g) { // tools/ocr.mjs: every draft read for stray letters
      el(g, 'rect', { x: 14, y: 14, width: 120, height: 112, rx: 10, class: 'row' });
      el(g, 'path', { d: 'M14 96 Q50 70 80 84 T134 76 V126 H14 Z', class: 'dot2' });
      el(g, 'text', { x: 52, y: 52, class: 'gr s ox a-out' }, 'ΚΑΦE');
      el(g, 'rect', { x: 14, y: 14, width: 4, height: 112, class: 'laser a-scan', style: 'transform-box:fill-box' });
      el(g, 'text', { x: 216, y: 56, class: 'name a-out' }, '4 letters found');
      el(g, 'text', { x: 216, y: 76, class: 'cap a-out' }, 'RETOUCHED');
      el(g, 'text', { x: 216, y: 66, class: 'name a-in' }, 'Clean');
    },
    'ap-de'(g) { // tools/colour.mjs --against: ΔE00 ≤ 5 held, ≤ 10 near, else missed
      const C = [['#9E4A2F', '#A34E31', '1.9', 'held'], ['#C79A3B', '#C49440', '3.2', 'held'], ['#1C1B1A', '#2A2622', '6.8', 'near'], ['#E9E2D0', '#D7CDB4', '11.4', 'missed']];
      C.forEach(([a, b, d, w], i) => { const y = 14 + i * 30;
        el(g, 'rect', { x: 14, y, width: 34, height: 22, rx: 5, style: `fill:${a}` }); el(g, 'rect', { x: 52, y, width: 34, height: 22, rx: 5, class: 'a-pop', style: `fill:${b};--i:${i}` });
        el(g, 'text', { x: 104, y: y + 16, class: 'sm l a-pop', style: st({ '--i': i + .3 }) }, 'ΔE ' + d);
        el(g, 'text', { x: 286, y: y + 15, class: 'cap r a-pop' + (w === 'missed' ? ' ox' : ''), style: st({ '--i': i + .3 }) }, w.toUpperCase()); });
    },
    'ap-mark'(g) { // tools/mark.mjs: a draft whose mark is stretched or whose inner arch is broken isn't shown
      const arch = (cx, sx, o) => { [40, 30, 20].forEach((r, i) => el(g, 'path', { d: `M${cx - r * sx} 124 V${84 - r * 0.2} A${r * sx} ${r} 0 0 1 ${cx + r * sx} ${84 - r * 0.2} V124 Z`, class: o, style: `fill:${['#4A443D', '#8C7A5A', '#C79A3B'][i]}` })); el(g, 'path', { d: `M${cx - 9 * sx} 124 V94 A${9 * sx} 9 0 0 1 ${cx + 9 * sx} 94 V124 Z`, style: 'fill:#1C1B1A', class: o }); };
      arch(80, 1.5, 'a-out'); arch(80, 1, 'a-in');
      el(g, 'text', { x: 218, y: 64, class: 'name a-out' }, 'Stretched 1.5×'); el(g, 'text', { x: 218, y: 84, class: 'cap ox a-out' }, 'NOT SHOWN');
      el(g, 'text', { x: 218, y: 64, class: 'name a-in' }, 'True to the icon'); el(g, 'text', { x: 218, y: 84, class: 'cap a-in' }, 'INNER ARCH COMPLETE');
    },
    'ap-box'(g) { // tools/look.mjs: grid to place, overlay to check, diff to prove
      el(g, 'rect', { x: 14, y: 14, width: 150, height: 112, rx: 8, class: 'row' });
      for (let i = 1; i < 5; i++) { el(g, 'path', { d: `M${14 + i * 30} 14 V126`, class: 'divide' }); if (i < 4) el(g, 'path', { d: `M14 ${14 + i * 28} H164`, class: 'divide' }); }
      el(g, 'rect', { x: 74, y: 42, width: 60, height: 56, rx: 3, class: 'ln a-draw', pathLength: 1, style: st({ '--i': 1 }) });
      el(g, 'text', { x: 104, y: 112, class: 'xs a-pop', style: st({ '--i': 1.6 }) }, '120, 60, 200, 186');
      el(g, 'text', { x: 182, y: 40, class: 'sm l a-pop', style: st({ '--i': 2 }) }, 'grid · place');
      el(g, 'text', { x: 182, y: 70, class: 'sm l a-pop', style: st({ '--i': 2.4 }) }, 'overlay · check');
      el(g, 'text', { x: 182, y: 100, class: 'sm l a-pop', style: st({ '--i': 2.8 }) }, 'diff · prove');
    },
    // ── Aiantas (aiantas-squad-sheet docs/adr 0017, 0032, 0038, 0036, 0034, 0035) ──
    'ai-plan'(g) { // ADR 0017: a block stores a length, never a clock time; the times are worked out from the session's start
      const B = [['Warm-up', 15], ['Rondos', 20], ['Finishing', 25], ['Game', 30]]; let t = 19 * 60 + 30, x = 14;
      el(g, 'text', { x: 14, y: 20, class: 'cap l' }, 'TRAINING · MONDAY 19:30');
      B.forEach(([n, m], i) => { const w = m * 2.9;
        el(g, 'rect', { x, y: 40, width: w - 4, height: 30, rx: 8, class: 'barf a-grow' + (i === 3 ? ' hi' : ''), style: st({ '--i': i }) });
        el(g, 'text', { x: x + 8, y: 60, class: 'xs l w a-pop', style: st({ '--i': i + 0.6 }) }, `${m}′`);
        el(g, 'text', { x: x + 2, y: 90, class: 'xs l a-pop', style: st({ '--i': i + 0.6 }) }, n);
        el(g, 'text', { x: x + 2, y: 106, class: 'cap l a-pop', style: st({ '--i': i + 0.9 }) }, `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`);
        t += m; x += w; });
      el(g, 'text', { x: 286, y: 132, class: 'cap r a-pop', style: st({ '--i': 5 }) }, 'ENDS 21:00 · WORKED OUT');
    },
    'ai-sets'(g) { // ADR 0032: a job names a player, then a position; the first pick on the pitch takes it
      el(g, 'text', { x: 14, y: 20, class: 'cap l' }, 'CORNER, LEFT · TAKER');
      [['#19', 'NOT ON THE PITCH', 0], ['any ST', '#9 TAKES IT', 1], ['any WG', '', 0]].forEach(([p, w, hit], i) => { const y = 48 + i * 32;
        el(g, 'rect', { x: 14, y: y - 14, width: 92, height: 26, rx: 13, class: 'row' + (hit ? ' hit a-hit' : '') });
        el(g, 'text', { x: 60, y: y + 4, class: 'name s' + (hit ? ' w' : '') }, p);
        el(g, 'text', { x: 120, y: y + 4, class: 'cap l a-pop' + (hit ? ' live' : ''), style: st({ '--i': i * 1.2 + 0.5 }) }, w);
        if (i === 0) el(g, 'path', { d: `M24 ${y} H96`, class: 'strike a-draw', pathLength: 1, style: st({ '--i': 0.8 }) }); });
    },
    'ai-ban'(g) { // ADR 0038: who is suspended is worked out from the cards on record; it warns, it never refuses
      el(g, 'text', { x: 14, y: 20, class: 'cap l' }, 'FOUR YELLOWS · ONE MATCH');
      for (let i = 0; i < 4; i++) el(g, 'rect', { x: 18 + i * 30, y: 36, width: 20, height: 28, rx: 3, class: 'yc a-pop', style: st({ '--i': i * 0.7 }) });
      el(g, 'path', { d: 'M140 50 H170', class: 'ln a-draw', pathLength: 1, style: st({ '--i': 3.2 }) });
      el(g, 'rect', { x: 178, y: 34, width: 108, height: 32, rx: 16, class: 'row hit a-pop', style: st({ '--i': 3.6 }) });
      el(g, 'text', { x: 232, y: 55, class: 'name s w a-pop', style: st({ '--i': 3.6 }) }, 'Suspended');
      el(g, 'text', { x: 14, y: 100, class: 'sm l a-pop', style: st({ '--i': 4.2 }) }, 'Misses the next league match.');
      el(g, 'text', { x: 14, y: 124, class: 'cap l a-pop', style: st({ '--i': 4.6 }) }, 'A WARNING ON THE LINEUP, NEVER A LOCK');
    },
    'ai-push'(g) { // ADR 0036: one notification per new moment, sent when a count rises; a correction sends nothing
      el(g, 'rect', { x: 14, y: 14, width: 272, height: 64, rx: 16, class: 'field a-drop' });
      el(g, 'rect', { x: 26, y: 26, width: 22, height: 22, rx: 6, class: 'dot a-drop' });
      el(g, 'text', { x: 58, y: 42, class: 'name l a-drop', lang: 'el' }, 'Γκολ! Αίαντας 1–0');
      el(g, 'text', { x: 58, y: 62, class: 'xs l a-drop', lang: 'el' }, 'Σκόρερ ο #9 · 24΄');
      el(g, 'text', { x: 14, y: 106, class: 'sm l' }, 'Goals, cards, half and full time.');
      el(g, 'text', { x: 14, y: 128, class: 'cap l' }, 'A CORRECTION NEVER BUZZES');
    },
    'ai-share'(g) { // ADR 0033 + 0034: the build makes the result card; the coach shares it through his phone's share sheet
      el(g, 'rect', { x: 18, y: 8, width: 92, height: 115, rx: 8, class: 'card' });
      el(g, 'circle', { cx: 64, cy: 56, r: 30, class: 'ring' }); el(g, 'circle', { cx: 64, cy: 56, r: 22, class: 'ring2' });
      el(g, 'text', { x: 64, y: 63, class: 'big s cw' }, '4–0');
      el(g, 'text', { x: 64, y: 108, class: 'cap cw' }, 'ΤΕΛΙΚΟ');
      [['Instagram', 0], ['Facebook', 1], ['WhatsApp', 2]].forEach(([n, i]) => { const y = 34 + i * 34;
        el(g, 'rect', { x: 140, y: y - 15, width: 146, height: 26, rx: 13, class: 'row a-pop' + (i === 0 ? ' hit' : ''), style: st({ '--i': i + 1 }) });
        el(g, 'text', { x: 213, y: y + 3, class: 'sm a-pop' + (i === 0 ? ' w' : ''), style: st({ '--i': i + 1 }) }, n); });
      el(g, 'text', { x: 213, y: 132, class: 'cap a-pop', style: st({ '--i': 4 }) }, 'HIS OWN SHARE SHEET');
    },
    'ai-live'(g) { // ADR 0035 + 0013: the site reads the clock from the periods, so the minute ticks with no writes
      el(g, 'rect', { x: 14, y: 22, width: 272, height: 56, rx: 28, class: 'band' });
      el(g, 'circle', { cx: 42, cy: 50, r: 6, class: 'urgent a-blink' });
      el(g, 'text', { x: 58, y: 55, class: 'cap l', lang: 'el', style: 'fill:#fae7a6' }, 'ΖΩΝΤΑΝΑ');
      el(g, 'text', { x: 196, y: 58, class: 'num', style: 'fill:#fae7a6' }, '0–3');
      el(g, 'text', { x: 262, y: 56, class: 'sm a-out', style: 'fill:#bc9b4a' }, '67′'); el(g, 'text', { x: 262, y: 56, class: 'sm a-in', style: 'fill:#bc9b4a' }, '68′');
      el(g, 'text', { x: 14, y: 110, class: 'sm l' }, 'The score from his phone, every 20 s.');
      el(g, 'text', { x: 14, y: 130, class: 'cap l' }, 'THE MINUTE IS WORKED OUT, NEVER SENT');
    },
    'ap-free'(g) { // CLAUDE.md: only free (public domain, CC0) references go to a model; credit and look are described
      [['free', 'public domain', 'TO THE MODEL', 0], ['credit', 'CC BY-SA', 'DESCRIBED', 1], ['look', 'in copyright', 'STUDIED', 1]].forEach(([k, l, w, d], i) => { const y = 26 + i * 40;
        el(g, 'rect', { x: 14, y: y - 16, width: 62, height: 24, rx: 12, class: d ? 'row' : 'row hit' }); el(g, 'text', { x: 45, y: y + 1, class: 'xs', style: d ? '' : 'fill:#1C1B1A' }, k);
        el(g, 'text', { x: 88, y: y + 1, class: 'sm l' }, l);
        el(g, 'text', { x: 286, y: y + 1, class: 'cap r a-pop' + (d ? '' : ' live'), style: st({ '--i': i }) }, w); });
    },
  };

  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.layout?.(); e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: 0.3 });
  document.querySelectorAll('.fx .t[data-fx]').forEach((t) => {
    const svg = t.querySelector('svg'), draw = FX[t.dataset.fx];
    if (svg && draw) draw(svg);
    t.layout = () => { // lay out what depends on the real width of the words
      const xs = {}; svg.querySelectorAll('[data-flow]').forEach((t) => { const y = t.getAttribute('y'), gap = t.classList.contains('ox') || t.nextElementSibling?.classList.contains('ox') ? 0 : 9; if (xs[y] == null) xs[y] = +t.getAttribute('x'); t.setAttribute('x', xs[y]); xs[y] += t.getComputedTextLength() + gap; });
      svg.querySelectorAll('[data-strike]').forEach((p) => { const t = p.previousElementSibling; p.setAttribute('d', `M16 ${p.getAttribute('d').split(' ')[1]} H${(+t.getAttribute('x') + t.getComputedTextLength() + 4).toFixed(1)}`); });
    };
    io.observe(t);
  });
})();
