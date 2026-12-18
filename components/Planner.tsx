"use client";

import { animate, motion, useMotionValue, useTransform } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { LESSONS, NEXT } from "@/content/lessons";
import { dayOf, monthGrid, monthKey, monthName, shortDate } from "@/lib/dates";
import { Gardener } from "./Gardener";
import { Graphite } from "./Graphite";
import { Sprout } from "./Plants";
import { ZipLink } from "./Zip";

// An open ring planner. The left page is a month, the right page is the trail of
// posts through it. The gardener stands on the newest one.

type Stop = { date: string; title: string; slug?: string };

const STOPS: Stop[] = [...[...LESSONS].reverse().map((l) => ({ date: l.date, title: l.title, slug: l.slug })), ...NEXT.map((n) => ({ date: n.date, title: n.title }))];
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

/** The size of an element, kept up to date. */
function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useEffect(() => {
    const el = ref.current!;
    const ro = new ResizeObserver(() => setSize({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

function Path({ id }: { id: string }) {
  const stops = STOPS.filter((s) => monthKey(s.date) === id);
  const n = stops.length;
  const [box, { w, h }] = useSize<HTMLDivElement>();
  // Drawn in real pixels, so the pencil line's grain and rubbed spots keep their size.
  const y = (i: number) => (((i + 0.5) / n) * h).toFixed(1);
  const x = (i: number) => (((i % 2 ? 22 : 10) / 100) * w).toFixed(1);
  const route = (to: number, tail: boolean) => {
    let d = `M${x(0)} 0 L${x(0)} ${y(0)}`;
    for (let i = 1; i <= to; i++) {
      const m = ((Number(y(i - 1)) + Number(y(i))) / 2).toFixed(1);
      d += ` C${x(i - 1)} ${m} ${x(i)} ${m} ${x(i)} ${y(i)}`;
    }
    return tail ? d + ` L${x(to)} ${h}` : d;
  };
  const d = route(n - 1, true);
  // Pencil up to the newest lesson, dots after it. A month that is all past is pencil all the way.
  const k = stops.findIndex((s) => s.slug === NEWEST);
  const last = stops.findIndex((s) => !s.slug);
  const upTo = k >= 0 ? k : last === -1 ? n : last - 1;
  const drawn = upTo < 0 ? "" : upTo >= n ? route(n - 1, true) : route(upTo, false);
  return (
    <div className="sheet sheet-right">
      <div ref={box} className="path">
        {w > 0 && (
          <svg viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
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
