import { DestinationCard } from "../components/Cards";
import { TerminalInformation } from "../components/TerminalInformation";
import { FEE, ORIGIN, ROUTES, routeById } from "../data/routes";
import { naira } from "../lib/format";
import type { Go } from "../lib/nav";

export function RouteDetails({ id, go }: { id: string; go: Go }) {
  const route = routeById(id);
  if (!route)
    return (
      <main className="wrap page">
        <h1 className="page-title">Route not found</h1>
        <button className="btn btn-green" onClick={() => go({ name: "routes" })}>
          Explore routes
        </button>
      </main>
    );
  const others = ROUTES.filter((r) => r.id !== route.id).slice(0, 3);
  return (
    <main className="wrap page">
      <button className="text-link" onClick={() => go({ name: "routes" })}>
        ← All destinations
      </button>
      <p className="eyebrow">Route {route.code} · {route.lga} LGA</p>
      <h1 className="page-title">
        {ORIGIN} to {route.destination}
      </h1>
      {route.description && <p className="muted big">{route.description}</p>}
      <div className="detail-grid">
        <section className="card detail-card">
          <h2>Fare</h2>
          <p className="detail-fare">
            {naira(route.fare)} <span>reference fare, per passenger</span>
          </p>
          <p className="muted">
            Plus a {naira(FEE)} Sanga fee per booking. Reference fares can
            change — confirm at the terminal before you travel. Sanga does not
            show live departure times yet.
          </p>
          <button
            className="btn btn-red"
            onClick={() => go({ name: "book", routeId: route.id })}
          >
            Book this journey
          </button>
        </section>
        <section className="card detail-card">
          <h2>Boarding</h2>
          <p>
            Board at <strong>{route.terminal}</strong>. Arrive early and keep
            your booking reference handy.
          </p>
          <button className="btn btn-ghost btn-sm" onClick={() => go({ name: "info" })}>
            Travel information
          </button>
        </section>
      </div>
      <TerminalInformation go={go} />
      <section className="section">
        <h2>Other destinations</h2>
        <div className="dest-grid">
          {others.map((r) => (
            <DestinationCard key={r.id} route={r} go={go} />
          ))}
        </div>
      </section>
    </main>
  );
}
