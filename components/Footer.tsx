import { FootMan } from "./FootMan";
import { GrassStrip } from "./GrassStrip";
import { ZipLink } from "./Zip";

/** `grass` draws the ground line first, for pages that end above the ground. */
export function Footer({ grass }: { grass?: boolean }) {
  return (
    <>
      {grass && <GrassStrip />}
      <footer className="soil foot">
        <div className="wrap foot-mark" aria-hidden="true">
          <span className="log">
            <span className="log-bark" />
            <span className="foot-word">MyLearning</span>
            <span className="log-end" />
            <span className="log-sprout"><i /><i /></span>
          </span>
          <FootMan />
        </div>
        <div className="wrap foot-row">
          <p>Made by Aditya Kumar Jha. Copy anything you find useful.</p>
          <nav aria-label="Elsewhere">
            <ZipLink href="/timeline">Timeline</ZipLink>
            <a href="https://github.com/adityajha77">GitHub</a>
            <a href="https://www.youtube.com/@adityakrjha22">YouTube</a>
            <a href="https://x.com/aditya__jha7">X</a>
          </nav>
        </div>
      </footer>
    </>
  );
}
