import { LessonCard } from "@/components/Cards";
import { Footer } from "@/components/Footer";
import { Meadow } from "@/components/Meadow";
import { Deck } from "@/components/Deck";
import { HeroWords } from "@/components/HeroWords";
import { SideRows } from "@/components/SideRows";
import { Trail } from "@/components/Trail";
import { ZipLink } from "@/components/Zip";
import { LESSONS, NEXT } from "@/content/lessons";
import { longDate } from "@/lib/dates";

const daysApart = (a: string, b: string) => Math.abs(Date.parse(b) - Date.parse(a)) / 86_400_000;

export default function Home() {
  const fresh = LESSONS.slice(0, 3);
  const next = NEXT[0];
  return (
    <>
      <main id="main">
        <section className="hero">
          <div className="wrap hero-grid">
            <div className="hero-copy">
              <HeroWords />
              <p>What I learned in frontend, backend, Web3, AI/ML, DSA and DevOps. Try each idea live, then copy the code or the AI prompt.</p>
              <ZipLink href={`/lessons/${fresh[0].slug}`} className="btn btn-ink">Open the newest lesson</ZipLink>
            </div>
            <Deck />
          </div>
          <Meadow plants={fresh.map(({ slug, tag, bloom }) => ({ slug, tag, bloom }))} sprouts={Math.min(6, NEXT.length)} />
        </section>

        <section id="lessons" className="soil under" aria-label="Newest lessons">
          <div className="wrap under-grid">
            {fresh.map((l, i) => (
              <div key={l.slug}>
                <svg className="root" viewBox="0 0 120 120" aria-hidden="true">
                  <path d="M60 0c-6 22 8 34 2 56s-8 34 0 64" />
                  <path d="M62 40c14 8 18 22 34 26M61 62c-14 6-16 20-34 24M58 84c10 6 12 16 22 20" />
                </svg>
                <LessonCard lesson={l} level={2} fresh={i === 0 ? "Newest" : daysApart(l.date, fresh[0].date) <= 7 ? "New" : null} />
              </div>
            ))}
          </div>
        </section>

        <div className="field">
          <span className="field-haze" aria-hidden="true"><i /><i /><i /><i /></span>
        <section className="wrap band" aria-labelledby="parts">
          <h2 id="parts">What are you building?</h2>
          <SideRows />
        </section>

        <section className="wrap band soon" aria-labelledby="soon">
          <div className="soon-head">
            <h2 id="soon">{next.title} lands on {longDate(next.date)}</h2>
            <ZipLink href="/timeline" className="quiet">Open the timeline</ZipLink>
          </div>
          <Trail />
        </section>
        </div>
      </main>
      <Footer />
    </>
  );
}
