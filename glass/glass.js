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

    // ---------------------------------------------------------------- the laurel: the card's outline, each leaf its own glass
    // The card's path is one silhouette and its holes. Evenodd, it draws the card's lines (frosted, in the SVG).
    // The holes are the leaves, the open middle and three slivers of air; the leaves become glass.
    var AIR = [1, 2, 19, 24]; // the sliver in the ribbon, the wreath's open middle, two gaps between the stems
    var VB = { x: 312, y: 362, w: 400, h: 298 };
    function leafPath(w) {
        var d = $("laurelPath").getAttribute("d"), subs = d.split(/(?=M)/), s = w / VB.w, out = [];
        subs.forEach(function (sp, i) {
            if (i === 0 || AIR.indexOf(i) >= 0) return;
            var k = 0;
            out.push(sp.replace(/-?\d*\.?\d+/g, function (n) { var v = (k++ % 2 === 0) ? (+n - VB.x) * s : (+n - VB.y) * s; return v.toFixed(2); }));
        });
        return out.join("");
    }

    // ---------------------------------------------------------------- the hero's glass
    var heroImg = $("heroImg"), lensGlass = null, leavesGlass = null;
    ready(heroImg, function () {
        document.querySelectorAll(".bar .pill").forEach(function (p) { glass(p, { backdrop: heroImg, bevel: 9, thickness: 14 }); });
        glass($("dock"), { backdrop: heroImg, bevel: 20, thickness: 30 });
        if (hasMotion) lensGlass = glass($("lens"), { backdrop: heroImg, bevel: 24, thickness: 40 });
        var leaves = $("leaves");
        var cut = function () {
            var w = leaves.offsetWidth; if (!w) return;
            var path = leafPath(w);
            if (leavesGlass) leavesGlass.update({ path: path });
            else leavesGlass = glass(leaves, { backdrop: heroImg, bevel: Math.max(3, w / 60), thickness: Math.max(6, w / 30), path: path });
        };
        cut();
        var lastW = leaves.offsetWidth;
        new ResizeObserver(function () { if (leaves.offsetWidth !== lastW) { lastW = leaves.offsetWidth; cut(); } }).observe(leaves);
    });

    // the plates further down: glass over their own paintings, once they load
    var plateImg = $("plateImg"), contactImg = $("contactImg");
    ready(plateImg, function () { glass(document.querySelector(".plaque"), { backdrop: plateImg, bevel: 14, thickness: 22, frost: 7 }); });
    ready(contactImg, function () { glass(document.querySelector(".contact-card"), { backdrop: contactImg, bevel: 16, thickness: 26, frost: 9 }); });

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
