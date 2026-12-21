"use client";

import { useEffect, useRef } from "react";

// Lesson card pictures: flat drawings in the pencil man's style. Each plays once
// when it comes on screen and keeps playing while the card is hovered or focused.
// It always finishes the loop it is in, so it never snaps back.

const INK = { stroke: "#15201B", strokeWidth: 3.5, strokeLinejoin: "round", strokeLinecap: "round" } as const;

function Brutal() {
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true">
      <rect width="320" height="180" fill="#F7D3D8" />
      <rect x="76" y="50" width="196" height="108" rx="14" fill="#15201B" />
      <rect x="66" y="40" width="196" height="108" rx="14" fill="#F7C325" {...INK} />
      <rect x="86" y="60" width="124" height="15" rx="7.5" fill="#15201B" />
      <rect x="86" y="83" width="88" height="8" rx="4" fill="#15201B" opacity="0.5" />
      <rect x="92" y="110" width="74" height="26" rx="13" fill="#15201B" />
      <g className="nb-button">
        <rect x="86" y="104" width="74" height="26" rx="13" fill="#fff" {...INK} />
        <rect x="102" y="114" width="42" height="6" rx="3" fill="#15201B" />
      </g>
      <g className="nb-cursor">
        <path d="M0 0V27L7.5 20.5 12.5 32 18 29.5 13 18.5H22Z" fill="#fff" {...INK} strokeWidth="3" />
      </g>
    </svg>
  );
}

function Leaves() {
  return (
    <g>
      <rect width="320" height="180" fill="#BFE0E6" />
      <circle cx="160" cy="70" r="26" fill="#FFF5C2" />
      <path d="M-10 190L120 40M330 190L196 34M40 -10L150 70M300 -10L182 72" stroke="#15201B" strokeWidth="20" strokeLinecap="round" />
      <path d="M-10 190L120 40M330 190L196 34M40 -10L150 70M300 -10L182 72" stroke="#6B4A2E" strokeWidth="13" strokeLinecap="round" />
      {[
        [30, 30, 34, "#2F7D3E"], [86, 8, 30, "#4E9B3A"], [16, 92, 26, "#4E9B3A"], [64, 62, 22, "#7DBA45"],
        [290, 26, 34, "#2F7D3E"], [236, 6, 28, "#7DBA45"], [304, 96, 28, "#4E9B3A"], [252, 60, 22, "#2F7D3E"],
        [118, 160, 26, "#2F7D3E"], [206, 166, 30, "#4E9B3A"], [160, 186, 24, "#7DBA45"], [40, 160, 24, "#7DBA45"], [286, 160, 24, "#2F7D3E"],
      ].map(([x, y, r, c], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill={c as string} stroke="#15201B" strokeWidth="3" />
      ))}
    </g>
  );
}

function Glass() {
  // The pane is real frosted glass (backdrop-filter), so moving it costs the GPU, not a redraw.
  return (
    <>
      <svg viewBox="0 0 320 180" aria-hidden="true"><Leaves /></svg>
      <div className="gl-pane" aria-hidden="true">
        <i className="gl-shine" />
        <b />
        <strong>24°</strong>
        <b />
      </div>
    </>
  );
}

function Scribble() {
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true">
      <rect width="320" height="180" fill="#E3ECE5" />
      <rect x="42" y="22" width="236" height="136" rx="12" fill="#fff" {...INK} />
      <path d="M42 46H278" {...INK} />
      <circle cx="58" cy="34" r="3.5" fill="#15201B" />
      <circle cx="70" cy="34" r="3.5" fill="#15201B" />
      <circle cx="82" cy="34" r="3.5" fill="#15201B" />
      <g className="sc-a">
        <rect x="62" y="64" width="130" height="16" rx="8" fill="#15201B" />
        <rect x="62" y="88" width="96" height="8" rx="4" fill="#15201B" opacity="0.45" />
        <rect x="62" y="110" width="66" height="22" rx="11" fill="#1E6B49" />
        <path d="M196 132Q190 96 226 88Q262 96 256 132Z" fill="#E2A35C" {...INK} />
        <path d="M210 112L220 100M224 116L236 102M238 120L246 110" fill="none" {...INK} strokeWidth="3" />
      </g>
      <g className="sc-b">
        {[64, 92, 120].map((y) => (
          <g key={y}>
            <circle cx="70" cy={y + 6} r="6" fill="#F7C325" stroke="#15201B" strokeWidth="2.5" />
            <rect x="86" y={y + 1} width="110" height="10" rx="5" fill="#15201B" />
            <rect x="222" y={y + 1} width="36" height="10" rx="5" fill="#15201B" opacity="0.4" />
          </g>
        ))}
      </g>
      <path
        className="sc-line"
        pathLength={1}
        d="M20 30C80 0 30 110 110 70S130 170 190 110S220 10 270 60S250 170 310 160"
        fill="none"
        stroke="#F7C325"
        strokeWidth="46"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function Catalan() {
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true">
      <rect width="320" height="180" fill="#DCE6F5" />
      <g fontFamily="var(--font-mono), monospace" fontWeight="700" textAnchor="middle">
        <text x="160" y="92" fontSize="54" fill="#15201B" letterSpacing="4">(()())</text>
        <g fontSize="20" fill="#25467D">
          {["1", "1", "2", "5", "14", "42"].map((v, i) => (
            <g key={i} className="ct-num" style={{ animationDelay: `${i * 0.12}s` }}>
              <rect x={30 + i * 45} y="118" width="38" height="30" rx="8" fill={i === 3 ? "#25467D" : "#fff"} stroke="#15201B" strokeWidth="2.5" />
              <text x={49 + i * 45} y="139" fill={i === 3 ? "#fff" : "#25467D"}>{v}</text>
            </g>
          ))}
        </g>
      </g>
      <path d="M118 30h84" stroke="#F7C325" strokeWidth="8" strokeLinecap="round" />
    </svg>
  );
}

function Memset() {
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true">
      <rect width="320" height="180" fill="#DCE6F5" />
      <text x="160" y="58" textAnchor="middle" fontFamily="var(--font-mono), monospace" fontWeight="700" fontSize="22" fill="#15201B">memset(dp, -1, ...)</text>
      {Array.from({ length: 12 }, (_, i) => (
        <g key={i} className="ct-num" style={{ animationDelay: `${i * 0.06}s` }}>
          <rect x={46 + (i % 6) * 39} y={80 + Math.floor(i / 6) * 40} width="33" height="33" rx="7" fill={i === 0 ? "#25467D" : "#fff"} stroke="#15201B" strokeWidth="2.5" />
          <text x={62.5 + (i % 6) * 39} y={102 + Math.floor(i / 6) * 40} textAnchor="middle" fontFamily="var(--font-mono), monospace" fontWeight="700" fontSize="14" fill={i === 0 ? "#fff" : "#25467D"}>-1</text>
        </g>
      ))}
    </svg>
  );
}

function Domain() {
  const hops = ["localhost:8080", "203.0.113.10", "example.com", "https://example.com"];
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true">
      <rect width="320" height="180" fill="#F3DED3" />
      {hops.map((h, i) => (
        <g key={h} className="ct-num" style={{ animationDelay: `${i * 0.25}s` }}>
          <rect x={28 + i * 12} y={26 + i * 34} width="230" height="26" rx="13" fill={i === 3 ? "#9A3F1B" : "#fff"} stroke="#15201B" strokeWidth="2.5" />
          <text x={44 + i * 12} y={44 + i * 34} fontFamily="var(--font-mono), monospace" fontWeight="700" fontSize="13" fill={i === 3 ? "#fff" : "#15201B"}>{h}</text>
        </g>
      ))}
    </svg>
  );
}

function Scaling() {
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true">
      <rect width="320" height="180" fill="#F3DED3" />
      <path d="M160 58V76M61 94V76H259V94M127 94V76M193 94V76" fill="none" {...INK} />
      <rect x="106" y="26" width="108" height="34" rx="10" fill="#F7C325" {...INK} />
      <text x="160" y="48" textAnchor="middle" fontWeight="700" fontSize="15" fill="#15201B">primary</text>
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className="ct-num" style={{ animationDelay: `${0.2 + i * 0.15}s` }}>
          <rect x={34 + i * 66} y="94" width="54" height="54" rx="10" fill="#9A3F1B" {...INK} />
          <text x={61 + i * 66} y="127" textAnchor="middle" fontWeight="700" fontSize="18" fill="#fff">{i + 1}</text>
        </g>
      ))}
    </svg>
  );
}

const ART: Record<string, () => React.ReactElement> = { neobrutalism: Brutal, glass: Glass, "page-scribble": Scribble, catalan: Catalan, memset: Memset, domain: Domain, scaling: Scaling };

export function Cover({ slug }: { slug: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const card = el.closest("a") ?? el;
    let held = false;
    const play = () => el.setAttribute("data-run", "");
    const enter = () => {
      held = true;
      play();
    };
    const leave = () => (held = false);
    // Stop only at the end of a loop, where the drawing is back where it started.
    const lap = () => {
      if (!held) el.removeAttribute("data-run");
    };
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        play();
        seen.disconnect();
      },
      { threshold: 0.6 },
    );
    seen.observe(el);
    el.addEventListener("animationiteration", lap);
    card.addEventListener("pointerenter", enter);
    card.addEventListener("pointerleave", leave);
    card.addEventListener("focusin", enter);
    card.addEventListener("focusout", leave);
    return () => {
      seen.disconnect();
      el.removeEventListener("animationiteration", lap);
      card.removeEventListener("pointerenter", enter);
      card.removeEventListener("pointerleave", leave);
      card.removeEventListener("focusin", enter);
      card.removeEventListener("focusout", leave);
    };
  }, []);
  const Art = ART[slug];
  return <div ref={ref} className={`cover cover-${slug}`}>{Art && <Art />}</div>;
}
