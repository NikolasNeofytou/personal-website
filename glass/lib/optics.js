// The physics under the liquid glass (window.Optics in the page, globalThis.Optics in Node).
//
// His direction (18 Nov 2026): "the basic/fundamental material to create any color or shape
// that is the liquid glass", and to "study the effects of refraction" and diffraction. So the
// glass is a real material: a refractive index that depends on the wavelength (Sellmeier, from
// measured data), Snell's law at each surface, Fresnel's reflection, Beer and Lambert's
// absorption for its colour, and the grating equation for diffraction.
//
//   ior(material, nm)        the refractive index at a wavelength (Sellmeier: n² − 1 = Σ Bλ²/(λ² − C))
//   abbe(material)           its dispersion as an Abbe number: (n_d − 1)/(n_F − n_C); low is a strong rainbow
//   refract(I, N, eta)       Snell's law for unit vectors; null on total internal reflection
//   reflect(I, N)            the mirror law
//   fresnel(cosI, n1, n2)    the share of light reflected at a surface (unpolarised, exact)
//   absorption(hex, depth)   Beer–Lambert: per-channel coefficients so that a path of `depth` shows `hex`
//   bands(k)                 the visible spectrum in k bands, each with its linear-sRGB weight (summing to white)
//   gratingNm(...)           the wavelength a diffraction grating sends toward the eye
//   spectral(nm)             one wavelength as a displayable sRGB colour
//
// The dispersion data are from the refractiveindex.info database (CC0), each with its own
// measurement: SCHOTT's catalogue for the optical glasses, Daimon and Masumura (2007) for water,
// Malitson (1965) for fused silica, Peter (1923) for diamond.
(function (root) {
  // each material: Sellmeier terms [B, C] with C in µm² (n² − 1 = Σ B λ² / (λ² − C), λ in µm)
  const MATERIALS = {
    water: {
      name: "Water, 20 °C",
      terms: [[0.5684027565, 0.005101829712], [0.1726177391, 0.01821153936], [0.02086189578, 0.02620722293], [0.1130748688, 10.69792721]],
      source: "Daimon and Masumura, Appl. Opt. 46, 3811 (2007), via refractiveindex.info",
    },
    silica: {
      name: "Fused silica",
      terms: [[0.6961663, 0.0684043 ** 2], [0.4079426, 0.1162414 ** 2], [0.8974794, 9.896161 ** 2]],
      source: "Malitson, J. Opt. Soc. Am. 55, 1205 (1965), via refractiveindex.info",
    },
    crown: {
      name: "Crown glass (SCHOTT N-BK7)",
      terms: [[1.03961212, 0.00600069867], [0.231792344, 0.0200179144], [1.01046945, 103.560653]],
      source: "SCHOTT Zemax catalogue 2017-01-20b, via refractiveindex.info",
    },
    flint: {
      name: "Dense flint glass (SCHOTT N-SF11)",
      terms: [[1.73759695, 0.013188707], [0.313747346, 0.0623068142], [1.89878101, 155.23629]],
      source: "SCHOTT Zemax catalogue 2017-01-20b, via refractiveindex.info",
    },
    diamond: {
      name: "Diamond",
      terms: [[0.3306, 0.175 ** 2], [4.3356, 0.106 ** 2]],
      source: "Peter, Z. Phys. 15, 358 (1923), via refractiveindex.info",
    },
  };

  // a material by name, a {terms} object, or a plain number (a constant index, no dispersion)
  function materialOf(m) {
    if (m == null) return MATERIALS.crown;
    if (typeof m === "number") return { name: `n = ${m}`, n: m };
    if (typeof m === "string") {
      if (!MATERIALS[m]) throw new Error(`no material ${m} (known: ${Object.keys(MATERIALS).join(", ")})`);
      return MATERIALS[m];
    }
    return m;
  }
  function ior(m, nm) {
    const M = materialOf(m);
    if (M.n != null) return M.n;
    const l2 = (nm / 1000) ** 2;
    let s = 1;
    for (const [B, C] of M.terms) s += (B * l2) / (l2 - C);
    return Math.sqrt(s);
  }
  // Abbe number at the Fraunhofer d, F and C lines
  function abbe(m) {
    const d = ior(m, 587.56), F = ior(m, 486.13), C = ior(m, 656.27);
    return F === C ? Infinity : (d - 1) / (F - C);
  }

  // vectors: [x, y, z]
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  function refract(I, N, eta) {
    const c = -dot(N, I), k = 1 - eta * eta * (1 - c * c);
    if (k < 0) return null;
    const t = eta * c - Math.sqrt(k);
    return [eta * I[0] + t * N[0], eta * I[1] + t * N[1], eta * I[2] + t * N[2]];
  }
  const reflect = (I, N) => { const c = 2 * dot(I, N); return [I[0] - c * N[0], I[1] - c * N[1], I[2] - c * N[2]]; };
  // the share reflected, unpolarised (the mean of s and p); 1 past the critical angle
  function fresnel(cosI, n1, n2) {
    cosI = Math.min(1, Math.abs(cosI));
    const sinT = (n1 / n2) * Math.sqrt(Math.max(0, 1 - cosI * cosI));
    if (sinT >= 1) return 1;
    const cosT = Math.sqrt(1 - sinT * sinT);
    const rs = (n1 * cosI - n2 * cosT) / (n1 * cosI + n2 * cosT), rp = (n1 * cosT - n2 * cosI) / (n1 * cosT + n2 * cosI);
    return (rs * rs + rp * rp) / 2;
  }

  const toLin = (v) => ((v /= 255) <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const toSrgb = (v) => 255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.max(0, v) ** (1 / 2.4) - 0.055);
  const hexRgb = (h) => { h = String(h).replace("#", ""); if (h.length === 3) h = h.replace(/./g, "$&$&"); return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); };
  // Beer–Lambert: transmittance exp(−σ L); σ set so a path of `depth` pixels shows the colour itself
  function absorption(hex, depth) {
    return hexRgb(hex).map((c) => -Math.log(Math.max(0.004, toLin(c))) / Math.max(1, depth));
  }

  // CIE 1931 2° colour matching, the multi-lobe fit (Wyman, Sloan and Shirley 2013)
  const g = (x, mu, s1, s2) => Math.exp(-0.5 * ((x - mu) / (x < mu ? s1 : s2)) ** 2);
  function cmf(nm) {
    const X = 1.056 * g(nm, 599.8, 37.9, 31.0) + 0.362 * g(nm, 442.0, 16.0, 26.7) - 0.065 * g(nm, 501.1, 20.4, 26.2);
    const Y = 0.821 * g(nm, 568.8, 46.9, 40.5) + 0.286 * g(nm, 530.9, 16.3, 31.1);
    const Z = 1.217 * g(nm, 437.0, 11.8, 36.0) + 0.681 * g(nm, 459.0, 26.0, 13.8);
    return [X, Y, Z];
  }
  const xyzToLin = ([X, Y, Z]) => [3.2406 * X - 1.5372 * Y - 0.4986 * Z, -0.9689 * X + 1.8758 * Y + 0.0415 * Z, 0.0557 * X - 0.204 * Y + 1.057 * Z];
  // k bands across 400–700 nm; each band's linear-RGB weight, clipped to positive and scaled so the
  // bands add up to white (an equal-energy white: what goes in white comes out white)
  function bands(k = 7, from = 400, to = 700) {
    const out = [];
    for (let i = 0; i < k; i++) {
      const nm = from + ((to - from) * (i + 0.5)) / k;
      // the band's own colour, integrated over its width
      let w = [0, 0, 0];
      for (let s = 0; s < 5; s++) {
        const l = xyzToLin(cmf(from + ((to - from) * (i + (s + 0.5) / 5)) / k));
        w = w.map((v, j) => v + Math.max(0, l[j]));
      }
      out.push({ nm, w });
    }
    const sum = [0, 1, 2].map((j) => out.reduce((a, b) => a + b.w[j], 0));
    for (const b of out) b.w = b.w.map((v, j) => v / sum[j]);
    return out;
  }
  // one wavelength as a displayable colour (its hue at full chroma, normalised to its brightest channel)
  function spectral(nm) {
    if (nm < 380 || nm > 720) return [0, 0, 0];
    const l = xyzToLin(cmf(nm)).map((v) => Math.max(0, v));
    const m = Math.max(...l) || 1;
    const fade = nm < 420 ? (nm - 380) / 40 : nm > 680 ? (720 - nm) / 40 : 1;
    return l.map((v) => toSrgb((v / m) * fade));
  }
  // a grating of `period` nm along unit vector G (in its surface): the wavelength diffracted in order m
  // from a light along L toward the eye along V (both unit vectors from the surface): m λ = d (V − L)·G
  function gratingNm(period, G, L, V, m = 1) {
    return (period * Math.abs((V[0] - L[0]) * G[0] + (V[1] - L[1]) * G[1] + (V[2] - L[2]) * G[2])) / m;
  }

  const api = { MATERIALS, materialOf, ior, abbe, refract, reflect, fresnel, absorption, bands, spectral, gratingNm, cmf, toLin, toSrgb, hexRgb };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.Optics = api;
})(typeof window !== "undefined" ? window : globalThis);
