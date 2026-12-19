Explain Catalan numbers to me and write the code in C++.

Theory, short and concrete
1. Define C(n) by what it counts: balanced strings of n bracket pairs. List all of them for n = 0 to 3 (1, 1, 2, 5).
2. Derive the recurrence from one split: the first "(" closes at some point, with i pairs inside and n - 1 - i after, so C(n) = sum of C(i) * C(n - 1 - i) for i from 0 to n - 1, and C(0) = 1. Work out C(3) by hand with it.
3. Give the closed form C(n) = C(2n, n) / (n + 1) and say in one sentence why it matches.
4. Name four other things it counts: binary trees with n nodes, triangulations of a polygon with n + 2 sides, mountain ranges of n up and n down strokes, and ways to put brackets around n + 1 factors.

Code, one C++ file
- catalanTable(n): bottom-up table, O(n^2) time, O(n) memory, using long long.
- catalanFormula(n): the closed form, building C(2n, n) one factor at a time with r = r * (2n - i) / (i + 1), so every step stays a whole number.
- catalanMod(n): the answer modulo 1e9 + 7 for large n, dividing with Fermat's little theorem (multiply by x^(MOD - 2)), with fast exponentiation.
- main() prints C(0) to C(10), checks the formula against the table, and prints catalanMod(1000000).

Rules
- Comment each function with its time cost and the largest n it is exact for (35 for the table, 30 for the formula, because C(36) does not fit in 64 bits).
- Keep comments to one or two lines, in plain words.
- Show the expected output for n = 0 to 10.

Check before you finish
- C(10) = 16796 from both the table and the formula.
- No intermediate value overflows for the limits you state.
