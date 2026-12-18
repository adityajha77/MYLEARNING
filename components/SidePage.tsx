import { category } from "@/content/categories";
import type { Side } from "@/content/lessons/types";
import { LESSONS, NEXT } from "@/content/lessons";
import { SHELVES, onShelf } from "@/content/shelves";
import { LessonCard, PlannedCard } from "./Cards";
import { Footer } from "./Footer";
import { ManScene } from "./ManScene";
import { ViewSwitch, restoreView } from "./ViewSwitch";

// Every lesson, posted or planned, numbered in date order.
const ORDER = [...LESSONS.map((l) => ({ key: l.slug, date: l.date })), ...NEXT.map((n) => ({ key: n.title, date: n.date }))]
  .sort((a, b) => a.date.localeCompare(b.date))
  .map((l) => l.key);
const no = (key: string) => ORDER.indexOf(key) + 1;
const slot = (key: string, k: number) => ({ "--vt": `c${no(key)}`, "--k": k }) as React.CSSProperties;

/** A category page: one shelf after another. */
export function SidePage({ side }: { side: Side }) {
  const { title, text } = category(side);
  const shelves = SHELVES.filter((s) => s.side === side);
  return (
    <>
      <main id="main" className="wrap side">
        <script dangerouslySetInnerHTML={{ __html: restoreView }} />
        <header className="page-head">
          <h1>{title}</h1>
          <p>{text}</p>
          <nav className="jump" aria-label={`${side} shelves`}>
            {shelves.map((s) => {
              const { posted, planned } = onShelf(s.id);
              return <a key={s.id} href={`#${s.id}`}>{s.title}<small>{posted.length + planned.length}</small></a>;
            })}
          </nav>
          <ViewSwitch />
        </header>
        {shelves.map((s) => {
          const { posted, planned } = onShelf(s.id);
          return (
            <section key={s.id} id={s.id} className="shelf" aria-labelledby={`${s.id}-title`}>
              <div className="shelf-head">
                <h2 id={`${s.id}-title`}>{s.title}</h2>
                <p>{s.text}</p>
              </div>
              <div className="shelf-row">
                {posted.map((l, k) => <div key={l.slug} className="slot" data-k={k} style={slot(l.slug, k)}><LessonCard lesson={l} no={no(l.slug)} /></div>)}
                {planned.map((l, k) => <div key={l.title} className="slot" data-k={posted.length + k} style={slot(l.title, posted.length + k)}><PlannedCard lesson={l} no={no(l.title)} /></div>)}
              </div>
            </section>
          );
        })}
        <ManScene side={side} />
      </main>
      <Footer grass />
    </>
  );
}
