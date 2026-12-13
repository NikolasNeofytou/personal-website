// One evening with Cinna. Scrolling moves the clock: from the door at 18:13, the walk, the moment the feed goes quiet,
// boarding without signal, to the sea at 19:03. The streets, the 425's way in and every other bus are Cinna's own
// recording of the national feed (26 Oct 2026, cinna-evening.json); the screens are the app's. Time is a pure function
// of scroll, so it rewinds when you scroll back. Then "Take a closer look": the first screen, part by part.
(function () {
    "use strict";
    var $ = function (id) { return document.getElementById(id); };
    var film = $("top"), cv = $("city"), phone = $("fphone"), clockEl = $("fclock"), sig = $("fsig");
    if (!film || !cv) return;
    var beats = [].slice.call(film.querySelectorAll(".f-beat"));
    var shots = [].slice.call(phone.querySelectorAll(".f-screen > *"));
    var intro = film.querySelector(".f-intro .f-card");
    var cards = [].slice.call(film.querySelectorAll(".f-beat:not(.f-intro) .f-card")), dock = $("pdock");
    var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var TEAL = "31,138,143", LT = "111,198,201", CREAM = "247,243,234";
    var D = null, paths = null, W = 0, H = 0, dpr = 1, T = -1, want = 0, raf = 0;

    // ----- the evening's clock, in seconds after midnight, keyed to the beats (index + progress through it)
    var hm = function (h, m) { return h * 3600 + m * 60; };
    var KEY = [[0, hm(18, 13)], [1, hm(18, 13)], [1.85, hm(18, 31)], [2, hm(18, 32)], [2.9, hm(18, 37)], [3, hm(18, 37)], [3.85, hm(18, 40)], [4, hm(18, 40)], [4.7, hm(18, 42)], [5, hm(18, 43)], [5.85, hm(19, 3)], [6, hm(19, 3)]];
    function clockAt(t) {
        for (var i = 1; i < KEY.length; i++) if (t <= KEY[i][0]) { var a = KEY[i - 1], b = KEY[i], u = (t - a[0]) / Math.max(1e-6, b[0] - a[0]); return a[1] + (b[1] - a[1]) * u; }
        return KEY[KEY.length - 1][1];
    }
    var LEAVE = hm(18, 32), ATSTOP = hm(18, 40), BOARD = hm(18, 41), QUIET0 = hm(18, 37), QUIET1 = hm(18, 39) + 30, OFF = hm(19, 3);
    var sm = function (a, b, x) { var u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    var lerp = function (a, b, u) { return a + (b - a) * u; };

    // ----- geometry on the recorded streets
    function measure(l) { var c = [0]; for (var i = 2; i < l.length; i += 2) c.push(c[c.length - 1] + Math.hypot(l[i] - l[i - 2], l[i + 1] - l[i - 1])); return c; }
    function along(l, c, u) { // point at fraction u of polyline l
        var d = Math.min(1, Math.max(0, u)) * c[c.length - 1], i = 1;
        while (i < c.length - 1 && c[i] < d) i++;
        var k = (d - c[i - 1]) / Math.max(1e-6, c[i] - c[i - 1]);
        return [lerp(l[2 * i - 2], l[2 * i], k), lerp(l[2 * i - 1], l[2 * i + 1], k)];
    }
    function bus425(sec) { // the recorded approach, timed so it reaches the stop at 18:41 (the screen says "due in 28 min" at 18:13)
        var a = D.approach, tt = D.approachT, s = sec - BOARD + tt[tt.length - 1];
        if (s <= tt[0]) return [a[0], a[1]];
        for (var i = 1; i < tt.length; i++) if (s <= tt[i]) { var u = (s - tt[i - 1]) / (tt[i] - tt[i - 1]); return [lerp(a[2 * i - 2], a[2 * i], u), lerp(a[2 * i - 1], a[2 * i + 1], u)]; }
        return [a[a.length - 2], a[a.length - 1]];
    }
    function busAt(tr, k) { var n = tr.length / 2, i0 = Math.min(n - 2, Math.floor(k)), u = k - i0; return [lerp(tr[2 * i0], tr[2 * i0 + 2], u), lerp(tr[2 * i0 + 1], tr[2 * i0 + 3], u)]; }
    function bbox(l, pad) { var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (var i = 0; i < l.length; i += 2) { x0 = Math.min(x0, l[i]); x1 = Math.max(x1, l[i]); y0 = Math.min(y0, l[i + 1]); y1 = Math.max(y1, l[i + 1]); } return [x0 - pad, y0 - pad, x1 + pad, y1 + pad]; }

    // ----- layout: where on screen the map should centre, given the phone and the text
    var wide = function () { return W >= 900; };
    function cam(view, fx, fy) { // view = [x0,y0,x1,y1] in metres -> scale and offset so it fits the free part of the stage
        var fw = wide() ? W * 0.34 : W * 0.56, fh = wide() ? H * 0.8 : H * 0.34;
        var s = Math.min(fw / (view[2] - view[0]), fh / (view[3] - view[1]));
        return { s: s, cx: (view[0] + view[2]) / 2, cy: (view[1] + view[3]) / 2, fx: fx, fy: fy };
    }
    function mix(a, b, u) { // zoom in log space so it feels like a camera
        var s = Math.exp(lerp(Math.log(a.s), Math.log(b.s), u));
        return { s: s, cx: lerp(a.cx, b.cx, u), cy: lerp(a.cy, b.cy, u), fx: lerp(a.fx, b.fx, u), fy: lerp(a.fy, b.fy, u) };
    }
    var CITY, NEAR, RIDE;
    function cams() {
        var fx = wide() ? 0.52 : 0.3, fy = wide() ? 0.52 : 0.45;
        CITY = cam([-7000, -4600, 3400, 4600], wide() ? 0.4 : 0.5, 0.5);
        NEAR = cam(bbox(D.walk.concat(D.approach.slice(-14)), 380), fx, fy);
        RIDE = cam(bbox(D.ride, 300), wide() ? fx : 0.5, wide() ? 0.5 : 0.5);
    }

    function size() {
        W = cv.offsetWidth; H = cv.offsetHeight; dpr = Math.min(2, devicePixelRatio || 1);
        cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
        if (D) cams();
    }

    function build() {
        var P = function (ls) { var p = new Path2D(); ls.forEach(function (l) { p.moveTo(l[0], l[1]); for (var i = 2; i < l.length; i += 2) p.lineTo(l[i], l[i + 1]); }); return p; };
        paths = {
            parks: P(D.layers.parks), river: P(D.layers.river), secondary: P(D.layers.secondary), primary: P(D.layers.primary), trunk: P(D.layers.trunk),
            routes: P(D.routes), route: P([D.route]), walk: P([D.walk]), ride: P([D.ride])
        };
        D.walkC = measure(D.walk); D.rideC = measure(D.ride);
        // the approach's own timestamps: an even 3 s step is not what the recording has, so keep its times
        D.approachT = D.approachTimes;
        cams();
    }

    function draw(t) {
        var g = cv.getContext("2d"), sec = clockAt(t);
        g.setTransform(dpr, 0, 0, dpr, 0, 0);
        g.fillStyle = "#06080C"; g.fillRect(0, 0, W, H);
        if (!D) return;
        // camera: the whole city in the intro, close on home and stop for the evening, then the ride
        var c = t < 1 ? mix(CITY, NEAR, sm(0.15, 1, t)) : t < 4.6 ? NEAR : mix(NEAR, RIDE, sm(4.6, 5.4, t));
        var ride = sm(BOARD, OFF - 60, sec);
        if (t > 5.1) { var rp = along(D.ride, D.rideC, ride); c = { s: c.s, cx: lerp(c.cx, rp[0], 0.25), cy: lerp(c.cy, rp[1], 0.25), fx: c.fx, fy: c.fy }; }
        var ox = W * c.fx - c.cx * c.s, oy = H * c.fy - c.cy * c.s, s = c.s;
        var X = function (x) { return ox + x * s; }, Y = function (y) { return oy + y * s; };
        var reveal = t < 1 ? sm(0.05, 0.75, t) : 1;
        g.save(); g.setTransform(dpr * s, 0, 0, dpr * s, dpr * ox, dpr * oy);
        g.lineCap = g.lineJoin = "round";
        g.globalAlpha = reveal;
        g.fillStyle = "rgba(" + LT + ",.05)"; g.fill(paths.parks);
        g.strokeStyle = "rgba(" + LT + ",.16)"; g.lineWidth = 2.2 / s; g.stroke(paths.river);
        g.strokeStyle = "rgba(" + CREAM + ",.075)"; g.lineWidth = 1 / s; g.stroke(paths.secondary);
        g.strokeStyle = "rgba(" + CREAM + ",.13)"; g.lineWidth = 1.3 / s; g.stroke(paths.primary);
        g.strokeStyle = "rgba(" + CREAM + ",.2)"; g.lineWidth = 2 / s; g.stroke(paths.trunk);
        g.strokeStyle = "rgba(" + TEAL + ",.22)"; g.lineWidth = 1.4 / s; g.stroke(paths.routes);
        g.strokeStyle = "rgba(" + LT + ",.55)"; g.lineWidth = 2.6 / s; g.stroke(paths.route);
        g.restore();
        // every other bus, drifting through its recorded track as the evening goes on
        var k = (t / 6) * (D.buses[0].length / 2 - 1.001);
        g.fillStyle = "rgba(" + LT + "," + (0.75 * reveal).toFixed(3) + ")";
        var r = Math.max(1.6, Math.min(3.4, s * 9));
        D.buses.forEach(function (tr) { var p = busAt(tr, k); g.beginPath(); g.arc(X(p[0]), Y(p[1]), r, 0, 6.2832); g.fill(); });
        if (t < 0.9) return;
        var a = sm(0.9, 1.2, t);
        g.globalAlpha = a;
        g.font = "600 11px Commissioner, system-ui, sans-serif"; g.textBaseline = "middle";
        var label = function (x, y, txt, col, right) { g.fillStyle = col; g.textAlign = right ? "right" : "left"; g.fillText(txt, x + (right ? -12 : 12), y); };
        // the walk: home to the stop, drawn as you go
        var home = [D.walk[0], D.walk[1]], stop = [D.walk[D.walk.length - 2], D.walk[D.walk.length - 1]];
        var w = sm(LEAVE, ATSTOP, sec);
        g.save(); g.setLineDash([2, 6]); g.lineWidth = 2; g.strokeStyle = "rgba(" + CREAM + ",.35)"; g.beginPath();
        g.moveTo(X(D.walk[0]), Y(D.walk[1])); for (var i = 2; i < D.walk.length; i += 2) g.lineTo(X(D.walk[i]), Y(D.walk[i + 1])); g.stroke(); g.restore();
        if (w > 0) { // the part already walked, solid
            g.save(); g.lineWidth = 2.5; g.strokeStyle = "rgba(" + CREAM + ",.9)"; g.beginPath(); g.moveTo(X(home[0]), Y(home[1]));
            var dd = w * D.walkC[D.walkC.length - 1];
            for (i = 1; i < D.walkC.length && D.walkC[i] <= dd; i++) g.lineTo(X(D.walk[2 * i]), Y(D.walk[2 * i + 1]));
            var me = along(D.walk, D.walkC, w); g.lineTo(X(me[0]), Y(me[1])); g.stroke(); g.restore();
        }
        g.strokeStyle = "rgba(" + CREAM + ",.7)"; g.lineWidth = 1.5; g.beginPath(); g.arc(X(home[0]), Y(home[1]), 5, 0, 6.2832); g.stroke();
        label(X(home[0]), Y(home[1]) - 2, "Home", "rgba(" + CREAM + ",.7)", false);
        g.strokeStyle = "rgb(" + LT + ")"; g.lineWidth = 2; g.beginPath(); g.arc(X(stop[0]), Y(stop[1]), 7, 0, 6.2832); g.stroke();
        label(X(stop[0]), Y(stop[1]) + 16, "Your stop", "rgb(" + LT + ")", true);
        // the 425: live (filled) or the timetable (hollow) while the feed is quiet
        var quiet = sec > QUIET0 && sec < QUIET1, bp;
        if (sec < BOARD) bp = bus425(quiet ? QUIET0 : sec); else bp = along(D.ride, D.rideC, ride);
        var bx = X(bp[0]), by = Y(bp[1]);
        if (quiet) {
            var gp = bus425(sec); // where the timetable would put it
            g.save(); g.setLineDash([3, 4]); g.strokeStyle = "rgba(" + CREAM + ",.4)"; g.lineWidth = 1.5; g.beginPath(); g.arc(X(gp[0]), Y(gp[1]), 9, 0, 6.2832); g.stroke(); g.restore();
            g.strokeStyle = "rgba(" + CREAM + ",.85)"; g.lineWidth = 2.5; g.beginPath(); g.arc(bx, by, 10, 0, 6.2832); g.stroke();
            label(bx, by - 18, "425 · last heard " + Math.round(sec - QUIET0) + " s ago", "rgba(" + CREAM + ",.85)", bx > W * (wide() ? 0.55 : 0.35));
        } else {
            var halo = g.createRadialGradient(bx, by, 0, bx, by, 34); halo.addColorStop(0, "rgba(" + LT + ",.5)"); halo.addColorStop(1, "rgba(" + LT + ",0)");
            g.fillStyle = halo; g.beginPath(); g.arc(bx, by, 34, 0, 6.2832); g.fill();
            g.fillStyle = "rgb(" + LT + ")"; g.beginPath(); g.arc(bx, by, 10, 0, 6.2832); g.fill();
            g.lineWidth = 2.5; g.strokeStyle = "#06080C"; g.stroke();
            label(bx, by - 18, sec < BOARD ? "425 · live" : "425 · you’re on it", "rgb(" + LT + ")", bx > W * (wide() ? 0.55 : 0.35));
        }
        // you
        if (sec < BOARD) {
            var you = w > 0 ? along(D.walk, D.walkC, w) : home, yx = X(you[0]), yy = Y(you[1]);
            g.fillStyle = "rgba(" + CREAM + ",.18)"; g.beginPath(); g.arc(yx, yy, 16, 0, 6.2832); g.fill();
            g.fillStyle = "#F7F3EA"; g.beginPath(); g.arc(yx, yy, 5.5, 0, 6.2832); g.fill();
            if (w > 0 && w < 1) label(yx, yy + 18, "You", "rgba(" + CREAM + ",.9)", false);
        }
        g.globalAlpha = 1;
    }

    // ----- the phone and the clock follow the same time
    function phoneAt(t, sec) {
        var shot = t < 1 ? 0 : sec < BOARD ? 1 : t < 5.55 ? 2 : 3;
        shots.forEach(function (el, i) { el.classList.toggle("on", i === shot); });
        // Apple's opening move: the product fills the screen, then settles into place as the city appears around it
        var u = sm(0, 0.85, t), big = wide() ? Math.min(H * 0.95 / phone.offsetHeight, W * 0.9 / phone.offsetWidth) : Math.min(H * 0.5 / phone.offsetHeight, W * 0.62 / phone.offsetWidth);
        var sc = lerp(Math.max(1, big), 1, u);
        var dx = 0, dy = 0;
        if (!wide()) { // on a phone it starts centred, then moves to its corner
            var r = phone.offsetLeft + phone.offsetWidth / 2; dx = lerp(W / 2 - r, 0, u); dy = 0;
        } else { dx = lerp(-(W * 0.64 - W * 0.5) - phone.offsetWidth / 2 + phone.offsetWidth / 2, 0, u); }
        phone.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px) scale(" + sc.toFixed(3) + ")";
        var signal = t >= 4 && t < 5.2 ? 1 - sm(4.15, 4.5, t) : 1;
        sig.classList.toggle("on", t >= 4 && t < 5.2);
        [].forEach.call(sig.querySelectorAll("i"), function (b, i) { b.style.opacity = signal > (i + 0.5) / 4 ? 1 : 0.18; });
        sig.querySelector("span").style.opacity = signal < 0.2 ? 1 : 0;
        clockEl.classList.toggle("on", t > 0.85);
        var m = Math.floor(sec / 60), txt = Math.floor(m / 60) + ":" + String(m % 60).padStart(2, "0");
        var b = clockEl.firstChild; if (b.textContent !== txt) b.textContent = txt;
        if (intro) intro.style.setProperty("--in", (1 - sm(0.45, 0.85, t)).toFixed(3));
        // a beat's words show only in their band, so they never sit on the clock or under the bar
        var lo = wide() ? 0.4 : 0.56, hi = wide() ? 0.78 : 1.02;
        cards.forEach(function (el) {
            var r = el.getBoundingClientRect(), y = (r.top + r.height / 2) / innerHeight;
            el.style.opacity = (sm(lo - 0.07, lo, y) * (1 - sm(hi, hi + 0.12, y))).toFixed(3);
        });
        if (dock) dock.classList.toggle("away", t < 5.9);
    }

    function progress() { // the beat under the middle of the screen, and how far through it
        var mid = innerHeight * 0.55;
        for (var i = 0; i < beats.length; i++) {
            var r = beats[i].getBoundingClientRect();
            if (r.bottom > mid || i === beats.length - 1) return Math.min(beats.length, Math.max(0, i + (mid - r.top) / r.height));
        }
        return 0;
    }
    function frame() {
        raf = 0;
        var t = reduced ? want : lerp(T < 0 ? want : T, want, 0.22);
        if (Math.abs(t - want) < 0.002) t = want;
        T = t;
        var sec = clockAt(t);
        draw(t); phoneAt(t, sec);
        if (t !== want) raf = requestAnimationFrame(frame);
    }
    function onScroll() { want = progress(); if (!raf) raf = requestAnimationFrame(frame); }

    size();
    addEventListener("scroll", onScroll, { passive: true });
    var rw = innerWidth, rh = innerHeight;
    addEventListener("resize", function () { if (innerWidth === rw && Math.abs(innerHeight - rh) < 120) return; rw = innerWidth; rh = innerHeight; size(); T = -1; onScroll(); });
    onScroll();
    fetch("cinna-evening.json").then(function (r) { return r.json(); }).then(function (d) {
        D = d; D.approachTimes = d.approachT; build(); T = -1; onScroll();
    }).catch(function () {});

    // the live map plays in the phone while the film opens
    var vid = phone.querySelector("video");
    if (vid && !reduced && !(navigator.connection && navigator.connection.saveData)) { vid.preload = "auto"; var pp = vid.play(); if (pp && pp.catch) pp.catch(function () {}); }

    // ----- Take a closer look: each tab enlarges its part of the real screen
    var look = $("lookScreen");
    if (look) {
        var imgs = look.querySelectorAll("img"), tabs = document.querySelectorAll(".look-tabs button"), says = document.querySelectorAll(".look-say p");
        var pick = function (n) {
            var b = tabs[n], z = +b.dataset.z, y = +b.dataset.y, im = +b.dataset.img;
            [].forEach.call(tabs, function (x, i) { x.setAttribute("aria-selected", i === n ? "true" : "false"); x.tabIndex = i === n ? 0 : -1; });
            [].forEach.call(says, function (p, i) { p.classList.toggle("on", i === n); });
            [].forEach.call(imgs, function (el, i) {
                el.classList.toggle("on", i === im);
                if (i === im) el.style.transform = "scale(" + z + ") translateY(" + (-y * 100).toFixed(1) + "%)";
            });
        };
        [].forEach.call(tabs, function (b, i) {
            b.addEventListener("click", function () { pick(i); });
            b.addEventListener("keydown", function (e) { var d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0; if (d) { var n = (i + d + tabs.length) % tabs.length; pick(n); tabs[n].focus(); } });
        });
        pick(0);
    }
})();
