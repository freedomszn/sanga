import type React from "react";
import type { Go, Page } from "../lib/nav";

const LINKS: { label: string; page: Page; match: Page["name"][] }[] = [
  { label: "Explore routes", page: { name: "routes" }, match: ["routes", "route"] },
  { label: "Travel information", page: { name: "info" }, match: ["info"] },
  { label: "My tickets", page: { name: "tickets" }, match: ["tickets"] },
];

const ICONS: Record<string, React.ReactNode> = {
  Home: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/></svg>),
  Routes: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="5" cy="19" r="2.4"/><circle cx="19" cy="5" r="2.4"/><path d="M7.4 19H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h1.6" strokeDasharray="1 4"/></svg>),
  Book: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/></svg>),
  Tickets: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4Z"/><path d="M13 6v2m0 3v2m0 3v2" strokeDasharray="1 3"/></svg>),
  Info: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><circle cx="12" cy="8" r=".6" fill="currentColor"/></svg>),
};

const BOTTOM: { label: string; page: Page; match: Page["name"][] }[] = [
  { label: "Home", page: { name: "home" }, match: ["home"] },
  { label: "Routes", page: { name: "routes" }, match: ["routes", "route"] },
  { label: "Book", page: { name: "book" }, match: ["book"] },
  { label: "Tickets", page: { name: "tickets" }, match: ["tickets"] },
  { label: "Info", page: { name: "info" }, match: ["info"] },
];

export function Header({ page, go }: { page: Page; go: Go }) {
  return (
    <>
      <header className="header">
        <div className="wrap header-in">
          <button className="logo" onClick={() => go({ name: "home" })} aria-label="Sanga home">
            Sanga<span className="logo-dot">.</span>
          </button>
          <nav className="nav" aria-label="Main">
            {LINKS.map((l) => (
              <button key={l.label}
                className={l.match.includes(page.name) ? "nav-link on" : "nav-link"}
                aria-current={l.match.includes(page.name) ? "page" : undefined}
                onClick={() => go(l.page)}>
                {l.label}
              </button>
            ))}
          </nav>
          <button className="btn btn-green btn-sm header-cta" onClick={() => go({ name: "book" })}>
            Book a trip
          </button>
        </div>
      </header>
      <nav className="bottom-nav" aria-label="Main">
        {BOTTOM.map((l) => (
          <button key={l.label}
            className={l.match.includes(page.name) ? "bn-link on" : "bn-link"}
            aria-current={l.match.includes(page.name) ? "page" : undefined}
            onClick={() => go(l.page)}>
            {ICONS[l.label]}
            <span>{l.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}
