"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { Tabs } from "radix-ui";
import { memo, useEffect, useRef, useState } from "react";
import type { Line, Range } from "@/lib/source";
import { KNOB, SPRING } from "@/lib/springs";
import { Gardener } from "./Gardener";
import { CheckIcon, CopyIcon } from "./Icons";

const ROW = 22;
const PAD = 64; // room above line 1 for the gardener

type Tab = "code" | "prompt";
type Props = { file: string; lines: Line[]; range: Range; source: string; prompt: string };

export const CodePanel = memo(function CodePanel({ file, lines, range, source, prompt }: Props) {
  const [tab, setTab] = useState<Tab>("code");
  const box = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  // Keep the explained lines in view, inside the panel only.
  const first = useRef(true);
  useEffect(() => {
    const el = box.current;
    if (!el || tab !== "code") return;
    const top = PAD + range.key * ROW - el.clientHeight * 0.5;
    el.scrollTo({ top, behavior: first.current || reduce ? "instant" : "smooth" });
    first.current = false;
  }, [range, reduce, tab]);

  return (
    <Tabs.Root value={tab} onValueChange={(v) => setTab(v as Tab)} className="panel">
      <div className="panel-bar">
        <Swipe tab={tab} onTurn={setTab} />
        <span className="panel-file">{tab === "code" ? file : "Paste into any coding AI"}</span>
        <CopyButton key={tab} text={tab === "code" ? source : prompt} label={tab === "code" ? "Copy code" : "Copy prompt"} />
      </div>

      <div className="panel-stack">
        <Tabs.Content value="code" forceMount className="panel-body" ref={box} tabIndex={0} aria-label={file}>
          <div className="code" style={{ height: lines.length * ROW + PAD + 20 }}>
            <motion.div className="ledge" initial={false} animate={{ y: PAD + (range.key + 1) * ROW - 2 }} transition={reduce ? { duration: 0 } : SPRING}>
              <Gardener className="ledge-gardener" pose="point" flip />
            </motion.div>
            <pre>
              <code>
                {lines.map((l, i) => (
                  <span key={i} className="row" data-on={(i >= range.from && i <= range.to) || undefined}>
                    {l.map((tok, j) => (
                      <span key={j} style={{ color: tok.color }}>{tok.text}</span>
                    ))}
                    {"\n"}
                  </span>
                ))}
              </code>
            </pre>
          </div>
        </Tabs.Content>
        <Tabs.Content value="prompt" forceMount className="panel-body" tabIndex={0} aria-label="AI prompt">
          <div className="prompt">{prompt}</div>
        </Tabs.Content>
      </div>
    </Tabs.Root>
  );
});

/** A two-way switch you can click, drag like a zip pull, or move with the arrow keys. */
function Swipe({ tab, onTurn }: { tab: Tab; onTurn: (t: Tab) => void }) {
  const list = useRef<HTMLDivElement>(null);
  const drag = useRef<{ at: number; from: number; moved: boolean } | null>(null);
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const left = useTransform(x, (v) => `${v * 100}%`);

  const settle = (to: Tab) => {
    animate(x, to === "code" ? 0 : 1, reduce ? { duration: 0 } : KNOB);
  };
  useEffect(() => settle(tab), [tab]);

  return (
    <Tabs.List
      ref={list}
      className="seg"
      aria-label="What to copy"
      onPointerDown={(e) => {
        drag.current = { at: e.clientX, from: x.get(), moved: false };
      }}
      onPointerMove={(e) => {
        const d = drag.current;
        if (!d || !list.current) return;
        const move = e.clientX - d.at;
        if (!d.moved && Math.abs(move) < 5) return;
        if (!d.moved) {
          list.current.setPointerCapture(e.pointerId);
          x.stop();
        }
        d.moved = true;
        x.set(Math.min(1, Math.max(0, d.from + move / (list.current.clientWidth / 2))));
      }}
      onPointerUp={() => {
        const d = drag.current;
        drag.current = null;
        if (!d?.moved) return;
        const to: Tab = x.get() > 0.5 ? "prompt" : "code";
        settle(to);
        onTurn(to);
      }}
      onPointerCancel={() => {
        drag.current = null;
        settle(tab);
      }}
    >
      <span className="seg-rail" aria-hidden="true"><motion.span className="seg-knob" style={{ x: left }} /></span>
      <Tabs.Trigger value="code" className="seg-item">Code</Tabs.Trigger>
      <Tabs.Trigger value="prompt" className="seg-item">AI prompt</Tabs.Trigger>
    </Tabs.List>
  );
}

function CopyButton({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"idle" | "done" | "failed">("idle");
  useEffect(() => {
    if (state === "idle") return;
    const id = setTimeout(() => setState("idle"), state === "done" ? 1800 : 4000);
    return () => clearTimeout(id);
  }, [state]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      setState("failed");
    }
  };
  return (
    <button type="button" className="btn btn-pencil btn-copy" onClick={copy}>
      {state === "done" ? <CheckIcon /> : <CopyIcon />}
      <span aria-live="polite">{state === "done" ? "Copied" : state === "failed" ? "Select and copy" : label}</span>
    </button>
  );
}
