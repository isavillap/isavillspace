# isavill.space

Isa Villalobos's portfolio. Plain HTML, CSS and JavaScript: no build step, nothing to install.

## Change something
- **Projects:** `data.js`. Each project is one entry in `PROJECTS`, shown in that order. New images go in `img/` and also need an entry in `ALT` (description) and `THUMB` (size and small preview for the ASCII effect).
- **Text, colors and layout:** `index.html`
- **Butterfly, volcano, toucan, stone sphere, globe and goat:** `scene.js`. `data-s` and `data-l` in `index.html` place them in each section (`data-m` and `data-n` on phones).
- **Cities, filters, case studies and contact form:** `app.js`
- **Old links:** `404.html` sends addresses like `/beurre` to the matching case study

Once GitHub Pages is on, every push to `main` updates the live site.

## Domain
`CNAME` tells GitHub Pages to serve this site at isavill.space. DNS records at the domain provider (IONOS):

| Type | Host | Value |
| --- | --- | --- |
| A | @ | 185.199.108.153 |
| A | @ | 185.199.109.153 |
| A | @ | 185.199.110.153 |
| A | @ | 185.199.111.153 |
| CNAME | www | isavillap.github.io |

## Fonts
The site looks for the original display fonts in this order: `fonts/adonais-original.woff2` and `fonts/drabina-original.woff2`, then Framer's servers, then the simplified copies in `fonts/`. Add the two original files so nothing depends on Framer.

## Preview on your computer
Run `python3 -m http.server` in this folder, then open http://localhost:8000.
