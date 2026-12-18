"use client";

import { useEffect, useRef } from "react";
import { makeGrass, type Pointer } from "@/lib/grass";

/** A low band of grass: the line between what you see and how it works. */
export function GrassStrip() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const grass = makeGrass(canvas, "front", 58, 3);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const p: Pointer = { x: 0, y: 0, on: false };
    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      grass.draw(now / 1000, dt, p);
      raf = requestAnimationFrame(frame);
    };
    const move = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      p.x = e.clientX - r.left;
      p.y = e.clientY - r.top;
      p.on = p.y > -40 && p.y < r.height + 20;
    };
    const size = new ResizeObserver(() => {
      grass.resize();
      grass.draw(0, 0, p);
    });
    size.observe(canvas);
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !still) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    seen.observe(canvas);
    addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      size.disconnect();
      seen.disconnect();
      removeEventListener("pointermove", move);
    };
  }, []);
  return <canvas ref={ref} className="grass-strip" aria-hidden="true" />;
}
