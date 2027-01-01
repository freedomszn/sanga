import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  FEE, ROUTES, nextDeparture, spaces,
  type Departure, type Ticket,
} from "../data/routes";
import { makeRef, naira } from "../lib/format";
import { Hero } from "../components/Hero";
import { DepartureRow } from "../components/DepartureRow";
import { TicketStub } from "../components/TicketStub";
import { Arrow } from "../components/Arrow";
import { useRowReveals } from "../hooks/useRowReveals";
import { Marquee } from "../components/ui/marquee";

interface Props {
  routeIdx: number;
  day: number;
  ticket: Ticket | null;
  onRoute: (i: number) => void;
  onDay: (d: number) => void;
  onTicket: (t: Ticket) => void;
  onWhatsAppBook: (msg: string) => void;
}

/** Count-up stat, restrained motion, once on view. */
function CountUp({ value, prefix = "", suffix = "" }: {
  value: number; prefix?: string; suffix?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setShown(value); return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      const start = performance.now();
      const tick = (t: number) => {
        const k = Math.min(1, (t - start) / 1100);
        setShown(Math.round(value * (1 - Math.pow(1 - k, 3))));
        if (k < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }, { threshold: 0.4 });
    io.observe(el);
    return () => io.disconnect();
  }, [value]);
  return (
    <span ref={ref} className="num">{prefix}{shown}{suffix}</span>
  );
}

const WHY: [string, string, string][] = [
  ["M12 3v3m0 12v3M5 8h14M5 16h14M7 8v8m10-8v8",
    "Held before you pay",
    "Your space is locked for 10 minutes while you pay. No racing " +
    "anyone at the terminal, no losing your bus mid-payment."],
  ["M4 7h16M4 12h16M4 17h10",
    "One clear price",
    "Fare and the ₦50 Sanga fee shown separately, total locked " +
    "before you pay. Nothing appears at the end."],
  ["M5 12h14m-6-6 6 6-6 6",
    "Book in plain words",
    "Prefer chat? Book on WhatsApp by saying where you are going. " +
    "Same hold, same ticket, same price."],
  ["M12 4a8 8 0 1 0 8 8M12 8v4l3 2",
    "No account needed",
    "Name and phone number is all it takes. Find your ticket again " +
    "any time with your booking reference."],
  ["M6 4h12v16H6zM9 8h6M9 12h6",
    "Ticket on your phone",
    "A QR ticket you show at boarding. A screenshot works, so a " +
    "flat battery plan is still a plan."],
  ["M4 18V8l8-4 8 4v10M9 18v-5h6v5",
    "Every route, one place",
    "UNIUYO, Eket, Oron, Ikot Ekpene, Abak and the full Ibom City " +
    "Bus network through Uyo Main Terminal."],
];

const FAQ: [string, string][] = [
  ["How does booking work?",
    "Search your destination and day, pick a departure, and your " +
    "space is held for 10 minutes. Add your name and phone, pay by " +
    "card or transfer, and your QR ticket is ready to show at boarding."],
  ["What is the ₦50 Sanga fee?",
    "It is our booking fee per transaction, shown separately from " +
    "the agency fare on every departure. The total you see before " +
    "paying is the total you pay."],
  ["Is my seat guaranteed?",
    "Your ticket guarantees space on the bus. A specific seat is " +
    "not promised until the agency confirms its seating rule, so " +
    "arrive a little early and board in order."],
  ["Can I book for someone else?",
    "Yes. Put their name and phone number on the ticket and send " +
    "them a screenshot. They show it at boarding."],
  ["What if I miss my bus?",
    "Find your ticket with your phone and reference, then book the " +
    "next departure. Holds that expire simply release the space, " +
    "so nothing is charged for a hold you did not pay for."],
];

export function Book(p: Props) {
  const [openIdx, setOpenIdx] = useState<number | null>(null);
  const [seats, setSeats] = useState(1);
  const [soldExtra, setSoldExtra] = useState<Record<string, number>>({});
  const [filter, setFilter] = useState("");
  const [faqOpen, setFaqOpen] = useState<number | null>(0);
  const [minute, setMinute] = useState(() => Math.floor(Date.now() / 60000));
  const rootRef = useRef<HTMLDivElement>(null);
  const stubRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const t = setInterval(
      () => setMinute(Math.floor(Date.now() / 60000)), 15000);
    return () => clearInterval(t);
  }, []);

  const route = ROUTES[p.routeIdx];
  const next = useMemo(
    () => nextDeparture(p.routeIdx), [p.routeIdx, minute]);

  const now = new Date();
  const departures: (Departure & { gone: boolean })[] =
    route.times.map((time, i) => {
      const [h, m] = time.split(":").map(Number);
      const when = new Date(now.getFullYear(), now.getMonth(),
        now.getDate() + p.day, h, m);
      return {
        time,
        gone: when <= now,
        left: Math.max(0,
          spaces(p.routeIdx, p.day, i) -
          (soldExtra[`${p.routeIdx}-${p.day}-${i}`] ?? 0)),
      };
    });

  useRowReveals(rootRef, [p.routeIdx, p.day, filter]);

  const dateLabel = new Date(Date.now() + p.day * 864e5).toLocaleDateString(
    "en-NG", { weekday: "long", day: "numeric", month: "long" });

  const scrollToBoard = () =>
    document.getElementById("departures")
      ?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });

  const pay = (i: number, method: "card" | "transfer",
    name: string, phone: string) => {
    const d = departures[i];
    p.onTicket({
      dest: route.dest, time: d.time, fare: route.fare * seats,
      total: route.fare * seats + FEE,
      name: name.trim(), phone: phone.trim(),
      bookingRef: makeRef("SNG-"), ticketRef: makeRef("TKT-"), method,
    });
    setSoldExtra((s) => ({
      ...s, [`${p.routeIdx}-${p.day}-${i}`]:
        (s[`${p.routeIdx}-${p.day}-${i}`] ?? 0) + seats,
    }));
    setOpenIdx(null);
    setTimeout(() => stubRef.current
      ?.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
  };

  const shownRoutes = ROUTES
    .map((r, i) => ({ r, i }))
    .filter(({ r }) =>
      r.dest.toLowerCase().includes(filter.trim().toLowerCase()));

  return (
    <div ref={rootRef}>
      <Hero next={next} routeIdx={p.routeIdx} day={p.day} seats={seats}
        onRoute={(i) => { p.onRoute(i); setOpenIdx(null); }}
        onDay={(d) => { p.onDay(d); setOpenIdx(null); }}
        onSeats={setSeats} onSearch={scrollToBoard} />

      <div className="route-strip" aria-label="Routes and fares">
        <Marquee pauseOnHover repeat={3}>
          {ROUTES.map((r) => (
            <span className="strip-item num" key={r.code}>
              Uyo to {r.short}<b>{naira(r.fare)}</b>
              <i aria-hidden="true" />
            </span>
          ))}
        </Marquee>
      </div>

      <section>
        <div className="wrap">
          <div className="stats">
            <div className="stat reveal">
              <div className="v"><CountUp value={32} /></div>
              <p className="k">routes through Uyo Main Terminal</p>
            </div>
            <div className="stat reveal">
              <div className="v"><CountUp value={7} /></div>
              <p className="k">days ahead you can book</p>
            </div>
            <div className="stat reveal">
              <div className="v"><CountUp value={10} />
                <span className="accent"> min</span></div>
              <p className="k">your space stays held while you pay</p>
            </div>
            <div className="stat reveal">
              <div className="v">₦<CountUp value={50} /></div>
              <p className="k">flat Sanga fee, shown up front</p>
            </div>
          </div>
        </div>
      </section>

      <section className="band" id="departures">
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">Departures</p>
            <h2>Uyo to {route.short}</h2>
            <p className="sub num">
              {dateLabel} · Route {route.code} · {naira(route.fare)} fare
              + {naira(FEE)} fee per booking
            </p>
          </div>
          <div className="dep-list">
            {departures.map((d, i) => (
              <DepartureRow key={d.time} index={i} route={route}
                departure={d} gone={d.gone} seats={seats}
                open={openIdx === i}
                onToggle={() => setOpenIdx(openIdx === i ? null : i)}
                onPay={(m, n, ph) => pay(i, m, n, ph)}
                onWhatsApp={() =>
                  p.onWhatsAppBook(`I want to go to ${route.dest} at ${d.time}`)} />
            ))}
          </div>
          {!departures.some((d) => !d.gone && d.left >= seats) && (
            <p className="note">No space left for {seats}{" "}
              {seats === 1 ? "passenger" : "passengers"} on this day.
              Try the next day in the search above.</p>
          )}
          <div ref={stubRef}>
            {p.ticket && <TicketStub ticket={p.ticket} />}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">Routes</p>
            <h2>Where are you going?</h2>
            <p className="sub">Popular routes from Uyo Main Terminal.
              Tap one to see its departures.</p>
          </div>
          <div className="field route-filter">
            <label htmlFor="route-filter">Find a destination</label>
            <input id="route-filter" autoComplete="off"
              placeholder="Eket, Oron, Abak…"
              value={filter} onChange={(e) => setFilter(e.target.value)} />
          </div>
          <div className="route-index">
            {shownRoutes.map(({ r, i }) => (
              <button key={r.code} className="route-row reveal"
                onClick={() => { p.onRoute(i); setOpenIdx(null); scrollToBoard(); }}>
                <span className="route-idx num">{String(i + 1).padStart(2, "0")}</span>
                <span className="route-main">
                  <span className="dest">{r.dest}</span>
                  <span className="meta num">Route {r.code} · {r.times.length} departures · first {r.times[0]} · last {r.times[r.times.length - 1]}</span>
                </span>
                <span className="route-times num" aria-hidden="true">{r.times.join("  ")}</span>
                <span className="price num">{naira(r.fare + FEE)}</span>
                <span className="route-arrow"><Arrow /></span>
              </button>
            ))}
          </div>
          {shownRoutes.length === 0 && (
            <p className="note">No route to “{filter}” yet. Try UNIUYO,
              Eket, Oron, Ikot Ekpene or Abak.</p>
          )}
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">Why Sanga</p>
            <h2>Booking without the terminal stress</h2>
          </div>
          <div className="why-grid">
            {WHY.map(([, title, body], i) => (
              <div className="why-card reveal" key={title}>
                <p className="why-idx num">{String(i + 1).padStart(2, "0")}</p>
                <h3>{title}</h3>
                <p>{body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section>
        <div className="wrap">
          <div className="head">
            <p className="eyebrow">Questions</p>
            <h2>Before you board</h2>
          </div>
          <div className="faq">
            {FAQ.map(([q, a], i) => (
              <div className={`faq-item${faqOpen === i ? " open" : ""}`}
                key={q}>
                <button className="faq-q" aria-expanded={faqOpen === i}
                  onClick={() => setFaqOpen(faqOpen === i ? null : i)}>
                  {q}
                  <span className="sign" aria-hidden="true">+</span>
                </button>
                <AnimatePresence initial={false}>
                  {faqOpen === i && (
                    <motion.div className="faq-a"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reduce ? 0 : 0.4,
                        ease: [0.65, 0, 0.35, 1] }}>
                      <p>{a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
