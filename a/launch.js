/* Each work opens like an app: its launch film plays across the whole screen the first time you reach it, then the
   picture crops down into the work's icon, beside its name. CSS does the film (.launch.play); this starts it, measures
   where the icon sits, and skips straight to the icon under reduced motion. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CROP_AT = { cinna: 4300 }; // ms into the film when the picture starts closing into the icon
  document.querySelectorAll('section.launch').forEach((sec) => {
    const slot = sec.querySelector('.slot'), stage = sec.querySelector('.stage');
    const fit = () => {
      const r = sec.getBoundingClientRect(), q = slot.getBoundingClientRect();
      const R = q.width * 0.225;
      sec.style.setProperty('--clip', `inset(${q.top - r.top}px ${r.right - q.right}px ${r.bottom - q.bottom}px ${q.left - r.left}px round ${R}px)`);
      // where the picture's own arch is (fractions of the picture: centre x, y, width), so the crop can land on it
      const pw = sec.querySelector('.pw'), img = pw && pw.querySelector('img'); if (!img) return;
      const [fx, fy, fw] = pw.dataset.arch.split(' ').map(Number), W = r.width, H = r.height;
      const f = Math.max(W / img.width, H / img.height), Wd = img.width * f, Hd = img.height * f;
      const ax = (W - Wd) * 0.5 + fx * Wd, ay = (H - Hd) * 0.3 + fy * Hd, k = (q.width * 0.9) / (fw * Wd);
      const cx = q.left - r.left + q.width / 2, cy = q.top - r.top + q.height * 0.56;
      pw.style.setProperty('--ax', ax + 'px'); pw.style.setProperty('--ay', ay + 'px');
      pw.style.setProperty('--land', `translate(${cx - ax}px, ${cy - ay}px) scale(${k})`);
    };
    fit(); addEventListener('resize', fit);
    if (still) { sec.classList.add('done'); return; }
    const go = () => {
      fit(); sec.classList.add('play');
      setTimeout(() => { fit(); sec.classList.add('crop'); }, CROP_AT[sec.dataset.launch] || 4000);
      stage.addEventListener('transitionend', (e) => { if (e.propertyName === 'opacity' && sec.classList.contains('crop')) sec.classList.add('done'); });
    };
    const img = sec.querySelector('.poster');
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return; io.disconnect();
      if (img) { img.loading = 'eager'; (img.complete ? Promise.resolve() : new Promise((r) => { img.onload = img.onerror = r; })).then(go); } else go();
    }, { threshold: 0.55 });
    io.observe(sec);
  });
})();
