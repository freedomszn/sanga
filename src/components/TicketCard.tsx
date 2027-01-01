import { QRCodeSVG } from "qrcode.react";
import { naira, prettyDate } from "../lib/format";
import { displayStatus } from "../services/booking";
import type { Booking } from "../types/booking";

export function TicketCard({ booking, onCancel }: {
  booking: Booking;
  onCancel?: (reference: string) => void;
}) {
  const status = displayStatus(booking);
  const qr = [
    "SANGA PROTOTYPE BOOKING",
    `Ref: ${booking.reference}`,
    `${booking.origin} to ${booking.destination}`,
    `Date: ${booking.date}`,
    `Passengers: ${booking.passengers}`,
    `Name: ${booking.passengerName}`,
    `Status: ${status} (prototype, not confirmed)`,
  ].join("\n");
  return (
    <article className="ticket">
      <div className="ticket-head">
        <span className="ticket-brand">Sanga<span>.</span></span>
        <span className={`status status-${status}`}>{status}</span>
      </div>
      <div className="ticket-body">
        <p className="ticket-proto">Prototype booking — not a confirmed ticket, no payment taken</p>
        <h3 className="ticket-route">
          {booking.origin} <span className="arrow" aria-hidden="true">→</span> {booking.destination}
        </h3>
        <dl className="ticket-grid">
          <div><dt>Date</dt><dd>{prettyDate(booking.date)}</dd></div>
          <div><dt>Passengers</dt><dd>{booking.passengers}</dd></div>
          <div><dt>Passenger</dt><dd>{booking.passengerName}</dd></div>
          <div><dt>Boards at</dt><dd>{booking.origin}</dd></div>
        </dl>
      </div>
      <div className="ticket-perf" aria-hidden="true" />
      <div className="ticket-stub">
        <div className="ticket-qr"><QRCodeSVG value={qr} size={176} /></div>
        <div className="ticket-code">
          <span className="stamp">Prototype</span>
          <span className="ref">{booking.reference}</span>
          <p>Show this code, or read the reference aloud. Amount{" "}
            {naira(booking.total)} ({naira(booking.fare)} × {booking.passengers} + {naira(booking.fee)} fee).</p>
        </div>
      </div>
      {onCancel && status === "pending" && (
        <div className="ticket-actions">
          <button className="btn btn-ghost btn-sm" onClick={() => onCancel(booking.reference)}>
            Cancel this prototype booking
          </button>
        </div>
      )}
    </article>
  );
}
