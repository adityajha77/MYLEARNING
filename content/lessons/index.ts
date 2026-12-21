import { lesson as catalan } from "./catalan/lesson";
import { lesson as memset } from "./memset/lesson";
import { lesson as domain } from "./domain/lesson";
import { lesson as glass } from "./glass/lesson";
import { lesson as neobrutalism } from "./neobrutalism/lesson";
import { lesson as scaling } from "./scaling/lesson";
import { lesson as pageScribble } from "./page-scribble/lesson";
import type { Lesson, Planned } from "./types";

/** Published lessons, newest first. Each one is a plant in the meadow and a stop on the timeline. */
export const LESSONS: Lesson[] = [scaling, domain, memset, catalan, neobrutalism, glass, pageScribble];

/** Planned lessons, in order. One a week. Change a date here and every page follows. */
export const NEXT: Planned[] = [
  { title: "A bento grid that reflows by itself", side: "Frontend", shelf: "styles", date: "2026-12-24" },
  { title: "A theme colour that spreads from the button", side: "Frontend", shelf: "motion", date: "2026-12-31" },
  { title: "Saving everything inside a link", side: "Backend", shelf: "data", date: "2027-01-07" },
  { title: "A hero that shows the product", side: "Frontend", shelf: "heroes", date: "2027-01-14" },
  { title: "An API route that survives a busy day", side: "Backend", shelf: "apis", date: "2027-01-21" },
  { title: "A navbar that folds away as you scroll", side: "Frontend", shelf: "navbars", date: "2027-01-28" },
  { title: "A cursor that turns the way it moves", side: "Frontend", shelf: "motion", date: "2027-02-04" },
  { title: "A footer worth scrolling to", side: "Frontend", shelf: "footers", date: "2027-02-11" },
  // Placeholders: stand-in topics for the new categories. Replace each with what you learned.
  { title: "Sliding window, one step at a time", side: "DSA", shelf: "patterns", date: "2027-02-18", placeholder: true },
  { title: "A Dockerfile that builds in seconds", side: "DevOps", shelf: "containers", date: "2027-02-25", placeholder: true },
  { title: "Signing in with a wallet", side: "Web3", shelf: "wallets", date: "2027-03-04", placeholder: true },
  { title: "Breadth-first search you can watch", side: "DSA", shelf: "graphs", date: "2027-03-11", placeholder: true },
  { title: "A pipeline that tests every push", side: "DevOps", shelf: "pipelines", date: "2027-03-18", placeholder: true },
  { title: "A first smart contract, read line by line", side: "Web3", shelf: "contracts", date: "2027-03-25", placeholder: true },
  { title: "Gradient descent you can watch", side: "AI/ML", shelf: "learning", date: "2027-04-01", placeholder: true },
  { title: "A tiny search that answers from your notes", side: "AI/ML", shelf: "llm-apps", date: "2027-04-08", placeholder: true },
];
