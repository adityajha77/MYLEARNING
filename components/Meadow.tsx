"use client";

import { useEffect, useRef } from "react";
import type { Lesson } from "@/content/lessons/types";
import { makeGrass, windAt, type Pointer } from "@/lib/grass";
import { HALF_PENCIL, SOLVED, STEP, blend, rig, walking, type Pose } from "@/lib/man";
import { Gardener } from "./Gardener";
import { Bloom, Sprout } from "./Plants";

type Plant = Pick<Lesson, "slug" | "tag" | "bloom">;
/** How far he sinks when he lies down, in drawing units: his back ends up in the grass. */
const LIE_DROP = 32;

/**
 * The meadow at the foot of the first screen. One plant per published lesson,
 * one sprout per planned one. The gardener flies in on his pencil, lands beside
 * the newest plant, then walks to wherever you point.
 */
export function Meadow({ plants, sprouts }: { plants: Plant[]; sprouts: number }) {
  const root = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLCanvasElement>(null);
  const front = useRef<HTMLCanvasElement>(null);
  const walker = useRef<HTMLButtonElement>(null);
  const body = useRef<SVGSVGElement>(null);
  const hop = useRef(false);
  // Two quick taps: he gets on his pencil, flies off, and comes back a few seconds later.
  const away = useRef(false);
  const taps = useRef<number[]>([]);
  const hopWait = useRef(0);
  const scrawl = useRef<HTMLSpanElement>(null);
  const crumbs = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = root.current!;
    const man = body.current!;
    const pose = rig(man);
    const spot = walker.current!;
    const tall = el.clientHeight * 0.5;
    const g1 = makeGrass(back.current!, "back", tall, 11);
    const g2 = makeGrass(front.current!, "front", tall * 0.72, 5);
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const p: Pointer = { x: 0, y: 0, on: false };
    const swayers = [...el.querySelectorAll<HTMLElement>("[data-sway]")].map((n) => ({ n, stem: n.querySelector<HTMLElement>("[data-stem]")!, x: 0, bend: 0, vel: 0 }));
    // Sizes are read here and on resize only. Reading them in the loop forces a layout every frame.
    let wide = 0;
    let half = 0;
    let high = 0;
    const measure = () => {
      wide = el.clientWidth;
      half = spot.offsetWidth / 2;
      high = Math.min(620, el.offsetTop + el.clientHeight * 0.5);
      for (const s of swayers) s.x = s.n.offsetLeft + s.n.offsetWidth / 2;
    };
    measure();
    let free = false; // off the edge on purpose
    const clamp = (v: number) => (free ? v : Math.min(wide - half - 8, Math.max(half + 8, v)));
    const beside = (n: Element) => {
      const r = n.getBoundingClientRect();
      const c = r.left + r.width / 2 - el.getBoundingClientRect().left;
      const right = c + half * 1.6;
      return right < wide - half ? right : clamp(c - half * 1.6);
    };

    const first = el.querySelector("[data-plant]");
    const home = () => (first ? beside(first) : wide / 2);
    let x = home();
    let goal = x;
    let lookAt = x - 100;
    let v = 0;
    let stride = 0;
    let walk = 0; // 0 standing, 1 walking, blended
    let face = -1;
    let lift = 0;
    let vLift = 0;
    let landing = 0; // seconds left in the crouch
    let fly = still ? 1 : 0; // 0 in the air, 1 on the ground
    let tilt = 0;
    let lie = 0; // 0 up, 1 lying on his back asleep
    let leaving = false;
    let gone = 0; // seconds left before he flies back
    let now: Pose = SOLVED.ride;

    // When nobody points at the meadow for a while he finds something to do.
    type Kind = "sit" | "write" | "away" | "wave" | "stretch" | "visit";
    type Act = { kind: Kind; t: number; word: string; from: number; ink: number; out: boolean; to?: HTMLElement };
    const WORDS = ["hi", "O(n)", "git push", "<div>", "nice"];
    const KINDS: Kind[] = ["write", "sit", "visit", "wave", "away", "stretch", "write", "visit"];

    let act: Act | null = null;
    let lastKind: Kind | null = null;
    let calm = 0;
    // At night he sleeps on his pencil instead of finding things to do.
    let night = document.documentElement.dataset.theme === "dark";
    const theme = new MutationObserver(() => {
      night = document.documentElement.dataset.theme === "dark";
      if (night) stopAct();
      if (still) rest();
    });
    theme.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    let nextIn = 5 + Math.random() * 4;
    const word = scrawl.current!;
    const dust = crumbs.current!;
    const unit = () => (half * 2) / 220; // pixels per drawing unit
    /** Where the pencil's point (or eraser) is, in meadow pixels. */
    const end = (p: Pose, eraser: boolean) => {
      const k = eraser ? -HALF_PENCIL : HALF_PENCIL;
      const dx = p.px + Math.cos((p.pr * Math.PI) / 180) * k;
      return x + dx * unit() * Math.sign(face);
    };
    const stopAct = () => {
      if (!act) return;
      if (act.kind === "away") x = clamp(x);
      if (act.kind === "visit") act.to?.removeAttribute("data-picked");
      man.classList.remove("man-wave");
      word.style.opacity = "0";
      goal = clamp(act.kind === "away" ? home() : x);
      act = null;
      calm = 0;
      nextIn = 6 + Math.random() * 6;
    };
    const startAct = (pick?: Kind, text?: string) => {
      const pool = KINDS.filter((k) => k !== lastKind);
      const kind = pick ?? pool[Math.floor(Math.random() * pool.length)];
      lastKind = kind;
      act = { kind, t: 0, word: text ?? WORDS[Math.floor(Math.random() * WORDS.length)], from: x, ink: 0, out: false };
      if (kind === "write") {
        // Room to write to his right; if there isn't, step left first.
        word.textContent = act.word;
        word.style.clipPath = "inset(0 100% 0 0)";
        word.style.opacity = "1";
        // Room to write to his right; if there isn't, he starts further left.
        const tip = SOLVED.write.py + Math.sin((SOLVED.write.pr * Math.PI) / 180) * HALF_PENCIL;
        word.style.bottom = `${(20 + (10 - tip) * unit() - word.offsetHeight * 0.12).toFixed(1)}px`;
        const reach = end(SOLVED.write, false) - x;
        const room = word.offsetWidth + reach + 16;
        if (x + room > wide) goal = x = clamp(wide - room);
        act.from = x;
        lookAt = x + 200;
      }
      if (kind === "away") goal = wide + half * 2.4;
      if (kind === "visit") {
        // Any plant but the one he is standing by.
        const all = [...el.querySelectorAll<HTMLElement>("[data-plant]")].filter((n) => Math.abs(beside(n) - x) > 60);
        const to = all[Math.floor(Math.random() * all.length)];
        if (!to) return startAct("wave");
        act.to = to;
        goal = beside(to);
      }
      if (kind === "wave") man.classList.add("man-wave");
    };
    /** The pose he wants for the act he is doing, or null when it is over. */
    const acting = (dt: number): Pose | null => {
      if (!act) return null;
      const a = act;
      a.t += dt;
      const t = a.t;
      switch (a.kind) {
        case "wave":
          if (t > 2.8) return null;
          lookAt = x + (x < wide / 2 ? 200 : -200);
          return SOLVED.wave;
        case "stretch":
          return t > 2.6 ? null : t < 2.1 ? SOLVED.stretch : SOLVED.stand;
        case "sit": {
          if (t > 9) return null;
          if (t > 8.2) return SOLVED.stand;
          // A foot taps while he sits.
          const tap = Math.max(0, Math.sin(t * 7)) * 10 * (Math.sin(t * 0.9) > 0 ? 1 : 0);
          return { ...SOLVED.sit, kneeF: SOLVED.sit.kneeF - tap, head: SOLVED.sit.head + Math.sin(t * 0.6) * 5 };
        }
        case "visit": {
          const to = a.to!;
          if (!a.out) {
            if (Math.abs(goal - x) > 3 || walk > 0.05) return walk > 0.02 ? blend(SOLVED.stand, walking(stride), walk) : SOLVED.stand;
            a.out = true;
            a.t = 0;
            to.setAttribute("data-picked", "");
            const r = to.getBoundingClientRect();
            const c = r.left + r.width / 2 - el.getBoundingClientRect().left;
            lookAt = c;
          }
          return a.t > 5 ? null : a.t < 4.4 ? SOLVED.point : SOLVED.stand;
        }
        case "away":
          if (!a.out && x > wide + half * 2) {
            a.out = true;
            a.t = 0;
          }
          if (a.out && a.t > 2.4 && goal > wide) goal = home();
          if (a.out && goal <= wide && Math.abs(goal - x) < 3) return null;
          return walk > 0.02 ? blend(SOLVED.stand, walking(stride), walk) : SOLVED.stand;
        case "write": {
          const w = word.offsetWidth;
          const writeFor = 0.8 + a.word.length * 0.34;
          const left = parseFloat(word.style.left) || 0;
          // His legs keep stepping while his arms write or rub.
          const shuffle = (p: Pose, dx: number) => {
            stride += (Math.abs(dx) * Math.PI) / (STEP * unit());
            const l = walking(stride);
            const k = Math.min(1, Math.abs(dx) / Math.max(dt, 0.001) / 40);
            return { ...p, hipB: p.hipB + (l.hipB - p.hipB) * k, kneeB: p.kneeB + (l.kneeB - p.kneeB) * k, hipF: p.hipF + (l.hipF - p.hipF) * k, kneeF: p.kneeF + (l.kneeF - p.kneeF) * k };
          };
          if (t < 0.7) {
            word.style.left = `${end(now, false).toFixed(1)}px`;
            return SOLVED.write;
          }
          if (t < 0.7 + writeFor) {
            const k = (t - 0.7) / writeFor;
            const nx = a.from + w * k;
            const dx = nx - x;
            goal = x = nx;
            const wob = Math.sin(t * 24) * 5 + Math.sin(t * 9.5) * 4;
            const p = shuffle({ ...SOLVED.write, shF: SOLVED.write.shF + wob, elF: SOLVED.write.elF - wob * 0.5 }, dx);
            a.ink = Math.max(a.ink, end(p, false) - left);
            word.style.clipPath = `inset(-30% ${Math.max(0, w - a.ink).toFixed(1)}px -30% -10px)`;
            return p;
          }
          const look = 0.7 + writeFor;
          if (t < look + 1.5) {
            word.style.clipPath = "inset(-30% -10px -30% -10px)";
            a.from = x;
            return t < look + 0.5 ? SOLVED.write : SOLVED.stand;
          }
          const r0 = look + 1.5;
          // Pencil turned round, he backs along the word rubbing it out, right to left.
          if (t < r0 + 0.6) {
            const rest = end(SOLVED.erase, true) - x;
            goal = x = a.from + (left + w - rest - a.from) * Math.min(1, (t - r0) / 0.6);
            return SOLVED.erase;
          }
          const rubFor = 0.7 + w / 110;
          if (t < r0 + 0.6 + rubFor) {
            const k = (t - r0 - 0.6) / rubFor;
            const rub = Math.sin(t * 32) * 9;
            const rest = end(SOLVED.erase, true) - x;
            const nx = left + (w + 8) * (1 - k) - rest;
            const dx = nx - x;
            goal = x = nx;
            const p = shuffle({ ...SOLVED.erase, shF: SOLVED.erase.shF + rub, elF: SOLVED.erase.elF - rub * 0.4 }, dx);
            const cut = Math.max(0, Math.min(w, end(p, true) - left - 6));
            word.style.clipPath = `inset(-30% ${(w - cut).toFixed(1)}px -30% -10px)`;
            if (Math.random() < dt * 16) {
              const c = document.createElement("i");
              c.style.left = `${end(p, true).toFixed(1)}px`;
              c.style.bottom = word.style.bottom;
              c.style.setProperty("--dx", `${(Math.random() * 30 - 15).toFixed(0)}px`);
              dust.append(c);
              setTimeout(() => c.remove(), 1100);
            }
            return p;
          }
          word.style.opacity = "0";
          return t < r0 + 1.2 + rubFor ? SOLVED.stand : null;
        }
      }
    };

    // He is posed from code: each frame eases his joints toward the pose he wants.
    const show = (want: Pose, ease: number, atX: number, atY: number, turn: number) => {
      now = ease >= 1 ? want : blend(now, want, ease);
      pose(now);
      spot.style.transform = `translate(${(atX - half).toFixed(1)}px, ${(-atY).toFixed(1)}px)`;
      man.style.transform = `rotate(${turn.toFixed(2)}deg) scaleX(${face.toFixed(3)})`;
    };
    const rest = () => {
      g1.draw(0, 0, p);
      g2.draw(0, 0, p);
      if (night) {
        face = 1;
        spot.toggleAttribute("data-asleep", true);
        show(SOLVED.sleep, 1, x, -LIE_DROP * unit(), -90);
      } else {
        spot.removeAttribute("data-asleep");
        show(SOLVED.stand, 1, x, 0, 0);
      }
    };

    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      const real = Math.max(0, now - last) / 1000;
      const dt = Math.min(0.033, real);
      last = now;
      const t = now / 1000;
      g1.draw(t, dt, p);
      g2.draw(t, dt, p);
      for (const s of swayers) {
        const cx = s.x;
        let to = windAt(cx, t) * 0.7;
        if (p.on) to += Math.sign(cx - p.x || 1) * Math.exp(-((cx - p.x) ** 2) / 9000) * 0.1;
        s.vel += ((to - s.bend) * 60 - s.vel * 8) * dt;
        s.bend += s.vel * dt;
        s.stem.style.transform = `rotate(${s.bend.toFixed(4)}rad)`;
      }

      if (away.current && fly === 1 && !leaving) {
        away.current = false;
        stopAct();
        leaving = true;
        lift = vLift = landing = lie = 0;
        spot.removeAttribute("data-asleep");
        spot.style.pointerEvents = "none";
        g1.gust(x, 8);
        g2.gust(x, 10);
      }
      if (gone > 0) {
        gone -= Math.min(0.05, real);
        if (gone > 0) return;
        spot.style.visibility = "visible";
        face = -1;
      }
      if (leaving) {
        // The way in, run backwards: up off the ground and away to the top right.
        fly = Math.max(0, fly - Math.min(0.05, real) / 2.2);
        face = 1;
        const run = Math.min(wide * 0.75, 900);
        const e = (1 - Math.cos(Math.PI * fly)) / 2;
        const left = 1 - e;
        const ax = x + run * left;
        const ay = high * left * left * (1.15 - 0.15 * left) + 46 * Math.sin(e * Math.PI * 2.5) * left;
        tilt += (-16 * Math.sin(Math.PI * Math.min(1, fly * 1.4)) - tilt) * Math.min(1, real * 6);
        show(SOLVED.ride, Math.min(1, real * 10), ax, ay, tilt);
        spot.style.opacity = String(Math.min(1, fly * 6));
        if (fly === 0) {
          leaving = false;
          gone = 4 + Math.random();
          spot.style.visibility = "hidden";
        }
        return;
      }

      if (fly < 1) {
        // One smooth curve in from the top right, with a lazy loop of height on the way,
        // eased at both ends so he slows into the landing.
        fly = Math.min(1, fly + Math.min(0.05, real) / 2.7);
        const run = Math.min(wide * 0.75, 900);
        const at = (u: number) => {
          const e = (1 - Math.cos(Math.PI * u)) / 2;
          const left = 1 - e;
          return { x: x + run * left, y: high * left * left * (1.15 - 0.15 * left) + 46 * Math.sin(e * Math.PI * 2.5) * left };
        };
        const a = at(fly);
        const b = at(Math.min(1, fly + 0.015));
        // He faces left, so diving turns him anticlockwise. The tilt is eased too.
        const dive = (Math.atan2(a.y - b.y, Math.max(1.5, a.x - b.x)) * 180) / Math.PI;
        tilt += (-Math.max(-22, Math.min(30, dive * 0.7)) * Math.min(1, (1 - fly) * 5) - tilt) * Math.min(1, real * 9);
        show(SOLVED.ride, 1, a.x, a.y, tilt);
        spot.style.opacity = String(Math.min(1, fly * 6));
        if (fly === 1) {
          spot.style.opacity = "";
          spot.style.pointerEvents = "";
          landing = 0.42;
          g1.gust(x, 7);
          g2.gust(x, 9);
        }
        return;
      }

      calm += dt;
      if (!act && !night && calm > nextIn && landing <= 0 && lift <= 0 && Math.abs(goal - x) < 3 && walk < 0.05 && !document.hidden) startAct();
      free = act?.kind === "away";

      const gap = goal - x;
      const want = landing > 0 || Math.abs(gap) < 2 ? 0 : Math.sign(gap) * Math.min(210, Math.abs(gap) * 3.2 + 12);
      v += (want - v) * Math.min(1, dt * 9);
      x = clamp(x + v * dt);
      const moving = Math.abs(v) > 14;
      // One step covers STEP drawing units; the drawing is 220 units across.
      stride = moving || walk > 0.05 ? stride + (Math.abs(v) * dt * Math.PI) / ((STEP * half * 2) / 220) : 0;
      walk += ((moving ? 1 : 0) - walk) * Math.min(1, dt * 8);
      const dir = lie > 0.02 ? 1 : moving ? Math.sign(v) : lookAt < x ? -1 : 1;
      face += (dir - face) * Math.min(1, dt * 14);
      if (Math.abs(face) < 0.08) face = 0.08 * dir;

      if (hop.current && lift <= 0 && landing <= 0) vLift = 430;
      hop.current = false;
      if (lift > 0 || vLift > 0) {
        vLift -= 1300 * dt;
        lift = Math.max(0, lift + vLift * dt);
        if (lift === 0) {
          vLift = 0;
          landing = 0.24;
          g1.gust(x, 5);
          g2.gust(x, 6);
        }
      }
      landing = Math.max(0, landing - dt);
      const doing = landing > 0 || lift > 0 ? null : acting(dt);
      if (act && !doing) stopAct();
      const writing = act?.kind === "write";
      if (writing) {
        walk = 0;
        v = 0;
      }
      // At night, left alone, he lies down on his back. Point at the meadow and he gets up.
      const sleepy = night && !act && calm > 1.5 && walk < 0.05 && lift <= 0 && landing <= 0;
      lie += ((sleepy ? 1 : 0) - lie) * Math.min(1, dt * (sleepy ? 1.6 : 5));
      if (lie < 0.002) lie = 0;
      spot.toggleAttribute("data-asleep", lie > 0.85);
      const idle = lie > 0.3 ? SOLVED.sleep : SOLVED.stand;
      const target = doing ?? (landing > 0 ? SOLVED.land : lift > 0 ? SOLVED.jump : walk > 0.02 ? blend(idle, walking(stride), walk) : idle);
      if (lie > 0) {
        show(blend(target, SOLVED.sleep, lie), Math.min(1, dt * 8), x, -LIE_DROP * unit() * lie, -90 * lie);
        return;
      }
      show(target, Math.min(1, dt * (landing > 0 || lift > 0 ? 16 : writing ? 12 : act?.kind === "sit" ? 5 : 8)), x, lift, 0);
    };

    const track = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const target = e.target as Element;
      p.x = e.clientX - r.left;
      p.y = e.clientY - r.top;
      p.on = p.y > 0 && p.y < r.height && p.x > 0 && p.x < r.width;
      if (!p.on || fly < 1 || target.closest?.("[data-gardener]")) return;
      // You come first: whatever he was doing, he stops and comes over.
      calm = 0;
      if (act) stopAct();
      const plant = target.closest?.("[data-plant]");
      lookAt = p.x;
      const next = plant ? beside(plant) : clamp(p.x + (p.x < x ? 1 : -1) * half * 0.55);
      if (Math.abs(next - x) > 30) goal = next;
    };
    const focus = (e: FocusEvent) => {
      const plant = (e.target as Element).closest?.("[data-plant]");
      if (!plant) return;
      calm = 0;
      stopAct();
      goal = beside(plant);
      lookAt = goal - 100;
      if (still) {
        x = goal;
        rest();
      }
    };

    const size = new ResizeObserver(() => {
      const before = wide;
      measure();
      g1.resize();
      g2.resize();
      if (wide !== before) x = goal = home();
      if (still) rest();
    });
    size.observe(el);
    let alive = true;
    const seen = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      if (e.isIntersecting && !still && alive) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    });
    // For trying each act by hand while developing.
    if (process.env.NODE_ENV !== "production") (window as unknown as Record<string, unknown>).__act = (k: Kind, w?: string) => (stopAct(), startAct(k, w));
    spot.style.visibility = "visible";
    seen.observe(el);
    if (still) rest();
    else {
      addEventListener("pointermove", track, { passive: true });
      addEventListener("pointerdown", track, { passive: true });
    }
    el.addEventListener("focusin", focus);
    // In the air he crosses the cards, so let clicks through until he lands.
    if (fly < 1) spot.style.pointerEvents = "none";
    return () => {
      alive = false;
      theme.disconnect();
      cancelAnimationFrame(raf);
      size.disconnect();
      seen.disconnect();
      removeEventListener("pointermove", track);
      removeEventListener("pointerdown", track);
      el.removeEventListener("focusin", focus);
    };
  }, []);

  return (
    <div ref={root} className="meadow">
      <canvas ref={back} className="meadow-grass" aria-hidden="true" />
      <div className="wrap meadow-bed">
        <div className="meadow-cols">
          {plants.map((l, i) => (
            <span key={l.slug} className="plant" style={{ "--i": i } as React.CSSProperties} data-plant data-sway>
              <Bloom kind={l.bloom} />
            </span>
          ))}
          {Array.from({ length: sprouts }, (_, i) => (
            <span key={i} className="sprout" data-sway style={{ "--i": i, "--bed": Math.floor(i / 2) } as React.CSSProperties}>
              <Sprout flip={i % 2 === 1} />
            </span>
          ))}
        </div>
      </div>
      <span ref={scrawl} className="scrawl" aria-hidden="true" />
      <button ref={walker} type="button" className="walker" style={{ visibility: "hidden" }} data-gardener aria-label="Make the gardener jump. Tap twice and he flies off" onClick={() => {
          // Wait a moment before jumping: a jump moves him, and a second tap would miss.
          const now = performance.now();
          taps.current = [...taps.current.filter((t) => now - t < 700), now];
          clearTimeout(hopWait.current);
          if (taps.current.length >= 2) {
            taps.current = [];
            away.current = true;
          } else hopWait.current = window.setTimeout(() => (hop.current = true), 280);
        }}>
        <Gardener ref={body} pose="ride" />
        <span className="zzz" aria-hidden="true"><i>z</i><i>z</i><i>z</i></span>
      </button>
      <span ref={crumbs} className="crumbs" aria-hidden="true" />
      <canvas ref={front} className="meadow-grass meadow-front" aria-hidden="true" />
      <span className="flies" aria-hidden="true">
        {Array.from({ length: 9 }, (_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}
      </span>
    </div>
  );
}
