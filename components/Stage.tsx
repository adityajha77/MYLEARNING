"use client";

import { useLayoutEffect, useRef } from "react";
import { COVER, HOLD, TOTAL, ZIGZAG, drawAt } from "@/content/lessons/page-scribble/scribble";

// A two-page bakery site in a window, with the lesson's own drawAt on top.
// Give it a moment in time and it shows that moment.

export type Page = "home" | "menu";
export const SWAP = COVER + HOLD / 2;
export const other = (p: Page): Page => (p === "home" ? "menu" : "home");

const LOAVES = [
  ["Country sourdough", "Fri to Sun", "$9"],
  ["Seeded rye", "Saturday", "$8"],
  ["Olive and thyme", "Sunday", "$10"],
];

export function Stage({ ms, from = "home", mini, onGo }: { ms: number; from?: Page; mini?: boolean; onGo?: () => void }) {
  const path = useRef<SVGPathElement>(null);
  useLayoutEffect(() => {
    if (path.current) drawAt(path.current, ms);
  }, [ms]);

  const page = ms < SWAP ? from : other(from);
  const go = (label: string) =>
    mini ? (
      <span className="stage-link">{label}</span>
    ) : (
      <button type="button" className="stage-link" onClick={onGo} disabled={ms > 0 && ms < TOTAL}>
        {label}
      </button>
    );

  return (
    <div className={`stage ${mini ? "stage-mini" : ""}`} aria-hidden={mini || undefined}>
      <div className="stage-page" data-page={page}>
        <strong className="stage-brand">Nora’s bakery</strong>
        {page === "home" ? (
          <div className="stage-home">
            <p className="stage-title">Bread worth getting up for</p>
            <p>Baked at five, gone by noon.</p>
            {go("See this week’s loaves")}
          </div>
        ) : (
          <div className="stage-menu">
            <p className="stage-title">This week’s loaves</p>
            <ul>
              {LOAVES.map(([n, d, p]) => (
                <li key={n}><span>{n}</span><span>{d}</span><b>{p}</b></li>
              ))}
            </ul>
            {go("Back to the front page")}
          </div>
        )}
      </div>
      <svg className="stage-ink" viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
        <path ref={path} d={ZIGZAG} fill="none" stroke="var(--pencil)" strokeWidth={0} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
