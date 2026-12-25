import { API, KEY } from './config.js';
import { WORDS, APP, reminder, invite } from './words.js';
import { wallNow, addDays, daysBetween, dow, sayDay, sayTime, askBy, cleared, suggest, todo, toIcs } from './logic.js';

const $ = id => document.getElementById(id), app = $('app'), sheet = $('sheet');
const key = () => (location.hash.match(/^#k=([a-z0-9]{20,})$/) || [])[1];
let S = null, lang = null, pics = {};

// Everything that came from a person goes in as text, never as markup.
function h(tag, props = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (v == null || v === false) continue;
    if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
    else if (k in el && !['list', 'form'].includes(k) && typeof v !== 'string') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...kids.flat(9).filter(x => x != null && x !== false));
  return el;
}
const btn = (text, cls, onclick, more = {}) => h('button', { type: 'button', class: cls, onclick, ...more }, text);
let hush; const say = text => { $('say').textContent = text; clearTimeout(hush); hush = setTimeout(() => $('say').textContent = '', 6000); };

async function rpc(name, args = {}) {
  const r = await fetch(`${API}/rest/v1/rpc/posts_${name}`, { method: 'POST', headers: { apikey: KEY, 'Content-Type': 'application/json' }, body: JSON.stringify({ k: key(), ...args }) });
  const text = await r.text(); let body = null; try { body = text ? JSON.parse(text) : null; } catch {}
  if (!r.ok) throw Object.assign(new Error(body?.message || 'The connection failed'), { code: body?.code });
  return body;
}
const project = id => S.projects.find(p => p.id === id);
const urlFor = k => `${location.origin}${location.pathname}#k=${k}`;

async function load(quiet) {
  if (!key()) return gate('This page opens with a private link.', 'Ask Nikolas for yours. · Ζήτησε τον δικό σου σύνδεσμο από τον Νικόλα.');
  try { S = await rpc('open'); } catch (e) {
    if (quiet) return;
    return e.code === '28000' ? gate('This link no longer works.', 'Ask Nikolas for a new one. · Ζήτησε νέο σύνδεσμο από τον Νικόλα.')
      : gate('The plan could not be reached.', 'Check your connection, then try again.', btn('Try again', 'go', () => load()));
  }
  draw();
}
function gate(title, text, more) { app.removeAttribute('aria-busy'); app.replaceChildren(h('main', { class: 'gate' }, h('h1', {}, title), h('p', {}, text), more)); }
async function act(fn, done, close = true) {
  try { await fn(); await load(true); if (close && sheet.open) sheet.close(); if (done) say(done); return true; }
  catch (e) { say(e.code ? `Not saved: ${e.message}.` : 'Not saved. Check your connection and try again.'); return false; }
}
async function copy(text, done) { try { await navigator.clipboard.writeText(text); say(done); } catch { openSheet('Copy this', h('textarea', { rows: 6, readonly: true, id: 'copybox' }, text)); $('copybox').select(); } }

// Pictures are asked for once each and kept until the piece changes.
function shots(c, first) {
  const box = h('div', { class: `shots ${c.kind === 'story' || c.kind === 'reel' || c.kind === 'video' ? 'tall' : ''}` });
  if (!c.pictures) { box.classList.add('blank'); box.append(h('span', {}, c.title)); return box; }
  const id = `${c.id}:${c.version}:${c.pictures}`;
  (pics[id] ||= rpc('pictures', { piece: c.id })).then(list => {
    (first ? list.slice(0, 1) : list).forEach((src, i) => /^data:image\/jpeg;base64,/.test(src) && box.append(h('img', { src, alt: first ? '' : WORDS[lang || 'en'].pics(i + 1, list.length) })));
  }, () => { delete pics[id]; });
  if (!first && c.pictures > 1) { box.tabIndex = 0; box.classList.add('many'); }
  return box;
}
// The seal: empty while it waits, whole once the yes is in.
const seal = c => h('span', { class: `seal ${c.state === 'posted' ? 'done' : c.verdict}`, 'aria-hidden': 'true' });
const phase = c => c.state === 'posted' ? 'posted' : c.verdict === 'change' ? 'change' : c.state === 'making' ? 'making' : cleared(c) ? 'ready' : 'waiting';
const latest = c => project(c.project).people.map(p => c.answers.filter(a => a.person === p.id && a.version === c.version).at(-1)).filter(Boolean);
const safeLink = u => /^https:\/\//.test(u) ? u : null;

function draw() {
  app.removeAttribute('aria-busy');
  const y = scrollY;
  S.me.role === 'owner' ? drawOwner() : drawMember();
  scrollTo(0, y);
}

/* ---------- the other person's page ---------- */
function drawMember() {
  let saved; try { saved = localStorage.getItem('posts-lang'); } catch {}
  lang = saved === 'en' || saved === 'el' ? saved : S.projects[0]?.lang || 'el';
  document.documentElement.lang = lang;
  const w = WORDS[lang], now = wallNow(), mine = c => latest(c).find(a => a.person === S.me.id);
  const open = c => project(c.project).needs_yes && (c.state === 'final' || c.state === 'set');
  const waiting = S.pieces.filter(c => open(c) && !mine(c));
  document.title = S.projects.map(p => p.name).join(', ') || 'Posts';
  const row = c => h('li', { class: 'line' }, shots(c, true),
    h('div', {}, h('strong', {}, c.title), h('span', {}, `${c.slot ? sayTime(c.slot) + ' · ' : ''}${APP[c.channel]}, ${w.kind[c.kind]}`),
      h('span', { class: 'state' }, seal(c), w.state[phase(c)]),
      latest(c).filter(a => a.person !== S.me.id).map(a => h('span', { class: 'said' }, w.said(a.name, a.answer), a.words ? `: ${a.words}` : '')),
      mine(c) && c.state !== 'posted' && h('span', { class: 'said' }, mine(c).answer === 'yes' ? w.youyes : w.youchange, mine(c).words ? `: ${mine(c).words}` : ''),
      mine(c) && open(c) && btn(w.undo, 'text', () => openSheet(c.title, card(c)))));
  app.replaceChildren(
    h('header', { class: 'top' }, h('div', { class: 'in' },
      h('div', { class: 'bar' }, h('span', {}, S.projects.map(p => p.name).join(' · ')), btn(w.other, 'text', () => { try { localStorage.setItem('posts-lang', lang === 'el' ? 'en' : 'el'); } catch {} S.projects.forEach(p => p.lang = lang === 'el' ? 'en' : 'el'); draw(); })),
      h('h1', {}, waiting.length ? w.needs(waiting.length) : w.clear), h('p', {}, w.hello(S.me.name)))),
    h('main', {},
      waiting.length > 0 && h('section', { class: 'in cards' }, waiting.map(c => card(c))),
      S.projects.map(p => {
        const all = S.pieces.filter(c => c.project === p.id), ahead = all.filter(c => c.state !== 'posted'), out = all.filter(c => c.state === 'posted');
        const days = [...new Set(ahead.filter(c => c.slot).map(c => c.slot.slice(0, 10)))], loose = ahead.filter(c => !c.slot);
        return h('section', { class: 'in' }, h('h2', {}, S.projects.length > 1 ? `${p.name}: ${w.plan.toLowerCase()}` : w.plan),
          p.needs_yes && p.people.length > 1 && h('p', { class: 'soft' }, p.rule === 'all' ? w.both : w.one),
          !ahead.length && h('p', { class: 'soft' }, w.none),
          days.map(d => h('div', { class: 'day' }, h('h3', {}, sayDay(d + 'T00:00', lang, now)), h('ul', {}, ahead.filter(c => c.slot?.startsWith(d)).map(row)))),
          loose.length > 0 && h('div', { class: 'day' }, h('h3', {}, w.noday), h('ul', {}, loose.map(row))),
          out.length > 0 && h('div', { class: 'day' }, h('h3', {}, w.out), h('ul', {}, out.map(row))));
      }),
      h('p', { class: 'in soft' }, w.cyprus)));

  function card(c) {
    const box = h('div', { class: 'answer' }), send = async (answer, words) => {
      box.querySelectorAll('button').forEach(b => b.disabled = true);
      try { await rpc('answer', { piece: c.id, version: c.version, answer, words }); if (sheet.open) sheet.close(); await load(true); say(w.thanks); }
      catch (e) { box.querySelectorAll('button').forEach(b => b.disabled = false); if (/changed|not open/.test(e.message) && e.code) { if (sheet.open) sheet.close(); await load(true); say(w.stale); } else say(w.fail); }
    };
    const ask = () => box.replaceChildren(btn(w.yes, 'go', () => send('yes', '')), btn(w.change, 'quiet', () => {
      const t = h('textarea', { rows: 3, maxLength: 1000, id: `t-${c.id}` });
      box.replaceChildren(h('label', { for: t.id }, w.what), t, btn(w.send, 'go', () => t.value.trim() ? send('change', t.value.trim()) : t.focus()), btn(w.cancel, 'quiet', ask)); t.focus();
    }));
    ask();
    return h('article', { class: 'card' }, shots(c), h('div', { class: 'body' },
      S.projects.length > 1 && h('p', { class: 'soft' }, project(c.project).name),
      h('h2', {}, c.title), h('p', { class: 'when' }, c.slot ? `${sayDay(c.slot, lang, now)}, ${sayTime(c.slot)}` : w.noday), h('p', { class: 'soft' }, `${APP[c.channel]}, ${w.kind[c.kind]}`),
      h('p', { class: `caption ${c.caption ? '' : 'soft'}` }, c.caption || w.nocaption),
      safeLink(c.link) && h('p', {}, h('a', { href: safeLink(c.link), target: '_blank', rel: 'noopener noreferrer' }, w.full)), box));
  }
}

/* ---------- the owner's page ---------- */
const KIND = { post: 'post', carousel: 'carousel', story: 'story', reel: 'reel', video: 'video' };
const names = list => list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} and ${list.at(-1)}`;
const pending = c => { const r = project(c.project), got = latest(c).filter(a => a.answer === 'yes').map(a => a.person); return r.people.filter(p => !got.includes(p.id)); };
const soon = (slot, now) => sayDay(slot, 'en', now).replace(/^To/, 'to');
const seen = id => { const t = S.people.find(p => p.id === id)?.last_seen; return t ? `last opened ${soon(wallNow(new Date(t)), wallNow())}` : 'has not opened the page yet'; };
const move = (c, slot) => act(() => rpc('save_piece', { d: { id: c.id, slot } }), `Moved to ${soon(slot, wallNow())} at ${sayTime(slot)}.`);
const setState = (c, state, text) => act(() => rpc('state', { piece: c.id, state }), text);
const nudge = c => pending(c).map(p => { const r = project(c.project), q = S.people.find(x => x.id === p.id);
  return btn(`Copy message for ${p.name}`, 'quiet', () => copy(reminder(r.lang, c.title, c.slot && `${sayDay(c.slot, r.lang)}, ${sayTime(c.slot)}`, urlFor(q.key)), `Copied. Paste it to ${p.name}.`)); });

function drawOwner() {
  lang = null; document.documentElement.lang = 'en'; document.title = 'Posting plan';
  const now = wallNow(), list = todo(S.pieces, S.projects, now), live = S.pieces.filter(c => c.state !== 'posted');
  const why = { change: t => `${names(latest(t.piece).filter(a => a.answer === 'change').map(a => a.name))} asked for a change: “${latest(t.piece).find(a => a.answer === 'change')?.words || 'no words'}”`,
    unset: t => `${names(latest(t.piece).filter(a => a.answer === 'change').map(a => a.name))} asked for a change. Take it out of the ${APP[t.piece.channel]} schedule first.`,
    missed: t => `Its time passed on ${sayDay(t.piece.slot)} at ${sayTime(t.piece.slot)} ${t.piece.state === 'making' ? 'while it was still being made' : 'without a yes'}. Give it a new day.`,
    due: t => `It was due ${soon(t.piece.slot, now)} at ${sayTime(t.piece.slot)}. Did it go out?`,
    today: t => `Goes out today at ${sayTime(t.piece.slot)}.`, finish: t => `Goes out ${soon(t.piece.slot, now)} at ${sayTime(t.piece.slot)} and still needs your OK.`,
    ask: t => t.project.people.length ? `Waiting for ${names(pending(t.piece).map(p => p.name))}${t.piece.slot ? `, needed by ${sayDay(askBy(t.piece, t.project), 'en', now)}` : ''}.` : 'It needs a yes, but nobody is on this project yet.',
    remind: t => t.project.people.length ? `Still no yes from ${names(pending(t.piece).map(p => p.name))}, and it goes out ${soon(t.piece.slot, now)}.` : 'It needs a yes, but nobody is on this project yet.', day: () => 'Ready, with no day yet.' };
  const does = t => { const c = t.piece, next = () => suggest(c, t.project, S.pieces, now, 1).map(s => btn(`Move to ${sayDay(s, 'en', now)}, ${sayTime(s)}`, 'go', () => move(c, s)));
    return { change: [btn('Open it', 'go', () => pieceSheet(c))], unset: [btn('Taken out', 'go', () => setState(c, 'final', 'Back to waiting.'))], missed: next(), day: next(),
      due: [btn('It went out', 'go', () => setState(c, 'posted', 'Marked as posted.')), ...next().map(b => (b.className = 'quiet', b))], today: [btn('It went out', 'go', () => setState(c, 'posted', 'Marked as posted.'))],
      finish: [btn('It is final', 'go', () => act(() => rpc('save_piece', { d: { id: c.id, state: 'final' } }), project(c.project).needs_yes ? 'Final. Now it needs its yes.' : 'Final and ready to post.'))], ask: nudge(c), remind: nudge(c) }[t.kind]; };
  const chip = c => btn([seal(c), h('span', { class: 't' }, `${sayTime(c.slot)} ${c.title}`), h('small', {}, `${project(c.project).name}, ${APP[c.channel]} ${KIND[c.kind]}`)], `chip ${phase(c)}`, () => pieceSheet(c));
  const start = addDays(now, -((dow(now) + 6) % 7)).slice(0, 10) + 'T00:00', last = live.reduce((m, c) => c.slot > m ? c.slot : m, addDays(start, 13));
  const cells = Array.from({ length: Math.min(8, Math.ceil((daysBetween(start, last) + 1) / 7)) * 7 }, (_, i) => addDays(start, i));
  const none = live.filter(c => !c.slot), later = live.filter(c => c.slot && daysBetween(cells.at(-1), c.slot) > 0), posted = S.pieces.filter(c => c.state === 'posted').sort((a, b) => b.posted_at.localeCompare(a.posted_at));
  app.replaceChildren(
    h('header', { class: 'top' }, h('div', { class: 'in' }, h('div', { class: 'bar' }, h('span', {}, 'Posting plan'), h('nav', {}, h('button', { type: 'button', class: 'text', onclick: () => $('projects').scrollIntoView({ behavior: 'smooth' }) }, 'Projects and people'))),
      h('h1', {}, list.length ? (list.length === 1 ? 'One thing needs you' : `${list.length} things need you`) : 'Nothing needs you now'),
      h('div', { class: 'row' }, btn('Add a post', 'go', () => pieceSheet(null)), btn('Put it all in my calendar', 'quiet', saveIcs)))),
    h('main', {},
      list.length > 0 && h('section', { class: 'in' }, h('ul', { class: 'todo' }, list.map(t => h('li', {}, shots(t.piece, true), h('div', {}, btn(t.piece.title, 'title', () => pieceSheet(t.piece)), h('p', {}, h('b', {}, t.project.name), ' ', why[t.kind](t)), h('div', { class: 'row' }, does(t))))))),
      h('section', { class: 'in' }, h('h2', {}, 'The weeks ahead'), h('p', { class: 'key soft' }, ['none', 'waiting', 'yes', 'change'].map(v => h('span', {}, h('span', { class: `seal ${v}` }), { none: 'no yes needed', waiting: 'waiting for a yes', yes: 'yes given', change: 'change asked' }[v]))),
        h('ol', { class: 'cal' }, cells.map(d => { const on = S.pieces.filter(c => c.slot?.startsWith(d.slice(0, 10))), past = daysBetween(now, d) < 0;
          return h('li', { class: `${daysBetween(now, d) === 0 ? 'now' : past ? 'past' : ''} ${on.length ? '' : 'empty'}` }, h('h3', {}, h('span', { class: 'long' }, sayDay(d, 'en', now)), h('span', { class: 'short' }, new Date(d + ':00Z').toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: +d.slice(8, 10) === 1 || d === start ? 'short' : undefined, timeZone: 'UTC' }))), on.map(chip)); }))),
      later.length > 0 && h('section', { class: 'in' }, h('h2', {}, 'Later'), h('ul', { class: 'loose' }, later.map(c => h('li', {}, btn([seal(c), h('span', { class: 't' }, c.title), h('small', {}, `${project(c.project).name}, ${sayDay(c.slot)} at ${sayTime(c.slot)}`)], `chip ${phase(c)}`, () => pieceSheet(c)))))),
      none.length > 0 && h('section', { class: 'in' }, h('h2', {}, 'No day yet'), h('ul', { class: 'loose' }, none.map(c => h('li', {}, btn([seal(c), h('span', { class: 't' }, c.title), h('small', {}, `${project(c.project).name}, ${APP[c.channel]} ${KIND[c.kind]}${c.state === 'making' ? ', still being made' : ''}`)], `chip ${phase(c)}`, () => pieceSheet(c)))))),
      posted.length > 0 && h('section', { class: 'in' }, h('h2', {}, 'Posted'), h('ul', { class: 'loose' }, posted.map(c => h('li', {}, btn([seal(c), h('span', { class: 't' }, c.title), h('small', {}, `${project(c.project).name}, ${sayDay(wallNow(new Date(c.posted_at)))}`)], 'chip posted', () => pieceSheet(c)))))),
      h('section', { class: 'in', id: 'projects' }, h('div', { class: 'row spread' }, h('h2', {}, 'Projects and people'), h('div', { class: 'row' }, btn('Add a person', 'quiet', () => personSheet(null)), btn('Add a project', 'quiet', () => projectSheet(null)))),
        h('ul', { class: 'projects' }, S.projects.map(p => h('li', {}, h('h3', {}, p.name), h('p', { class: 'soft' }, p.account || 'No account name yet'),
          h('p', {}, p.needs_yes ? (p.people.length > 1 ? (p.rule === 'all' ? `Needs a yes from ${names(p.people.map(x => x.name))}.` : `Needs one yes, from ${p.people.map(x => x.name).join(' or ')}.`) : p.people.length ? `Needs a yes from ${p.people[0].name}.` : 'Needs a yes, but nobody is on it yet.') : 'Goes out on your word alone.'),
          h('p', { class: 'soft' }, p.times.length ? times(p) : 'No usual times yet'),
          p.people.map(x => h('div', { class: 'who' }, h('span', {}, h('b', {}, x.name), h('small', {}, seen(x.id))), btn('Link and access', 'quiet', () => personSheet(x.id)))),
          btn('Change rules and times', 'text', () => projectSheet(p)))))),
      h('p', { class: 'in soft' }, 'Times are Cyprus and Greece time.')));
}
const WD = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const times = p => Object.entries(p.times.reduce((m, t) => ((m[t.ch] ||= []).push(`${WD[t.dow].slice(0, 3)} ${t.at}`), m), {})).map(([ch, l]) => `${APP[ch]}: ${l.join(', ')}`).join('. ');
function saveIcs() {
  const a = h('a', { href: URL.createObjectURL(new Blob([toIcs(S.pieces, S.projects, wallNow())], { type: 'text/calendar' })), download: 'posting-plan.ics' });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 6e4); say('Open the file to add the posts, each with a reminder ten minutes before.');
}

/* ---------- sheets ---------- */
function openSheet(title, ...body) {
  sheet.replaceChildren(h('div', { class: 'row spread' }, h('h2', { id: 'sheet-title' }, title), btn(lang === 'el' ? 'Κλείσιμο' : 'Close', 'quiet', () => sheet.close())), ...body.filter(Boolean));
  if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0;
}
let nid = 0;
const field = (label, el) => { el.id ||= `f${++nid}`; return h('label', { for: el.id }, label, el); };
const pick = (options, value) => h('select', {}, options.map(([v, t]) => h('option', { value: String(v), selected: String(v) === String(value) }, t)));
const sure = (text, again, fn) => { const b = btn(text, 'text bad', () => { if (b.dataset.armed) fn(); else { b.dataset.armed = 1; b.textContent = again; setTimeout(() => { delete b.dataset.armed; b.textContent = text; }, 4000); } }); return b; };

function pieceSheet(c) {
  const now = wallNow(), f = {
    project: pick(S.projects.map(p => [p.id, p.name]), c?.project), title: h('input', { type: 'text', maxLength: 120, value: c?.title || '' }), channel: pick(Object.entries(APP), c?.channel || 'instagram'), kind: pick(Object.entries(KIND), c?.kind || 'post'),
    slot: h('input', { type: 'datetime-local', value: c?.slot || '' }), caption: h('textarea', { rows: 4, maxLength: 4000, value: c?.caption || '' }), link: h('input', { type: 'url', placeholder: 'https://', value: c?.link || '' }), note: h('textarea', { rows: 2, maxLength: 2000, value: c?.note || '' }) };
  let fresh = null; const draft = () => ({ id: c?.id, project: f.project.value, channel: f.channel.value, kind: f.kind.value, verdict: c?.verdict || 'waiting' });
  const ideas = h('div', { class: 'row' }), refresh = () => { const r = project(f.project.value), l = suggest(draft(), r, S.pieces, now);
    ideas.replaceChildren(...l.map(s => btn(`${sayDay(s, 'en', now)}, ${sayTime(s)}`, 'quiet', () => { f.slot.value = s; }))); if (!l.length) ideas.append(h('p', { class: 'soft' }, `${r.name} has no usual ${APP[f.channel.value]} times yet. Add some under Projects and people.`)); };
  for (const k of ['project', 'channel', 'kind']) f[k].addEventListener('change', refresh); refresh();
  const count = h('span', { class: 'soft' }, c?.pictures ? `${c.pictures} on it now` : 'None yet'), files = h('input', { type: 'file', accept: 'image/*', multiple: true });
  files.addEventListener('change', async () => { try { fresh = await Promise.all([...files.files].slice(0, 10).map(shrink)); count.textContent = `${fresh.length} ready to save`; } catch { fresh = null; count.textContent = 'One of these could not be read as a picture'; } });
  const save = async final => {
    if (!f.title.value.trim()) { f.title.focus(); return say('Give it a title first.'); }
    if (f.link.value.trim() && !/^https:\/\/\S+$/.test(f.link.value.trim())) { f.link.focus(); return say('The link has to start with https://'); }
    const d = { project: f.project.value, title: f.title.value.trim(), channel: f.channel.value, kind: f.kind.value, slot: f.slot.value.slice(0, 16), caption: f.caption.value.trim(), link: f.link.value.trim(), note: f.note.value.trim() };
    if (c) d.id = c.id; if (final) d.state = 'final';
    await act(() => rpc('save_piece', { d, pictures: fresh }), 'Saved.');
  };
  const r = c && project(c.project), ok = c && cleared(c), again = c && r.needs_yes && c.answers.some(a => a.version === c.version);
  openSheet(c ? c.title : 'Add a post', c && shots(c),
    c && c.state !== 'posted' && c.state !== 'making' && h('div', { class: 'panel' },
      r.needs_yes && r.people.map(p => { const a = latest(c).find(x => x.person === p.id); return h('div', { class: 'who' }, h('span', {}, h('b', {}, p.name), h('small', {}, a ? `${a.answer === 'yes' ? 'said yes' : 'asked for a change'}${a.told ? ', written down by you' : ''}${a.words ? `: “${a.words}”` : ''}` : `no answer yet, ${seen(p.id)}`)),
        h('div', { class: 'row' }, a?.answer !== 'yes' && btn('Told me yes', 'quiet', () => act(() => rpc('told', { piece: c.id, person: p.id, answer: 'yes' }), `Written down: ${p.name} said yes.`)))); }),
      r.needs_yes && !ok && h('div', { class: 'row' }, nudge(c)),
      ok && c.state === 'final' && h('p', { class: 'soft' }, c.kind === 'story' ? 'Instagram may not let you schedule a story in advance. Post it by hand at its time.' : c.channel === 'instagram' ? 'Instagram can post it for you: with a professional account, schedule it in the app, up to 75 days ahead.' : c.channel === 'tiktok' ? 'TikTok can post it for you: schedule it on a computer in TikTok Studio, up to 10 days ahead.' : 'Schedule it in the app, or post it by hand at its time.'),
      ok && h('div', { class: 'row' }, c.state === 'final' && c.kind !== 'story' && btn(`Scheduled in ${APP[c.channel]}`, 'quiet', () => setState(c, 'set', 'Noted. It will go out by itself.')), c.state === 'set' && btn('Not scheduled any more', 'quiet', () => setState(c, 'final', 'Back to posting by hand.')), btn('It went out', 'go', () => setState(c, 'posted', 'Marked as posted.')))),
    c?.state === 'posted' && h('div', { class: 'panel row' }, h('span', {}, `Posted on ${sayDay(wallNow(new Date(c.posted_at)))}.`), btn('It did not go out', 'quiet', () => setState(c, 'final', 'Back in the plan.'))),
    again && c.state !== 'posted' && h('p', { class: 'soft' }, 'A new caption, link or picture asks for a new yes. Moving the day does not.'),
    h('div', { class: 'form' }, field('Title', f.title), h('div', { class: 'two' }, field('Project', f.project), field('Day and time', f.slot)), h('div', {}, h('p', { class: 'lab' }, 'Next good times'), ideas),
      h('div', { class: 'two' }, field('App', f.channel), field('Kind', f.kind)), field('Caption', f.caption), h('div', { class: 'two' }, h('div', {}, field('Pictures, or a frame of the video', files), count), field('Link to the full file, for a video', f.link)), field('Note to yourself, never shown to anyone else', f.note)),
    h('div', { class: 'row' }, c?.state === 'final' || c?.state === 'set' || c?.state === 'posted' ? btn('Save', 'go', () => save()) : [btn('Save as final', 'go', () => save(true)), btn('Save, still being made', 'quiet', () => save())], c && sure('Delete', 'Tap again to delete', () => act(() => rpc('drop', { piece: c.id }), 'Deleted.'))));
}
async function shrink(file) {
  const im = await createImageBitmap(file, { imageOrientation: 'from-image' });
  for (let side = 1350, q = .84; ; side *= .85, q -= .04) {
    const s = Math.min(1, side / Math.max(im.width, im.height)), cv = h('canvas', { width: Math.round(im.width * s), height: Math.round(im.height * s) }), x = cv.getContext('2d');
    x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); x.drawImage(im, 0, 0, cv.width, cv.height);
    const out = cv.toDataURL('image/jpeg', q); if (out.length < 690000) return out;
  }
}
function projectSheet(p) {
  const f = { name: h('input', { type: 'text', maxLength: 80, value: p?.name || '' }), account: h('input', { type: 'text', value: p?.account || '' }), needs: pick([['true', 'Yes, before anything goes out'], ['false', 'No, my word is enough']], p?.needs_yes ?? false),
    rule: pick([['any', 'One yes is enough'], ['all', 'Everyone has to say yes']], p?.rule), lead: h('input', { type: 'number', min: '0', max: '30', value: String(p?.lead_days ?? 2) }), lang: pick([['el', 'Greek'], ['en', 'English']], p?.lang) };
  let list = structuredClone(p?.times || []); const box = h('ul', { class: 'times' }), show = () => box.replaceChildren(...list.map((t, i) => h('li', {}, `${APP[t.ch]}, ${WD[t.dow]} ${t.at}`, btn('Remove', 'text', () => { list.splice(i, 1); show(); })))); show();
  const ch = pick(Object.entries(APP), 'instagram'), d = pick(WD.map((x, i) => [i, x]), 2), at = h('input', { type: 'time', value: '18:00' }); let touched = false;
  openSheet(p ? p.name : 'Add a project', h('div', { class: 'form' }, h('div', { class: 'two' }, field('Name', f.name), field('Account', f.account)), h('div', { class: 'two' }, field('Does someone else have to say yes?', f.needs), field('If more than one person is on it', f.rule)),
    h('div', { class: 'two' }, field('Days they need before it goes out', f.lead), field('Language they see first', f.lang)), h('div', {}, h('p', { class: 'lab' }, 'Usual times'), box, h('div', { class: 'row' }, field('App', ch), field('Day', d), field('Time', at), btn('Add this time', 'quiet', () => { list.push({ ch: ch.value, dow: +d.value, at: at.value }); touched = true; show(); })), p?.why && h('p', { class: 'soft' }, p.why))),
    h('div', { class: 'row' }, btn('Save', 'go', () => { const name = f.name.value.trim(); if (!name) return f.name.focus();
      let id = p?.id; if (!id) { const base = name.toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30) || 'project'; id = base; for (let i = 2; project(id); i++) id = `${base}-${i}`; }
      act(() => rpc('save_project', { d: { id, name, account: f.account.value.trim(), needs_yes: f.needs.value === 'true', rule: f.rule.value, lead_days: Math.min(30, Math.max(0, +f.lead.value || 0)), lang: f.lang.value, times: list, ...(touched ? { why: 'Your own times.' } : {}) } }), 'Saved.'); })));
}
function personSheet(id) {
  const q = S.people.find(p => p.id === id), name = h('input', { type: 'text', maxLength: 60, value: q?.name || '' }), on = S.projects.map(p => [p.id, h('input', { type: 'checkbox', checked: !!q?.projects.includes(p.id) }), p.name]);
  const chosen = () => on.filter(x => x[1].checked).map(x => x[0]), first = q && project(q.projects[0]);
  openSheet(q ? q.name : 'Add a person', q && h('div', { class: 'panel' }, h('p', {}, `This link opens ${q.projects.length ? names(q.projects.map(x => project(x).name)) : 'nothing yet'} and nothing else. Whoever holds it can answer as ${q.name}, so send it only to them.`),
    h('div', { class: 'row' }, btn('Copy the invitation', 'go', () => copy(invite(first?.lang, names(q.projects.map(x => project(x).name)), urlFor(q.key)), `Copied. Paste it to ${q.name}.`)), btn('Copy only the link', 'quiet', () => copy(urlFor(q.key), 'Link copied.')), sure('Make a new link', 'Tap again: the old one stops', () => act(() => rpc('new_link', { person: id }), 'New link made. The old one no longer works.').then(ok => ok && personSheet(id)))), h('p', { class: 'soft' }, `${q.name} ${seen(id)}.`)),
    h('div', { class: 'form' }, !q && field('Name', name), h('fieldset', {}, h('legend', {}, 'What they can see'), on.map(x => h('label', { class: 'check' }, x[1], x[2])))),
    h('div', { class: 'row' }, btn(q ? 'Save' : 'Add and get the link', 'go', async () => { if (!q && !name.value.trim()) return name.focus();
      let made = id; const ok = await act(async () => { q ? await rpc('person_projects', { person: id, projects: chosen() }) : made = await rpc('add_person', { name: name.value.trim(), projects: chosen() }); }, 'Saved.'); if (ok && !q) personSheet(made); }),
      q && sure('Remove', 'Tap again to remove', () => act(() => rpc('remove_person', { person: id }), `${q.name} can no longer open the page.`))));
}

addEventListener('hashchange', () => { S = null; pics = {}; load(); });
document.addEventListener('visibilitychange', () => { if (!document.hidden && S && !sheet.open && !/TEXTAREA|INPUT/.test(document.activeElement?.tagName)) load(true); });
load();
