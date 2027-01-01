import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { tap } from "../lib/motion";
import { FEE, ROUTES, type NextDeparture } from "../data/routes";
import { naira, pad2 } from "../lib/format";
import { Arrow } from "./Arrow";
import SplitFlapText from "./ui/SplitFlapText";
import Magnet from "./ui/Magnet";
import { MovingBorder } from "./ui/moving-border";

/** One rolling digit: a column of 0-9 translated to the live value. */
function Digit({ value }: { value: number }) {
  return (
    <span className="digit" aria-hidden="true">
      <span className="digit-col" style={{ transform: `translateY(-${value}em)` }}>
        {Array.from({ length: 10 }, (_, i) => (
          <span key={i}>{i}</span>
        ))}
      </span>
    </span>
  );
}

function Rolling({ text }: { text: string }) {
  return (
    <>
      {text.split("").map((c, i) =>
        /\d/.test(c) ? <Digit key={i} value={Number(c)} />
          : <span key={i}>{c}</span>,
      )}
    </>
  );
}

function useNow(): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  return now;
}

interface Props {
  next: NextDeparture;
  routeIdx: number;
  day: number;
  seats: number;
  onRoute: (i: number) => void;
  onDay: (d: number) => void;
  onSeats: (n: number) => void;
  onSearch: () => void;
}

/**
 * Warm-white hero: booking copy, one deep-green next-bus board, and
 * the white search card. Orange is reserved for Uyo, countdown and
 * the search action.
 */
export function Hero(p: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollY } = useScroll();
  /* Scroll-linked: the board drifts a touch slower than the page. */
  const boardY = useTransform(scrollY, [0, 600], [0, reduce ? 0 : 28]);
  const now = useNow();
  const { next } = p;

  let s = Math.max(0, Math.floor((next.when.getTime() - now) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60);
  const sec = s % 60;
  const parts: [string, string][] = [];
  if (d) parts.push([pad2(d), "d"]);
  parts.push([pad2(h), "h"], [pad2(m), "m"], [pad2(sec), "s"]);
  const spoken = parts.map(([v, u]) => `${Number(v)}${u}`).join(" ");

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const rise = el.querySelectorAll(".rise");
    const ctx = gsap.context(() => {
      gsap.fromTo(rise, { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.68, ease: "power3.out",
          stagger: 0.08 });
    }, el);
    const safety = setTimeout(
      () => gsap.set(rise, { opacity: 1, y: 0 }), 1800);
    return () => { clearTimeout(safety); ctx.revert(); };
  }, []);

  return (
    <div className="hero-band">
      <div className="hero" ref={rootRef}>
        <div className="hero-main">
          <div>
            <p className="eyebrow rise">Ibom City Bus · Uyo Main Terminal</p>
            <h1 className="rise">
              <span className="h-line">The bus,</span><span className="h-line">without the</span><span className="h-line"><span className="hl">terminal</span>.</span>
            </h1>
            <p className="hero-sub rise">
              Ibom City Bus departures from Uyo Main Terminal. Pick a
              destination, hold your space for 10 minutes, pay, and show
              your ticket at boarding. No account, no queue.
            </p>
          </div>
          <motion.aside className="next-board rise" aria-label="Next bus"
            style={{ y: boardY }}>
            <MovingBorder duration={11000} rx="14" ry="14" />
            <p className="next-board-label">Next departure</p>
            <div className="flap-wrap">
              <SplitFlapText
                words={[`${next.time} ${next.route.short.toUpperCase()}`,
                  "BOARDING SOON", `${next.left} SPACES LEFT`]}
                padTo={14} align="left" cycleDelay={3400}
                flipDuration={0.09} stagger={0.035} flipsPerChar={4}
                tileColor="#082a1c" textColor="#fdfbf7" tileRadius={5}
                gap={4} fontSize="clamp(17px, 2.2vw, 25px)" />
            </div>
            <p className="next-board-route">
              Uyo Main Terminal to {next.route.dest}
            </p>
            <div className="next-board-row">
              <span className="chip num">{next.left} spaces left</span>
              <span className="countdown num" role="timer"
                aria-label={`Departs in ${spoken}`}>
                {parts.map(([v, u], i) => (
                  <span key={u}>
                    <Rolling text={v} /><span className="unit">{u}</span>
                    {i < parts.length - 1 && <span> : </span>}
                  </span>
                ))}
              </span>
            </div>
            <p className="next-board-fare num">
              {naira(next.route.fare)} fare + {naira(FEE)} fee
            </p>
          </motion.aside>
        </div>

        <form className="search-card rise"
          onSubmit={(e) => { e.preventDefault(); p.onSearch(); }}>
          <div className="field">
            <label>From</label>
            <div className="static">Uyo Main Terminal</div>
          </div>
          <div className="field">
            <label htmlFor="dest">Destination</label>
            <select id="dest" value={p.routeIdx}
              onChange={(e) => p.onRoute(+e.target.value)}>
              {ROUTES.map((r, i) => (
                <option key={r.code} value={i}>
                  {r.dest} · {naira(r.fare)}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="day">Day</label>
            <select id="day" value={p.day}
              onChange={(e) => p.onDay(+e.target.value)}>
              <option value={0}>Today</option>
              <option value={1}>Tomorrow</option>
              <option value={2}>Day after tomorrow</option>
            </select>
          </div>
          <div className="field">
            <label htmlFor="seats">Spaces</label>
            <select id="seats" value={p.seats}
              onChange={(e) => p.onSeats(+e.target.value)}>
              {[1, 2, 3, 4].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "space" : "spaces"}
                </option>
              ))}
            </select>
          </div>
          <Magnet padding={50} magnetStrength={7} maxOffset={9}>
            <motion.button className="cta" type="submit"
              whileTap={reduce ? undefined : tap}>
              Search buses
              <span className="disc"><Arrow /></span>
            </motion.button>
          </Magnet>
        </form>
      </div>
    </div>
  );
}
