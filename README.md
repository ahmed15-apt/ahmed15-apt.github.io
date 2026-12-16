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
reveals, headline, counters, aurora) and `.par` (pointer response) to `<html>`,
and neither is added when the visitor asks for reduced motion. `.par` is also
limited to fine pointers, so phones never move with a touch. With JavaScript off
the page is complete and static; nothing is hidden waiting for a script.

- Headline: three word spans in the markup, animated with one `@keyframes`, 60ms
  apart. No DOM surgery at load, so the layout never moves.
- Counters: `.num[data-to]` counts up once, when it first enters the viewport.
  The real value is in the HTML, so it is correct without JavaScript.
- Cards, tags and bars: one IntersectionObserver adds `.in`; delays come from
  `--i`, which the script writes on each card and each tag.
- Aurora: three pre-blurred radial gradients plus a faint dot grid, animated with
  `transform` only, clipped by the hero's `overflow: hidden`.
- Floating objects: nine inline-SVG wireframes of tools he actually runs
  (Kubernetes wheel, agent bot, Terraform hexagon, git graph, Prometheus flame,
  ArgoCD sync loop, cloud, Docker grid, Vault shield), in `.objects` inside the
  hero. Each has a size, a position and its own animation in one CSS block; three
  depths set opacity and blur (`.near`, `.mid`, `.far`), and `drift-a` to `drift-d`
  with different durations and negative delays keep them out of sync. They are
  decorative only: `aria-hidden`, `pointer-events: none`, no fills except the git
  node dots. If you move or resize one, check it against the hero text line boxes
  at a few points in its cycle, because a stroke behind the stack line is the one
  thing that breaks the contrast budget.
- Pointer: one `pointermove` listener writes `--mx` / `--my` (-1..1 from the
  viewport centre) on `:root` at most once per frame, after a short lerp. The
  hero text moves up to 4px, tags 3px, the aurora blobs 18px, and the cards tilt
  up to 2.5 degrees. The card glow reads `--gx` / `--gy`, written by the same
  frame.
- Everything above is off under `prefers-reduced-motion: reduce`; the dot grid is
  removed entirely.

Body text clears WCAG AA against the brightest point of the moving background
(measured: 5.0:1 for the dimmest hero line, 5.4:1 for the stack line).
