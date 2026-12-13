// Backgrounds for "One evening with Cinna" that tell the evening without a map. Each one is drawn from the same
// clock as the story: f(g, W, H, s) where s = { t, sec, k (0 dusk .. 1 night), toBoard (s), quiet, atStop, ride (0..1) }.
// Try them with ?bg=sky|stop|window|lights|sea|clock (or the switcher on the preview).
(function () {
    "use strict";
    var TAU = Math.PI * 2;
    var hash = function (j, a) { return Math.abs(Math.sin(j * a) * 43758.5453) % 1; };
    var mix = function (a, b, u) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * u); }); };
    var rgb = function (c, a) { return a == null ? "rgb(" + c.join(",") + ")" : "rgba(" + c.join(",") + "," + a.toFixed(3) + ")"; };
    var sm = function (a, b, x) { var u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
    var ground = function (W, H) { return H * (W >= 900 ? 0.78 : 0.6); }; // on phones the words sit low, so the scene's ground rises
    var TEAL = [111, 198, 201], AMBER = [255, 190, 120];

    function sky(g, W, H, k, horizon) {
        var gr = g.createLinearGradient(0, 0, 0, horizon);
        gr.addColorStop(0, rgb(mix([28, 46, 82], [5, 7, 12], k)));
        gr.addColorStop(0.7, rgb(mix([58, 58, 92], [9, 12, 22], k)));
        gr.addColorStop(1, rgb(mix([214, 128, 88], [22, 26, 40], k)));
        g.fillStyle = gr; g.fillRect(0, 0, W, horizon + 1);
        for (var j = 0; j < 110; j++) {
            var a = k * (0.15 + 0.6 * hash(j, 74.7)) * (1 - hash(j, 311.7) * 0.7);
            if (a < 0.02) continue;
            g.fillStyle = "rgba(235,240,255," + a.toFixed(3) + ")";
            g.beginPath(); g.arc(hash(j, 127.1) * W, hash(j, 311.7) * horizon * 0.85, 0.5 + hash(j, 74.7), 0, TAU); g.fill();
        }
    }
    function glow(g, x, y, r, c, a) { var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgb(c, a)); q.addColorStop(1, rgb(c, 0)); g.fillStyle = q; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); }
    function palm(g, x, y, h, lean) {
        g.beginPath(); g.moveTo(x - 2, y); g.quadraticCurveTo(x + lean * 0.5, y - h * 0.6, x + lean, y - h); g.lineTo(x + lean + 3, y - h); g.quadraticCurveTo(x + lean * 0.5 + 3, y - h * 0.6, x + 3, y); g.fill();
        var tx = x + lean + 1.5, ty = y - h;
        for (var i = 0; i < 7; i++) {
            var a = -Math.PI + (i / 6) * Math.PI + (i % 2 ? 0.15 : -0.1), L = h * (0.32 + 0.08 * (i % 3));
            g.beginPath(); g.moveTo(tx, ty);
            g.quadraticCurveTo(tx + Math.cos(a) * L * 0.6, ty + Math.sin(a) * L * 0.6 - L * 0.18, tx + Math.cos(a) * L, ty + Math.sin(a) * L * 0.5 + L * 0.25);
            g.quadraticCurveTo(tx + Math.cos(a) * L * 0.55, ty + Math.sin(a) * L * 0.55 - L * 0.06, tx, ty + 2); g.fill();
        }
    }

    // ---- 1. The sky: the town's roofline against dusk, windows coming on one by one
    function skyline(g, W, H, s) {
        var hz = ground(W, H); sky(g, W, H, s.k, hz);
        glow(g, W * 0.78, hz, W * 0.5, [240, 140, 90], 0.45 * (1 - s.k));
        var mr = Math.min(W, H) * 0.035, my = hz - (H * 0.5) * sm(0.2, 1, s.k);
        glow(g, W * 0.24, my, mr * 5, [220, 230, 255], 0.12 * s.k); g.fillStyle = rgb([236, 238, 244], 0.9 * sm(0.1, 0.5, s.k)); g.beginPath(); g.arc(W * 0.24, my, mr, 0, TAU); g.fill();
        g.fillStyle = "#07090D"; g.fillRect(0, hz, W, H - hz);
        var x = 0, j = 0;
        while (x < W) {
            var w = 26 + hash(j, 12.9) * 60, h = 18 + hash(j, 78.2) * 70;
            g.fillStyle = "#07090D"; g.fillRect(x, hz - h, w + 1, h + 1);
            if (hash(j, 5.1) > 0.86) { g.beginPath(); g.arc(x + w / 2, hz - h, w * 0.32, Math.PI, 0); g.fill(); } // a dome
            if (hash(j, 9.7) > 0.8) palm(g, x + w * 0.8, hz - h * 0.2, 46 + hash(j, 3.3) * 30, 8 - hash(j, 2.2) * 16);
            for (var r = 0; r < Math.floor(h / 14); r++) for (var c = 0; c < Math.floor(w / 12); c++) {
                var on = hash(j * 31 + r * 7 + c, 1.37); if (on > s.k * 0.9) continue;
                g.fillStyle = rgb(AMBER, 0.55 + 0.4 * hash(j + r + c, 4.4)); g.fillRect(x + 4 + c * 12, hz - h + 6 + r * 14, 4, 6);
            }
            x += w + 2; j++;
        }
    }

    // ---- 2. The stop: an empty stop under a lamp until you need to be there; the bus's lights grow out of the dark
    function stop(g, W, H, s) {
        var gy = ground(W, H), hz = gy - H * 0.22, vx = W * (W >= 900 ? 0.18 : 0.12); sky(g, W, H, s.k * 0.6 + 0.4, hz);
        var gr = g.createLinearGradient(0, hz, 0, H); gr.addColorStop(0, "#0B0D12"); gr.addColorStop(1, "#05060A"); g.fillStyle = gr; g.fillRect(0, hz, W, H - hz);
        g.strokeStyle = "rgba(247,243,234,.12)"; g.lineWidth = 1.5;
        [[-0.2, 1], [1.4, 1]].forEach(function (p) { g.beginPath(); g.moveTo(vx, hz); g.lineTo(W * p[0], H * p[1]); g.stroke(); }); // the road's edges
        g.save(); g.setLineDash([18, 22]); g.strokeStyle = "rgba(247,243,234,.18)"; g.beginPath(); g.moveTo(vx, hz); g.lineTo(W * 0.62, H); g.stroke(); g.restore();
        var px = W * (W >= 900 ? 0.72 : 0.8), base = gy, lampY = gy - H * 0.36;
        var cone = g.createLinearGradient(0, lampY, 0, base); cone.addColorStop(0, rgb(AMBER, 0.28)); cone.addColorStop(1, rgb(AMBER, 0.04));
        g.fillStyle = cone; g.beginPath(); g.moveTo(px - 6, lampY); g.lineTo(px - W * 0.16, base + 10); g.lineTo(px + W * 0.16, base + 10); g.lineTo(px + 6, lampY); g.fill();
        g.fillStyle = "#16191F"; g.fillRect(px - 2, lampY, 4, base - lampY); glow(g, px, lampY, 40, AMBER, 0.6);
        g.fillStyle = rgb(AMBER, 0.95); g.beginPath(); g.arc(px, lampY, 4, 0, TAU); g.fill();
        g.fillStyle = "#16191F"; g.fillRect(px - 54, base - 120, 3, 120); // the stop's own pole and sign
        g.fillStyle = "rgb(31,138,143)"; g.beginPath(); g.arc(px - 52.5, base - 128, 13, 0, TAU); g.fill();
        g.fillStyle = "#F7F3EA"; g.fillRect(px - 58, base - 133, 11, 8);
        g.fillStyle = rgb(AMBER, 0.12); g.beginPath(); g.ellipse(px, base + 6, W * 0.14, 10, 0, 0, TAU); g.fill();
        if (s.atStop) { // you, only once it's time: the waiting happened at home
            var a = sm(0, 40, s.sec - s.ATSTOP), fx = px - 24;
            g.fillStyle = "rgba(10,12,16," + a + ")"; g.beginPath(); g.arc(fx, base - 62, 7, 0, TAU); g.fill();
            g.beginPath(); g.roundRect ? g.roundRect(fx - 8, base - 52, 16, 52, 7) : g.rect(fx - 8, base - 52, 16, 52); g.fill();
            g.strokeStyle = rgb(AMBER, 0.35 * a); g.lineWidth = 1; g.stroke();
        }
        var d = Math.min(1, Math.max(0, s.toBoard / 1500)); // the bus coming out of the distance
        if (s.toBoard > 0 && s.toBoard < 1500) {
            var u = 1 - d, x = vx + (W * 0.45 - vx) * Math.pow(u, 3), y = hz + (gy - 10 - hz) * Math.pow(u, 3), sp = 3 + 60 * Math.pow(u, 3), r = 2 + 26 * Math.pow(u, 3);
            if (s.quiet) { g.save(); g.setLineDash([3, 4]); g.strokeStyle = "rgba(247,243,234,.45)"; g.lineWidth = 1.2; [-1, 1].forEach(function (k) { g.beginPath(); g.arc(x + k * sp, y, r, 0, TAU); g.stroke(); }); g.restore(); }
            else [-1, 1].forEach(function (k) { glow(g, x + k * sp, y, r * 4, [255, 246, 220], 0.5); g.fillStyle = "#FFF8E8"; g.beginPath(); g.arc(x + k * sp, y, r * 0.5, 0, TAU); g.fill(); });
        }
        if (s.toBoard <= 0 && s.toBoard > -240) { var v = -s.toBoard / 240; [-1, 1].forEach(function (k) { glow(g, W * 0.45 + W * v + k * 60, gy - 10, 50, [255, 60, 50], 0.5 * (1 - v)); }); }
    }

    // ---- 3. The window: still at home, then the island's lights streaming past once you're on
    function windowView(g, W, H, s) {
        var k = s.k; g.fillStyle = rgb(mix([18, 24, 40], [6, 8, 12], k)); g.fillRect(0, 0, W, H);
        var speed = s.ride > 0 && s.ride < 1 ? 1 : 0, travel = s.sec * (speed ? 1 : 0.05);
        for (var j = 0; j < 70; j++) {
            var layer = hash(j, 3.1), y = H * (0.22 + (W >= 900 ? 0.62 : 0.38) * hash(j, 8.8)), r = 6 + layer * 34;
            var x = ((hash(j, 1.7) * W * 1.4 - travel * (6 + layer * 30)) % (W * 1.4) + W * 1.4) % (W * 1.4) - W * 0.2;
            var c = hash(j, 6.6) > 0.82 ? TEAL : AMBER, a = 0.12 + 0.3 * layer;
            var len = speed ? 40 + layer * 220 : 0;
            var q = g.createLinearGradient(x - len, 0, x + r, 0); q.addColorStop(0, rgb(c, 0)); q.addColorStop(1, rgb(c, a));
            g.fillStyle = len ? q : rgb(c, a); g.beginPath();
            if (len) { g.ellipse(x - len / 2, y, len / 2 + r, r * 0.8, 0, 0, TAU); } else g.arc(x, y, r, 0, TAU);
            g.fill();
        }
        var fr = Math.min(W, H) * 0.06; g.strokeStyle = "rgba(4,5,8,.95)"; g.lineWidth = fr; g.strokeRect(fr / 2, fr / 2, W - fr, H - fr); // the window frame
        var rf = g.createLinearGradient(0, 0, W, H); rf.addColorStop(0, "rgba(255,255,255,.06)"); rf.addColorStop(0.4, "rgba(255,255,255,0)"); g.fillStyle = rf; g.fillRect(0, 0, W, H);
    }

    // ---- 4. City lights: out of focus, warm; the teal ones are buses, and one goes hollow when its feed goes quiet
    function lights(g, W, H, s) {
        g.fillStyle = rgb(mix([16, 20, 34], [5, 6, 10], s.k)); g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = "lighter";
        for (var j = 0; j < 46; j++) {
            var r = 14 + hash(j, 2.7) * 60, x = hash(j, 9.1) * W, y = H * (0.15 + 0.8 * hash(j, 4.3));
            glow(g, x, y, r, hash(j, 5.5) > 0.5 ? AMBER : [255, 214, 170], 0.08 + 0.18 * s.k * hash(j, 7.7));
        }
        for (var b = 0; b < 6; b++) {
            var u = ((s.t * (0.05 + b * 0.02) + b * 0.17) % 1), bx = W * (-0.1 + 1.2 * u), by = H * (0.3 + 0.1 * b);
            var mine = b === 2, quiet = mine && s.quiet, rr = mine ? 46 : 26;
            if (quiet) { g.globalCompositeOperation = "source-over"; g.strokeStyle = "rgba(111,198,201,.7)"; g.lineWidth = 3; g.beginPath(); g.arc(bx, by, rr * 0.5, 0, TAU); g.stroke(); g.globalCompositeOperation = "lighter"; }
            else glow(g, bx, by, rr, TEAL, mine ? 0.55 : 0.3);
        }
        g.globalCompositeOperation = "source-over";
    }

    // ---- 5. The seafront: palms along the promenade; the bus's lights run along it once you're on board
    function sea(g, W, H, s) {
        var hz = ground(W, H) - H * 0.04; sky(g, W, H, s.k, hz);
        glow(g, W * 0.7, hz, W * 0.45, [240, 140, 90], 0.4 * (1 - s.k));
        var sg = g.createLinearGradient(0, hz, 0, H); sg.addColorStop(0, rgb(mix([70, 62, 86], [12, 16, 26], s.k))); sg.addColorStop(1, "#05070B"); g.fillStyle = sg; g.fillRect(0, hz, W, H - hz);
        for (var j = 0; j < 40; j++) { var y = hz + 6 + Math.pow(hash(j, 3.3), 1.6) * (H - hz), w = 20 + hash(j, 7.1) * 120; g.fillStyle = rgb(s.k > 0.5 ? [220, 228, 255] : [255, 190, 140], 0.05 + 0.08 * hash(j, 1.9)); g.fillRect(W * (0.55 + 0.3 * (hash(j, 5.2) - 0.5)) - w / 2, y, w, 1.5); }
        var py = hz - 4; g.fillStyle = "#06080B"; g.fillRect(0, py, W, 8);
        for (var i = 0; i < 14; i++) { var px = (i + 0.5) * W / 14 + (hash(i, 2.1) - 0.5) * 30; g.fillStyle = "#06080B"; palm(g, px, py, 70 + hash(i, 4.4) * 50, 10 - hash(i, 8.8) * 20); }
        for (i = 0; i < 20; i++) { var lx = (i + 0.25) * W / 20; glow(g, lx, py - 30, 16, AMBER, 0.5 * (0.4 + 0.6 * s.k)); }
        var u = s.ride; if (u > 0 && u < 1) { var bx = W * (-0.05 + 1.1 * u); [-12, 12].forEach(function (k) { glow(g, bx + k, py - 4, 34, TEAL, 0.7); }); }
    }

    // ---- 6. The clock: the time Cinna gives back, as an arc you keep until it's time to go
    function clock(g, W, H, s) {
        g.fillStyle = rgb(mix([14, 20, 32], [6, 8, 12], s.k)); g.fillRect(0, 0, W, H);
        var cx = W * (W >= 900 ? 0.66 : 0.5), cy = H * (W >= 900 ? 0.5 : 0.42), R = Math.min(W, H) * (W >= 900 ? 0.4 : 0.36);
        var ang = function (sec) { return (sec % 3600) / 3600 * TAU - Math.PI / 2; };
        g.strokeStyle = "rgba(247,243,234,.12)"; g.lineWidth = 1; g.beginPath(); g.arc(cx, cy, R, 0, TAU); g.stroke();
        for (var m = 0; m < 60; m++) { var a = m / 60 * TAU, L = m % 5 ? 6 : 16; g.strokeStyle = m % 5 ? "rgba(247,243,234,.18)" : "rgba(247,243,234,.4)"; g.lineWidth = m % 5 ? 1 : 2; g.beginPath(); g.moveTo(cx + Math.cos(a) * (R - L), cy + Math.sin(a) * (R - L)); g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); g.stroke(); }
        var now = ang(s.sec), go = ang(s.LEAVE), board = ang(s.BOARD);
        if (s.sec < s.LEAVE) { g.strokeStyle = "rgba(111,198,201,.85)"; g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.arc(cx, cy, R * 0.86, now, go); g.stroke(); } // time kept, at home
        g.strokeStyle = "rgba(255,190,120,.6)"; g.lineWidth = 3; g.beginPath(); g.arc(cx, cy, R * 0.86, go, board); g.stroke(); // the walk
        [[go, "Leave"], [board, "Bus"]].forEach(function (p) { var x = cx + Math.cos(p[0]) * R * 0.74, y = cy + Math.sin(p[0]) * R * 0.74; g.fillStyle = "rgba(247,243,234,.75)"; g.font = "600 11px Commissioner, system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(p[1].toUpperCase(), x, y); });
        g.strokeStyle = "#F7F3EA"; g.lineWidth = 3; g.lineCap = "round"; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(now) * R * 0.92, cy + Math.sin(now) * R * 0.92); g.stroke();
        var hr = ((s.sec / 3600) % 12) / 12 * TAU - Math.PI / 2; g.lineWidth = 5; g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(hr) * R * 0.5, cy + Math.sin(hr) * R * 0.5); g.stroke();
        g.fillStyle = "#F7F3EA"; g.beginPath(); g.arc(cx, cy, 5, 0, TAU); g.fill();
    }

    window.EveningBG = { sky: skyline, stop: stop, window: windowView, lights: lights, sea: sea, clock: clock };
})();
