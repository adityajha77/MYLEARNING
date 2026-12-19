import { FootMan } from "./FootMan";
import { GrassStrip } from "./GrassStrip";
import { ZipLink } from "./Zip";

/** The foot of every page. The grass grows along its bottom edge. */
export function Footer() {
  return (
    <>
      <footer className="soil foot">
        <div className="wrap foot-mark" aria-hidden="true">
          <span className="foot-word">MyLearning</span>
          <FootMan />
        </div>
        <div className="wrap foot-row">
          <p>Made by <a className="foot-me" href="https://adityakrjha.vercel.app/">Aditya Kumar Jha</a>. Copy anything you find useful.</p>
          <nav aria-label="Elsewhere">
            <ZipLink href="/timeline">Timeline</ZipLink>
            <a href="https://github.com/adityajha77">GitHub</a>
            <a href="https://www.youtube.com/@adityakrjha22">YouTube</a>
            <a href="https://x.com/aditya__jha7">X</a>
          </nav>
        </div>
        <GrassStrip />
      </footer>
    </>
  );
}
