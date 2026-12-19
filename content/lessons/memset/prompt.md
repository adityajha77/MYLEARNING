Show me how to use memset to reset DP tables in C++ for competitive programming.

Explain
1. memset(p, byte, size) writes the same byte into every byte of memory. It does not write numbers.
2. So for a 4-byte int only values whose four bytes are all the same come out right:
   - 0x00 gives 0
   - 0xFF (pass -1) gives -1
   - 0x3f gives 0x3f3f3f3f = 1061109567, a common "infinity", because adding two of them still fits in an int
   - 0x01 gives 16843009, not 1. Show this as the classic mistake.
3. sizeof dp is the whole table only for a real array. On a vector or a pointer it is 24 or 8 bytes, so memset silently clears almost nothing.

Code, one C++ file
- const int N = 1005; int dp[N][N]; as a global, with the nested-vector alternative in a comment for comparison.
- A memoised LCS with int &res = dp[i][j]; and "if (res != -1) return res;".
- A minimum-cost grid path that starts from memset(best, 0x3f, sizeof best).
- A comment block listing what memset cannot do, and fill(&dp[0][0], &dp[0][0] + N * N, value) for other values.
- main() with t test cases that resets only the rows and columns each test uses, and a comment on why clearing the whole table every test can time out.

Rules
- Short comments in plain words.
- State the time cost of a full reset (N * N per test).

Check before you finish
- The code compiles with g++ -std=c++17.
- The LCS of "abcde" and "ace" is 3.
