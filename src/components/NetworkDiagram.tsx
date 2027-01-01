import { ORIGIN, ROUTES } from "../data/routes";
import type { Go } from "../lib/nav";

/** Schematic only — verified routes from the data file, not geography. */
const SHOWN = ["032", "004", "023", "011", "015", "031", "026", "003"];

export function NetworkDiagram({ go }: { go: Go }) {
  const shown = SHOWN.map((id) => ROUTES.find((r) => r.id === id)!).filter(Boolean);
  const rest = ROUTES.length - shown.length;
  const cx = 200;
  const cy = 190;
  return (
    <figure className="network card">
      <svg viewBox="0 0 400 380" role="img" aria-label={`Routes from ${ORIGIN}`}>
        {shown.map((r, i) => {
          const angle = (i / shown.length) * Math.PI * 2 - Math.PI / 2;
          const x = cx + Math.cos(angle) * 150;
          const y = cy + Math.sin(angle) * 140;
          return (
            <g key={r.id}>
              <line x1={cx} y1={cy} x2={x} y2={y} className="net-line" />
              <circle cx={x} cy={y} r="5" className="net-dot" />
              <text
                x={x}
                y={y + (y < cy ? -12 : 20)}
                textAnchor="middle"
                className="net-label"
              >
                {r.destination.replace(" Main Campus", "").replace("Victor Attah ", "")}
              </text>
            </g>
          );
        })}
        <circle cx={cx} cy={cy} r="34" className="net-hub" />
        <text x={cx} y={cy - 2} textAnchor="middle" className="net-hub-name">
          Uyo Main
        </text>
        <text x={cx} y={cy + 14} textAnchor="middle" className="net-hub-name">
          Terminal
        </text>
      </svg>
      <figcaption>
        <p>
          Every journey starts at {ORIGIN} and runs to {ROUTES.length}{" "}
          destinations across Akwa Ibom. Diagram is a schematic, not a map.
        </p>
        <button className="btn btn-ghost btn-sm" onClick={() => go({ name: "routes" })}>
          See all {ROUTES.length} destinations
        </button>
        <span className="net-rest">+ {rest} more in the directory</span>
      </figcaption>
    </figure>
  );
}
