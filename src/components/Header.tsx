import { useState } from "react";
import type { View } from "../data/routes";

const NAV: [View, string][] = [
  ["book", "Book"], ["timetable", "Timetable"], ["ticket", "My ticket"],
  ["whatsapp", "WhatsApp"], ["company", "Company"],
];

export function Header({ view, onNavigate }: {
  view: View; onNavigate: (v: View) => void;
}) {
  const [open, setOpen] = useState(false);
  const go = (v: View) => { setOpen(false); onNavigate(v); };
  return (
    <header>
      <div className="header-in">
        <button className="logo" onClick={() => go("book")}
          aria-label="Sanga home">Sanga<i aria-hidden="true" /></button>
        <nav className="main" aria-label="Main">
          {NAV.map(([v, label]) => (
            <button key={v} className={view === v ? "active" : ""}
              aria-current={view === v ? "page" : undefined}
              onClick={() => go(v)}>{label}</button>
          ))}
        </nav>
        <button className={`burger${open ? " open" : ""}`}
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open} onClick={() => setOpen(!open)}>
          <span aria-hidden="true" />
        </button>
      </div>
      {open && (
        <nav className="mobile-menu" aria-label="Menu">
          {NAV.map(([v, label]) => (
            <button key={v} className={view === v ? "active" : ""}
              onClick={() => go(v)}>{label}</button>
          ))}
        </nav>
      )}
    </header>
  );
}

export function Footer({ onNavigate }: { onNavigate: (v: View) => void }) {
  return (
    <footer>
      <div className="wrap">
        <div className="footer-in">
          <div>
            <div className="logo">Sanga<i aria-hidden="true" /></div>
            <p>Ibom City Bus tickets from Uyo. Pick a time, pay,
              show your ticket.</p>
          </div>
          <nav className="footer-nav" aria-label="Footer">
            {NAV.map(([v, label]) => (
              <button key={v} onClick={() => onNavigate(v)}>{label}</button>
            ))}
          </nav>
        </div>
        <div className="footer-base">
          <span>Sanga</span>
          <span>Uyo Main Terminal</span>
        </div>
      </div>
    </footer>
  );
}
