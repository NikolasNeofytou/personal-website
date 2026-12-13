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
        if (window.__lightApp) window.__lightApp(i);
        var a = APPS[i]; label.textContent = "";
        var b = document.createElement("b"); b.textContent = a[0]; if (i === 5) b.lang = "el";
        label.appendChild(b); label.appendChild(document.createTextNode(" · " + a[1] + " · " + a[2]));
    }

    // ---------------------------------------------------------------- one light, seven projects
    // A beam of sun from the upper left enters a flint-glass prism and leaves as seven beams, one in each app's
    // own colour, each landing on that app's icon in the dock. The beam on the app under the lens burns brightest.
    // The prism is real glass (webglass.js over this canvas, so its edges refract and split what is behind them);
    // the beams are drawn here. One craft, split into seven things that work.
    var heroMap = $("heroMap"), contactMap = $("contactMap"), prismEl = $("prism");
    var AC = [[31, 138, 143], [30, 110, 154], [194, 90, 60], [142, 42, 46], [194, 54, 122], [199, 96, 58], [184, 147, 58]];
    var panes = [], lensGlass = null, prismGlass = null;
    var rgba = function (c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a.toFixed(3) + ")"; };
    var lerp = function (a, b, u) { return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
    var current = 0, glow = AC.map(function (_, i) { return i === 0 ? 1 : 0; }); // how lit each beam is, eased

    // a soft-edged band from p to q, w0 wide at p and w1 at q, filled with `fill` (a colour or gradient)
    function band(g, p, q, w0, w1, fill) {
        var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        g.beginPath();
        g.moveTo(p[0] + nx * w0 / 2, p[1] + ny * w0 / 2); g.lineTo(q[0] + nx * w1 / 2, q[1] + ny * w1 / 2);
        g.lineTo(q[0] - nx * w1 / 2, q[1] - ny * w1 / 2); g.lineTo(p[0] - nx * w0 / 2, p[1] - ny * w0 / 2);
        g.closePath(); g.fillStyle = fill; g.fill();
    }
    function prismPath(S, r) { // an upright triangle of side S in its own box, corners rounded by r
        var h = S * 0.866, P = [[S / 2, 0], [S, h], [0, h]], d = "";
        for (var i = 0; i < 3; i++) {
            var a = P[(i + 2) % 3], b = P[i], c = P[(i + 1) % 3];
            var u = lerp(b, a, r / S), v = lerp(b, c, r / S);
            d += (i ? "L" : "M") + u[0].toFixed(1) + " " + u[1].toFixed(1) + "Q" + b[0].toFixed(1) + " " + b[1].toFixed(1) + " " + v[0].toFixed(1) + " " + v[1].toFixed(1);
        }
        return d + "Z";
    }

    function Light(cv) {
        var self = {};
        self.size = function () {
            var W = cv.offsetWidth, H = cv.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
            cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
            self.W = W; self.H = H; self.dpr = dpr;
            var box = cv.getBoundingClientRect(), phone = W <= 600;
            self.ic = Array.prototype.map.call(document.querySelectorAll("#icons img"), function (im) {
                var r = im.getBoundingClientRect(); return [r.left - box.left + r.width / 2, r.top - box.top + r.height / 2, r.width];
            });
            var top = phone ? 78 : 96, dockTop = self.ic.length ? self.ic[0][1] - 38 : H - 98;
            var S = phone ? Math.min(150, W * 0.38) : Math.min(230, (dockTop - top) * 0.5);
            var cx = phone ? W * 0.58 : W * 0.5, ay = top + (phone ? 22 : 16), by = ay + S * 0.866;
            self.S = S; self.A = [cx, ay]; self.Bl = [cx - S / 2, by]; self.Br = [cx + S / 2, by];
            self.E = lerp(self.A, self.Bl, 0.56); // where the sun enters the left face
            var ang = phone ? 0.42 : 0.3; // its slope, falling from the upper left
            self.src = [-60, self.E[1] - (self.E[0] + 60) * Math.tan(ang)];
            self.X = AC.map(function (_, i) { return lerp(self.Bl, self.Br, 0.26 + i * 0.08); });
            if (prismEl) {
                prismEl.style.left = (cx - S / 2) + "px"; prismEl.style.top = ay + "px";
                prismEl.style.width = S + "px"; prismEl.style.height = Math.ceil(S * 0.866) + "px";
                self.path = prismPath(S, S * 0.07); prismEl.style.clipPath = 'path("' + self.path + '")';
            }
        };
        self.draw = function (t) {
            var g = cv.getContext("2d"), d = self.dpr, W = self.W, H = self.H, S = self.S, phone = W <= 600;
            g.setTransform(d, 0, 0, d, 0, 0);
            // the room: P4's cream, a shade deeper towards the dock so the light can read on it
            var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#F2EDE2"); bg.addColorStop(1, "#E6DFCF");
            g.fillStyle = bg; g.fillRect(0, 0, W, H);
            var sun = g.createRadialGradient(0, 0, 0, 0, 0, Math.max(W, H) * 0.7);
            sun.addColorStop(0, "rgba(255,250,232,.85)"); sun.addColorStop(1, "rgba(255,250,232,0)");
            g.fillStyle = sun; g.fillRect(0, 0, W, H);
            // the sun's beam, breathing a little
            var bw = S * 0.17, br = 0.9 + 0.06 * Math.sin(t * 0.9);
            band(g, self.src, self.E, bw * 2.4, bw * 1.8, "rgba(255,251,238," + (0.22 * br).toFixed(3) + ")");
            band(g, self.src, self.E, bw, bw * 0.85, "rgba(255,253,246," + (0.92 * br).toFixed(3) + ")");
            // inside the glass: the white light opening into its seven colours
            for (var i = 0; i < 7; i++) {
                var gi = g.createLinearGradient(self.E[0], self.E[1], self.X[i][0], self.X[i][1]);
                gi.addColorStop(0, "rgba(255,253,246,.55)"); gi.addColorStop(1, rgba(AC[i], 0.35 + 0.35 * glow[i]));
                band(g, self.E, self.X[i], bw * 0.5, S * 0.07, gi);
            }
            // out of the base, down to the dock: one beam for each app, onto its icon
            var ic = self.ic;
            for (i = 0; i < 7 && ic[i]; i++) {
                var k = glow[i], c = AC[i], p = self.X[i], q = [ic[i][0], ic[i][1]];
                var shimmer = 0.92 + 0.08 * Math.sin(t * 1.7 + i * 1.3);
                var w1 = ic[i][2] * (0.5 + 0.6 * k);
                var go = g.createLinearGradient(p[0], p[1], q[0], q[1]);
                go.addColorStop(0, rgba(c, (0.34 + 0.6 * k) * shimmer)); go.addColorStop(1, rgba(c, (0.1 + 0.62 * k) * shimmer));
                band(g, p, q, S * 0.075, w1 * 2.2, rgba(c, 0.025 + 0.13 * k)); // its halo
                band(g, p, q, S * 0.06, w1, go);
                if (k > 0.02) { // a thin white core in the lit one
                    band(g, p, q, S * 0.02, w1 * 0.28, "rgba(255,253,246," + (0.7 * k * shimmer).toFixed(3) + ")");
                }
                // where it lands: a pool of its colour on the dock, behind the icon
                var R = ic[i][2] * (0.9 + 1.1 * k), pool = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], R);
                pool.addColorStop(0, rgba(c, 0.25 + 0.5 * k)); pool.addColorStop(1, rgba(c, 0));
                g.fillStyle = pool; g.beginPath(); g.arc(q[0], q[1], R, 0, 6.2832); g.fill();
                // motes turning in the light, mostly in the lit beam
                var n = k > 0.5 ? 6 : 2;
                for (var m = 0; m < n; m++) {
                    var u = ((m * 0.377 + i * 0.13 + t * (0.03 + 0.01 * (m % 3))) % 1), s = Math.sin(t * 0.8 + m * 2.1 + i);
                    var at = lerp(p, q, u), wn = (S * 0.06 + (w1 - S * 0.06) * u) * 0.35 * s;
                    var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy);
                    g.fillStyle = "rgba(255,255,250," + ((0.25 + 0.55 * k) * Math.sin(Math.PI * u)).toFixed(3) + ")";
                    g.beginPath(); g.arc(at[0] - dy / L * wn, at[1] + dx / L * wn, phone ? 1.3 : 1.6, 0, 6.2832); g.fill();
                }
            }
            // the prism's body, faint, under the real glass (and the whole prism where there is no WebGL)
            g.beginPath(); g.moveTo(self.A[0], self.A[1]); g.lineTo(self.Br[0], self.Br[1]); g.lineTo(self.Bl[0], self.Bl[1]); g.closePath();
            g.fillStyle = hasGlass ? "rgba(255,255,255,.18)" : "rgba(236,242,247,.55)"; g.fill();
            if (!hasGlass) { g.strokeStyle = "rgba(255,255,255,.95)"; g.lineWidth = 3; g.stroke(); g.strokeStyle = "rgba(13,94,175,.3)"; g.lineWidth = 1; g.stroke(); }
        };
        self.size();
        return self;
    }

    // the contact section: the card is the prism; the sun comes in from the left and leaves as seven beams
    function drawContact(cv, card) {
        var W = cv.offsetWidth, H = cv.offsetHeight, d = Math.min(2, window.devicePixelRatio || 1);
        cv.width = Math.round(W * d); cv.height = Math.round(H * d);
        var g = cv.getContext("2d"), b = cv.getBoundingClientRect(), r = card.getBoundingClientRect();
        g.setTransform(d, 0, 0, d, 0, 0);
        g.fillStyle = "#F2EDE2"; g.fillRect(0, 0, W, H);
        var cx = r.left - b.left + r.width * 0.45, cy = r.top - b.top + r.height * 0.5;
        band(g, [-40, cy - (cx + 40) * 0.6], [cx, cy], 18, 30, "rgba(255,253,246,.95)");
        for (var i = 0; i < 7; i++) {
            var tx = W * (0.3 + i * 0.13), q = [tx, H + 20];
            var gr = g.createLinearGradient(cx, cy, q[0], q[1]); gr.addColorStop(0, rgba(AC[i], 0.55)); gr.addColorStop(1, rgba(AC[i], 0.3));
            band(g, [cx, cy], q, 10, 60, gr);
        }
    }

    var light = null, t0 = performance.now(), last = 0, running = false, live = !reduced && !saveData;
    function now() { return (performance.now() - t0) / 1000; }
    function paint(t, ease) {
        for (var i = 0; i < 7; i++) { var want = i === current ? 1 : 0; glow[i] = ease ? glow[i] + (want - glow[i]) * 0.14 : want; }
        light.draw(t);
        panes.forEach(function (p) { p.render(); });
    }
    function tick(ts) {
        if (!running) return;
        requestAnimationFrame(tick);
        if (ts - last < 33) return; // 30 frames a second
        last = ts; paint(now(), true);
    }
    window.__lightApp = function (i) { current = i; if (!live && light) paint(4, false); };
    function start() {
        light = Light(heroMap); paint(live ? 0 : 4, false); heroMap.classList.add("on");
        document.querySelectorAll(".bar .pill").forEach(function (p) { panes.push(glass(p, { backdrop: heroMap, live: live, bevel: 9, thickness: 14 })); });
        if (prismEl) {
            prismEl.classList.add("on");
            prismGlass = glass(prismEl, { backdrop: heroMap, live: live, material: "flint", path: light.path, bevel: light.S * 0.2, thickness: light.S * 0.45, saturate: 1.1 });
            panes.push(prismGlass);
        }
        panes.push(glass($("dock"), { backdrop: heroMap, live: live, bevel: 20, thickness: 30 }));
        if (hasMotion) { lensGlass = glass($("lens"), { backdrop: heroMap, live: live, bevel: 24, thickness: 40 }); panes.push(lensGlass); }
        panes = panes.filter(Boolean);
        if (live) new IntersectionObserver(function (es) { var on = es[0].isIntersecting; if (on && !running) { running = true; requestAnimationFrame(tick); } else if (!on) running = false; }).observe($("top"));
        var card = document.querySelector(".contact-card"), cg = null, contact = function () { drawContact(contactMap, card); if (cg) cg.render(); else cg = glass(card, { backdrop: contactMap, bevel: 16, thickness: 26, frost: 6 }); };
        var seen = false;
        new IntersectionObserver(function (es) { if (!seen && es[0].isIntersecting) { seen = true; contact(); } }, { rootMargin: "300px" }).observe(contactMap);
        var rw = innerWidth;
        addEventListener("resize", function () {
            if (innerWidth === rw) return; rw = innerWidth; light.size();
            if (prismGlass) { prismGlass.update({ path: light.path, bevel: light.S * 0.2, thickness: light.S * 0.45 }); prismEl.style.clipPath = 'path("' + light.path + '")'; }
            paint(now(), false); if (seen) contact();
        });
    }
    if (hasGlass) start();
    else if (heroMap.getContext) { light = Light(heroMap); paint(4, false); heroMap.classList.add("on"); }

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
