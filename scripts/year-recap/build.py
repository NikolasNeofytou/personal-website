import sys, datetime as dt, html
import os; sys.path.insert(0, os.path.dirname(__file__))
from data import DAILY, WEEKS
OUT = sys.argv[1]
daily = dict((d, int(n)) for d, n in (x.split(':') for x in DAILY.split()))
weeks = {l.split()[0]: list(map(int, l.split()[1].split(','))) for l in WEEKS.splitlines()}
total = sum(daily.values())

# works shown on the year strip: key, name, who, colour, link, icon
W = [
 ('cinna','Cinna','riders waiting for the bus','#237A7E','/work/cinna.html','/assets/apps/cinna/icon.webp'),
 ('plutarch','Plutarch','anyone reading Greek','#2B5478','/work/plutarch.html','/assets/apps/plutarch/icon-nested.webp'),
 ('ludi','Ludi','players after a pitch tonight','#1E6E86','/work/ludi.html','/assets/apps/ludi/icon.webp'),
 ('aristophanes','Aristophanes','my mother, as Lysistrata','#7A1F24','/work/aristophanes.html','/assets/apps/aristophanes/icon.webp'),
 ('gorgias','Gorgias','my father, on Sunday','#2F477C','/work/gorgias.html','/assets/apps/gorgias/icon-cross.webp'),
 ('aiantas','Aiantas','a village club, pitch-side','#6A1B9A','/work/aiantas.html','/assets/apps/aiantas/icon.webp'),
 ('cato','Cato','an engineer at the QA bench','#5E5A52','/work/cato.html',None),
 ('augur','Augur','a relay module in the field','#9A6B1F','#sgx','/assets/apps/augur/icon.webp'),
 ('vana','VANA','my cousin, learning the bouzouki','#97404A','/work/vana.html','/assets/apps/vana/icon.webp'),
 ('fons','fons','a kitchen at closing time','#33698C','/work/fons.html','/assets/apps/fons/icon.webp'),
 ('wiseprint','WisePrint','a print shop, at the counter','#1F6B4E','/work/wiseprint.html','/assets/apps/wiseprint/icon.webp'),
 ('tiro','Tiro','a restaurant at the dinner rush','#20568A','/work/tiro.html','/assets/apps/tiro/icon.webp'),
 ('apelles','Apelles','a studio that paints for them','#B23A2A','/work/apelles.html','/assets/apps/apelles/icon.webp'),
]
def first(k): return next(i for i, v in enumerate(weeks[k]) if v)
W.sort(key=lambda w: first(w[0]))

M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split()
def fmt(d): return f"{d.day} {M[d.month-1]} {d.year}"

# --- the year lapse: one column a day
d0, d1 = dt.date(2026,1,1), dt.date(2026,12,20)
days = (dt.date(2026,12,31) - d0).days + 1
mx = max(daily.values()); cw = 1000/days
cols = []
for d, n in sorted(daily.items()):
    i = (dt.date.fromisoformat(d) - d0).days
    h = max(3.0, 180 * (n / mx) ** 0.5)
    cols.append(f'<g data-d="{d}" data-n="{n}"><rect class="c" x="{i*cw:.2f}" y="{196-h:.1f}" width="{cw*0.8:.2f}" height="{h:.1f}"/></g>')
busiest = max(daily.items(), key=lambda kv: kv[1])
ticks = ''.join(f'<span style="left:{(dt.date(2026,m,1)-d0).days/days*100:.2f}%">{M[m-1]}</span>' for m in range(1,13))

# --- the strip of works: one cell a week
rows = []
for k, name, who, col, href, icon in W:
    v = weeks[k]; n = sum(v); top = max(v)
    cells = ''.join(f'<i style="--a:{(x/top)**0.5:.2f}"></i>' if x else '<i></i>' for x in v)
    a, b = first(k), max(i for i, x in enumerate(v) if x)
    when = f"{fmt(d0+dt.timedelta(weeks=a))} – {fmt(min(d1, d0+dt.timedelta(weeks=b, days=6)))}"
    ic = f'<img src="{icon}" alt="" width="28" height="28">' if icon else '<span class="ph" aria-hidden="true">C</span>'
    sgx = ' <em>SignalGeneriX</em>' if k in ('cato','augur') else ''
    rows.append(f'''<li style="--c:{col}"><a href="{href}"><span class="wn">{ic}<span class="t"><b>{name}</b>{sgx}</span><span class="f">For {html.escape(who)}</span></span>
      <span class="wk" role="img" aria-label="{name}: {n:,} commits, {when}">{cells}</span><span class="n">{n:,}</span></a></li>''')

page = open(os.path.join(os.path.dirname(__file__), 'page.html')).read()
page = (page.replace('{{TOTAL}}', f'{total:,}').replace('{{COLS}}', ''.join(cols))
            .replace('{{TICKS}}', ticks).replace('{{ROWS}}', '\n    '.join(rows))
            .replace('{{BUSY_N}}', str(busiest[1])).replace('{{BUSY_D}}', fmt(dt.date.fromisoformat(busiest[0])))
            .replace('{{NDAYS}}', str(len(daily))))
open(OUT, 'w').write(page)
print(total, len(daily), busiest)
