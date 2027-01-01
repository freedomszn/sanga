import { ROUTES, TERMINAL } from "../data/routes";
import type { Go } from "../lib/nav";

export function TerminalInformation({ go }: { go: Go }) {
  return (
    <section className="terminal card">
      <div>
        <p className="eyebrow">(uyo main terminal)</p>
        <h2>{TERMINAL.name}</h2>
        <p className="terminal-address">{TERMINAL.address}</p>
        <p className="muted">
          All {ROUTES.length} Sanga routes board here. Arrive early, confirm
          your fare at the terminal, and keep your booking reference handy.
        </p>
        <div className="row-actions">
          <a
            className="btn btn-green btn-sm"
            href={TERMINAL.mapsUrl}
            target="_blank"
            rel="noreferrer"
          >
            Open in Maps
          </a>
          <button className="btn btn-ghost btn-sm" onClick={() => go({ name: "routes" })}>
            Routes from here
          </button>
        </div>
      </div>
      <img
        className="terminal-img"
        src="/bus-800.webp"
        alt="Passengers boarding a city bus"
        loading="lazy"
      />
    </section>
  );
}
