import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { TerminalInformation } from "../components/TerminalInformation";
import { FEE } from "../data/routes";
import { naira } from "../lib/format";
import type { Go } from "../lib/nav";

const FAQ: [string, string][] = [
  [
    "How do I find my destination?",
    "Open Explore routes and search by destination or local government area. Every route shows its reference fare and where you board.",
  ],
  [
    "How much does my journey cost?",
    `The reference fare for your route, plus a ${naira(FEE)} Sanga fee per booking. Fares can change, so confirm at the terminal before you travel.`,
  ],
  [
    "Where do I board?",
    "At Uyo Main Terminal, Goodluck Jonathan Boulevard, Ikot Ekpe Offot, Uyo. The terminal section on this page links to Maps.",
  ],
  [
    "Can I change my booking?",
    "Real booking is not open yet, so there is no change policy to publish. Prototype bookings can be cancelled on the My tickets page.",
  ],
  [
    "What happens if I miss my journey?",
    "That policy is not confirmed yet. We will publish it here once the transport authority confirms it — we will not guess.",
  ],
  [
    "How do I contact support?",
    "A verified support contact is not published yet. Until then, ask at Uyo Main Terminal.",
  ],
];

export function TravelInformation({ go }: { go: Go }) {
  const [open, setOpen] = useState(0);
  return (
    <main className="wrap page narrow">
      <p className="eyebrow">Travel Information</p>
      <h1 className="page-title">Before you travel</h1>
      <TerminalInformation go={go} />
      <section className="section">
        <h2>Good to know</h2>
        <ul className="info-list">
          <li>Arrive at the terminal early and confirm your fare before boarding.</li>
          <li>Keep your booking reference and phone handy.</li>
          <li>
            Booking on this site is a prototype for now: no seat is reserved
            and no payment is taken until real booking opens.
          </li>
          <li>
            Sanga does not show live departure times yet. Search checks route
            and fare information only.
          </li>
        </ul>
      </section>
      <section className="section">
        <h2>Questions and answers</h2>
        <div className="faq">
          {FAQ.map(([q, a], i) => (
            <div key={q} className={open === i ? "faq-item open" : "faq-item"}>
              <h3>
                <button className="faq-q" aria-expanded={open === i}
                  aria-controls={`faq-panel-${i}`} id={`faq-button-${i}`}
                  onClick={() => setOpen(open === i ? -1 : i)}>
                  <span>{q}</span>
                  <span className="faq-icon" aria-hidden="true">+</span>
                </button>
              </h3>
              <AnimatePresence initial={false}>
                {open === i && (
                  <motion.div className="faq-a" id={`faq-panel-${i}`}
                    role="region" aria-labelledby={`faq-button-${i}`}
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}>
                    <p>{a}</p>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
