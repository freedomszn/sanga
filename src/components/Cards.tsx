import { ORIGIN } from "../data/routes";
import { naira } from "../lib/format";
import type { Go } from "../lib/nav";
import type { Route } from "../types/route";

export function DestinationCard({ route, go }: { route: Route; go: Go }) {
  return (
    <button className="dest-card" onClick={() => go({ name: "route", id: route.id })}
      aria-label={`Route to ${route.destination}, reference fare ${naira(route.fare)}`}>
      <span className="dest-from">[{route.code}] · From {ORIGIN}</span>
      <h3>{route.destination}</h3>
      {route.description && <span className="dest-desc">{route.description}</span>}
      <span className="dest-foot">
        <span className="dest-fare">{naira(route.fare)}<span>reference fare</span></span>
        <span className="dest-go">View route →</span>
      </span>
    </button>
  );
}

export function RouteRow({ route, go }: { route: Route; go: Go }) {
  return (
    <button className="route-row" onClick={() => go({ name: "route", id: route.id })}
      aria-label={`Route ${route.code} to ${route.destination}, reference fare ${naira(route.fare)}`}>
      <span className="route-main">
        <h3>{route.destination}</h3>
        <p>[{route.code}] · {route.lga} LGA · boards at {route.terminal}</p>
      </span>
      <span className="route-fare">{naira(route.fare)}<span>reference fare</span></span>
      <span className="route-arrow" aria-hidden="true">→</span>
    </button>
  );
}
