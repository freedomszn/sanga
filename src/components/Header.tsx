import type { Go, Page } from "../lib/nav";

const LINKS: { label: string; page: Page; match: Page["name"][] }[] = [
  { label: "Explore routes", page: { name: "routes" }, match: ["routes", "route"] },
  { label: "Book a trip", page: { name: "book" }, match: ["book"] },
  { label: "Travel information", page: { name: "info" }, match: ["info"] },
  { label: "My tickets", page: { name: "tickets" }, match: ["tickets"] },
];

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
          <button className="logo" onClick={() => go({ name: "home" })}>
            Sanga<span className="logo-dot">.</span>
          </button>
          <nav className="nav" aria-label="Main">
            {LINKS.map((l) => (
              <button
                key={l.label}
                className={l.match.includes(page.name) ? "nav-link on" : "nav-link"}
                onClick={() => go(l.page)}
              >
                {l.label}
              </button>
            ))}
          </nav>
          <button
            className="btn btn-red btn-sm header-cta"
            onClick={() => go({ name: "book" })}
          >
            Book a trip
          </button>
        </div>
      </header>
      <nav className="bottom-nav" aria-label="Main">
        {BOTTOM.map((l) => (
          <button
            key={l.label}
            className={l.match.includes(page.name) ? "bn-link on" : "bn-link"}
            onClick={() => go(l.page)}
          >
            {l.label}
          </button>
        ))}
      </nav>
    </>
  );
}
