// memset for DP tables: one line to reset a table of any size.
// memset fills memory one byte at a time, which is why only a few values come out right.
#include <bits/stdc++.h>
using namespace std;

const int N = 1005;

// A fixed-size global array. Any number of dimensions, no nested vectors:
//   vector<vector<int>> dp(n + 1, vector<int>(m + 1, -1));
int dp[N][N];   // dp[i][j] = LCS of a[i..] and b[j..], or -1 if not worked out yet
string a, b;

int lcs(int i, int j) {
    if (i == (int)a.size() || j == (int)b.size()) return 0;
    int &res = dp[i][j];            // a reference, so writing res fills the table
    if (res != -1) return res;      // worked out before: reuse it
    if (a[i] == b[j]) return res = 1 + lcs(i + 1, j + 1);
    return res = max(lcs(i + 1, j), lcs(i, j + 1));
}

// Minimum-cost DP wants "infinity" instead of -1. Fill with the byte 0x3f:
// every int becomes 0x3f3f3f3f = 1061109567, and two of them added still fit in an int.
int cost[N][N], best[N][N];

int cheapest(int n, int m) {
    memset(best, 0x3f, sizeof best);
    best[0][0] = cost[0][0];
    for (int i = 0; i < n; i++)
        for (int j = 0; j < m; j++) {
            if (i > 0) best[i][j] = min(best[i][j], best[i - 1][j] + cost[i][j]);
            if (j > 0) best[i][j] = min(best[i][j], best[i][j - 1] + cost[i][j]);
        }
    return best[n - 1][m - 1];
}

// What memset cannot do:
//   memset(dp, 1, sizeof dp);   every int becomes 0x01010101 = 16843009, not 1
//   memset(v, -1, sizeof v);    v is a vector or a pointer: sizeof is 24 or 8 bytes, not the data
// For any other value use fill(&dp[0][0], &dp[0][0] + N * N, value).

int main() {
    int t;
    cin >> t;
    while (t--) {
        cin >> a >> b;
        // Reset only the rows and columns this test uses. Clearing all of dp
        // costs N * N every test, which times out when t is large.
        for (int i = 0; i <= (int)a.size(); i++)
            memset(dp[i], -1, sizeof(int) * (b.size() + 1));
        cout << lcs(0, 0) << '\n';
    }
}
