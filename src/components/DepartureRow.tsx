import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CAPACITY, FEE, type Departure, type Route } from "../data/routes";
import { idx, naira, pad2 } from "../lib/format";
import { Arrow } from "./Arrow";

interface Props {
  index: number;
  route: Route;
  departure: Departure;
  gone: boolean;
  open: boolean;
  onToggle: () => void;
  onPay: (method: "card" | "transfer", name: string, phone: string) => void;
  onWhatsApp: () => void;
}

const HOLD_SECONDS = 600;

/**
 * One numbered index row. Hover inverts it, Interelle discipline.
 * Expands (motion layout height) into the hold: spaces diagram,
 * fare/fee split, guest fields, 10-minute clock, paper payment.
 */
export function DepartureRow(p: Props) {
  const { route: r, departure: d } = p;
  const sold = d.left === 0;
  const dead = sold || p.gone;
  const reduce = useReducedMotion();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [paying, setPaying] = useState<"card" | "transfer" | null>(null);
  const [holdLeft, setHoldLeft] = useState(HOLD_SECONDS);
  const [expired, setExpired] = useState(false);
  const nameRef = useRef<HTMLInputElement>(null);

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
    <div className="row-wrap">
      <button className={`index-row${dead ? " sold" : ""}${p.open ? " open" : ""}`}
        disabled={dead} aria-expanded={p.open} onClick={p.onToggle}>
        <span className="idx num">{idx(p.index)}</span>
        <span>
          <span className="row-main-text num">{d.time}</span>
          <span className="row-meta">
            ICB-{r.code} · Uyo Main Terminal ·{" "}
            {p.gone ? "gone" : sold ? "sold out" : d.left <= 5
              ? <span className="low">{d.left} spaces left</span>
              : `${d.left} spaces left`}
          </span>
        </span>
        <span className="row-side">
          {!dead && (
            <span className="hold-link">
              {p.open ? "Close" : "Hold space"} <Arrow />
            </span>
          )}
          <span className="fare num">{naira(r.fare + FEE)}</span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {p.open && !dead && (
          <motion.div className="detail"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduce ? 0 : 0.55, ease: [0.65, 0, 0.35, 1] }}>
            <div className="detail-in">
              <div className="spaces"
                aria-label={`${d.left} of ${CAPACITY} spaces left`}>
                {Array.from({ length: CAPACITY }, (_, k) => {
                  if (k === CAPACITY - d.left)
                    return <i key={k} className="held" title="Held for you" />;
                  if (k > CAPACITY - d.left)
                    return <i key={k} title="Available" />;
                  return <i key={k} className="taken" title="Taken" />;
                })}
              </div>
              <div className="spaces-key">
                Dashed is held for you, outline is available, hatched is
                taken. A ticket is space on the bus; a specific seat is not
                promised until the agency confirms its rule.
              </div>
              <div className="split"><span>Fare to the agency</span>
                <b className="num">{naira(r.fare)}</b></div>
              <div className="split"><span>Sanga fee</span>
                <b className="num">{naira(FEE)}</b></div>
              <div className="split total"><span>Total, locked</span>
                <b className="num">{naira(r.fare + FEE)}</b></div>

              {expired ? (
                <p className="hold">
                  The hold ran out, the space went back.{" "}
                  <button className="u-link" onClick={rehold}>
                    Hold it again
                  </button>
                </p>
              ) : (
                <p className="hold">Space held for you{" "}
                  <span className="clock num" role="timer"
                    aria-label={`${Math.floor(holdLeft / 60)} minutes ${holdLeft % 60} seconds left on the hold`}>
                    <span aria-hidden="true">
                      {pad2(Math.floor(holdLeft / 60))}:{pad2(holdLeft % 60)}
                    </span>
                  </span>
                </p>
              )}

              <div className="guest">
                <div className="field">
                  <label htmlFor={`g-name-${p.index}`}>Your name</label>
                  <div className="field-row">
                    <input id={`g-name-${p.index}`} ref={nameRef}
                      placeholder="Full name" autoComplete="name"
                      value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor={`g-phone-${p.index}`}>Phone</label>
                  <div className="field-row">
                    <input id={`g-phone-${p.index}`} inputMode="tel"
                      placeholder="0916 000 0000" autoComplete="tel"
                      value={phone} onChange={(e) => setPhone(e.target.value)}
                      onKeyDown={(e) => { if (e.key === "Enter") attempt("card"); }} />
                  </div>
                </div>
              </div>

              {error && <p className="error" role="alert">{error}</p>}

              <div className="pay-row">
                <button className="pay-link" disabled={paying !== null}
                  onClick={() => attempt("card")}>
                  {paying === "card" ? "Paying…" : <>Pay {naira(r.fare + FEE)} by card <Arrow /></>}
                </button>
                <button className="u-link pay-alt" disabled={paying !== null}
                  onClick={() => attempt("transfer")}>
                  {paying === "transfer" ? "Paying…" : "Pay by transfer"}
                </button>
                <button className="u-link pay-alt" disabled={paying !== null}
                  onClick={p.onWhatsApp}>
                  Book on WhatsApp <Arrow />
                </button>
              </div>
              <p className="note">Paper payment in this sandbox.
                No real money moves.</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
