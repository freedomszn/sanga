import { ROUTES } from "../data/routes";
import type { Go } from "../lib/nav";

export function Footer({ go }: { go: Go }) {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-top">
          <div className="footer-cta">
            <h2>Getting there should be the easy part.</h2>
            <p>Find your destination, check your fare, plan your journey.</p>
          </div>
          <button className="btn btn-paper" onClick={() => go({ name: "book" })}>
            Book a trip
          </button>
        </div>
        <div className="footer-grid">
          <div>
            <p className="logo footer-logo">Sanga<span className="logo-dot">.</span></p>
            <p className="footer-note">
              Bus journeys around Akwa Ibom, from Uyo Main Terminal. Fares shown
              are reference fares — please confirm at the terminal before you travel.
            </p>
          </div>
          <nav aria-label="Sanga">
            <p className="footer-head">Sanga</p>
            <button onClick={() => go({ name: "routes" })}>Explore routes</button>
            <button onClick={() => go({ name: "book" })}>Book a trip</button>
            <button onClick={() => go({ name: "tickets" })}>My tickets</button>
          </nav>
          <nav aria-label="Help">
            <p className="footer-head">Help</p>
            <button onClick={() => go({ name: "info" })}>Travel information</button>
            <button onClick={() => go({ name: "info" })}>Questions and answers</button>
            <button onClick={() => go({ name: "routes" })}>All destinations</button>
          </nav>
          <nav aria-label="Popular routes">
            <p className="footer-head">Popular routes</p>
            {ROUTES.filter((r) => ["032", "004", "023", "011", "015"].includes(r.code)).map((r) => (
              <button key={r.id} onClick={() => go({ name: "route", id: r.id })}>
                Uyo to {r.destination}
              </button>
            ))}
          </nav>
        </div>
        <div className="footer-base">
          <span>Sanga — a passenger prototype. No payment is taken on this site yet.</span>
          <span>Uyo, Akwa Ibom</span>
        </div>
      </div>
      <div className="footer-word" aria-hidden="true">SANGA</div>
    </footer>
  );
}
