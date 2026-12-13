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
        if (window.__scopeApp) window.__scopeApp(i);
        var a = APPS[i]; label.textContent = "";
        var b = document.createElement("b"); b.textContent = a[0]; if (i === 5) b.lang = "el";
        label.appendChild(b); label.appendChild(document.createTextNode(" · " + a[1] + " · " + a[2]));
    }

    // ---------------------------------------------------------------- the oscilloscope behind the glass
    // A scope's graticule in P4's ink on cream, and on it the signal of the app the lens is on: each app drawn as
    // the signal it is made of. The trace sweeps, leaves an afterglow, and changes shape when the lens moves.
    var heroMap = $("heroMap"), contactMap = $("contactMap");
    var INK = "29,34,40", BLUE = "13,94,175", GROUND = "#F4F0E6";
    var panes = [], lensGlass = null;
    var tri = function (x) { return 2 * Math.abs(2 * (x - Math.floor(x + 0.5))) - 1; };
    var frac = function (x) { return x - Math.floor(x); };
    // each signal: f(x, t) in −1…1 across ten divisions (x 0…1), its readout and its timebase
    var SIG = [
        { ch: "Cinna · the live feed, a pulse every 15 s", tb: "5 s/div", f: function (x, t) { var p = frac(x * 50 / 15 - t * 0.35); return p < 0.05 ? 0.85 * Math.sin(Math.PI * p / 0.05) : -0.55 + 0.012 * Math.sin(x * 90 - t * 3); } },
        { ch: "Ludi · a pitch's hours, booked and free", tb: "1 h/div", f: function (x, t) { var h = Math.floor(x * 10 + t * 0.25); var booked = [1, 1, 0, 1, 1, 1, 0, 0, 1, 1, 1, 0][((h % 12) + 12) % 12]; return booked ? 0.6 : -0.6; } },
        { ch: "Augur · the relay switching, on the GNSS second", tb: "200 ms/div", f: function (x, t) { var s = x * 6 + t * 0.5, tick = frac(s) < 0.012 ? 0.95 : 0; var relay = frac(s / 2.5 + 0.2) < 0.45 ? 0.35 : -0.55; return Math.max(relay, tick); } },
        { ch: "Aristophanes · a line spoken in rehearsal", tb: "100 ms/div", f: function (x, t) { var u = x * 10 + t * 0.6, w = frac(u / 3.3); var env = Math.exp(-4 * w) * (0.5 + 0.5 * Math.sin(u * 1.7)); return env * Math.sin(u * 38 + Math.sin(u * 5) * 2); } },
        { ch: "Wiseprint · a price stepping with the quantity", tb: "100 copies/div", f: function (x, t) { var q = x; var steps = [0.85, 0.5, 0.2, -0.05, -0.25, -0.4, -0.5]; return steps[Math.min(6, Math.floor(q * 7))] ; } },
        { ch: "Ρίζα · one root and its harmonics", tb: "2 ms/div", f: function (x, t) { var u = (x * 4 + t * 0.4) * 2 * Math.PI; return 0.5 * Math.sin(u) + 0.22 * Math.sin(2 * u + 0.4) + 0.14 * Math.sin(3 * u + 1.1) + 0.09 * Math.sin(5 * u + 2.0); } },
        { ch: "Gorgias · one tap a paragraph, a Sunday's Liturgy", tb: "1 min/div", f: function (x, t) { var u = x * 10 * 1.4 + t * 0.5, k = Math.floor(u), p = u - k, gap = 0.18 + 0.7 * frac(Math.sin(k * 12.9898) * 43758.5); return p < 0.04 && gap > 0.3 ? 0.9 * (1 - p / 0.04) : -0.5 + 0.02 * Math.sin(u * 40); } }
    ];
    var current = 0, shown = 0, morph = 1; // the app on the scope, and how far its trace has taken over from the last one

    function Scope(cv) {
        var self = { cv: cv };
        self.size = function () {
            var W = cv.offsetWidth, H = cv.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
            cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
            self.W = W; self.H = H; self.dpr = dpr;
            // the graticule: ten by eight, inside the hero's free space (under the bar, above the dock)
            var phone = W <= 600, top = phone ? 76 : 92, bottom = H - (phone ? 120 : 132);
            var gh = bottom - top, gw = Math.min(W - (phone ? 28 : 120), gh * 10 / 8 * (phone ? 1.6 : 1.25));
            self.R = { x: (W - gw) / 2, y: top, w: gw, h: gh };
        };
        self.draw = function (t, app, prev, k) {
            var g = cv.getContext("2d"), R = self.R, d = self.dpr;
            g.setTransform(d, 0, 0, d, 0, 0);
            g.fillStyle = GROUND; g.fillRect(0, 0, self.W, self.H);
            g.lineWidth = 1;
            for (var i = 0; i <= 10; i++) { g.strokeStyle = "rgba(" + INK + "," + (i === 5 ? 0.3 : 0.13) + ")"; g.beginPath(); g.moveTo(R.x + i * R.w / 10, R.y); g.lineTo(R.x + i * R.w / 10, R.y + R.h); g.stroke(); }
            for (i = 0; i <= 8; i++) { g.strokeStyle = "rgba(" + INK + "," + (i === 4 ? 0.3 : 0.13) + ")"; g.beginPath(); g.moveTo(R.x, R.y + i * R.h / 8); g.lineTo(R.x + R.w, R.y + i * R.h / 8); g.stroke(); }
            g.strokeStyle = "rgba(" + INK + ",.3)";
            for (i = 0; i <= 50; i++) { var tx = R.x + i * R.w / 50; g.beginPath(); g.moveTo(tx, R.y + R.h / 2 - 3); g.lineTo(tx, R.y + R.h / 2 + 3); g.stroke(); }
            var A = SIG[app], P = SIG[prev];
            var trace = function (tt, alpha, w) {
                g.beginPath();
                for (var px = 0; px <= R.w; px += 1.5) {
                    var x = px / R.w, v = A.f(x, tt) * k + P.f(x, tt) * (1 - k), y = R.y + R.h / 2 - v * R.h * 0.4;
                    if (px) g.lineTo(R.x + px, y); else g.moveTo(R.x + px, y);
                }
                g.strokeStyle = "rgba(" + BLUE + "," + alpha + ")"; g.lineWidth = w; g.lineJoin = "round"; g.stroke();
            };
            trace(t - 0.24, 0.08, 6); trace(t - 0.12, 0.16, 4.5); trace(t, 1, 2.6);
            g.fillStyle = "rgba(" + INK + ",.72)"; g.font = "500 " + (self.W <= 600 ? 11 : 12.5) + "px Commissioner, system-ui, sans-serif";
            g.textBaseline = "top"; g.fillText("CH1  " + A.ch, R.x, R.y + R.h + 8);
            g.textAlign = "right"; g.fillText(A.tb, R.x + R.w, R.y + R.h + 8); g.textAlign = "left";
        };
        self.size();
        return self;
    }

    var scope = null, contact = null, t0 = performance.now(), last = 0, running = false, live = !reduced && !saveData;
    function now() { return (performance.now() - t0) / 1000; }
    function paint(t) {
        if (current !== shown) { if (morph >= 1) morph = 0; }
        scope.draw(t, current, shown, morph);
        if (morph < 1) { morph = Math.min(1, morph + 0.12); if (morph >= 1) shown = current; }
        panes.forEach(function (p) { p.render(); });
    }
    function tick(ts) {
        if (!running) return;
        requestAnimationFrame(tick);
        if (ts - last < 33) return; // 30 frames a second
        last = ts; paint(now());
    }
    window.__scopeApp = function (i) { current = i; if (!live) { shown = current; morph = 1; paint(4); } };
    function start() {
        scope = Scope(heroMap); scope.draw(live ? 0 : 4, 0, 0, 1); heroMap.classList.add("on");
        document.querySelectorAll(".bar .pill").forEach(function (p) { panes.push(glass(p, { backdrop: heroMap, live: live, bevel: 9, thickness: 14 })); });
        panes.push(glass($("dock"), { backdrop: heroMap, live: live, bevel: 20, thickness: 30 }));
        if (hasMotion) { lensGlass = glass($("lens"), { backdrop: heroMap, live: live, bevel: 24, thickness: 40 }); panes.push(lensGlass); }
        panes = panes.filter(Boolean);
        if (live) new IntersectionObserver(function (es) { var on = es[0].isIntersecting; if (on && !running) { running = true; requestAnimationFrame(tick); } else if (!on) running = false; }).observe($("top"));
        var cg = null, drawContact = function () { contact = contact || Scope(contactMap); contact.draw(4, 0, 0, 1); if (cg) cg.render(); else cg = glass(document.querySelector(".contact-card"), { backdrop: contactMap, bevel: 16, thickness: 26, frost: 6 }); };
        var seen = false;
        new IntersectionObserver(function (es) { if (!seen && es[0].isIntersecting) { seen = true; drawContact(); } }, { rootMargin: "300px" }).observe(contactMap);
        var rw = innerWidth;
        addEventListener("resize", function () { if (innerWidth === rw) return; rw = innerWidth; scope.size(); paint(now()); if (contact) { contact.size(); drawContact(); } });
    }
    if (hasGlass) start();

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
