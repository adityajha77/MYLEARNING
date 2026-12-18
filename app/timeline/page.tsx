import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Planner } from "@/components/Planner";

export const metadata: Metadata = { title: "Timeline", description: "What has been posted, what is newest and what is coming next." };

export default function Page() {
  return (
    <>
      <main id="main" className="wrap">
        <header className="page-head">
          <h1>A new lesson every Thursday</h1>
        </header>
        <Planner />
      </main>
      <Footer grass />
    </>
  );
}
