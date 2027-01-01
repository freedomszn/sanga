import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CAPACITY, FEE, ROUTES, spaces, type Route, type Ticket,
} from "../data/routes";
import { idx, makeRef, naira } from "../lib/format";
import { TicketStub } from "../components/TicketStub";
import { Arrow } from "../components/Arrow";
import { useRowReveals } from "../hooks/useRowReveals";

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
    <section>
      <div className="wrap">
        <div className="head">
          <h2>My ticket</h2>
          <p className="sub">Phone number and booking reference. No account.</p>
        </div>
        <form className="search-grid" onSubmit={find}>
          <div className="field">
            <label htmlFor="find-phone">Phone</label>
            <div className="field-row">
              <input id="find-phone" inputMode="tel" placeholder="0916 000 0000"
                autoComplete="tel"
                value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="find-ref">Booking reference</label>
            <div className="field-row">
              <input id="find-ref" placeholder="SNG-" autoComplete="off"
                value={ref} onChange={(e) => setRef(e.target.value)} />
            </div>
          </div>
          <button className="u-link" type="submit">Find ticket <Arrow /></button>
        </form>
        {error && <p className="error" role="alert">{error}</p>}
        {result === "found" && ticket && <TicketStub ticket={ticket} />}
        {result === "missing" && (
          <p className="note" role="status">No ticket matches that phone and
            reference. Check both and try again. In this test, only a
            ticket booked in this browser exists.</p>
        )}
      </div>
    </section>
  );
}

/*
  WhatsApp simulator in the same discipline: numbered plain transcript,
  quick replies as underline actions, no chat-bubble costume.
  Full flow: destination, time, hold, name and phone, pay, ticket.
*/
interface Line { who: "you" | "sanga"; msg: string }
type Stage =
  | { step: "idle" }
  | { step: "time"; route: Route }
  | { step: "name"; route: Route; time: string }
  | { step: "phone"; route: Route; time: string; name: string }
  | { step: "pay"; route: Route; time: string; name: string; phone: string }
  | { step: "done" };

export function WhatsAppView({ incoming, onTicket }: {
  incoming: string | null;
  onTicket: (t: Ticket) => void;
}) {
  const [lines, setLines] = useState<Line[]>([
    { who: "sanga", msg: "Sanga here. Tell me where you are going and I " +
      "will hold your space. UNIUYO, Eket, Oron, Ikot Ekpene or Abak." },
  ]);
  const [input, setInput] = useState("");
  const [stage, setStage] = useState<Stage>({ step: "idle" });
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<string | null>(null);
  const reduce = useReducedMotion();
  useRowReveals(rootRef, []);

  const say = (msg: string) =>
    setTimeout(() => setLines((l) => [...l, { who: "sanga", msg }]),
      reduce ? 0 : 350);

  const offerTimes = (route: Route) => {
    const opts = route.times
      .map((time, i) => ({ time, left: spaces(ROUTES.indexOf(route), 1, i) }))
      .filter((o) => o.left > 0).slice(0, 3);
    if (!opts.length) {
      say(`${route.dest} is full tomorrow. Try another destination, ` +
        `or ask me again for the day after.`);
      setStage({ step: "idle" });
      return;
    }
    say(`${route.dest} tomorrow: ` +
      opts.map((o) => `${o.time} (${o.left} spaces)`).join(", ") +
      `. Total ${naira(route.fare + FEE)}, that is ${naira(route.fare)} ` +
      `fare and ${naira(FEE)} Sanga fee. Which time?`);
    setStage({ step: "time", route });
  };

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setLines((l) => [...l, { who: "you", msg: t }]);
    const lower = t.toLowerCase();

    if (stage.step === "time") {
      const time = stage.route.times.find((x) => t.includes(x));
      if (time) {
        say(`${time} to ${stage.route.dest}, held for 10 minutes. ` +
          `What name goes on the ticket?`);
        setStage({ step: "name", route: stage.route, time });
        return;
      }
      say("Reply with one of the times above and I will hold it.");
      return;
    }
    if (stage.step === "name") {
      say(`Thank you, ${t.split(" ")[0]}. And the phone number for the ticket?`);
      setStage({ step: "phone", route: stage.route, time: stage.time, name: t });
      return;
    }
    if (stage.step === "phone") {
      if (t.replace(/\D/g, "").length < 7) {
        say("That number looks short. Send the full phone number.");
        return;
      }
      say(`Held: ${stage.time} to ${stage.route.dest} for ${stage.name}. ` +
        `Pay ${naira(stage.route.fare + FEE)} by card or transfer? ` +
        `Paper payment in this test, no real money.`);
      setStage({ step: "pay", route: stage.route, time: stage.time,
        name: stage.name, phone: t });
      return;
    }
    if (stage.step === "pay") {
      const method = /transfer/.test(lower) ? "transfer" : "card";
      const tk: Ticket = {
        dest: stage.route.dest, time: stage.time, fare: stage.route.fare,
        total: stage.route.fare + FEE, name: stage.name, phone: stage.phone,
        bookingRef: makeRef("SNG-"), ticketRef: makeRef("TKT-"), method,
      };
      setTicket(tk);
      onTicket(tk);
      say(`Paid by ${method}. Your space is booked, ${stage.name.split(" ")[0]}. ` +
        `Reference ${tk.bookingRef}. Show the ticket at boarding; ` +
        `a screenshot works.`);
      setStage({ step: "done" });
      return;
    }

    const route = ROUTES.find((r) =>
      lower.includes(r.dest.split(" ")[0].toLowerCase()) ||
      lower.includes(r.short.toLowerCase()));
    if (route) { offerTimes(route); return; }
    if (/seat|space|left/.test(lower)) {
      say("Tell me the destination, for example: Eket tomorrow.");
      return;
    }
    say("I can check spaces and book for UNIUYO, Eket, Oron, " +
      "Ikot Ekpene and Abak. Where are you going?");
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
      ? ROUTES.map((r) => r.short)
      : stage.step === "time"
        ? stage.route.times
            .filter((_, i) => spaces(ROUTES.indexOf(stage.route), 1, i) > 0)
            .slice(0, 3)
        : stage.step === "pay"
          ? ["Pay by card", "Pay by transfer"]
          : [];

  return (
    <section>
      <div className="wrap" ref={rootRef}>
        <div className="head">
          <h2>WhatsApp</h2>
          <p className="sub">Booking in plain words. Simulator in this
            test; the real line opens when the number is verified.</p>
        </div>
        <div aria-live="polite">
          <AnimatePresence initial={false}>
            {lines.map((l, i) => (
              <motion.div className="chat-line" key={i}
                initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.45,
                  ease: [0.22, 1, 0.36, 1] }}>
                <span className="idx num">{idx(i)}</span>
                <span className="who">{l.who}</span>
                <p>{l.msg}</p>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
        {quick.length > 0 && (
          <div className="quick-row">
            {quick.map((q) => (
              <button key={q} className="u-link"
                onClick={() => send(q)}>{q}</button>
            ))}
          </div>
        )}
        <form className="chatbar"
          onSubmit={(e) => { e.preventDefault(); send(input); setInput(""); }}>
          <div className="field-row">
            <input autoComplete="off" value={input}
              aria-label="Message Sanga"
              onChange={(e) => setInput(e.target.value)}
              placeholder="I want to go to UNIUYO tomorrow morning" />
          </div>
          <button className="u-link" type="submit">Send <Arrow /></button>
        </form>
        {ticket && <TicketStub ticket={ticket} />}
        <div ref={endRef} />
      </div>
    </section>
  );
}

/* Company: four arms, today, ledger. Density, no dashboard furniture. */
const ARMS: [string, string][] = [
  ["Bank", "Paper accounts and virtual cards"],
  ["Checkout", "SNG- invoices, card or transfer, refunds, webhooks"],
  ["Transport", "Departures, spaces left, 10-minute holds, tickets"],
  ["WhatsApp", "Plain-words booking, simulator now, Meta when verified"],
];

export function CompanyView({ ticket }: { ticket: Ticket | null }) {
  const rootRef = useRef<HTMLDivElement>(null);
  useRowReveals(rootRef, [ticket?.bookingRef]);

  const events: [string, string, number][] = ticket ? [
    ["Agency credited", `${ticket.bookingRef} · fare`, ticket.fare],
    ["Sanga revenue", `${ticket.bookingRef} · fee`, FEE],
    ["Ticket issued", `${ticket.ticketRef} · ${ticket.method}`, ticket.total],
  ] : [];

  const today = ROUTES.map((r, ri) => {
    const left = r.times.reduce((sum, _, ti) => sum + spaces(ri, 0, ti), 0);
    const capacity = r.times.length * CAPACITY;
    return { r, ri, sold: capacity - left, capacity };
  });
  const soldTotal = today.reduce((s, t) => s + t.sold, 0);
  const capTotal = today.reduce((s, t) => s + t.capacity, 0);

  return (
    <div ref={rootRef}>
      <section>
        <div className="wrap">
          <div className="head">
            <h2>Company</h2>
            <p className="sub">Four arms, one ledger. Paper money in this test.</p>
          </div>
          {ARMS.map(([a, b], i) => (
            <div className={`index-row dense${i === ARMS.length - 1 ? " last" : ""}`}
              key={a}>
              <span className="idx num">{idx(i)}</span>
              <div>
                <div className="row-main-text">{a}</div>
                <div className="row-meta">{b}</div>
              </div>
              <span className="row-side">TEST</span>
            </div>
          ))}
        </div>
      </section>
      <section>
        <div className="wrap">
          <div className="head">
            <h2>Today</h2>
            <p className="sub num">
              {soldTotal} of {capTotal} spaces sold across five routes, simulated.
            </p>
          </div>
          {today.map(({ r, ri, sold, capacity }) => (
            <div className={`index-row dense${ri === ROUTES.length - 1 ? " last" : ""}`}
              key={r.code}>
              <span className="idx num">{idx(ri)}</span>
              <div>
                <div className="row-main-text">{r.dest}</div>
                <div className="row-meta">
                  Route {r.code} · {r.times.length} departures · {naira(r.fare)} fare
                </div>
                <div className="sold-bar" aria-hidden="true">
                  <i style={{ width: `${Math.round((sold / capacity) * 100)}%` }} />
                </div>
              </div>
              <span className="row-side">
                <span className="fare num">{sold}/{capacity} sold</span>
              </span>
            </div>
          ))}
        </div>
      </section>
      <section>
        <div className="wrap">
          <div className="head">
            <h2>Ledger</h2>
            <p className="sub">Fare and fee split on every booking.</p>
          </div>
          {events.length === 0
            ? <p className="note">No booking yet in this session. Book a
                space and the split appears here.</p>
            : events.map(([a, b, v], i) => (
              <div className={`index-row dense${i === events.length - 1 ? " last" : ""}`}
                key={a}>
                <span className="idx num">{idx(i)}</span>
                <div>
                  <div className="row-main-text">{a}</div>
                  <div className="row-meta">{b}</div>
                </div>
                <span className="row-side">
                  <span className="fare num">{naira(v)}</span>
                </span>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
}
