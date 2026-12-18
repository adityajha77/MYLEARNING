import type { Ref } from "react";
import { SOLVED, transforms, type Pose, type PoseName } from "@/lib/man";

// The pencil man: flat colour, one dark line, drawn in SVG with real joints so he
// can be posed from code (lib/man.ts). He faces right. The ground is the bottom
// edge of the drawing, less 10 units.

const S = { stroke: "#15201B", strokeWidth: 3, strokeLinejoin: "round", strokeLinecap: "round" } as const;
const SKIN = "#E8AE85";
const CLOTH = "#1E6B49";

function Pencil() {
  return (
    <g {...S}>
      <path d="M-74 -10H58L86 0 58 10H-74Z" fill="#F2D3A2" />
      <path d="M-74 -10H58V10H-74Z" fill="#F7C325" />
      <path d="M-74 -3.5H58M-74 3.5H58" stroke="#D9A514" strokeWidth="2.5" />
      <path d="M-74 -10H58V10H-74Z" fill="none" />
      <path d="M77 -3L86 0 77 3Z" fill="#15201B" />
      <path d="M-74 -10.5H-86V10.5H-74Z" fill="#C9CED1" />
      <path d="M-80 -10V10" strokeWidth="1.6" />
      <path d="M-86 -10H-90Q-97 -10 -97 -3V3Q-97 10 -90 10H-86Z" fill="#EE9AA0" />
    </g>
  );
}

type Props = {
  ref?: Ref<SVGSVGElement>;
  pose?: PoseName | Pose;
  className?: string;
  flip?: boolean;
};

export function Gardener({ ref, pose = "stand", className = "", flip }: Props) {
  const p = typeof pose === "string" ? SOLVED[pose] : pose;
  const t = transforms(p);
  const named = typeof pose === "string" ? pose : "";
  return (
    <svg
      ref={ref}
      viewBox="-110 -230 220 240"
      className={`man ${named ? `man-${named}` : ""} ${className}`}
      style={flip ? { transform: "scaleX(-1)" } : undefined}
      aria-hidden="true"
      focusable="false"
    >
      <ellipse className="man-shadow" cx="4" cy="2" rx="40" ry="5" fill="#15201B" opacity="0.14" />
      <g data-j="legB" transform={t.legB}><LegParts side="B" t={t} /></g>
      <g data-j="torsoB" transform={t.torsoB}><g data-j="shB" transform={t.shB}><ArmParts side="B" t={t} /></g></g>
      <g data-j="pencilBack" transform={t.pencilBack} style={{ display: p.behind ? undefined : "none" }}><Pencil /></g>
      <g data-j="torso" transform={t.torso}>
        <rect x="-3" y="-78" width="11" height="16" rx="3" fill={SKIN} {...S} />
        <path d="M-15 4L-17 -50Q-17 -64 -4 -64H8Q19 -64 18 -50L16 4Z" fill="#fff" {...S} />
        <path d="M5 -64L10 -53 15 -63" fill="#fff" {...S} />
        <rect x="-16" y="-9" width="34" height="16" rx="5" fill={CLOTH} {...S} />
        <path d="M-15 -2H17" stroke="#15201B" strokeWidth="2.5" />
        <g data-j="head" transform={t.head}>
          <circle cx="3" cy="-22" r="19" fill={SKIN} {...S} />
          <path d="M20.5 -25Q27 -19 20.5 -15" fill={SKIN} {...S} />
          <path d="M-15 -14C-22 -27 -16 -45 3 -45C14 -46 23 -40 22 -31C17 -34 12 -33 8 -29C5 -35 0 -34 -2 -30C-5 -25 -8 -20 -10 -12Z" fill="#15201B" {...S} />
          <circle cx="-5" cy="-19" r="5.5" fill={SKIN} {...S} />
          <path d="M-6 -21Q-3 -19 -6 -16" fill="none" stroke="#15201B" strokeWidth="1.6" strokeLinecap="round" />
          <g className="man-eye"><ellipse cx="13" cy="-22" rx="2.2" ry="2.8" fill="#15201B" /></g>
          <path d="M9.5 -28.5L16 -29.5" stroke="#15201B" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M10 -12Q15 -8.5 19.5 -13" fill="none" stroke="#15201B" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      </g>
      <g data-j="legF" transform={t.legF}><LegParts side="F" t={t} /></g>
      <g data-j="pencilFront" transform={t.pencilFront} style={{ display: p.behind ? "none" : undefined }}><Pencil /></g>
      <g data-j="torsoF" transform={t.torsoF}><g data-j="shF" transform={t.shF}><ArmParts side="F" t={t} /></g></g>
    </svg>
  );
}

type T = ReturnType<typeof transforms>;

function LegParts({ side, t }: { side: "B" | "F"; t: T }) {
  const far = side === "B";
  return (
    <g>
      <rect x="-9.5" y="-8" width="19" height="54" rx="9.5" fill={far ? "#17573B" : CLOTH} {...S} />
      <g data-j={`knee${side}`} transform={t[`knee${side}`]}>
        <rect x="-8.5" y="-6" width="17" height="44" rx="8.5" fill={far ? "#17573B" : CLOTH} {...S} />
        <rect x="-9.5" y="28" width="19" height="9" rx="3" fill={far ? "#24734F" : "#2E8A5F"} {...S} />
        <g data-j={`foot${side}`} transform={t[`foot${side}`]}>
          <path d="M-8 -3H6Q21 -3 22 6V9H-9Z" fill="#15201B" {...S} />
          <path d="M-7 9.5H20" stroke="#F7C325" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      </g>
    </g>
  );
}

function ArmParts({ side, t }: { side: "B" | "F"; t: T }) {
  const far = side === "B";
  const skin = far ? "#D89C73" : SKIN;
  return (
    <g>
      <rect x="-8" y="-7" width="16" height="40" rx="8" fill={far ? "#E3E8E5" : "#fff"} {...S} />
      <g data-j={`el${side}`} transform={t[`el${side}`]}>
        <g className={side === "B" ? "man-wave" : undefined}>
          <rect x="-5.5" y="-2" width="11" height="31" rx="5.5" fill={skin} {...S} />
          <rect x="-8" y="-4" width="16" height="7" rx="3" fill={far ? "#E3E8E5" : "#fff"} {...S} />
          <circle cx="0" cy="30" r="7" fill={skin} {...S} />
        </g>
      </g>
    </g>
  );
}
