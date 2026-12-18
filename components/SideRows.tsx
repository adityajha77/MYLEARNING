import { CATEGORIES } from "@/content/categories";
import { SHELVES, onSide } from "@/content/shelves";
import { ZipLink } from "./Zip";

// The home page's list of subjects: just words, one row each, and a way in.
// The whole row is the link, so it is easy to hit; the Explore pill says what happens.

export function SideRows() {
  return (
    <ol className="sides">
      {CATEGORIES.map((c, i) => {
        const { posted, planned } = onSide(c.side);
        const shelves = SHELVES.filter((s) => s.side === c.side).map((s) => s.title);
        return (
          <li key={c.side} style={{ "--c": c.colour } as React.CSSProperties}>
            <ZipLink href={c.href} className="side-row">
              <span className="side-no">{String(i + 1).padStart(2, "0")}</span>
              <span className="side-main">
                <span className="side-name">{c.side}</span>
                <span className="side-line">{c.text}</span>
              </span>
              <span className="side-meta">
                <span className="side-shelves">{shelves.join(" · ")}</span>
                <span className="side-count">
                  {posted.length ? <><b>{posted.length}</b> to try, </> : null}
                  <b>{planned.length}</b> coming
                </span>
              </span>
              <span className="side-go">
                Explore
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 10h11M11 5l5 5-5 5" /></svg>
              </span>
            </ZipLink>
          </li>
        );
      })}
    </ol>
  );
}
