import { readFile } from "node:fs/promises";
import path from "node:path";
import { createHighlighter, type ThemeRegistration } from "shiki";
import type { Lesson } from "@/content/lessons/types";

export type Line = { text: string; color: string }[];
export type Range = { from: number; to: number; key: number };

// Earth tones only: yellow is kept for what the gardener underlines.
const soil: ThemeRegistration = {
  name: "soil",
  type: "dark",
  colors: { "editor.background": "#231d19", "editor.foreground": "#ece6dd" },
  tokenColors: [
    { scope: ["comment", "punctuation.definition.comment"], settings: { foreground: "#c0b3a5" } },
    { scope: ["string", "string.template", "punctuation.definition.string"], settings: { foreground: "#a9cf8d" } },
    { scope: ["keyword", "storage", "keyword.operator"], settings: { foreground: "#e3a987" } },
    { scope: ["support.type.property-name", "variable.css", "variable.argument.css"], settings: { foreground: "#f1d9a8" } },
    { scope: ["constant.numeric", "constant.language", "constant.other.color", "support.constant", "keyword.other.unit"], settings: { foreground: "#9fcfc6" } },
    { scope: ["entity.name.tag", "entity.name.function", "support.function"], settings: { foreground: "#f1d9a8" } },
    { scope: ["entity.name.type", "support.type", "support.class"], settings: { foreground: "#c9c0e0" } },
  ],
};

const highlighter = createHighlighter({ themes: [soil], langs: ["tsx", "css", "cpp", "bash"] });

export async function loadLesson(lesson: Lesson) {
  const dir = path.join(process.cwd(), "content", "lessons", lesson.slug);
  const [code, prompt] = await Promise.all([
    readFile(path.join(dir, lesson.file), "utf8"),
    readFile(path.join(dir, "prompt.md"), "utf8"),
  ]);
  const source = code.replace(/\r\n/g, "\n").trimEnd();
  const { tokens } = (await highlighter).codeToTokens(source, { lang: lesson.file.endsWith(".css") ? "css" : lesson.file.endsWith(".cpp") ? "cpp" : lesson.file.endsWith(".sh") ? "bash" : "tsx", theme: "soil" });
  const lines: Line[] = tokens.map((l) => l.map((t) => ({ text: t.content, color: t.color ?? "#ece6dd" })));

  const raw = source.split("\n");
  const find = (text: string) => {
    const i = raw.findIndex((l) => l.includes(text));
    if (i < 0) throw new Error(`Lesson "${lesson.slug}": no line in ${lesson.file} contains "${text}". Update the step in lesson.ts.`);
    return i;
  };
  const ranges: Range[] = lesson.steps.map((s) => ({ from: find(s.from), to: find(s.to), key: find(s.key) }));
  return { source, lines, ranges, prompt: prompt.replace(/\r\n/g, "\n").trim() };
}
