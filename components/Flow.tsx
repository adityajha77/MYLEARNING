"use client";

import { AnimatePresence, motion, useReducedMotion, type Variants } from "motion/react";
import { useState } from "react";

// Blur digit roll (from myresources/taste-skill, MIT). Columns are keyed from the right.
const swap: Variants = {
  enter: (d: number) => ({ y: `${d * 0.42}em`, opacity: 0, filter: "blur(4px)" }),
  rest: { y: "0em", opacity: 1, filter: "blur(0px)" },
  leave: (d: number) => ({ y: `${-d * 0.42}em`, opacity: 0, filter: "blur(4px)" }),
};

export function Flow({ value, format = String }: { value: number; format?: (v: number) => string }) {
  const reduce = useReducedMotion();
  const [seen, setSeen] = useState({ value, dir: 1 });
  if (seen.value !== value) setSeen({ value, dir: value > seen.value ? 1 : -1 });
  const t = reduce ? { duration: 0 } : ({ type: "spring", duration: 0.28, bounce: 0.1 } as const);
  const chars = format(value).split("");
  return (
    <span className="flow" aria-hidden="true">
      {chars.map((ch, i) =>
        /\d/.test(ch) ? (
          <span key={`d${chars.length - i}`} className="flow-col">
            <AnimatePresence initial={false} custom={seen.dir}>
              <motion.span key={ch} custom={seen.dir} variants={swap} initial="enter" animate="rest" exit="leave" transition={t}>
                {ch}
              </motion.span>
            </AnimatePresence>
          </span>
        ) : (
          <span key={`s${chars.length - i}`} style={{ whiteSpace: "pre" }}>{ch}</span>
        ),
      )}
    </span>
  );
}
