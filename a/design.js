/* The design page: videos play only while they are on screen, the farewell edit is drawn across by the scroll, and
   the book paintings change on a tap. Without JavaScript every piece is still there: posters for the videos, and
   the strip scrolls sideways by hand. */
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const vids = document.querySelectorAll('.dz video');
  if (still) vids.forEach((v) => { v.controls = true; });
  else {
    const io = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => {
      if (isIntersecting) { v.preload = 'auto'; v.play().catch(() => { v.controls = true; }); } else v.pause();
    }), { threshold: 0.25 });
    vids.forEach((v) => io.observe(v));
  }

  const edit = document.querySelector('.dz-edit');
  if (edit && !still) {
    const strip = edit.querySelector('.dz-strip'), img = strip.querySelector('img');
    edit.classList.add('live');
    let queued = false;
    const draw = () => {
      queued = false;
      const r = edit.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
      const pad = parseFloat(getComputedStyle(strip).paddingLeft);
      img.style.setProperty('--x', `${-p * Math.max(0, img.offsetWidth + 2 * pad - strip.clientWidth)}px`);
    };
    const ask = () => { if (!queued) { queued = true; requestAnimationFrame(draw); } };
    addEventListener('scroll', ask, { passive: true }); addEventListener('resize', ask); draw();
  }

  // match edits: nothing is asked of TikTok until someone presses play; without JavaScript the links open TikTok
  const match = document.querySelector('.dz-match');
  if (match) {
    const fig = match.querySelector('figure'), stage = fig.querySelector('.dz-stage'), games = [...match.querySelectorAll('.dz-games a')];
    const own = (e) => e.metaKey || e.ctrlKey || e.shiftKey || e.button;
    let frame = null;
    const play = (g) => {
      frame?.remove();
      frame = document.createElement('iframe');
      frame.title = `The edit: ${g.querySelector('span').textContent}`;
      frame.allow = 'autoplay; fullscreen; encrypted-media'; frame.allowFullscreen = true;
      frame.src = `https://www.tiktok.com/player/v1/${g.dataset.tt}?autoplay=1&loop=1&rel=0&description=0&music_info=0`;
      stage.hidden = true; fig.append(frame);
    };
    const current = () => games.find((g) => g.getAttribute('aria-current') === 'true');
    stage.addEventListener('click', (e) => { if (own(e)) return; e.preventDefault(); play(current()); frame.focus(); });
    games.forEach((g) => g.addEventListener('click', (e) => {
      if (own(e)) return;
      e.preventDefault();
      games.forEach((o) => (o === g ? o.setAttribute('aria-current', 'true') : o.removeAttribute('aria-current')));
      stage.href = g.href; stage.setAttribute('aria-label', `Play the edit: ${g.querySelector('span').textContent}`);
      stage.querySelector('img').src = `/assets/design/edit-${g.dataset.pic}-1080.webp`;
      play(g);
      if (matchMedia('(max-width: 820px)').matches) fig.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    }));
    new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) frame?.contentWindow?.postMessage({ type: 'pause', value: null, 'x-tiktok-player': true }, 'https://www.tiktok.com');
    }).observe(fig);
  }

  const film = document.querySelector('.dz-film');
  if (film) {
    const v = film.querySelector('video'), base = '/assets/books/plates/';
    film.querySelectorAll('.dz-shelf button').forEach((b) => b.addEventListener('click', () => {
      film.querySelectorAll('.dz-shelf button').forEach((o) => o.setAttribute('aria-pressed', o === b));
      v.poster = `${base}${b.dataset.book}-pano-2560.webp`;
      v.innerHTML = `<source src="${base}${b.dataset.book}-pano-loop.webm" type="video/webm"><source src="${base}${b.dataset.book}-pano-loop.mp4" type="video/mp4">`;
      v.load(); if (!still) v.play().catch(() => {});
    }));
  }
})();
