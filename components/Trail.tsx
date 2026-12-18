import { LESSONS, NEXT } from "@/content/lessons";
import { shortDate } from "@/lib/dates";
import { Gardener } from "./Gardener";
import { PencilLine } from "./PencilLine";
import { Sprout } from "./Plants";
import { ZipLink } from "./Zip";

// Small pencil doodles that grow out of the line at each milestone he passes.
const DOODLES = [
  "M0 -11C1 -3 3 -1 11 0 3 1 1 3 0 11-1 3-3 1-11 0-3-1-1-3 0-11Z", // sparkle
  "M-9 0L-3 7 10-8", // tick
  "M0 9C-12 1-11-9-5-9-2-9 0-6 0-5 0-6 2-9 5-9 11-9 12 1 0 9Z", // heart
  "M0 0C3 0 3-4 0-4S-5 0-2 4 7 4 7-2 1-10-6-6", // swirl
];

/** A short stretch of the timeline for the homepage: older posts, the newest, what is next. */
export function Trail() {
  const posted = [...LESSONS.slice(0, 3)].reverse();
  const next = NEXT.slice(0, 3);
  return (
    <PencilLine>
    <ol className="trail" aria-label="Recent and coming lessons">
      {posted.map((l, i) => {
        const newest = i === posted.length - 1;
        return (
          <li key={l.slug} data-newest={newest || undefined}>
            <span className="trail-top">
              {newest ? (
                <><span className="flag">Recent</span><Gardener pose="wave" className="trail-man" /></>
              ) : (
                <>
                  <svg className="trail-doodle" viewBox="-14 -14 28 28" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={DOODLES[i % DOODLES.length]} pathLength={1} /></svg>
                  <span className="trail-dot" />
                </>
              )}
            </span>
            <ZipLink href={`/lessons/${l.slug}`}>{l.tag}</ZipLink>
            <small>{shortDate(l.date)}</small>
          </li>
        );
      })}
      {next.map((l) => (
        <li key={l.title} data-next>
          <span className="trail-top"><span className="trail-sprout"><Sprout /></span></span>
          <span>{l.title}</span>
          <small>{shortDate(l.date)}</small>
        </li>
      ))}
    </ol>
    </PencilLine>
  );
}
