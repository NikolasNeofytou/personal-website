/* /fons/: the two forms, the films and the water (fons-water.js). A sign-up goes to fons' own database through its dashboard
   (fons repo, apps/dashboard/src/app/api/waitlist, ADR 043). Sent as plain text, so there is no CORS preflight. */
(() => {
  const LIST = 'https://fons-nine.vercel.app/api/waitlist';

  // the films play only while they are seen, and wait for a tap under reduced motion
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => (isIntersecting ? v.play().catch(() => { v.controls = true; }) : v.pause())), { threshold: 0.25 });
  document.querySelectorAll('.fl video').forEach((v) => { if (still) v.controls = !v.hasAttribute('aria-hidden'); else seen.observe(v); });

  // the spring rises once, then keeps running: data-loop is the second its running part starts at
  document.querySelectorAll('.fl video[data-loop]').forEach((v) => v.addEventListener('ended', () => { v.currentTime = +v.dataset.loop; v.play(); }));

  fonsRiver(document.querySelector('.river'), { shore: '#fff' });

  /* towns: completed from this list, and one written in Latin letters or without accents becomes the Greek name.
     Any other place is taken as it is written. */
  const TOWNS = `Κοζάνη kozani|Πτολεμαΐδα ptolemaida|Γρεβενά grevena|Καστοριά kastoria|Φλώρινα florina|Σιάτιστα siatista|Σέρβια servia|Βέροια veroia veria|Νάουσα naousa|Αλεξάνδρεια alexandreia|Κατερίνη katerini|Θεσσαλονίκη thessaloniki salonica saloniki|Γιαννιτσά giannitsa|Έδεσσα edessa|Κιλκίς kilkis|Σέρρες serres|Δράμα drama|Καβάλα kavala|Ξάνθη xanthi|Κομοτηνή komotini|Αλεξανδρούπολη alexandroupoli|Ορεστιάδα orestiada|Ιωάννινα ioannina giannena γιαννενα|Άρτα arta|Πρέβεζα preveza|Ηγουμενίτσα igoumenitsa|Λάρισα larisa larissa|Βόλος volos|Τρίκαλα trikala|Καρδίτσα karditsa|Ελασσόνα elassona|Λαμία lamia|Λιβαδειά livadeia|Θήβα thiva|Χαλκίδα chalkida halkida|Αθήνα athina athens|Πειραιάς peiraias piraeus|Πάτρα patra patras|Αγρίνιο agrinio|Μεσολόγγι mesolongi|Κόρινθος korinthos corinth|Τρίπολη tripoli|Ναύπλιο nafplio|Άργος argos|Σπάρτη sparti|Καλαμάτα kalamata|Πύργος pyrgos|Ηράκλειο irakleio heraklion iraklio|Χανιά chania hania|Ρέθυμνο rethymno|Άγιος Νικόλαος agios nikolaos|Κέρκυρα kerkyra corfu|Ζάκυνθος zakynthos|Ρόδος rodos rhodes|Μυτιλήνη mytilini|Χίος chios|Σάμος samos|Λευκωσία lefkosia nicosia|Λεμεσός lemesos limassol|Λάρνακα larnaka larnaca|Πάφος pafos paphos|Παραλίμνι paralimni|Αγία Νάπα agia napa ayia napa`
    .split('|').map((x) => { const [, name, latin] = x.match(/^(.+?)(?: ((?:[a-z]|γιαν).*))?$/); return { name, latin: latin ?? '' }; });
  const plain = (x) => x.trim().toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/ς/g, 'σ').replace(/\s+/g, ' ');
  document.getElementById('poleis').append(...TOWNS.map(({ name }) => new Option(name, name)));
  const town = (x) => TOWNS.find((t) => plain(t.name) === plain(x) || ` ${plain(t.latin)} `.includes(` ${plain(x)} `) && plain(x).length > 3)?.name ?? x;

  /* emails: a domain one or two slips away from a common one is asked about, never changed by itself */
  const MAILS = ['gmail.com', 'yahoo.gr', 'yahoo.com', 'hotmail.com', 'hotmail.gr', 'outlook.com', 'outlook.com.gr', 'icloud.com', 'windowslive.com', 'live.com', 'otenet.gr', 'cytanet.com.cy', 'me.com', 'msn.com', 'live.gr', 'mail.com', 'ymail.com', 'gmx.com', 'aol.com', 'proton.me', 'protonmail.com'];
  const slips = (a, b) => {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[a.length][b.length];
  };
  const meant = (email) => {
    const at = email.lastIndexOf('@'), domain = email.slice(at + 1).toLowerCase();
    if (at < 1 || domain.length < 5 || MAILS.includes(domain)) return null;
    const [best] = MAILS.map((m) => [slips(domain, m), m]).sort((a, b) => a[0] - b[0]);
    return best[0] <= (best[1].length > 8 ? 2 : 1) ? email.slice(0, at + 1) + best[1] : null;
  };

  /* phones: the country's own length and first digit, spaced as people say it */
  const COUNTRY = {
    '+30': { ok: /^(69\d{8}|2\d{9})$/, max: 10, eg: '690 000 0000', say: 'Ένας ελληνικός αριθμός έχει 10 ψηφία και αρχίζει από 2 ή 69.', cut: (n) => (/^(69|21)/.test(n) ? [3, 3, 4] : [5, 5]) },
    '+357': { ok: /^[29]\d{7}$/, max: 8, eg: '96 000000', say: 'Ένας κυπριακός αριθμός έχει 8 ψηφία και αρχίζει από 2 ή 9.', cut: () => [2, 6] },
    '': { ok: /^\+[1-9]\d{7,14}$/, max: 16, eg: '+49 000 0000000', say: 'Γράψε τον με τον κωδικό της χώρας, π.χ. +49.', cut: null },
  };
  const digits = (cc, x) => { const n = x.replace(/[^\d+]/g, '').replace(/^00/, '+').replace(/(?!^)\+/g, ''); return cc ? n.replace(/^\+/, '').slice(0, COUNTRY[cc].max) : n && (n[0] === '+' ? n : `+${n}`).slice(0, 16); };
  const spaced = (cc, n) => { const cut = COUNTRY[cc].cut?.(n); if (!cut) return n; let at = 0; return cut.map((k) => n.slice(at, (at += k))).filter(Boolean).join(' '); };
  const phone = (input, cc) => {
    const typed = input.value.replace(/[^\d+]/g, '').replace(/^00/, '+');
    if (typed[0] === '+') { // typed or pasted with its code: the code moves to its own box
      const code = ['+357', '+30'].find((c) => typed.startsWith(c));
      if (code) { cc.value = code; input.value = typed.slice(code.length); } else if (typed.length > 3) cc.value = ''; else if (cc.value) { input.value = typed; return; }
    }
    cc.previousElementSibling.textContent = cc.value || 'Άλλη';
    // keep the cursor beside the digit it was beside
    const before = input.value.slice(0, input.selectionStart).replace(/[^\d+]/g, '').length + (cc.value || !typed || typed[0] === '+' ? 0 : 1);
    input.value = spaced(cc.value, digits(cc.value, input.value));
    let at = 0; for (let k = 0; at < input.value.length && k < before; at++) if (input.value[at] !== ' ') k++;
    if (document.activeElement === input) input.setSelectionRange(at, at);
    input.placeholder = COUNTRY[cc.value].eg;
  };

  /* what is wrong with a field, or '' */
  const WRONG = {
    email: (x) => (!x ? 'Γράψε το email σου.' : /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(x) ? '' : x.includes('@') ? 'Λείπει κάτι μετά το @, π.χ. gmail.com.' : 'Ένα email έχει @, π.χ. onoma@gmail.com.'),
    phone: (x, form) => { const cc = form.elements.cc.value; return !x ? 'Γράψε το τηλέφωνό σου.' : COUNTRY[cc].ok.test(digits(cc, x)) ? '' : COUNTRY[cc].say; },
    shop: (x) => (x ? '' : 'Γράψε το όνομα του μαγαζιού.'),
    town: (x) => (x.length > 1 ? '' : 'Γράψε την πόλη.'),
  };
  const DONE = {
    customer: (d) => ['Είσαι στη λίστα.', `Σου στέλνουμε ένα email στο ${d.email}. Αν δεν το δεις, κοίτα και στα ανεπιθύμητα. Το επόμενο έρχεται όταν ανοίξει το fons στην πόλη σου.`],
    shop: (d, shown) => ['Το λάβαμε.', `Θα πάρουμε στο ${shown}.${d.email ? ` Στέλνουμε και ένα email στο ${d.email}, με το τι θα γίνει.` : ''}`],
  };

  for (const form of document.querySelectorAll('.join')) {
    const err = form.querySelector('.err'), go = form.querySelector(':scope > button'), label = go.textContent, cc = form.elements.cc;
    const fields = [...form.querySelectorAll('.f input')];

    let pressed = false;
    go.addEventListener('pointerdown', () => { pressed = true; });
    addEventListener('pointerup', () => { setTimeout(() => { pressed = false; }); });
    addEventListener('pointercancel', () => { pressed = false; });

    // red with a reason, or a tick; an empty optional field is neither
    const mark = (input) => {
      const x = input.value.trim(), f = input.closest('.f'), hint = f.querySelector('.hint');
      const wrong = !x && !input.required ? '' : WRONG[input.name](x, form);
      f.classList.toggle('bad', !!wrong); f.classList.toggle('ok', !!x && !wrong);
      if (wrong) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
      hint.textContent = wrong;
      const better = input.name === 'email' && !wrong && x && meant(x);
      if (better) {
        f.classList.remove('ok');
        const fix = document.createElement('button'); fix.type = 'button'; fix.textContent = `Μήπως εννοείς ${better};`;
        fix.addEventListener('click', () => { input.value = better; mark(input); input.focus(); });
        hint.append(fix);
      }
      return !wrong;
    };

    for (const input of fields) {
      input.addEventListener('input', () => {
        err.hidden = true;
        if (input.name === 'phone') phone(input, cc);
        // while typing, a mistake clears as soon as it is fixed, and a new one waits until they leave the field
        const f = input.closest('.f');
        if (f.classList.contains('bad') || input.name === 'phone') { if (!WRONG[input.name](input.value.trim(), form)) mark(input); else if (!f.classList.contains('bad')) f.classList.remove('ok'); }
        else { f.classList.remove('ok'); f.querySelector('.hint').textContent = ''; }
      });
      input.addEventListener('blur', () => {
        if (input.name === 'town') input.value = town(input.value.trim());
        if (input.name === 'email') input.value = input.value.replace(/\s/g, '');
        // a message that appears under a pressed button would move the button away from the finger; submitting marks it anyway
        if (input.value.trim() && !pressed) mark(input);
      });
    }
    cc?.addEventListener('change', () => { const input = form.elements.phone; if (cc.value && input.value[0] === '+') input.value = ''; phone(input, cc); if (input.value) mark(input); input.focus(); });

    form.addEventListener('submit', async (e) => {
      e.preventDefault(); err.hidden = true;
      form.elements.town.value = town(form.elements.town.value.trim());
      const bad = fields.filter((input) => !mark(input));
      if (bad.length) { bad[0].focus(); return; }
      const d = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, x.trim()]));
      const shown = [d.cc === '+30' ? '' : d.cc, d.phone].filter(Boolean).join(' ');
      if (cc) { d.phone = d.cc + digits(d.cc, d.phone); delete d.cc; }
      go.disabled = true; go.textContent = 'Στέλνεται…';
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
        const r = await fetch(LIST, { method: 'POST', body: JSON.stringify({ kind: form.dataset.kind, ...d }), signal: ctl.signal });
        clearTimeout(t);
        if (!r.ok) throw new Error(r.status);
        const box = document.createElement('div'); box.className = 'join done'; box.tabIndex = -1; box.setAttribute('role', 'status');
        DONE[form.dataset.kind](d, shown).forEach((text, i) => { const p = document.createElement('p'); if (!i) p.className = 'yes'; p.textContent = text; box.append(p); });
        // the form becomes water, and the water becomes the sign of fons
        const water = document.createElement('canvas'); water.className = 'gather'; water.setAttribute('aria-hidden', 'true'); box.prepend(water);
        box.classList.add('wait');
        form.replaceWith(box); box.focus({ preventScroll: true });
        const sign = fonsRiver(water, { size: 118, at: 'left' });
        setTimeout(() => { sign.gather(); setTimeout(() => box.classList.remove('wait'), still ? 0 : 900); }, still ? 0 : 500);
      } catch {
        go.disabled = false; go.textContent = label;
        err.textContent = 'Δεν στάλθηκε. Δοκίμασε ξανά σε λίγο, ή γράψε μας στο support@fonsapp.com.'; err.hidden = false;
      }
    });
  }
})();
