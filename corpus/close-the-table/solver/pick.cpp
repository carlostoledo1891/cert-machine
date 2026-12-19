// Search step of solver/complete.py: choose (target - given) candidate sets that pairwise share
// at most one element, with the number of disjoint pairs and every element's degree inside the
// limits the counting argument gives. No hidden code is read.
// usage: pick n w target given.txt candidates.txt lo hi disjoint_pairs_left cpu_seconds [first_step_cap seed max_steps]
// stdout: the completed family as JSON (only if found). stderr: one JSON line of statistics.
// exit status: 0 found, 10 a limit was reached, 20 an attempt ended without a completion.
#include <algorithm>
#include <array>
#include <cstdio>
#include <cstdlib>
#include <cstring>
#include <ctime>
#include <numeric>
#include <random>
#include <vector>
using namespace std;
typedef unsigned __int128 U;
static inline int pc(U x) { return __builtin_popcountll((unsigned long long)x) + __builtin_popcountll((unsigned long long)(x >> 64)); }

int n, w, M, k, h, lo, hi, budget;
vector<vector<int>> given; vector<U> gm; vector<int> gdis;      // given sets, masks, disjoint partners
vector<array<int, 16>> ce; vector<U> cm; vector<int> cmiss;     // candidates, masks, given sets missed
int deg0[130], cur[130], cnt[130];
vector<int> chosen, chdis; int missUsed = 0; long long steps = 0, attemptSteps = 0, cap = 0, maxSteps = 0; double limitSec;

bool timeup() { return (double)clock() / CLOCKS_PER_SEC > limitSec; }

// Necessary conditions for the chosen sets plus the pool P to extend to a full family.
bool feasible(const vector<int>& P) {
  int R = h - (int)chosen.size(); if ((int)P.size() < R) return false;
  int left = budget - missUsed;
  memset(cnt, 0, sizeof cnt);
  for (int p : P) for (int j = 0; j < w; j++) cnt[ce[p][j]]++;
  long long need = 0, room = 0; static int up[130], dn[130];
  for (int e = 0; e < n; e++) {
    int tot = deg0[e] + cur[e], nd = max(0, lo - tot);
    if (nd > cnt[e] || nd > R) return false;
    need += nd; up[e] = min(hi, tot + min(cnt[e], R)); dn[e] = max(lo, tot); room += up[e] - tot;
  }
  if (need > (long long)R * w || room < (long long)R * w) return false;
  // A set B meets every other set at most once: sum over e in B of (r(e) - 1) = M - 1 - disjoint(B).
  int T = M - 1 + w;
  for (int g = 0; g < k; g++) {
    int av = 0, nd = 0, sh = 0, sl = 0;
    for (int e : given[g]) { int tot = deg0[e] + cur[e]; av += min(hi - tot, cnt[e]); nd += max(0, lo - tot); sh += up[e]; sl += dn[e]; }
    if (av < R - left || nd > R) return false;
    if (sh < T - gdis[g] - left || sl > T - gdis[g]) return false;
  }
  for (size_t i = 0; i < chosen.size(); i++) {
    int c = chosen[i], sh = 0, sl = 0, av = 0;
    for (int j = 0; j < w; j++) { int e = ce[c][j]; sh += up[e]; sl += dn[e]; av += min(hi - deg0[e] - cur[e], cnt[e]); }
    if (sh < T - chdis[i] - left || sl > T - chdis[i] || av < R - left) return false;
  }
  return true;
}
bool choose(int c) {
  int add = cmiss[c]; for (int q : chosen) if (!(cm[q] & cm[c])) add++;
  if (missUsed + add > budget) return false;
  int mine = cmiss[c];
  for (size_t i = 0; i < chosen.size(); i++) if (!(cm[chosen[i]] & cm[c])) { chdis[i]++; mine++; }
  for (int g = 0; g < k; g++) if (!(gm[g] & cm[c])) gdis[g]++;
  chosen.push_back(c); chdis.push_back(mine); missUsed += add;
  for (int j = 0; j < w; j++) cur[ce[c][j]]++;
  return true;
}
void unchoose() {
  int c = chosen.back(); chosen.pop_back(); chdis.pop_back();
  int add = cmiss[c];
  for (size_t i = 0; i < chosen.size(); i++) if (!(cm[chosen[i]] & cm[c])) { chdis[i]--; add++; }
  for (int g = 0; g < k; g++) if (!(gm[g] & cm[c])) gdis[g]--;
  missUsed -= add; for (int j = 0; j < w; j++) cur[ce[c][j]]--;
}
void filter(const vector<int>& P, int c, vector<int>& Q) {
  U full = 0; for (int e = 0; e < n; e++) if (deg0[e] + cur[e] >= hi) full |= (U)1 << e;
  int left = budget - missUsed; Q.clear();
  for (int p : P) {
    if (p == c || (cm[p] & full)) continue;
    int in = pc(cm[p] & cm[c]);
    if (in > 1 || (in == 0 && left < 1) || cmiss[p] > left) continue;
    Q.push_back(p);
  }
}
bool solve(vector<int> P) {
  if ((int)chosen.size() == h) return true;
  ++steps; if (maxSteps && steps > maxSteps) throw 3;
  if (cap && ++attemptSteps > cap) throw 2;
  if ((steps & 255) == 0 && timeup()) throw 1;
  for (;;) {
    if (!feasible(P)) return false;
    int best = -1, bestc = 1 << 30; bool forced = true;
    for (int e = 0; e < n; e++) if (lo - deg0[e] - cur[e] > 0 && cnt[e] < bestc) { bestc = cnt[e]; best = e; }
    if (best < 0) { forced = false; for (int e = 0; e < n; e++) if (cnt[e] > 0 && cnt[e] < bestc) { bestc = cnt[e]; best = e; } if (best < 0) return false; }
    U eb = (U)1 << best; vector<int> with, rest;
    for (int p : P) (cm[p] & eb ? with : rest).push_back(p);
    int need = max(0, lo - deg0[best] - cur[best]);
    vector<int> pool = P, Q;
    for (size_t i = 0; i < with.size(); i++) {
      int c = with[i];
      if ((i & 1023) == 1023 && timeup()) throw 1;
      if (forced && (int)(with.size() - i) < need) return false;
      if (choose(c)) { filter(pool, c, Q); if (solve(Q)) return true; unchoose(); }
      pool.erase(find(pool.begin(), pool.end(), c));   // every family that holds c has now been tried
    }
    if (forced) return false;
    P.swap(rest);                                      // no further set through this element
  }
}
int main(int argc, char** argv) {
  if (argc < 10) { fprintf(stderr, "usage: pick n w target given.txt candidates.txt lo hi disjoint_pairs_left cpu_seconds [first_step_cap seed max_steps]\n"); return 2; }
  n = atoi(argv[1]); w = atoi(argv[2]); M = atoi(argv[3]);
  if (n > 128 || w > 16) { fprintf(stderr, "n <= 128 and w <= 16 only\n"); return 2; }
  FILE* f = fopen(argv[4], "r"); int x; vector<int> all; while (fscanf(f, "%d", &x) == 1) all.push_back(x); fclose(f);
  k = all.size() / w; h = M - k; given.assign(k, vector<int>()); gm.assign(k, 0);
  for (int i = 0; i < k; i++) for (int j = 0; j < w; j++) { int e = all[i * w + j]; given[i].push_back(e); gm[i] |= (U)1 << e; deg0[e]++; }
  gdis.assign(k, 0); for (int i = 0; i < k; i++) for (int j = 0; j < k; j++) if (i != j && !(gm[i] & gm[j])) gdis[i]++;
  f = fopen(argv[5], "r"); vector<int> c;
  while (fscanf(f, "%d", &x) == 1) { c.push_back(x); if ((int)c.size() == w) { array<int, 16> a{}; U m = 0; for (int j = 0; j < w; j++) { a[j] = c[j]; m |= (U)1 << c[j]; } ce.push_back(a); cm.push_back(m); int ms = 0; for (int g = 0; g < k; g++) if (!(gm[g] & m)) ms++; cmiss.push_back(ms); c.clear(); } }
  fclose(f);
  lo = atoi(argv[6]); hi = atoi(argv[7]); budget = atoi(argv[8]); limitSec = atof(argv[9]);
  // argv[10] = first step cap (0: one attempt in the given order), argv[11] = seed.
  // With a cap, an attempt that reaches it is abandoned, the candidate order is reshuffled and
  // the cap grows by half: restarts, the usual remedy for an unlucky depth-first ordering.
  long long cap0 = argc > 10 ? atoll(argv[10]) : 0; mt19937 rng(argc > 11 ? atoi(argv[11]) : 1);
  maxSteps = argc > 12 ? atoll(argv[12]) : 0;   // total steps over all attempts (0: no limit)
  vector<int> P(cm.size()); iota(P.begin(), P.end(), 0);
  int res = -1, attempts = 0; cap = cap0;
  for (;;) {
    attempts++; attemptSteps = 0;
    try { res = solve(P) ? 1 : 0; break; }
    catch (int why) {
      if (why == 1) { res = -1; break; }
      if (why == 3) { res = -2; break; }
      while (!chosen.empty()) unchoose();
      shuffle(P.begin(), P.end(), rng); cap += cap / 2;
    }
  }
  fprintf(stderr, "{\"found\": %s, \"outcome\": \"%s\", \"search_steps\": %lld, \"attempts\": %d, \"search_cpu_seconds\": %.1f}\n",
          res == 1 ? "true" : "false", res == 1 ? "found" : res == 0 ? "no completion exists" : res == -2 ? "step limit" : "time limit", res == -2 ? maxSteps : steps, attempts, (double)clock() / CLOCKS_PER_SEC);
  if (res == 1) {
    printf("[");
    for (int i = 0; i < k; i++) { printf("%s[", i ? ", " : ""); for (int j = 0; j < w; j++) printf("%s%d", j ? ", " : "", given[i][j]); printf("]"); }
    for (int c2 : chosen) { printf(", ["); for (int j = 0; j < w; j++) printf("%s%d", j ? ", " : "", ce[c2][j]); printf("]"); }
    printf("]\n");
  }
  return res == 1 ? 0 : res == 0 ? 20 : 10;
}
