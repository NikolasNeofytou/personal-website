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

    // ---------------------------------------------------------------- what sits behind the glass
    // Two grounds, both from Apelles, both in P4's cream, ink and Athenian blue; the switch under the hero picks one
    // (#symbols or #trace) until he settles on it.
    //   symbols  the Populares card's laurel, torch and Phrygian cap: the card's own paths (ADR 0027), one even scale,
    //            in blue line, turning very slowly.
    //   trace    a circuit board: copper traces on a 45° grid with pads and vias, a part like Augur's relay module,
    //            and pulses of signal running down toward the dock.
    var heroMap = $("heroMap"), contactMap = $("contactMap");
    var INK = "29,34,40", BLUE = "13,94,175", COPPER = "168,98,48", GROUND = "#F4F0E6";
    var SYM = null, panes = [], lensGlass = null;
    var mode = function () { return location.hash === "#trace" ? "trace" : "symbols"; };

    function rng(seed) { var s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

    // ---- symbols
    function drawSymbols(g, W, H, t) {
        g.fillStyle = GROUND; g.fillRect(0, 0, W, H);
        if (!SYM) return;
        var u = Math.min(W, H * 0.9), a = t * 0.012;
        var put = function (name, x, y, size, rot, alpha) {
            g.save(); g.translate(x, y); g.rotate(rot); var k = size / 400; g.scale(k, k); g.translate(-512, -512);
            g.fillStyle = "rgba(" + BLUE + "," + alpha + ")"; g.fill(new Path2D(SYM[name].join("")), "evenodd"); g.restore();
        };
        if (W > 700) {
            put("laurel", W * 0.5, H * 0.42, u * 0.95, a, 0.82);
            put("torch", W * 0.14, H * 0.62, u * 0.62, -a * 0.8 - 0.12, 0.6);
            put("cap", W * 0.86, H * 0.6, u * 0.62, a * 0.6 + 0.1, 0.6);
        } else {
            put("laurel", W * 0.5, H * 0.34, W * 0.92, a, 0.82);
            put("torch", W * 0.14, H * 0.7, W * 0.5, -a * 0.8 - 0.12, 0.55);
            put("cap", W * 0.84, H * 0.72, W * 0.44, a * 0.6 + 0.1, 0.55);
        }
    }

    // ---- trace: routed once per size, pulses drawn per frame
    function routeBoard(W, H) {
        var r = rng(26102026), G = 22, nets = [], cols = Math.floor(W / G), rows = Math.ceil(H / G) + 2;
        var chip = W > 700 ? { w: 220, h: 130 } : { w: W * 0.26, h: W * 0.2 };
        chip.x = W > 700 ? W * 0.68 : W * 0.6; chip.y = H * 0.22;
        var n = Math.round(W / 26);
        for (var i = 0; i < n; i++) {
            var x = (1 + Math.floor(r() * (cols - 1))) * G, y = -G, pts = [[x, y]], dir = 0;
            while (y < H + G) {
                var run = (2 + Math.floor(r() * 6)) * G;
                if (dir === 0) { y += run; var turn = r(); dir = turn < 0.3 ? -1 : turn < 0.6 ? 1 : 0; }
                else { var d = Math.min(run, 4 * G), nx = x + dir * d; if (nx < G || nx > W - G) { dir = 0; continue; } x = nx; y += d; dir = 0; }
                pts.push([x, y]);
            }
            nets.push({ pts: pts, w: r() < 0.22 ? 5 : 2.6, blue: r() < 0.18, pads: pts.slice(1, -1).filter(function () { return r() < 0.3; }) });
        }
        nets.forEach(function (nt) { var L = 0; nt.len = [0]; for (var k = 1; k < nt.pts.length; k++) { L += Math.hypot(nt.pts[k][0] - nt.pts[k - 1][0], nt.pts[k][1] - nt.pts[k - 1][1]); nt.len.push(L); } nt.L = L; });
        var live = nets.filter(function (nt) { return nt.blue; }).slice(0, 4);
        if (!live.length) live = [nets[0]];
        return { nets: nets, chip: chip, live: live };
    }
    function drawBoard(g, W, H, B) {
        g.fillStyle = GROUND; g.fillRect(0, 0, W, H);
        g.lineCap = "round"; g.lineJoin = "round";
        B.nets.forEach(function (nt) {
            g.beginPath(); g.moveTo(nt.pts[0][0], nt.pts[0][1]); for (var k = 1; k < nt.pts.length; k++) g.lineTo(nt.pts[k][0], nt.pts[k][1]);
            g.strokeStyle = nt.blue ? "rgba(" + BLUE + ",.55)" : "rgba(" + COPPER + ",.5)"; g.lineWidth = nt.w; g.stroke();
            nt.pads.forEach(function (p) { g.beginPath(); g.arc(p[0], p[1], nt.w + 4, 0, 6.2832); g.fillStyle = GROUND; g.fill(); g.lineWidth = 2.6; g.strokeStyle = nt.blue ? "rgba(" + BLUE + ",.8)" : "rgba(" + COPPER + ",.75)"; g.stroke(); });
        });
        var c = B.chip, pins = Math.floor(c.w / 18);
        g.fillStyle = "rgb(" + INK + ")"; roundRect(g, c.x - c.w / 2, c.y - c.h / 2, c.w, c.h, 6); g.fill();
        for (var i = 0; i < pins; i++) { var px = c.x - c.w / 2 + 12 + i * ((c.w - 24) / (pins - 1)) - 4; g.fillStyle = "rgba(" + COPPER + ",.9)"; g.fillRect(px, c.y - c.h / 2 - 12, 8, 12); g.fillRect(px, c.y + c.h / 2, 8, 12); }
        g.beginPath(); g.arc(c.x - c.w / 2 + 16, c.y - c.h / 2 + 16, 4, 0, 6.2832); g.fillStyle = "rgba(244,240,230,.5)"; g.fill();
    }
    function roundRect(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
    function pulses(g, B, t) {
        B.live.forEach(function (nt, i) {
            var d = ((t * 0.16 + i * 0.29) % 1) * nt.L, k = 1; while (k < nt.len.length - 1 && nt.len[k] < d) k++;
            var a = nt.pts[k - 1], b = nt.pts[k], seg = nt.len[k] - nt.len[k - 1] || 1, u = (d - nt.len[k - 1]) / seg, x = a[0] + (b[0] - a[0]) * u, y = a[1] + (b[1] - a[1]) * u;
            var gr = g.createRadialGradient(x, y, 0, x, y, 34); gr.addColorStop(0, "rgba(" + BLUE + ",.95)"); gr.addColorStop(0.25, "rgba(" + BLUE + ",.5)"); gr.addColorStop(1, "rgba(" + BLUE + ",0)");
            g.fillStyle = gr; g.beginPath(); g.arc(x, y, 34, 0, 6.2832); g.fill();
        });
    }

    // ---- one ground on one canvas
    function Ground(cv) {
        var self = { cv: cv };
        self.size = function () {
            var W = cv.offsetWidth, H = cv.offsetHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
            cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
            self.W = W; self.H = H; self.dpr = dpr; self.board = null; self.still = null;
        };
        self.draw = function (t) {
            var g = cv.getContext("2d"), m = mode();
            g.setTransform(self.dpr, 0, 0, self.dpr, 0, 0);
            if (m === "symbols") return drawSymbols(g, self.W, self.H, t);
            if (!self.still) {
                self.board = routeBoard(self.W, self.H);
                self.still = document.createElement("canvas"); self.still.width = cv.width; self.still.height = cv.height;
                var s = self.still.getContext("2d"); s.setTransform(self.dpr, 0, 0, self.dpr, 0, 0); drawBoard(s, self.W, self.H, self.board);
            }
            g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(self.still, 0, 0); g.setTransform(self.dpr, 0, 0, self.dpr, 0, 0);
            pulses(g, self.board, t);
        };
        self.size();
        return self;
    }

    var heroG = null, contact = null, t0 = performance.now(), last = 0, running = false, live = !reduced && !saveData;
    function now() { return (performance.now() - t0) / 1000; }
    function tick(ts) {
        if (!running) return;
        requestAnimationFrame(tick);
        if (ts - last < (mode() === "symbols" ? 66 : 33)) return; // the symbols turn slowly; 15 frames a second is enough
        last = ts;
        heroG.draw(now()); panes.forEach(function (p) { p.render(); });
    }
    function start() {
        heroG = Ground(heroMap); heroG.draw(live ? 0 : 6); heroMap.classList.add("on");
        document.querySelectorAll(".bar .pill").forEach(function (p) { panes.push(glass(p, { backdrop: heroMap, live: live, bevel: 9, thickness: 14 })); });
        panes.push(glass($("dock"), { backdrop: heroMap, live: live, bevel: 20, thickness: 30 }));
        if (hasMotion) { lensGlass = glass($("lens"), { backdrop: heroMap, live: live, bevel: 24, thickness: 40 }); panes.push(lensGlass); }
        panes = panes.filter(Boolean);
        if (live) new IntersectionObserver(function (es) { var on = es[0].isIntersecting; if (on && !running) { running = true; requestAnimationFrame(tick); } else if (!on) running = false; }).observe($("top"));
        var cg = null;
        var drawContact = function () { contact = contact || Ground(contactMap); contact.draw(9); if (cg) cg.render(); else cg = glass(document.querySelector(".contact-card"), { backdrop: contactMap, bevel: 16, thickness: 26, frost: 6 }); };
        var seen = false;
        new IntersectionObserver(function (es) { if (!seen && es[0].isIntersecting) { seen = true; drawContact(); } }, { rootMargin: "300px" }).observe(contactMap);
        var rw = innerWidth;
        addEventListener("resize", function () { if (innerWidth === rw) return; rw = innerWidth; heroG.size(); heroG.draw(now()); panes.forEach(function (p) { p.render(); }); if (contact) { contact.size(); drawContact(); } });
        var sync = function () {
            document.querySelectorAll("[data-bg]").forEach(function (a) { a.setAttribute("aria-current", a.dataset.bg === mode() ? "true" : "false"); });
            heroG.draw(now()); panes.forEach(function (p) { p.render(); }); if (contact) drawContact();
        };
        addEventListener("hashchange", sync); sync();
    }
    if (hasGlass) {
        fetch("symbols.json").then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
            .then(function (s) { SYM = s; start(); });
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
