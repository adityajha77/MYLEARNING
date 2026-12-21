"use client";

import { RadioGroup } from "radix-ui";
import { useState } from "react";
import type { MiniProps } from "@/components/demos";
import { Dial } from "@/components/Dial";
import { Flow } from "@/components/Flow";
import "./demo.css";

const JOBS = 8;
const EACH = 100; // ms of CPU work in one request

const MODES = [
  { id: "node", label: "Node, one process", lane: () => "Your app", how: "One process, one thread", note: "Every request waits for the one before it. Add cores and nothing changes: the new ones sit idle." },
  { id: "cluster", label: "Node cluster", lane: (i: number) => `Worker ${i + 1}`, how: "One process per core, separate memory", note: "The primary hands each request to a worker. Every worker is a full copy of the app, so memory use grows with the cores." },
  { id: "threads", label: "Go or Rust", lane: (i: number) => `Thread ${i + 1}`, how: "One process, many threads, shared memory", note: "One program spreads its work over every core. The threads share memory, so there is no second copy of the app." },
];

export function ScalingDemo() {
  const [mode, setMode] = useState("node");
  const [cores, setCores] = useState(8);
  const [run, setRun] = useState(0);
  const m = MODES.find((x) => x.id === mode)!;
  const used = mode === "node" ? 1 : cores;
  const time = Math.ceil(JOBS / used) * EACH;
  // A changed setting shows its result at once. Only the button plays it.
  const change = (f: () => void) => { f(); setRun(0); };

  return (
    <>
      <div className="stage vs">
        <div className="vs-top">
          <p className="vs-time">Done in <Flow value={time} format={(v) => `${v} ms`} /></p>
          <p className="vs-how">{m.how}</p>
        </div>
        <ol className="vs-lanes" key={run} data-play={run > 0 || undefined} aria-label={`${JOBS} requests on ${cores} cores, ${used} in use`}>
          {Array.from({ length: cores }, (_, i) => (
            <li key={i} className="vs-lane" data-idle={i >= used || undefined}>
              <span>{i < used ? m.lane(i) : `Core ${i + 1}, idle`}</span>
              <span className="vs-track">
                {i < used && Array.from({ length: Math.ceil((JOBS - i) / used) }, (_, at) => (
                  <span key={at} className="vs-job" style={{ "--at": at } as React.CSSProperties}>{at * used + i + 1}</span>
                ))}
              </span>
            </li>
          ))}
        </ol>
        <p className="vs-note">{m.note}</p>
      </div>
      <div className="dials">
        <Dial label="CPU cores" value={cores} min={1} max={8} format={(v) => `${v}`} onChange={(v) => change(() => setCores(v))} />
        <RadioGroup.Root className="vs-row" value={mode} onValueChange={(v) => change(() => setMode(v))} aria-label="How the app runs">
          {MODES.map((x) => <RadioGroup.Item key={x.id} value={x.id} className="vs-chip">{x.label}</RadioGroup.Item>)}
        </RadioGroup.Root>
        <button type="button" className="vs-act" onClick={() => setRun((r) => r + 1)}>Send 8 requests</button>
      </div>
      <p className="read-note">A simplified model: each request needs {EACH} ms of CPU, and every language is given the same speed, so you only see the effect of the cores.</p>
    </>
  );
}

const NOTES = ["the first process is the primary", "one worker for each core", "worker 2 died, a new one takes over", "one port, shared by every worker"];

/** The primary and its workers, one change per step. */
export function ScalingMini({ step, run }: MiniProps) {
  const s = Math.max(0, step);
  return (
    <div className="stage stage-mini vs vs-mini" aria-hidden="true">
      <div className="vs-box" data-hot={s === 0 || undefined}>primary{s === 3 && " :3000"}</div>
      <div className="vs-kids" key={`${s}-${run}`} data-off={s === 0 || undefined}>
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="vs-box" data-hot={s === 1 || s === 3 || (s === 2 && n === 2) || undefined} style={{ "--i": n } as React.CSSProperties}>
            worker {s === 2 && n === 2 ? 5 : n}
          </div>
        ))}
      </div>
      <p>{NOTES[s]}</p>
    </div>
  );
}
