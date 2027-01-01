import { TerminalInformation } from "../components/TerminalInformation";
import { FEE } from "../data/routes";
import { naira } from "../lib/format";
import type { Go } from "../lib/nav";

const FAQ: [string, string][] = [
  [
    "How do I find my destination?",
    "Open Explore routes and search by destination or local government area. Every route shows its reference fare and where you board.",
  ],
  [
    "How much does my journey cost?",
    `The reference fare for your route, plus a ${naira(FEE)} Sanga fee per booking. Fares can change, so confirm at the terminal before you travel.`,
  ],
  [
    "Where do I board?",
    "At Uyo Main Terminal, Goodluck Jonathan Boulevard, Ikot Ekpe Offot, Uyo. The terminal section on this page links to Maps.",
  ],
  [
    "Can I change my booking?",
    "Real booking is not open yet, so there is no change policy to publish. Prototype bookings can be cancelled on the My tickets page.",
  ],
  [
    "What happens if I miss my journey?",
    "That policy is not confirmed yet. We will publish it here once the transport authority confirms it — we will not guess.",
  ],
  [
    "How do I contact support?",
    "A verified support contact is not published yet. Until then, ask at Uyo Main Terminal.",
  ],
];

export function TravelInformation({ go }: { go: Go }) {
  return (
    <main className="wrap page narrow">
      <p className="eyebrow">(travel information)</p>
      <h1 className="page-title">Before you travel</h1>
      <TerminalInformation go={go} />
      <section className="section">
        <h2>Good to know</h2>
        <ul className="info-list">
          <li>Arrive at the terminal early and confirm your fare before boarding.</li>
          <li>Keep your booking reference and phone handy.</li>
          <li>
            Booking on this site is a prototype for now: no seat is reserved
            and no payment is taken until real booking opens.
          </li>
          <li>
            Sanga does not show live departure times yet. Search checks route
            and fare information only.
          </li>
        </ul>
      </section>
      <section className="section">
        <h2>Questions and answers</h2>
        <div className="faq">
          {FAQ.map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>
    </main>
  );
}
