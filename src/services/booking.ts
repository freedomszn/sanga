import type { Booking } from "../types/booking";

/*
  Prototype booking store. Records live in this browser only.
  Nothing here reserves a seat, takes payment, or confirms a ticket —
  that needs a backend (Phase 3). Every record is labelled prototype.
*/
const KEY = "sanga.prototypeBookings.v1";

export function loadBookings(): Booking[] {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Booking[]) : [];
  } catch {
    return [];
  }
}

function save(bookings: Booking[]) {
  localStorage.setItem(KEY, JSON.stringify(bookings));
}

export function createBooking(
  input: Omit<Booking, "reference" | "status" | "prototype" | "createdAt">,
): Booking {
  const booking: Booking = {
    ...input,
    reference: makeReference(),
    status: "pending",
    prototype: true,
    createdAt: new Date().toISOString(),
  };
  save([booking, ...loadBookings()]);
  return booking;
}

export function cancelBooking(reference: string): Booking[] {
  const next = loadBookings().map((b) =>
    b.reference === reference ? { ...b, status: "cancelled" as const } : b,
  );
  save(next);
  return next;
}

export function findBooking(phone: string, reference: string) {
  const p = phone.replace(/\D/g, "");
  const ref = reference.trim().toUpperCase();
  return loadBookings().find(
    (b) =>
      b.reference.toUpperCase() === ref &&
      b.phone.replace(/\D/g, "").endsWith(p.slice(-10)),
  );
}

/** Display status: a pending prototype past its date reads as expired. */
export function displayStatus(b: Booking) {
  if (b.status === "pending" && b.date < todayISO()) return "expired";
  return b.status;
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function makeReference() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++)
    s += chars[Math.floor(Math.random() * chars.length)];
  return `SNG-${s}`;
}
