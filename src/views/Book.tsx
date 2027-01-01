import { useEffect, useMemo, useRef, useState } from "react";
import {
  FEE, ROUTES, nextDeparture, spaces,
  type Departure, type Ticket,
} from "../data/routes";
import { idx, makeRef, naira } from "../lib/format";
import { Hero } from "../components/Hero";
import { DepartureRow } from "../components/DepartureRow";
import { TicketStub } from "../components/TicketStub";
import { Arrow } from "../components/Arrow";
import { useRowReveals } from "../hooks/useRowReveals";

interface Props {
  routeIdx: number;
  day: number;
  ticket: Ticket | null;
  onRoute: (i: number) => void;
  onDay: (d: number) => void;
  onTicket: (t: Ticket) => void;
  onWhatsAppBook: (msg: string) => void;
}

export function Book(p: Props) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [soldExtra, setSoldExtra] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState("");
  const [minute, setMinute] = useState(() => Math.floor(Date.now() / 60000));
  const rootRef = useRef<HTMLDivElement>(null);
  const stubRef = useRef<HTMLDivElement>(null);

  /* The next bus recomputes as time passes; the hero never goes stale. */
  useEffect(() => {
    const t = setInterval(
      () => setMinute(Math.floor(Date.now() / 60000)), 15000);
    return () => clearInterval(t);
  }, []);

  const route = ROUTES[p.routeIdx];
  const next = useMemo(
    () => nextDeparture(p.routeIdx), [p.routeIdx, minute]);

  const now = new Date();
  const departures: (Departure & { gone: boolean })[] =
    route.times.map((time, i) => {
      const [h, m] = time.split(":").map(Number);
      const when = new Date(now.getFullYear(), now.getMonth(),
        now.getDate() + p.day, h, m);
      return {
        time,
        gone: when <= now,
        left: Math.max(0,
          spaces(p.routeIdx, p.day, i) -
          (soldExtra[`${p.routeIdx}-${p.day}-${i}`] ?? 0)),
      };
    });

  useRowReveals(rootRef, [p.routeIdx, p.day, filter]);

  const dateLabel = new Date(Date.now() + p.day * 864e5).toLocaleDateString(
    "en-NG", { weekday: "long", day: "numeric", month: "long" });

  const scrollToBoard = () =>
    document.getElementById("departures")
      ?.scrollIntoView({ behavior: "smooth" });

  const pay = (i: number, method: "card" | "transfer",
    name: string, phone: string) => {
    const d = departures[i];
    p.onTicket({
      dest: route.dest, time: d.time, fare: route.fare,
      total: route.fare + FEE,
      name: name.trim(), phone: phone.trim(),
      bookingRef: makeRef("SNG-"), ticketRef: makeRef("TKT-"), method,
    });
    setSoldExtra((s) => ({
      ...s, [`${p.routeIdx}-${p.day}-${i}`]:
        (s[`${p.routeIdx}-${p.day}-${i}`] ?? 0) + 1,
    }));
    setOpenIdx(null);
    setTimeout(() => stubRef.current
      ?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
  };

  const shownRoutes = ROUTES
    .map((r, i) => ({ r, i }))
    .filter(({ r }) =>
      r.dest.toLowerCase().includes(filter.trim().toLowerCase()));

  return (
    <div ref={rootRef}>
      <Hero next={next} />

      <section>
        <div className="wrap">
          <form className="search-grid"
            onSubmit={(e) => { e.preventDefault(); scrollToBoard(); }}>
            <div className="field">
              <label htmlFor="dest">From Uyo Main Terminal to</label>
              <div className="field-row">
                <select id="dest" value={p.routeIdx}
                  onChange={(e) => { p.onRoute(+e.target.value); setOpenIdx(null); }}>
                  {ROUTES.map((r, i) => (
                    <option key={r.code} value={i}>
                      {r.dest} · {naira(r.fare)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="field">
              <label htmlFor="day">Day</label>
              <div className="field-row">
                <select id="day" value={p.day}
                  onChange={(e) => { p.onDay(+e.target.value); setOpenIdx(null); }}>
                  <option value={0}>Today</option>
                  <option value={1}>Tomorrow</option>
                  <option value={2}>Day after tomorrow</option>
                </select>
              </div>
            </div>
            <button className="u-link" type="submit">
              See departures <Arrow />
            </button>
          </form>
        </div>
      </section>

      <section id="departures">
        <div className="wrap">
          <div className="head">
            <h2>Uyo to {route.short}</h2>
            <p className="sub num">
              {dateLabel} · Route {route.code} · fare {naira(route.fare)} + {naira(FEE)} fee · simulated
            </p>
          </div>
          <div>
            {departures.map((d, i) => (
              <DepartureRow key={d.time} index={i} route={route}
                departure={d} gone={d.gone} open={openIdx === i}
                onToggle={() => setOpenIdx(openIdx === i ? null : i)}
                onPay={(m, n, ph) => pay(i, m, n, ph)}
                onWhatsApp={() =>
                  p.onWhatsAppBook(`I want to go to ${route.dest} at ${d.time}`)} />
            ))}
          </div>
          {!departures.some((d) => !d.gone && d.left > 0) && (
            <p className="note">No space left on this day. Try the next
              day above; Sanga never leaves you at a dead end.</p>
          )}
          <div ref={stubRef}>
            {p.ticket && <TicketStub ticket={p.ticket} />}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="head">
            <h2>Routes</h2>
            <p className="sub">Five routes in this test. The full network
              runs 32 routes through Uyo Main Terminal.</p>
          </div>
          <div className="field route-filter">
            <label htmlFor="route-filter">Find a destination</label>
            <div className="field-row">
              <input id="route-filter" autoComplete="off"
                placeholder="Eket, Oron, Abak…"
                value={filter} onChange={(e) => setFilter(e.target.value)} />
            </div>
          </div>
          <div>
            {shownRoutes.map(({ r, i }, k) => (
              <button key={r.code}
                className={`index-row${k === shownRoutes.length - 1 ? " last" : ""}`}
                onClick={() => { p.onRoute(i); setOpenIdx(null); scrollToBoard(); }}>
                <span className="idx num">{idx(i)}</span>
                <span>
                  <span className="row-main-text">{r.dest}</span>
                  <span className="row-meta">
                    Route {r.code} · {r.times.length} departures daily ·
                    first bus {r.times[0]}
                  </span>
                </span>
                <span className="row-side">
                  <span className="hold-link">Departures <Arrow /></span>
                  <span className="fare num">{naira(r.fare + FEE)}</span>
                </span>
              </button>
            ))}
            {shownRoutes.length === 0 && (
              <p className="note">No route to “{filter}” in this test.
                The five are UNIUYO, Eket, Oron, Ikot Ekpene and Abak.</p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
