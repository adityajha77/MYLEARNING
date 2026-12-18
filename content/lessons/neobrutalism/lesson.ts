import type { Lesson } from "../types";

export const lesson: Lesson = {
  slug: "neobrutalism",
  tag: "Neobrutalism",
  title: "Neobrutalism in four rules",
  summary: "Flat colour, a black line, a shadow with no blur, and buttons that push down onto it. That is the whole style.",
  side: "Frontend",
  shelf: "styles",
  date: "2026-12-17",
  bloom: "block",
  file: "brutal.css",
  source: {
    before: "These are the real values from",
    label: "my portfolio",
    href: "https://adityakrjha.vercel.app/",
    after: ", where every card, chip and button uses the same line and shadow.",
  },
  steps: [
    {
      title: "Fill it with one flat colour",
      text: "No gradients and no transparency. The fill is a variable, so a pink card and a yellow card share one class.",
      from: "--paint",
      to: "--paint",
      key: "--paint",
    },
    {
      title: "Draw a black line around it",
      text: "The same 2.4px line goes on every surface. It separates things, so you need no grey borders or background tints.",
      from: "--line: 2.4px",
      to: "border: var(--line)",
      key: "border: var(--line)",
    },
    {
      title: "Drop a shadow with no blur",
      text: "Offset 4px right and 4px down with zero blur. It reads as a solid block, like a paper cut-out.",
      from: "box-shadow: var(--drop)",
      to: "box-shadow: var(--drop)",
      key: "box-shadow: var(--drop)",
    },
    {
      title: "Let buttons land on their shadow",
      text: "Move the button by exactly the shadow's size and remove the shadow. It looks pushed in, and nothing around it moves.",
      from: ".brutal-button:active",
      to: "box-shadow: 0 0 0 #111",
      key: "transform: translate",
    },
  ],
  takeaways: [
    { title: "The style is four numbers", text: "Line, corner, shadow and fill. Keep them in variables and the whole site changes together." },
    { title: "Repeat the line, ration the colour", text: "It looks designed because the border never changes. Save the loudest fill for one thing per screen." },
    { title: "It is easy to read", text: "Black on bright flat colour passes contrast checks with room to spare, and every control has a visible edge." },
  ],
};
