import { DestinationCard } from "../components/Cards";
import { JourneySearch } from "../components/JourneySearch";
import { NetworkDiagram } from "../components/NetworkDiagram";
import { TerminalInformation } from "../components/TerminalInformation";
import { POPULAR_IDS, ROUTES } from "../data/routes";
import type { Go } from "../lib/nav";

const STEPS = [
  ["Find your destination", "Browse the routes or search for where you are going."],
  ["Check the fare", "See the reference fare and what to know before you travel."],
  ["Make your booking", "Book where booking is available, in a few taps."],
  ["Travel", "Follow the instructions for your journey and board at the terminal."],
];

export function Home({ go }: { go: Go }) {
  const popular = POPULAR_IDS.map((id) => ROUTES.find((r) => r.id === id)!);
  return (
    <main>
      <section className="hero wrap">
        <div className="hero-panel">
          <p className="eyebrow">Your journey around Akwa Ibom</p>
          <h1>Getting there should be the easy part.</h1>
          <p className="hero-sub">
            Find your destination, check your fare and plan your next journey
            with Sanga.
          </p>
          <div className="row-actions">
            <a className="btn btn-red" href="#journey-search">
              Find a journey
            </a>
            <button className="btn btn-ghost-light" onClick={() => go({ name: "routes" })}>
              Explore destinations
            </button>
          </div>
        </div>
        <div id="journey-search" className="hero-search">
          <JourneySearch go={go} />
        </div>
      </section>

      <section className="wrap section">
        <div className="section-head">
          <h2>Popular destinations</h2>
          <button className="text-link" onClick={() => go({ name: "routes" })}>
            All {ROUTES.length} destinations
          </button>
        </div>
        <div className="dest-grid">
          {popular.map((r, i) => (
            <DestinationCard key={r.id} route={r} go={go} featured={i === 0} />
          ))}
        </div>
      </section>

      <section className="wrap section two-col">
        <div>
          <p className="eyebrow">The network</p>
          <h2>One terminal, the whole state.</h2>
          <p className="muted big">
            Sanga routes run from Uyo Main Terminal to towns and campuses
            across Akwa Ibom. Understand the network first, then book when you
            are ready.
          </p>
        </div>
        <NetworkDiagram go={go} />
      </section>

      <section className="wrap section">
        <h2>How travelling works</h2>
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
