/* The character field, taken from Varro's Stoa background (varro/assets/ascii-bg.js): a faint field of maths
   characters. Near the pointer (or a finger) the characters thicken and turn blue, like ink gathering; with no
   pointer a slow wave drifts across. Static under prefers-reduced-motion. One canvas, fixed behind the page.
   Here it also paints the dark and paper bands of the page itself, so the field runs on through every section:
   ink on cream, cream on night. Each work brings its own characters (SETS). */
(() => {
  const cv = document.createElement('canvas');
  cv.setAttribute('aria-hidden', 'true');
  cv.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none';
  document.body.prepend(cv);
  document.documentElement.classList.add('ascii');
  const ctx = cv.getContext('2d');
  const me = document.currentScript;
  // each work has its own characters, thin to dense; a section asks for them with data-glyphs="<work>"
  const SETS = {
    none: ' ',                                  // a section that draws its own core (cores.js)
    varro: ' ··:÷+×∘∩∪∈⊆∧∨¬⇒∀∃∑∫',          // Varro's own: the maths
    cinna: ' ··∙•─│┼○◦●→⇢⇄',                // a route map: stops, lines, the way to go
    ludi: ' ··+○◯⊕◎⬡⬢●',                     // the pitch: the ball, the net, the spot
    aristophanes: ' ··˘⌒◡◠∪∩ΘΩ',              // the masks: a smile, a frown, the stage
    wiseprint: ' ··∙•▪●■¶§†‡',              // the print shop: halftone dots and proof marks
    plutarch: ' ··ιτνυοαεβδθφψξω',          // the Greek words themselves
    augur: ' ··−~∿≈⌇⊥⊣ΦΩ',                   // the line: waves, earth, ohms
    gorgias: ' ··†‡✢✣✝☩✠',                  // the Liturgy: its crosses
  };
  const ramp = (name) => [...(SETS[name] || SETS.varro)];
  const RAMP0 = me && me.dataset.ramp ? [...me.dataset.ramp] : ramp(document.body.dataset.glyphs);
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const BANDS = { dark: '#0d1117', paper: '#FBF9F4' };
  let W, H, cols, rows, cell, dpr, px = -1e4, py = -1e4, pAmp = 0, t0 = performance.now();
  const size = () => {
    dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = innerHeight;
    cell = W < 600 ? 16 : 18; cols = Math.ceil(W / cell) + 1; rows = Math.ceil(H / cell) + 1;
    cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.font = `500 ${cell * 0.72}px Commissioner,system-ui,sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  };
  const move = (x, y) => { px = x; py = y; pAmp = 1; };
  addEventListener('pointermove', (e) => move(e.clientX, e.clientY), { passive: true });
  addEventListener('pointerdown', (e) => move(e.clientX, e.clientY), { passive: true });
  addEventListener('touchmove', (e) => { const t = e.touches[0]; if (t) move(t.clientX, t.clientY); }, { passive: true });
  addEventListener('resize', () => { size(); if (still) requestAnimationFrame(draw); });
  if (still) addEventListener('scroll', () => requestAnimationFrame(draw), { passive: true });
  size();
  const bandEls = [...document.querySelectorAll('[data-band]')];
  const glyphEls = [...document.querySelectorAll('section[data-glyphs]')].map((el) => [el, ramp(el.dataset.glyphs)]);
  const EDGE = 72; // px over which one work's characters give way to the next, cell by cell
  const hash = (i, j) => { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return h - Math.floor(h); };
  const R = 150;
  const draw = (now) => {
    const t = (now - t0) / 1000;
    ctx.clearRect(0, 0, W, H);
    // the page's own bands, where they cross the screen
    const bands = [];
    for (const el of bandEls) {
      const b = el.getBoundingClientRect(); if (b.bottom < 0 || b.top > H) continue;
      ctx.fillStyle = BANDS[el.dataset.band]; ctx.fillRect(0, b.top, W, b.height);
      bands.push([b.top, b.bottom, el.dataset.band === 'dark']);
    }
    // whose characters each row takes: the section it sits in, mixed at the seams
    const spans = [];
    for (const [el, r] of glyphEls) {
      const b = el.getBoundingClientRect(); if (b.bottom < -EDGE || b.top > H + EDGE) continue;
      spans.push([b.top, b.bottom, r]);
    }
    pAmp *= 0.985;
    for (let j = 0; j < rows; j++) {
      const y = j * cell; let dark = false;
      for (const [a, z, d] of bands) if (y >= a && y < z) { dark = d; break; }
      let rowRamp = RAMP0, mix = null, f = 0;
      for (const [a, z, r] of spans) if (y >= a - EDGE / 2 && y < z + EDGE / 2) {
        // inside, or within half a seam of it: blend with what lies beyond
        const fin = Math.min(1, Math.min(y - (a - EDGE / 2), z + EDGE / 2 - y) / EDGE);
        if (fin >= 1) { rowRamp = r; mix = null; break; }
        if (fin > f) { mix = r; f = fin; }
      }
      for (let i = 0; i < cols; i++) {
        const x = i * cell;
        // drifting base field
        let v = 0.18 + 0.16 * Math.sin(i * 0.23 + t * 0.6) * Math.cos(j * 0.19 - t * 0.45) + 0.08 * Math.sin((i + j) * 0.11 + t * 0.3);
        // pointer bloom
        const d = Math.hypot(x - px, y - py), near = d < R ? (1 - d / R) ** 2 * pAmp : 0;
        v = Math.min(1, v + near * 0.95);
        const RAMP = mix && hash(i, j) < f ? mix : rowRamp;
        const k = Math.max(0, Math.min(RAMP.length - 1, Math.floor(v * RAMP.length)));
        const ch = RAMP[k]; if (ch === ' ') continue;
        ctx.fillStyle = near > 0.08
          ? (dark ? `rgba(143,193,255,${0.18 + near * 0.5})` : `rgba(13,94,175,${0.15 + near * 0.45})`)
          : (dark ? `rgba(247,243,234,${0.05 + v * 0.07})` : `rgba(22,24,29,${0.05 + v * 0.07})`);
        ctx.fillText(ch, x, y);
      }
    }
    if (!still) requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
})();
