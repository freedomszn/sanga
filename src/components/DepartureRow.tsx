import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CAPACITY, FEE, type Departure, type Route } from "../data/routes";
import { idx, naira, pad2 } from "../lib/format";
import { Arrow } from "./Arrow";

interface Props {
  index: number;
  route: Route;
  departure: Departure;
  open: boolean;
  onToggle: () => void;
  onPay: (method: "card" | "transfer", name: string, phone: string) => void;
  onWhatsApp: () => void;
}

/** One numbered index row; expands (motion layout height) into hold + pay. */
export function DepartureRow(p: Props) {
  const { route: r, departure: d } = p;
  const sold = d.left === 0;
  const reduce = useReducedMotion();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [holdLeft, setHoldLeft] = useState(600);

  useEffect(() => {
    if (!p.open) return;
    setHoldLeft(600);
    const t = setInterval(() => setHoldLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(t);
  }, [p.open]);

  return (
    <div className="row-wrap">
      <button className={`index-row${sold ? " sold" : ""}`} disabled={sold}
        aria-expanded={p.open} onClick={p.onToggle}>
        <span className="idx num">{idx(p.index)}</span>
        <span>
          <span className="row-main-text num">{d.time}</span>
          <span className="row-meta" style={{ display: "block" }}>
            ICB-{r.code} · Uyo Main Terminal ·{" "}
            {sold ? "sold out" : d.left <= 5
              ? <span className="low">{d.left} spaces left</span>
              : `${d.left} spaces left`}
          </span>
        </span>
        <span className="row-side">
          {!sold && <span className="hold-link">Hold space <Arrow /></span>}
          <span className="fare num">{naira(r.fare + FEE)}</span>
        </span>
      </button>

      <AnimatePresence initial={false}>
        {p.open && !sold && (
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
              <p className="hold">Space held for you{" "}
                <span className="clock num">
                  {pad2(Math.floor(holdLeft / 60))}:{pad2(holdLeft % 60)}
                </span>
              </p>
              <div className="guest">
                <div className="field">
                  <label htmlFor="g-name">Your name</label>
                  <div className="field-row">
                    <input id="g-name" placeholder="Full name"
                      autoComplete="name" value={name}
                      onChange={(e) => setName(e.target.value)} />
                  </div>
                </div>
                <div className="field">
                  <label htmlFor="g-phone">Phone</label>
                  <div className="field-row">
                    <input id="g-phone" inputMode="tel"
                      placeholder="0916 000 0000" autoComplete="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)} />
                  </div>
                </div>
              </div>
              <div className="pay-row">
                <button className="pay-link"
                  onClick={() => p.onPay("card", name, phone)}>
                  Pay {naira(r.fare + FEE)} by card <Arrow />
                </button>
                <button className="u-link" style={{ fontSize: 17 }}
                  onClick={() => p.onPay("transfer", name, phone)}>
                  Pay by transfer
                </button>
                <button className="u-link" style={{ fontSize: 17 }}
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
