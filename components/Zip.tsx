"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useRef } from "react";
import { Gardener } from "./Gardener";

// Page change in one ride. The browser freezes a picture of the old page
// (View Transitions), the new page renders underneath at once, and the pencil
// man rides left to right unzipping it: behind him the zip is open and the new
// page shows through, ahead of him the old page is still zipped shut.

const Ctx = createContext<(href: string) => void>(() => {});
const RIDE = 2200;
const EASE = "cubic-bezier(0.55, 0.05, 0.3, 1)";
const SAMPLES = 18;
const STITCH = 22; // how far the stitching runs from the teeth
const FOREST = /^\/(about|lessons\/glass)$/;
const wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

type VT = { ready: Promise<void>; finished: Promise<void>; skipTransition: () => void };
type Doc = Document & { startViewTransition?: (cb: () => Promise<void>) => VT };

const smooth = (u: number) => u * u * (3 - 2 * u);

/** The same curve as EASE, for the rider: cubic-bezier(0.55, 0.05, 0.3, 1). */
function curve(x: number) {
  const [x1, y1, x2, y2] = [0.55, 0.05, 0.3, 1];
  const at = (t: number, a: number, b: number) => 3 * a * t * (1 - t) ** 2 + 3 * b * t * t * (1 - t) + t ** 3;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 24; i++) {
    const m = (lo + hi) / 2;
    if (at(m, x1, x2) < x) lo = m;
    else hi = m;
  }
  return at((lo + hi) / 2, y1, y2);
}

/** The open zip mouth trailing behind the slider at v, as edge points. */
function mouth(v: number, W: number, H: number) {
  const mid = H * 0.52;
  const Q = Math.max(260, W * 0.36);
  const top: [number, number][] = [];
  const bottom: [number, number][] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const u = 1 - i / SAMPLES; // 1 far behind him, 0 at the slider
    const x = v - u * Q;
    top.push([x, mid - (mid + 80) * smooth(u)]);
    bottom.push([x, mid + (H - mid + 80) * smooth(u)]);
  }
  return { top, bottom, mid, Q };
}

const px = (n: number) => `${Math.round(n * 10) / 10}px`;

/** The part of the new page that is already unzipped, as a clip-path. */
function opening(v: number, W: number, H: number) {
  const { top, bottom } = mouth(v, W, H);
  const pts = [[-40, -100], ...top, ...[...bottom].reverse(), [-40, H + 100]] as [number, number][];
  return `polygon(${pts.map(([x, y]) => `${px(x)} ${px(y)}`).join(", ")})`;
}

export function ZipProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const box = useRef<HTMLDivElement>(null);
  const live = useRef<VT | null>(null);
  const arrived = useRef<(() => void) | null>(null);

  // The forest picture is big. Decode it while nothing else is happening, so the
  // first ride to a page that shows it doesn't stall on it.
  const forest = useRef<Promise<void> | null>(null);
  const keep = useRef<HTMLImageElement | null>(null);
  useEffect(() => {
    const id = setTimeout(() => {
      keep.current = new Image();
      keep.current.src = "/canopy.webp";
      forest.current = keep.current.decode().catch(() => {});
    }, 2500);
    return () => clearTimeout(id);
  }, []);

  useEffect(() => {
    arrived.current?.();
    arrived.current = null;
  }, [pathname]);

  const zip = useCallback(
    async (href: string) => {
      const to = new URL(href, location.href);
      const el = box.current;
      // A click during a ride finishes it at once and goes to the new place.
      if (live.current) {
        live.current.skipTransition();
        return router.push(href);
      }
      const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!el || calm || to.pathname === location.pathname) return router.push(href);

      const W = innerWidth;
      const H = innerHeight;
      const svg = el.querySelector<SVGSVGElement>(":scope > svg")!;
      svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
      const part = (n: string) => svg.querySelector<SVGPathElement>(`[data-z="${n}"]`)!;
      const rider = el.querySelector<HTMLElement>(".zip-rider")!;
      const { Q } = mouth(0, W, H);
      const from = -60;
      const end = W + Q + 60;

      const draw = (v: number) => {
        const { top, bottom, mid, Q } = mouth(v, W, H);
        const line = (p: [number, number][]) => `M${p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}`;
        // The whole screen is cloth, with the opening behind him cut out of it.
        const hole = `M-40 -100L${[...top, ...[...bottom].reverse()].map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}L-40 ${H + 100}Z`;
        part("cloth").setAttribute("d", `M-60 -120H${W + 60}V${H + 120}H-60Z${hole}`);
        const off = (p: [number, number][], dy: number) => p.map(([x, y]) => [x, y + dy] as [number, number]);
        part("stitchTop").setAttribute("d", line(off(top, -STITCH)));
        part("stitchBottom").setAttribute("d", line(off(bottom, STITCH)));
        part("edgeTop").setAttribute("d", line(top));
        part("edgeBottom").setAttribute("d", line(bottom));
        // Still shut ahead of him: teeth down the middle, a stitch either side.
        part("stitchAhead").setAttribute("d", `M${v.toFixed(1)} ${mid - STITCH}H${W + 40}M${v.toFixed(1)} ${mid + STITCH}H${W + 40}`);
        part("closed").setAttribute("d", `M${v.toFixed(1)} ${mid}H${W + 40}`);
        rider.style.transform = `translate(${v.toFixed(1)}px, ${mid.toFixed(1)}px)`;
      };
      // Follows an animation's clock, so the rider and the opening never drift apart.
      const follow = (anim: Animation) =>
        new Promise<void>((done) => {
          const frame = () => {
            const t = Math.min(RIDE, Number(anim.currentTime ?? 0));
            draw(from + (end - from) * curve(t / RIDE));
            if (t < RIDE && anim.playState !== "finished" && anim.playState !== "idle") requestAnimationFrame(frame);
            else {
              draw(end);
              done();
            }
          };
          requestAnimationFrame(frame);
        });

      if (FOREST.test(to.pathname) && forest.current) await Promise.race([forest.current, wait(600)]);
      const doc = document as Doc;
      if (!doc.startViewTransition) {
        // No frozen picture to unzip: change the page, and he still rides across once.
        router.push(href);
        draw(from);
        el.dataset.on = "plain";
        await follow(el.animate([{ opacity: 1 }, { opacity: 1 }], { duration: RIDE }));
        delete el.dataset.on;
        return;
      }

      const vt = doc.startViewTransition(async () => {
        const landed = new Promise<void>((r) => {
          arrived.current = r;
          setTimeout(r, 3000);
        });
        router.push(href);
        await landed;
        draw(from);
        el.dataset.on = "ride";
        document.documentElement.classList.add("riding");
      });
      live.current = vt;
      try {
        await vt.ready;
        const open = document.documentElement.animate(
          { clipPath: [opening(from, W, H), opening(end, W, H)] },
          { duration: RIDE, easing: EASE, pseudoElement: "::view-transition-new(root)", fill: "both" },
        );
        await follow(open);
        await vt.finished;
      } catch {
        // The ride was skipped or the browser gave up: the new page is already there.
      } finally {
        document.documentElement.classList.remove("riding");
        delete el.dataset.on;
        live.current = null;
      }
    },
    [router],
  );

  return (
    <Ctx.Provider value={zip}>
      {children}
      <div ref={box} className="zip" aria-hidden="true">
        <svg>
          <g className="zip-cloth">
            <path data-z="cloth" fillRule="evenodd" />
          </g>
          <g className="zip-stitch">
            <path data-z="stitchTop" />
            <path data-z="stitchBottom" />
            <path data-z="stitchAhead" />
          </g>
          <g className="zip-seam">
            <path data-z="edgeTop" />
            <path data-z="edgeBottom" />
            <path data-z="closed" />
          </g>
        </svg>
        <div className="zip-rider"><Gardener pose="ride" /></div>
      </div>
    </Ctx.Provider>
  );
}

/** The page-change function, for code that navigates without a link. */
export const useZip = () => useContext(Ctx);

/** A header link that knows when it is the page you are on. */
export function NavLink(props: React.ComponentProps<typeof ZipLink>) {
  const here = usePathname() === props.href;
  return <ZipLink {...props} aria-current={here ? "page" : undefined} />;
}

export function ZipLink({ href, onClick, ...rest }: React.ComponentProps<typeof Link> & { href: string }) {
  const zip = useContext(Ctx);
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
        e.preventDefault();
        zip(href);
      }}
    />
  );
}
