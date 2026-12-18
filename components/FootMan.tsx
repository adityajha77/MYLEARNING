"use client";

import { useEffect, useRef } from "react";
import { SOLVED, blend, rig, type Pose } from "@/lib/man";
import { Gardener } from "./Gardener";

// The man beside the wordmark at the foot of every page. He does not stand still:
// every few seconds he picks something to do, and he says hi when he waves.

type Act = { pose: Pose; for: number; wobble?: number; hi?: boolean };
const ACTS: Act[] = [
  { pose: SOLVED.wave, for: 2.6, hi: true },
  { pose: SOLVED.sit, for: 5 },
  { pose: SOLVED.stretch, for: 2.2 },
  { pose: SOLVED.write, for: 3, wobble: 6 },
  { pose: SOLVED.point, for: 2.4 },
  { pose: SOLVED.wave, for: 2.6, hi: true },
];

export function FootMan() {
  const box = useRef<HTMLSpanElement>(null);
  const man = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = box.current!;
    const pose = rig(man.current!);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let now: Pose = SOLVED.wave;
    let act: Act | null = ACTS[0];
    let t = 0;
    let wait = 0;
    let last = performance.now();
    let prev = 0;
    let raf = 0;
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      t += dt;
      if (act && t > act.for) {
        act = null;
        t = 0;
        wait = 1.5 + Math.random() * 2.5;
      } else if (!act && t > wait) {
        let i = Math.floor(Math.random() * ACTS.length);
        if (i === prev) i = (i + 1) % ACTS.length;
        prev = i;
        act = ACTS[i];
        t = 0;
      }
      el.toggleAttribute("data-hi", !!act?.hi);
      const want = act?.pose ?? SOLVED.stand;
      const w = act?.wobble ? Math.sin(ms / 40) * act.wobble + Math.sin(ms / 95) * act.wobble * 0.6 : 0;
      const wave = act?.hi ? Math.sin(ms / 140) * 14 : 0;
      now = blend(now, { ...want, shF: want.shF + w, elB: want.elB + wave }, Math.min(1, dt * (act?.pose === SOLVED.sit ? 5 : 8)));
      pose(now);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return (
    <span ref={box} className="foot-man" data-hi="">
      <span className="foot-hi">Say hi</span>
      <Gardener ref={man} pose="wave" />
    </span>
  );
}
