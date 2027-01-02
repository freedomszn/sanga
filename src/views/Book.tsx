import { useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FEE, type Ticket } from "../data/routes";
import { makeRef, naira } from "../lib/format";
import {
  ALL_STOPS, findJourneys, fmtMins, LINE_COLOURS, routeByBus, TERMINAL,
  type Journey,
} from "../lib/journey";
import { DepartureRow } from "../components/DepartureRow";
import { TicketStub } from "../components/TicketStub";
import { Arrow } from "../components/Arrow";

interface Props {
  ticket: Ticket | null;
  onTicket: (t: Ticket) => void;
  onWhatsAppBook: (msg: string) => void;
}

const DAYS = ["Today", "Tomorrow", "In 2 days", "In 3 days",
  "In 4 days", "In 5 days", "In 6 days"];

/** Featured routes by bus number. Real schedule data. */
const FEATURED = ["032", "023", "011", "004", "015"];

export function Book(p: Props) {
  const [from, setFrom] = useState(TERMINAL);
  const [to, setTo] = useState("Eket — Eket Mobil Mart");
  const [day, setDay] = useState(0);
  const [seats, setSeats] = useState(1);
  const [openId, setOpenId] = useState<string | null>(null);
  const stubRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  const journeys = useMemo(() => findJourneys(from, to), [from, to]);

  const isGone = (j: Journey): boolean => {
    if (day > 0) return false;
    const now = new Date();
    const dep = new Date(now.getFullYear(), now.getMonth(), now.getDate(),
      Math.floor(j.dep / 60), j.dep % 60);
    return dep <= now;
  };

  const dateLabel = new Date(Date.now() + day * 864e5).toLocaleDateString(
    "en-NG", { weekday: "long", day: "numeric", month: "long" });

  const scrollTo = (id: string) =>
    document.getElementById(id)
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });

  const reset = () => setOpenId(null);

  const swap = () => {
    setFrom(to);
    setTo(from);
    reset();
  };

  const pick = (bus: string) => {
    const r = routeByBus(bus);
    if (!r) return;
    setFrom(TERMINAL);
    setTo(r.stops[r.stops.length - 1].name);
    reset();
    scrollTo("departures");
  };

  const pay = (j: Journey, method: "card" | "transfer",
    name: string, phone: string) => {
    p.onTicket({
      dest: to, from, time: fmtMins(j.dep), arrival: fmtMins(j.arr),
      date: dateLabel, buses: j.legs.map((l) => l.bus), spaces: seats,
      fare: j.fare * seats, total: j.fare * seats + FEE,
      name: name.trim(), phone: phone.trim(),
      bookingRef: makeRef("SNG-"), ticketRef: makeRef("TKT-"), method,
    });
    setOpenId(null);
    setTimeout(() => stubRef.current
      ?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
  };

  const rise = (delay: number) => ({
    initial: { opacity: 0, y: reduce ? 0 : 28 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: reduce ? 0 : 0.7, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  const stopOptions = ALL_STOPS.map((s) => (
    <option key={s} value={s}>{s}</option>
  ));

  return (
    <div>
      <div className="wrap hero">
        <div className="hero-panel">
          <motion.p className="eyebrow" {...rise(0)}>(ibom city bus)</motion.p>
          <motion.h1 {...rise(0.08)}>
            Book your bus ticket, <span className="accent">skip the queue.</span>
          </motion.h1>
          <motion.p className="sub" {...rise(0.16)}>
            Choose where you enter and where you get down. Pick a time,
            pay. Your ticket is on your phone.
          </motion.p>
          <motion.form className="search" {...rise(0.24)}
            onSubmit={(e) => { e.preventDefault(); scrollTo("departures"); }}>
            <div className="field from-field">
              <label htmlFor="from">From</label>
              <select id="from" value={from}
                onChange={(e) => { setFrom(e.target.value); reset(); }}>
                {stopOptions}
              </select>
            </div>
            <button type="button" className="swap" onClick={swap}
              aria-label="Swap From and To">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
                aria-hidden="true">
                <path d="M7 4v13m0 0-4-4m4 4 4-4M17 20V7m0 0 4 4m-4-4-4 4"
                  stroke="currentColor" strokeWidth="2"
                  strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <div className="field to-field">
              <label htmlFor="to">To</label>
              <select id="to" value={to}
                onChange={(e) => { setTo(e.target.value); reset(); }}>
                {stopOptions}
              </select>
            </div>
            <div className="field day-field">
              <label htmlFor="day">Day</label>
              <select id="day" value={day}
                onChange={(e) => { setDay(Number(e.target.value)); reset(); }}>
                {DAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}
              </select>
            </div>
            <div className="field spaces-field">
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
            <h2>{from} to {to}</h2>
            <p className="sub num">{dateLabel}</p>
            <p className="note">
              Departure time is when the bus should reach your stop.
              Times at stops are estimates, so be there a few minutes early.
            </p>
          </div>
          {from === to ? (
            <p className="note">
              From and To are the same stop. Choose two different stops.
            </p>
          ) : journeys.length === 0 ? (
            <p className="note">
              No bus for this journey yet. Try another stop.
            </p>
          ) : (
            <div className="dep-list">
              {journeys.map((j, i) => (
                <DepartureRow key={j.id} index={i} journey={j}
                  gone={isGone(j)} seats={seats}
                  open={openId === j.id}
                  onToggle={() => setOpenId(openId === j.id ? null : j.id)}
                  onPay={(m, n, ph) => pay(j, m, n, ph)}
                  onWhatsApp={() => p.onWhatsAppBook(
                    `I want to go from ${from} to ${to} at ${fmtMins(j.dep)}`)} />
              ))}
            </div>
          )}
          {journeys.length > 0 && journeys.every(isGone) && (
            <p className="note">
              Every bus for today has gone. Try tomorrow above.
            </p>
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
            {FEATURED.map((bus) => {
              const r = routeByBus(bus);
              if (!r || r.fare === null) return null;
              return (
                <button key={bus} className="route-card"
                  onClick={() => pick(bus)}>
                  <span className="route-bus num"
                    style={{ color: LINE_COLOURS[r.line] ?? "var(--ink)" }}>
                    {r.bus}
                  </span>
                  <span className="dest">{r.dest}</span>
                  <span className="meta num">
                    {r.out.length} buses a day · first{" "}
                    {fmtMins(Number(r.out[0].split(":")[0]) * 60 +
                      Number(r.out[0].split(":")[1]))}
                  </span>
                  <span className="row">
                    <span className="price num">{naira(r.fare + FEE)}</span>
                    <span className="go"><Arrow /></span>
                  </span>
                </button>
              );
            })}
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
              <h3>Choose your stops</h3>
              <p>Enter at any stop, not only the terminal.
                Choose where you enter and where you get down.</p>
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
              <p>Be at your stop a few minutes early.
                Show your QR ticket when you board.</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
