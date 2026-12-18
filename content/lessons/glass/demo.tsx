"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { MiniProps } from "@/components/demos";
import { Dial } from "@/components/Dial";
import { Flow } from "@/components/Flow";
import "./glass.css";
import "./demo.css";

const TINT = [14, 32, 18];
const COLS = 72;
const vars = (v: Record<string, string | number>) => v as React.CSSProperties;
const channel = (c: number) => (c / 255 <= 0.04045 ? c / 255 / 12.92 : ((c / 255 + 0.055) / 1.055) ** 2.4);

/** Contrast of white text over the brightest spot behind the pane, after blur and tint. */
function weakest(px: ImageData, box: { x: number; y: number; w: number; h: number }, stageW: number, blur: number, tint: number) {
  const { width: W, height: H, data } = px;
  const scale = W / stageW;
  const r = Math.round(blur * scale);
  let max = 0;
  for (let y = Math.max(0, Math.floor(box.y * scale)); y < Math.min(H, (box.y + box.h) * scale); y++) {
    for (let x = Math.max(0, Math.floor(box.x * scale)); x < Math.min(W, (box.x + box.w) * scale); x++) {
      const sum = [0, 0, 0];
      let n = 0;
      for (let j = Math.max(0, y - r); j <= Math.min(H - 1, y + r); j++)
        for (let i = Math.max(0, x - r); i <= Math.min(W - 1, x + r); i++) {
          const k = (j * W + i) * 4;
          for (let c = 0; c < 3; c++) sum[c] += data[k + c];
          n++;
        }
      // The same sums as saturate(150%), then the tint on top.
      const [a, b, c] = sum.map((s) => s / n);
      const grey = 0.213 * a + 0.715 * b + 0.072 * c;
      const [R, G, B] = [a, b, c].map((v, i) => channel(Math.max(0, Math.min(255, grey + (v - grey) * 1.5)) * (1 - tint) + TINT[i] * tint));
      max = Math.max(max, 0.2126 * R + 0.7152 * G + 0.0722 * B);
    }
  }
  return 1.05 / (max + 0.05);
}

export function GlassDemo() {
  const [blur, setBlur] = useState(14);
  const [tint, setTint] = useState(60);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [ratio, setRatio] = useState(0);
  const stage = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const pixels = useRef<ImageData>(null);
  const grab = useRef<{ x: number; y: number } | null>(null);

  const measure = useCallback(() => {
    const s = stage.current?.getBoundingClientRect();
    const p = pane.current?.getBoundingClientRect();
    if (!s || !p || !pixels.current) return;
    setRatio(Math.round(weakest(pixels.current, { x: p.left - s.left, y: p.top - s.top, w: p.width, h: p.height }, s.width, blur, tint / 100) * 10) / 10);
  }, [blur, tint]);

  // A small copy of the photo, cropped the way the stage crops it.
  useEffect(() => {
    const el = stage.current!;
    const img = new Image();
    const sample = () => {
      if (!img.naturalWidth) return;
      const c = document.createElement("canvas");
      c.width = COLS;
      c.height = Math.round((COLS * el.clientHeight) / el.clientWidth);
      const g = c.getContext("2d", { willReadFrequently: true })!;
      const k = Math.max(c.width / img.naturalWidth, c.height / img.naturalHeight);
      const w = img.naturalWidth * k;
      const h = img.naturalHeight * k;
      g.drawImage(img, (c.width - w) / 2, (c.height - h) / 2, w, h);
      pixels.current = g.getImageData(0, 0, c.width, c.height);
      setPos((p) => ({ ...p }));
    };
    img.onload = sample;
    img.src = "/canopy.webp";
    const ro = new ResizeObserver(sample);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  useEffect(measure, [measure, pos]);

  const move = (x: number, y: number) => {
    const s = stage.current!;
    const p = pane.current!;
    const mx = (s.clientWidth - p.offsetWidth) / 2;
    const my = (s.clientHeight - p.offsetHeight) / 2;
    setPos({ x: Math.max(-mx, Math.min(mx, x)), y: Math.max(-my, Math.min(my, y)) });
  };
  const ok = ratio >= 4.5;

  return (
    <>
      <div className="stage canopy-stage" ref={stage}>
        <div
          ref={pane}
          className="glass pane"
          style={vars({ "--blur": `${blur}px`, "--tint": tint / 100, transform: `translate(${pos.x}px, ${pos.y}px)` })}
          tabIndex={0}
          role="group"
          aria-label="Glass pane. Drag it, or move it with the arrow keys."
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            grab.current = { x: e.clientX - pos.x, y: e.clientY - pos.y };
          }}
          onPointerMove={(e) => grab.current && move(e.clientX - grab.current.x, e.clientY - grab.current.y)}
          onPointerUp={() => (grab.current = null)}
          onPointerCancel={() => (grab.current = null)}
          onKeyDown={(e) => {
            const d = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
            if (!d) return;
            e.preventDefault();
            move(pos.x + d[0], pos.y + d[1]);
          }}
        >
          <p className="pane-place">Agumbe, Western Ghats</p>
          <p className="pane-temp">24°</p>
          <p>Light rain after four. The trail is open until six.</p>
        </div>
      </div>
      <div className="dials">
        <Dial label="Blur" value={blur} max={30} format={(v) => `${v} px`} onChange={setBlur} />
        <Dial label="Tint" value={tint} max={90} format={(v) => `${v}%`} onChange={setTint} />
        <output className="contrast" data-ok={ok} aria-label={`Weakest contrast ${ratio} to 1, ${ok ? "easy to read" : "too low"}`}>
          <span>Weakest contrast</span>
          <b><Flow value={ratio} format={(v) => `${v.toFixed(1)} : 1`} /></b>
          <span className="contrast-word">{ok ? "Readable" : "Raise the tint"}</span>
        </output>
      </div>
    </>
  );
}

/** Adds one layer per step. Before it plays it shows the finished pane. */
export function GlassMini({ step, run }: MiniProps) {
  const [on, setOn] = useState(step);
  useEffect(() => {
    if (!run) return;
    setOn(step - 1);
    const id = setTimeout(() => setOn(step), 260);
    return () => clearTimeout(id);
  }, [step, run]);
  return (
    <div className="stage stage-mini canopy-stage canopy-mini" data-on={on} aria-hidden="true">
      <div className="glass pane">
        <p className="pane-place">Agumbe, Western Ghats</p>
        <p className="pane-temp">24°</p>
        <p>Light rain after four.</p>
      </div>
    </div>
  );
}
