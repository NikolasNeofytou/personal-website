/* The studio rail: the paddles move it one piece at a time and dim at either end. */
(() => {
  const rail = document.querySelector('.studio .rail'); if (!rail) return;
  const pads = [...document.querySelectorAll('.studio .pad')];
  const step = () => { const s = rail.querySelector('.slide'); return s ? s.getBoundingClientRect().width + parseFloat(getComputedStyle(rail).columnGap || 0) : rail.clientWidth * 0.8; };
  pads.forEach((b) => b.addEventListener('click', () => rail.scrollBy({ left: step() * +b.dataset.dir, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })));
  const ends = () => { pads[0].disabled = rail.scrollLeft < 4; pads[1].disabled = rail.scrollLeft > rail.scrollWidth - rail.clientWidth - 4; };
  rail.addEventListener('scroll', ends, { passive: true }); addEventListener('resize', ends); ends();
})();
