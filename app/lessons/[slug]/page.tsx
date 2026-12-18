import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonView } from "@/components/LessonView";
import { Footer } from "@/components/Footer";
import { ZipLink } from "@/components/Zip";
import { LESSONS, NEXT } from "@/content/lessons";
import { shortDate } from "@/lib/dates";
import { loadLesson } from "@/lib/source";

type Props = { params: Promise<{ slug: string }> };

export const dynamicParams = false;
export const generateStaticParams = () => LESSONS.map((l) => ({ slug: l.slug }));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const lesson = LESSONS.find((l) => l.slug === slug);
  return lesson ? { title: lesson.title, description: lesson.summary } : {};
}

export default async function LessonPage({ params }: Props) {
  const { slug } = await params;
  const lesson = LESSONS.find((l) => l.slug === slug);
  if (!lesson) notFound();
  const data = await loadLesson(lesson);
  // LESSONS is newest first, so the one after it in the list is older.
  const at = LESSONS.indexOf(lesson);
  const older = LESSONS[at + 1];
  const newer = LESSONS[at - 1];
  const soon = NEXT[0];
  return (
    <>
      <main id="main">
        <div className="wrap lesson-head">
          <h1>{lesson.title}</h1>
          <p>{lesson.summary}</p>
        </div>
        <LessonView key={lesson.slug} lesson={lesson} {...data} />
        <nav className="soil after" aria-label="More lessons">
          <div className="wrap pager">
            {older ? (
              <ZipLink href={`/lessons/${older.slug}`} className="pager-link" rel="prev">
                <small>Previous lesson</small>
                {older.title}
              </ZipLink>
            ) : <span />}
            {newer ? (
              <ZipLink href={`/lessons/${newer.slug}`} className="pager-link pager-next" rel="next">
                <small>Next lesson</small>
                {newer.title}
              </ZipLink>
            ) : soon && (
              <ZipLink href="/timeline" className="pager-link pager-next">
                <small>Next lesson, {shortDate(soon.date)}</small>
                {soon.title}
              </ZipLink>
            )}
          </div>
        </nav>
      </main>
      <Footer />
    </>
  );
}
