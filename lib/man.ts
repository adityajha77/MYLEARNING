// The pencil man's skeleton. Angles are in degrees. A limb at 0 hangs straight
// down, and a positive angle swings it backwards (he faces right). The torso
// is the other way round: a positive lean tips him forwards. The ground is y = 0.

export const HIP_Y = -92;
export const THIGH = 42;
export const SHIN = 40;
export const SHOULDER = [-2, -62] as const; // from the hip, inside the torso
export const UPPER = 30;
export const FORE = 27;
export const HALF_PENCIL = 88;

type Grip =
  | { hand: "F" | "B"; grip: number; rot: number }
  | { hand: "F" | "B"; ground: true; rot: number }
  | { hand: "F" | "B"; eraser: true; rot: number }
  | { at: readonly [number, number]; rot: number };

type Joints = {
  bob: number;
  lean: number;
  head: number;
  hipB: number;
  kneeB: number;
  hipF: number;
  kneeF: number;
  shB: number;
  elB: number;
  shF: number;
  elF: number;
};

export type PoseDef = Joints & { pencil: Grip; behind?: boolean };
/** A pose with the pencil worked out in world space, ready to draw or blend. */
export type Pose = Joints & { px: number; py: number; pr: number; behind: boolean };

const legs = { bob: 0, hipB: 5, kneeB: 2, hipF: -7, kneeF: 5 };

export const POSES = {
  stand: { ...legs, lean: 0, head: 0, shB: 8, elB: -12, shF: -44, elF: -30, pencil: { hand: "F", ground: true, rot: 100 } },
  wave: { ...legs, lean: -2, head: -5, shB: 126, elB: 52, shF: -44, elF: -30, pencil: { hand: "F", ground: true, rot: 100 } },
  walk: { ...legs, lean: 9, head: -4, shB: -38, elB: -62, shF: -8, elF: -78, pencil: { hand: "F", grip: 4, rot: -16 } },
  point: { ...legs, lean: 6, head: 2, shB: -52, elB: -38, shF: -68, elF: -18, pencil: { hand: "F", grip: -12, rot: 2 } },
  land: { bob: 15, lean: 24, head: -6, hipB: -42, kneeB: 78, hipF: -58, kneeF: 92, shB: -20, elB: -50, shF: -30, elF: -60, pencil: { hand: "F", grip: 0, rot: -10 } },
  jump: { bob: -6, lean: 4, head: -8, hipB: -34, kneeB: 64, hipF: -52, kneeF: 70, shB: -60, elB: -50, shF: -40, elF: -70, pencil: { hand: "F", grip: 0, rot: -24 } },
  // Sitting on the ground, legs out, the pencil stood up beside him.
  sit: { bob: 78, lean: -10, head: -4, hipB: -88, kneeB: 4, hipF: -122, kneeF: 98, shB: 38, elB: -8, shF: -86, elF: -30, pencil: { hand: "F", ground: true, rot: 96 } },
  // Writing in the air in front of him, and rubbing it out with the other end.
  write: { ...legs, lean: 2, head: -10, shB: 10, elB: -20, shF: -98, elF: -4, pencil: { hand: "F", grip: -22, rot: -22 } },
  erase: { ...legs, lean: 2, head: -10, shB: 10, elB: -20, shF: -100, elF: -2, pencil: { hand: "F", grip: 14, rot: 158 } },
  // Asleep, drawn upright: the meadow turns him onto his back. Legs loose, the
  // pencil hugged on top of him like a blanket, chin tucked.
  sleep: { bob: 0, lean: 0, head: -8, hipB: 6, kneeB: 10, hipF: -10, kneeF: 16, shB: 20, elB: -30, shF: -70, elF: 40, pencil: { at: [24, -96], rot: 92 } },
  stretch: { ...legs, bob: -3, lean: -7, head: -16, shB: 158, elB: -34, shF: -44, elF: -30, pencil: { hand: "F", ground: true, rot: 100 } },
  ride: { bob: 0, lean: 14, head: -2, hipB: -68, kneeB: 82, hipF: -80, kneeF: 88, shB: -52, elB: -24, shF: -62, elF: -14, pencil: { at: [6, HIP_Y + 13], rot: 0 }, behind: true },
} satisfies Record<string, PoseDef>;
export type PoseName = keyof typeof POSES;

const rad = Math.PI / 180;
const turn = (x: number, y: number, deg: number) => {
  const c = Math.cos(deg * rad);
  const s = Math.sin(deg * rad);
  return [x * c - y * s, x * s + y * c] as const;
};

/** Where a hand ends up, in world space. */
function hand(j: Joints, side: "F" | "B") {
  const sh = side === "F" ? j.shF : j.shB;
  const el = side === "F" ? j.elF : j.elB;
  const [sx, sy] = turn(SHOULDER[0], SHOULDER[1], j.lean);
  const a1 = j.lean + sh;
  const [ex, ey] = turn(0, UPPER, a1);
  const [hx, hy] = turn(0, FORE + 3, a1 + el);
  return [sx + ex + hx, HIP_Y + j.bob + sy + ey + hy] as const;
}

export function solve(def: PoseDef): Pose {
  const g = def.pencil;
  let px: number;
  let py: number;
  if ("at" in g) [px, py] = [g.at[0], g.at[1] + def.bob];
  else {
    const [hx, hy] = hand(def, g.hand);
    // A grounded pencil slides through his hand until its point touches the ground.
    // The eraser end is the other way along the pencil.
    const grip = "ground" in g ? HALF_PENCIL + hy / Math.sin(g.rot * rad) : "eraser" in g ? -HALF_PENCIL + hy / Math.sin(g.rot * rad) : g.grip;
    const [ox, oy] = turn(grip, 0, g.rot);
    [px, py] = [hx - ox, hy - oy];
  }
  const { pencil: _, behind = false, ...joints } = def;
  return { ...joints, px, py, pr: g.rot, behind };
}

export const SOLVED = Object.fromEntries(Object.entries(POSES).map(([k, v]) => [k, solve(v)])) as Record<PoseName, Pose>;

/** One step of a walk. phase goes up by PI per step. */
export function walking(phase: number, base: PoseDef = POSES.walk): Pose {
  const leg = (p: number) => ({ hip: -24 * Math.sin(p), knee: 6 + 44 * Math.max(0, Math.cos(p)) ** 1.6 });
  const b = leg(phase + Math.PI);
  const f = leg(phase);
  const sway = Math.sin(phase);
  return solve({
    ...base,
    bob: -2.6 * (Math.cos(2 * phase) + 1) / 2,
    lean: base.lean + 1.5 * Math.cos(2 * phase),
    head: base.head - 1.2 * Math.cos(2 * phase),
    hipB: b.hip,
    kneeB: b.knee,
    hipF: f.hip,
    kneeF: f.knee,
    shF: base.shF + 3 * sway,
    shB: base.shB + 3 * sway,
  });
}
/** How far he travels in one step, in drawing units. */
export const STEP = 2 * (THIGH + SHIN) * Math.sin(24 * rad);

const KEYS = ["bob", "lean", "head", "hipB", "kneeB", "hipF", "kneeF", "shB", "elB", "shF", "elF", "px", "py"] as const;

/** Moves a toward b by k (0 to 1). */
export function blend(a: Pose, b: Pose, k: number): Pose {
  const out = { ...a };
  for (const key of KEYS) out[key] = a[key] + (b[key] - a[key]) * k;
  out.pr = a.pr + (((((b.pr - a.pr) % 360) + 540) % 360) - 180) * k;
  out.behind = k > 0.5 ? b.behind : a.behind;
  return out;
}

const r = (n: number) => Math.round(n * 10) / 10;

/** The transform of every joint, keyed by its data-j name. */
export function transforms(p: Pose) {
  const torso = `translate(0 ${r(HIP_Y + p.bob)}) rotate(${r(p.lean)})`;
  const pencil = `translate(${r(p.px)} ${r(p.py)}) rotate(${r(p.pr)})`;
  return {
    legB: `translate(-3 ${r(HIP_Y + p.bob)}) rotate(${r(p.hipB)})`,
    kneeB: `translate(0 ${THIGH}) rotate(${r(p.kneeB)})`,
    footB: `translate(0 ${SHIN}) rotate(${r(-(p.hipB + p.kneeB))})`,
    legF: `translate(3 ${r(HIP_Y + p.bob)}) rotate(${r(p.hipF)})`,
    kneeF: `translate(0 ${THIGH}) rotate(${r(p.kneeF)})`,
    footF: `translate(0 ${SHIN}) rotate(${r(-(p.hipF + p.kneeF))})`,
    torsoB: torso,
    torso,
    torsoF: torso,
    head: `translate(2 -72) rotate(${r(p.head)})`,
    shB: `translate(${SHOULDER[0]} ${SHOULDER[1]}) rotate(${r(p.shB)})`,
    elB: `translate(0 ${UPPER}) rotate(${r(p.elB)})`,
    shF: `translate(${SHOULDER[0]} ${SHOULDER[1]}) rotate(${r(p.shF)})`,
    elF: `translate(0 ${UPPER}) rotate(${r(p.elF)})`,
    pencilBack: pencil,
    pencilFront: pencil,
  };
}
export type Joint = keyof ReturnType<typeof transforms>;

/** Finds the joints once, then poses them as often as needed. */
export function rig(svg: SVGSVGElement) {
  const parts = Object.fromEntries([...svg.querySelectorAll<SVGGElement>("[data-j]")].map((g) => [g.dataset.j, g])) as Record<Joint, SVGGElement>;
  let behind: boolean | undefined;
  const last: Partial<Record<Joint, string>> = {};
  return (p: Pose) => {
    const t = transforms(p);
    // Write only what changed: every SVG write costs a layout, and standing still should cost nothing.
    for (const k in t) {
      const j = k as Joint;
      if (last[j] === t[j]) continue;
      last[j] = t[j];
      parts[j].setAttribute("transform", t[j]);
    }
    if (p.behind !== behind) {
      behind = p.behind;
      parts.pencilBack.style.display = behind ? "" : "none";
      parts.pencilFront.style.display = behind ? "none" : "";
    }
  };
}
