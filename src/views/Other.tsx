import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FEE, type Ticket } from "../data/routes";
import { SCHEDULE, type ScheduleRoute } from "../data/schedule";
import {
  ALL_STOPS, findJourneys, fmtMins, routeByBus, TERMINAL, type Journey,
} from "../lib/journey";
import { makeRef, naira } from "../lib/format";
import { TicketStub } from "../components/TicketStub";
import { Arrow } from "../components/Arrow";

/* My ticket: phone + reference, no account. */
export function TicketView({ ticket }: { ticket: Ticket | null }) {
  const [phone, setPhone] = useState("");
  const [ref, setRef] = useState("");
  const [result, setResult] = useState<"none" | "found" | "missing">("none");
  const [error, setError] = useState<string | null>(null);

  const find = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !ref.trim()) {
      setError("Both, please: the phone and the reference.");
      setResult("none");
      return;
    }
    setError(null);
    const digits = phone.replace(/\D/g, "");
    const r = ref.trim().toUpperCase();
    const ok = ticket &&
      (r === ticket.bookingRef || r === ticket.ticketRef) &&
      digits.endsWith(ticket.phone.replace(/\D/g, "").slice(-7));
    setResult(ok ? "found" : "missing");
  };

  return (
    <>
      <div className="page-head">
        <div className="page-head-in">
          <p className="eyebrow">(my ticket)</p>
          <h2>Find your ticket</h2>
          <p className="sub">Your phone number and booking reference.</p>
        </div>
      </div>
      <section>
        <div className="wrap">
          <div className="card-panel">
            <form className="find-grid" onSubmit={find}>
              <div className="field">
                <label htmlFor="find-phone">Phone</label>
                <input id="find-phone" inputMode="tel"
                  placeholder="0916 000 0000" autoComplete="tel"
                  value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div className="field">
                <label htmlFor="find-ref">Booking reference</label>
                <input id="find-ref" placeholder="SNG-" autoComplete="off"
                  value={ref} onChange={(e) => setRef(e.target.value)} />
              </div>
              <button className="cta" type="submit">
                Find ticket
                <span className="disc"><Arrow /></span>
              </button>
            </form>
            {error && <p className="error" role="alert">{error}</p>}
            {result === "missing" && (
              <p className="note" role="status">No ticket matches that
                phone and reference. Check both and try again.</p>
            )}
          </div>
          {result === "found" && ticket && <TicketStub ticket={ticket} />}
        </div>
      </section>
    </>
  );
}

/*
  WhatsApp booking: real schedule data. Say where you enter and
  where you get down, or just a destination from the terminal.
  Full flow: journey, time, hold, name and phone, pay, ticket.
*/
interface Line { who: "you" | "sanga"; msg: string }
type Stage =
  | { step: "idle" }
  | { step: "time"; from: string; to: string; options: Journey[] }
  | { step: "name"; from: string; to: string; journey: Journey }
  | { step: "phone"; from: string; to: string; journey: Journey; name: string }
  | { step: "pay"; from: string; to: string; journey: Journey;
      name: string; phone: string }
  | { step: "done" };

/** Featured destinations, real routes. */
const FEATURED = ["032", "023", "011", "004", "015"]
  .map((bus) => routeByBus(bus))
  .filter((r): r is ScheduleRoute => r !== undefined && r.fare !== null);

const tomorrowLabel = () =>
  new Date(Date.now() + 864e5).toLocaleDateString(
    "en-NG", { weekday: "long", day: "numeric", month: "long" });

export function WhatsAppView({ incoming, onTicket }: {
  incoming: string | null;
  onTicket: (t: Ticket) => void;
}) {
  const [lines, setLines] = useState<Line[]>([
    { who: "sanga", msg: "Sanga here. Tell me where you enter and " +
      "where you get down, for example: Ndiya Junction to Eket. " +
      "Or just say a destination, like Eket, and I will start " +
      "from Uyo Main Terminal." },
  ]);
  const [input, setInput] = useState("");
  const [stage, setStage] = useState<Stage>({ step: "idle" });
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<string | null>(null);
  const reduce = useReducedMotion();

  const say = (msg: string) =>
    setTimeout(() => setLines((l) => [...l, { who: "sanga", msg }]),
      reduce ? 0 : 350);

  const offer = (from: string, to: string, wanted?: string) => {
    const all = findJourneys(from, to);
    if (!all.length) {
      say(`No bus from ${from} to ${to} yet. Try another stop.`);
      setStage({ step: "idle" });
      return;
    }
    if (wanted) {
      const hit = all.find((j) => fmtMins(j.dep) === wanted);
      if (hit) {
        say(`Bus ${hit.legs.map((l) => l.bus).join(" + ")}, ` +
          `${from} to ${to}, departure time ${fmtMins(hit.dep)}, ` +
          `arrival time ${fmtMins(hit.arr)}. Total ` +
          `${naira(hit.fare + FEE)}. What name goes on the ticket?`);
        setStage({ step: "name", from, to, journey: hit });
        return;
      }
    }
    const options = all.slice(0, 4);
    say(`${from} to ${to}, tomorrow. ` +
      options.map((j) =>
        `Bus ${j.legs.map((l) => l.bus).join(" + ")} at ` +
        `${fmtMins(j.dep)}, total ${naira(j.fare + FEE)}`).join(". ") +
      `. Which time? Times at stops are estimates, so be there ` +
      `a few minutes early.`);
    setStage({ step: "time", from, to, options });
  };

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setLines((l) => [...l, { who: "you", msg: t }]);
    const lower = t.toLowerCase();

    if (stage.step === "time") {
      const hit = stage.options.find((j) =>
        t.includes(fmtMins(j.dep)) ||
        t.includes(fmtMins(j.dep).replace(" ", "")));
      if (hit) {
        say(`Bus ${hit.legs.map((l) => l.bus).join(" + ")} at ` +
          `${fmtMins(hit.dep)}, held for 10 minutes. ` +
          `What name goes on the ticket?`);
        setStage({ step: "name", from: stage.from, to: stage.to,
          journey: hit });
        return;
      }
      say("Reply with one of the times above and I will hold it.");
      return;
    }
    if (stage.step === "name") {
      say(`Thank you, ${t.split(" ")[0]}. And the phone number for the ticket?`);
      setStage({ step: "phone", from: stage.from, to: stage.to,
        journey: stage.journey, name: t });
      return;
    }
    if (stage.step === "phone") {
      if (t.replace(/\D/g, "").length < 7) {
        say("That number looks short. Send the full phone number.");
        return;
      }
      const j = stage.journey;
      say(`Held: Bus ${j.legs.map((l) => l.bus).join(" + ")}, ` +
        `${stage.from} to ${stage.to} at ${fmtMins(j.dep)} for ` +
        `${stage.name}. Pay ${naira(j.fare + FEE)} by card or ` +
        `transfer? Payment is in test mode for now, so no real ` +
        `money moves.`);
      setStage({ step: "pay", from: stage.from, to: stage.to,
        journey: j, name: stage.name, phone: t });
      return;
    }
    if (stage.step === "pay") {
      const method = /transfer/.test(lower) ? "transfer" : "card";
      const j = stage.journey;
      const tk: Ticket = {
        dest: stage.to, from: stage.from, time: fmtMins(j.dep),
        arrival: fmtMins(j.arr), date: tomorrowLabel(),
        buses: j.legs.map((l) => l.bus), spaces: 1,
        fare: j.fare, total: j.fare + FEE,
        name: stage.name, phone: stage.phone,
        bookingRef: makeRef("SNG-"), ticketRef: makeRef("TKT-"), method,
      };
      setTicket(tk);
      onTicket(tk);
      say(`Paid by ${method}. Your ticket is booked, ` +
        `${stage.name.split(" ")[0]}. Reference ${tk.bookingRef}. ` +
        `Be at ${stage.from} a few minutes before ${fmtMins(j.dep)}. ` +
        `Show the ticket when you board; a screenshot works.`);
      setStage({ step: "done" });
      return;
    }

    // "I want to go from X to Y at 6:38 am" from the Book page.
    const wanted = t.match(/(\d{1,2}:\d{2}\s*[ap]m)/i)?.[1]
      ?.toLowerCase().replace(/\s+/, " ");
    const named = ALL_STOPS.filter((s) =>
      lower.includes(s.toLowerCase().split(" — ")[0]));
    if (named.length >= 2) {
      offer(named[0], named[1], wanted);
      return;
    }
    const route = FEATURED.find((r) =>
      lower.includes(r.dest.split(" ")[0].toLowerCase()));
    if (route) {
      offer(TERMINAL, route.stops[route.stops.length - 1].name, wanted);
      return;
    }
    if (named.length === 1 && named[0] !== TERMINAL) {
      offer(TERMINAL, named[0], wanted);
      return;
    }
    say("Tell me where you enter and where you get down, for " +
      "example: Ndiya Junction to Eket. Or say a destination: " +
      FEATURED.map((r) => r.dest).join(", ") + ".");
  };

  useEffect(() => {
    if (incoming && sentRef.current !== incoming) {
      sentRef.current = incoming;
      send(incoming);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: reduce ? "auto" : "smooth",
      block: "nearest" });
  }, [lines, reduce]);

  const quick: string[] =
    stage.step === "idle" || stage.step === "done"
      ? FEATURED.map((r) => r.dest)
      : stage.step === "time"
        ? stage.options.map((j) => fmtMins(j.dep))
        : stage.step === "pay"
          ? ["Pay by card", "Pay by transfer"]
          : [];

  return (
    <>
      <div className="page-head">
        <div className="page-head-in">
          <p className="eyebrow">(whatsapp)</p>
          <h2>Book by chat</h2>
          <p className="sub">
            Say where you enter and where you get down. That is all.
          </p>
        </div>
      </div>
      <section>
        <div className="wrap">
          <div className="chat" aria-live="polite">
            <AnimatePresence initial={false}>
              {lines.map((l, i) => (
                <motion.div className={`chat-line ${l.who}`} key={i}
                  initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduce ? 0 : 0.45,
                    ease: [0.22, 1, 0.36, 1] }}>
                  <p className="bubble">{l.msg}</p>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
          {quick.length > 0 && (
            <div className="quick-row">
              {quick.map((q) => (
                <button key={q} className="quick"
                  onClick={() => send(q)}>{q}</button>
              ))}
            </div>
          )}
          <form className="chatbar"
            onSubmit={(e) => { e.preventDefault(); send(input); setInput(""); }}>
            <input autoComplete="off" value={input}
              aria-label="Message Sanga"
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ndiya Junction to Eket" />
            <button className="cta" type="submit">
              Send
              <span className="disc"><Arrow /></span>
            </button>
          </form>
          {ticket && <TicketStub ticket={ticket} />}
          <div ref={endRef} />
        </div>
      </section>
    </>
  );
}

/* Company: four arms, today on the real schedule, ledger cards. */
const ARMS: [string, string][] = [
  ["Bank", "Accounts and virtual cards behind every payment"],
  ["Checkout", "SNG- invoices, card or transfer, refunds, webhooks"],
  ["Transport", "Routes, departure times, holds, tickets"],
  ["WhatsApp", "Plain-words booking on the Sanga line"],
];

export function CompanyView({ ticket }: { ticket: Ticket | null }) {
  const events: [string, string, number][] = ticket ? [
    ["Agency credited", `${ticket.bookingRef} · fare`, ticket.fare],
    ["Sanga revenue", `${ticket.bookingRef} · fee`, FEE],
    ["Ticket issued", `${ticket.ticketRef} · ${ticket.method}`, ticket.total],
  ] : [];

  const operating = SCHEDULE.filter((r) => !r.comingSoon);
  const departures = operating.reduce((s, r) => s + r.out.length, 0);
  const arrivals = operating.reduce((s, r) => s + r.back.length, 0);

  return (
    <div>
      <div className="page-head">
        <div className="page-head-in">
          <p className="eyebrow">(company)</p>
          <h2>Sanga, behind the scenes</h2>
        </div>
      </div>
      <section>
        <div className="wrap">
          <div className="arm-grid">
            {ARMS.map(([a, b]) => (
              <div key={a} className="arm-card">
                <h3>Sanga {a}</h3>
                <p>{b}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">(today)</p>
            <h2>Today</h2>
            <p className="sub num">
              {operating.length} buses running. {departures} departure
              times from Uyo Main Terminal, {arrivals} journeys back.
            </p>
          </div>
          <div className="today-card">
            {FEATURED.map((r) => (
              <div className="today-row" key={r.bus}>
                <div>
                  <div className="dest">{r.dest}</div>
                  <div className="meta">
                    Bus {r.bus} · {r.out.length} departures ·{" "}
                    {r.fare !== null ? naira(r.fare) : ""} fare
                  </div>
                </div>
                <span className="sold num">
                  first {fmtMins(
                    Number(r.out[0].split(":")[0]) * 60 +
                    Number(r.out[0].split(":")[1]))}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section>
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">(ledger)</p>
            <h2>Where the money goes</h2>
          </div>
          <div className="ledger-card">
            {events.length === 0
              ? <p className="ledger-empty">No booking yet in this
                  session. Book a ticket and the split appears here.</p>
              : events.map(([a, b, v]) => (
                <div className="ledger-row" key={a}>
                  <div>
                    <div className="what">{a}</div>
                    <div className="meta num">{b}</div>
                  </div>
                  <span className="amt num">{naira(v)}</span>
                </div>
              ))}
          </div>
        </div>
      </section>
    </div>
  );
}
