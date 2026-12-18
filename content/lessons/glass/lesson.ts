import type { Lesson } from "../types";

export const lesson: Lesson = {
  slug: "glass",
  tag: "Glass",
  title: "Glass panels you can still read",
  summary: "Blur hides the detail behind a panel, but the tint is what makes the text readable. Drag the pane around and watch the contrast change.",
  side: "Frontend",
  shelf: "styles",
  date: "2026-12-17",
  bloom: "glass",
  file: "glass.css",
  source: {
    before: "The same class holds the panel on the",
    label: "About page",
    href: "/about",
    after: " of this site.",
  },
  steps: [
    {
      title: "Blur what is behind",
      text: "backdrop-filter works on the picture, not on your text. It removes the small shapes that fight with letters.",
      from: "-webkit-backdrop-filter: blur(var(--blur))",
      to: "  backdrop-filter: blur(var(--blur))",
      key: "  backdrop-filter: blur(var(--blur))",
    },
    {
      title: "Tint it until text passes",
      text: "Blur alone leaves bright spots bright. A dark tint from the photo's own shadows brings white text past 4.5 to 1.",
      from: "background: rgb(14 32 18 / var(--tint))",
      to: "background: rgb(14 32 18 / var(--tint))",
      key: "background: rgb(14 32 18 / var(--tint))",
    },
    {
      title: "Light the edge",
      text: "A thin pale border and one highlight along the top make a tinted box look like a pane.",
      from: "border: 1px solid",
      to: "0 12px 32px",
      key: "inset 0 1px 0",
    },
    {
      title: "Plan for no glass",
      text: "Some browsers cannot blur, and some people switch transparency off. Both get a solid panel with the same text.",
      from: "@media (prefers-reduced-transparency",
      to: "    background: rgb(14 32 18);",
      key: "    background: rgb(14 32 18);",
    },
  ],
  takeaways: [
    { title: "Tint does the work", text: "If text is hard to read, raise the tint. More blur only makes the bright spot softer." },
    { title: "Test the brightest spot", text: "The panel is as readable as its worst corner. On a phone that corner is somewhere else." },
    { title: "Glass needs a picture", text: "On a plain background there is nothing to blur, so use a normal card." },
  ],
};
