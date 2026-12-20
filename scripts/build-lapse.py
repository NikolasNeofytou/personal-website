#!/usr/bin/env python3
""""How it was made": each story ends on a time-lapse of its code being written,
one column a day from the first commit to the latest, drawn from the app's own
git history. Commits Claude Code co-authored are counted and shown apart, so
nothing made with AI passes as made by hand.

    # 1. read the histories (needs local clones; bare + --filter=tree:0 is enough)
    python3 scripts/build-lapse.py --repos ~/hist
    # 2. or only re-render the pages from the saved counts
    python3 scripts/build-lapse.py

Counts go to assets/lapse/lapse.json (per day: [by hand, with Claude]); the
SVG is written into each work/<app>.html between <!-- lapse --> markers, so the
picture is there without JavaScript. a/lapse.js plays it.
"""
import argparse
import datetime as dt
import json
import math
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / "assets" / "lapse" / "lapse.json"

# story -> repo (default branch); merges are left out, they hold no work of their own
APPS = {
    "cinna": "bus_wallet",
    "ludi": "Ludi",
    "aiantas": "aiantas-squad-sheet",
    "aristophanes": "aristophanes",
    "vana": "vana",
    "plutarch": "Plutarch",
    "fons": "fons",
    "tiro": "bluepine-agent",
    "gorgias": "gorgias",
    "apelles": "apelles",
}

AI = re.compile(r"co-authored-by:[^\n]*(claude|anthropic)|claude\.ai/code|noreply@anthropic\.com", re.I)


def read_repo(path):
    out = subprocess.run(
        ["git", "-C", str(path), "log", "--no-merges", "--date=short", "--format=%x1e%ad%x1f%ae%x1f%B", "HEAD"],
        capture_output=True, text=True, check=True).stdout
    days = {}
    for rec in out.split("\x1e"):
        if not rec.strip():
            continue
        day, email, body = rec.split("\x1f", 2)
        ai = bool(AI.search(body)) or "anthropic" in email.lower() or "claude" in email.lower()
        d = days.setdefault(day.strip(), [0, 0])
        d[1 if ai else 0] += 1
    return days


MONTHS = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split()


def fmt(day):
    y, m, d = map(int, day.split("-"))
    return f"{d} {MONTHS[m - 1]} {y}"


def span_words(first, last):
    a, b = dt.date.fromisoformat(first), dt.date.fromisoformat(last)
    days = (b - a).days + 1
    if days < 60:
        return f"{math.ceil(days / 7)} weeks"
    return f"{round(days / 30.44)} months"


def render(app, rec):
    days = rec["days"]
    first, last = min(days), max(days)
    a, b = dt.date.fromisoformat(first), dt.date.fromisoformat(last)
    n = (b - a).days + 1
    hand = sum(v[0] for v in days.values())
    ai = sum(v[1] for v in days.values())
    peak = max(sum(v) for v in days.values())
    W, H, base = 1000, 200, 196
    w = W / n
    cols = []
    for i in range(n):
        day = (a + dt.timedelta(days=i)).isoformat()
        h0, h1 = days.get(day, [0, 0])
        if h0 + h1 == 0:
            continue
        tot = 180 * math.sqrt(h0 + h1) / math.sqrt(peak)
        hh = tot * h0 / (h0 + h1)
        x = f"{i * w:.2f}"
        cw = f"{max(w - 0.6, 0.8):.2f}"
        parts = []
        if h0:
            parts.append(f'<rect class="h" x="{x}" y="{base - hh:.1f}" width="{cw}" height="{hh:.1f}"/>')
        if h1:
            parts.append(f'<rect class="c" x="{x}" y="{base - tot:.1f}" width="{cw}" height="{tot - hh:.1f}"/>')
        cols.append(f'<g data-d="{day}" data-n="{h0 + h1}">{"".join(parts)}</g>')
    total = hand + ai
    head = f"{total:,} commits over {span_words(first, last)}."
    return f'''<!-- lapse -->
<section class="screen paper lapse" data-band="paper" aria-labelledby="lapse"><div class="wrap">
  <p class="for">How it was made</p>
  <h2 id="lapse">{head}</h2>
  <figure class="tl" data-first="{first}" data-last="{last}">
    <p class="clock" aria-hidden="true"><b data-day>{fmt(last)}</b> <span data-count>{total:,}</span> commits</p>
    <svg viewBox="0 0 {W} {H}" preserveAspectRatio="none" role="img" aria-label="Commits per day from {fmt(first)} to {fmt(last)}: {hand:,} by hand, {ai:,} with Claude Code.">
      <line x1="0" x2="{W}" y1="{base + 0.5}" y2="{base + 0.5}"/>
      {"".join(cols)}
    </svg>
    <div class="ends"><span>{fmt(first)}</span><span>{fmt(last)}</span></div>
    <figcaption><span class="k h"></span>By hand {hand:,} <span class="k c"></span>With Claude Code {ai:,}<br>Every commit to the code, one column a day, played as a time-lapse. The blue ones were written with Claude Code, and say so in the commit.</figcaption>
  </figure>
</div></section>
<!-- /lapse -->
'''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--repos", help="folder holding the clones (<repo> or <repo>.git)")
    args = ap.parse_args()
    data = json.loads(DATA.read_text()) if DATA.exists() else {}
    if args.repos:
        base = Path(args.repos).expanduser()
        for app, repo in APPS.items():
            path = next((p for p in (base / repo, base / f"{repo}.git") if p.exists()), None)
            if not path:
                print(f"{app}: no clone of {repo}, kept the saved counts")
                continue
            data[app] = {"repo": repo, "days": dict(sorted(read_repo(path).items()))}
        DATA.parent.mkdir(parents=True, exist_ok=True)
        DATA.write_text(json.dumps(data, separators=(",", ":")) + "\n")
    for app, rec in data.items():
        page = ROOT / "work" / f"{app}.html"
        html = page.read_text()
        block = render(app, rec)
        if "<!-- lapse -->" in html:
            html = re.sub(r"<!-- lapse -->.*?<!-- /lapse -->\n", lambda m: block, html, flags=re.S)
        else:
            html = html.replace('<section class="peek">', block + '\n<section class="peek">', 1)
        if "/a/lapse.js" not in html:
            html = html.replace("</body>", '<script src="/a/lapse.js?v=20261220a" defer></script>\n</body>', 1)
        page.write_text(html)
        days = rec["days"]
        print(f"{app}: {sum(sum(v) for v in days.values())} commits, {min(days)} to {max(days)}")


if __name__ == "__main__":
    main()
