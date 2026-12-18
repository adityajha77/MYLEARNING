import type { BloomKind } from "@/content/lessons/types";

// Three garden flowers, flat colour with a dark line like the pencil man:
// a sunflower (page scribble), a tulip (neobrutalism) and a morning glory (glass).
// Petals sit in [data-petals] groups so night mode can close them.

const C = 60;
const Y = 50;
const ring = (n: number, from: number, turn = 0) => Array.from({ length: n }, (_, i) => (i * 360) / n + turn).map((a) => ({ a, from }));

/** Seeds in a sunflower spiral. */
const seeds = Array.from({ length: 46 }, (_, i) => {
  const r = 1.9 * Math.sqrt(i + 0.5);
  const t = i * 2.39996;
  return [C + Math.cos(t) * r, Y + Math.sin(t) * r] as const;
});

/** A five-lobed cup, seen from the front. */
const glory = (() => {
  let d = "";
  for (let i = 0; i < 5; i++) {
    const a0 = ((i * 72 - 90) * Math.PI) / 180;
    const a1 = (((i + 1) * 72 - 90) * Math.PI) / 180;
    const am = (a0 + a1) / 2;
    const p0 = [C + Math.cos(a0) * 24, Y + Math.sin(a0) * 24];
    const p1 = [C + Math.cos(a1) * 24, Y + Math.sin(a1) * 24];
    const c = [C + Math.cos(am) * 36, Y + Math.sin(am) * 36];
    d += `${i ? "" : `M${p0[0].toFixed(1)} ${p0[1].toFixed(1)}`}Q${c[0].toFixed(1)} ${c[1].toFixed(1)} ${p1[0].toFixed(1)} ${p1[1].toFixed(1)}`;
  }
  return d + "Z";
})();

const PETAL = "M0 0C-6.5-8-6-21 0-30 6-21 6.5-8 0 0Z";

const heads: Record<BloomKind, React.ReactNode> = {
  scribble: (
    <g stroke="#3a2a10" strokeWidth="1.8">
      <g data-petals>
        {ring(16, 13, 11).map(({ a }) => <path key={`b${a}`} d={PETAL} fill="#E9A40F" transform={`rotate(${a} ${C} ${Y}) translate(${C} ${Y - 13}) scale(1 1.05)`} />)}
        {ring(16, 13).map(({ a }) => <path key={a} d={PETAL} fill="#FFC928" transform={`rotate(${a} ${C} ${Y}) translate(${C} ${Y - 14})`} />)}
      </g>
      <circle cx={C} cy={Y} r="17" fill="#5B3A1E" />
      <circle cx={C} cy={Y} r="11.5" fill="#6E4624" stroke="none" />
      <g fill="#2E1D0E" stroke="none">{seeds.map(([x, y], i) => <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r="1.25" />)}</g>
    </g>
  ),
  block: (
    <g stroke="#4a1020" strokeWidth="2.2">
      <g data-petals>
        <path d="M60 72C42 68 37 42 45 22 51 33 56 40 60 44Z" fill="#C3324F" />
        <path d="M60 72C78 68 83 42 75 22 69 33 64 40 60 44Z" fill="#C3324F" />
        <path d="M47 46C47 28 55 15 60 10 65 15 73 28 73 46Z" fill="#D9425F" />
        <path d="M60 76C45 74 40 56 43 36 51 43 57 45 60 45 63 45 69 43 77 36 80 56 75 74 60 76Z" fill="#EE5A75" />
        <path d="M50 52C50 60 54 66 60 68" stroke="#FFA4B5" strokeWidth="3" />
      </g>
    </g>
  ),
  glass: (
    <g stroke="#1d3770" strokeWidth="2">
      <g data-petals>
        <path d={glory} fill="#4F7FE6" />
        {ring(5, 0, -90).map(({ a }) => <path key={a} d={`M${C} ${Y}L${C} ${Y - 30}`} transform={`rotate(${a + 90} ${C} ${Y})`} stroke="#A9C4FA" strokeWidth="3.5" />)}
        <circle cx={C} cy={Y} r="10" fill="#F4F7FF" stroke="#A9C4FA" />
        <circle cx={C} cy={Y} r="3.2" fill="#F7C325" stroke="none" />
      </g>
    </g>
  ),
};

export function Bloom({ kind }: { kind: BloomKind }) {
  return (
    <svg className="bloom" data-stem viewBox="0 0 120 200" aria-hidden="true" fill="none" strokeLinecap="round" strokeLinejoin="round" overflow="visible">
      <g>
        <path d="M60 200C56 160 66 120 60 52" stroke="#1d4a2a" strokeWidth="8" />
        <path d="M59 200C55 160 65 120 59 52" stroke="#5c9a4e" strokeWidth="4" />
        <path d="M61 138c10-20 26-24 38-22-4 16-20 26-38 22z" fill="#5c9a4e" stroke="#1d4a2a" strokeWidth="2.5" />
        <path d="M60 160c-9-18-24-22-36-19 4 14 18 24 36 19z" fill="#4a8542" stroke="#1d4a2a" strokeWidth="2.5" />
        <path d="M63 137c10-4 20-10 33-19M58 159c-9-4-18-9-31-16" stroke="#a9d07f" strokeWidth="1.5" />
        {heads[kind]}
      </g>
    </svg>
  );
}

export function Sprout({ flip }: { flip?: boolean }) {
  return (
    <svg data-stem viewBox="0 0 60 90" aria-hidden="true" fill="#6fa64e" stroke="#1d4a2a" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round" overflow="visible">
      <g>
        <g transform={flip ? "translate(60 0) scale(-1 1)" : undefined}>
          <path d="M30 90c-1-24 1-40 0-58" fill="none" strokeWidth="5" />
          <path d="M30 90c-1-24 1-40 0-58" fill="none" stroke="#6fa64e" strokeWidth="2" />
          <path d="M30 34C26 16 12 10 3 13c2 14 12 23 27 21z" />
          <path d="M30 40c2-15 13-22 24-20 0 12-10 22-24 20z" fill="#9ac868" />
          <path d="M28 32c-5-7-12-12-21-16M33 38c5-6 11-11 18-15" fill="none" stroke="#d3ecb0" strokeWidth="1.5" />
        </g>
      </g>
    </svg>
  );
}
