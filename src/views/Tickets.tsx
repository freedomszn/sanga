import { useState } from "react";
import { TicketCard } from "../components/TicketCard";
import type { Go } from "../lib/nav";
import { cancelBooking, findBooking, loadBookings } from "../services/booking";
import type { Booking } from "../types/booking";

export function Tickets({ go }: { go: Go }) {
  const [bookings, setBookings] = useState<Booking[]>(loadBookings);
  const [phone, setPhone] = useState("");
  const [reference, setReference] = useState("");
  const [found, setFound] = useState<Booking | null | undefined>(undefined);

  function lookup(e: React.FormEvent) {
    e.preventDefault();
    setFound(findBooking(phone, reference) ?? null);
  }

  return (
    <main className="wrap page narrow">
      <p className="eyebrow">My Tickets</p>
      <h1 className="page-title">Your bookings</h1>
      <p className="muted big">
        Prototype bookings saved on this device. They are not confirmed
        tickets and no payment has been taken.
      </p>

      <form className="card form-card" onSubmit={lookup}>
        <h2>Find a booking</h2>
        <div className="form-row">
          <label className="field">
            <span>Phone number</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              inputMode="tel"
              placeholder="0803 000 0000"
            />
          </label>
          <label className="field">
            <span>Reference</span>
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="SNG-XXXXXX"
            />
          </label>
        </div>
        <button className="btn btn-green" type="submit">
          Find booking
        </button>
        {found === null && (
          <p className="form-error" role="alert">
            No booking found for that phone and reference on this device.
          </p>
        )}
        {found && <TicketCard booking={found} />}
      </form>

      {bookings.length === 0 ? (
        <div className="empty card empty-tickets" role="status">
          <p className="route-strip" aria-hidden="true">
            <span className="strip-dot" /><span className="strip-line" />
            <span className="strip-code">[UYO]</span>
            <span className="strip-line" /><span className="strip-dot end" />
          </p>
          <h3>No bookings yet</h3>
          <p className="muted">When you book a journey, it will appear here with its reference and QR code.</p>
          <button className="btn btn-green" onClick={() => go({ name: "book" })}>
            Book a trip
          </button>
        </div>
      ) : (
        <div className="ticket-list">
          {bookings.map((b) => (
            <TicketCard
              key={b.reference}
              booking={b}
              onCancel={(ref) => setBookings(cancelBooking(ref))}
            />
          ))}
        </div>
      )}
    </main>
  );
}
