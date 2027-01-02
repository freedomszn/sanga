export interface Ticket {
  /** Drop-off stop. Kept as dest for older saved tickets. */
  dest: string;
  /** Pickup stop. Older saved tickets boarded at the terminal. */
  from?: string;
  /** Departure time at the pickup stop, am/pm. */
  time: string;
  /** Arrival time at the drop-off stop, am/pm. */
  arrival?: string;
  /** Travel date label, e.g. "Saturday 3 January". */
  date?: string;
  /** Bus number per leg, e.g. ["023"] or ["023", "011"]. */
  buses?: string[];
  spaces?: number;
  fare: number;
  total: number;
  name: string;
  phone: string;
  bookingRef: string;
  ticketRef: string;
  method: "card" | "transfer";
}

export type View = "book" | "schedule" | "ticket" | "whatsapp" | "company";

/** Sanga fee per transaction, always shown separate from the fare. */
export const FEE = 50;
