import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  CAPACITY, FEE, ROUTES, spaces, type Route, type Ticket,
} from "../data/routes";
import { makeRef, naira } from "../lib/format";
import { TicketStub } from "../components/TicketStub";
import { Arrow } from "../components/Arrow";
import { useRowReveals } from "../hooks/useRowReveals";
import { ShiftCard } from "../components/ui/shift-card";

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
          <p className="eyebrow">My ticket</p>
          <h2>Find your ticket</h2>
          <p className="sub">Phone number and booking reference.
            No account, no password.</p>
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
  WhatsApp booking in the AKS system: chat cards, quick-reply
  pills. Full flow: destination, time, hold, name and phone, pay,
  ticket.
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
        `Payment is in test mode for now, so no real money moves.`);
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
    <>
      <div className="page-head">
        <div className="page-head-in">
          <p className="eyebrow">WhatsApp booking</p>
          <h2>Book in plain words</h2>
          <p className="sub">Say where you are going. Sanga holds your
            space, takes payment, and sends your ticket, all in chat.</p>
        </div>
      </div>
      <section>
        <div className="wrap" ref={rootRef}>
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
              placeholder="I want to go to UNIUYO tomorrow morning" />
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

/* Company: four arms, today, ledger, AKS cards. */
const ARMS: [string, string][] = [
  ["Bank", "Accounts and virtual cards behind every payment"],
  ["Checkout", "SNG- invoices, card or transfer, refunds, webhooks"],
  ["Transport", "Departures, spaces left, 10-minute holds, tickets"],
  ["WhatsApp", "Plain-words booking on the Sanga line"],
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
      <div className="page-head">
        <div className="page-head-in">
          <p className="eyebrow">Company</p>
          <h2>One company, four arms</h2>
          <p className="sub">Bank, checkout, transport and WhatsApp,
            running on one ledger.</p>
        </div>
      </div>
      <section>
        <div className="wrap">
          <div className="arm-grid">
            {ARMS.map(([a, b], i) => (
              <ShiftCard key={a} className="arm-card"
                top={<p className="arm-idx num">{String(i + 1).padStart(2, "0")} / 04</p>}
                middle={<><h3>Sanga {a}</h3><p>{b}</p></>}
                bottom={<p className="arm-hint">One ledger, every arm.</p>} />
            ))}
          </div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">Today</p>
            <h2>Today at the terminal</h2>
            <p className="sub num">
              {soldTotal} of {capTotal} spaces sold across five routes.
            </p>
          </div>
          <div className="today-card">
            {today.map(({ r, sold, capacity }) => (
              <div className="today-row" key={r.code}>
                <div>
                  <div className="dest">{r.dest}</div>
                  <div className="meta">
                    Route {r.code} · {r.times.length} departures ·{" "}
                    {naira(r.fare)} fare
                  </div>
                </div>
                <span className="sold num">{sold}/{capacity} sold</span>
                <div className="sold-bar" aria-hidden="true">
                  <i style={{ width: `${Math.round((sold / capacity) * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section>
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">Ledger</p>
            <h2>Fare and fee, split clean</h2>
            <p className="sub">Every booking splits the agency fare
              from the Sanga fee the moment it is paid.</p>
          </div>
          <div className="ledger-card">
            {events.length === 0
              ? <p className="ledger-empty">No booking yet in this
                  session. Book a space and the split appears here.</p>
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
