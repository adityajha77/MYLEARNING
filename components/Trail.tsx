import { LESSONS, NEXT } from "@/content/lessons";
import { shortDate } from "@/lib/dates";
import { Gardener } from "./Gardener";
import { PencilLine } from "./PencilLine";
import { Sprout } from "./Plants";
import { ZipLink } from "./Zip";

// Small pencil doodles that grow out of the line at each milestone he passes.
const DOODLES = [
  "M0 -6L3 -15 6 -6 15 -6 8 0 11 9 3 4 -5 9 -2 0 -9 -6Z", // star
  "M0 0C-8 0 -8 -12 0 -12S10 0 0 2 -14 -4 -12 -14 4 -26 12 -14", // spiral
  "M-6 4C-6 -2 -12 -6 -12 -13A12 12 0 0 1 12 -13C12 -6 6 -2 6 4ZM-5 9H5M-3 13H3", // bulb
  "M-12 2C-20 2 -20 -10 -11 -9-10 -18 4 -20 6 -11 14 -14 20 -4 12 2Z", // cloud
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
                  <svg className="trail-doodle" viewBox="-24 -30 48 48" aria-hidden="true"><path d={DOODLES[i % DOODLES.length]} pathLength={1} /></svg>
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
