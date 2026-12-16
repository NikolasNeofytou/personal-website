// Liquid glass on a live web page (window.WebGlass in the page, module.exports in Node for its math).
//
// The same physics as tools/lib/glass.js draws into pictures, made for a page: a pane is a slab of
// glass of `thickness` px whose top edge is a convex bevel (a quarter circle of radius `bevel` px) and
// whose middle is flat. A ray from the eye refracts at the top surface by Snell's law (Optics.refract)
// with the material's index at red, green and blue's own wavelengths (Optics.ior, Sellmeier: one source
// of truth, tools/lib/optics.js, which must be loaded first), crosses the glass and lands on what lies
// under it. So the flat middle shows the page straight through, and the rim, which leans toward the
// edge, bends its rays toward the thicker middle: the rim shows what is a little further in, blue
// further than red. Fresnel's law (Optics.fresnel) reflects more of the room as the surface turns away
// from the eye (a bright line at the very rim); Beer–Lambert (Optics.absorption) tints by the path
// length in the glass, deeper where thicker; a fixed sun (azimuth clockwise from the top, default 315°,
// upper left; elevation above the page) lights a specular band where the bevel faces it, and a fainter
// one at the far rim where its light leaves. Never the cursor: light that makes physical sense.
//
//   WebGlass.attach(el, opts) → { route, update(opts), destroy() }; el.dataset.glassRoute says which:
//     opts: material ('water' | 'silica' | 'crown' | 'flint' | 'diamond' | a number), bevel (px, 16),
//           thickness (px, 1.5 × bevel), tint ('#hex' that a path of `thickness` shows; none), frost
//           (px of blur, 0 = clear), saturate (1.3), sun {azimuth, elevation} (degrees), path (an SVG
//           path in the element's own px, instead of its rounded box), backdrop (an <img>, <canvas> or
//           <video> under the pane: route A), route ('A' | 'B' | 'C' to force one), text (a CSS colour
//           for its words; read from the element), backdropLum ([lo, hi] relative luminance under the
//           words when the page can't be read: B and C; default [0, 1], the worst case)
//   A "known backdrop"  the pane is drawn in WebGL2 (2D canvas if not) from opts.backdrop, mapped through
//                       its object-fit, following scroll and resize: the full physics, per channel.
//   B "live DOM"        Chromium only: backdrop-filter: url(#svg) with feImage maps computed from the same
//                       field (feDisplacementMap ×3 for dispersion, a transmittance map, a light map).
//   C fallback          backdrop-filter blur + saturate, the sun's rim as layered inset shadows, a faint
//                       spectral fringe; under prefers-reduced-transparency, or with no backdrop-filter,
//                       an opaque tint with the same rim (dataset.glassOpaque = "1").
//   WebGlass.field(o)   the pure field (Node-testable): per pixel coverage, R/G/B sample offsets, path length,
//                       Fresnel and specular, which A and B both draw from.
//   WebGlass.dimFor(text, dim, lo, hi)   the least dimming (alpha of colour `dim`) that gives the words 4.5:1
//                       over any backdrop luminance in [lo, hi]: dim only as much as the words need.
//
// Why route B was "unreliable" (glass.js, Chrome 153) and is used here: measured on Chrome 158 on this
// laptop (1 Dec 2026) with a stripe pattern and a known map, feDisplacementMap inside backdrop-filter
// lands exactly where it should, at devicePixelRatio 1 and 2, under a translate, at half-pixel positions
// and with or without an explicit filter region; the one thing that breaks it is SVG's default
// color-interpolation-filters="linearRGB", which converts the map's neutral grey (128 → 0.5) to 0.21 in
// linear light, so every pixel of the pane is displaced by −0.29 × scale. With "sRGB" on the filter the
// map is read as written. The browser check (tools/webglass-check.mjs) re-measures this on every run.
// Safari and Firefox draw no url() in backdrop-filter, so they get C.
(function (root) {
  const Optics = root.Optics || (typeof require === "function" ? require("./optics.js") : null);
  if (!Optics) throw new Error("webglass.js needs tools/lib/optics.js loaded first (window.Optics)");

  // the three wavelengths a display's red, green and blue stand for (nm)
  const NM = [612, 549, 465];
  // the room the glass reflects (Fresnel's share): a mid-grey, linear
  const ENV = 0.5;
  const DEF = { material: "crown", bevel: 16, frost: 0, saturate: 1.3, sun: { azimuth: 315, elevation: 25 }, tint: null };

  function sunVector(sun) {
    const az = ((sun?.azimuth ?? 315) * Math.PI) / 180, el = ((sun?.elevation ?? 25) * Math.PI) / 180;
    // screen axes: x right, y down, z toward the eye; azimuth clockwise from the top
    return [Math.cos(el) * Math.sin(az), -Math.cos(el) * Math.cos(az), Math.sin(el)];
  }

  // signed distance to a rounded box centred at 0 (negative inside) and its outward unit gradient
  function roundBox(px, py, hw, hh, r) {
    const qx = Math.abs(px) - (hw - r), qy = Math.abs(py) - (hh - r);
    const sx = px < 0 ? -1 : 1, sy = py < 0 ? -1 : 1;
    if (qx > 0 && qy > 0) {
      const l = Math.hypot(qx, qy);
      return [l - r, (qx / l) * sx, (qy / l) * sy];
    }
    if (qx > qy) return [Math.max(qx, qy) - r, sx, 0];
    return [Math.max(qx, qy) - r, 0, sy];
  }

  // exact Euclidean distance transform (Felzenszwalb and Huttenlocher), as glass.js does, for path shapes
  function edt1(f, n, d, v, z) {
    let k = 0;
    v[0] = 0; z[0] = -Infinity; z[1] = Infinity;
    for (let q = 1; q < n; q++) {
      let s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = (f[q] + q * q - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = Infinity;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
  }
  function insideDistance(mask, w, h) {
    const g = new Float64Array(w * h);
    for (let i = 0; i < w * h; i++) g[i] = mask[i] ? 1e20 : 0;
    const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
    for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = d[x]; }
    const out = new Float32Array(w * h);
    for (let i = 0; i < w * h; i++) out[i] = Math.sqrt(g[i]) - 0.5;
    return out;
  }

  // The field: for each pixel (res pixels per CSS px) of a w × h pane. `dist`, if given, is a path's
  // inside distance per field pixel (CSS px); otherwise the rounded box of `radius`.
  function field(o) {
    const res = o.res || 1, W = Math.max(1, Math.round(o.w * res)), H = Math.max(1, Math.round(o.h * res));
    const b = Math.max(0.5, o.bevel ?? DEF.bevel), T = Math.max(b, o.thickness ?? 1.5 * b);
    const r = Math.min(o.radius ?? 0, o.w / 2, o.h / 2);
    const n = NM.map((nm) => Optics.ior(o.material ?? DEF.material, nm));
    const L = sunVector(o.sun), V = [0, 0, 1];
    const Hh = [L[0] + V[0], L[1] + V[1], L[2] + V[2]], hl = Math.hypot(...Hh);
    const Hv = Hh.map((c) => c / hl);
    const shine = o.shininess ?? 48;
    const N = W * H;
    const F = { w: W, h: H, res, bevel: b, thickness: T, n, cover: new Float32Array(N), dx: [0, 1, 2].map(() => new Float32Array(N)), dy: [0, 1, 2].map(() => new Float32Array(N)), path: new Float32Array(N), fresnel: new Float32Array(N), spec: new Float32Array(N), back: new Float32Array(N), max: [0, 0, 0] };
    for (let j = 0; j < H; j++) {
      for (let i = 0; i < W; i++) {
        const k = j * W + i, px = (i + 0.5) / res, py = (j + 0.5) / res;
        let d, ux, uy;
        if (o.dist) {
          d = o.dist[k];
          const at = (ii, jj) => o.dist[Math.min(H - 1, Math.max(0, jj)) * W + Math.min(W - 1, Math.max(0, ii))];
          const gx = at(i - 1, j) - at(i + 1, j), gy = at(i, j - 1) - at(i, j + 1), gl = Math.hypot(gx, gy) || 1;
          ux = gx / gl; uy = gy / gl;
        } else {
          const s = roundBox(px - o.w / 2, py - o.h / 2, o.w / 2, o.h / 2, r);
          d = -s[0]; ux = s[1]; uy = s[2];
        }
        const cover = Math.min(1, Math.max(0, 0.5 + d * res));
        F.cover[k] = cover;
        if (cover <= 0) continue;
        const dd = Math.max(0, d);
        const t = Math.min(1, Math.max(0, (b - dd) / b)); // 0 on the flat, 1 at the rim
        const nz = Math.sqrt(1 - t * t), Nn = [t * ux, t * uy, nz];
        const height = T - b + b * nz;
        for (let c = 0; c < 3; c++) {
          const Tv = Optics.refract([0, 0, -1], Nn, 1 / n[c]);
          const s = height / -Tv[2];
          F.dx[c][k] = Tv[0] * s; F.dy[c][k] = Tv[1] * s;
          const m = Math.hypot(F.dx[c][k], F.dy[c][k]);
          if (m > F.max[c]) F.max[c] = m;
          if (c === 1) F.path[k] = Math.hypot(Tv[0], Tv[1], Tv[2]) * s;
        }
        F.fresnel[k] = Optics.fresnel(nz, 1, n[1]);
        const nh = Nn[0] * Hv[0] + Nn[1] * Hv[1] + Nn[2] * Hv[2];
        const nb = -Nn[0] * Hv[0] - Nn[1] * Hv[1] + Nn[2] * Hv[2];
        F.spec[k] = t > 0 ? Math.pow(Math.max(0, nh), shine) : 0;
        F.back[k] = t > 0 ? 0.35 * Math.pow(Math.max(0, nb), shine) : 0;
      }
    }
    return F;
  }

  // WCAG relative luminance and contrast; the least alpha of `dim` over a backdrop of luminance lo…hi
  // (mixed as the browser mixes, in sRGB) that gives `text` 4.5:1
  const lumOf = (rgb) => 0.2126 * Optics.toLin(rgb[0]) + 0.7152 * Optics.toLin(rgb[1]) + 0.0722 * Optics.toLin(rgb[2]);
  const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  function dimFor(text, dim, lo = 0, hi = 1, need = 4.5) {
    const tl = lumOf(text), dl = [0, 1, 2].map((c) => dim[c]);
    const ok = (a) => [lo, hi].every((L) => {
      const v = Optics.toSrgb(L) * (1 - a);
      return contrast(tl, lumOf(dl.map((c) => v + c * a))) >= need;
    });
    if (ok(0)) return 0;
    if (!ok(1)) return 1;
    let a0 = 0, a1 = 1;
    for (let i = 0; i < 20; i++) { const m = (a0 + a1) / 2; if (ok(m)) a1 = m; else a0 = m; }
    return a1;
  }

  const api = { NM, DEF, sunVector, roundBox, field, insideDistance, dimFor, lumOf, contrast };
  if (typeof document === "undefined") {
    if (typeof module !== "undefined" && module.exports) module.exports = api;
    root.WebGlass = api;
    return;
  }

  // ---------------------------------------------------------------- the page
  const mm = (q) => (root.matchMedia ? root.matchMedia(q) : { matches: false, addEventListener() {} });
  // Chromium (Chrome, Edge, Opera…): its brands say so; else its user agent carries "Chrome/" (Safari's
  // and Firefox's don't; Chrome on iOS is WebKit and says CriOS)
  const isChromium = () => !!(navigator.userAgentData?.brands || []).some((b) => /Chromium/.test(b.brand)) || /\bChrome\/\d/.test(navigator.userAgent);
  const hasBackdrop = () => !!(root.CSS && (CSS.supports("backdrop-filter", "blur(1px)") || CSS.supports("-webkit-backdrop-filter", "blur(1px)")));
  const parseColor = (s) => {
    const m = String(s).match(/rgba?\(([^)]+)\)/);
    if (m) return m[1].split(/[ ,/]+/).filter(Boolean).slice(0, 3).map(Number);
    return Optics.hexRgb(s);
  };
  let uid = 0, styled = false;
  function injectStyle() {
    if (styled) return;
    styled = true;
    const s = document.createElement("style");
    s.dataset.webglass = "";
    s.textContent = `
.wg-c{-webkit-backdrop-filter:blur(var(--wg-frost,0px)) saturate(var(--wg-sat,1.3));backdrop-filter:blur(var(--wg-frost,0px)) saturate(var(--wg-sat,1.3));background-color:var(--wg-veil,transparent);box-shadow:var(--wg-rim)}
.wg-c[data-glass-opaque="1"]{-webkit-backdrop-filter:none;backdrop-filter:none;background-color:var(--wg-opaque)}
.wg-a>canvas.wg-canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;border-radius:inherit}`;
    document.head.appendChild(s);
  }

  // the sun's rim as inset shadows (route C), from the same sun vector
  function rimShadows(sun) {
    const [sx, sy] = sunVector(sun), k = Math.hypot(sx, sy) || 1, ux = sx / k, uy = sy / k;
    const f = (v) => `${(+v.toFixed(2))}px`;
    return [
      `inset ${f(-ux * 1.5)} ${f(-uy * 1.5)} 1px -0.5px rgba(255,255,255,.75)`, // the lit rim, facing the sun
      `inset ${f(ux * 1.2)} ${f(uy * 1.2)} 1px -0.5px rgba(255,255,255,.28)`, // the far rim, where light leaves
      `inset 0 0 0 0.5px rgba(255,255,255,.22)`, // Fresnel: a thin bright edge all round
      `inset ${f(-ux * 3)} ${f(-uy * 3)} 3px -2px rgba(255,120,80,.10)`, // a faint spectral fringe: warm…
      `inset ${f(ux * 3)} ${f(uy * 3)} 3px -2px rgba(80,150,255,.12)`, // …and cool on the far side
    ].join(", ");
  }

  function attach(el, opts0 = {}) {
    injectStyle();
    let o = { ...DEF, ...opts0 };
    const id = ++uid;
    const saved = { position: el.style.position, isolation: el.style.isolation, background: el.style.background, bf: el.style.backdropFilter, wbf: el.style.webkitBackdropFilter, clip: el.style.clipPath, shadow: el.style.boxShadow };
    let route = null, fieldNow = null, fieldKey = "", dead = false, raf = 0;
    let A = null, B = null;
    const listeners = [];
    const on = (t, ev, fn, opt) => { t.addEventListener(ev, fn, opt); listeners.push(() => t.removeEventListener(ev, fn, opt)); };

    const ro = new ResizeObserver(() => schedule());
    ro.observe(el);
    if (o.backdrop) ro.observe(o.backdrop);
    on(root, "scroll", () => schedule(), { capture: true, passive: true });
    const mqT = mm("(prefers-reduced-transparency: reduce)");
    const reroute = () => { pick(); schedule(); };
    mqT.addEventListener?.("change", reroute);
    listeners.push(() => mqT.removeEventListener?.("change", reroute));

    function box() {
      const cs = getComputedStyle(el), w = el.offsetWidth, h = el.offsetHeight;
      const rr = cs.borderTopLeftRadius;
      const r = rr.endsWith("%") ? (parseFloat(rr) / 100) * Math.min(w, h) : parseFloat(rr) || 0;
      return { w, h, r: Math.min(r, w / 2, h / 2) };
    }
    function getField() {
      const { w, h, r } = box();
      const key = JSON.stringify([w, h, r, o.bevel, o.thickness, o.material, o.sun, o.path]);
      if (key === fieldKey && fieldNow) return fieldNow;
      let dist = null;
      if (o.path && w && h) {
        const c = document.createElement("canvas");
        c.width = w; c.height = h;
        const g = c.getContext("2d");
        g.fill(new Path2D(o.path));
        const px = g.getImageData(0, 0, w, h).data, mask = new Uint8Array(w * h);
        for (let i = 0; i < w * h; i++) mask[i] = px[i * 4 + 3] > 127 ? 1 : 0;
        dist = insideDistance(mask, w, h);
      }
      fieldNow = field({ w: Math.max(1, w), h: Math.max(1, h), radius: r, bevel: o.bevel, thickness: o.thickness, material: o.material, sun: o.sun, dist });
      fieldKey = key;
      return fieldNow;
    }
    function textNeedsDim() { return (el.innerText || "").trim().length > 0; }
    function dimColour() {
      const t = parseColor(o.text || getComputedStyle(el).color);
      return { text: t, dim: lumOf(t) > 0.18 ? [0, 0, 0] : [255, 255, 255] };
    }

    function pick() {
      teardownRoute();
      const reducedT = mm("(prefers-reduced-transparency: reduce)").matches;
      const src = o.backdrop;
      const want = o.route;
      let r;
      if (want) r = want;
      else if (!reducedT && src && /^(IMG|CANVAS|VIDEO)$/.test(src.tagName)) r = "A";
      else if (!reducedT && isChromium() && hasBackdrop()) r = "B";
      else r = "C";
      if (r === "A" && !src) r = "C";
      route = r;
      el.dataset.glassRoute = r;
      if (getComputedStyle(el).position === "static") el.style.position = "relative";
      el.style.isolation = "isolate";
      if (o.path) el.style.clipPath = `path("${o.path}")`;
      if (r === "A") setupA();
      else if (r === "B") setupB();
      else setupC(reducedT || !hasBackdrop());
      handle.route = route;
    }
    function teardownRoute() {
      if (A) { A.canvas.remove(); A.dispose?.(); A = null; }
      if (B) { B.svg.remove(); B = null; }
      el.classList.remove("wg-a", "wg-b", "wg-c");
      delete el.dataset.glassOpaque;
      el.style.backdropFilter = saved.bf; el.style.webkitBackdropFilter = saved.wbf;
      el.style.background = saved.background;
      el.style.boxShadow = saved.shadow;
      for (const p of ["--wg-frost", "--wg-sat", "--wg-rim", "--wg-veil", "--wg-opaque"]) el.style.removeProperty(p);
    }

    // ------------------------------------------------------------ route C
    function setupC(opaque) {
      el.classList.add("wg-c");
      el.style.setProperty("--wg-frost", `${o.frost}px`);
      el.style.setProperty("--wg-sat", String(o.saturate));
      el.style.setProperty("--wg-rim", rimShadows(o.sun));
      const tint = o.tint ? Optics.hexRgb(o.tint) : null;
      // the veil: the tint as a thin layer (Beer–Lambert can't be multiplied in CSS), plus the dim the words need
      let veil = tint ? `rgba(${tint.join(",")},0.18)` : "rgba(255,255,255,0.06)";
      if (textNeedsDim()) {
        const { text, dim } = dimColour();
        const lr = o.backdropLum || [0, 1];
        const a = dimFor(text, dim, lr[0], lr[1]);
        if (a > 0.06) veil = `rgba(${dim.join(",")},${a.toFixed(3)})`;
      }
      el.style.setProperty("--wg-veil", veil);
      const op = o.opaque ? Optics.hexRgb(o.opaque) : tint || [238, 241, 244];
      el.style.setProperty("--wg-opaque", `rgb(${op.join(",")})`);
      if (opaque) el.dataset.glassOpaque = "1";
    }

    // ------------------------------------------------------------ route B
    function setupB() {
      el.classList.add("wg-b");
      el.style.boxShadow = "none";
      const NS = "http://www.w3.org/2000/svg";
      const svg = document.createElementNS(NS, "svg");
      svg.setAttribute("width", "0"); svg.setAttribute("height", "0");
      svg.setAttribute("aria-hidden", "true");
      svg.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
      document.body.appendChild(svg);
      B = { svg, key: "" };
    }
    function renderB() {
      const F = getField(), { w, h } = box();
      const key = fieldKey + JSON.stringify([o.tint, o.frost, o.saturate, o.thickness, o.text, o.backdropLum]);
      if (B.key === key) return;
      B.key = key;
      const S = Math.max(1, F.max[1] * 2.1); // map range: ±S/2 px for green
      const ratio = (c) => (F.max[1] ? F.max[c] / F.max[1] : 1);
      const W = F.w, H = F.h, N = W * H;
      const mk = () => { const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"); return [c, g, g.createImageData(W, H)]; };
      const [cm, gm, im] = mk(), [ct, gt, it] = mk(), [cl, gl, il] = mk();
      const sigma = o.tint ? Optics.absorption(o.tint, F.thickness) : [0, 0, 0];
      const env = ENV, byte = (v) => Math.round(Math.min(255, Math.max(0, v * 255)));
      for (let k = 0; k < N; k++) {
        const p = k * 4;
        im.data[p] = Math.round(Math.min(255, Math.max(0, 128 + (F.dx[1][k] / S) * 255)));
        im.data[p + 1] = Math.round(Math.min(255, Math.max(0, 128 + (F.dy[1][k] / S) * 255)));
        im.data[p + 2] = 128; im.data[p + 3] = 255;
        // the filter works on sRGB values. A multiply passes through the encoding (for its power law,
        // (t·c)^(1/2.2) = t^(1/2.2)·c^(1/2.2)), so the transmittance (1 − F) e^{−σL} goes in as t^(1/2.2).
        // An add doesn't: the light reflected (F × the room) and the sun's bands are added as they are, an
        // approximation that is exact at black and white and keeps the flat middle's 4% reflection a faint
        // veil instead of the +20% that encoding it first would give
        const Fr = F.fresnel[k];
        for (let c = 0; c < 3; c++) it.data[p + c] = byte(Math.pow((1 - Fr) * Math.exp(-sigma[c] * F.path[k]), 1 / 2.2));
        it.data[p + 3] = 255;
        const add = Fr * env + 0.9 * (F.spec[k] + F.back[k]);
        il.data[p] = il.data[p + 1] = il.data[p + 2] = byte(Math.min(1, add)); il.data[p + 3] = 255;
      }
      gm.putImageData(im, 0, 0); gt.putImageData(it, 0, 0); gl.putImageData(il, 0, 0);
      const fid = `wg-f${id}`;
      const blur = o.frost > 0 ? `<feGaussianBlur in="SourceGraphic" stdDeviation="${o.frost}" edgeMode="duplicate" result="src0"/>` : "";
      const src0 = o.frost > 0 ? "src0" : "SourceGraphic";
      const ch = (c, s) => `<feDisplacementMap in="src" in2="map" scale="${(S * ratio(c)).toFixed(3)}" xChannelSelector="R" yChannelSelector="G" result="d${c}"/>` +
        `<feColorMatrix in="d${c}" type="matrix" values="${[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((q) => (q === r && r === c ? 1 : 0)).join(" ")).join("  ")}  0 0 0 1 0" result="${s}"/>`;
      let veil = "";
      if (textNeedsDim()) {
        const { text, dim } = dimColour(), lr = o.backdropLum || [0, 1], a = dimFor(text, dim, lr[0], lr[1]);
        if (a > 0) veil = `rgba(${dim.join(",")},${a.toFixed(3)})`;
      }
      B.svg.innerHTML = `<defs><filter id="${fid}" x="0" y="0" width="${w}" height="${h}" filterUnits="userSpaceOnUse" primitiveUnits="userSpaceOnUse" color-interpolation-filters="sRGB">
${blur}<feColorMatrix in="${src0}" type="saturate" values="${o.saturate}" result="src"/>
<feImage href="${cm.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/>
${ch(0, "r")}${ch(1, "g")}${ch(2, "b")}
<feComposite in="r" in2="g" operator="arithmetic" k2="1" k3="1" result="rg"/>
<feComposite in="rg" in2="b" operator="arithmetic" k2="1" k3="1" result="rgb"/>
<feImage href="${ct.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="tm"/>
<feComposite in="rgb" in2="tm" operator="arithmetic" k1="1" result="tinted"/>
<feImage href="${cl.toDataURL()}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="lm"/>
<feComposite in="tinted" in2="lm" operator="arithmetic" k2="1" k3="1" result="lit"/>
<feComposite in="lit" in2="dg" operator="in"/>
</filter></defs>`;
      // the last step keeps the backdrop's own alpha: where the backdrop is empty (a pane inside another
      // pane's backdrop root sees only that pane's content) the glass adds nothing, rather than black
      el.style.backdropFilter = `url(#${fid})`;
      el.style.background = veil || "transparent";
      B.scale = S;
    }

    // ------------------------------------------------------------ route A
    const VS = `#version 300 es
in vec2 aPos; out vec2 vP; uniform vec2 uSize;
void main(){ vP = (aPos * 0.5 + 0.5) * uSize; vP.y = uSize.y - vP.y; gl_Position = vec4(aPos, 0.0, 1.0); }`;
    const FS = `#version 300 es
precision highp float;
in vec2 vP; out vec4 outC;
uniform sampler2D uSrc, uF1, uF2, uF3;
uniform vec2 uSize, uOrigin, uCOrigin, uCSize; uniform float uFrost, uLod, uSat, uEnv; uniform vec3 uSigma; uniform vec4 uDim;
vec3 srcAt(vec2 q){
  vec2 uv = clamp((q - uCOrigin) / uCSize, vec2(0.0), vec2(1.0));
  if (uFrost < 0.5) return textureLod(uSrc, uv, 0.0).rgb;
  vec3 a = textureLod(uSrc, uv, uLod).rgb * 0.2;
  for (int i = 0; i < 8; i++) { float t = float(i) * 0.785398; vec2 o = vec2(cos(t), sin(t)) * uFrost;
    a += textureLod(uSrc, clamp((q + o - uCOrigin) / uCSize, vec2(0.0), vec2(1.0)), uLod).rgb * 0.1; }
  return a;
}
vec3 enc(vec3 c){ return mix(c * 12.92, 1.055 * pow(max(c, vec3(0.0)), vec3(1.0/2.4)) - 0.055, step(vec3(0.0031308), c)); }
void main(){
  vec2 uvf = vP / uSize;
  vec4 f1 = texture(uF1, uvf), f2 = texture(uF2, uvf), f3 = texture(uF3, uvf);
  float cover = f2.z; if (cover <= 0.001) discard;
  vec2 q = uOrigin + vP;
  vec3 col = vec3(srcAt(q + f1.xy).r, srcAt(q + f2.xy).g, srcAt(q + f1.zw).b);
  float l = dot(col, vec3(0.2126, 0.7152, 0.0722)); col = max(mix(vec3(l), col, uSat), 0.0);
  col *= exp(-uSigma * f2.w) * (1.0 - f3.x);
  col += f3.x * uEnv + 0.9 * (f3.y + f3.z);
  vec3 s = mix(enc(min(col, vec3(1.0))), uDim.rgb, uDim.a);
  outC = vec4(s * cover, cover);
}`;
    function setupA() {
      el.classList.add("wg-a");
      el.style.background = "transparent";
      el.style.boxShadow = "none";
      el.style.backdropFilter = el.style.webkitBackdropFilter = "none";
      const canvas = document.createElement("canvas");
      canvas.className = "wg-canvas";
      canvas.setAttribute("aria-hidden", "true");
      el.prepend(canvas);
      const gl = o.route2d ? null : canvas.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false });
      A = { canvas, gl, srcKey: null, fieldKey: "", lum: null, ms: 0, frames: 0 };
      const src = o.backdrop;
      if (src.tagName === "IMG" && !src.complete) on(src, "load", () => { A && (A.srcKey = null); schedule(); });
      if (src.tagName === "VIDEO") {
        const loop = () => { if (dead || route !== "A") return; if (!src.paused) { A.srcKey = null; render(); } A.vraf = src.requestVideoFrameCallback ? src.requestVideoFrameCallback(loop) : requestAnimationFrame(loop); };
        loop();
      }
      if (!gl) { el.dataset.glassRoute = "A2d"; return; }
      const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x)); return x; };
      const pr = gl.createProgram();
      gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
      if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
      gl.useProgram(pr);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
      const loc = gl.getAttribLocation(pr, "aPos");
      gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
      const U = {};
      for (const n of ["uSrc", "uF1", "uF2", "uF3", "uSize", "uOrigin", "uCOrigin", "uCSize", "uFrost", "uLod", "uSat", "uEnv", "uSigma", "uDim"]) U[n] = gl.getUniformLocation(pr, n);
      const tex = () => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); return t; };
      A.T = { src: tex(), f1: tex(), f2: tex(), f3: tex() };
      gl.bindTexture(gl.TEXTURE_2D, A.T.src);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      A.U = U; A.pr = pr;
      gl.uniform1i(U.uSrc, 0); gl.uniform1i(U.uF1, 1); gl.uniform1i(U.uF2, 2); gl.uniform1i(U.uF3, 3);
      A.dispose = () => gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    // the content box of the backdrop (object-fit, object-position 50% 50%) in viewport px, and its pixel size
    function contentRect() {
      const s = o.backdrop, r = s.getBoundingClientRect();
      const iw = s.naturalWidth || s.videoWidth || s.width, ih = s.naturalHeight || s.videoHeight || s.height;
      const fit = getComputedStyle(s).objectFit;
      let sx = r.width / iw, sy = r.height / ih;
      if (fit === "cover") sx = sy = Math.max(sx, sy);
      else if (fit === "contain") sx = sy = Math.min(sx, sy);
      else if (fit === "none") sx = sy = 1;
      else if (fit === "scale-down") sx = sy = Math.min(1, Math.min(sx, sy));
      const w = iw * sx, h = ih * sy;
      return { x: r.left + (r.width - w) / 2, y: r.top + (r.height - h) / 2, w, h, iw, ih };
    }
    function lumGrid() {
      // a small luminance thumbnail of the backdrop, to dim only as much as the words need
      if (A.lum !== null) return A.lum;
      try {
        const s = o.backdrop, c = document.createElement("canvas"), n = 48;
        c.width = n; c.height = n;
        const g = c.getContext("2d", { willReadFrequently: true });
        g.drawImage(s, 0, 0, n, n);
        const d = g.getImageData(0, 0, n, n).data, L = new Float32Array(n * n);
        for (let i = 0; i < n * n; i++) L[i] = lumOf([d[i * 4], d[i * 4 + 1], d[i * 4 + 2]]);
        A.lum = { n, L };
      } catch { A.lum = false; }
      return A.lum;
    }
    function dimA(pane, cr) {
      if (!textNeedsDim()) return [0, 0, 0, 0];
      const { text, dim } = dimColour();
      let lo = 0, hi = 1;
      const G = o.backdrop.tagName === "VIDEO" ? false : lumGrid();
      if (G) {
        lo = 1; hi = 0;
        const x0 = Math.floor(((pane.left - cr.x) / cr.w) * G.n), x1 = Math.ceil(((pane.right - cr.x) / cr.w) * G.n);
        const y0 = Math.floor(((pane.top - cr.y) / cr.h) * G.n), y1 = Math.ceil(((pane.bottom - cr.y) / cr.h) * G.n);
        for (let y = Math.max(0, y0); y < Math.min(G.n, y1); y++) for (let x = Math.max(0, x0); x < Math.min(G.n, x1); x++) { const L = G.L[y * G.n + x]; lo = Math.min(lo, L); hi = Math.max(hi, L); }
        if (lo > hi) { lo = 0; hi = 1; }
      }
      const a = dimFor(text, dim, lo, hi);
      return [dim[0] / 255, dim[1] / 255, dim[2] / 255, a];
    }
    function renderA() {
      const t0 = performance.now();
      const F = getField(), dpr = Math.min(2, root.devicePixelRatio || 1), { w, h } = box();
      const cw = Math.max(1, Math.round(w * dpr)), chh = Math.max(1, Math.round(h * dpr));
      if (A.canvas.width !== cw || A.canvas.height !== chh) { A.canvas.width = cw; A.canvas.height = chh; }
      const s = o.backdrop;
      if ((s.naturalWidth === 0 && s.tagName === "IMG") || (s.tagName === "VIDEO" && s.readyState < 2)) return;
      // the pane's own layout origin in the viewport: its box without the transform's scale (the lens
      // stretches; the glass stretches with it), from the centre of its transformed rect
      const pr = el.getBoundingClientRect(), sxs = pr.width / w || 1, sys = pr.height / h || 1;
      const origin = [pr.left + (pr.width - w) / 2, pr.top + (pr.height - h) / 2];
      const cr = contentRect();
      const dim = dimA(pr, cr);
      if (!A.gl) return render2d(F, w, h, cr, origin, dim, t0);
      const gl = A.gl, U = A.U;
      gl.viewport(0, 0, cw, chh);
      if (A.srcKey !== s || o.live) { // o.live (site patch): a canvas that is redrawn every frame
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, A.T.src);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.SRGB8_ALPHA8, gl.RGBA, gl.UNSIGNED_BYTE, s);
        gl.generateMipmap(gl.TEXTURE_2D);
        A.srcKey = s;
      }
      if (A.fieldKey !== fieldKey) {
        const N = F.w * F.h, a1 = new Float32Array(N * 4), a2 = new Float32Array(N * 4), a3 = new Float32Array(N * 4);
        for (let k = 0; k < N; k++) {
          a1.set([F.dx[0][k], F.dy[0][k], F.dx[2][k], F.dy[2][k]], k * 4);
          a2.set([F.dx[1][k], F.dy[1][k], F.cover[k], F.path[k]], k * 4);
          a3.set([F.fresnel[k], F.spec[k], F.back[k], 0], k * 4);
        }
        [[A.T.f1, a1, 1], [A.T.f2, a2, 2], [A.T.f3, a3, 3]].forEach(([t, a, u]) => {
          gl.activeTexture(gl.TEXTURE0 + u); gl.bindTexture(gl.TEXTURE_2D, t);
          gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, F.w, F.h, 0, gl.RGBA, gl.FLOAT, a);
        });
        A.fieldKey = fieldKey;
      }
      const sigma = o.tint ? Optics.absorption(o.tint, F.thickness) : [0, 0, 0];
      gl.uniform2f(U.uSize, w, h);
      gl.uniform2f(U.uOrigin, origin[0], origin[1]);
      gl.uniform2f(U.uCOrigin, cr.x, cr.y); gl.uniform2f(U.uCSize, cr.w, cr.h);
      gl.uniform1f(U.uFrost, o.frost);
      gl.uniform1f(U.uLod, Math.max(0, Math.log2(Math.max(1, (o.frost * cr.iw) / cr.w * 0.6))));
      gl.uniform1f(U.uSat, o.saturate); gl.uniform1f(U.uEnv, ENV);
      gl.uniform3f(U.uSigma, sigma[0], sigma[1], sigma[2]);
      gl.uniform4f(U.uDim, dim[0], dim[1], dim[2], dim[3]);
      gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      A.ms += performance.now() - t0; A.frames++;
    }
    // route A without WebGL2: the same field, composed on the CPU at CSS px
    function render2d(F, w, h, cr, origin, dim, t0) {
      const c = A.canvas;
      if (c.width !== F.w) { c.width = F.w; c.height = F.h; }
      const pad = Math.ceil(Math.max(...F.max) + o.frost * 2 + 2);
      const W = F.w + pad * 2, H = F.h + pad * 2;
      const off = A.off || (A.off = document.createElement("canvas"));
      off.width = W; off.height = H;
      const g = off.getContext("2d", { willReadFrequently: true });
      g.filter = `${o.frost > 0 ? `blur(${o.frost}px) ` : ""}saturate(${o.saturate})`;
      const k = cr.iw / cr.w;
      g.drawImage(o.backdrop, (origin[0] - pad - cr.x) * k, (origin[1] - pad - cr.y) * k, W * k, H * k, 0, 0, W, H);
      const src = g.getImageData(0, 0, W, H).data;
      const out = c.getContext("2d").createImageData(F.w, F.h), D = out.data;
      const sigma = o.tint ? Optics.absorption(o.tint, F.thickness) : [0, 0, 0];
      for (let j = 0; j < F.h; j++) for (let i = 0; i < F.w; i++) {
        const q = j * F.w + i, cv = F.cover[q];
        if (cv <= 0) continue;
        for (let ch = 0; ch < 3; ch++) {
          const x = Math.min(W - 1, Math.max(0, Math.round(i + pad + F.dx[ch][q]))), y = Math.min(H - 1, Math.max(0, Math.round(j + pad + F.dy[ch][q])));
          let v = Optics.toLin(src[(y * W + x) * 4 + ch]) * Math.exp(-sigma[ch] * F.path[q]) * (1 - F.fresnel[q]);
          v += F.fresnel[q] * ENV + 0.9 * (F.spec[q] + F.back[q]);
          const s = Optics.toSrgb(Math.min(1, v)) * (1 - dim[3]) + dim[ch] * 255 * dim[3];
          D[q * 4 + ch] = s * cv;
        }
        D[q * 4 + 3] = 255 * cv;
      }
      c.getContext("2d").putImageData(out, 0, 0);
      A.ms += performance.now() - t0; A.frames++;
    }

    function render() {
      raf = 0;
      if (dead) return;
      if (route === "A") renderA();
      else if (route === "B") renderB();
    }
    function schedule() { if (!raf && !dead) raf = requestAnimationFrame(render); }

    const handle = {
      route: null,
      el,
      update(next = {}) {
        const reroute = "route" in next || "backdrop" in next;
        o = { ...o, ...next };
        if (A && "backdrop" in next) A.srcKey = null;
        if (reroute) { pick(); if (o.backdrop) ro.observe(o.backdrop); }
        else if (route === "C") { teardownRoute(); setupC(mm("(prefers-reduced-transparency: reduce)").matches || !hasBackdrop()); }
        if (B) B.key = "";
        render();
        return handle;
      },
      render,
      stats: () => (A ? { frames: A.frames, msPerFrame: A.frames ? A.ms / A.frames : 0 } : null),
      field: () => getField(),
      destroy() {
        dead = true;
        cancelAnimationFrame(raf);
        ro.disconnect();
        listeners.forEach((f) => f());
        teardownRoute();
        el.style.position = saved.position; el.style.isolation = saved.isolation; el.style.clipPath = saved.clip;
        delete el.dataset.glassRoute;
      },
    };
    pick();
    render();
    return handle;
  }

  api.attach = attach;
  api.rimShadows = rimShadows;
  root.WebGlass = api;
})(typeof window !== "undefined" ? window : globalThis);
