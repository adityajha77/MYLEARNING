import type { Lesson, Planned } from "@/content/lessons/types";
import { CATEGORIES } from "@/content/categories";
import { shortDate } from "@/lib/dates";
import { Cover } from "./Covers";
import { Sprout } from "./Plants";
import { ZipLink } from "./Zip";

/** "No. 003 · 17 Dec": where a lesson sits in the whole run, and its day. */
function Pill({ no, date }: { no?: number; date: string }) {
  if (!no) return null;
  return <span className="pill">No. {String(no).padStart(3, "0")} · {shortDate(date)}</span>;
}

/** Tags on the home page's newest cards: how new it is, its subject and its day. */
function Fresh({ lesson, label }: { lesson: Lesson; label?: string }) {
  const colour = CATEGORIES.find((c) => c.side === lesson.side)?.colour;
  return (
    <span className="fresh-tags">
      {label && <span className="fresh-new" data-first={label === "Newest" || undefined}>{label}</span>}
      <span className="fresh-side"><i style={{ background: colour }} />{lesson.side}</span>
      <span className="fresh-date">{shortDate(lesson.date)}</span>
    </span>
  );
}

export function LessonCard({ lesson, level = 3, no, fresh }: { lesson: Lesson; level?: 2 | 3; no?: number; fresh?: string | null }) {
  const H = level === 2 ? "h2" : "h3";
  return (
    <ZipLink href={`/lessons/${lesson.slug}`} className="lesson-card">
      <Cover slug={lesson.slug} />
      <Pill no={no} date={lesson.date} />
      {fresh !== undefined && <Fresh lesson={lesson} label={fresh ?? undefined} />}
      <H>{lesson.title}</H>
      <p>{lesson.summary}</p>
    </ZipLink>
  );
}

export function PlannedCard({ lesson, no }: { lesson: Planned; no?: number }) {
  return (
    <div className="planned-card">
      <span className="planned-sprout"><Sprout /></span>
      <Pill no={no} date={lesson.date} />
      <h3>{lesson.title}</h3>
      <p>Coming {shortDate(lesson.date)}</p>
    </div>
  );
}
