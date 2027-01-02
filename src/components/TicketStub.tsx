import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { FEE, type Ticket } from "../data/routes";
import { naira } from "../lib/format";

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
    <svg width="132" height="132" viewBox="0 0 105 105" fill="currentColor"
      role="img" aria-label="Ticket QR code">{cells}</svg>
  );
}

export function TicketStub({ ticket }: { ticket: Ticket }) {
  const reduce = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(ticket.bookingRef);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch { /* reference is on screen */ }
  };
  return (
    <motion.div className="stub"
      initial={{ opacity: 0, y: reduce ? 0 : 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: reduce ? 0 : 0.6, ease: [0.22, 1, 0.36, 1] }}>
      <div>
        <p className="eyebrow">(your ticket)</p>
        <div className="route">
          {ticket.from ?? "Uyo Main Terminal"} to {ticket.dest}
        </div>
        <div className="big num">{ticket.time}</div>
        <div className="meta">
          {ticket.buses && <>Bus {ticket.buses.join(" + ")} · </>}
          {ticket.date && <>{ticket.date} · </>}
          {ticket.arrival && <>Arrival time {ticket.arrival}<br /></>}
          {ticket.name} · {ticket.phone}
          {ticket.spaces && ticket.spaces > 1
            ? <> · {ticket.spaces} spaces</> : null}<br />
          Paid {naira(ticket.total)} by {ticket.method} ({naira(ticket.fare)} fare
          + {naira(FEE)} fee)<br />
          Show this at boarding. A screenshot works.
        </div>
      </div>
      <div className="qr-card">
        <QrCode seed={ticket.ticketRef} />
        <div className="ref num">{ticket.bookingRef}</div>
        <div className="ref dim num">{ticket.ticketRef}</div>
        <button className="u-link" onClick={copy}>
          {copied ? "Copied" : "Copy reference"}
        </button>
      </div>
    </motion.div>
  );
}
