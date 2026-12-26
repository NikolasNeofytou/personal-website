/* /fons/: the two forms and the two films. A sign-up goes to fons' own database through its dashboard
   (fons repo, apps/dashboard/src/app/api/waitlist, ADR 043). Sent as plain text, so there is no CORS preflight. */
(() => {
  const LIST = 'https://fons-nine.vercel.app/api/waitlist';

  // the films play only while they are seen, and wait for a tap under reduced motion
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const seen = new IntersectionObserver((es) => es.forEach(({ target: v, isIntersecting }) => (isIntersecting ? v.play().catch(() => { v.controls = true; }) : v.pause())), { threshold: 0.25 });
  document.querySelectorAll('.fl video').forEach((v) => { if (still) v.controls = !v.hasAttribute('aria-hidden'); else seen.observe(v); });

  const CHECK = {
    email: (x, need) => (!x && !need) || /^[^\s@]+@[^\s@]+\.[^\s@.]{2,}$/.test(x) || 'Το email δεν φαίνεται σωστό.',
    phone: (x) => { const n = x.replace(/\D/g, '').length; return (n >= 8 && n <= 15) || 'Το τηλέφωνο δεν φαίνεται σωστό.'; },
    shop: (x) => !!x || 'Γράψε το όνομα του μαγαζιού.',
    town: (x) => !!x || 'Γράψε την πόλη.',
  };
  const DONE = {
    customer: (d) => ['Είσαι στη λίστα.', `Σου στέλνουμε ένα email στο ${d.email}. Αν δεν το δεις, κοίτα και στα ανεπιθύμητα. Το επόμενο έρχεται όταν ανοίξει το fons στην πόλη σου.`],
    shop: (d) => ['Το λάβαμε.', `Θα πάρουμε στο ${d.phone}.${d.email ? ` Στέλνουμε και ένα email στο ${d.email}, με το τι θα γίνει.` : ''}`],
  };

  for (const form of document.querySelectorAll('.join')) {
    const err = form.querySelector('.err'), go = form.querySelector('button'), label = go.textContent;
    const fail = (text, field) => { err.textContent = text; err.hidden = false; if (field) { field.setAttribute('aria-invalid', 'true'); field.focus(); } };
    form.addEventListener('input', (e) => { e.target.removeAttribute('aria-invalid'); err.hidden = true; });
    form.addEventListener('submit', async (e) => {
      e.preventDefault(); err.hidden = true;
      const d = Object.fromEntries([...new FormData(form)].map(([k, x]) => [k, x.trim()]));
      for (const k of Object.keys(d)) {
        const ok = CHECK[k]?.(d[k], form.elements[k].required) ?? true;
        if (ok !== true) { fail(ok, form.elements[k]); return; }
      }
      go.disabled = true; go.textContent = 'Στέλνεται…';
      try {
        const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), 12000);
        const r = await fetch(LIST, { method: 'POST', body: JSON.stringify({ kind: form.dataset.kind, ...d }), signal: ctl.signal });
        clearTimeout(t);
        if (!r.ok) throw new Error(r.status);
        const box = document.createElement('div'); box.className = 'join done'; box.tabIndex = -1; box.setAttribute('role', 'status');
        DONE[form.dataset.kind](d).forEach((text, i) => { const p = document.createElement('p'); if (!i) p.className = 'yes'; p.textContent = text; box.append(p); });
        form.replaceWith(box); box.focus({ preventScroll: true });
      } catch {
        go.disabled = false; go.textContent = label;
        fail('Δεν στάλθηκε. Δοκίμασε ξανά σε λίγο, ή γράψε μας στο support@fonsapp.com.');
      }
    });
  }
})();
