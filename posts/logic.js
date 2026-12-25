// The plan's own rules, without the page: times, suggestions, what needs doing. Tested by tools/test/posts.test.mjs.
// A slot is a wall-clock time in Cyprus, 'YYYY-MM-DDTHH:MM'. It is handled as if it were UTC, so no device's zone moves it.
export const ZONE = 'Europe/Nicosia';
const DAY = 864e5;
const ms = slot => Date.parse(slot + ':00Z');
const str = t => new Date(t).toISOString().slice(0, 16);

export function wallNow(date = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' })
    .formatToParts(date).map(x => [x.type, x.value]));
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}
export const addDays = (slot, n) => str(ms(slot) + n * DAY);
export const daysBetween = (a, b) => Math.round((ms(b.slice(0, 10) + 'T00:00') - ms(a.slice(0, 10) + 'T00:00')) / DAY);
export const dow = slot => new Date(ms(slot)).getUTCDay();

// The wall time as a real moment, for a calendar file.
export function toUtc(slot) {
  let t = ms(slot);
  for (let i = 0; i < 2; i++) t += ms(slot) - ms(wallNow(new Date(t)));
  return new Date(t);
}

export function sayDay(slot, lang = 'en', now) {
  const d = now ? daysBetween(now, slot) : null;
  if (d === 0) return lang === 'el' ? 'Σήμερα' : 'Today';
  if (d === 1) return lang === 'el' ? 'Αύριο' : 'Tomorrow';
  return new Date(ms(slot)).toLocaleDateString(lang === 'el' ? 'el-GR' : 'en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' });
}
export const sayTime = slot => slot.slice(11, 16);

export const askBy = (piece, project) => piece.slot ? addDays(piece.slot, -project.lead_days) : null;
export const cleared = piece => piece.verdict === 'yes' || piece.verdict === 'none';

// The next good times for a piece: the project's own times for that app, far enough ahead for a yes,
// never within 20 hours of another piece of the same project on the same app (a story may sit beside a post).
export function suggest(piece, project, pieces, now, count = 3) {
  const wait = project.needs_yes && piece.verdict !== 'yes' ? project.lead_days : 0;
  const from = Math.max(ms(now) + 30 * 6e4, wait ? ms(addDays(now, wait)) : 0);
  const taken = pieces.filter(p => p.id !== piece.id && p.slot && p.project === project.id && p.channel === piece.channel && p.kind !== 'story' && piece.kind !== 'story').map(p => ms(p.slot));
  const out = [];
  for (let i = 0; i < 60 && out.length < count; i++) {
    const day = addDays(now, i);
    for (const t of project.times.filter(t => t.ch === piece.channel && t.dow === dow(day)).sort((a, b) => a.at.localeCompare(b.at))) {
      const slot = day.slice(0, 11) + t.at;
      if (ms(slot) >= from && !taken.some(x => Math.abs(x - ms(slot)) < 20 * 36e5) && out.length < count) out.push(slot);
    }
  }
  return out;
}

// What the owner should do next, most pressing first. kind picks the buttons, rank the order.
export function todo(pieces, projects, now) {
  const by = Object.fromEntries(projects.map(p => [p.id, p])), out = [];
  for (const c of pieces) {
    if (c.state === 'posted') continue;
    const r = by[c.project], late = c.slot && c.slot <= now, days = c.slot ? daysBetween(now, c.slot) : null;
    const add = (rank, kind) => out.push({ piece: c, project: r, kind, rank });
    if (c.verdict === 'change') add(0, c.state === 'set' ? 'unset' : 'change');
    else if (c.state === 'making') { if (c.slot && days <= 2) add(late ? 1 : 4, late ? 'missed' : 'finish'); }
    else if (!cleared(c)) { if (c.slot) late ? add(1, 'missed') : add(askBy(c, r) <= now ? 2 : 5, askBy(c, r) <= now ? 'remind' : 'ask'); else add(6, 'ask'); }
    else if (!c.slot) add(6, 'day');
    else if (late) add(1, 'due');
    else if (days === 0 && c.state === 'final') add(3, 'today');
  }
  return out.sort((a, b) => a.rank - b.rank || (a.piece.slot || '9').localeCompare(b.piece.slot || '9'));
}

export function toIcs(pieces, projects, now) {
  const by = Object.fromEntries(projects.map(p => [p.id, p]));
  const z = d => d.toISOString().replace(/[-:]|\.\d+/g, ''), esc = s => s.replace(/[\\;,]/g, '\\$&').replace(/\r?\n/g, '\\n');
  const fold = line => { let out = '', n = 0; for (const ch of line) { const b = new TextEncoder().encode(ch).length; if (n + b > 73) { out += '\r\n '; n = 1; } out += ch; n += b; } return out; };
  const ev = (id, slot, title, text) => ['BEGIN:VEVENT', `UID:${id}@posts`, `DTSTAMP:${z(new Date())}`, `DTSTART:${z(toUtc(slot))}`, 'DURATION:PT15M',
    `SUMMARY:${esc(title)}`, `DESCRIPTION:${esc(text)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, 'TRIGGER:-PT10M', 'END:VALARM', 'END:VEVENT'];
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Apelles//Posts//EN'];
  for (const c of pieces) {
    if (!c.slot || c.slot <= now || c.state === 'posted') continue;
    const r = by[c.project], ask = askBy(c, r);
    lines.push(...ev(c.id, c.slot, `Post: ${c.title}`, `${r.name}. ${c.caption}`));
    if (!cleared(c) && ask > now) lines.push(...ev(c.id + '-ask', ask.slice(0, 11) + '10:00', `Last day for a yes: ${c.title}`, r.name));
  }
  return [...lines, 'END:VCALENDAR', ''].map(fold).join('\r\n');
}
