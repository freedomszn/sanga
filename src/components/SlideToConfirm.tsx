import { useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Slide to confirm. Drag the knob to the end to confirm.
 * Release early and it springs back. Keyboard: focus, Enter or Space.
 * onConfirm returns false to reset (for example, a form error).
 */
export function SlideToConfirm({ label, doneLabel, disabled, onConfirm }: {
  label: string;
  doneLabel: string;
  disabled?: boolean;
  onConfirm: () => boolean;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [done, setDone] = useState(false);
  const reduce = useReducedMotion();
  const KNOB = 48;

  const confirm = () => {
    if (disabled || done) return;
    setProgress(1);
    if (onConfirm()) setDone(true);
    else setProgress(0);
  };

  const move = (clientX: number) => {
    const track = trackRef.current;
    if (!track) return;
    const rect = track.getBoundingClientRect();
    const max = rect.width - KNOB - 8;
    const x = Math.min(Math.max(clientX - rect.left - KNOB / 2 - 4, 0), max);
    setProgress(max > 0 ? x / max : 0);
  };

  return (
    <div ref={trackRef}
      className={`slide-confirm${done ? " done" : ""}${disabled ? " off" : ""}`}
      onPointerDown={(e) => {
        if (disabled || done) return;
        (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
        setDragging(true);
        move(e.clientX);
      }}
      onPointerMove={(e) => { if (dragging) move(e.clientX); }}
      onPointerUp={() => {
        if (!dragging) return;
        setDragging(false);
        if (progress >= 0.85) confirm();
        else setProgress(0);
      }}
      onPointerCancel={() => { setDragging(false); setProgress(0); }}>
      <div className="slide-fill" aria-hidden="true"
        style={{
          width: `calc(${progress} * (100% - ${KNOB + 8}px) + ${KNOB + 4}px)`,
          transition: dragging || reduce ? "none" : "width .45s var(--ease)",
        }} />
      <span className="slide-label" aria-hidden="true"
        style={{ opacity: done ? 1 : Math.max(0, 1 - progress * 1.6) }}>
        {done ? doneLabel : label}
      </span>
      <button type="button" className="slide-knob"
        aria-label={done ? doneLabel : `${label}. Slide, or press Enter.`}
        disabled={disabled || done}
        style={{
          transform: `translateX(calc(${progress} * (100cqw - ${KNOB + 8}px)))`,
          transition: dragging || reduce ? "none" : "transform .45s var(--ease)",
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            confirm();
          }
        }}
        onClick={(e) => e.preventDefault()}>
        <i className={done ? "ri-check-line" : "ri-arrow-right-line"}
          aria-hidden="true" />
      </button>
    </div>
  );
}
