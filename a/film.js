/* Cinna's hero film: the arches build, the camera flies through the door into Larnaca's own arches, the name
   and the phone arrive. CSS does the timing (.film.play); this starts it, replays it, and skips it under
   reduced motion. */
(() => {
  const f = document.getElementById('film'); if (!f) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const play = () => { f.classList.remove('play', 'done'); void f.offsetWidth; f.classList.add('play'); };
  if (still) { f.classList.add('done'); return; }
  const img = f.querySelector('.poster');
  (img.complete ? Promise.resolve() : new Promise((r) => { img.onload = img.onerror = r; })).then(play);
  f.querySelector('.replay').addEventListener('click', play);
})();
