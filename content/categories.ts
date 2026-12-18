import type { Side } from "./lessons/types";

export type Category = {
  side: Side;
  href: string;
  /** One line for the hero deck and the Learn menu. */
  line: string;
  /** The category page's headline and intro. */
  title: string;
  text: string;
  /** Card colour. White text on it must stay above 4.5:1. */
  colour: string;
  /** The verb that goes with it in the hero headline. */
  verb: string;
};

export const CATEGORIES: Category[] = [
  { side: "Frontend", href: "/frontend", line: "Grows where you can see it", title: "Frontend, sorted by the part you need", text: "Pick a shelf. Each lesson has a live demo, the code and a prompt that builds it.", colour: "#1E6B49", verb: "build" },
  { side: "Backend", href: "/backend", line: "Grows out of sight", title: "Backend, the part that holds it up", text: "These start in January. Each one comes out of a project that people already use.", colour: "#4A3426", verb: "build" },
  { side: "Web3", href: "/web3", line: "Keys, chains and contracts", title: "Web3 without the noise", text: "Wallets and contracts explained with small programs you can run, not price charts.", colour: "#5B2C6F", verb: "deploy" },
  { side: "AI/ML", href: "/ai-ml", line: "Models, drawn out", title: "AI and ML, one picture at a time", text: "How models learn and how to build with them, with the maths drawn instead of hidden.", colour: "#0F5E63", verb: "train" },
  { side: "DSA", href: "/dsa", line: "Algorithms, step by step", title: "DSA, one idea at a time", text: "Algorithms and data structures I found interesting, each one stepped through so you can watch it work.", colour: "#25467D", verb: "solve" },
  { side: "DevOps", href: "/devops", line: "From push to production", title: "DevOps, from push to production", text: "Containers and pipelines that make shipping boring, in the good way.", colour: "#9A3F1B", verb: "ship" },
];

export const category = (side: Side) => CATEGORIES.find((c) => c.side === side)!;
