/* count.c — decider A's counting kernel: exact counts of d1 - d2 over all ordered pairs of a subset D of
   G = Z_p^r x Z_W, and the check that every nonzero g occurs exactly lambda times (and 0 occurs k times).
   Input on stdin: "p r W lambda k" then k element indices (index = (sum u_i p^i) * W + c). Output: one line of JSON.
   Integers throughout (64-bit counters). Built by decide.py with the system C compiler.                         MIT */
#include <stdio.h>
#include <stdlib.h>
#include <stdint.h>

int main(void) {
  long p, r, W, lam, k;
  if (scanf("%ld %ld %ld %ld %ld", &p, &r, &W, &lam, &k) != 5) { puts("{\"error\":\"header\"}"); return 2; }
  long P = 1; for (long i = 0; i < r; i++) P *= p;
  long v = P * W;
  long *u = malloc(sizeof(long) * k), *c = malloc(sizeof(long) * k);
  int64_t *cnt = calloc(v, sizeof(int64_t));
  if (!u || !c || !cnt) { puts("{\"error\":\"memory\"}"); return 2; }
  for (long i = 0; i < k; i++) { long x; if (scanf("%ld", &x) != 1) { puts("{\"error\":\"input\"}"); return 2; } u[i] = x / W; c[i] = x % W; }
  /* digit-wise subtraction mod p of the vector parts, as a table over P x P */
  long *usub = malloc(sizeof(long) * P * P);
  for (long a = 0; a < P; a++) for (long b = 0; b < P; b++) {
    long x = a, y = b, res = 0, place = 1;
    for (long i = 0; i < r; i++) { long d = ((x % p) - (y % p) + p) % p; res += d * place; place *= p; x /= p; y /= p; }
    usub[a * P + b] = res;
  }
  for (long i = 0; i < k; i++) {
    const long ui = u[i] * P, ci = c[i];
    for (long j = 0; j < k; j++) {
      long dc = ci - c[j]; if (dc < 0) dc += W;
      cnt[usub[ui + u[j]] * W + dc]++;
    }
  }
  int64_t total = 0; for (long g = 0; g < v; g++) total += cnt[g];
  if (cnt[0] != k) { printf("{\"ok\":false,\"g\":0,\"count\":%lld,\"total\":%lld}\n", (long long)cnt[0], (long long)total); return 0; }
  for (long g = 1; g < v; g++) if (cnt[g] != lam) {
    printf("{\"ok\":false,\"g\":%ld,\"count\":%lld,\"total\":%lld}\n", g, (long long)cnt[g], (long long)total); return 0; }
  printf("{\"ok\":true,\"total\":%lld}\n", (long long)total);
  return 0;
}
