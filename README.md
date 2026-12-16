# Portfolio site

Static personal site for Ahmed Ibrahim Elodamy: `index.html`, `assets/styles.css`,
an empty `.nojekyll`, and this note.

No build step, no framework, no external requests. Open `index.html` in a browser
and it works. No fonts, icons or analytics are fetched from anywhere: Inter ships
with the site as one latin-subset variable woff2 in `assets/fonts/`, and the hero
videos live in `assets/`.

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

- Projects live in the four `<article class="card">` blocks inside
  `.proj-track` in `index.html`. The track is one horizontal row: each card is
  `flex: 0 0 100%` with `scroll-snap-align: center`, so one card fills the row
  and a swipe, a trackpad gesture or the side arrows move one card at a time.
  The `.rail-arrow` buttons and the `01 / 04` counter are driven by the rail
  block in the page script; the project index above jumps the row to a card
  instead of scrolling the page. To add a fifth project, copy a card and one
  `.proj-index` line: the arrows and the counter read the card count.
- Each card carries an "Open the interactive diagram" link to its page under
  `diagrams/`, which is the only route to those pages now that the gallery
  section is gone. It is the card's third grid child, after the body and the
  figure, so on one column it follows the diagram instead of sitting above it.
- Cards in the row keep their own height (`align-items: flex-start`); the row
  itself is as tall as the tallest, so the arrows and the counter never move.
- Each diagram is a hand-written inline `<svg>`. The viewBox is 340 wide, so the
  labels stay readable at phone width.
- Node glyphs are Lucide line icons (ISC licence) held once in the `<svg
  class="sprite">` at the top of `<body>` and referenced with `<use>`; the label
  and glyph are centred together by a few lines of script that measure the text.
  Colour and stroke come from `.diagram .ico` in the stylesheet, so a new icon
  is one `<symbol>` plus one `<use>`.
- Each connector carries a second path, `.aflow`, drawn from the same `d` with
  the arrowhead removed. It is the bright segment that runs down the line:
  `pathLength="1"` makes the dash a fraction of the line, so the animation is
  the same on a short connector and a long one, and the direction follows the
  path as authored, top to bottom.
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
- The card diagram loops while its card is in view, all in CSS on the existing
  SVG: the bright segment runs down each connector (`.aflow`), the nodes light
  in sequence (`--n` sets each node's delay) and the cluster boundary dashes
  march. Nothing is rasterised, so the type and the gradients stay sharp at any
  size, and `prefers-reduced-motion` stops all of it.
- The hero scene is a light isometric drawing: a pale ground, dark UI panels on
  thin plates riding an orange ribbon, and his name in open ground between the
  runs. Two of the six panels are frosted rather than opaque, so the ground and
  the ribbon read faintly through them; the rest are solid. Three drawings live
  in the markup, a wide six-station one, a tablet four-station one and a narrow
  three-station one, and a media query picks one. With JavaScript off the scene
  is complete, because nothing in it depends on a script.
- The motion is a video, not CSS: three looping files cut from those drawings
  (`assets/hero-1440.mp4|webm`, `hero-1300.*`, `hero-390.*`), muted, autoplay,
  loop, playsinline, no controls, chosen per width by `<source media>`. The
  payload cubes ride the ribbon from station to station and pause at each one,
  the drawing drifts a few pixels, the hub breathes and its ring turns, and the
  loop is eight seconds. Every animation in the cut completes a whole number of
  cycles in eight seconds, so the last frame joins the first with no jump.
- The drawings themselves stay in the page underneath the video and are what a
  slow connection, a failed video or a `prefers-reduced-motion` visitor sees, so
  the still is the same scene rather than a separate picture, and there is no
  poster image to download.
- The ground is painted by CSS on `.hero`, not by the SVG, and its gradient runs
  from the scene's light grey down to the page's own `#0A0C10` over the last
  quarter of the hero. That is what carries the light hero into the dark page
  without a seam, at any hero height.
- Between 560px and 1299px the tablet drawing is used: four stations on two
  straight runs at a constant 1:1 scale, so the panels stay the size of the
  desktop ones instead of shrinking. Everything that must be seen sits inside
  the middle 560 of that drawing, so a narrow viewport crops only the flanks,
  where the ribbon runs on. Below 560px the narrow drawing is used, and below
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
