import { DestinationCard } from "../components/Cards";
import { JourneySearch } from "../components/JourneySearch";
import { TerminalInformation } from "../components/TerminalInformation";
import { POPULAR_IDS, ROUTES } from "../data/routes";
import type { Go } from "../lib/nav";

const STEPS = [
  ["Find your destination", "Search or browse the routes to see where the bus goes."],
  ["Check the fare", "See the reference fare and what to know before you travel."],
  ["Book and travel", "Make your booking, then board at Uyo Main Terminal."],
];

export function Home({ go }: { go: Go }) {
  const popular = POPULAR_IDS.map((id) => ROUTES.find((r) => r.id === id)!);
  return (
    <main>
      <section className="hero wrap">
        <div className="hero-grid">
          <div>
            <p className="eyebrow">Your journey around Akwa Ibom</p>
            <h1>Getting there should be the <em>easy</em> part.</h1>
            <p className="hero-sub">
              Find your destination, check your fare and plan your next journey
              with Sanga.
            </p>
          </div>
          <div className="hero-photo">
            <img src="/bus-1600.webp" alt="Passengers boarding a city bus" />
          </div>
        </div>
        <div id="journey-search" className="hero-search">
          <JourneySearch go={go} />
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <div>
            <p className="eyebrow">Popular destinations</p>
            <h2>Where are you going?</h2>
          </div>
          <button className="text-link" onClick={() => go({ name: "routes" })}>
            All {ROUTES.length} destinations
          </button>
        </div>
        <div className="dest-grid">
          {popular.map((r) => (
            <DestinationCard key={r.id} route={r} go={go} />
          ))}
        </div>
      </section>

      <section className="wrap section">
        <p className="eyebrow">How travelling works</p>
        <h2>Three steps, no queue.</h2>
        <ol className="steps">
          {STEPS.map(([title, body], i) => (
            <li key={title}>
              <span className="step-num">{i + 1}</span>
              <h3>{title}</h3>
              <p>{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <div>
            <p className="eyebrow">The terminal</p>
            <h2>Where you board.</h2>
          </div>
        </div>
        <TerminalInformation go={go} />
        <div className="info-strip">
          <div>
            <h3>Before you travel</h3>
            <p>What to bring, where to board, and how booking works.</p>
          </div>
          <button className="btn btn-green" onClick={() => go({ name: "info" })}>
            Travel information
          </button>
        </div>
      </section>
    </main>
  );
}
