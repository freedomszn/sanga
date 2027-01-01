import { useRef, type ReactNode } from "react";
import {
  motion, useAnimationFrame, useMotionTemplate, useMotionValue,
  useReducedMotion, useTransform,
} from "motion/react";

/*
  Aceternity Moving Border (@aceternity/moving-border), pulled via
  shadcn registry and adapted: Tailwind classes removed, the travelling
  light is restyled as a single orange route-node running the edge of
  the next-bus board. Static under prefers-reduced-motion.
*/
export function MovingBorder({ duration = 9000, rx = "18", ry = "18" }: {
  children?: ReactNode;
  duration?: number;
  rx?: string;
  ry?: string;
}) {
  const pathRef = useRef<SVGRectElement>(null);
  const progress = useMotionValue(0);
  const reduce = useReducedMotion();

  useAnimationFrame((time) => {
    const length = pathRef.current?.getTotalLength();
    if (length && !reduce) {
      progress.set((time * (length / duration)) % length);
    }
  });

  const x = useTransform(progress,
    (v) => pathRef.current?.getPointAtLength(v).x ?? 0);
  const y = useTransform(progress,
    (v) => pathRef.current?.getPointAtLength(v).y ?? 0);
  const transform = useMotionTemplate
    `translateX(${x}px) translateY(${y}px) translateX(-50%) translateY(-50%)`;

  return (
    <span className="moving-border" aria-hidden="true">
      <svg xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none"
        width="100%" height="100%">
        <rect fill="none" width="100%" height="100%" rx={rx} ry={ry}
          ref={pathRef} />
      </svg>
      <motion.span className="moving-border-dot" style={{ transform }} />
    </span>
  );
}
