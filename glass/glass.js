// /glass/: the glass and the motion. The glass is tools/lib/webglass.js from Apelles (vendored in lib/):
// a pane over a known picture is drawn in WebGL from that picture, refracted at its bevel by Snell's law with
// crown glass's index at red, green and blue, under one fixed sun from the upper left. The motion is
// webmotion.js: closed-form springs, the lens stretching with its speed and keeping its area.
// Without JavaScript the page is whole: the panes keep their CSS frost, the icons are links, nothing moves.
// Under reduced motion or Save-Data nothing springs; under reduced transparency the panes go opaque.
(function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); };
    var SUN = { azimuth: 300, elevation: 28 }; // the painting's own late sun, from the upper left
    var APPS = [
        ["Cinna", "Live bus map", "Live"],
        ["Ludi", "Pitch booking", "Beta"],
        ["Augur", "Relay board", "On the bench"],
        ["Aristophanes", "Theatre company", "In use"],
        ["Wiseprint", "Print shop pricing", "In use"],
        ["Ρίζα", "Greek dictionary", "Live"],
        ["Gorgias", "Sunday Liturgy", "In build"]
    ];
    var hasMotion = !!window.Motion, hasGlass = !!(window.WebGlass && window.Optics);
    var reduced = hasMotion ? Motion.reduced() : true;
    var saveData = !!(navigator.connection && navigator.connection.saveData);
    if (!hasGlass) document.documentElement.classList.add("no-glass");

    function glass(el, opts) {
        if (!hasGlass || !el) return null;
        try { return WebGlass.attach(el, Object.assign({ material: "crown", sun: SUN, saturate: 1.25 }, opts)); }
        catch (e) { return null; }
    }
    function ready(img, fn) {
        if (img.complete && img.naturalWidth) return fn();
        img.addEventListener("load", fn, { once: true });
    }

    // ---------------------------------------------------------------- the label under the hero
    var label = $("label");
    function setLabel(i) {
        var a = APPS[i]; label.textContent = "";
        var b = document.createElement("b"); b.textContent = a[0]; if (i === 5) b.lang = "el";
        label.appendChild(b); label.appendChild(document.createTextNode(" · " + a[1] + " · " + a[2]));
    }

    // ---------------------------------------------------------------- Cinna's recorded hour, behind the glass
    // The streets, routes and buses of Mon 26 Oct 2026 (positions every 3 s from the national feed), as /v2/ uses them.
    // The world is drawn once per size; each frame copies it and draws the buses where they were at that second.
    var heroImg = $("heroImg"), heroMap = $("heroMap"), contactMap = $("contactMap");
    var INK = "29,34,40", BLUE = "13,94,175", GROUND = "#F4F0E6";
    var D = null, worldC = null, panes = [], lensGlass = null;
    function cam(W, H, phone) {
        // centred on the 400's stretch toward Apolloneio Hospital, wide enough to show the city's web of routes
        var s = phone ? Math.max(W / 6200, H / 9800) : Math.max(W / 11500, H / 8200);
        return { s: s, tx: W * (phone ? 0.52 : 0.56) + 3600 * s, ty: H * (phone ? 0.44 : 0.48) - 1500 * s };
    }
    function drawWorld(W, H, dpr, C) {
        var c = document.createElement("canvas"); c.width = W * dpr; c.height = H * dpr;
        var g = c.getContext("2d"); g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.fillStyle = GROUND; g.fillRect(0, 0, W, H);
        g.lineCap = g.lineJoin = "round";
        var P = function (x, y) { return [C.tx + C.s * x, C.ty + C.s * y]; };
        var poly = function (lines, close) { g.beginPath(); lines.forEach(function (l) { var p = P(l[0], l[1]); g.moveTo(p[0], p[1]); for (var i = 2; i < l.length; i += 2) { p = P(l[i], l[i + 1]); g.lineTo(p[0], p[1]); } if (close) g.closePath(); }); };
        var L = D.layers;
        poly(L.parks, true); g.fillStyle = "#E7E2D2"; g.fill();
        poly(L.river); g.strokeStyle = "rgba(120,150,175,.55)"; g.lineWidth = 1.6; g.stroke();
        [["secondary", 0.13, 0.8], ["primary", 0.22, 1.1], ["trunk", 0.38, 1.9]].forEach(function (r) { poly(L[r[0]]); g.strokeStyle = "rgba(" + INK + "," + r[1] + ")"; g.lineWidth = r[2]; g.stroke(); });
        poly(L.walls, true); g.fillStyle = "rgba(" + INK + ",.04)"; g.fill(); g.strokeStyle = "rgba(" + INK + ",.55)"; g.lineWidth = 1.3; g.stroke();
        poly(D.routes); g.strokeStyle = "rgba(" + BLUE + ",.28)"; g.lineWidth = 1.3; g.stroke();
        poly([D.heroRoute]); g.strokeStyle = "rgba(" + BLUE + ",.85)"; g.lineWidth = 3; g.stroke();
        return c;
    }
    function at(track, T) {
        var k = (T - D.t0) / D.step, n = track.length / 2, i0 = Math.max(0, Math.min(n - 1, Math.floor(k))), i1 = Math.min(i0 + 1, n - 1), u = Math.max(0, Math.min(1, k - i0));
        var x0 = track[2 * i0], x1 = track[2 * i1]; if (x0 == null || x1 == null) return null;
        return [x0 + (x1 - x0) * u, track[2 * i0 + 1] + (track[2 * i1 + 1] - track[2 * i0 + 1]) * u];
    }
    var SPAN = 105, SPEED = 3; // seconds of the recording, and how much faster than life it runs
    function frame(cv, W, H, dpr, C, world, T) {
        var g = cv.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(world, 0, 0); g.setTransform(dpr, 0, 0, dpr, 0, 0);
        var P = function (q) { return [C.tx + C.s * q[0], C.ty + C.s * q[1]]; };
        g.fillStyle = "rgb(" + BLUE + ")";
        D.buses.forEach(function (tr) { var q = at(tr, T); if (!q) return; var p = P(q); g.beginPath(); g.arc(p[0], p[1], 3.4, 0, 6.2832); g.fill(); });
        var st = P(D.stop.at); g.beginPath(); g.arc(st[0], st[1], 6.5, 0, 6.2832); g.fillStyle = GROUND; g.fill(); g.lineWidth = 2.4; g.strokeStyle = "rgb(" + INK + ")"; g.stroke();
        var h = at(D.hero.track, T); if (h) { var p = P(h); g.beginPath(); g.arc(p[0], p[1], 15, 0, 6.2832); g.fillStyle = "rgba(" + BLUE + ",.16)"; g.fill(); g.beginPath(); g.arc(p[0], p[1], 7.5, 0, 6.2832); g.fillStyle = "rgb(" + BLUE + ")"; g.fill(); g.lineWidth = 2.6; g.strokeStyle = GROUND; g.stroke(); }
    }
    var clock = function (T) { var t = Math.round(T); return [Math.floor(t / 3600), Math.floor(t % 3600 / 60), t % 60].map(function (v) { return String(v).padStart(2, "0"); }).join(":"); };
    function setupMap(cv, live) {
        var W = cv.offsetWidth, H = cv.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1), phone = innerWidth <= 600;
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        var C = cam(W, H, phone), world = drawWorld(W, H, dpr, C);
        return { cv: cv, W: W, H: H, dpr: dpr, C: C, world: world };
    }
    var M = null, MC = null, t0 = 0, last = 0, heroVisible = true, running = false;
    function tick(now) {
        if (!running) return;
        requestAnimationFrame(tick);
        if (now - last < 33) return; // 30 frames a second is plenty for buses
        last = now;
        var T = D.t0 + (((now - t0) / 1000 * SPEED) % SPAN);
        frame(M.cv, M.W, M.H, M.dpr, M.C, M.world, T);
        $("mapNote").textContent = D.date + " · " + clock(T) + " · ×" + SPEED;
        panes.forEach(function (p) { p.render(); });
    }
    function startMap() {
        M = setupMap(heroMap);
        var T0 = D.t0 + 30;
        frame(M.cv, M.W, M.H, M.dpr, M.C, M.world, T0);
        $("mapNote").textContent = D.date + " · " + clock(T0);
        heroMap.classList.add("on");
        var live = !reduced && !saveData;
        document.querySelectorAll(".bar .pill").forEach(function (p) { panes.push(glass(p, { backdrop: heroMap, live: live, bevel: 9, thickness: 14 })); });
        panes.push(glass($("dock"), { backdrop: heroMap, live: live, bevel: 20, thickness: 30 }));
        if (hasMotion) { lensGlass = glass($("lens"), { backdrop: heroMap, live: live, bevel: 24, thickness: 40 }); panes.push(lensGlass); }
        panes = panes.filter(Boolean);
        if (live) {
            new IntersectionObserver(function (es) { heroVisible = es[0].isIntersecting; if (heroVisible && !running) { running = true; t0 = performance.now() - 30000 / SPEED; requestAnimationFrame(tick); } else if (!heroVisible) running = false; }).observe($("top"));
        }
        // the contact card sits over a still of the same morning, a little later
        var once = false;
        new IntersectionObserver(function (es) {
            if (once || !es[0].isIntersecting) return; once = true;
            MC = setupMap(contactMap);
            frame(MC.cv, MC.W, MC.H, MC.dpr, MC.C, MC.world, D.t0 + 80);
            glass(document.querySelector(".contact-card"), { backdrop: contactMap, bevel: 16, thickness: 26, frost: 6 });
        }, { rootMargin: "300px" }).observe(contactMap);
        var rw = innerWidth;
        addEventListener("resize", function () { if (innerWidth === rw) return; rw = innerWidth; M = setupMap(heroMap); frame(M.cv, M.W, M.H, M.dpr, M.C, M.world, D.t0 + 30); panes.forEach(function (p) { p.render(); }); });
    }
    if (hasGlass) {
        fetch("../assets/v2/cinna-hour.json").then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); })
            .then(function (d) { D = d; startMap(); })
            .catch(function () { ready(heroImg, function () { glass($("dock"), { backdrop: heroImg, bevel: 20, thickness: 30 }); }); });
    }

    // the bookshelf's plate keeps its painting: there the painting is the subject
    var plateImg = $("plateImg");
    ready(plateImg, function () { glass(document.querySelector(".plaque"), { backdrop: plateImg, bevel: 14, thickness: 22, frost: 7 }); });

    // ---------------------------------------------------------------- the lens in the hero's dock
    var icons = Array.prototype.slice.call(document.querySelectorAll("#icons a"));
    var hero = null;
    if (hasMotion) {
        hero = Motion.lens($("lens"), icons, { onFrame: function () { if (lensGlass) lensGlass.render(); } });
        var aim = function (e) { var i = +e.currentTarget.dataset.app; if (hero.index !== i) { hero.go(i); setLabel(i); } };
        icons.forEach(function (a) { a.addEventListener("pointerenter", aim); a.addEventListener("focus", aim); });
        addEventListener("resize", function () { hero.go(hero.index); });
        // once, on arrival: the lens runs the length of the dock and comes home, so the reader sees it is alive
        if (!reduced) {
            setTimeout(function () {
                var seq = [6, 3, 0], k = 0;
                (function next() { if (k >= seq.length) return; var i = seq[k++]; setLabel(i); hero.go(i).finished.then(function () { setTimeout(next, 140); }); })();
            }, 900);
        }
    }
    // a carded app scrolls to its card; the rest open their case study as links
    icons.forEach(function (a) {
        a.addEventListener("click", function (e) {
            var h = a.getAttribute("href"); if (h.charAt(0) !== "#") return;
            var t = document.querySelector(h); if (!t) return;
            e.preventDefault();
            t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
            history.replaceState(null, "", h);
        });
    });

    // ---------------------------------------------------------------- the dock that follows, its lens on the app in view
    var follow = $("follow"), iconsF = $("iconsF");
    icons.forEach(function (a) {
        var li = document.createElement("li"), c = a.cloneNode(true);
        c.tabIndex = -1; c.querySelector("img").alt = "";
        li.appendChild(c); iconsF.appendChild(li);
    });
    var fIcons = Array.prototype.slice.call(iconsF.querySelectorAll("a"));
    fIcons.forEach(function (a) {
        a.addEventListener("click", function (e) {
            var h = a.getAttribute("href"); if (h.charAt(0) !== "#") return;
            e.preventDefault(); var t = document.querySelector(h);
            if (t) t.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        });
    });
    glass($("followGlass"), { route: "C", frost: 10, tint: "#F7F3EA", opaque: "#F7F3EA" });
    var fl = hasMotion ? Motion.lens($("lensF"), fIcons, { period: 0.5 }) : null;
    var show = function (on) {
        follow.classList.toggle("on", on); follow.setAttribute("aria-hidden", on ? "false" : "true");
        fIcons.forEach(function (a) { a.tabIndex = on ? 0 : -1; });
        if (on && fl) fl.go(fl.index);
    };
    var heroGone = false, footIn = false;
    new IntersectionObserver(function (es) { heroGone = !es[0].isIntersecting; show(heroGone && !footIn); }, { threshold: 0 }).observe($("top"));
    new IntersectionObserver(function (es) { footIn = es[0].isIntersecting; show(heroGone && !footIn); }, { threshold: 0.35 }).observe($("contact"));
    if (fl) {
        var inView = new IntersectionObserver(function (es) {
            es.forEach(function (e) { if (e.isIntersecting) fl.go(+e.target.dataset.app); });
        }, { rootMargin: "-45% 0px -45% 0px" });
        document.querySelectorAll(".app, .four li").forEach(function (el) { inView.observe(el); });
    }

    // ---------------------------------------------------------------- the real recordings play while in view
    if (!reduced && !saveData && "IntersectionObserver" in window) {
        var vio = new IntersectionObserver(function (es) {
            es.forEach(function (e) {
                var v = e.target;
                if (e.isIntersecting) { if (v.preload === "none") { v.preload = "auto"; } var p = v.play(); if (p && p.catch) p.catch(function () {}); }
                else v.pause();
            });
        }, { threshold: 0.6 });
        document.querySelectorAll("video[data-loop]").forEach(function (v) { vio.observe(v); });
    }
})();
