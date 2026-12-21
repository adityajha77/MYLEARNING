import { LESSONS, NEXT } from "./lessons";
import type { Side } from "./lessons/types";

export type Shelf = { id: string; side: Side; title: string; text: string };

/** The shelves on each category page, in page order. */
export const SHELVES: Shelf[] = [
  { id: "styles", side: "Frontend", title: "Styles", text: "Whole looks, broken down into a few rules." },
  { id: "motion", side: "Frontend", title: "Motion", text: "Movement that explains what changed." },
  { id: "heroes", side: "Frontend", title: "Heroes", text: "The first screen, and what it has to say." },
  { id: "navbars", side: "Frontend", title: "Navbars", text: "Getting around without getting in the way." },
  { id: "footers", side: "Frontend", title: "Footers", text: "The last thing people see." },
  { id: "data", side: "Backend", title: "Data", text: "Where things are kept, and when you need no database." },
  { id: "apis", side: "Backend", title: "APIs", text: "Routes that stay fast and fail politely." },
  { id: "learning", side: "AI/ML", title: "How models learn", text: "Training, loss and the maths behind it, drawn out." },
  { id: "llm-apps", side: "AI/ML", title: "LLM apps", text: "Prompts, embeddings and search, built small enough to read." },
  { id: "patterns", side: "DSA", title: "Patterns", text: "Tricks that turn up in problem after problem." },
  { id: "graphs", side: "DSA", title: "Graphs", text: "Nodes, edges and the walks between them." },
  { id: "wallets", side: "Web3", title: "Wallets", text: "Signing in with a key, and what it proves." },
  { id: "contracts", side: "Web3", title: "Contracts", text: "Small programs that live on a chain." },
  { id: "containers", side: "DevOps", title: "Containers", text: "Packing an app so it runs the same everywhere." },
  { id: "hosting", side: "DevOps", title: "Hosting", text: "Getting an app off your laptop and onto its own address." },
  { id: "scaling", side: "DevOps", title: "Scaling", text: "Serving more people, first on one machine and then on many." },
  { id: "pipelines", side: "DevOps", title: "Pipelines", text: "Tests and deploys that run on every push." },
];

export const onShelf = (id: string) => ({
  posted: LESSONS.filter((l) => l.shelf === id),
  planned: NEXT.filter((n) => n.shelf === id),
});
export const onSide = (side: Side) => ({
  posted: LESSONS.filter((l) => l.side === side),
  planned: NEXT.filter((n) => n.side === side),
});
