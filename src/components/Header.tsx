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
          <span className="wordmark">Sanga<span className="test">TEST</span></span>
          <nav className="main">
            {NAV.map((n) => (
              <button key={n.view} onClick={() => go(n.view)}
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
              <nav>
                {NAV.map((n) => (
                  <button key={n.view} onClick={() => go(n.view)}
                    className={view === n.view ? "active" : ""}>
                    {n.label}
                  </button>
                ))}
              </nav>
              <p className="menu-meta">{menuNext}</p>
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
        <nav>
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
