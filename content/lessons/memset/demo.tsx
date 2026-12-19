"use client";

import { RadioGroup } from "radix-ui";
import { useState } from "react";
import type { MiniProps } from "@/components/demos";
import "./demo.css";

/** The bytes you can pass to memset here, and what one int becomes. */
const BYTES = [
  { arg: "-1", hex: "FF", note: "Every bit set. As a signed int that is -1, the usual mark for not worked out yet." },
  { arg: "0", hex: "00", note: "Every bit clear. The usual reset for counts and sums." },
  { arg: "0x3f", hex: "3F", note: "About a billion. A safe infinity for min-cost DP: two of them added still fit in an int." },
  { arg: "1", hex: "01", note: "Not 1. Each of the four bytes is 1, so the int is 0x01010101. Use fill for this.", bad: true },
] as const;

const asInt = (hex: string) => new Int32Array(new Uint32Array([parseInt(hex.repeat(4), 16)]).buffer)[0];
const ROWS = 4;
const COLS = 6;

export function MemsetDemo() {
  const [pick, setPick] = useState<string>("-1");
  const b = BYTES.find((x) => x.arg === pick)!;
  const value = asInt(b.hex);
  const bad = "bad" in b;
  return (
    <>
      <div className="stage ms">
        <p className="ms-call">memset(dp, <b>{b.arg}</b>, sizeof dp);</p>
        <div className="ms-int" key={pick}>
          <span className="ms-bytes" aria-label={`The four bytes of one int: ${b.hex} ${b.hex} ${b.hex} ${b.hex}`}>
            {[0, 1, 2, 3].map((i) => <span key={i} className="ms-byte" style={{ "--i": i } as React.CSSProperties}>{b.hex}</span>)}
          </span>
          <span className="ms-eq">= {value.toLocaleString("en-US")}</span>
          <p className="ms-note" data-bad={bad || undefined}>{b.note}</p>
        </div>
        <div className="ms-grid" key={`g${pick}`} style={{ "--cols": COLS } as React.CSSProperties} aria-label={`int dp[${ROWS}][${COLS}], every cell ${value}`}>
          {Array.from({ length: ROWS * COLS }, (_, i) => (
            <span key={i} className="ms-cell" data-bad={bad || undefined} style={{ "--i": i } as React.CSSProperties}>{value}</span>
          ))}
        </div>
      </div>
      <div className="dials">
        <RadioGroup.Root className="ms-pick" value={pick} onValueChange={setPick} aria-label="Byte to fill with">
          {BYTES.map((x) => <RadioGroup.Item key={x.arg} value={x.arg} className="ms-chip">{x.arg}</RadioGroup.Item>)}
        </RadioGroup.Root>
      </div>
    </>
  );
}

const MINI = [
  { hex: "", line: "int dp[N][N];", note: "one line, any number of dimensions" },
  { hex: "FF", line: "= -1", note: "not worked out yet" },
  { hex: "3F", line: "= 1061109567", note: "a safe infinity" },
  { hex: "01", line: "= 16843009", note: "not 1: use fill" },
];

/** One card per step. */
export function MemsetMini({ step, run }: MiniProps) {
  const s = MINI[Math.max(0, step)];
  return (
    <div className="stage stage-mini ms-mini" aria-hidden="true" key={`${step}-${run}`}>
      {s.hex && (
        <span className="ms-bytes">
          {[0, 1, 2, 3].map((i) => <span key={i} className="ms-byte" style={{ "--i": i } as React.CSSProperties}>{s.hex}</span>)}
        </span>
      )}
      <p>{s.line}<small>{s.note}</small></p>
    </div>
  );
}
