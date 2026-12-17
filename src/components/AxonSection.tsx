import { CARDS, TAGS } from "@/axon/media";

const starPoints = (() => {
  const outer = 9.6;
  const inner = 3.9;
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = (Math.PI / 8) * i - Math.PI / 2;
    pts.push(`${(20 + Math.cos(a) * r).toFixed(2)},${(20 + Math.sin(a) * r).toFixed(2)}`);
  }
  return pts.join(" ");
})();

export function AxonBrand() {
  return (
    <div className="axon-ui axon-brand axon-blend">
      <svg width="40" height="40" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="18.5" fill="none" stroke="#fff" strokeWidth="1.6" />
        <polygon points={starPoints} fill="#fff" />
      </svg>
      <div>
        <div className="axon-name">AXON</div>
        <div className="axon-sub">Motion research</div>
      </div>
    </div>
  );
}

export function AxonCounter() {
  return <div className="axon-ui axon-counter axon-blend">07</div>;
}

export function AxonTags() {
  return (
    <div className="axon-ui axon-tags axon-blend">
      {TAGS.map((tag) => (
        <span key={tag} className="axon-chip" data-active={tag === "All"}>
          {tag}
        </span>
      ))}
    </div>
  );
}

export function AxonCards() {
  return (
    <div className="axon-ui axon-list min-h-0 flex-1 pr-1">
      {CARDS.map((card) => (
        <article key={card.left} className="axon-card first:border-t-0 first:pt-0">
          <div className="axon-thumb">
            <video src={card.video} autoPlay muted loop playsInline preload="metadata" />
          </div>
          <div className="axon-meta">
            <div className="axon-meta-l">{card.left}</div>
            <div className="axon-meta-r">{card.right}</div>
          </div>
        </article>
      ))}
    </div>
  );
}

export function AxonText() {
  return (
    <div className="axon-ui axon-about axon-blend min-h-0">
      <div className="axon-block">
        <h2>Info</h2>
        <p>Studies are published as they are built and may not run on every device.</p>
      </div>
      <div className="axon-block">
        <h2>Aims</h2>
        <p>
          An open logbook of real-time rendering research: surfaces, fluids, fields, and the
          little tools we build to shape them.
        </p>
        <p>It is here to keep the work in view and to give each new project a place to grow.</p>
      </div>
      <div className="axon-block">
        <h2>Exploring</h2>
        <ul>
          <li>Signed surfaces</li>
          <li>Cursor turbulence</li>
          <li>Compute passes</li>
          <li>Type in 3D space</li>
        </ul>
      </div>
      <div className="axon-block">
        <h2>Connect</h2>
        <a href="#">Index -&gt; AXON</a>
        <a href="mailto:hello@axonlab.dev">Mail -&gt; hello@axonlab.dev</a>
      </div>
    </div>
  );
}
