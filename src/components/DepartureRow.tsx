import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CAPACITY, FEE, type Departure, type Route } from "../data/routes";
import { naira, pad2 } from "../lib/format";
import { Arrow } from "./Arrow";
import { springFirm, tap, tapRow } from "../lib/motion";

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

/**
 * One departure card. Time, route chips, spaces, price, pill action.
 * Expands (motion height) into the hold: spaces diagram, fare/fee
 * split, guest fields, 10-minute clock, payment.
 */
export function DepartureRow(p: Props) {
  const { route: r, departure: d } = p;
  const sold = d.left === 0 || d.left < p.seats;
  const dead = sold || p.gone;
  const reduce = useReducedMotion();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState<"card" | "transfer" | null>(null);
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

  const attempt = (method: "card" | "transfer") => {
    if (expired) { setError("The hold ran out. Hold the space again."); return; }
    if (!name.trim()) { setError("Your name, so the ticket has a name on it."); nameRef.current?.focus(); return; }
    if (phone.replace(/\D/g, "").length < 7) {
      setError("A phone number we can find the ticket with."); return;
    }
    setError(null);
    setPaying(method);
    setTimeout(() => p.onPay(method, name, phone), reduce ? 0 : 700);
  };

  return (
    <motion.div className="dep-card reveal" layout={!reduce}>
      <motion.button className="dep-main" disabled={dead} aria-expanded={p.open}
        whileTap={dead || reduce ? undefined : tapRow}
        onClick={p.onToggle}>
        <span>
          <span className="dep-time num">{d.time}</span>
          <span className="dep-meta" style={{ display: "block" }}>
            Uyo Main Terminal to {r.dest}
          </span>
          <span className="cap-bar" aria-hidden="true">
            <motion.i style={{ width: `${Math.round((d.left / CAPACITY) * 100)}%` }}
              initial={{ scaleX: reduce ? 1 : 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={reduce ? { duration: 0 } : { ...springFirm, delay: 0.1 }} />
          </span>
        </span>
        <span className="dep-chips">
          <span className="chip soft">Route {r.code}</span>
          <span className="chip grey">ICB-{r.code}</span>
          {p.gone
            ? <span className="chip grey">Gone</span>
            : d.left === 0
              ? <span className="chip grey">Sold out</span>
              : <span className={`chip${d.left <= 5 ? " low" : ""}`}>
                  {d.left} spaces left
                </span>}
        </span>
        <span className="dep-side">
          <span className="dep-price num">{naira(total)}
            <small>{p.seats > 1
              ? `${naira(r.fare)} × ${p.seats} + ${naira(FEE)} fee`
              : `${naira(r.fare)} fare + ${naira(FEE)} fee`}</small>
          </span>
          {!dead && (
            <span className="hold-pill">
              {p.open ? "Close" : p.seats > 1 ? `Hold ${p.seats} spaces` : "Hold space"}
              <span className="disc"><Arrow /></span>
            </span>
          )}
        </span>
      </motion.button>

      <AnimatePresence initial={false}>
        {p.open && !dead && (
          <motion.div className="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={reduce ? { duration: 0 } : springFirm}>
            <div className="detail-in">
              <div>
                <div className="spaces"
                  aria-label={`${d.left} of ${CAPACITY} spaces left`}>
                  {Array.from({ length: CAPACITY }, (_, k) => {
                    const heldFrom = CAPACITY - d.left;
                    if (k >= heldFrom && k < heldFrom + p.seats)
                      return <i key={k} className="held" title="Held for you" />;
                    if (k >= heldFrom)
                      return <i key={k} title="Available" />;
                    return <i key={k} className="taken" title="Taken" />;
                  })}
                </div>
                <p className="spaces-key">
                  Dashed is held for you, outline is available, hatched
                  is taken. A ticket is space on the bus; a specific
                  seat is not promised until the agency confirms its rule.
                </p>
                {expired ? (
                  <p className="hold-line">
                    The hold ran out, the space went back.
                    <button className="u-link" onClick={rehold}>
                      Hold it again
                    </button>
                  </p>
                ) : (
                  <p className="hold-line">
                    {p.seats > 1 ? `${p.seats} spaces` : "Space"} held for you
                    <span className="clock num" role="timer"
                      aria-label={`${Math.floor(holdLeft / 60)} minutes ${holdLeft % 60} seconds left on the hold`}>
                      <span aria-hidden="true">
                        {pad2(Math.floor(holdLeft / 60))}:{pad2(holdLeft % 60)}
                      </span>
                    </span>
                  </p>
                )}
              </div>
              <div>
                <div className="split">
                  <span>Fare to the agency{p.seats > 1 ? ` × ${p.seats}` : ""}</span>
                  <b className="num">{naira(r.fare * p.seats)}</b>
                </div>
                <div className="split"><span>Sanga fee</span>
                  <b className="num">{naira(FEE)}</b></div>
                <div className="split total"><span>Total, locked</span>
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
                      onKeyDown={(e) => { if (e.key === "Enter") attempt("card"); }} />
                  </div>
                </div>

                {error && <p className="error" role="alert">{error}</p>}

                <div className="pay-row">
                  <motion.button className="cta" disabled={paying !== null}
                    whileTap={reduce ? undefined : tap}
                    onClick={() => attempt("card")}>
                    {paying === "card" ? "Paying…" : `Pay ${naira(total)} by card`}
                    <span className="disc"><Arrow /></span>
                  </motion.button>
                  <button className="u-link" disabled={paying !== null}
                    onClick={() => attempt("transfer")}>
                    {paying === "transfer" ? "Paying…" : "Pay by transfer"}
                  </button>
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
    </motion.div>
  );
}
