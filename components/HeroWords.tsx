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

export function HeroWords() {
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => {
      if (document.visibilityState === "visible") setTurn((t) => t + 1);
    }, EVERY);
    return () => clearInterval(id);
  }, []);
  const [word, verb] = PAIRS[turn % PAIRS.length];
  return (
    <h1>
      <span className="sr">See how something works, then build it yourself: frontend, backend, Web3, AI/ML, DSA and DevOps.</span>
      <span aria-hidden="true">
        <span className="hero-line">See how <Swap word={word} turn={turn} /> works,</span>{" "}
        <span className="hero-line">then <Swap word={verb} turn={turn} /> it yourself.</span>
      </span>
    </h1>
  );
}
