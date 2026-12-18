"use client";

import { RadioGroup } from "radix-ui";
import { useEffect, useState } from "react";
import type { MiniProps } from "@/components/demos";
import { Dial } from "@/components/Dial";
import "./brutal.css";
import "./demo.css";

const PAINTS = [
  ["Yellow", "#ffd23f"],
  ["Pink", "#ff8fab"],
  ["Blue", "#7b9bff"],
  ["Green", "#b6e35a"],
];
const vars = (v: Record<string, string>) => v as React.CSSProperties;

export function BrutalDemo() {
  const [line, setLine] = useState(2.4);
  const [drop, setDrop] = useState(4);
  const [corner, setCorner] = useState(14);
  const [paint, setPaint] = useState(PAINTS[0][1]);
  const [saved, setSaved] = useState(false);
  const shared = { "--line": `${line}px`, "--drop": `${drop}px` };

  return (
    <>
      <div className="stage jam">
        <article className="brutal jam-card" style={vars({ ...shared, "--corner": `${corner}px`, "--paint": paint })}>
          <p className="brutal jam-date" style={vars({ ...shared, "--corner": `${corner * 0.7}px`, "--paint": "#fffdf7" })}>Sat 19 Dec, 6 pm</p>
          <h2 className="brutal-title jam-title">Saturday code jam</h2>
          <p>Bring one broken thing. Leave with it fixed.</p>
          <button
            type="button"
            className="brutal brutal-button"
            style={vars({ ...shared, "--corner": `${corner * 0.7}px`, "--paint": saved ? "#b6e35a" : "#fffdf7" })}
            onClick={() => setSaved(!saved)}
          >
            {saved ? "Seat saved" : "Save my seat"}
          </button>
        </article>
      </div>
      <div className="dials">
        <Dial label="Line" value={line} max={6} step={0.2} format={(v) => `${v.toFixed(1)} px`} onChange={setLine} />
        <Dial label="Shadow" value={drop} max={14} format={(v) => `${v} px`} onChange={setDrop} />
        <Dial label="Corner" value={corner} max={32} format={(v) => `${v} px`} onChange={setCorner} />
        <RadioGroup.Root className="paints" value={paint} onValueChange={setPaint} aria-label="Card colour">
          {PAINTS.map(([name, hex]) => (
            <RadioGroup.Item key={hex} value={hex} aria-label={name} className="paint" style={{ background: hex }} />
          ))}
        </RadioGroup.Root>
      </div>
    </>
  );
}

/** Adds one rule per step. Before it plays it shows the finished card. */
export function BrutalMini({ step, run }: MiniProps) {
  const [on, setOn] = useState(step);
  useEffect(() => {
    if (!run) return;
    setOn(step - 1);
    const id = setTimeout(() => setOn(step), 260);
    return () => clearTimeout(id);
  }, [step, run]);
  return (
    <div className="stage stage-mini jam jam-mini" data-on={on} aria-hidden="true">
      <div className="brutal jam-card">
        <p className="brutal-title jam-title">Saturday code jam</p>
        <p>Bring one broken thing. Leave with it fixed.</p>
        <span className="brutal brutal-button">Save my seat</span>
      </div>
    </div>
  );
}
