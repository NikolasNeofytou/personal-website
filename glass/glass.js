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
        ["Plutarch", "Greek dictionary", "Live"],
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
    var focusT = 0, focusK = 0; // the hero given over to one project (night trial)
    var current = 0, glow = AC.map(function (_, i) { return i === 0 ? 1 : 0; }); // how lit each beam is, eased

    // a soft-edged band from p to q, w0 wide at p and w1 at q, filled with `fill` (a colour or gradient)
    function band(g, p, q, w0, w1, fill) {
        var dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
        g.beginPath();
        g.moveTo(p[0] + nx * w0 / 2, p[1] + ny * w0 / 2); g.lineTo(q[0] + nx * w1 / 2, q[1] + ny * w1 / 2);
        g.lineTo(q[0] - nx * w1 / 2, q[1] - ny * w1 / 2); g.lineTo(p[0] - nx * w0 / 2, p[1] - ny * w0 / 2);
        g.closePath(); g.fillStyle = fill; g.fill();
    }
    // the prism's shape and the light's source (?shape= and ?light= try the others on this preview)
    var Q = new URLSearchParams(location.search);
    var TRI = [[0.5, 0], [1, 1], [0, 1]];
    var SHAPES = {
        tri: { w: 1, h: 0.866, pts: TRI, entry: [0, 2, 0.56], exit: [[0.26, 1], [0.74, 1]], r: 0.07 },
        pediment: { w: 1.5, h: 0.42, pts: TRI, entry: [0, 2, 0.5], exit: [[0.3, 1], [0.7, 1]], r: 0.05 },
        obelisk: { w: 0.62, h: 1.2, pts: TRI, entry: [0, 2, 0.62], exit: [[0.18, 1], [0.82, 1]], r: 0.06 },
        crystal: { w: 0.62, h: 1.25, pts: [[0.5, 0], [1, 0.22], [1, 0.78], [0.5, 1], [0, 0.78], [0, 0.22]], entry: [5, 4, 0.35], exit: [[0.14, 0.85], [0.86, 0.85]], r: 0.06 },
        pebble: { w: 1, h: 0.866, pts: TRI, entry: [0, 2, 0.56], exit: [[0.3, 0.97], [0.7, 0.97]], r: 0.3 }
    };
    var SH = SHAPES[Q.get("shape")] || SHAPES.tri, LIGHT = Q.get("light") || "eclipse";
    var NIGHT = Q.get("mood") === "night";
    var PAGES = { 0: "cinna.html" }; // the projects that have their own page in the night trial
    var FOCUS0 = Q.has("focus") ? Math.max(0, Math.min(6, +Q.get("focus") || 0)) : -1; // back from a project: its focus kept, no eclipse // the dark first screen: the eclipse in a night sky, the headline in the hero
    if (NIGHT) {
        document.documentElement.classList.add("night");
        SH = { w: 1, h: 0.866, pts: TRI, entry: [0, 1, 0.56], exit: [[0.26, 1], [0.74, 1]], r: 0.06 }; // the light comes in from the right
        var words = document.createElement("div"); words.className = "hero-words";
        var home = document.createElement("div"); home.className = "hero-home";
        home.appendChild(document.querySelector(".intro .eyebrow")); home.appendChild(document.getElementById("h1"));
        var fb = document.createElement("div"); fb.className = "hero-focus"; fb.setAttribute("aria-live", "polite");
        fb.innerHTML = '<p class="eyebrow"><i></i><span></span></p><p class="fname"></p><p class="fline"></p><a class="btn p" href="#"></a>';
        words.appendChild(home); words.appendChild(fb);
        document.getElementById("top").appendChild(words);
    }
    function polyPath(P, r) { // a polygon (px) with its corners rounded by r px
        var d = "", n = P.length;
        for (var i = 0; i < n; i++) {
            var a = P[(i + n - 1) % n], b = P[i], c = P[(i + 1) % n];
            var u = lerp(b, a, Math.min(0.45, r / Math.hypot(a[0] - b[0], a[1] - b[1]))), v = lerp(b, c, Math.min(0.45, r / Math.hypot(c[0] - b[0], c[1] - b[1])));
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
            if (SH.h * S > (dockTop - top) * 0.62) S = (dockTop - top) * 0.62 / SH.h;
            if (SH.w * S > W * 0.8) S = W * 0.8 / SH.w;
            var bw0 = SH.w * S, bh0 = SH.h * S, cx = phone ? W * 0.58 : W * 0.5, ay = top + (phone ? 22 : 16), x0 = cx - bw0 / 2;
            var P = SH.pts.map(function (p) { return [x0 + p[0] * bw0, ay + p[1] * bh0]; });
            self.S = Math.min(bw0, bh0 * 1.15); self.P = P;
            self.E = lerp(P[SH.entry[0]], P[SH.entry[1]], SH.entry[2]); // where the light enters
            var ang = LIGHT === "low" ? 0.07 : LIGHT === "above" ? 0.95 : phone ? 0.42 : 0.3; // its slope, falling from the upper left
            self.src = LIGHT === "disc" ? [phone ? 34 : W * 0.07, top + (phone ? 6 : 20)]
                : LIGHT === "eclipse" || LIGHT === "align" ? [phone ? 54 : W * 0.12, top + (phone ? 44 : 60)]
                : LIGHT === "lamp" ? [phone ? 26 : W * 0.12, self.E[1] + bh0 * 0.25]
                : [-60, self.E[1] - (self.E[0] + 60) * Math.tan(ang)];
            if (NIGHT) { // the prism right of the headline, the sun beyond it to the right
                S = phone ? Math.min(140, W * 0.36) : Math.min(210, H * 0.24);
                bw0 = S; bh0 = S * 0.866; cx = phone ? W * 0.42 : W * 0.6; ay = phone ? Math.max(300, H * 0.4) : H * 0.27; x0 = cx - bw0 / 2;
                P = SH.pts.map(function (p) { return [x0 + p[0] * bw0, ay + p[1] * bh0]; }); self.S = S; self.P = P;
                self.E = lerp(P[SH.entry[0]], P[SH.entry[1]], SH.entry[2]);
                self.src = phone ? [W * 0.82, ay + 12] : [W * 0.86, H * 0.15];
            }
            var ea = [x0 + SH.exit[0][0] * bw0, ay + SH.exit[0][1] * bh0], eb = [x0 + SH.exit[1][0] * bw0, ay + SH.exit[1][1] * bh0];
            self.X = AC.map(function (_, i) { return lerp(ea, eb, i / 6); });
            if (prismEl) {
                prismEl.style.left = x0 + "px"; prismEl.style.top = ay + "px";
                prismEl.style.width = Math.ceil(bw0) + "px"; prismEl.style.height = Math.ceil(bh0) + "px";
                self.path = polyPath(SH.pts.map(function (p) { return [p[0] * bw0, p[1] * bh0]; }), S * SH.r); prismEl.style.clipPath = 'path("' + self.path + '")';
            }
        };
        self.drawNight = function (t) {
            var g = cv.getContext("2d"), d = self.dpr, W = self.W, H = self.H, S = self.S, phone = W <= 600;
            var sm = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
            var C = self.src, dd = [self.E[0] - C[0], self.E[1] - C[1]], dl = Math.hypot(dd[0], dd[1]), dn = [dd[0] / dl, dd[1] / dl], pn = [-dn[1], dn[0]];
            var RS = phone ? 22 : 30, mv = sm(1.1, 4.2, t), sunUp = sm(2.0, 4.6, t), al = sm(1.25, 2.4, t), dim = 1 - 0.55 * sunUp;
            g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = "source-over";
            // the night: Athenian blue gone to ink, lighter round the sun
            var sky = g.createRadialGradient(C[0], C[1], 0, C[0], C[1], Math.max(W, H) * 1.1);
            sky.addColorStop(0, "#16263B"); sky.addColorStop(0.45, "#0C1420"); sky.addColorStop(1, "#06080C");
            g.fillStyle = sky; g.fillRect(0, 0, W, H);
            for (var j = 0; j < 90; j++) { // the stars, fixed, a few breathing
                var hx = Math.abs(Math.sin(j * 127.1) * 43758.5) % 1, hy = Math.abs(Math.sin(j * 311.7) * 24634.6) % 1, hz = Math.abs(Math.sin(j * 74.7) * 9631.2) % 1;
                g.fillStyle = "rgba(235,240,255," + ((0.12 + 0.45 * hz) * (0.8 + 0.2 * Math.sin(t * (0.6 + hz) + j)) * (1 - 0.4 * sunUp)).toFixed(3) + ")";
                g.beginPath(); g.arc(hx * W, hy * H * 0.9, 0.4 + hz * 0.9, 0, 6.2832); g.fill();
            }
            g.globalCompositeOperation = "lighter";
            // the corona, strongest in totality
            var co = g.createRadialGradient(C[0], C[1], RS * 0.9, C[0], C[1], RS * 4.2);
            co.addColorStop(0, "rgba(235,240,255," + (0.85 * dim).toFixed(3) + ")"); co.addColorStop(0.25, "rgba(200,215,240," + (0.25 * dim).toFixed(3) + ")"); co.addColorStop(1, "rgba(150,170,210,0)");
            g.fillStyle = co; g.beginPath(); g.arc(C[0], C[1], RS * 4.2, 0, 6.2832); g.fill();
            g.lineWidth = 1;
            for (var c = 0; c < 26; c++) {
                var an = c * 0.2417 + 0.25 * Math.sin(c * 7.1), ln = RS * (1.4 + 2.2 * Math.abs(Math.sin(c * 3.7)) + 0.06 * Math.sin(t * 0.7 + c));
                var sg = g.createLinearGradient(C[0] + Math.cos(an) * RS, C[1] + Math.sin(an) * RS, C[0] + Math.cos(an) * ln, C[1] + Math.sin(an) * ln);
                sg.addColorStop(0, "rgba(235,240,255," + (0.5 * dim).toFixed(3) + ")"); sg.addColorStop(1, "rgba(235,240,255,0)");
                g.strokeStyle = sg; g.beginPath(); g.moveTo(C[0] + Math.cos(an) * RS, C[1] + Math.sin(an) * RS); g.lineTo(C[0] + Math.cos(an) * ln, C[1] + Math.sin(an) * ln); g.stroke();
            }
            var sg3 = g.createRadialGradient(C[0], C[1], RS * 0.8, C[0], C[1], RS * 3); sg3.addColorStop(0, "rgba(255,244,220," + (0.8 * sunUp).toFixed(3) + ")"); sg3.addColorStop(1, "rgba(255,230,190,0)");
            g.fillStyle = sg3; g.beginPath(); g.arc(C[0], C[1], RS * 3, 0, 6.2832); g.fill();
            g.globalCompositeOperation = "source-over";
            g.fillStyle = "#FFFBF2"; g.beginPath(); g.arc(C[0], C[1], RS, 0, 6.2832); g.fill();
            // the moon leaves away from the prism, so the first light breaks on the prism's side
            var away = [-dn[0] * 0.55 - pn[0] * 0.83, -dn[1] * 0.55 - pn[1] * 0.83];
            var M = [C[0] - dn[0] * RS * 0.06 + away[0] * RS * 2.8 * mv, C[1] - dn[1] * RS * 0.06 + away[1] * RS * 2.8 * mv];
            var ma = 1 - sm(2.6, 4.2, t);
            if (ma > 0.001) { g.fillStyle = "rgba(6,8,12," + ma.toFixed(3) + ")"; g.beginPath(); g.arc(M[0], M[1], RS * 1.005, 0, 6.2832); g.fill(); }
            g.globalCompositeOperation = "lighter";
            // the diamond ring, and the beam it fires
            var bead = lerp([C[0] + dn[0] * RS * 0.97, C[1] + dn[1] * RS * 0.97], C, sunUp * 0.4), ring = al * (1 - 0.6 * sunUp);
            var bg2 = g.createRadialGradient(bead[0], bead[1], 0, bead[0], bead[1], RS * 2); bg2.addColorStop(0, "rgba(255,255,252," + ring.toFixed(3) + ")"); bg2.addColorStop(0.12, "rgba(255,250,235," + (0.7 * ring).toFixed(3) + ")"); bg2.addColorStop(1, "rgba(255,245,225,0)");
            g.fillStyle = bg2; g.beginPath(); g.arc(bead[0], bead[1], RS * 2, 0, 6.2832); g.fill();
            if (ring > 0.05) { g.strokeStyle = "rgba(255,255,250," + (0.6 * ring).toFixed(3) + ")"; g.lineWidth = 1; g.beginPath(); g.moveTo(bead[0] - pn[0] * RS * 1.8, bead[1] - pn[1] * RS * 1.8); g.lineTo(bead[0] + pn[0] * RS * 1.8, bead[1] + pn[1] * RS * 1.8); g.stroke(); }
            var br = 0.92 + 0.05 * Math.sin(t * 0.9);
            band(g, bead, self.E, 6, 26, "rgba(255,246,228," + (0.07 * al * br).toFixed(3) + ")");
            band(g, bead, self.E, 3, 9, "rgba(255,248,232," + (0.2 * al * br).toFixed(3) + ")");
            band(g, bead, self.E, 1.2 + sunUp, 2.2 + sunUp, "rgba(255,253,246," + (0.95 * al * br).toFixed(3) + ")");
            // inside the glass, and out onto the seven apps: fine lines of coloured light
            var ic = self.ic, LT = AC.map(function (c) { return [Math.round(c[0] + (255 - c[0]) * 0.3), Math.round(c[1] + (255 - c[1]) * 0.3), Math.round(c[2] + (255 - c[2]) * 0.3)]; });
            for (var i = 0; i < 7 && ic[i]; i++) {
                var k = glow[i] * (1 + 0.6 * focusK), a = al * (0.9 + 0.1 * Math.sin(t * 1.7 + i * 1.3)) * (1 - 0.85 * focusK * (1 - glow[i])), p = self.X[i], q = [ic[i][0], ic[i][1]];
                band(g, self.E, p, 3, 10, rgba(LT[i], 0.16 * a)); band(g, self.E, p, 1.5, 3, rgba(LT[i], 0.55 * a));
                var w = ic[i][2];
                band(g, p, q, 4, w * (1.2 + 1.4 * k), rgba(AC[i], (0.03 + 0.07 * k) * a));
                band(g, p, q, 2, w * (0.35 + 0.6 * k), rgba(LT[i], (0.07 + 0.22 * k) * a));
                band(g, p, q, 1, 1.2 + 2.2 * k, rgba(LT[i], (0.45 + 0.5 * k) * a));
                var R = w * (0.8 + 1.4 * k), pool = g.createRadialGradient(q[0], q[1], 0, q[0], q[1], R);
                pool.addColorStop(0, rgba(LT[i], (0.12 + 0.5 * k) * a)); pool.addColorStop(1, rgba(AC[i], 0));
                g.fillStyle = pool; g.beginPath(); g.arc(q[0], q[1], R, 0, 6.2832); g.fill();
            }
            g.globalCompositeOperation = "source-over";
            g.beginPath(); self.P.forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath();
            g.fillStyle = "rgba(200,215,235,.06)"; g.fill();
            if (!hasGlass) { g.strokeStyle = "rgba(235,240,255,.6)"; g.lineWidth = 1.2; g.stroke(); }
        };
        self.draw = function (t) {
            if (NIGHT) return self.drawNight(t);
            var g = cv.getContext("2d"), d = self.dpr, W = self.W, H = self.H, S = self.S, phone = W <= 600;
            g.setTransform(d, 0, 0, d, 0, 0);
            // the room: P4's cream, a shade deeper towards the dock so the light can read on it
            var bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, "#F2EDE2"); bg.addColorStop(1, "#E6DFCF");
            g.fillStyle = bg; g.fillRect(0, 0, W, H);
            var sun = g.createRadialGradient(0, 0, 0, 0, 0, Math.max(W, H) * 0.7);
            sun.addColorStop(0, "rgba(255,250,232,.85)"); sun.addColorStop(1, "rgba(255,250,232,0)");
            g.fillStyle = sun; g.fillRect(0, 0, W, H);
            // the sun's beam, breathing a little
            var bw = S * 0.17, br = 0.9 + 0.06 * Math.sin(t * 0.9), warm = LIGHT === "low" || LIGHT === "lamp" ? "255,236,196" : "255,253,246";
            var sm = function (a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
            var al = LIGHT === "eclipse" ? 1 : LIGHT === "align" ? sm(0.6, 3.4, t) : 1; // how aligned the sky is
            var C = self.src, dd = [self.E[0] - C[0], self.E[1] - C[1]], dl = Math.hypot(dd[0], dd[1]), dn = [dd[0] / dl, dd[1] / dl], pn = [-dn[1], dn[0]];
            var RS = phone ? 24 : 32;
            if (LIGHT === "eclipse") { // the page opens in totality; the moon moves off, the diamond ring flashes, and the light comes in
                var dim = 1 - sm(1.9, 4.6, t), mv = sm(1.1, 4.2, t), sunUp = sm(2.0, 4.6, t);
                if (dim > 0.001) {
                    g.fillStyle = "rgba(29,34,40," + (0.16 * dim).toFixed(3) + ")"; g.fillRect(0, 0, W, H);
                    var dk = g.createRadialGradient(C[0], C[1], RS, C[0], C[1], RS * 8); dk.addColorStop(0, "rgba(29,34,40," + (0.45 * dim).toFixed(3) + ")"); dk.addColorStop(1, "rgba(29,34,40,0)");
                    g.fillStyle = dk; g.beginPath(); g.arc(C[0], C[1], RS * 8, 0, 6.2832); g.fill();
                    var co = g.createRadialGradient(C[0], C[1], RS, C[0], C[1], RS * 3.4); co.addColorStop(0, "rgba(255,255,250," + (0.9 * dim).toFixed(3) + ")"); co.addColorStop(1, "rgba(255,255,250,0)");
                    g.fillStyle = co; g.beginPath(); g.arc(C[0], C[1], RS * 3.4, 0, 6.2832); g.fill();
                    g.strokeStyle = "rgba(255,255,250," + (0.42 * dim).toFixed(3) + ")"; g.lineWidth = 1.2;
                    for (var c = 0; c < 18; c++) { var an = c * 0.349 + 0.2 * Math.sin(c * 7.1), ln = RS * (1.5 + 1.6 * Math.abs(Math.sin(c * 3.7)) + 0.08 * Math.sin(t * 0.7 + c)); g.beginPath(); g.moveTo(C[0] + Math.cos(an) * RS, C[1] + Math.sin(an) * RS); g.lineTo(C[0] + Math.cos(an) * ln, C[1] + Math.sin(an) * ln); g.stroke(); }
                }
                // the sun's own glow, once it is out
                var sg3 = g.createRadialGradient(C[0], C[1], 0, C[0], C[1], RS * 4); sg3.addColorStop(0, "rgba(255,252,240," + sunUp.toFixed(3) + ")"); sg3.addColorStop(0.25, "rgba(255,246,222," + (0.9 * sunUp).toFixed(3) + ")"); sg3.addColorStop(0.32, "rgba(255,240,205," + (0.4 * sunUp).toFixed(3) + ")"); sg3.addColorStop(1, "rgba(255,240,205,0)");
                g.fillStyle = sg3; g.beginPath(); g.arc(C[0], C[1], RS * 4, 0, 6.2832); g.fill();
                g.fillStyle = "#FFFDF6"; g.beginPath(); g.arc(C[0], C[1], RS, 0, 6.2832); g.fill();
                // the moon, leaving away from the prism, so the first light breaks on the prism's side
                var away = [-dn[0] * 0.55 - pn[0] * 0.83, -dn[1] * 0.55 - pn[1] * 0.83], ma = 1 - sm(2.3, 3.4, t);
                if (ma > 0.001) {
                    var M = [C[0] - dn[0] * RS * 0.07 + away[0] * RS * 2.6 * mv, C[1] - dn[1] * RS * 0.07 + away[1] * RS * 2.6 * mv];
                    g.fillStyle = "rgba(29,34,40," + ma.toFixed(3) + ")"; g.beginPath(); g.arc(M[0], M[1], RS, 0, 6.2832); g.fill();
                }
                // the beam: from the diamond ring's bead, widening as the sun comes out
                var al2 = sm(1.25, 2.4, t), bead = lerp([C[0] + dn[0] * RS * 0.96, C[1] + dn[1] * RS * 0.96], C, sunUp * 0.6);
                band(g, bead, self.E, bw * (0.9 + 0.6 * sunUp), bw * 2, "rgba(255,251,238," + (0.22 * al2 * br).toFixed(3) + ")");
                band(g, bead, self.E, 3 + bw * 0.55 * sunUp, bw * 0.85, "rgba(255,253,246," + (0.95 * al2 * br).toFixed(3) + ")");
                var ring = al2 * (1 - 0.75 * sunUp), bg2 = g.createRadialGradient(bead[0], bead[1], 0, bead[0], bead[1], RS * 1.6);
                bg2.addColorStop(0, "rgba(255,255,252," + ring.toFixed(3) + ")"); bg2.addColorStop(0.2, "rgba(255,252,240," + (0.8 * ring).toFixed(3) + ")"); bg2.addColorStop(1, "rgba(255,250,235,0)");
                g.fillStyle = bg2; g.beginPath(); g.arc(bead[0], bead[1], RS * 1.6, 0, 6.2832); g.fill();
                al = al2;
            } else if (LIGHT === "align") { // seven worlds drift into one line between the sun and the prism, one for each app
                band(g, C, self.E, bw * 1.2, bw * 1.8, "rgba(255,251,238," + (0.2 * al * br).toFixed(3) + ")");
                band(g, C, self.E, bw * 0.55, bw * 0.85, "rgba(255,253,246," + (0.9 * al * br).toFixed(3) + ")");
                var sg2 = g.createRadialGradient(C[0], C[1], 0, C[0], C[1], RS * 3.5); sg2.addColorStop(0, "rgba(255,252,240,1)"); sg2.addColorStop(0.28, "rgba(255,248,226,.95)"); sg2.addColorStop(0.32, "rgba(255,240,205,.4)"); sg2.addColorStop(1, "rgba(255,240,205,0)");
                g.fillStyle = sg2; g.beginPath(); g.arc(C[0], C[1], RS * 3.5, 0, 6.2832); g.fill();
                self.planets = function () {
                    var PR = [6.5, 8, 5.5, 7.5, 6, 9.5, 7], SC = [1.8, -2.4, 2.9, -1.6, 2.2, -2.8, 1.4];
                    for (var j = 0; j < 7; j++) {
                        var u = 0.16 + j * 0.105, at = lerp(C, self.E, u), sc = SC[j] * RS * (1 - al) * 1.4;
                        var x = at[0] + pn[0] * sc, y = at[1] + pn[1] * sc, r = PR[j] * (phone ? 1 : 1.3) * (1 + 0.5 * glow[j]);
                        if (glow[j] > 0.02) { var hg = g.createRadialGradient(x, y, 0, x, y, r * 4); hg.addColorStop(0, rgba(AC[j], 0.45 * glow[j])); hg.addColorStop(1, rgba(AC[j], 0)); g.fillStyle = hg; g.beginPath(); g.arc(x, y, r * 4, 0, 6.2832); g.fill(); }
                        g.fillStyle = rgba(AC[j], 1); g.beginPath(); g.arc(x, y, r, 0, 6.2832); g.fill();
                        g.fillStyle = "rgba(255,253,246,.7)"; g.beginPath(); g.arc(x - dn[0] * r * 0.35, y - dn[1] * r * 0.35, r * 0.45, 0, 6.2832); g.fill(); // lit from the sun
                    }
                };
            } else if (LIGHT === "lamp") { // a flame: a point of light whose cone opens onto the prism
                band(g, self.src, self.E, 4, bw * 3, "rgba(255,226,170," + (0.2 * br).toFixed(3) + ")");
                band(g, self.src, self.E, 2, bw * 1.1, "rgba(" + warm + "," + (0.9 * br).toFixed(3) + ")");
                var fl = 1 + 0.08 * Math.sin(t * 7) + 0.05 * Math.sin(t * 11.3), fg = g.createRadialGradient(self.src[0], self.src[1], 0, self.src[0], self.src[1], 60 * fl);
                fg.addColorStop(0, "rgba(255,248,225,1)"); fg.addColorStop(0.15, "rgba(255,206,120,.85)"); fg.addColorStop(1, "rgba(255,190,110,0)");
                g.fillStyle = fg; g.beginPath(); g.arc(self.src[0], self.src[1], 60 * fl, 0, 6.2832); g.fill();
            } else {
                band(g, self.src, self.E, bw * (LIGHT === "disc" ? 1.2 : 2.4), bw * 1.8, "rgba(" + warm + "," + (0.22 * br).toFixed(3) + ")");
                band(g, self.src, self.E, bw * (LIGHT === "disc" ? 0.6 : 1), bw * 0.85, "rgba(" + warm + "," + (0.92 * br).toFixed(3) + ")");
                if (LIGHT === "disc") { // the sun itself, in the corner
                    var R0 = phone ? 22 : 30, sg = g.createRadialGradient(self.src[0], self.src[1], 0, self.src[0], self.src[1], R0 * 4);
                    sg.addColorStop(0, "rgba(255,252,240,1)"); sg.addColorStop(0.25, "rgba(255,246,222,.95)"); sg.addColorStop(0.3, "rgba(255,240,205,.45)"); sg.addColorStop(1, "rgba(255,240,205,0)");
                    g.fillStyle = sg; g.beginPath(); g.arc(self.src[0], self.src[1], R0 * 4, 0, 6.2832); g.fill();
                }
            }
            g.globalAlpha = 0.12 + 0.88 * al;
            // inside the glass: the white light opening into its seven colours
            for (var i = 0; i < 7; i++) {
                var gi = g.createLinearGradient(self.E[0], self.E[1], self.X[i][0], self.X[i][1]);
                gi.addColorStop(0, "rgba(" + warm + ",.55)"); gi.addColorStop(1, rgba(AC[i], 0.35 + 0.35 * glow[i]));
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
            g.globalAlpha = 1;
            if (LIGHT === "align" && self.planets) self.planets();
            // the prism's body, faint, under the real glass (and the whole prism where there is no WebGL)
            g.beginPath(); self.P.forEach(function (p, j) { if (j) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath();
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

    var light = null, t0 = performance.now() - (FOCUS0 >= 0 ? 9000 : 0), last = 0, running = false, live = !reduced && !saveData;
    function now() { return (performance.now() - t0) / 1000; }
    function paint(t, ease) {
        for (var i = 0; i < 7; i++) { var want = i === current ? 1 : 0; glow[i] = ease ? glow[i] + (want - glow[i]) * 0.14 : want; }
        focusK = ease ? focusK + (focusT - focusK) * 0.12 : focusT;
        light.draw(t);
        panes.forEach(function (p) { p.render(); });
    }
    function tick(ts) {
        if (!running) return;
        requestAnimationFrame(tick);
        if (ts - last < 33) return; // 30 frames a second
        last = ts; paint(now(), true);
    }
    window.__lightApp = function (i) { current = i; if (!live && light) paint(9, false); };
    function start() {
        light = Light(heroMap); paint(live ? 0 : 9, false); heroMap.classList.add("on");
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
    else if (heroMap.getContext) { light = Light(heroMap); paint(9, false); heroMap.classList.add("on"); }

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
        if (!reduced && FOCUS0 < 0) {
            setTimeout(function () {
                var seq = [6, 3, 0], k = 0;
                (function next() { if (k >= seq.length) return; var i = seq[k++]; setLabel(i); hero.go(i).finished.then(function () { setTimeout(next, 140); }); })();
            }, LIGHT === "eclipse" ? 2700 : 900); // after the light has come in
        }
    }
    // the night trial: a project in focus takes the first screen. Its beam alone stays lit and the headline gives
    // way to the project: what it is, who it is for, where it stands, and the way in. Hover or keyboard focuses on a
    // desktop; on a phone the first tap focuses and the second opens. Leaving the dock, or Escape, gives it back.
    if (NIGHT) {
        var LINES = ["Riders see where the bus actually is.", "Players book a pitch; owners get a calendar.", "An engineer's relay that knows where it is.",
            "A theatre company runs its production in it.", "A print shop prices every job at its counter.", "Anyone looking up a Greek word, free.",
            "For my father, to follow the Sunday Liturgy."];
        var heroEl = $("top"), fbox = heroEl.querySelector(".hero-focus"), focused = -1, leaveT = 0, lastPtr = "mouse";
        var focusApp = function (i) {
            clearTimeout(leaveT);
            if (i === focused) return;
            focused = i;
            if (i < 0) { heroEl.classList.remove("focused"); focusT = 0; if (!live && light) paint(9, false); return; }
            var a = APPS[i], c = AC[i];
            fbox.querySelector("i").style.background = "rgb(" + c.join(",") + ")";
            fbox.querySelector("span").textContent = (i + 1) + " of 7 · " + a[1] + " · " + a[2];
            var nm = fbox.querySelector(".fname"); nm.textContent = a[0]; if (i === 5) nm.lang = "el"; else nm.removeAttribute("lang");
            fbox.querySelector(".fline").textContent = LINES[i];
            var go = fbox.querySelector("a"); go.href = PAGES[i] || icons[i].getAttribute("href"); go.textContent = (PAGES[i] || icons[i].getAttribute("href").charAt(0) === "#" ? "Open " : "Read about ") + a[0] + " →";
            heroEl.classList.add("focused"); focusT = 1;
            if (hero && hero.index !== i) hero.go(i);
            setLabel(i);
            if (!live && light) paint(9, false);
        };
        var openApp = function (i, href) { // follow the beam in: its colour widens from the icon, then the page
            var r = icons[i].getBoundingClientRect(), w = document.createElement("div"), c = AC[i];
            w.className = "wipe"; w.style.setProperty("--x", (r.left + r.width / 2) + "px"); w.style.setProperty("--y", (r.top + r.height / 2) + "px");
            w.style.background = "radial-gradient(circle at 70% 40%, rgb(" + c.map(function (v) { return Math.round(v + (255 - v) * 0.3); }).join(",") + "), rgb(" + c.join(",") + ") 60%, #06080C)";
            document.body.appendChild(w);
            if (reduced) { location.href = href; return; }
            requestAnimationFrame(function () { requestAnimationFrame(function () { w.classList.add("go"); }); });
            setTimeout(function () { location.href = href; }, 480);
            addEventListener("pageshow", function () { w.remove(); }, { once: true });
        };
        fbox.querySelector("a").addEventListener("click", function (e) { var i = focused; if (PAGES[i]) { e.preventDefault(); openApp(i, PAGES[i]); } });
        var later = function () { clearTimeout(leaveT); leaveT = setTimeout(function () { focusApp(-1); }, 900); };
        icons.forEach(function (a) {
            var i = +a.dataset.app;
            a.addEventListener("pointerdown", function (e) { lastPtr = e.pointerType; });
            a.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") focusApp(i); });
            a.addEventListener("focus", function () { if (a.matches(":focus-visible")) focusApp(i); }); // the keyboard; a tap is handled on click
            a.addEventListener("click", function (e) {
                if (lastPtr !== "mouse" && focused !== i) { e.preventDefault(); e.stopImmediatePropagation(); focusApp(i); return; }
                if (PAGES[i]) { e.preventDefault(); e.stopImmediatePropagation(); openApp(i, PAGES[i]); }
            }, true);
        });
        var dockEl = $("dock");
        dockEl.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") later(); });
        dockEl.addEventListener("pointerenter", function () { clearTimeout(leaveT); });
        fbox.addEventListener("pointerenter", function () { clearTimeout(leaveT); });
        fbox.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") later(); });
        heroEl.addEventListener("focusout", function (e) { if (!heroEl.contains(e.relatedTarget)) later(); });
        addEventListener("keydown", function (e) { if (e.key === "Escape" && focused >= 0) focusApp(-1); });
        heroEl.addEventListener("click", function (e) { if (focused >= 0 && !e.target.closest("a")) focusApp(-1); });
        if (FOCUS0 >= 0) focusApp(FOCUS0);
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
