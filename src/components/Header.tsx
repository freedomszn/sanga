import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { View } from "../data/routes";

const NAV: { view: View; label: string }[] = [
  { view: "book", label: "Book" },
  { view: "ticket", label: "My ticket" },
  { view: "whatsapp", label: "WhatsApp" },
  { view: "company", label: "Company" },
];

interface Props {
  view: View;
  menuNext: string;
  onNavigate: (v: View) => void;
}

export function Header({ view, menuNext, onNavigate }: Props) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const go = (v: View) => { setOpen(false); onNavigate(v); };

  return (
    <>
      <header>
        <div className="wrap header-in">
          <button className="wordmark" onClick={() => go("book")}
            aria-label="Sanga, book">
            Sanga<span className="test">TEST</span>
          </button>
          <nav className="main" aria-label="Main">
            {NAV.map((n) => (
              <button key={n.view} onClick={() => go(n.view)}
                aria-current={view === n.view ? "page" : undefined}
                className={view === n.view ? "active" : ""}>
                {n.label}
              </button>
            ))}
          </nav>
          <button id="menuBtn" aria-label="Menu" aria-expanded={open}
            onClick={() => setOpen(!open)}>
            <span className={`hamburger${open ? " open" : ""}`}><i /><i /></span>
          </button>
        </div>
      </header>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div className="menu"
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            transition={{ duration: reduce ? 0 : 0.45, ease: [0.65, 0, 0.35, 1] }}>
            <div className="wrap">
              <nav aria-label="Menu">
                {NAV.map((n, i) => (
                  <span className="menu-line" key={n.view}>
                    <motion.button onClick={() => go(n.view)}
                      aria-current={view === n.view ? "page" : undefined}
                      className={view === n.view ? "active" : ""}
                      initial={{ y: reduce ? 0 : "110%" }}
                      animate={{ y: 0 }}
                      transition={{
                        duration: reduce ? 0 : 0.55,
                        delay: reduce ? 0 : 0.06 + i * 0.07,
                        ease: [0.22, 1, 0.36, 1],
                      }}>
                      {n.label}
                    </motion.button>
                  </span>
                ))}
              </nav>
              <p className="menu-meta num">{menuNext}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

export function Footer({ onNavigate }: { onNavigate: (v: View) => void }) {
  return (
    <footer>
      <div className="wrap">
        <span className="wordmark">Sanga</span>
        <nav aria-label="Footer">
          {NAV.map((n) => (
            <button key={n.view} onClick={() => onNavigate(n.view)}>
              {n.label}
            </button>
          ))}
        </nav>
        <p className="meta">
          Uyo Main Terminal · Simulated departures, paper payment · TEST
        </p>
      </div>
    </footer>
  );
}
