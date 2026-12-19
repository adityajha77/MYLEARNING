import type { Lesson } from "../types";

export const lesson: Lesson = {
  slug: "memset",
  tag: "memset for DP",
  title: "memset: one line to reset a DP table",
  summary: "Skip the nested vectors. memset(dp, -1, sizeof dp) clears a table of any size, as long as you know which values it can write.",
  side: "DSA",
  shelf: "patterns",
  date: "2026-12-19",
  bloom: "block",
  file: "memo.cpp",
  source: {
    before: "This is how I start most DP problems on",
    label: "Codeforces",
    href: "https://codeforces.com/",
    after: ": a global array, one memset, and -1 meaning not worked out yet.",
  },
  steps: [
    {
      title: "Declare the table once, globally",
      text: "A fixed-size global array can have as many dimensions as you like, and it costs one line. The nested vector version needs every size spelled out.",
      from: "const int N = 1005;",
      to: "int dp[N][N];",
      key: "int dp[N][N];",
    },
    {
      title: "Use -1 as not worked out yet",
      text: "Before computing a state, check its cell. Anything other than -1 was already solved, so return it. The reference means writing res also writes the table.",
      from: "int lcs(int i, int j) {",
      to: "return res = max(lcs(i + 1, j), lcs(i, j + 1));",
      key: "if (res != -1) return res;",
    },
    {
      title: "Fill with 0x3f for infinity",
      text: "memset writes bytes, not numbers. Every byte 0x3f makes each int 1061109567: big enough to lose every min, small enough that adding two does not overflow.",
      from: "// Minimum-cost DP wants",
      to: "return best[n - 1][m - 1];",
      key: "memset(best, 0x3f, sizeof best);",
    },
    {
      title: "Know where it breaks",
      text: "Byte 1 makes 16843009, not 1. On a vector or a pointer, sizeof is the size of the handle, not the data. And with many tests, clear only the part you used.",
      from: "// What memset cannot do:",
      to: "memset(dp[i], -1, sizeof(int) * (b.size() + 1));",
      key: "memset(dp[i], -1, sizeof(int) * (b.size() + 1));",
    },
  ],
  takeaways: [
    { title: "Three values work", text: "0 gives 0, -1 gives -1, and 0x3f gives a safe infinity. Every byte of the int is the same, so the number comes out right. Anything else needs fill." },
    { title: "Only on real arrays", text: "sizeof dp is the whole table only when dp is an array. For vectors use assign or fill, or the bug is silent." },
    { title: "Mind the reset cost", text: "memset is fast, but it still touches every byte. With thousands of tests, reset just the rows and columns the test used." },
  ],
};
