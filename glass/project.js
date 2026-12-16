// A project page in the night trial: the project's own beam falls from the prism above onto its real screen.
// You arrive in its colour (the beam that carried you here fades), and the dock keeps the other six in reach.
(function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); };
    var C = (document.body.dataset.colour || "13,94,175").split(",").map(Number);
    var LT = C.map(function (v) { return Math.round(v + (255 - v) * 0.3); });
    var rgba = function (c, a) { return "rgba(" + c.join(",") + "," + a.toFixed(3) + ")"; };
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var arrive = $("arrive");
    if (arrive) {
        arrive.style.background = "radial-gradient(circle at 70% 40%, " + rgba(LT, 1) + ", " + rgba(C, 1) + " 60%, #06080C)";
        requestAnimationFrame(function () { arrive.classList.add("go"); });
        addEventListener("pageshow", function (e) { if (e.persisted) arrive.classList.add("go"); });
    }
    var cv = $("beam");
    if (!cv) { // the film page draws its own sky (evening.js); here only the glass and the slider
        if (window.WebGlass) {
            document.querySelectorAll(".pbar .pill").forEach(function (p) { try { WebGlass.attach(p, { route: "C", frost: 10 }); } catch (e) {} });
            try { WebGlass.attach($("pdock"), { route: "C", frost: 12 }); } catch (e) {}
        }
        var ba0 = $("ba");
        if (ba0) { var rg0 = ba0.querySelector("input"); rg0.addEventListener("input", function () { ba0.style.setProperty("--p", rg0.value + "%"); }); }
        return;
    }
    var phone = document.querySelector(".ph-phone .screen");
    var W, H, d, t0 = performance.now(), running = false, panes = [];
    function size() {
        W = cv.offsetWidth; H = cv.offsetHeight; d = Math.min(2, devicePixelRatio || 1);
        cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    }
    function band(g, p, q, w0, w1, fill) {
        var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        g.beginPath(); g.moveTo(p[0] + nx * w0 / 2, p[1] + ny * w0 / 2); g.lineTo(q[0] + nx * w1 / 2, q[1] + ny * w1 / 2);
        g.lineTo(q[0] - nx * w1 / 2, q[1] - ny * w1 / 2); g.lineTo(p[0] - nx * w0 / 2, p[1] - ny * w0 / 2); g.closePath(); g.fillStyle = fill; g.fill();
    }
    function draw(t) {
        var g = cv.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = "source-over";
        var b = cv.getBoundingClientRect(), r = phone.getBoundingClientRect();
        var q = [r.left - b.left + r.width / 2, r.top - b.top + r.height * 0.42], src = W <= 600 ? [W + 30, r.top - b.top - 40] : [q[0] - W * 0.12, -40];
        var sky = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], Math.max(W, H)); sky.addColorStop(0, "#111C2B"); sky.addColorStop(1, "#06080C");
        g.fillStyle = sky; g.fillRect(0, 0, W, H);
        for (var j = 0; j < 80; j++) {
            var hx = Math.abs(Math.sin(j * 127.1) * 43758.5) % 1, hy = Math.abs(Math.sin(j * 311.7) * 24634.6) % 1, hz = Math.abs(Math.sin(j * 74.7) * 9631.2) % 1;
            g.fillStyle = "rgba(235,240,255," + ((0.1 + 0.4 * hz) * (0.8 + 0.2 * Math.sin(t * (0.6 + hz) + j))).toFixed(3) + ")";
            g.beginPath(); g.arc(hx * W, hy * H, 0.4 + hz * 0.9, 0, 6.2832); g.fill();
        }
        g.globalCompositeOperation = "lighter";
        var s = 0.92 + 0.08 * Math.sin(t * 1.3), w = r.width;
        band(g, src, q, 6, w * 2.6, rgba(C, 0.07 * s));
        band(g, src, q, 3, w * 1.1, rgba(LT, 0.16 * s));
        band(g, src, q, 1.5, 4, rgba(LT, 0.9 * s));
        var R = w * 1.6, pool = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], R);
        pool.addColorStop(0, rgba(LT, 0.45)); pool.addColorStop(1, rgba(C, 0));
        g.fillStyle = pool; g.beginPath(); g.arc(q[0], q[1], R, 0, 6.2832); g.fill();
        panes.forEach(function (p) { p.render(); });
    }
    function tick() { if (!running) return; requestAnimationFrame(tick); draw((performance.now() - t0) / 1000); }
    size(); draw(0); cv.classList.add("on");
    var live = !reduced && !(navigator.connection && navigator.connection.saveData);
    if (window.WebGlass && window.Optics) {
        var opts = { material: "crown", sun: { azimuth: 300, elevation: 28 }, saturate: 1.2, backdrop: cv, live: live };
        document.querySelectorAll(".phero .pill").forEach(function (p) { try { panes.push(WebGlass.attach(p, Object.assign({ bevel: 9, thickness: 14 }, opts))); } catch (e) {} });
        try { panes.push(WebGlass.attach($("pfacts"), Object.assign({ bevel: 14, thickness: 22, frost: 8 }, opts))); } catch (e) {}
        try { WebGlass.attach($("pdock"), { route: "C", frost: 12 }); } catch (e) {}
    }
    if (live) new IntersectionObserver(function (es) { var on = es[0].isIntersecting; if (on && !running) { running = true; requestAnimationFrame(tick); } else if (!on) running = false; }).observe($("top"));
    var rw = innerWidth; addEventListener("resize", function () { if (innerWidth === rw) return; rw = innerWidth; size(); draw((performance.now() - t0) / 1000); });
    var ba = $("ba"); // before and after: the range sets how much of "before" shows
    if (ba) { var rg = ba.querySelector("input"); rg.addEventListener("input", function () { ba.style.setProperty("--p", rg.value + "%"); }); }
    if (live && "IntersectionObserver" in window) { // the real recordings play while in view
        var vio = new IntersectionObserver(function (es) {
            es.forEach(function (e) { var v = e.target; if (e.isIntersecting) { v.preload = "auto"; var p = v.play(); if (p && p.catch) p.catch(function () {}); } else v.pause(); });
        }, { threshold: 0.5 });
        document.querySelectorAll("video[data-loop]").forEach(function (v) { vio.observe(v); });
    }
})();
