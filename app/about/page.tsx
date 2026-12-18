import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Gardener } from "@/components/Gardener";
import "@/content/lessons/glass/glass.css";

export const metadata: Metadata = { title: "About", description: "Aditya Kumar Jha builds full stack products and teaches how they work." };

const FACTS = [
  ["30+ merged pull requests", "VS Code, n8n and Hono"],
  ["800+ problems solved", "Codeforces Specialist"],
  ["Built Helix at HPE", "Server booking and telemetry"],
];

export default function Page() {
  return (
    <>
      <main id="main" className="canopy">
        <div className="glass about">
          <h1>I’m Aditya. I build things, then show how they work.</h1>
          <p className="about-text">MyLearning is where I take my own projects apart. I write down what I learned so friends, and anyone else, can use it.</p>
          <div className="about-go">
            <a className="btn btn-chalk" href="https://adityakrjha.vercel.app/">See my portfolio</a>
            <a className="quiet" href="https://www.youtube.com/@adityakrjha22">Watch me teach on YouTube</a>
          </div>
          <ul className="about-facts">
            {FACTS.map(([a, b]) => <li key={a}><strong>{a}</strong>{b}</li>)}
          </ul>
          <Gardener pose="wave" className="about-man" />
        </div>
      </main>
      <Footer />
    </>
  );
}
