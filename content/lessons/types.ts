export type Side = "Frontend" | "Backend" | "Web3" | "AI/ML" | "DSA" | "DevOps";
export type BloomKind = "scribble" | "block" | "glass";

export type Step = {
  title: string;
  text: string;
  /** First and last line to highlight, and the one the gardener underlines, found by their text. */
  from: string;
  to: string;
  key: string;
};

/** One part of the reading section. */
export type Theory = {
  title: string;
  text: string[];
  table?: { caption: string; head: string[]; rows: string[][] };
  /** A simulation to show under the text, registered as SHOWS in components/demos.tsx. */
  show?: string;
};

export type Lesson = {
  slug: string;
  /** Short name on the plant's tag. */
  tag: string;
  title: string;
  summary: string;
  side: Side;
  /** Which shelf it sits on, see content/shelves.ts. */
  shelf: string;
  /** Day it was posted, YYYY-MM-DD. */
  date: string;
  bloom: BloomKind;
  file: string;
  source: { before: string; label: string; href: string; after: string };
  /** For topics that need explaining more than code. Shown between the demo and the steps. */
  theory?: Theory[];
  steps: Step[];
  takeaways: { title: string; text: string }[];
};

/** A lesson that is planned but not written. `placeholder` marks a stand-in topic to replace with a real one. */
export type Planned = { title: string; side: Side; shelf: string; date: string; placeholder?: true };
