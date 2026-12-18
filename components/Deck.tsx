import { CATEGORIES, type Category } from "@/content/categories";
import { onSide } from "@/content/shelves";
import { ZipLink } from "./Zip";
import { DeckMotion } from "./DeckMotion";

// The categories as a hand of cards, dealt onto the table one after another.

const W = { fill: "none", stroke: "#fff", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" } as const;

const EMBLEM: Record<Category["side"], React.ReactNode> = {
  Frontend: (
    <>
      <rect x="10" y="10" width="60" height="44" rx="7" {...W} />
      <path d="M10 22h60" {...W} />
      <circle cx="18" cy="16" r="1.6" fill="#fff" stroke="none" />
      <circle cx="24" cy="16" r="1.6" fill="#fff" stroke="none" />
      <rect x="20" y="32" width="24" height="12" rx="6" fill="#F7C325" stroke="#fff" strokeWidth="2.5" />
    </>
  ),
  Backend: (
    <>
      <path d="M6 26h68" {...W} />
      <path d="M40 26V6M40 12c-6-6-12-6-16-4M40 14c6-6 12-6 16-4" {...W} />
      <path d="M40 26c-2 10-8 14-10 26M40 30c4 8 12 10 14 22M36 40c-6 2-12 0-16 4" {...W} />
      <circle cx="40" cy="26" r="5" fill="#F7C325" stroke="#fff" strokeWidth="2.5" />
    </>
  ),
  "AI/ML": (
    <>
      <path d="M14 14l26 16M14 46l26-16M40 30l26-16M40 30l26 16M14 14l26 32M14 46l26-32" {...W} strokeWidth={2} />
      {[[14, 14], [14, 46], [66, 14], [66, 46]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" fill="transparent" stroke="#fff" strokeWidth="3" />)}
      <circle cx="40" cy="30" r="8" fill="#F7C325" stroke="#fff" strokeWidth="3" />
    </>
  ),
  DSA: (
    <>
      <path d="M40 14L22 34M40 14l18 20M22 34l-10 16M22 34l10 16M58 34l10 16" {...W} />
      {[[40, 14], [22, 34], [58, 34], [12, 50], [32, 50], [68, 50]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5.5" fill={i === 0 ? "#F7C325" : "transparent"} stroke="#fff" strokeWidth="3" />
      ))}
    </>
  ),
  Web3: (
    <>
      <rect x="6" y="22" width="20" height="20" rx="5" {...W} />
      <rect x="30" y="22" width="20" height="20" rx="5" fill="#F7C325" stroke="#fff" strokeWidth="3" />
      <rect x="54" y="22" width="20" height="20" rx="5" {...W} />
      <path d="M26 32h4M50 32h4" {...W} />
    </>
  ),
  DevOps: (
    <>
      <path d="M40 32c-8-10-14-14-20-14a14 14 0 0 0 0 28c6 0 12-4 20-14s14-14 20-14a14 14 0 0 1 0 28c-6 0-12-4-20-14z" {...W} />
      <path d="M58 13l5 5-5 5" {...W} />
      <circle cx="20" cy="32" r="4" fill="#F7C325" stroke="none" />
    </>
  ),
};

const count = (side: Category["side"]) => {
  const { posted, planned } = onSide(side);
  return posted.length ? `${posted.length} ${posted.length === 1 ? "lesson" : "lessons"}, ${planned.length} coming` : `${planned.length} coming`;
};

const TILT = [-9, -5, -2, 3, 6, 10];
const DROP = [20, 4, 12, -2, 10, 24];

export function Deck() {
  return (
    <ul className="deck" aria-label="Categories">
      {CATEGORIES.map((c, i) => (
        <li key={c.side} style={{ "--i": i, "--r": `${TILT[i]}deg`, "--y": `${DROP[i]}px`, "--c": c.colour } as React.CSSProperties}>
          <ZipLink href={c.href} className="deck-card">
            <span className="deck-no">No. {String(i + 1).padStart(2, "0")}</span>
            <svg viewBox="0 0 80 60" aria-hidden="true">{EMBLEM[c.side]}</svg>
            <span className="deck-name">{c.side}</span>
            <span className="deck-line">{c.line}</span>
            <span className="deck-count">{count(c.side)}</span>
          </ZipLink>
        </li>
      ))}
      <DeckMotion />
    </ul>
  );
}
