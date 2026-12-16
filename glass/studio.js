// The studio page: Cinna's launch plays in its frame when it comes into view, and again on request.
(function () {
    "use strict";
    var cv = document.getElementById("launch"), btn = document.getElementById("replay");
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (window.WebGlass) document.querySelectorAll(".pbar .pill").forEach(function (p) { try { WebGlass.attach(p, { route: "C", frost: 10 }); } catch (e) {} });
    if (!cv || !window.EveningBG) return;
    var W, H, d, t0 = 0, raf = 0;
    function size() { W = cv.offsetWidth; H = cv.offsetHeight; d = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(W * d); cv.height = Math.round(H * d); }
    function draw(ms) { var g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); EveningBG.vault(g, W, H, { t: 0, launchMs: ms, reduced: reduced, stay: true }); }
    function tick(now) { var ms = now - t0; draw(ms); raf = ms < 2100 ? requestAnimationFrame(tick) : 0; }
    function play() { if (reduced) { draw(2000); return; } cancelAnimationFrame(raf); t0 = performance.now(); raf = requestAnimationFrame(tick); }
    size(); draw(reduced ? 2000 : 0);
    var seen = false;
    new IntersectionObserver(function (es) { if (es[0].isIntersecting && !seen) { seen = true; play(); } }, { threshold: 0.5 }).observe(cv);
    btn.addEventListener("click", play);
    addEventListener("resize", function () { size(); draw(2000); });
})();
