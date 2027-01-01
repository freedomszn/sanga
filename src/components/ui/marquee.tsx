import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { cn } from "@/lib/utils";

/*
  Magic UI Marquee (@magicui/marquee), pulled via shadcn registry and
  adapted from Tailwind utilities to Sanga's hand-written CSS.
  Keyframes live in index.css (.marquee-track).
*/
interface MarqueeProps extends ComponentPropsWithoutRef<"div"> {
  className?: string;
  reverse?: boolean;
  pauseOnHover?: boolean;
  children: ReactNode;
  repeat?: number;
}

export function Marquee({
  className, reverse = false, pauseOnHover = false,
  children, repeat = 4, ...props
}: MarqueeProps) {
  const repeatCount = Math.max(0, Math.floor(repeat));
  return (
    <div {...props}
      className={cn("marquee", pauseOnHover && "marquee-pause", className)}>
      {Array.from({ length: repeatCount }, (_, i) => (
        <div key={i} aria-hidden={i > 0 || undefined}
          className={cn("marquee-track", reverse && "marquee-reverse")}>
          {children}
        </div>
      ))}
    </div>
  );
}
