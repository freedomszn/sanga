import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import type { NextDeparture } from "../data/routes";
import { pad2 } from "../lib/format";

function useCountdown(when: Date): string {
  const [, setTick] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setTick((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, []);
  let s = Math.max(0, Math.floor((when.getTime() - Date.now()) / 1000));
  const d = Math.floor(s / 86400); s %= 86400;
  const h = Math.floor(s / 3600); s %= 3600;
  const m = Math.floor(s / 60);
  const sec = s % 60;
  const parts: [string, string][] = [];
  if (d) parts.push([pad2(d), "d"]);
  parts.push([pad2(h), "h"], [pad2(m), "m"], [pad2(sec), "s"]);
  return parts.map(([v, u]) => `${v}|${u}`).join(":");
}

/** Hero: next departure only, void around it. GSAP words-rise, once. */
export function Hero({ next }: { next: NextDeparture }) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const countdown = useCountdown(next.when);

  useEffect(() => {
    const el = titleRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const targets = el.querySelectorAll("span i");
    const ctx = gsap.context(() => {
      gsap.fromTo(
        targets,
        { yPercent: 105 },
        { yPercent: 0, duration: 0.9, ease: "power4.out", stagger: 0.12 },
      );
    }, el);
    /* Safety: if rAF is throttled (headless, background tab), never
       leave the next departure hidden. */
    const safety = setTimeout(() => gsap.set(targets, { yPercent: 0 }), 1600);
    return () => { clearTimeout(safety); ctx.revert(); };
  }, [next.time, next.route.short]);

  return (
    <div className="wrap hero">
      <p className="hero-label">
        Next bus · {next.left} spaces left · simulated
      </p>
      <h1 ref={titleRef}>
        <span><i className="num">{next.time}</i></span>
        <span><i>{next.route.short}</i></span>
      </h1>
      <p className="countdown num">
        {countdown.split(":").map((part, i, arr) => {
          const [v, u] = part.split("|");
          return (
            <span key={u}>
              {v}<span className="unit">{u}</span>
              {i < arr.length - 1 && <span className="sep">:</span>}
            </span>
          );
        })}
      </p>
    </div>
  );
}
