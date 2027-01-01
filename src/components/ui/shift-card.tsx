import { useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";

/*
  Cult UI Shift Card (@cult-ui/shift-card), pulled via shadcn registry
  and adapted from Tailwind to Sanga CSS: the bottom panel shifts up on
  hover/focus to reveal detail. Used for the Company arms.
*/
export function ShiftCard({ className, top, middle, bottom }: {
  className?: string;
  top: ReactNode;
  middle: ReactNode;
  bottom: ReactNode;
}) {
  const [active, setActive] = useState(false);
  const reduce = useReducedMotion();
  return (
    <motion.div className={cn("shift-card", className)}
      tabIndex={0}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      initial={{ y: reduce ? 0 : 16, opacity: 0 }}
      whileInView={{ y: 0, opacity: 1 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: reduce ? 0 : 0.5, ease: [0.22, 1, 0.36, 1] }}>
      <div className="shift-card-top">{top}</div>
      <div className="shift-card-middle">{middle}</div>
      <motion.div className="shift-card-bottom"
        animate={{ height: active ? "auto" : 0, opacity: active ? 1 : 0 }}
        transition={{ duration: reduce ? 0 : 0.35, ease: [0.65, 0, 0.35, 1] }}>
        <AnimatePresence>{active && <div>{bottom}</div>}</AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
