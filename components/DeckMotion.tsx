"use client";

import { useEffect } from "react";

// The deck's cards react to the pointer like prints pinned to a wall: a card leans
// toward the pointer while you move over it, and when you leave it is let go with
// the pointer's speed and eases home without bouncing.

type Card = { el: HTMLElement; x: number; y: number; r: number; vx: number; vy: number; vr: number; tx: number; ty: number; tr: number; held: boolean };

export function DeckMotion() {
  useEffect(() => {
    const deck = document.querySelector<HTMLElement>(".deck");
    if (!deck || matchMedia("(prefers-reduced-motion: reduce), (hover: none)").matches) return;
    const cards: Card[] = [...deck.querySelectorAll<HTMLElement>(".deck-card")].map((el) => ({ el, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0, tx: 0, ty: 0, tr: 0, held: false }));
    let raf = 0;
    let last = 0;
    const tick = (ms: number) => {
      const dt = Math.min(0.032, (ms - last) / 1000 || 0.016);
      last = ms;
      let moving = false;
      for (const c of cards) {
        // Held: a quick follow. Let go: a critically damped spring home.
        const k = c.held ? 90 : 60;
        const d = 2 * Math.sqrt(k);
        for (const [p, v, t] of [["x", "vx", "tx"], ["y", "vy", "ty"], ["r", "vr", "tr"]] as const) {
          c[v] += ((c[t] - c[p]) * k - c[v] * d) * dt;
          c[p] += c[v] * dt;
          if (Math.abs(c[t] - c[p]) > 0.05 || Math.abs(c[v]) > 0.05) moving = true;
          else c[p] = c[t];
        }
        c.el.style.translate = `${c.x.toFixed(2)}px ${c.y.toFixed(2)}px`;
        c.el.style.rotate = `${c.r.toFixed(2)}deg`;
      }
      raf = moving ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!raf) {
        last = performance.now();
        raf = requestAnimationFrame(tick);
      }
    };
    const off: (() => void)[] = [];
    for (const c of cards) {
      let cx = 0;
      let cy = 0;
      let lx = 0;
      let lt = 0;
      let sx = 0;
      const enter = (e: PointerEvent) => {
        if (e.pointerType !== "mouse") return;
        const r = c.el.getBoundingClientRect();
        cx = r.left + r.width / 2 - c.x;
        cy = r.top + r.height / 2 - c.y;
        lx = e.clientX;
        lt = e.timeStamp;
        sx = 0;
        c.held = true;
        c.ty = -18;
        wake();
      };
      const move = (e: PointerEvent) => {
        if (!c.held) return;
        const dtm = Math.max(8, e.timeStamp - lt) / 16.7;
        sx = sx * 0.5 + ((e.clientX - lx) / dtm) * 0.5;
        lx = e.clientX;
        lt = e.timeStamp;
        c.tx = (e.clientX - cx) * 0.22;
        c.ty = -18 + (e.clientY - cy) * 0.22;
        c.tr = Math.max(-9, Math.min(9, sx * 0.9));
        wake();
      };
      const leave = () => {
        if (!c.held) return;
        c.held = false;
        c.vx += sx * 24;
        c.vr += sx * 20;
        c.tx = c.ty = c.tr = 0;
        wake();
      };
      c.el.addEventListener("pointerenter", enter);
      c.el.addEventListener("pointermove", move);
      c.el.addEventListener("pointerleave", leave);
      off.push(() => {
        c.el.removeEventListener("pointerenter", enter);
        c.el.removeEventListener("pointermove", move);
        c.el.removeEventListener("pointerleave", leave);
      });
    }
    deck.dataset.live = "";
    return () => {
      cancelAnimationFrame(raf);
      off.forEach((f) => f());
      delete deck.dataset.live;
    };
  }, []);
  return null;
}
