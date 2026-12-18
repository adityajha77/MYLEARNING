"use client";

import { Slider } from "radix-ui";
import { Flow } from "./Flow";

type Props = { label: string; value: number; min?: number; max: number; step?: number; format: (v: number) => string; onChange: (v: number) => void };

/** A labelled slider that carries its value on the thumb. */
export function Dial({ label, value, min = 0, max, step = 1, format, onChange }: Props) {
  return (
    <div className="dial">
      <span>{label}</span>
      <Slider.Root className="time" min={min} max={max} step={step} value={[value]} onValueChange={([v]) => onChange(v)}>
        <Slider.Track className="time-track"><Slider.Range className="time-range" /></Slider.Track>
        <Slider.Thumb className="time-thumb" aria-label={label} aria-valuetext={format(value)}>
          <Flow value={value} format={format} />
        </Slider.Thumb>
      </Slider.Root>
    </div>
  );
}
