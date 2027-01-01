import { ORIGIN } from "../data/routes";
import { naira } from "../lib/format";
import type { Go } from "../lib/nav";
import type { Route } from "../types/route";

export function DestinationCard({
  route,
  go,
  featured = false,
}: {
  route: Route;
  go: Go;
  featured?: boolean;
}) {
  return (
    <article className={featured ? "dest-card featured" : "dest-card"}>
      <div>
        <p className="dest-from">From {ORIGIN}</p>
        <h3>{route.destination}</h3>
        {route.description && <p className="dest-desc">{route.description}</p>}
      </div>
      <div className="dest-foot">
        <p className="dest-fare">
          {naira(route.fare)} <span>reference fare</span>
        </p>
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => go({ name: "route", id: route.id })}
        >
          View route
        </button>
      </div>
    </article>
  );
}

export function RouteRow({ route, go }: { route: Route; go: Go }) {
  return (
    <article className="route-row">
      <div className="route-main">
        <h3>{route.destination}</h3>
        <p>
          Route {route.code} · {route.lga} LGA · boards at {route.terminal}
        </p>
      </div>
      <p className="route-fare">
        {naira(route.fare)} <span>reference fare</span>
      </p>
      <div className="route-actions">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => go({ name: "route", id: route.id })}
        >
          Details
        </button>
        <button
          className="btn btn-green btn-sm"
          onClick={() => go({ name: "book", routeId: route.id })}
        >
          Book
        </button>
      </div>
    </article>
  );
}
