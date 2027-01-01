import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

/**
 * GSAP ScrollTrigger: index rows rise once as they enter, restrained.
 * Skipped entirely under prefers-reduced-motion.
 */
export function useRowReveals(
  ref: RefObject<HTMLElement | null>,
  deps: unknown[],
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>(".index-row", el).forEach((row) => {
        gsap.fromTo(row,
          { y: 26, opacity: 0 },
          {
            y: 0, opacity: row.classList.contains("sold") ? 0.38 : 1,
            duration: 0.8, ease: "power3.out",
            scrollTrigger: { trigger: row, start: "top 92%", once: true },
          });
      });
    }, el);
    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
