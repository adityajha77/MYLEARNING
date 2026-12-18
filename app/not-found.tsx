import { Footer } from "@/components/Footer";
import { ZipLink } from "@/components/Zip";

export default function NotFound() {
  return (
    <>
      <main id="main" className="wrap page-head lost">
        <h1>Nothing is planted here</h1>
        <p>The address may be mistyped, or the lesson has moved.</p>
        <ZipLink href="/timeline" className="btn btn-ink">See every lesson</ZipLink>
      </main>
      <Footer grass />
    </>
  );
}
