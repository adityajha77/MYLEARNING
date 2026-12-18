"use client";

import { useEffect, useState } from "react";
import { CATEGORIES } from "@/content/categories";

// The headline with two words that change together, each marked in pencil yellow.
// Each word sits in a slot as wide as its longest option, so the headline never
// reflows: only the words change. Screen readers get one plain sentence.

const SUBJECTS = CATEGORIES.map((c) => (c.side === "Frontend" || c.side === "Backend" ? c.side.toLowerCase() : c.side));
const VERBS = CATEGORIES.map((c) => c.verb);
const EVERY = 3200;

function Swap({ options, word, turn }: { options: string[]; word: string; turn: number }) {
  return (
    <span className="swap">
      {[...new Set(options)].map((o) => <span key={o} className="swap-ghost">{o}</span>)}
      <span key={turn} className="swap-word">{word}</span>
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
  const i = turn % CATEGORIES.length;
  return (
    <h1>
      <span className="sr">See how something works, then build it yourself: frontend, backend, Web3, AI/ML, DSA and DevOps.</span>
      <span aria-hidden="true">
        <span className="hero-line">See how <Swap options={SUBJECTS} word={SUBJECTS[i]} turn={turn} /> works,</span>{" "}
        <span className="hero-line">then <Swap options={VERBS} word={VERBS[i]} turn={turn} /> it yourself.</span>
      </span>
    </h1>
  );
}
