// "How it was made": play each story's commit history as a time-lapse, once, when it comes into view.
// The SVG is drawn in the page; this only hides the columns and lets them arrive day by day.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
  const fmt = d => { const [y, m, day] = d.split('-').map(Number); return `${day} ${M[m - 1]} ${y}`; };
  document.querySelectorAll('.lapse .tl').forEach(fig => {
    if (still) return;
    const cols = [...fig.querySelectorAll('g[data-d]')];
    const dayEl = fig.querySelector('[data-day]'), countEl = fig.querySelector('[data-count]');
    const t0 = Date.parse(fig.dataset.first), t1 = Date.parse(fig.dataset.last);
    const total = cols.reduce((s, g) => s + +g.dataset.n, 0);
    fig.classList.add('ready');
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const run = 5200, start = performance.now();
      let shown = 0, sum = 0;
      const tick = now => {
        const p = Math.min(1, (now - start) / run), t = t0 + (t1 - t0) * p;
        while (shown < cols.length && Date.parse(cols[shown].dataset.d) <= t) {
          cols[shown].classList.add('on'); sum += +cols[shown].dataset.n; shown++;
        }
        dayEl.textContent = fmt(new Date(t).toISOString().slice(0, 10));
        countEl.textContent = (p < 1 ? sum : total).toLocaleString('en');
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.5 });
    io.observe(fig);
  });
})();
