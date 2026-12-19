// Catalan numbers: 1, 1, 2, 5, 14, 42, 132, ...
// C(n) counts balanced strings of n bracket pairs, binary trees with n nodes,
// ways to cut a polygon with n + 2 sides into triangles, and many more.
#include <bits/stdc++.h>
using namespace std;

// Bottom-up table. O(n^2) time, O(n) memory. Exact up to n = 35.
vector<long long> catalanTable(int n) {
    vector<long long> c(n + 1, 0);
    c[0] = 1;  // zero pairs: one way, the empty string
    for (int k = 1; k <= n; k++) {
        // The first "(" closes somewhere. i pairs sit inside it,
        // the other k - 1 - i pairs come after it.
        for (int i = 0; i < k; i++)
            c[k] += c[i] * c[k - 1 - i];
    }
    return c;
}

// One value from the closed form C(n) = C(2n, n) / (n + 1). O(n). Exact up to n = 30.
long long catalanFormula(int n) {
    long long r = 1;
    for (int i = 0; i < n; i++)
        r = r * (2 * n - i) / (i + 1);  // after this step r = C(2n, i + 1)
    return r / (n + 1);
}

// Large n: the answer modulo a prime, dividing with Fermat's little theorem.
const long long MOD = 1'000'000'007;

long long power(long long b, long long e) {
    long long r = 1;
    b %= MOD;
    while (e > 0) {
        if (e & 1) r = r * b % MOD;
        b = b * b % MOD;
        e >>= 1;
    }
    return r;
}

long long catalanMod(int n) {
    long long top = 1, bottom = 1;  // (2n)! / n!  and  n!
    for (int i = 0; i < n; i++) {
        top = top * ((2LL * n - i) % MOD) % MOD;
        bottom = bottom * (i + 1) % MOD;
    }
    // Dividing by x is multiplying by x^(MOD - 2).
    return top * power(bottom, MOD - 2) % MOD * power(n + 1, MOD - 2) % MOD;
}

int main() {
    vector<long long> c = catalanTable(10);
    for (int n = 0; n <= 10; n++) cout << "C(" << n << ") = " << c[n] << '\n';
    cout << catalanFormula(10) << '\n';  // 16796, same as the table
    cout << catalanMod(1000000) << '\n';  // a million pairs, modulo 1e9 + 7
}
