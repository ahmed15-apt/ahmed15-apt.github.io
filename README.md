# AXON — one full-screen page

One self-contained HTML file: a full-viewport page with no page scroll, holding

1. **AXON particle field** — 262,144 GPU points (16,384 on phones) shaped by a
   signed-distance ring, stirred by a GPU fluid sim that follows the cursor and
   heals back onto the form in about a second. Fixed behind everything.
2. **Liquid Glass** — the Aceternity liquid-glass surface, used for the top nav
   and the hero's badge and buttons. Real refraction through an SVG displacement
   map in Chromium; frosted-glass fallback in Safari/Firefox and under
   `prefers-reduced-transparency`.
3. **Terminal** — the Aceternity terminal component, typing on its own when it
   scrolls into view.
4. **Images Badge** — the Aceternity folder badge; three pictures fan out on hover.
5. **Dashboard panel** — adapted from the MotionSites "Roomly" dashboard
   reference: segmented Dashboard/Rooms control, meeting toast, room tiles with
   avatar stacks and counts, mini chart, ghost "create a room" tile, dock.

## Deploy it

Copy `index.html` into your repo (any folder works) and open it:

```
your-repo/
  index.html        <- your existing site, untouched
  lab/
    index.html      <- this file
```

Then `https://ahmed15-apt.github.io/lab/` is the page. Nothing else is needed:
no build step, no npm, no CDN — React, three.js, motion and the fonts' CSS are
all inside the file.

## Swap the media — one edit, at the top of the HTML

Open the built `index.html`. Right after `<head>` there is a commented
`window.AXON_MEDIA` block. The four card videos and the three badge pictures are
set there and nowhere else:

```js
window.AXON_MEDIA = {
  card1: "https://pub-.../oraciteslArea.mp4",   // Lattices / zone
  card2: "https://pub-.../facet-glass-hero.mp4",// Prism / shell
  card3: "https://pub-.../stellarmind-hero.mp4",// Nebular / loop
  card4: "https://pub-.../thedropthroughArea.mp4", // Fall / forward
  badge: { text: "Introducing Aceternity UI Pro", images: [ "...", "...", "..." ] }
};
```

**Those four videos are on someone else's R2 bucket.** Replace them with your own
files before you publish (`"./media/card1.mp4"` works too). The badge pictures
are Aceternity's demo screenshots on `assets.aceternity.com` — same deal.

## Terminal key sounds (optional)

The terminal asks for `/sounds/sound.ogg` after the first click or keypress and
stays silent if it is not there. Nothing breaks; the browser logs one 404. To
enable key sounds, put a `sound.ogg` in a `/sounds/` folder at the root of your
site (it must be the same recording the component's key-sprite offsets expect).

## Rebuild from source

```
npm install
npm run build      # writes dist/index.html
npm run dev        # live dev server
```

Source layout:

```
index.html                 entry + the AXON_MEDIA block
src/App.tsx                the single-screen layout
src/axon/scene.ts          three.js particle sim + GPU fluid + shaders
src/axon/media.ts          card labels, tag list, media defaults
src/axon/matcap.ts         64x64 matcap as a data URI
src/components/ui/         terminal.tsx, liquid-glass.tsx, images-badge.tsx (source, unmodified)
src/components/            Hero, GlassNav, AxonSection, DashboardPanel, TerminalPanel
src/styles.css             AXON layer styles, glass/nav, responsive rules
```

## Performance knob

`?points=65536` (or any square number ≥ 4096) overrides the particle count — handy
on a weak laptop. Default is 262,144 on desktop, 16,384 below 760 px.
