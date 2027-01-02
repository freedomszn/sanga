import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { FEE, type Departure, type Route } from "../data/routes";
import { naira, pad2 } from "../lib/format";
import { Arrow } from "./Arrow";
import { SlideToConfirm } from "./SlideToConfirm";

interface Props {
  index: number;
  route: Route;
  departure: Departure;
  gone: boolean;
  seats: number;
  open: boolean;
  onToggle: () => void;
  onPay: (method: "card" | "transfer", name: string, phone: string) => void;
  onWhatsApp: () => void;
}

const HOLD_SECONDS = 600;

/** One departure. Time, spaces, price, Book. Opens into hold + pay. */
export function DepartureRow(p: Props) {
  const { route: r, departure: d } = p;
  const sold = d.left === 0 || d.left < p.seats;
  const dead = sold || p.gone;
  const reduce = useReducedMotion();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState<"card" | "transfer" | null>(null);
  const [method, setMethod] = useState<"card" | "transfer">("card");
  const [holdLeft, setHoldLeft] = useState(HOLD_SECONDS);
  const [expired, setExpired] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);
  const total = r.fare * p.seats + FEE;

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
        <div>
          <div className="dep-time num">{d.time}</div>
          <div className="dep-route">Uyo Main Terminal to {r.dest}</div>
        </div>
        {p.gone
          ? <span className="dep-spaces out">Gone</span>
          : d.left === 0
            ? <span className="dep-spaces out">Sold out</span>
            : <span className={`dep-spaces${d.left <= 5 ? " low" : ""}`}>
                {d.left} spaces left
              </span>}
        <div className="dep-price num">{naira(total)}
          <small>{p.seats > 1
            ? `${naira(r.fare)} × ${p.seats} + ${naira(FEE)} fee`
            : `${naira(r.fare)} fare + ${naira(FEE)} fee`}</small>
        </div>
        {!dead && (
          <button className="cta dep-book" aria-expanded={p.open}
            onClick={p.onToggle}>
            {p.open ? "Close" : "Book"}
            <span className="disc"><Arrow /></span>
          </button>
        )}
      </div>

      <AnimatePresence initial={false}>
        {p.open && !dead && (
          <motion.div className="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.45, ease: [0.22, 1, 0.36, 1] }}>
            <div className="detail-in">
              <div>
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
                  <>
                    <p className="hold-line">
                      {p.seats > 1 ? `${p.seats} spaces` : "Space"} held for you
                      <span className="clock num" role="timer"
                        aria-label={`${Math.floor(holdLeft / 60)} minutes ${holdLeft % 60} seconds left`}>
                        {pad2(Math.floor(holdLeft / 60))}:{pad2(holdLeft % 60)}
                      </span>
                    </p>
                    <p className="hold-note">
                      Pay within 10 minutes and the space is yours.
                      Your ticket is space on the bus.
                    </p>
                  </>
                )}
              </div>
              <div>
                <div className="split">
                  <span>Fare{p.seats > 1 ? ` × ${p.seats}` : ""}</span>
                  <b className="num">{naira(r.fare * p.seats)}</b>
                </div>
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
