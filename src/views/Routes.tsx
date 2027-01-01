import { useMemo, useState } from "react";
import { RouteRow } from "../components/Cards";
import { ORIGIN, ROUTES } from "../data/routes";
import type { Go } from "../lib/nav";

const BANDS = [
  { label: "All fares", test: () => true },
  { label: "Up to ₦500", test: (f: number) => f <= 500 },
  { label: "₦501 – ₦1,500", test: (f: number) => f > 500 && f <= 1500 },
  { label: "Over ₦1,500", test: (f: number) => f > 1500 },
];

export function Routes({ go }: { go: Go }) {
  const [query, setQuery] = useState("");
  const [band, setBand] = useState(0);
  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    return ROUTES.filter(
      (r) =>
        BANDS[band].test(r.fare) &&
        (!q ||
          r.destination.toLowerCase().includes(q) ||
          r.lga.toLowerCase().includes(q) ||
          r.code.includes(q)),
    );
  }, [query, band]);

  return (
    <main className="wrap page">
      <p className="eyebrow">(explore routes)</p>
      <h1 className="page-title">Where are you going?</h1>
      <p className="muted big">
        {ROUTES.length} destinations from {ORIGIN}. Fares are reference fares —
        confirm at the terminal before you travel.
      </p>
      <div className="directory-tools">
        <label className="field grow">
          <span>Search destination or LGA</span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try Eket, Oron, Abak…"
          />
        </label>
        <div className="band-row" role="group" aria-label="Filter by fare">
          {BANDS.map((b, i) => (
            <button
              key={b.label}
              className={band === i ? "chip on" : "chip"}
              onClick={() => setBand(i)}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>
      <p className="muted" role="status">
        {results.length} {results.length === 1 ? "destination" : "destinations"}
      </p>
      <div className="route-list">
        {results.map((r) => (
          <RouteRow key={r.id} route={r} go={go} />
        ))}
        {results.length === 0 && (
          <p className="empty card">
            No destination matches “{query}”. Check the spelling, or browse the
            full list.
          </p>
        )}
      </div>
    </main>
  );
}
