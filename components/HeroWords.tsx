"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/content/categories";

// The headline with two words that change together, each marked in pencil yellow.
// Screen readers get one plain sentence.

const PAIRS = CATEGORIES.map((c) => [c.side === "Frontend" || c.side === "Backend" ? c.side.toLowerCase() : c.side, c.verb] as const);
const EVERY = 3200;

function Swap({ word, turn }: { word: string; turn: number }) {
  const box = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    box.current!.style.width = `${inner.current!.offsetWidth}px`;
  }, [word]);
  return (
    <span ref={box} className="swap">
      <span ref={inner} key={turn} className="swap-word">{word}</span>
    </span>
  );
}

/**
 * The words differ in length, so on a narrow screen a line can wrap for one pair
 * and not the next, and everything under the headline would jump. Measure the
 * tallest pair in a hidden copy and keep the headline at least that tall.
 */
function useSteadyHeight(h1: React.RefObject<HTMLHeadingElement | null>) {
  useEffect(() => {
    const el = h1.current!;
    const fit = () => {
      const copy = el.cloneNode(true) as HTMLElement;
      copy.style.cssText = `position:absolute;visibility:hidden;pointer-events:none;left:0;top:0;width:${el.clientWidth}px;min-height:0`;
      copy.removeAttribute("id");
      el.parentElement!.append(copy);
      const slots = copy.querySelectorAll<HTMLElement>(".swap");
      let tall = 0;
      for (const [a, b] of PAIRS) {
        slots[0].style.width = slots[1].style.width = "auto";
        slots[0].firstElementChild!.textContent = a;
        slots[1].firstElementChild!.textContent = b;
        tall = Math.max(tall, copy.offsetHeight);
      }
      copy.remove();
      el.style.minHeight = `${tall}px`;
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el.parentElement!);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, [h1]);
}

export function HeroWords() {
  const [turn, setTurn] = useState(0);
  const h1 = useRef<HTMLHeadingElement>(null);
  useSteadyHeight(h1);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") setTurn((t) => t + 1);
    }, EVERY);
    return () => clearInterval(id);
  }, []);
  const [word, verb] = PAIRS[turn % PAIRS.length];
  return (
    <h1 ref={h1}>
      <span className="sr">See how something works, then build it yourself: frontend, backend, Web3, AI/ML, DSA and DevOps.</span>
      <span aria-hidden="true">
        <span className="hero-line">See how <Swap word={word} turn={turn} /> works,</span>{" "}
        <span className="hero-line">then <Swap word={verb} turn={turn} /> it yourself.</span>
      </span>
    </h1>
  );
}
