"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Lesson, Theory } from "@/content/lessons/types";
import type { Line, Range } from "@/lib/source";
import { CodePanel } from "./CodePanel";
import { DEMOS, SHOWS } from "./demos";
import { GrassStrip } from "./GrassStrip";
import { PlayIcon } from "./Icons";
import { ZipLink } from "./Zip";

type Props = { lesson: Lesson; lines: Line[]; ranges: Range[]; source: string; prompt: string };

const READ = 2900; // ms each step stays up while the steps play themselves

/** The reading section: a heading on the left, plain paragraphs on the right. */
function Reading({ parts }: { parts: Theory[] }) {
  return (
    <div className="wrap read">
      {parts.map((p) => {
        const Show = p.show ? SHOWS[p.show] : undefined;
        return (
        <section key={p.title} className="read-part">
          <h2>{p.title}</h2>
          <div>
            {p.text.map((t) => <p key={t}>{t}</p>)}
            {p.table && (
              <table className="read-table">
                <caption>{p.table.caption}</caption>
                <thead><tr>{p.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
                <tbody>
                  {p.table.rows.map(([name, ...cells]) => (
                    <tr key={name}>
                      <th scope="row">{name}</th>
                      {cells.map((c, i) => <td key={i}><small aria-hidden="true">{p.table!.head[i + 1]}</small>{c}</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
          {Show && <Show />}
        </section>
        );
      })}
    </div>
  );
}

export function LessonView({ lesson, lines, ranges, source, prompt }: Props) {
  const { Demo, Mini } = DEMOS[lesson.slug];
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0); // goes up by one on every play, so a repeat click plays again
  const [auto, setAuto] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const steps = useRef<HTMLDivElement>(null);
  const count = lesson.steps.length;

  const show = useCallback((i: number) => {
    setStep(i);
    setRun((r) => r + 1);
  }, []);
  const pick = (i: number) => {
    clearTimeout(timer.current);
    setAuto(false);
    show(i);
  };
  const playAll = useCallback(() => {
    clearTimeout(timer.current);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return show(0);
    setAuto(true);
    const go = (i: number) => {
      show(i);
      timer.current = setTimeout(() => (i + 1 < count ? go(i + 1) : setAuto(false)), READ);
    };
    go(0);
  }, [count, show]);

  // Plays through once by itself, the first time it is on screen.
  useEffect(() => {
    const seen = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        seen.disconnect();
        playAll();
      },
      { threshold: 0.35 },
    );
    seen.observe(steps.current!);
    return () => {
      seen.disconnect();
      clearTimeout(timer.current);
    };
  }, [playAll]);

  const inside = lesson.source.href.startsWith("/");
  return (
    <>
      <section className="wrap demo" aria-label="Live demo"><Demo /></section>
      {lesson.theory && <Reading parts={lesson.theory} />}
      <GrassStrip />

      <section className="soil dig-site" aria-labelledby="how">
        <div className="wrap how">
          <div className="how-steps" ref={steps}>
            <h2 id="how">How it works</h2>
            <button type="button" className="mini-play" onClick={playAll} aria-label="Play all the steps again">
              <Mini step={step} run={run} />
              {!auto && <span className="mini-again"><PlayIcon />Play again</span>}
            </button>
            <ol>
              {lesson.steps.map((s, i) => (
                <li key={s.title}>
                  <button type="button" className="step" aria-current={i === step ? "step" : undefined} data-auto={(auto && i === step) || undefined} onClick={() => pick(i)}>
                    <span className="step-n">{i + 1}</span>
                    <span>
                      <span className="step-title">{s.title}</span>
                      <span className="step-text">{s.text}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <CodePanel file={lesson.file} lines={lines} range={ranges[step]} source={source} prompt={prompt} />
        </div>

        <div className="wrap take">
          <h2>Key takeaways</h2>
          <ul>
            {lesson.takeaways.map((t) => (
              <li key={t.title}>
                <h3>{t.title}</h3>
                <p>{t.text}</p>
              </li>
            ))}
          </ul>
          <p className="source">
            {lesson.source.before} {inside ? <ZipLink href={lesson.source.href}>{lesson.source.label}</ZipLink> : <a href={lesson.source.href}>{lesson.source.label}</a>}
            {lesson.source.after}
          </p>
        </div>
      </section>
    </>
  );
}
