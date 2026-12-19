"use client";

import { useEffect, useRef } from "react";
import { SOLVED, STEP, blend, rig, walking } from "@/lib/man";
import { Graphite } from "./Graphite";

// On the homepage trail he walks from the first lesson to the newest one,
// dragging his pencil along the ground, and the line appears behind him.
// Then he turns and waves.

const WALK = 2600;

export function PencilLine({ children }: { children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const el = box.current!;
    const line = svg.current!;
    const man = el.querySelector<SVGSVGElement>(".trail-man");
    const first = el.querySelector<HTMLElement>(".trail-dot");
    if (!man || !first) return;
    const pose = rig(man);
    let from = 0;
    let to = 0;
    let stops: { li: HTMLElement; x: number }[] = [];
    const measure = () => {
      const r = el.getBoundingClientRect();
      const a = first.getBoundingClientRect();
      // Measure him where he stands, not where the walk has moved him to.
      const moved = man.style.transform;
      man.style.transform = "";
      const m = man.getBoundingClientRect();
      man.style.transform = moved;
      from = a.left + a.width / 2 - r.left;
      stops = [...el.querySelectorAll<HTMLElement>(".trail-dot")].map((d) => {
        const b = d.getBoundingClientRect();
        return { li: d.closest("li")!, x: b.left + b.width / 2 - r.left };
      });
      // His pencil point, standing: a little in front of his middle.
      to = m.left + m.width * 0.62 - r.left;
      const span = Math.max(1, to - from);
      line.style.left = `${from}px`;
      line.style.width = `${span}px`;
      // A hand-drawn wobble, in real pixels so the grain keeps its size.
      line.setAttribute("viewBox", `0 0 ${span.toFixed(0)} 22`);
      let d = "M2 11";
      for (let px = 40; px < span; px += 40) d += ` Q${(px - 20).toFixed(0)} ${(11 + Math.sin(px * 0.7) * 1.3).toFixed(1)} ${px.toFixed(0)} ${(11 + Math.sin(px * 1.3) * 0.8).toFixed(1)}`;
      d += ` L${(span - 2).toFixed(0)} 11`;
      for (const p of line.querySelectorAll("path")) p.setAttribute("d", d);
    };
    measure();
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const done = () => {
      el.dataset.drawn = "";
      for (const s of stops) s.li.setAttribute("data-reached", "");
      line.style.clipPath = "none";
      man.style.transform = "";
      pose(SOLVED.wave);
      man.classList.add("man-wave");
    };
    if (calm) return done();

    man.classList.remove("man-wave");
    pose(SOLVED.stand);
    man.style.transform = `translateX(${from - to}px)`;
    line.style.clipPath = "inset(0 100% 0 0)";
    let raf = 0;
    let start = 0;
    let now = SOLVED.stand;
    const unit = () => man.getBoundingClientRect().width / 220;
    const frame = (t: number) => {
      if (!start) start = t;
      const k = Math.min(1, (t - start) / WALK);
      const e = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2;
      const off = (from - to) * (1 - e);
      const span = to - from;
      man.style.transform = `translateX(${off.toFixed(1)}px)`;
      line.style.clipPath = `inset(0 ${Math.max(0, (1 - e) * 100).toFixed(2)}% 0 0)`;
      // Each milestone wakes up as his pencil reaches it.
      const tip = from + span * e;
      for (const s of stops) if (!s.li.hasAttribute("data-reached") && tip >= s.x - 4) s.li.setAttribute("data-reached", "");
      // Legs walk, arm keeps the point on the ground.
      const stride = (span * e * Math.PI) / (STEP * unit());
      const w = walking(stride);
      const speed = Math.min(1, Math.abs(k < 0.5 ? 4 * k : 4 * (1 - k)) * 1.4);
      const legs = { ...SOLVED.stand, bob: w.bob * speed, hipB: w.hipB * speed, kneeB: w.kneeB * speed, hipF: w.hipF * speed, kneeF: w.kneeF * speed, lean: 4 * speed };
      now = blend(now, legs, 0.35);
      pose(now);
      if (k < 1) raf = requestAnimationFrame(frame);
      else done();
    };
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      measure();
      man.style.transform = `translateX(${from - to}px)`;
      raf = requestAnimationFrame(frame);
    }, { threshold: 0.5 });
    io.observe(el);
    const size = new ResizeObserver(measure);
    size.observe(el);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      size.disconnect();
    };
  }, []);

  return (
    <div ref={box} className="trail-wrap">
      {children}
      <svg ref={svg} className="trail-line" viewBox="0 0 100 22" aria-hidden="true">
        <Graphite d="M0 11H100" scaling />
      </svg>
    </div>
  );
}
