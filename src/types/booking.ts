export type BookingStatus = "pending" | "confirmed" | "cancelled" | "expired";

export interface Booking {
  /** Locally generated prototype reference, e.g. SNG-XXXXXX. */
  reference: string;
  routeId: string;
  origin: string;
  destination: string;
  /** ISO date, yyyy-mm-dd. */
  date: string;
  passengers: number;
  passengerName: string;
  phone: string;
  /** Fare per passenger, naira. */
  fare: number;
  /** Sanga fee per transaction, naira. */
  fee: number;
  total: number;
  status: BookingStatus;
  /** Always true until a real backend confirms bookings. */
  prototype: true;
  createdAt: string;
}
