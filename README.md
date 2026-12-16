# Portfolio site

Static personal site for Ahmed Ibrahim Elodamy: `index.html`, `assets/styles.css`,
an empty `.nojekyll`, and this note.

No build step, no framework, no external requests. Open `index.html` in a browser
and it works. No fonts, icons or analytics are fetched from anywhere: Inter (the
body face) and Fredoka (the DevOps wordmark only) ship as two latin-subset
variable woff2 files in `assets/fonts/`.

The hero carries a muted 18-second loop of the pipeline as its bottom layer:
`assets/video/hero-1440.webm|mp4` and `hero-390.webm|mp4`, with a poster frame
each. The script at the foot of `index.html` picks one file by breakpoint and by
codec support. If the browser says it will refuse to autoplay, or the visitor
asked for reduced motion, nothing is downloaded and the hero renders exactly as
it does without the film.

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

- Projects live in the seven `<article class="card">` blocks inside
  `.proj-track` in `index.html`. The track is one horizontal row: each card is
  `flex: 0 0 100%` with `scroll-snap-align: center`, so one card fills the row
  and a swipe, a trackpad gesture or the side arrows move one card at a time.
  The `.rail-arrow` buttons and the `01 / 07` counter are driven by the rail
  block in the page script (the counter lives on the `PROJECTS` heading line,
  right-aligned, not under the row); the project index above jumps the row to a card
  instead of scrolling the page. To add an eighth project, copy a card and one
  `.proj-index` line: the arrows and the counter read the card count.
- Each card carries an "Open the interactive diagram" link to its page under
  `diagrams/`, which is the only route to those pages now that the gallery
  section is gone. It is the card's third grid child, after the body and the
  figure, so on one column it follows the diagram instead of sitting above it.
- Cards in the row keep their own height (`align-items: flex-start`); the row
  itself is as tall as the tallest, so the arrows never move between cards.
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
- The credentials block at the bottom of the Skills section is a list of links,
  laid out as a band: a header row (a tick, the label, and a note that each card
  opens its verification) over a bordered panel holding the cards. Three across
  on a desktop, two on a tablet, one on a phone, each card with a fixed 54px mark
  column so the names line up down the grid. Each `href` is a Credly public badge
  URL and each card's `aria-label` names the credential. To add or replace one,
  copy an existing `<li>` and change the issuer, the name and the URL. No badge
  images are loaded.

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
- The hero is the frame from his reference: black ground, the name block
  centred, and the pipeline drawn around it as big glass tiles, three down the
  left (GitHub Actions, Docker, Terraform) and four down the right (Argo CD,
  AWS, Monitoring, AI Agent). Each tile is a rounded dark object, not a flat
  swatch: a vertical body gradient from #242b35 down to #0e1218, a 1px inner
  highlight along the top edge, an inset shadow along the bottom, and a soft
  specular sweep that crosses the face on hover. Every mark keeps its own
  colour and silhouette and gets the same finish: a drop shadow under the
  artwork so it sits on the tile rather than being printed on it. The marks are: the full-colour Docker whale, the two-tone GitHub Actions mark,
  the AWS wordmark with its smile, the Terraform blocks lifted to a lighter
  purple so they read on black, the Prometheus flame, the official CNCF Argo CD
  squid-astronaut and a Lucide bot for the AI Agent. Under each tile the tool
  name sits in dim letterspaced caps. There are no status pills.
- Four soft blurred ribbons in muted orange, blue and violet sweep behind the
  hero on their own layer and drift 16px over 34s. A radial scrim over the text
  column keeps the type winning against them, and the field fades out at the
  hero's foot so the black page below meets it with no edge.
- The seven tiles are joined in pipeline order by thick curved arrows, each 4px
  and each with a solid triangular head, not hairlines. They carry colour: one
  accent per segment, cycling red #FF5C5C, orange #FFA23A and green #3DDC84, each
  with a matching glow. Every arrow leaves the foot of one tile's caption, bows
  to one side, and lands on the next tile's top edge, so the caption band stays
  clear: no point of any wire falls inside a caption or the text block.
- Motion travels along each stroke toward its head, continuously: a short white
  dash with the segment's own glow runs the length of the arrow, the tile it
  arrives at lights in that segment's colour and pops, then the next arrow runs.
  The loop restarts from the first tile. The one long run, Terraform to Argo CD,
  leaves the foot of Terraform's caption, crosses the hero's foot and comes up the
  outside of the right column into Argo CD's right side, so no arrow enters the
  text band: sampled along every wire, the closest approach to the text block is
  119px at 1440, and no point falls inside it.
- Routes are measured from the real tile positions, so the same code wires the
  frame on a desktop and the four-column grid on a phone, where the row-wrap drops
  from the last caption of one row, runs along the gap between the rows and comes
  down into the first tile of the next. Under reduced motion all seven sit lit,
  the arrows stay, and nothing moves.
- Tiles are positioned by a three-column grid (tiles, text, tiles), so the name
  block stays centred at every width. Below 860px the text comes first and the
  seven tiles fall into a four-column grid under it.
- The hero has no fixed height: it is the taller of the two tile columns plus its
  own padding, which at 1440x900 is 638px of hero under a 63px nav, 701 of the
  900 in total.

Body text clears WCAG AA against the lightest flat patch of the hero ground under
it, measured by cropping each element's box from the rendered page and taking the
brightest 3x3-flat pixel behind it: 16.0:1 for the headline, 13.7:1 for the lede,
9.7:1 for the tech strip, 6.7:1 for the location line, 9.6:1 for the nav links,
15.3:1 for the eyebrow, 14.2:1 and 15.6:1 for the two buttons, and 4.8:1 for the
dim tool captions under the tiles, the lowest reading on the page.
