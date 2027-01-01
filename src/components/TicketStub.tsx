import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FEE, type Ticket } from "../data/routes";
import { naira } from "../lib/format";
import { springSoft } from "../lib/motion";

/** QR-style code, seeded from the ticket reference. */
function QrCode({ seed }: { seed: string }) {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const cells: React.ReactElement[] = [];
  for (let y = 0; y < 21; y++) {
    for (let x = 0; x < 21; x++) {
      h = (h * 1103515245 + 12345) >>> 0;
      const corner = (x < 7 && y < 7) || (x > 13 && y < 7) || (x < 7 && y > 13);
      const on = corner
        ? (x % 6 !== 0 && y % 6 !== 0) ||
          (x === 3 && y === 3) || (x === 17 && y === 3) || (x === 3 && y === 17)
        : (h >> 16) % 2 === 0;
      if (on) cells.push(<rect key={`${x}-${y}`} x={x * 5} y={y * 5} width="5" height="5" />);
    }
  }
  return (
    <svg width="120" height="120" viewBox="0 0 105 105" fill="currentColor"
      role="img" aria-label="Ticket QR code">
      {cells}
    </svg>
  );
}

/** Ticket: deep panel, white QR card. Reveal is staggered. */
export function TicketStub({ ticket }: { ticket: Ticket }) {
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const item = {
    hidden: { opacity: 0, y: reduce ? 0 : 22 },
    show: { opacity: 1, y: 0 },
  };
  const qrItem = {
    hidden: { opacity: 0, y: reduce ? 0 : 26, rotate: reduce ? 0 : -2.5 },
    show: { opacity: 1, y: 0, rotate: 0 },
  };
  const tr = reduce ? { duration: 0 } : springSoft;
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ticket.bookingRef);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* clipboard unavailable; reference is on screen */ }
  };
  return (
    <motion.div className="stub" initial="hidden" animate="show"
      transition={{ staggerChildren: reduce ? 0 : 0.09, delayChildren: 0.05 }}>
      <div>
        <motion.p className="eyebrow on-deep" variants={item} transition={tr}>
          Your ticket
        </motion.p>
        <motion.div className="route" variants={item} transition={tr}>
          Uyo Main Terminal to {ticket.dest}
        </motion.div>
        <motion.div className="big num" variants={item} transition={tr}>
          {ticket.time}
        </motion.div>
        <motion.div className="meta" variants={item} transition={tr}>
          {ticket.name} · {ticket.phone}<br />
          Paid {naira(ticket.total)} by {ticket.method} ·{" "}
          {naira(ticket.fare)} agency + {naira(FEE)} Sanga<br />
          Show this at boarding. A screenshot works.
        </motion.div>
      </div>
      <motion.div className="qr-card" variants={qrItem} transition={tr}>
        <QrCode seed={ticket.ticketRef} />
        <div className="ref num">{ticket.bookingRef}</div>
        <div className="ref dim num">{ticket.ticketRef}</div>
        <button className="u-link" onClick={copy}>
          {copied ? "Copied" : "Copy reference"}
        </button>
      </motion.div>
    </motion.div>
  );
}
