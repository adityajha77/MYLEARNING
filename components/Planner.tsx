"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useLayoutEffect, useRef, useState } from "react";
import { CATEGORIES } from "@/content/categories";
import { LESSONS, NEXT } from "@/content/lessons";
import type { Side } from "@/content/lessons/types";
import { dayOf, monthGrid, monthKey, monthName, shortDate } from "@/lib/dates";
import { Gardener } from "./Gardener";
import { Graphite } from "./Graphite";
import { Sprout } from "./Plants";
import { ZipLink } from "./Zip";

// An open ring planner. The left page is a month, the right page is the trail of
// posts through it. The gardener stands on the newest one.

type Stop = { date: string; title: string; side: Side; slug?: string };

const STOPS: Stop[] = [...[...LESSONS].reverse().map((l) => ({ date: l.date, title: l.title, side: l.side, slug: l.slug })), ...NEXT.map((n) => ({ date: n.date, title: n.title, side: n.side }))];
const MONTHS = [...new Set(STOPS.map((s) => monthKey(s.date)))].sort();
const NEWEST = LESSONS[0].slug;
const SOON = NEXT[0]?.title;
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function Month({ id }: { id: string }) {
  const stops = STOPS.filter((s) => monthKey(s.date) === id);
  const day = (d: number) => stops.filter((s) => dayOf(s.date) === d);
  return (
    <div className="sheet sheet-left">
      <div className="sheet-head">
        <h2>{monthName(id)}</h2>
        <span>{id.slice(0, 4)}</span>
      </div>
      <table className="cal">
        <thead><tr>{DAYS.map((d) => <th key={d} scope="col">{d}</th>)}</tr></thead>
        <tbody>
          {Array.from({ length: monthGrid(id).length / 7 }, (_, w) => (
            <tr key={w}>
              {monthGrid(id).slice(w * 7, w * 7 + 7).map((d, i) => {
                const here = d ? day(d) : [];
                const kind = here.length ? (here.some((s) => s.slug) ? "posted" : "next") : undefined;
                return (
                  <td key={i} data-kind={kind}>
                    {d && <span>{d}</span>}
                    {kind && <span className="sr">{kind === "posted" ? `, ${here.length} posted` : ", coming soon"}</span>}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="cal-key"><i data-kind="posted" />Posted<i data-kind="next" />Coming soon</p>
    </div>
  );
}

/** Position of `el` inside `root`, from layout offsets (transforms such as the page flip or a pop-in are ignored). */
function offsetIn(el: HTMLElement, root: HTMLElement) {
  let x = el.offsetWidth / 2;
  let y = el.offsetHeight / 2;
  for (let n: HTMLElement | null = el; n && n !== root; n = n.offsetParent as HTMLElement | null) {
    x += n.offsetLeft;
    y += n.offsetTop;
  }
  return [x, y] as const;
}

/** The subject as a small button to its page, in the subject's colour. */
function Subject({ side }: { side: Side }) {
  const c = CATEGORIES.find((x) => x.side === side)!;
  return <ZipLink href={c.href} className="stop-side" style={{ background: c.colour }}>{side}</ZipLink>;
}

function Path({ id }: { id: string }) {
  const stops = STOPS.filter((s) => monthKey(s.date) === id);
  const n = stops.length;
  const box = useRef<HTMLDivElement>(null);
  // The line runs through where each stop really is, read from the page, so it can
  // never drift away from the dots when the month (and the page height) changes.
  const [geo, setGeo] = useState<{ w: number; h: number; pts: (readonly [number, number])[] }>({ w: 0, h: 0, pts: [] });
  useLayoutEffect(() => {
    const el = box.current!;
    const read = () => {
      const pts = [...el.querySelectorAll<HTMLElement>(":scope > ol > li > .stop")].map((s) => {
        const [x, y] = offsetIn(s, el);
        // The man stands on his stop: aim for his feet, not the middle of the drawing.
        return s.querySelector(".stop-man") ? ([x, y + s.offsetHeight * 0.32] as const) : ([x, y] as const);
      });
      setGeo({ w: el.clientWidth, h: el.clientHeight, pts });
    };
    read();
    // A busy month scrolls: open it at the newest post, or at the top.
    const scroller = el.parentElement!;
    const man = el.querySelector<HTMLElement>('li[data-state="newest"]');
    scroller.scrollTop = man ? Math.max(0, man.offsetTop - scroller.clientHeight / 3) : 0;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    return () => ro.disconnect();
  }, [id]);
  const { w, h, pts } = geo;
  const route = (to: number, tail: boolean) => {
    if (pts.length !== n) return "";
    const p = (i: number) => `${pts[i][0].toFixed(1)} ${pts[i][1].toFixed(1)}`;
    let d = `M${pts[0][0].toFixed(1)} 0 L${p(0)}`;
    for (let i = 1; i <= to; i++) {
      const m = ((pts[i - 1][1] + pts[i][1]) / 2).toFixed(1);
      d += ` C${pts[i - 1][0].toFixed(1)} ${m} ${pts[i][0].toFixed(1)} ${m} ${p(i)}`;
    }
    return tail ? d + ` L${pts[to][0].toFixed(1)} ${h}` : d;
  };
  const d = route(n - 1, true);
  // Pencil up to the newest lesson, dots after it. A month that is all past is pencil all the way.
  const k = stops.findIndex((s) => s.slug === NEWEST);
  const last = stops.findIndex((s) => !s.slug);
  const upTo = k >= 0 ? k : last === -1 ? n : last - 1;
  const drawn = upTo < 0 ? "" : upTo >= n ? route(n - 1, true) : route(upTo, false);
  return (
    <div className="sheet sheet-right">
      {/* The page keeps its size. A busy month scrolls inside it. */}
      <div className="path-scroll">
      <div ref={box} className="path">
        {w > 0 && pts.length === n && (
          <svg key={id} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
            <path d={d} />
            {drawn && <Graphite d={drawn} scaling />}
          </svg>
        )}
        <ol>
          {stops.map((s, i) => {
            const newest = s.slug === NEWEST;
            return (
              <li key={s.title} style={{ "--x": `${i % 2 ? 22 : 10}%`, "--n": i } as React.CSSProperties} data-state={newest ? "newest" : s.slug ? "posted" : "next"}>
                <span className="stop">{newest ? <Gardener pose="stand" className="stop-man" /> : s.slug ? <i /> : <Sprout />}</span>
                <span className="stop-text">
                  <small>
                    {shortDate(s.date)}
                    <Subject side={s.side} />
                    {newest && <b className="flag">Recent</b>}
                    {s.title === SOON && <b className="flag flag-next">Coming soon</b>}
                  </small>
                  {s.slug ? <ZipLink href={`/lessons/${s.slug}`}>{s.title}</ZipLink> : <span>{s.title}</span>}
                </span>
              </li>
            );
          })}
        </ol>
      </div>
      </div>
    </div>
  );
}

export function Planner() {
  const [at, setAt] = useState(() => MONTHS.indexOf(monthKey(LESSONS[0].date)));
  const [turn, setTurn] = useState<{ to: number; dir: 1 | -1 } | null>(null);
  const angle = useMotionValue(0);
  // The paper darkens as it lifts away from the light.
  const shade = useTransform(angle, [0, -90, -180], [0, 0.28, 0]);

  // One leaf at a time. A click during a turn is kept and plays when the page lands.
  const page = useRef(at);
  const busy = useRef(false);
  const queue = useRef<(1 | -1)[]>([]);
  const go = async (dir: 1 | -1) => {
    const aim = page.current + queue.current.reduce((a, b) => a + b, 0) + dir;
    if (aim < 0 || aim >= MONTHS.length) return;
    queue.current.push(dir);
    if (busy.current) return;
    busy.current = true;
    for (let d = queue.current[0]; d; d = queue.current[0]) {
      const to = page.current + d;
      if (!matchMedia("(prefers-reduced-motion: reduce), (max-width: 860px)").matches) {
        // jump, not set: set would read as a 180 degree flick and throw the next page.
        angle.jump(d === 1 ? 0 : -180);
        setTurn({ to, dir: d });
        await animate(angle, d === 1 ? -180 : 0, { duration: 0.95, ease: [0.45, 0.05, 0.25, 1] });
      }
      page.current = to;
      queue.current.shift();
      setAt(to);
      setTurn(null);
    }
    busy.current = false;
  };

  const left = turn?.dir === -1 ? turn.to : at;
  const right = turn?.dir === 1 ? turn.to : at;
  const low = turn ? Math.min(at, turn.to) : 0;
  const aim = turn?.to ?? at;

  return (
    <div className="planner">
      <div className="book">
        <Month id={MONTHS[left]} />
        <Path id={MONTHS[right]} />
        {turn && (
          <motion.div className="leaf" style={{ rotateY: angle }} aria-hidden="true" inert>
            <div className="leaf-face"><Path id={MONTHS[low]} /><motion.i style={{ opacity: shade }} /></div>
            <div className="leaf-face leaf-back"><Month id={MONTHS[low + 1]} /><motion.i style={{ opacity: shade }} /></div>
          </motion.div>
        )}
        <div className="rings" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} />)}</div>
      </div>
      <div className="planner-nav">
        <button type="button" className="corner" onClick={() => go(-1)} disabled={aim === 0}>
          {aim > 0 ? `Back to ${monthName(MONTHS[aim - 1])}` : "First month"}
        </button>
        <button type="button" className="corner" onClick={() => go(1)} disabled={aim === MONTHS.length - 1}>
          {aim < MONTHS.length - 1 ? `Turn to ${monthName(MONTHS[aim + 1])}` : "Last planned month"}
        </button>
      </div>
    </div>
  );
}
