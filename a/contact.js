// The contact doors: pick who you are, write a short note, and it opens in your own email app.
// Without JS each door is a plain mailto link with its subject set.
(() => {
  const sec = document.getElementById('contact'); if (!sec) return;
  const ADDR = 'nikolas@nikolasneofytou.com';
  // Web3Forms access key: public by design (it only lets this form send to the inbox it was made for)
  const W3F_KEY = '3f7f5039-5dbf-4afc-9497-13cffed14b8f', SEND = 'https://api.web3forms.com/submit';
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
  function compose() {
    const name = v('name'); let subject, lines;
    if (cur === 'project') { subject = 'A project' + (name ? ' from ' + name : ''); lines = [v('what'), '', 'When: ' + v('when')]; }
    else if (cur === 'hire') { subject = 'A role' + (v('role') ? ': ' + v('role') : '') + (v('company') ? ' at ' + v('company') : ''); lines = [v('hiremsg')]; }
    else if (cur === 'app') { subject = '[' + v('app') + '] ' + (v('happened').split(/[.\n]/)[0].slice(0, 60) || 'A note'); lines = [v('happened'), '', v('device') ? 'On: ' + v('device') : '']; }
    else { subject = 'Let’s make something' + (name ? ', from ' + name : ''); lines = [v('idea'), '', v('link')]; }
    const body = ['Hi Nikolas,', '', ...lines.filter((l, i, a) => l || (i && a[i - 1])), '', name || ''].join('\n').replace(/\n{3,}/g, '\n\n').trim();
    return { subject, body };
  }
  function showNote({ subject, body }, html) {
    sent.querySelector('.h').innerHTML = html;
    sent.querySelector('.subj').textContent = subject;
    sent.querySelector('pre').textContent = body;
    sent.querySelectorAll('.subj,pre,.send').forEach(x => x.hidden = false);
    sent.hidden = false; sent.scrollIntoView({ block: 'nearest' });
  }
  function viaMail(note) {
    // RFC 6068 wants CRLF line breaks; some Windows mail apps drop the body otherwise
    location.href = 'mailto:' + ADDR + '?subject=' + encodeURIComponent(note.subject) + '&body=' + encodeURIComponent(note.body.replace(/\n/g, '\r\n'));
    // and some ignore the written-in note entirely, so show it here too, ready to copy
    showNote(note, 'Your email app should now be open with this note in it. If it came up empty, copy the note and paste it into an email to <b>' + ADDR + '</b>.');
  }
  const err = form.querySelector('.err'), go = form.querySelector('button[type=submit]');
  form.addEventListener('submit', async e => {
    e.preventDefault(); err.hidden = true;
    const nm = form.elements.name, em = form.elements.email;
    if (!nm.value.trim()) { err.textContent = 'Your name, please.'; err.hidden = false; nm.focus(); return; }
    if (!em.checkValidity() || !em.value.trim()) { err.textContent = 'An email I can write back to, please.'; err.hidden = false; em.focus(); return; }
    const note = compose();
    if (!W3F_KEY) { viaMail(note); return; } // no sending service set up: the email app it is
    go.disabled = true; go.textContent = 'Sending…';
    try {
      // Web3Forms relays the note to the inbox; reply-to is the visitor
      // never leave the visitor on "Sending…": give up after 10 s and fall back to the email app
      const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 10000);
      // sent as form data, a "simple" request with no CORS preflight to be refused
      const fd = new FormData();
      Object.entries({ access_key: W3F_KEY, subject: note.subject, from_name: 'nikolasneofytou.com', name: v('name'), email: v('email'), replyto: v('email'), message: note.body }).forEach(([k, x]) => fd.append(k, x));
      const r = await fetch(SEND, { method: 'POST', signal: ctl.signal, headers: { Accept: 'application/json' }, body: fd });
      const j = await r.json().catch(() => ({})); clearTimeout(t);
      if (!r.ok || String(j.success) !== 'true') throw new Error(j.message || r.status);
      form.querySelectorAll('.two, .when, .send, .fine, .to').forEach(x => x.hidden = true);
      showNote(note, '<b>Sent.</b> Thank you, ' + v('name').split(' ')[0].replace(/[<&>]/g, '') + '. I’ll write back to <b>' + v('email').replace(/[<&>]/g, '') + '</b>.');
      sent.querySelector('.send').hidden = true;
    } catch (x) {
      err.textContent = 'That didn’t go through from here. Your email app will open with the note instead.'; err.hidden = false;
      viaMail(note);
    } finally { go.disabled = false; go.textContent = 'Send'; }
  });
  form.querySelector('.mail').addEventListener('click', () => viaMail(compose()));

  const sent = document.createElement('div'); sent.className = 'sent'; sent.hidden = true; sent.setAttribute('aria-live', 'polite');
  sent.innerHTML = '<p class="h"></p>'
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
    setTimeout(() => copy.textContent = 'Copy', 2400);
  });

  // /contact/?for=app&app=VANA opens the right door with the app chosen
  const q = new URLSearchParams(location.search), f = q.get('for');
  if (TITLE[f]) {
    open(f, false);
    if (q.get('app')) form.elements.app.value = q.get('app');
    // ?ask= fills the first box of that door, e.g. a TestFlight request from a story page
    const box = form.querySelector(`.when[data-for="${f}"] textarea`);
    if (q.get('ask') && box && !box.value) box.value = q.get('ask').slice(0, 300);
  }
})();
