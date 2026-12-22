/* The opening: "I build software for" and then, one at a time, the people each work is for, in its own colour,
   beside its own mark. After a full turn it rests on the motto; a tap on a line goes to that work. */
(() => {
  const list = document.querySelector('.hero .whom'); if (!list) return;
  const items = [...list.children], still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) { list.classList.add('all'); return; }
  let i = -1, t = 0, paused = false;
  const show = (k) => { items.forEach((li, j) => { li.classList.toggle('on', j === k); li.classList.toggle('past', j === (k - 1 + items.length) % items.length && k >= 0); }); };
  const next = () => {
    if (paused) { t = setTimeout(next, 600); return; }
    i = (i + 1) % items.length; show(i);
    if (i === items.length - 1) list.closest('.hero').classList.add('rest');
    t = setTimeout(next, i === items.length - 1 ? 3200 : 2100);
  };
  list.addEventListener('pointerenter', () => { paused = true; });
  list.addEventListener('pointerleave', () => { paused = false; });
  // with the prologue above it, the turn starts only when the hero comes into view
  const hero = list.closest('.hero');
  if (document.querySelector('.pro, .pp') && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { io.disconnect(); t = setTimeout(next, 500); } }, { threshold: 0.5 });
    io.observe(hero);
  } else t = setTimeout(next, 500);
})();
