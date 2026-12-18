// A pencil line: a soft smudge under it, the graphite itself, grain where the
// lead skipped, and a few spots rubbed lighter by the eraser.
// Drawn with layered strokes, not filters, so it stays cheap to paint.

type Props = { d: string; className?: string; scaling?: boolean };

export function Graphite({ d, className, scaling }: Props) {
  const v = scaling ? undefined : ("non-scaling-stroke" as const);
  return (
    <g className={`graphite ${className ?? ""}`} fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} pathLength={1} vectorEffect={v} className="gr-smudge" />
      <path d={d} pathLength={1} vectorEffect={v} className="gr-lead" />
      <path d={d} vectorEffect={v} className="gr-grain" />
      <path d={d} pathLength={1} vectorEffect={v} className="gr-rub" />
    </g>
  );
}
