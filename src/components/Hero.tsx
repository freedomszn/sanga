import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { NextDeparture } from "../data/routes";
import { pad2 } from "../lib/format";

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
        /\d/.test(c) ? <Digit key={i} value={Number(c)} /> : <span key={i}>{c}</span>,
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

/**
 * Hero: the next departure is the one dominant thing, void around it.
 * GSAP words-rise once; countdown digits roll. Nothing else competes.
 */
export function Hero({ next }: { next: NextDeparture }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const now = useNow();

  let s = Math.max(0, Math.floor((next.when.getTime() - now) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60);
  const sec = s % 60;
  const parts: [string, string][] = [];
  if (d) parts.push([pad2(d), "d"]);
  parts.push([pad2(h), "h"], [pad2(m), "m"], [pad2(sec), "s"]);
  const spoken = parts.map(([v, u]) => `${Number(v)}${u}`).join(" ");

  const dayLabel = next.when.toLocaleDateString("en-NG", {
    weekday: "long", day: "numeric", month: "long",
  });

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const words = el.querySelectorAll("h1 span i");
    const quiet = el.querySelectorAll(".hero-label, .countdown, .hero-day");
    const ctx = gsap.context(() => {
      gsap.fromTo(words, { yPercent: 105 },
        { yPercent: 0, duration: 1, ease: "power4.out", stagger: 0.14 });
      gsap.fromTo(quiet, { opacity: 0, y: 14 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out",
          stagger: 0.12, delay: 0.35 });
    }, el);
    const safety = setTimeout(() => {
      gsap.set(words, { yPercent: 0 });
      gsap.set(quiet, { opacity: 1, y: 0 });
    }, 1800);
    return () => { clearTimeout(safety); ctx.revert(); };
  }, [next.time, next.route.short]);

  return (
    <div className="wrap hero" ref={rootRef}>
      <p className="hero-label">
        Next bus from Uyo Main Terminal · {next.left} spaces left · simulated
      </p>
      <h1>
        <span><i className="num">{next.time}</i></span>
        <span><i>{next.route.short}</i></span>
      </h1>
      <p className="countdown num" role="timer"
        aria-label={`Departs in ${spoken}`}>
        {parts.map(([v, u], i) => (
          <span key={u}>
            <Rolling text={v} /><span className="unit">{u}</span>
            {i < parts.length - 1 && <span className="sep">:</span>}
          </span>
        ))}
      </p>
      <p className="hero-day">{dayLabel} · Route {next.route.code}</p>
    </div>
  );
}
