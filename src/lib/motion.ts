/**
 * Motion (motion.dev) shared transitions. One spring family for the
 * whole app so every surface moves like the same machine: firm,
 * quick to settle, no bounce for its own sake.
 */
export const springFirm = {
  type: "spring", stiffness: 320, damping: 34, mass: 0.9,
} as const;
export const springSoft = {
  type: "spring", stiffness: 210, damping: 28, mass: 1,
} as const;
export const tap = { scale: 0.97 } as const;
export const tapRow = { scale: 0.995 } as const;
