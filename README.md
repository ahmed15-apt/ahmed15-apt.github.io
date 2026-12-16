# Portfolio site

Static personal site for Ahmed Ibrahim Elodamy: `index.html`, `assets/styles.css`,
an empty `.nojekyll`, and this note.

No build step, no framework, no external requests. Open `index.html` in a browser
and it works. No fonts, icons or analytics are fetched from anywhere.

## Push it to GitHub Pages

The cleanest address is a user site, which serves at the repo root:
`https://ahmed15-apt.github.io`.

1. On GitHub, create a public repo named exactly `ahmed15-apt.github.io`.
2. In this folder, initialise git, commit the files, and connect the folder to
   that repo using the URL GitHub shows on the new empty repo page.
3. Push the `main` branch.
4. Repo → Settings → Pages → Source: **Deploy from a branch**, Branch: **main**,
   folder **/ (root)** → Save.
5. Wait about a minute, then open https://ahmed15-apt.github.io.

`.nojekyll` stops GitHub from running the files through Jekyll, which is not
needed here and can only get in the way.

### If you would rather keep it in a normal repo

Name the repo anything (for example `portfolio`), push the same files, and in
Settings → Pages choose the same branch and root. The site then serves at
`https://ahmed15-apt.github.io/portfolio/`. The HTML only uses relative paths
(`assets/styles.css`), so it works from a subpath without changes.

### Updating it later

Edit the file, commit, push. Pages rebuilds on every push to the branch you
selected.

## Editing content

- Projects live in the three `<article class="card">` blocks in `index.html`.
- Each diagram is a hand-written inline `<svg>`. The viewBox is 340 wide, so the
  labels stay readable at phone width.
- Colours and spacing are CSS variables at the top of `assets/styles.css`.
- Each project card carries a `<dl class="stats">` row: value, a thin bar, then
  the label. `--p` on the inner bar span sets the fill width; leave it off for a
  full bar. Only put numbers there that the repository actually shows.
- The credentials strip at the bottom of the Skills section is a list of links.
  Each `href` is a Credly public badge URL and each card's `aria-label` names the
  credential. To add or replace one, copy an existing `<li>` and change the
  issuer, the name and the URL. No badge images are loaded.

## Motion

Everything animated is opt-in: a small script in `<head>` adds `.motion` (scroll
reveals, headline, counters) and `.par` (pointer response) to `<html>`,
and neither is added when the visitor asks for reduced motion. `.par` is also
limited to fine pointers, so phones never move with a touch. With JavaScript off
the page is complete and static; nothing is hidden waiting for a script.

- Headline: three word spans in the markup, animated with one `@keyframes`, 60ms
  apart. No DOM surgery at load, so the layout never moves.
- Counters: `.num[data-to]` counts up once, when it first enters the viewport.
  The real value is in the HTML, so it is correct without JavaScript.
- Cards, tags and bars: one IntersectionObserver adds `.in`; delays come from
  `--i`, which the script writes on each card and each tag.
- The hero itself does not animate. It is a light isometric scene drawn as inline
  SVG: a pale ground, six dark UI panels on thin plates riding one orange ribbon,
  and his name in open ground between the two runs. Two drawings live in the
  markup, a wide six-station one and a narrow three-station one, and a media
  query picks one. Nothing is fetched, and with JavaScript off the scene is
  complete, because nothing in it depends on a script.
- The ground is painted by CSS on `.hero`, not by the SVG, and its gradient runs
  from the scene's light grey down to the page's own `#0A0C10` over the last
  quarter of the hero. That is what carries the light hero into the dark page
  without a seam, at any hero height.
- Between 560px and 1299px the wide drawing hides its panels and leaves the two
  ribbon runs, because at that width the panels come out around 110px wide and
  stop being readable. Below 560px the narrow drawing is used instead, and below
  360px it drops its panels for the same reason.
- Pointer: one `pointermove` listener writes `--mx` / `--my` (-1..1 from the
  viewport centre) on `:root` at most once per frame, after a short lerp. The
  hero text moves up to 4px, tags 3px, and the cards tilt
  up to 2.5 degrees. The card glow reads `--gx` / `--gy`, written by the same
  frame.
- Everything above is off under `prefers-reduced-motion: reduce`.

Body text clears WCAG AA against the lightest point of the hero ground it sits on
(measured: 14.5:1 for the headline, 7.6:1 for the lede, 5.5:1 for the tech strip
and the location line, 4.8:1 for the green eyebrow, 5.1:1 for the primary
button's label).
