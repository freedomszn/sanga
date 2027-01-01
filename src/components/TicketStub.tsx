import { motion, useReducedMotion } from "motion/react";
import { FEE, type Ticket } from "../data/routes";
import { naira } from "../lib/format";

/** QR-style test code, seeded from the ticket reference. */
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
    <svg width="105" height="105" viewBox="0 0 105 105" fill="#171410"
      role="img" aria-label="Ticket QR code, test">
      {cells}
    </svg>
  );
}

export function TicketStub({ ticket }: { ticket: Ticket }) {
  const reduce = useReducedMotion();
  return (
    <motion.div className="stub"
      initial={{ opacity: 0, y: reduce ? 0 : 28 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.7, ease: [0.22, 1, 0.36, 1] }}>
      <div>
        <div className="route">Uyo Main Terminal to {ticket.dest}</div>
        <div className="big num">{ticket.time}</div>
        <div className="meta">
          {ticket.name} · {ticket.phone}<br />
          Paid {naira(ticket.total)} · {naira(ticket.fare)} agency + {naira(FEE)} Sanga<br />
          Show this at boarding. A screenshot works.
        </div>
      </div>
      <div className="perf">
        <QrCode seed={ticket.ticketRef} />
        <div className="ref num">{ticket.ticketRef}</div>
        <div className="ref num">{ticket.bookingRef}</div>
      </div>
    </motion.div>
  );
}
