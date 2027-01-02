import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { SCHEDULE, type ScheduleRoute } from "../data/schedule";
import { naira } from "../lib/format";

const LINE_COLOURS: Record<string, string> = {
  Gold: "#b8860b", Purple: "#7b4ba8", Blue: "#2563eb", Brown: "#8b5a2b",
  Red: "#b4232a", Green: "#175c38", Pink: "#d1568a",
  "Light Blue": "#4aa3d8", Orange: "#e07b24", Silver: "#8a9299",
  "City Link Express": "#1b2420",
};

const norm = (s: string) => s.toLowerCase().trim();

function matches(r: ScheduleRoute, q: string): boolean {
  if (!q) return true;
  return norm(r.bus).includes(q) || norm(r.dest).includes(q)
    || norm(r.terminus).includes(q) || norm(r.line).includes(q)
    || r.stops.some((s) => norm(s.name).includes(q));
}

/** 15:24 -> 3:24 pm. People read am/pm faster than 24-hour time. */
function fmt(t: string): string {
  const [h, m] = t.split(":").map(Number);
  const hour = h % 12 === 0 ? 12 : h % 12;
  return `${hour}:${String(m).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`;
}

/** Arrival back at the terminal: terminus departure + full journey. */
function arrivalTimes(r: ScheduleRoute): string[] {
  const total = r.stops[r.stops.length - 1]?.minutes ?? 0;
  return r.back.map((t) => {
    const [h, m] = t.split(":").map(Number);
    const mins = h * 60 + m + total;
    return `${String(Math.floor(mins / 60)).padStart(2, "0")}:${String(mins % 60).padStart(2, "0")}`;
  });
}

function Times({ times, label, cls = "" }: { times: string[]; label: string; cls?: string }) {
  return (
    <span className={`tt-times ${cls}`}>
      <span className="tt-cell-label">{label}</span>
      {times.length
        ? <span className="tt-time-list num">
            {times.map((t) => <span key={t} className="tt-time">{fmt(t)}</span>)}
          </span>
        : <span className="tt-none">No times yet</span>}
    </span>
  );
}

function StopRows({ route, query }: { route: ScheduleRoute; query: string }) {
  return (
    <div className="tt-stops">
      <div className="tt-stop-head" aria-hidden="true">
        <span>Stop</span><span>Other buses here</span>
        <span>Going out, about</span><span>Coming back, about</span>
      </div>
      {route.stops.map((s) => {
        const hit = query.length >= 2 && norm(s.name).includes(query);
        return (
          <div key={s.name} className={`tt-stop${hit ? " hit" : ""}`}>
            <span className="tt-stop-name">
              {hit && <i className="ri-map-pin-line" aria-hidden="true" />}
              {s.name}
            </span>
            <span className="tt-other num">
              <span className="tt-cell-label">Other buses</span>
              {s.other.length >= 31 ? "Every bus"
                : s.other.length ? s.other.join(", ") : "None"}
            </span>
            <Times times={s.out} label="Going out, about" />
            <Times times={s.back} label="Coming back, about" />
          </div>
        );
      })}
      <p className="tt-note">
        {route.comingSoon
          ? "This bus is not running yet. No fare, no times."
          : "Stop times are estimates. Be at your stop a few minutes early."}
      </p>
    </div>
  );
}

export function Schedule() {
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(new Set());
  const reduce = useReducedMotion();
  const q = norm(query);
  const rows = useMemo(() => SCHEDULE.filter((r) => matches(r, q)), [q]);
  // Group by colour line, in the order lines first appear. The line
  // name and colour are said once per group, never repeated per bus.
  const groups = useMemo(() => {
    const map = new Map<string, ScheduleRoute[]>();
    for (const r of rows) {
      const g = map.get(r.line);
      if (g) g.push(r); else map.set(r.line, [r]);
    }
    return [...map.entries()];
  }, [rows]);

  // A place search opens its buses, so the stop is right there.
  useEffect(() => {
    if (q.length >= 2 && rows.length > 0 && rows.length <= 4) {
      setOpen(new Set(rows.map((r) => r.bus)));
    }
  }, [q, rows]);

  const toggle = (bus: string) => setOpen((prev) => {
    const next = new Set(prev);
    if (next.has(bus)) next.delete(bus); else next.add(bus);
    return next;
  });

  return (
    <>
      <div className="page-head">
        <div className="wrap">
          <p className="eyebrow">(schedule)</p>
          <h2>Every bus. Every stop. Every time.</h2>
          <p className="sub">
            Every bus leaves from Uyo Main Terminal and comes back there.
            Every stop is for entering and getting down. Times at stops
            in between are estimates, so be there a few minutes early.
          </p>
          <div className="tt-search">
            <i className="ri-search-line" aria-hidden="true" />
            <input type="search" value={query}
              aria-label="Search by place, destination or bus number"
              placeholder="Type a place, like Ndiya"
              onChange={(e) => setQuery(e.target.value)} />
            {query && (
              <span className="tt-count" role="status">
                {rows.length} {rows.length === 1 ? "bus" : "buses"}
              </span>
            )}
          </div>
        </div>
      </div>

      <section className="tt-section">
        <div className="wrap">
          <div className="tt-table">
            <div className="tt-head" aria-hidden="true">
              <span>Bus</span><span>From / To</span><span>Fare</span>
              <span>Stops</span><span>Departure time</span>
              <span>Arrival time</span><span />
            </div>
            {groups.map(([line, buses]) => (
              <div key={line} className="tt-group">
                <div className="tt-group-head">
                  <i className="ri-bus-line" aria-hidden="true"
                    style={{ color: LINE_COLOURS[line] ?? "var(--grey)" }} />
                  <span className="tt-group-name">{line} Line</span>
                  <span className="tt-group-count num">
                    {buses.length} {buses.length === 1 ? "bus" : "buses"}
                  </span>
                </div>
                {buses.map((r) => {
              const isOpen = open.has(r.bus);
              return (
                <div key={r.bus}
                  className={`tt-row${isOpen ? " open" : ""}${r.comingSoon ? " soon" : ""}`}>
                  <button className="tt-main" aria-expanded={isOpen}
                    aria-label={`Bus ${r.bus} to ${r.dest}. ${isOpen ? "Hide" : "Show"} stops and times.`}
                    onClick={() => toggle(r.bus)}>
                    <span className="tt-bus">
                      <i className="ri-bus-line tt-bus-icon" aria-hidden="true"
                        style={{ color: LINE_COLOURS[r.line] ?? "var(--grey)" }} />
                      <span className="tt-bus-num num">{r.bus}</span>
                    </span>
                    <span className="tt-dest">
                      <span className="tt-from">Uyo Terminal</span>
                      <span className="tt-to">
                        <i className="ri-arrow-right-line" aria-hidden="true" />
                        {r.dest}
                      </span>
                    </span>
                    <span className="tt-fare num">
                      {r.fare ? naira(r.fare) : "Coming soon"}
                    </span>
                    <span className="tt-stop-count num">
                      <span className="tt-cell-label">Stops</span>
                      {r.stops.length}
                    </span>
                    <Times times={r.out} label="Departure time" cls="tt-out" />
                    <Times times={arrivalTimes(r)} label="Arrival time" cls="tt-back" />
                    <span className="tt-chev" aria-hidden="true">
                      <i className="ri-arrow-down-s-line" />
                    </span>
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div className="detail"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}>
                        <StopRows route={r} query={q} />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
                })}
              </div>
            ))}
            {rows.length === 0 && (
              <div className="tt-empty">
                <i className="ri-bus-line" aria-hidden="true" />
                <p>No bus stops there yet. Try another place.</p>
              </div>
            )}
          </div>
          <p className="tt-source">
            <i className="ri-time-line" aria-hidden="true" />
            Times from the official Ibom City Bus routes page,
            checked 2 January 2027.
          </p>
        </div>
      </section>
    </>
  );
}
