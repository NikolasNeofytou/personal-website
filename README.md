# nikolasneofytou.com

The personal site of Nikolas Neofytou: software for real people in real places.

**Live:** https://nikolasneofytou.com/

It is hand-written HTML, CSS and JavaScript with no framework and no build step at serve time. It is served by GitHub Pages straight from `main`, on a custom domain (`CNAME`) registered with Cloudflare.

## What's on it

- **Home (`index.html`).** "I build software for" and a cycling line of who each work is for, each in its app's colour with its icon. Then one full screen per work (icon art drawn in `a/iconart.js`), an About section ("From the bench to the app."), and a closing "you, next." with four ways to get in touch.
- **Ten stories (`work/<app>.html`).** Cinna, Ludi, Aiantas, Aristophanes, VANA, Plutarch, fons, Tiro, Gorgias and Apelles. Each opens with a film that builds the app's mark, then tells who it is for and what it does in a few pinned, scroll-driven scenes (`a/<app>.js`, shared helpers in `a/film.js`, `a/fx.js`, `a/cores.js`), and ends with a bento of the small features and a few true figures.
- **fons in Greek (`fons/`).** What fons is, its waiting list, and a sign-up for shops, linked from its story. The two forms (`a/fons-list.js`) post to fons' own dashboard (`/api/waitlist` in the private fons repo), which keeps them in fons' database; nothing is stored here. The privacy note is on the page and must match what that endpoint keeps.
- **Design (`design/`).** Posters, edits and moving paintings, one per screen, each on a ground taken from its own colours (`a/design.css`, `a/design.js`, pictures in `assets/design/`). Home has one screen for it after the works.
- **Contact (`contact/`).** Four doors (a project, hiring, one of the apps, making something together) that open a short note. The note is sent from the page through Web3Forms (`a/contact.js`), with the visitor's email app as the fallback.
- **Writing (`writing/`).** The memory-palace essay. More writing is on Substack.
- **Link previews (`assets/og/`).** One 1200×630 card per page: the app's icon, who it is for and its one line, on the app's colour. Rendered from HTML with headless Chromium; the home card shows all ten icons.

Motion is skipped under `prefers-reduced-motion`, and every scene has static markup without JavaScript.

### Older pages

- `work/augur.html`, `work/wiseprint.html` and `writing/memory-palace.html` still use the previous design (`css/styles.css`). They are reachable by URL; only the essay is linked from home.
- `/v2/`, `/glass/` and `/maison/` are design previews (`noindex`), not linked from the live pages.

## Layout

```
index.html            home
fons/index.html       fons' waiting list, in Greek
work/*.html           the ten stories (hand-written) and two older case studies
design/index.html     posters and edits
contact/index.html    contact page
404.html              served by GitHub Pages at any missing path
a/a.css               all styles for the current design
a/*.js                home and story behaviour, one file per app
assets/               fonts, icons, pictures, video, link-preview cards, résumé
content/              sources for the résumé and older pages (not linked)
scripts/              generators and media encoders
```

## Editing

- When `a/a.css` or a script changes, bump its `?v=` in every page that loads it.
- New story: add `work/<app>.html` + `a/<app>.js`, a screen on home, a line in the hero list, the footer links on every page, `sitemap.xml`, and a preview card in `assets/og/`.
- `python3 scripts/build-cv.py` prints `content/cv.html` to `assets/cv.pdf` with headless Chrome and fails if it spills onto a second page.
- `python3 scripts/fetch-substack.py` snapshots the latest posts into `assets/substack.json` (Substack blocks CI runners, so run it locally).

Do **not** run `scripts/build-case-studies.py` or `scripts/build-writing.py`: they belong to the previous design and would overwrite the hand-written story pages and parts of `index.html`.

## Running locally

```bash
python3 -m http.server 8765
```

Then open http://localhost:8765.

## Rights

The code is here to read. The writing and photographs are © Nikolas Neofytou, and the generated paintings and video were made for this site (marked where they appear); please ask before reusing any of them. Book covers belong to their publishers. Icons are from Font Awesome Free (CC BY 4.0). Instrument Serif, Inter, DM Mono, EB Garamond and Commissioner are under the SIL Open Font License.
