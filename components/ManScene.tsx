"use client";

import { useEffect, useRef } from "react";
import type { Side } from "@/content/lessons/types";
import { SOLVED, blend, rig, solve, POSES, type Pose } from "@/lib/man";
import { category } from "@/content/categories";
import { Gardener } from "./Gardener";

// The pencil man at the foot of each category page, busy with that subject:
// painting a button, digging, drawing a tree, chaining blocks, stacking boxes.

// Backend: he pumps the pencil into the ground like a well handle, and each push
// stores another disk of data beside him.
const PUSH = solve({ ...POSES.stand, bob: 12, lean: 18, head: 14, hipB: -16, kneeB: 32, hipF: -32, kneeF: 38, shB: -64, elB: -24, shF: -58, elF: -30, pencil: { hand: "F", ground: true, rot: 90 } });
const PULL = solve({ ...POSES.stand, bob: -2, lean: 0, head: -6, shB: -40, elB: -70, shF: -92, elF: -44, pencil: { hand: "F", ground: true, rot: 90 } });
const LIFT_BOX = solve({ ...POSES.stretch, shB: 168, elB: -10 });

/** Each beat: the pose, how long he holds it, and how much his writing arm wobbles. */
type Beat = [Pose, number, number?];
const BEATS: Record<Side, Beat[]> = {
  Frontend: [[SOLVED.write, 2.6, 6], [SOLVED.stand, 1.4]],
  Backend: [[PULL, 0.5], [PUSH, 0.5], [PULL, 0.5], [PUSH, 0.5], [PULL, 0.5], [PUSH, 0.5], [SOLVED.stand, 1.6]],
  "AI/ML": [[SOLVED.point, 2.8], [SOLVED.stand, 1.2]],
  DSA: [[SOLVED.write, 3.2, 5], [SOLVED.stand, 1]],
  Web3: [[SOLVED.point, 1.4], [SOLVED.point, 1.4], [SOLVED.wave, 1.4]],
  DevOps: [[SOLVED.stand, 0.8], [LIFT_BOX, 1.2], [SOLVED.stand, 0.8], [LIFT_BOX, 1.2]],
};
const LOOP = (s: Side) => BEATS[s].reduce((t, b) => t + b[1], 0);

const ink = { fill: "none", stroke: "currentColor", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const PROPS: Record<Side, React.ReactNode> = {
  Frontend: (
    <g className="sc-paint">
      <rect x="10" y="40" width="120" height="44" rx="22" fill="#fff" {...{ stroke: "currentColor", strokeWidth: 3 }} />
      <rect x="10" y="40" width="120" height="44" rx="22" fill="#F7C325" className="sc-fill" />
      <rect x="10" y="40" width="120" height="44" rx="22" {...ink} />
      <path d="M44 62h52" {...ink} strokeWidth={5} className="sc-label" />
    </g>
  ),
  Backend: (
    <g className="sc-db">
      {[0, 1, 2].map((i) => (
        <g key={i} className="sc-disk" style={{ animationDelay: `${0.75 + i}s` }}>
          <path d={`M60 ${96 - i * 20}v14c0 6 14 10 30 10s30-4 30-10v-14`} fill={i === 2 ? "#F7C325" : "#fff"} stroke="currentColor" strokeWidth="3" />
          <ellipse cx="90" cy={96 - i * 20} rx="30" ry="9" fill={i === 2 ? "#F7C325" : "#fff"} stroke="currentColor" strokeWidth="3" />
        </g>
      ))}
    </g>
  ),
  "AI/ML": (
    <g className="sc-loss">
      <path d="M16 14v82h116" {...ink} />
      <path d="M24 24C40 70 56 78 76 84s34 6 50 6" {...ink} stroke="#0F5E63" strokeWidth={4} pathLength={1} className="sc-curve" />
      <circle cx="0" cy="0" r="6" fill="#F7C325" stroke="currentColor" strokeWidth="2.5" className="sc-ball" />
    </g>
  ),
  DSA: (
    <g className="sc-tree">
      <path d="M70 18L40 50M70 18l30 32M40 50L24 82M40 50l16 32M100 50l16 32" {...ink} className="sc-edges" pathLength={1} />
      {[[70, 18], [40, 50], [100, 50], [24, 82], [56, 82], [116, 82]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="9" fill={i === 0 ? "#F7C325" : "#fff"} stroke="currentColor" strokeWidth="3" className="sc-node" style={{ animationDelay: `${i * 0.35}s` }} />
      ))}
    </g>
  ),
  Web3: (
    <g className="sc-chain">
      {[0, 1, 2].map((i) => (
        <g key={i} className="sc-block" style={{ animationDelay: `${i * 0.9}s` }}>
          <rect x={8 + i * 44} y="62" width="34" height="34" rx="7" fill={i === 2 ? "#F7C325" : "#fff"} stroke="currentColor" strokeWidth="3" />
          {i > 0 && <path d={`M${i * 44 - 2} 79h10`} {...ink} />}
        </g>
      ))}
    </g>
  ),
  DevOps: (
    <g className="sc-stack">
      <rect x="20" y="84" width="46" height="28" rx="4" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <rect x="70" y="84" width="46" height="28" rx="4" fill="#fff" stroke="currentColor" strokeWidth="3" />
      <rect x="44" y="52" width="46" height="28" rx="4" fill="#F7C325" stroke="currentColor" strokeWidth="3" className="sc-box" />
    </g>
  ),
};

export function ManScene({ side }: { side: Side }) {
  const box = useRef<HTMLDivElement>(null);
  const man = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const pose = rig(man.current!);
    const beats = BEATS[side];
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return pose(beats[0][0]);
    let now: Pose = beats[0][0];
    let raf = 0;
    let last = performance.now();
    let t = 0;
    const frame = (ms: number) => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      t = (t + dt) % LOOP(side);
      let at = t;
      let i = 0;
      while (at > beats[i][1]) at -= beats[i++][1];
      const [want, , wob = 0] = beats[i];
      const w = wob ? Math.sin(ms / 40) * wob + Math.sin(ms / 95) * wob * 0.6 : 0;
      now = blend(now, { ...want, shF: want.shF + w }, Math.min(1, dt * 9));
      pose(now);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      box.current!.toggleAttribute("data-run", e.isIntersecting);
      if (e.isIntersecting) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    io.observe(box.current!);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [side]);

  return (
    <div ref={box} className={`scene scene-${category(side).href.slice(1)}`} aria-hidden="true" style={{ "--loop": `${LOOP(side)}s` } as React.CSSProperties}>
      <svg className="scene-props" viewBox="0 0 140 112">{PROPS[side]}</svg>
      <Gardener ref={man} pose="stand" />
    </div>
  );
}
