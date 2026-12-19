"use client";

import { useState } from "react";
import type { MiniProps } from "@/components/demos";
import { Dial } from "@/components/Dial";
import "./demo.css";

const C = [1, 1, 2, 5, 14, 42, 132];

/** Every balanced string of n pairs, built the same way the recurrence counts them: ( inside ) after. */
function balanced(n: number): string[] {
  if (n === 0) return [""];
  const out: string[] = [];
  for (let i = 0; i < n; i++) for (const a of balanced(i)) for (const b of balanced(n - 1 - i)) out.push(`(${a})${b}`);
  return out;
}

export function CatalanDemo() {
  const [n, setN] = useState(4);
  const all = balanced(n);
  const terms = Array.from({ length: n }, (_, i) => [i, n - 1 - i]);
  return (
    <>
      <div className="stage cat">
        <div className="cat-top">
          <p className="cat-big">C({n}) = <b>{C[n]}</b></p>
          <p className="cat-sum">
            {n === 0 ? (
              "zero pairs: just the empty string"
            ) : (
              <>
                {terms.map(([a, b], k) => <span key={k}>{k > 0 && " + "}C({a})·C({b})</span>)}
                {" = "}
                <strong>{terms.map(([a, b]) => C[a] * C[b]).join(" + ")}</strong>
              </>
            )}
          </p>
        </div>
        <ol className="cat-seq" aria-label="The first Catalan numbers">
          {C.map((v, i) => <li key={i} data-on={i === n || undefined}><small>C({i})</small>{v}</li>)}
        </ol>
        <ul className="cat-list" key={n} aria-label={`All ${C[n]} balanced strings of ${n} pairs`}>
          {n === 0 ? (
            <li className="cat-empty">One string, and it is empty.</li>
          ) : (
            all.map((s, i) => (
              <li key={s} style={{ "--i": i } as React.CSSProperties}>
                <span>{s.slice(0, 1)}</span>{s.slice(1)}
              </li>
            ))
          )}
        </ul>
      </div>
      <div className="dials">
        <Dial label="Pairs" value={n} max={6} format={(v) => `${v}`} onChange={setN} />
      </div>
      <p className="cat-what">The same numbers count binary trees with n nodes, ways to cut a polygon with n + 2 sides into triangles, and mountain ranges of n strokes up and n down.</p>
    </>
  );
}

const MINI = [
  { line: <>C(0) = <b>1</b></>, note: "the empty string" },
  { line: <>( <b>i</b> ) <b>k-1-i</b></>, note: "inside times after, for every split" },
  { line: <>C(2n, n) / (n+1)</>, note: "the closed form, one factor at a time" },
  { line: <>mod 1e9+7</>, note: "when the count outgrows 64 bits" },
];

/** One card per step. */
export function CatalanMini({ step, run }: MiniProps) {
  const s = MINI[Math.max(0, step)];
  return (
    <div className="stage stage-mini cat-mini" aria-hidden="true">
      <p key={`${step}-${run}`}>{s.line}<small>{s.note}</small></p>
    </div>
  );
}
