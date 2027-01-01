import { useEffect, useRef, useState } from "react";
import {
  CAPACITY, FEE, ROUTES, spaces, type Ticket,
} from "../data/routes";
import { idx, naira } from "../lib/format";
import { TicketStub } from "../components/TicketStub";
import { useRowReveals } from "../hooks/useRowReveals";

/* My ticket: phone + reference, no account. */
export function TicketView({ ticket }: { ticket: Ticket | null }) {
  const [phone, setPhone] = useState("");
  const [ref, setRef] = useState("");
  const [result, setResult] = useState<"none" | "found" | "missing">("none");

  const find = (e: React.FormEvent) => {
    e.preventDefault();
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
                value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="find-ref">Booking reference</label>
            <div className="field-row">
              <input id="find-ref" placeholder="SNG-" value={ref}
                onChange={(e) => setRef(e.target.value)} />
            </div>
          </div>
          <button className="u-link" type="submit">Find ticket</button>
        </form>
        {result === "found" && ticket && <TicketStub ticket={ticket} />}
        {result === "missing" && (
          <p className="note">No ticket matches that phone and reference.
            Check both and try again.</p>
        )}
      </div>
    </section>
  );
}

/* WhatsApp simulator: plain-words booking. */
interface Line { who: "you" | "sanga"; msg: string }

export function WhatsAppView({ incoming }: { incoming: string | null }) {
  const [lines, setLines] = useState<Line[]>([]);
  const [input, setInput] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const sentRef = useRef<string | null>(null);
  useRowReveals(rootRef, []);

  const send = (text: string) => {
    const t = text.trim();
    if (!t) return;
    setLines((l) => [...l, { who: "you", msg: t }]);
    const lower = t.toLowerCase();
    const route = ROUTES.find((r) =>
      lower.includes(r.dest.split(" ")[0].toLowerCase()));
    let reply: string;
    if (route) {
      const opts = route.times
        .map((time, i) => ({ time, left: spaces(ROUTES.indexOf(route), 1, i) }))
        .filter((o) => o.left > 0).slice(0, 3);
      reply = opts.length
        ? `${route.dest} tomorrow: ` +
          opts.map((o) => `${o.time} (${o.left} spaces)`).join(", ") +
          `. Total ${naira(route.fare + FEE)} with the ${naira(FEE)} fee.` +
          ` Reply with a time and I will hold your space.`
        : `${route.dest} is full tomorrow. The next day has spaces;` +
          ` want me to check?`;
    } else if (/seat|space|left/.test(lower)) {
      reply = "Tell me the destination and day, for example: Eket tomorrow.";
    } else {
      reply = "I can check spaces and book for UNIUYO, Eket, Oron, " +
        "Ikot Ekpene and Abak. Where are you going?";
    }
    setTimeout(() =>
      setLines((l) => [...l, { who: "sanga", msg: reply }]), 350);
  };

  useEffect(() => {
    if (incoming && sentRef.current !== incoming) {
      sentRef.current = incoming;
      send(incoming);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [incoming]);

  return (
    <section>
      <div className="wrap" ref={rootRef}>
        <div className="head">
          <h2>WhatsApp</h2>
          <p className="sub">Booking in plain words. Simulator in this
            test; the real line opens when the number is verified.</p>
        </div>
        <div>
          {lines.map((l, i) => (
            <div className="chat-line" key={i}>
              <span className="who">{l.who}</span>
              <p>{l.msg}</p>
            </div>
          ))}
        </div>
        <form className="chatbar"
          onSubmit={(e) => { e.preventDefault(); send(input); setInput(""); }}>
          <div className="field-row">
            <input autoComplete="off" value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="I want to go to UNIUYO tomorrow morning" />
          </div>
          <button className="u-link" type="submit">Send</button>
        </form>
      </div>
    </section>
  );
}

/* Company: four arms, today, ledger. Paper money, TEST. */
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

  return (
    <div ref={rootRef}>
      <section>
        <div className="wrap">
          <div className="head">
            <h2>Company</h2>
            <p className="sub">Four arms, one ledger. Paper money in this test.</p>
          </div>
          {ARMS.map(([a, b], i) => (
            <div className={`index-row${i === ARMS.length - 1 ? " last" : ""}`}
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
            <p className="sub">Spaces sold against capacity, simulated.</p>
          </div>
          {ROUTES.map((r, ri) => {
            const left = r.times.reduce((sum, _, ti) => sum + spaces(ri, 0, ti), 0);
            const capacity = r.times.length * CAPACITY;
            return (
              <div className={`index-row${ri === ROUTES.length - 1 ? " last" : ""}`}
                key={r.code}>
                <span className="idx num">{idx(ri)}</span>
                <div>
                  <div className="row-main-text">{r.dest}</div>
                  <div className="row-meta">Route {r.code} · {r.times.length} departures · {naira(r.fare)} fare</div>
                </div>
                <span className="row-side">
                  <span className="fare num">{capacity - left}/{capacity} sold</span>
                </span>
              </div>
            );
          })}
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
              <div className={`index-row${i === events.length - 1 ? " last" : ""}`}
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
