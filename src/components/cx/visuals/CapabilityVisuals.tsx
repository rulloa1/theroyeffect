/**
 * One animated visual per capability. Pure CSS/SVG: each loops only while its
 * panel carries `.is-active` (see cx-world.css), so off-screen panels cost nothing.
 */

export function WebVisual() {
  return (
    <div className="vx vx-web" aria-hidden="true">
      <div className="vx-web-browser">
        <div className="vx-web-bar">
          <i />
          <i />
          <i />
          <span className="vx-web-url">yourbusiness.com</span>
        </div>
        <div className="vx-web-page">
          <span className="vx-web-block vx-web-hero" />
          <span className="vx-web-block vx-web-a" />
          <span className="vx-web-block vx-web-b" />
          <span className="vx-web-block vx-web-c" />
          <span className="vx-web-block vx-web-cta" />
        </div>
      </div>
      <pre className="vx-web-code">
        <span>{"<Hero headline={brand.promise} />"}</span>
        <span>{"<Work items={projects} />"}</span>
        <span>{"<Booking onLead={notify} />"}</span>
        <span>{"export default Site;"}</span>
      </pre>
    </div>
  );
}

export function ImmersiveVisual() {
  return (
    <div className="vx vx-3d" aria-hidden="true">
      <div className="vx-3d-floor" />
      <div className="vx-3d-scene">
        <div className="vx-3d-cube">
          <span className="vx-3d-face f1" />
          <span className="vx-3d-face f2" />
          <span className="vx-3d-face f3" />
          <span className="vx-3d-face f4" />
          <span className="vx-3d-face f5" />
          <span className="vx-3d-face f6" />
        </div>
        <div className="vx-3d-orbit o1" />
        <div className="vx-3d-orbit o2" />
      </div>
    </div>
  );
}

export function ProductionVisual() {
  return (
    <div className="vx vx-film" aria-hidden="true">
      <div className="vx-film-strip">
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i} className={`vx-film-frame s${i % 5}`} />
        ))}
      </div>
      <div className="vx-film-viewfinder">
        <span className="vx-film-corner tl" />
        <span className="vx-film-corner tr" />
        <span className="vx-film-corner bl" />
        <span className="vx-film-corner br" />
        <span className="vx-film-rec">
          <i /> REC
        </span>
        <span className="vx-film-meta">4K · 24 FPS</span>
        <span className="vx-film-cross" />
      </div>
    </div>
  );
}

const NODES = [
  [40, 60],
  [40, 150],
  [40, 240],
  [170, 40],
  [170, 120],
  [170, 200],
  [170, 280],
  [300, 90],
  [300, 230],
  [410, 160],
] as const;
const EDGES = [
  [0, 3],
  [0, 4],
  [1, 4],
  [1, 5],
  [2, 5],
  [2, 6],
  [3, 7],
  [4, 7],
  [4, 8],
  [5, 7],
  [5, 8],
  [6, 8],
  [7, 9],
  [8, 9],
] as const;

export function AiVisual() {
  return (
    <div className="vx vx-ai" aria-hidden="true">
      <svg viewBox="0 0 450 320" className="vx-ai-svg">
        {EDGES.map(([a, b], i) => {
          const [x1, y1] = NODES[a];
          const [x2, y2] = NODES[b];
          return (
            <g key={`${a}-${b}`}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} className="vx-ai-edge" />
              <line
                x1={x1}
                y1={y1}
                x2={x2}
                y2={y2}
                className="vx-ai-pulse"
                pathLength={100}
                style={{ animationDelay: `${(i % 7) * 0.32}s` }}
              />
            </g>
          );
        })}
        {NODES.map(([x, y], i) => (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={i === NODES.length - 1 ? 14 : 6}
            className={i === NODES.length - 1 ? "vx-ai-node vx-ai-out" : "vx-ai-node"}
          />
        ))}
      </svg>
      <span className="vx-ai-label">Questions in, answers out, grounded in your own business</span>
    </div>
  );
}

const STEPS = ["New lead", "Enrich", "Route", "Follow up"] as const;

export function AutomationVisual() {
  return (
    <div className="vx vx-auto" aria-hidden="true">
      <div className="vx-auto-track">
        <span className="vx-auto-wire" />
        <span className="vx-auto-packet p1" />
        <span className="vx-auto-packet p2" />
        <span className="vx-auto-packet p3" />
        {STEPS.map((step, i) => (
          <span key={step} className="vx-auto-node" style={{ animationDelay: `${i * 0.5}s` }}>
            <b>{String(i + 1).padStart(2, "0")}</b>
            {step}
          </span>
        ))}
      </div>
      <div className="vx-auto-log">
        <span>✓ Lead saved to the CRM</span>
        <span>✓ Welcome text sent</span>
        <span>✓ Call booked on the calendar</span>
      </div>
    </div>
  );
}
