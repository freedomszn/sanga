import { useState } from "react";
import { FEE, ORIGIN, POPULAR_IDS, ROUTES } from "../data/routes";
import { naira, prettyDate } from "../lib/format";
import type { Go } from "../lib/nav";
import { todayISO } from "../services/booking";
import type { Route } from "../types/route";

type Result =
  | { kind: "route"; route: Route; reversed: boolean }
  | { kind: "none"; message: string };

export function JourneySearch({ go }: { go: Go }) {
  const [origin, setOrigin] = useState(ORIGIN);
  const [dest, setDest] = useState("");
  const [date, setDate] = useState(todayISO());
  const [passengers, setPassengers] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const places = [ORIGIN, ...ROUTES.map((r) => r.destination)];

  function search(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!dest) return setError("Choose where you are going.");
    if (origin === dest)
      return setError("Your start and destination are the same place.");
    if (!date) return setError("Choose a travel date.");
    if (date < todayISO()) return setError("That date has passed. Pick a day ahead.");
    setLoading(true);
    window.setTimeout(() => {
      setLoading(false);
      if (origin === ORIGIN) {
        const route = ROUTES.find((r) => r.destination === dest);
        setResult(
          route
            ? { kind: "route", route, reversed: false }
            : { kind: "none", message: `No route to ${dest} yet.` },
        );
      } else if (dest === ORIGIN) {
        const route = ROUTES.find((r) => r.destination === origin);
        setResult(
          route
            ? { kind: "route", route, reversed: true }
            : { kind: "none", message: `No route from ${origin} yet.` },
        );
      } else {
        setResult({
          kind: "none",
          message: `There is no direct bus from ${origin} to ${dest}. Journeys run through ${ORIGIN} — search from there instead.`,
        });
      }
    }, 450);
  }

  return (
    <form className="search card" onSubmit={search} noValidate>
      <div className="search-grid">
        <label className="field">
          <span>From</span>
          <select value={origin} onChange={(e) => setOrigin(e.target.value)}>
            {places.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <button type="button" className="swap-btn" aria-label="Swap start and destination"
          onClick={() => { if (dest) { setOrigin(dest); setDest(origin); } }}>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M7 4 3 8l4 4"/><path d="M3 8h14"/><path d="m17 20 4-4-4-4"/><path d="M21 16H7"/></svg>
        </button>
        <label className="field">
          <span>To</span>
          <select value={dest} onChange={(e) => setDest(e.target.value)}>
            <option value="">Where are you going?</option>
            {places.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </label>
        <label className="field">
          <span>Date</span>
          <input
            type="date"
            value={date}
            min={todayISO()}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Passengers</span>
          <select
            value={passengers}
            onChange={(e) => setPassengers(Number(e.target.value))}
          >
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <option key={n} value={n}>
                {n}
              </option>
            ))}
          </select>
        </label>
        <button className="btn btn-green search-btn" type="submit" disabled={loading}>
          {loading ? "Checking…" : "Search"}
        </button>
      </div>
      <div className="chip-row">
        <span className="chip-row-label">Popular:</span>
        {POPULAR_IDS.map((id) => ROUTES.find((r) => r.id === id)!).map((r) => (
          <button key={r.id} type="button" className="route-chip"
            onClick={() => { setOrigin(ORIGIN); setDest(r.destination); setError(""); }}>
            Uyo → {r.destination}
          </button>
        ))}
      </div>
      <p className="search-note">
        Search checks route and fare information. It does not confirm a live
        departure.
      </p>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      {loading && (
        <div className="search-loading" role="status" aria-live="polite">
          <p>Checking {origin} to {dest}…</p>
          <div className="skeleton-row" aria-hidden="true"><span /><span /></div>
          <div className="skeleton-row short" aria-hidden="true"><span /><span /></div>
        </div>
      )}
      {!loading && result?.kind === "none" && (
        <div className="search-result search-none" role="status">
          <div>
            <p className="sr-title">No direct bus for that journey</p>
            <p className="sr-sub">{result.message}</p>
          </div>
          <button type="button" className="btn btn-ghost btn-sm"
            onClick={() => go({ name: "routes" })}>
            Browse all destinations
          </button>
        </div>
      )}
      {result?.kind === "route" && (
        <div className="search-result" role="status">
          <div>
            <p className="sr-title">
              {result.reversed
                ? `${result.route.destination} to ${ORIGIN}`
                : `${ORIGIN} to ${result.route.destination}`}
            </p>
            <p className="route-strip" aria-hidden="true">
              <span className="strip-dot" /><span className="strip-line" />
              <span className="strip-code">[{result.route.code}]</span>
              <span className="strip-line" /><span className="strip-dot end" />
            </p>
            <p className="sr-sub">
              {prettyDate(date)} · {passengers}{" "}
              {passengers === 1 ? "passenger" : "passengers"} · reference fare{" "}
              {naira(result.route.fare)} each
              {result.reversed &&
                " · return journeys board at the destination terminal"}
            </p>
          </div>
          <div className="sr-actions">
            <p className="sr-total">
              {naira(result.route.fare * passengers + FEE)}
              <span> incl. {naira(FEE)} Sanga fee</span>
            </p>
            <button
              type="button"
              className="btn btn-green btn-sm"
              onClick={() => go({ name: "book", routeId: result.route.id })}
            >
              Book this journey
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => go({ name: "route", id: result.route.id })}
            >
              Route details
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
