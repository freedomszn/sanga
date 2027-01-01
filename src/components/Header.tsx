import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type { View } from "../data/routes";
import { springFirm, tap } from "../lib/motion";
import { Arrow } from "./Arrow";
import Magnet from "./ui/Magnet";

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

/** White header card; menu expands inside it on mobile. */
export function Header({ view, menuNext, onNavigate }: Props) {
  const [open, setOpen] = useState(false);
  const reduce = useReducedMotion();
  const go = (v: View) => { setOpen(false); onNavigate(v); };

  return (
    <header>
      <div className="header-card">
        <div className="header-in">
          <button className="wordmark" onClick={() => go("book")}
            aria-label="Sanga, book a ride">
            <span className="dot" aria-hidden="true" />Sanga
          </button>
          <nav className="main" aria-label="Main">
            {NAV.map((n) => (
              <motion.button key={n.view} onClick={() => go(n.view)}
                whileTap={reduce ? undefined : tap}
                aria-current={view === n.view ? "page" : undefined}
                className={view === n.view ? "active" : ""}>
                {n.label}
                {view === n.view && (
                  <motion.span className="nav-line" layoutId="nav-line"
                    transition={reduce ? { duration: 0 } : springFirm} />
                )}
              </motion.button>
            ))}
          </nav>
          <p className="header-next num">{menuNext}</p>
          <button id="menuBtn" aria-label="Menu" aria-expanded={open}
            onClick={() => setOpen(!open)}>
            <span className={open ? "burger open" : "burger"}
              aria-hidden="true"><i /><i /><i /></span>
          </button>
        </div>
        <AnimatePresence initial={false}>
          {open && (
            <motion.div className="menu"
              initial={{ height: 0 }}
              animate={{ height: "auto" }}
              exit={{ height: 0 }}
              transition={{ duration: reduce ? 0 : 0.45,
                ease: [0.65, 0, 0.35, 1] }}>
              <nav aria-label="Menu">
                {NAV.map((n) => (
                  <button key={n.view} onClick={() => go(n.view)}
                    aria-current={view === n.view ? "page" : undefined}
                    className={view === n.view ? "active" : ""}>
                    {n.label}
                  </button>
                ))}
              </nav>
              <p className="menu-meta num">{menuNext}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}

export function Footer({ onNavigate }: { onNavigate: (v: View) => void }) {
  return (
    <footer>
      <div className="footer-card">
        <p className="eyebrow on-deep">Ready when you are</p>
        <h2>Your space on the next bus is one booking away.</h2>
        <Magnet padding={60} magnetStrength={6} maxOffset={10}>
          <motion.button className="cta" whileTap={tap}
            onClick={() => onNavigate("book")}>
            Book a ride
            <span className="disc"><Arrow /></span>
          </motion.button>
        </Magnet>
        <p className="footer-word" aria-hidden="true">SANGA</p>
        <div className="footer-bottom">
          <span className="wordmark">
            <span className="dot" aria-hidden="true" />Sanga
          </span>
          <nav aria-label="Footer">
            {NAV.map((n) => (
              <button key={n.view} onClick={() => onNavigate(n.view)}>
                {n.label}
              </button>
            ))}
          </nav>
          <p className="footer-meta">
            Ibom City Bus tickets · Uyo Main Terminal
          </p>
        </div>
      </div>
    </footer>
  );
}
