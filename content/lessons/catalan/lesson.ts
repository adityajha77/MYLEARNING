import type { Lesson } from "../types";

export const lesson: Lesson = {
  slug: "catalan",
  tag: "Catalan numbers",
  title: "Catalan numbers, from one split",
  summary: "1, 1, 2, 5, 14, 42. One rule counts balanced brackets, tree shapes and polygon cuts. Here is the theory, and three ways to compute it in C++.",
  side: "DSA",
  shelf: "patterns",
  date: "2026-12-19",
  bloom: "scribble",
  file: "catalan.cpp",
  source: {
    before: "I keep this file in",
    label: "my Codeforces template",
    href: "https://codeforces.com/",
    after: " for problems that count bracket strings, tree shapes or ways to split something in two.",
  },
  steps: [
    {
      title: "Start from nothing",
      text: "With zero pairs there is exactly one string, the empty one. Every bigger count is built from this 1.",
      from: "vector<long long> c(n + 1, 0);",
      to: "c[0] = 1;",
      key: "c[0] = 1;",
    },
    {
      title: "Split at the first bracket",
      text: "The first ( closes somewhere. Say i pairs sit inside it and k - 1 - i come after. The inside and the outside are smaller problems, so multiply their counts and add up every i.",
      from: "for (int k = 1; k <= n; k++) {",
      to: "c[k] += c[i] * c[k - 1 - i];",
      key: "c[k] += c[i] * c[k - 1 - i];",
    },
    {
      title: "Or jump straight to one value",
      text: "The same numbers have a closed form, C(2n, n) / (n + 1). Building the binomial one factor at a time keeps every step a whole number.",
      from: "long long catalanFormula(int n) {",
      to: "return r / (n + 1);",
      key: "r = r * (2 * n - i) / (i + 1);",
    },
    {
      title: "Go big with a prime",
      text: "C(36) no longer fits in 64 bits. For large n, work modulo 1e9 + 7 and divide by multiplying with x to the power MOD - 2.",
      from: "long long catalanMod(int n) {",
      to: "return top * power(bottom, MOD - 2)",
      key: "return top * power(bottom, MOD - 2)",
    },
  ],
  takeaways: [
    { title: "Look for the split", text: "If one choice cuts a problem into an inside and an outside that are the same kind of problem, the answer is usually Catalan." },
    { title: "Know the first six", text: "1, 1, 2, 5, 14, 42. Brute force the small cases; if these come out, you have found the pattern." },
    { title: "Watch the size", text: "The table is exact up to n = 35 and the formula up to n = 30. Past that, ask for the answer modulo a prime." },
  ],
};
