import type { Lesson } from "../types";

export const lesson: Lesson = {
  slug: "page-scribble",
  tag: "Page scribble",
  title: "Change pages behind one big scribble",
  summary: "A single line draws itself across the screen until nothing shows, the page swaps underneath, and the line wipes itself away.",
  side: "Frontend",
  shelf: "motion",
  date: "2026-12-17",
  bloom: "scribble",
  file: "scribble.tsx",
  source: {
    before: "Simplified from",
    label: "PageTransition.tsx in wrap2026",
    href: "https://github.com/adityajha77/wrap2026/blob/7735619eac9a7fad2d291ff1a77a19a0d27ebbbe/components/PageTransition.tsx",
    after: ", where it runs on every page change.",
  },
  steps: [
    {
      title: "Start with one long line",
      text: "It is a single SVG path that zigzags from corner to corner, not a set of shapes. That is why it moves like a pen.",
      from: "export const ZIGZAG",
      to: "C 920 660",
      key: "M -80 140",
    },
    {
      title: "Hide it, then let it draw",
      text: "Make one dash as long as the line and push it back by the same length, and nothing shows. Slide that offset to zero and the line draws itself.",
      from: "path.style.strokeDasharray",
      to: "path.style.strokeDashoffset",
      key: "path.style.strokeDashoffset",
    },
    {
      title: "Thicken it until the gaps close",
      text: "The stroke grows from 40 to 330 while it draws. By the last pass the strokes overlap and the page is gone.",
      from: "path.style.strokeWidth",
      to: "path.style.strokeWidth",
      key: "path.style.strokeWidth",
    },
    {
      title: "Swap the page while nobody can see",
      text: "The new page loads under the cover. If it takes longer than 2.5 seconds the line leaves anyway, so nobody gets stuck.",
      from: "await play(path.current, 0, COVER)",
      to: "await Promise.race",
      key: "await Promise.race",
    },
    {
      title: "Keep drawing past the end",
      text: "The offset carries on below zero, so the line leaves from the corner where it started. Nothing plays backwards.",
      from: "const cover = part",
      to: "const wipe = part",
      key: "const wipe = part",
    },
  ],
  takeaways: [
    { title: "Make time an input", text: "drawAt takes a moment and returns a whole picture. That is the reason the slider above can stop anywhere." },
    { title: "Hide the wait inside the motion", text: "Loading happens under the cover, so people see one movement and not a blank page." },
    { title: "Always leave a way out", text: "Cap the wait, and skip the animation for anyone who asks for less motion." },
  ],
};
