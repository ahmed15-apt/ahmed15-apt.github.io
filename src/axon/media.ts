/**
 * All remote media for the page lives here.
 * The values come from window.AXON_MEDIA in index.html, so the four card
 * videos and the three badge images are swapped in ONE place, at the top of
 * the HTML file.
 */
type MediaConfig = {
  card1: string;
  card2: string;
  card3: string;
  card4: string;
  badge?: { text: string; images: string[] };
};

const DEFAULTS: Required<MediaConfig> = {
  card1:
    "https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/oraciteslArea.mp4",
  card2:
    "https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/facet-glass-hero.mp4",
  card3:
    "https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/stellarmind-hero.mp4",
  card4:
    "https://pub-86dc5b5484314368ac5436a674b0d919.r2.dev/aaaf/thedropthroughArea.mp4",
  badge: {
    text: "Introducing Aceternity UI Pro",
    images: [
      "https://assets.aceternity.com/pro/agenforce-2.webp",
      "https://assets.aceternity.com/pro/minimal-3-min.webp",
      "https://assets.aceternity.com/pro/bento-4.png",
    ],
  },
};

const injected = (typeof window !== "undefined" && window.AXON_MEDIA) || {};

export const MEDIA: Required<MediaConfig> = {
  ...DEFAULTS,
  ...injected,
  badge: injected.badge ?? DEFAULTS.badge,
};

export const CARDS = [
  {
    video: MEDIA.card1,
    left: "Lattices /\nzone",
    right: "Ambient light /\nstudy",
  },
  {
    video: MEDIA.card2,
    left: "Prism /\nshell",
    right: "Dispersion hero /\nrender",
  },
  {
    video: MEDIA.card3,
    left: "Nebular /\nloop",
    right: "Procedural hero /\nsequence",
  },
  {
    video: MEDIA.card4,
    left: "Fall /\nforward",
    right: "Dolly track /\nstudy",
  },
];

export const TAGS = [
  "All",
  "Light",
  "Physics",
  "Fluids",
  "Grid",
  "Audio",
  "Volumes",
  "Particles",
  "Capture",
  "Render",
];
