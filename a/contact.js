// The contact doors: pick who you are, write a short note, and it opens in your own email app.
// Without JS each door is a plain mailto link with its subject set.
(() => {
  const sec = document.getElementById('contact'); if (!sec) return;
  const ADDR = 'nikolas@nikolasneofytou.com';
  const doors = [...sec.querySelectorAll('.door')], form = sec.querySelector('.note');
  const about = form.querySelector('[data-about]');
  const TITLE = { project: 'about a project', hire: 'about a role', app: 'about one of the apps', together: 'about making something together' };
  let cur = null;

  function open(door, focus = true) {
    cur = door;
    doors.forEach(d => { const on = d.dataset.door === door; d.setAttribute('aria-expanded', on); d.classList.toggle('on', on); });
    form.querySelectorAll('.when').forEach(w => { const on = w.dataset.for === door; w.hidden = !on; w.querySelectorAll('input,select,textarea').forEach(i => i.disabled = !on); });
    about.textContent = TITLE[door];
    form.hidden = false;
    if (focus) { form.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' }); form.querySelector('input[name=name]').focus({ preventScroll: true }); }
  }
  doors.forEach(d => d.addEventListener('click', e => { e.preventDefault(); open(d.dataset.door); }));

  const v = n => (form.elements[n] && !form.elements[n].disabled ? form.elements[n].value.trim() : '');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const name = v('name'); let subject, lines;
    if (cur === 'project') { subject = 'A project' + (name ? ' from ' + name : ''); lines = [v('what'), '', 'When: ' + v('when')]; }
    else if (cur === 'hire') { subject = 'A role' + (v('role') ? ': ' + v('role') : '') + (v('company') ? ' at ' + v('company') : ''); lines = [v('hiremsg')]; }
    else if (cur === 'app') { subject = '[' + v('app') + '] ' + (v('happened').split(/[.\n]/)[0].slice(0, 60) || 'A note'); lines = [v('happened'), '', v('device') ? 'On: ' + v('device') : '']; }
    else { subject = 'Let’s make something' + (name ? ', from ' + name : ''); lines = [v('idea'), '', v('link')]; }
    const body = ['Hi Nikolas,', '', ...lines.filter((l, i, a) => l || (i && a[i - 1])), '', name || ''].join('\n').replace(/\n{3,}/g, '\n\n').trim();
    location.href = 'mailto:' + ADDR + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
  });

  const copy = form.querySelector('.copy');
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(ADDR); copy.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren(form.querySelector('.fine b')); copy.textContent = 'Selected, press copy'; }
    setTimeout(() => copy.textContent = 'Copy the address', 2400);
  });

  // /contact/?for=app&app=VANA opens the right door with the app chosen
  const q = new URLSearchParams(location.search), f = q.get('for');
  if (TITLE[f]) { open(f, false); if (q.get('app')) form.elements.app.value = q.get('app'); }
})();
