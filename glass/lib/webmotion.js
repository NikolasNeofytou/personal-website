// Physical motion on a live web page (window.Motion in the page, globalThis.Motion in Node for its math).
//
// The motion is the closed-form solution of the spring and the fall, not an easing curve and not a
// step-by-step integration: x(t) is evaluated exactly at each frame's time, so a slow frame never adds
// or loses energy, and a spring retargeted mid-flight starts its new solution from the position and
// velocity it has at that instant. The springs are the ones tools/lib/mechanics.js integrates
// (k = m ω², c = 2 ζ m ω, as its springFor), solved here in closed form; tools/webglass-check.mjs checks
// one against the other.
//
//   Motion.spring(from, to, {zeta, period, velocity})   a spring (ζ the damping ratio: < 1 rings, 1 is
//        critical, > 1 creeps; period the undamped period in s) → { at(t) → {x, v}, retarget(to, t), done(t) }
//   Motion.springValue(e0, v0, zeta, omega, t)           the closed form itself: offset and velocity
//   Motion.animate(el, {x, y, scaleX, scaleY, opacity}, spring) → { retarget(target), stop(), finished }
//        on transform and opacity only; calling it again on the same element retargets, keeping velocity
//   Motion.lens(el, targets, opts) → { go(i), index, destroy() }   a glass droplet that springs between
//        target elements and stretches along its velocity, conserving area (scaleX × scaleY = 1, bounded)
//   Motion.drop(el, {height, restitution, gravity}) → { finished }   a fall with each bounce keeping e² of
//        its height (dropAt(t, …) is the pure trajectory)
//   Motion.linear({zeta, period}) → "linear(…)"           the spring as a CSS easing, for a tap's result
//   Motion.reduced()                                     true under prefers-reduced-motion or Save-Data;
//        then every call jumps to its end in one frame (Motion.force = true | false overrides, for a lab)
(function (root) {
  const TAU = 2 * Math.PI;

  // e(t) = x(t) − target for a spring released at offset e0 with velocity v0 (exact, all three regimes)
  function springValue(e0, v0, zeta, w, t) {
    if (zeta < 1 - 1e-6) {
      const wd = w * Math.sqrt(1 - zeta * zeta), a = Math.exp(-zeta * w * t), B = (v0 + zeta * w * e0) / wd;
      const c = Math.cos(wd * t), s = Math.sin(wd * t);
      return { e: a * (e0 * c + B * s), v: a * ((B * wd - zeta * w * e0) * c - (e0 * wd + zeta * w * B) * s) };
    }
    if (zeta <= 1 + 1e-6) {
      const a = Math.exp(-w * t), B = v0 + w * e0;
      return { e: a * (e0 + B * t), v: a * (B - w * (e0 + B * t)) };
    }
    const q = w * Math.sqrt(zeta * zeta - 1), r1 = -zeta * w + q, r2 = -zeta * w - q;
    const c2 = (v0 - r1 * e0) / (r2 - r1), c1 = e0 - c2;
    const x1 = Math.exp(r1 * t), x2 = Math.exp(r2 * t);
    return { e: c1 * x1 + c2 * x2, v: c1 * r1 * x1 + c2 * r2 * x2 };
  }
  // the time by which it stays within tol of its target (and moves slower than tol per 1/60 s)
  function settleTime(e0, v0, zeta, w, tol) {
    let last = 0;
    for (let t = 0; t < 10; t += 1 / 240) {
      const s = springValue(e0, v0, zeta, w, t);
      if (Math.abs(s.e) > tol || Math.abs(s.v) / 60 > tol) last = t;
    }
    return last + 1 / 240;
  }

  function spring(from, to, o = {}) {
    const zeta = o.zeta ?? 0.8, period = o.period ?? 0.45, w = TAU / period;
    const S = { from, to, zeta, period, omega: w, t0: 0, e0: from - to, v0: o.velocity ?? 0 };
    S.tol = o.tol ?? Math.max(1e-4, 1e-3 * Math.abs(S.e0) || 1e-4);
    S.at = (t) => { const s = springValue(S.e0, S.v0, zeta, w, Math.max(0, t - S.t0)); return { x: S.to + s.e, v: s.v }; };
    // a new target from time t: the new solution starts at the position and velocity it has now
    S.retarget = (to2, t) => {
      const now = S.at(t);
      S.to = to2; S.t0 = t; S.e0 = now.x - to2; S.v0 = now.v;
      S.tol = o.tol ?? Math.max(S.tol, 1e-3 * Math.abs(S.e0) || 1e-4);
      S.settle = null;
      return S;
    };
    S.done = (t) => {
      if (S.settle == null) S.settle = settleTime(S.e0, S.v0, zeta, w, S.tol);
      return t - S.t0 >= S.settle;
    };
    return S;
  }

  // the spring as CSS linear(): sampled from the closed form over its settle, points a straight line
  // already gives dropped (the shape tools/easing.mjs writes from its integration)
  function linear(o = {}, { points = 40 } = {}) {
    const zeta = o.zeta ?? 0.8, w = TAU / (o.period ?? 0.45);
    const settle = settleTime(-1, 0, zeta, w, 0.001);
    const n = Math.max(8, points);
    const raw = Array.from({ length: n + 1 }, (_, i) => ({ p: i / n, x: 1 + springValue(-1, 0, zeta, w, (i / n) * settle).e }));
    raw[n].x = 1;
    const keep = raw.filter((pt, i) => {
      if (i === 0 || i === n) return true;
      const a = raw[i - 1], b = raw[i + 1];
      return Math.abs(a.x + ((b.x - a.x) * (pt.p - a.p)) / (b.p - a.p) - pt.x) > 0.002;
    });
    const f = (x) => String(+x.toFixed(3));
    const css = `linear(${keep.map((pt, i) => (i === 0 ? "0" : i === keep.length - 1 ? "1" : `${f(pt.x)} ${+(pt.p * 100).toFixed(1)}%`)).join(", ")})`;
    return { css, settleMs: Math.round(settle * 1000), points: keep };
  }

  // a fall from `height` px above its rest under gravity g (px/s²), each bounce keeping e of its speed
  // (so e² of its height); y is the height above rest at time t, exact between bounces
  function dropAt(t, height, e = 0.5, g = 9.81 * 200, minHeight = 0.5) {
    let v = Math.sqrt(2 * g * height), T = v / g; // time of the first impact
    if (t < T) return { y: height - 0.5 * g * t * t, bounce: 0, done: false };
    let start = T, k = 1;
    for (;;) {
      v *= e;
      const apex = (v * v) / (2 * g);
      if (apex < minHeight || k > 64) return { y: 0, bounce: k, done: true };
      const flight = (2 * v) / g;
      if (t < start + flight) { const s = t - start; return { y: v * s - 0.5 * g * s * s, bounce: k, done: false, apex }; }
      start += flight; k++;
    }
  }
  function dropDuration(height, e = 0.5, g = 9.81 * 200, minHeight = 0.5) {
    let v = Math.sqrt(2 * g * height), T = v / g;
    for (let k = 0; k < 64; k++) { v *= e; if ((v * v) / (2 * g) < minHeight) break; T += (2 * v) / g; }
    return T;
  }

  // stretch along the velocity, area kept: s × (1/s) = 1, s in [1, max]
  function stretchFor(speed, { per = 2400, max = 1.35 } = {}) {
    return Math.min(max, 1 + Math.abs(speed) / per);
  }

  const api = { springValue, settleTime, spring, linear, dropAt, dropDuration, stretchFor };
  if (typeof document === "undefined") {
    root.Motion = api;
    return;
  }

  // ---------------------------------------------------------------- the page
  api.force = null; // true / false overrides the media queries (a lab's toggle)
  api.reduced = () => {
    if (api.force != null) return !!api.force;
    const rm = root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches;
    return !!(rm || navigator.connection?.saveData);
  };
  const now = () => performance.now() / 1000;

  // one frame loop for every running motion
  const running = new Set();
  let raf = 0;
  function tick() {
    raf = 0;
    const t = now();
    for (const job of [...running]) if (job(t) === false) running.delete(job);
    if (running.size) raf = requestAnimationFrame(tick);
  }
  function run(job) { running.add(job); if (!raf) raf = requestAnimationFrame(tick); }

  const KEYS = ["x", "y", "scaleX", "scaleY", "opacity"];
  const BASE = { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1 };
  const state = new WeakMap();
  function write(el, v, extra = "") {
    el.style.transform = `translate(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px)${extra} scale(${v.scaleX.toFixed(4)}, ${v.scaleY.toFixed(4)})`;
    el.style.opacity = String(+v.opacity.toFixed(4));
  }

  function animate(el, target, o = {}) {
    let st = state.get(el);
    if (!st) { st = { springs: {}, value: { ...BASE, ...(o.from || {}) }, resolve: null, job: null }; state.set(el, st); }
    const t = now();
    const ctl = {};
    ctl.finished = new Promise((r) => { if (st.resolve) st.resolve(false); st.resolve = r; });
    const finish = (ok) => { if (st.resolve) { const r = st.resolve; st.resolve = null; r(ok); } };
    if (api.reduced()) {
      for (const k of KEYS) if (k in target) st.value[k] = target[k];
      for (const k of Object.keys(st.springs)) delete st.springs[k];
      if (st.job) running.delete(st.job), (st.job = null);
      requestAnimationFrame(() => { write(el, st.value); finish(true); });
      write(el, st.value);
      ctl.retarget = (tg) => animate(el, tg, o);
      ctl.stop = () => {};
      return ctl;
    }
    for (const k of KEYS) {
      if (!(k in target)) continue;
      const sp = st.springs[k];
      if (sp && !sp.done(t)) sp.retarget(target[k], t);
      else st.springs[k] = Object.assign(spring(st.value[k], target[k], { ...o, tol: o.tol ?? (k === "x" || k === "y" ? 0.05 : 0.0005) }), { t0: t });
    }
    if (!st.job) {
      st.job = (tt) => {
        let busy = false;
        for (const k of Object.keys(st.springs)) {
          const sp = st.springs[k], s = sp.at(tt);
          st.value[k] = s.x;
          st.velocity = st.velocity || {};
          st.velocity[k] = s.v;
          if (sp.done(tt)) { st.value[k] = sp.to; st.velocity[k] = 0; delete st.springs[k]; } else busy = true;
        }
        (o.onFrame || write)(el, st.value, st);
        if (!busy) { st.job = null; finish(true); return false; }
        return true;
      };
      run(st.job);
    }
    ctl.retarget = (tg) => animate(el, tg, o);
    ctl.stop = () => { if (st.job) running.delete(st.job); st.job = null; st.springs = {}; finish(false); };
    return ctl;
  }

  // the droplet: el sits in the same positioned parent as the targets; it springs its centre and width
  // to the target's, and stretches along its velocity, area kept (Apple's tab selector does this)
  function lens(el, targets, o = {}) {
    const sp = { zeta: o.zeta ?? 0.62, period: o.period ?? 0.42 };
    let index = o.index ?? 0;
    const place = (i) => {
      const t = targets[i], p = el.offsetParent || el.parentElement;
      const pr = p.getBoundingClientRect(), tr = t.getBoundingClientRect();
      return { x: tr.left - pr.left + tr.width / 2 - el.offsetWidth / 2 - el.offsetLeft, y: tr.top - pr.top + tr.height / 2 - el.offsetHeight / 2 - el.offsetTop };
    };
    const onFrame = (node, v, st) => {
      const vx = st.velocity?.x || 0, vy = st.velocity?.y || 0, speed = Math.hypot(vx, vy);
      const s = stretchFor(speed, o.stretch);
      const ang = speed > 1 ? Math.atan2(vy, vx) : 0;
      v.scaleX = s; v.scaleY = 1 / s; // area kept
      node.style.transform = `translate(${v.x.toFixed(2)}px, ${v.y.toFixed(2)}px) rotate(${ang}rad) scale(${s.toFixed(4)}, ${(1 / s).toFixed(4)}) rotate(${-ang}rad)`;
      node.dataset.stretch = s.toFixed(4);
      o.onFrame?.(node, v, st);
    };
    const go = (i) => {
      index = Math.max(0, Math.min(targets.length - 1, i));
      handle.index = index;
      targets.forEach((t, j) => t.setAttribute("aria-current", j === index ? "true" : "false"));
      return animate(el, place(index), { ...sp, onFrame });
    };
    const handle = { go, index, destroy() { const st = state.get(el); st?.job && running.delete(st.job); state.delete(el); } };
    // first place without motion
    const st0 = { springs: {}, value: { ...BASE, ...place(index) }, resolve: null, job: null };
    state.set(el, st0);
    write(el, st0.value);
    targets.forEach((t, j) => t.setAttribute("aria-current", j === index ? "true" : "false"));
    return handle;
  }

  function drop(el, o = {}) {
    const h = o.height ?? 200, e = o.restitution ?? 0.5, g = o.gravity ?? 9.81 * 200, delay = o.delay ?? 0;
    const ctl = {};
    if (api.reduced()) {
      el.style.transform = "translate(0px, 0px)";
      ctl.finished = new Promise((r) => requestAnimationFrame(() => r(true)));
      return ctl;
    }
    const t0 = now() + delay;
    el.style.transform = `translate(0px, ${-h}px)`;
    ctl.finished = new Promise((resolve) => {
      run((t) => {
        if (t < t0) return true;
        const s = dropAt(t - t0, h, e, g);
        el.style.transform = `translate(0px, ${(-s.y).toFixed(2)}px)`;
        if (s.done) { el.style.transform = "translate(0px, 0px)"; resolve(true); return false; }
        return true;
      });
    });
    return ctl;
  }

  Object.assign(api, { animate, lens, drop, running: () => running.size });
  root.Motion = api;
})(typeof window !== "undefined" ? window : globalThis);
