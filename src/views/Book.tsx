import { useState } from "react";
import { TicketCard } from "../components/TicketCard";
import { FEE, ORIGIN, ROUTES, routeById } from "../data/routes";
import { naira, prettyDate } from "../lib/format";
import type { Go } from "../lib/nav";
import { createBooking, todayISO } from "../services/booking";
import type { Booking } from "../types/booking";

export function Book({ routeId, go }: { routeId?: string; go: Go }) {
  const [step, setStep] = useState(1);
  const [destId, setDestId] = useState(routeId ?? "");
  const [date, setDate] = useState(todayISO());
  const [passengers, setPassengers] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [booking, setBooking] = useState<Booking | null>(null);
  const route = routeById(destId);
  const total = route ? route.fare * passengers + FEE : 0;

  function next() {
    setError("");
    if (step === 1) {
      if (!route) return setError("Choose your destination.");
      if (!date) return setError("Choose a travel date.");
      if (date < todayISO()) return setError("That date has passed. Pick a day ahead.");
    }
    if (step === 2) {
      if (name.trim().length < 2) return setError("Enter the passenger's full name.");
      if (phone.replace(/\D/g, "").length < 10)
        return setError("Enter a valid phone number.");
    }
    setStep(step + 1);
  }

  function confirm() {
    if (!route) return;
    setBooking(
      createBooking({
        routeId: route.id,
        origin: ORIGIN,
        destination: route.destination,
        date,
        passengers,
        passengerName: name.trim(),
        phone: phone.trim(),
        fare: route.fare,
        fee: FEE,
        total,
      }),
    );
    setStep(4);
  }

  return (
    <main className="wrap page narrow">
      <p className="eyebrow">Book a journey</p>
      <h1 className="page-title">Book a trip</h1>
      <p className="proto-banner">
        Prototype booking. This does not reserve a seat or take payment yet —
        it shows how booking will work.
      </p>
      <div className="book-progress">
        <p className="book-progress-label">
          Step {step} of 4 · {["Journey", "Passenger", "Review", "Done"][step - 1]}
        </p>
        <div className="book-track" aria-hidden="true">
          <div className="book-fill" style={{ width: `${step * 25}%` }} />
        </div>
        <ol className="book-step-names" aria-label="Booking steps">
          {["Journey", "Passenger", "Review", "Done"].map((label, i) => (
            <li key={label} className={step === i + 1 ? "on" : step > i + 1 ? "done" : ""}
              aria-current={step === i + 1 ? "step" : undefined}>
              {step > i + 1 ? "✓ " : ""}{label}
            </li>
          ))}
        </ol>
      </div>

      {step === 1 && (
        <section className="card form-card">
          <label className="field">
            <span>From</span>
            <input value={ORIGIN} readOnly />
          </label>
          <label className="field">
            <span>To</span>
            <select value={destId} onChange={(e) => setDestId(e.target.value)}>
              <option value="">Where are you going?</option>
              {ROUTES.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.destination} — {naira(r.fare)}
                </option>
              ))}
            </select>
          </label>
          <div className="form-row">
            <label className="field">
              <span>Date</span>
              <input
                type="date"
                value={date}
                min={todayISO()}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Passengers</span>
              <select
                value={passengers}
                onChange={(e) => setPassengers(Number(e.target.value))}
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {route && <FareSplit fare={route.fare} passengers={passengers} total={total} />}
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="btn btn-green" onClick={next}>
            Continue
          </button>
        </section>
      )}

      {step === 2 && (
        <section className="card form-card">
          <label className="field">
            <span>Passenger name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
              autoComplete="name"
            />
          </label>
          <label className="field">
            <span>Phone number</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0803 000 0000"
              inputMode="tel"
              autoComplete="tel"
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="row-actions sticky-action">
            <button className="btn btn-ghost" onClick={() => setStep(1)}>
              Back
            </button>
            <button className="btn btn-green" onClick={next}>
              Review booking
            </button>
          </div>
        </section>
      )}

      {step === 3 && route && (
        <section className="card form-card">
          <h2>Review your journey</h2>
          <dl className="review-list">
            <div><dt>Journey</dt><dd>{ORIGIN} to {route.destination}</dd></div>
            <div><dt>Date</dt><dd>{prettyDate(date)}</dd></div>
            <div><dt>Passengers</dt><dd>{passengers}</dd></div>
            <div><dt>Name</dt><dd>{name}</dd></div>
            <div><dt>Phone</dt><dd>{phone}</dd></div>
          </dl>
          <FareSplit fare={route.fare} passengers={passengers} total={total} />
          <p className="muted">
            Confirming creates a prototype record on this device only. No seat
            is reserved and no payment is taken.
          </p>
          <div className="row-actions sticky-action">
            <button className="btn btn-ghost" onClick={() => setStep(2)}>
              Back
            </button>
            <button className="btn btn-green" onClick={confirm}>
              Create prototype booking · {naira(total)}
            </button>
          </div>
        </section>
      )}

      {step === 4 && booking && (
        <section>
          <h2>Prototype booking created</h2>
          <p className="muted big">
            Reference {booking.reference}. This is not a confirmed ticket —
            when real booking opens, confirmation will come from Sanga's
            system, not this page.
          </p>
          <TicketCard booking={booking} />
          <div className="row-actions sticky-action">
            <button className="btn btn-green" onClick={() => go({ name: "tickets" })}>
              My tickets
            </button>
            <button className="btn btn-ghost" onClick={() => go({ name: "routes" })}>
              Explore routes
            </button>
          </div>
        </section>
      )}
    </main>
  );
}

function FareSplit({
  fare,
  passengers,
  total,
}: {
  fare: number;
  passengers: number;
  total: number;
}) {
  return (
    <dl className="fare-split">
      <div>
        <dt>
          Fare {naira(fare)} × {passengers}
        </dt>
        <dd>{naira(fare * passengers)}</dd>
      </div>
      <div>
        <dt>Sanga fee</dt>
        <dd>{naira(FEE)}</dd>
      </div>
      <div className="fare-total">
        <dt>Total</dt>
        <dd>{naira(total)}</dd>
      </div>
    </dl>
  );
}
