/** Critically damped: some weight, no overshoot. */
export const SPRING = { type: "spring", stiffness: 260, damping: 2 * Math.sqrt(260) } as const;
export const KNOB = { type: "spring", stiffness: 380, damping: 2 * Math.sqrt(380) } as const;
