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
    // RFC 6068 wants CRLF line breaks; some Windows mail apps drop the body otherwise
    location.href = 'mailto:' + ADDR + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body.replace(/\n/g, '\r\n'));
    // Some email apps ignore the written-in note, so show it here too, ready to copy
    sent.querySelector('.subj').textContent = subject;
    sent.querySelector('pre').textContent = body;
    sent.hidden = false; sent.scrollIntoView({ block: 'nearest' });
  });

  const sent = document.createElement('div'); sent.className = 'sent'; sent.hidden = true; sent.setAttribute('aria-live', 'polite');
  sent.innerHTML = '<p class="h">Your email app should now be open with this note in it. If it came up empty, copy the note and paste it into an email to <b>' + ADDR + '</b>.</p>'
    + '<p class="subj"></p><pre></pre><div class="send"><button class="pill cp" type="button">Copy the note</button><button class="quiet cpa" type="button">Copy the address</button></div>';
  form.append(sent);
  async function put(txt, btn, label) {
    try { await navigator.clipboard.writeText(txt); btn.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren(sent.querySelector('pre')); btn.textContent = 'Selected, press copy'; }
    setTimeout(() => btn.textContent = label, 2400);
  }
  sent.querySelector('.cp').addEventListener('click', e => put('Subject: ' + sent.querySelector('.subj').textContent + '\n\n' + sent.querySelector('pre').textContent, e.target, 'Copy the note'));
  sent.querySelector('.cpa').addEventListener('click', e => put(ADDR, e.target, 'Copy the address'));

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
