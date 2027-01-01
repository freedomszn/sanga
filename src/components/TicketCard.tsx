import { QRCodeSVG } from "qrcode.react";
import { naira, prettyDate } from "../lib/format";
import { displayStatus } from "../services/booking";
import type { Booking } from "../types/booking";

export function TicketCard({
  booking,
  onCancel,
}: {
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
    <article className="ticket card">
      <div className="ticket-main">
        <p className="ticket-proto">
          Prototype booking — not a confirmed ticket, no payment taken
        </p>
        <h3>
          {booking.origin} to {booking.destination}
        </h3>
        <dl className="ticket-grid">
          <div>
            <dt>Reference</dt>
            <dd>{booking.reference}</dd>
          </div>
          <div>
            <dt>Passenger</dt>
            <dd>{booking.passengerName}</dd>
          </div>
          <div>
            <dt>Date</dt>
            <dd>{prettyDate(booking.date)}</dd>
          </div>
          <div>
            <dt>Passengers</dt>
            <dd>{booking.passengers}</dd>
          </div>
          <div>
            <dt>Amount</dt>
            <dd>
              {naira(booking.total)} ({naira(booking.fare)} ×{" "}
              {booking.passengers} + {naira(booking.fee)} fee)
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>
              <span className={`status status-${status}`}>{status}</span>
            </dd>
          </div>
        </dl>
        {onCancel && status === "pending" && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => onCancel(booking.reference)}
          >
            Cancel this prototype booking
          </button>
        )}
      </div>
      <div className="ticket-qr">
        <QRCodeSVG value={qr} size={132} />
        <span>Prototype code</span>
      </div>
    </article>
  );
}
