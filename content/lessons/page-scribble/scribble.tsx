"use client";

import { useRef } from "react";

// One long zigzag. Its passes overlap once the line is thick.
export const ZIGZAG = `
  M -80 140 C 60 40, 200 -40, 300 -90
  C 180 120, 40 300, -90 440 C 120 300, 380 90, 600 -80
  C 420 180, 170 470, -70 740 C 200 560, 560 230, 880 -70
  C 640 300, 280 700, 30 1080 C 320 820, 720 420, 1090 100
  C 840 460, 500 840, 300 1090 C 560 900, 860 620, 1090 420
  C 920 660, 740 900, 620 1090 C 800 980, 960 860, 1090 760`;

export const COVER = 850; // ms until the screen is covered
export const HOLD = 150; // ms it stays covered
export const WIPE = 1050; // ms until the line is gone
export const TOTAL = COVER + HOLD + WIPE;

const ease = (t: number) =>
  t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
const part = (ms: number, start: number, length: number) =>
  ease(Math.min(1, Math.max(0, (ms - start) / length)));

// Time goes in, one finished picture comes out.
export function drawAt(path: SVGPathElement, ms: number) {
  const length = path.getTotalLength() + 10;
  const cover = part(ms, 0, COVER);
  const wipe = part(ms, COVER + HOLD, WIPE);

  path.style.strokeDasharray = `${length}`;
  path.style.strokeDashoffset = `${length * (1 - cover - wipe)}`;
  path.style.strokeWidth = `${40 + 290 * (cover - wipe)}`;
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function play(path: SVGPathElement, from: number, to: number) {
  return new Promise<void>((done) => {
    const start = performance.now();
    const frame = (now: number) => {
      const ms = Math.min(to, from + Math.max(0, now - start));
      drawAt(path, ms);
      if (ms < to) requestAnimationFrame(frame);
      else done();
    };
    requestAnimationFrame(frame);
  });
}

// Render {scribble} once in your layout, then call go().
// swap() changes the page and resolves once the new one shows.
export function useScribble() {
  const path = useRef<SVGPathElement>(null);
  const busy = useRef(false);

  async function go(swap: () => void | Promise<void>) {
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches || !path.current) return swap();
    if (busy.current) return;
    busy.current = true;
    try {
      await play(path.current, 0, COVER);
      await Promise.race([swap(), wait(2500)]);
    } finally {
      await play(path.current, COVER, TOTAL);
      busy.current = false;
    }
  }

  return { go, scribble: <Scribble ref={path} /> };
}

export function Scribble(props: { ref: React.Ref<SVGPathElement> }) {
  return (
    <svg
      viewBox="0 0 1000 1000"
      preserveAspectRatio="none"
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        zIndex: 50,
        pointerEvents: "none",
      }}
    >
      <path
        ref={props.ref}
        d={ZIGZAG}
        fill="none"
        stroke="#f7c325"
        strokeWidth={0}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
