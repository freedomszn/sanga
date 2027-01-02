import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FEE } from "../data/routes";
import { naira, pad2 } from "../lib/format";
import { fmtMins, LINE_COLOURS, TERMINAL, type Journey } from "../lib/journey";
import { Arrow } from "./Arrow";
import { SlideToConfirm } from "./SlideToConfirm";

interface Props {
  index: number;
  journey: Journey;
  gone: boolean;
  seats: number;
  open: boolean;
  onToggle: () => void;
  onPay: (method: "card" | "transfer", name: string, phone: string) => void;
  onWhatsApp: () => void;
}

const HOLD_SECONDS = 600;

/**
 * One journey option. Departure time at the pickup stop, bus number
 * in its line colour, From and To, Arrival time, price, Book.
 * Opens into journey detail, hold and slide-to-pay.
 * No invented availability: times at stops are estimates.
 */
export function DepartureRow(p: Props) {
  const j = p.journey;
  const reduce = useReducedMotion();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState<"card" | "transfer" | null>(null);
  const [method, setMethod] = useState<"card" | "transfer">("card");
  const [holdLeft, setHoldLeft] = useState(HOLD_SECONDS);
  const [expired, setExpired] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const total = j.fare * p.seats + FEE;
  const change = j.legs.length > 1;

  useEffect(() => {
    if (!p.open) return;
    setHoldLeft(HOLD_SECONDS);
    setExpired(false);
    setError(null);
    setPaying(null);
    const focus = setTimeout(() => nameRef.current?.focus(), reduce ? 0 : 450);
    const t = setInterval(() => setHoldLeft((s) => {
      if (s <= 1) { setExpired(true); return 0; }
      return s - 1;
    }), 1000);
    return () => { clearTimeout(focus); clearInterval(t); };
  }, [p.open, reduce]);

  const rehold = () => { setHoldLeft(HOLD_SECONDS); setExpired(false); };

  const attempt = (m: "card" | "transfer"): boolean => {
    if (expired) { setError("The hold ran out. Hold the space again."); return false; }
    if (!name.trim()) { setError("Enter your name."); nameRef.current?.focus(); return false; }
    if (phone.replace(/\D/g, "").length < 7) {
      setError("Enter your phone number."); return false;
    }
    setError(null);
    setPaying(m);
    setTimeout(() => p.onPay(m, name, phone), reduce ? 0 : 700);
    return true;
  };

  return (
    <div className={`dep-card${p.open ? " open" : ""}`}>
      <div className="dep-main">
        <div className="dep-when">
          <div className="dep-time num">{fmtMins(j.dep)}</div>
          <div className="dep-route">
            {j.legs.map((l, i) => (
              <span key={l.bus + l.dep}>
                {i > 0 && " + "}
                Bus{" "}
                <b className="dep-bus num"
                  style={{ color: LINE_COLOURS[l.line] ?? "var(--ink)" }}>
                  {l.bus}
                </b>
              </span>
            ))}
            {" · "}{j.legs[0].from} to {j.legs[j.legs.length - 1].to}
          </div>
          <div className="dep-arr num">
            Arrival time {fmtMins(j.arr)}
            {change && <> · Change at {TERMINAL}</>}
          </div>
        </div>
        {p.gone
          ? <span className="dep-spaces out">Gone</span>
          : <span className="dep-spaces">{change ? "1 change" : "Direct"}</span>}
        <div className="dep-price num">{naira(total)}
          <small>{p.seats > 1
            ? `${naira(j.fare)} × ${p.seats} + ${naira(FEE)} fee`
            : `${naira(j.fare)} fare + ${naira(FEE)} fee`}</small>
        </div>
        {!p.gone && (
          <button className="cta dep-book" aria-expanded={p.open}
            onClick={p.onToggle}>
            {p.open ? "Close" : "Book"}
            <span className="disc"><Arrow /></span>
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {p.open && !p.gone && (
          <motion.div className="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}>
            <div className="detail-in">
              <div>
                <div className="legs">
                  {j.legs.map((l) => (
                    <div className="leg" key={l.bus + l.dep}>
                      <div className="leg-head">
                        Bus{" "}
                        <b className="dep-bus num"
                          style={{ color: LINE_COLOURS[l.line] ?? "var(--ink)" }}>
                          {l.bus}
                        </b>
                      </div>
                      <div className="leg-line">
                        <span>From</span><b>{l.from}</b>
                      </div>
                      <div className="leg-line">
                        <span>To</span><b>{l.to}</b>
                      </div>
                      <div className="leg-line num">
                        <span>Departure time</span><b>{fmtMins(l.dep)}</b>
                      </div>
                      <div className="leg-line num">
                        <span>Arrival time</span><b>{fmtMins(l.arr)}</b>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="hold-note">
                  Times at stops are estimates. Be at your stop a few
                  minutes early.
                </p>
                {expired ? (
                  <>
                    <p className="hold-line">The hold ran out.</p>
                    <p className="hold-note">
                      <button className="u-link" onClick={rehold}>
                        Hold it again
                      </button>
                    </p>
                  </>
                ) : (
                  <p className="hold-line">
                    {p.seats > 1 ? `${p.seats} spaces` : "Space"} held for you
                    <span className="clock num" role="timer"
                      aria-label={`${Math.floor(holdLeft / 60)} minutes ${holdLeft % 60} seconds left`}>
                      {pad2(Math.floor(holdLeft / 60))}:{pad2(holdLeft % 60)}
                    </span>
                  </p>
                )}
              </div>
              <div>
                {j.legs.map((l) => (
                  <div className="split" key={l.bus + l.dep}>
                    <span>
                      Bus {l.bus} fare{p.seats > 1 ? ` × ${p.seats}` : ""}
                    </span>
                    <b className="num">{naira(l.fare * p.seats)}</b>
                  </div>
                ))}
                <div className="split"><span>Sanga fee</span>
                  <b className="num">{naira(FEE)}</b></div>
                <div className="split total"><span>Total</span>
                  <b className="num">{naira(total)}</b></div>

                <div className="guest">
                  <div className="field">
                    <label htmlFor={`g-name-${p.index}`}>Your name</label>
                    <input id={`g-name-${p.index}`} ref={nameRef}
                      placeholder="Full name" autoComplete="name"
                      value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div className="field">
                    <label htmlFor={`g-phone-${p.index}`}>Phone</label>
                    <input id={`g-phone-${p.index}`} inputMode="tel"
                      placeholder="0916 000 0000" autoComplete="tel"
                      value={phone} onChange={(e) => setPhone(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") attempt(method); }} />
                  </div>
                </div>

                {error && <p className="error" role="alert">{error}</p>}

                <div className="pay-row">
                  <div className="pay-methods" role="group"
                    aria-label="How will you pay?">
                    {(["card", "transfer"] as const).map((m) => (
                      <button key={m} type="button"
                        className={method === m ? "active" : ""}
                        aria-pressed={method === m}
                        disabled={paying !== null}
                        onClick={() => setMethod(m)}>
                        {m === "card" ? "Card" : "Transfer"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="pay-row">
                  <SlideToConfirm
                    label={`Slide to pay ${naira(total)}`}
                    doneLabel="Paid. Ticket coming"
                    onConfirm={() => attempt(method)} />
                  <button className="u-link" disabled={paying !== null}
                    onClick={p.onWhatsApp}>
                    Book on WhatsApp <Arrow />
                  </button>
                </div>
                <p className="test-line">
                  Payment is in test mode for now, so no real money moves.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
