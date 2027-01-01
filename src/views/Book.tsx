import { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FEE, ROUTES, spaces, type Departure, type Ticket } from "../data/routes";
import { makeRef, naira } from "../lib/format";
import { DepartureRow } from "../components/DepartureRow";
import { TicketStub } from "../components/TicketStub";
import { Arrow } from "../components/Arrow";

interface Props {
  routeIdx: number;
  day: number;
  ticket: Ticket | null;
  onRoute: (i: number) => void;
  onDay: (d: number) => void;
  onTicket: (t: Ticket) => void;
  onWhatsAppBook: (msg: string) => void;
}

const DAYS = ["Today", "Tomorrow", "In 2 days", "In 3 days",
  "In 4 days", "In 5 days", "In 6 days"];

export function Book(p: Props) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [seats, setSeats] = useState(1);
  const [soldExtra, setSoldExtra] = useState<Record<string, number>>({});
  const stubRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const route = ROUTES[p.routeIdx];

  const departures: (Departure & { gone: boolean })[] = useMemo(() => {
    const now = new Date();
    return route.times.map((time, i) => {
      const [h, m] = time.split(":").map(Number);
      const when = new Date(now.getFullYear(), now.getMonth(),
        now.getDate() + p.day, h, m);
      return {
        time,
        gone: when <= now,
        left: Math.max(0, spaces(p.routeIdx, p.day, i) -
          (soldExtra[`${p.routeIdx}-${p.day}-${i}`] ?? 0)),
      };
    });
  }, [route, p.routeIdx, p.day, soldExtra]);

  const dateLabel = new Date(Date.now() + p.day * 864e5).toLocaleDateString(
    "en-NG", { weekday: "long", day: "numeric", month: "long" });

  const scrollTo = (id: string) =>
    document.getElementById(id)
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });

  const pick = (i: number) => {
    p.onRoute(i);
    setOpenIdx(null);
    scrollTo("departures");
  };

  const pay = (i: number, method: "card" | "transfer",
    name: string, phone: string) => {
    const d = departures[i];
    p.onTicket({
      dest: route.dest, time: d.time, fare: route.fare * seats,
      total: route.fare * seats + FEE,
      name: name.trim(), phone: phone.trim(),
      bookingRef: makeRef("SNG-"), ticketRef: makeRef("TKT-"), method,
    });
    setSoldExtra((s) => ({
      ...s, [`${p.routeIdx}-${p.day}-${i}`]:
        (s[`${p.routeIdx}-${p.day}-${i}`] ?? 0) + seats,
    }));
    setOpenIdx(null);
    setTimeout(() => stubRef.current
      ?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
  };

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <div>
      <div className="wrap hero">
        <div className="hero-panel">
          <motion.p className="eyebrow" {...rise(0)}>(ibom city bus)</motion.p>
          <motion.h1 {...rise(0.08)}>
            Book your bus ticket, <span className="accent">skip the queue.</span>
          </motion.h1>
          <motion.p className="sub" {...rise(0.16)}>
            Choose where you are going, pick a time, pay.
            Your ticket is on your phone.
          </motion.p>
          <motion.form className="search" {...rise(0.24)}
            onSubmit={(e) => { e.preventDefault(); scrollTo("departures"); }}>
            <div className="field">
              <label>From</label>
              <div className="fixed">Uyo Main Terminal</div>
            </div>
            <div className="field">
              <label htmlFor="to">To</label>
              <select id="to" value={p.routeIdx}
                onChange={(e) => { p.onRoute(Number(e.target.value)); setOpenIdx(null); }}>
                {ROUTES.map((r, i) => (
                  <option key={r.code} value={i}>{r.dest}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label htmlFor="day">Day</label>
              <select id="day" value={p.day}
                onChange={(e) => { p.onDay(Number(e.target.value)); setOpenIdx(null); }}>
                {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
              </select>
            </div>
            <div className="field">
              <label htmlFor="spaces">Spaces</label>
              <select id="spaces" value={seats}
                onChange={(e) => setSeats(Number(e.target.value))}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <button className="cta" type="submit">
              Search buses
              <span className="disc"><Arrow /></span>
            </button>
          </motion.form>
        </div>
      </div>

      <section id="departures">
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">(departures)</p>
            <h2>Uyo to {route.short}</h2>
            <p className="sub num">{dateLabel}</p>
          </div>
          <div className="dep-list">
            {departures.map((d, i) => (
              <DepartureRow key={d.time} index={i} route={route}
                departure={d} gone={d.gone} seats={seats}
                open={openIdx === i}
                onToggle={() => setOpenIdx(openIdx === i ? null : i)}
                onPay={(m, n, ph) => pay(i, m, n, ph)}
                onWhatsApp={() =>
                  p.onWhatsAppBook(`I want to go to ${route.dest} at ${d.time}`)} />
            ))}
          </div>
          {!departures.some((d) => !d.gone && d.left >= seats) && (
            <p className="note">No space left this day. Try another day above.</p>
          )}
          <div ref={stubRef}>
            {p.ticket && <TicketStub ticket={p.ticket} />}
          </div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">(routes)</p>
            <h2>Where are you going?</h2>
          </div>
          <div className="route-grid">
            {ROUTES.map((r, i) => (
              <button key={r.code} className="route-card" onClick={() => pick(i)}>
                <span className="dest">{r.dest}</span>
                <span className="meta num">
                  {r.times.length} buses a day · first {r.times[0]}
                </span>
                <span className="row">
                  <span className="price num">{naira(r.fare + FEE)}</span>
                  <span className="go"><Arrow /></span>
                </span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">(how it works)</p>
            <h2>Three steps. That is all.</h2>
          </div>
          <div className="steps">
            <div className="step">
              <div className="n num">1</div>
              <h3>Pick a time</h3>
              <p>Choose your destination and the bus you want.
                Your space is held for 10 minutes.</p>
            </div>
            <div className="step">
              <div className="n num">2</div>
              <h3>Pay</h3>
              <p>Card or transfer. Fare plus a flat {naira(FEE)} fee,
                shown before you pay.</p>
            </div>
            <div className="step">
              <div className="n num">3</div>
              <h3>Show your ticket</h3>
              <p>Your QR ticket is on your phone.
                Show it when you board.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
