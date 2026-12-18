"use client";

import { Slider, Switch } from "radix-ui";
import { useCallback, useEffect, useRef, useState } from "react";
import type { MiniProps } from "@/components/demos";
import { Flow } from "@/components/Flow";
import { PauseIcon, PlayIcon } from "@/components/Icons";
import { SWAP, Stage, other, type Page } from "@/components/Stage";
import { TOTAL } from "./scribble";

const seconds = (v: number) => `${(v / 1000).toFixed(2)} s`;
const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

// The stretch of the animation each step plays.
const PARTS = [[0, 330], [330, 620], [620, 850], [850, 1010], [1010, TOTAL]];

export function ScribbleMini({ step, run }: MiniProps) {
  const [ms, setMs] = useState(400);
  useEffect(() => {
    if (!run) return;
    const [a, b] = PARTS[step];
    if (calm()) return setMs(b === TOTAL ? 1560 : b);
    const length = Math.max(900, (b - a) * 2.4);
    const t0 = performance.now();
    let raf = requestAnimationFrame(function frame(now) {
      const t = Math.min(1, Math.max(0, now - t0) / length);
      setMs(a + (b - a) * t);
      if (t < 1) raf = requestAnimationFrame(frame);
    });
    return () => cancelAnimationFrame(raf);
  }, [step, run]);
  return <Stage ms={ms} mini />;
}

export function ScribbleDemo() {
  const [ms, setMs] = useState(0);
  const [from, setFrom] = useState<Page>("home");
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const clock = useRef(0);
  const raf = useRef(0);
  const pace = useRef(1);

  const show = useCallback((v: number) => {
    clock.current = v;
    setMs(v);
  }, []);
  const stop = () => {
    cancelAnimationFrame(raf.current);
    setPlaying(false);
  };
  const run = (start: number) => {
    cancelAnimationFrame(raf.current);
    if (calm()) return show(TOTAL);
    show(start);
    setPlaying(true);
    let last = performance.now();
    const frame = (now: number) => {
      const v = Math.min(TOTAL, clock.current + Math.max(0, now - last) * pace.current);
      last = now;
      show(v);
      if (v < TOTAL) raf.current = requestAnimationFrame(frame);
      else setPlaying(false);
    };
    raf.current = requestAnimationFrame(frame);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  // A new trip starts from whichever page is showing.
  const go = () => {
    if (clock.current >= SWAP) setFrom(other);
    run(0);
  };
  const toggle = () => {
    if (playing) return stop();
    if (clock.current > 0 && clock.current < TOTAL) return run(clock.current);
    go();
  };

  return (
    <>
      <Stage ms={ms} from={from} onGo={go} />
      <div className="controls">
        <button type="button" className="btn btn-ink btn-play" onClick={toggle}>
          {playing ? <PauseIcon /> : <PlayIcon />}
          {playing ? "Pause" : "Play"}
        </button>
        <Slider.Root
          className="time"
          max={TOTAL}
          step={10}
          value={[Math.round(ms / 10) * 10]}
          onValueChange={([v]) => {
            stop();
            show(v);
          }}
        >
          <Slider.Track className="time-track"><Slider.Range className="time-range" /></Slider.Track>
          <Slider.Thumb className="time-thumb" aria-label="Moment in the animation" aria-valuetext={seconds(ms)}>
            <Flow value={Math.round(ms / 50) * 50} format={seconds} />
          </Slider.Thumb>
        </Slider.Root>
        <label className="slow">
          Slow motion
          <Switch.Root
            className="switch"
            checked={slow}
            onCheckedChange={(v) => {
              setSlow(v);
              pace.current = v ? 0.2 : 1;
            }}
          >
            <Switch.Thumb className="switch-knob" />
          </Switch.Root>
        </label>
      </div>
    </>
  );
}
