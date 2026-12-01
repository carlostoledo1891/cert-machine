#!/usr/bin/env python3
"""cost.py: the money and power arithmetic of the weight-edits lane (notes/weight-edits-2026-11-29/PREREG-draft.md),
from Stage 3's measured record (certs/qwen-self-rewriting-stage3.json). Python standard library only; prints the
tables the pre-registration quotes, so every number there can be re-derived.

MEASURED (Stage 3, pod 6muofpeqzx8fax, one H200 SXM, vLLM 0.33.0, 490 problems in flight, one answer each):
  arm C  card sampling, 32,768 tokens: 6,499,925 tokens in 3,675.6 s of generation (1,768 tokens/s); the last 570 s
         ran with 50 or fewer sequences (metrics.jsonl: <= 50 running from t = 3,093 s to the end at 3,663 s)
  arm A  paper settings, 16,384 tokens: 5,377,165 tokens in 2,320.4 s (2,317 tokens/s)
  server start 80-132 s (A 132, B 121, C 80); download 55.6 GB in 89.4 s; whole Stage 3 billed US$15.94
ASSUMED (not measured; the pre-registration says so):
  S82, the card's 81,920 tokens: tokens per answer x 1.32 (C's 42 cut answers, 8.6%, all run to 81,920) and x 1.10
  for the longer contexts in the cache; the tail grows by (81,920 - 32,768) / 45 s (one sequence alone at 45
  tokens/s; in C's last 30 s one sequence made 1,930 tokens, ~64 tokens/s). The 1.10 has no derivation: C's bulk was
  already bound by the KV cache at 32,768, so S82 may run slower (the red-team's A6-1).
  At S82 the per-answer rate and the tail are taken from 1b's calibration (--bulk82, --tail82): tail = the time from
  the last moment with more than 50 sequences in flight to the arm's end; bulk = (wall - tail) / 245. Session 2 is
  always re-costed this way before its create (A6-3).
  discordance D (share of problems where two arms differ) = 0.20 at temperature 1.0 (Stage 3: A vs B 0.153 at 0.6)
  the self-proposer (the served base, prompted as proposer): one batch of 8 answers of at most 16,384 tokens each,
  estimated at 45 tokens/s per sequence (Stage 3 measured 50-59 tokens/s per sequence with 7-11 in flight;
  16,384 / 45 = 364 s), at most 2 batches per round (A6-2)
  the undecided-answer cost b' of the adverse reading (both-REFUSED pairs tie; the operator's decision of 1 Dec):
  b' = (the base's REFUSED share) x (1 - the share of those pairs where the edit is REFUSED too). The base's share at the
  card's settings is MEASURED (Stage 3 arm C: 40 of 490, 8.16%); the second share is NOT measured at these settings
  (0.85 in Stage 3's A-B pair at the paper's settings, 0.45 in C-A), so b' = 1.2 to 4.5 points; session 1a measures it
usage: python3 cost.py [--price 5.29] [--bulk82 S --tail82 S] [--exact]
       (--bulk82/--tail82: 1b's measured S82 calibration; --exact adds the trinomial-model pass rates the rules quote:
        W-a at 0.05/5 with b' = 0, 1.2 and 4.5 points, and the harm checks W-c2 / E-a for an edit that changes nothing)
MIT"""
import math
import sys

PRICE = float(sys.argv[sys.argv.index("--price") + 1]) if "--price" in sys.argv else 5.29
C_WALL, C_TAIL, N0 = 3675.6, 570.0, 490
BULK32 = (C_WALL - C_TAIL) / N0                      # s per answer in the bulk, 32,768 tokens
TAIL32 = C_TAIL
BULK82 = float(sys.argv[sys.argv.index("--bulk82") + 1]) if "--bulk82" in sys.argv else BULK32 * 1.32 * 1.10
TAIL82 = float(sys.argv[sys.argv.index("--tail82") + 1]) if "--tail82" in sys.argv else C_TAIL + (81920 - 32768) / 45.0
MEASURED82 = "--bulk82" in sys.argv and "--tail82" in sys.argv
RESTART = 120.0                                      # a fresh server per candidate (the reload path)
FIXED = 1800.0                                       # create, image, download, hashes, setup, base server, reserve
SELF_BATCH = 16384 / 45.0                            # one batch of 8 proposals, estimated at 45 tokens/s per sequence
SELF_ROUND = 2 * SELF_BATCH + RESTART                # at most 2 batches, on a freshly started base server
ALPHA = 0.05 / 5                                     # at most 5 looks on test-1 (4 W1: 3 agent + 1 self; 1 W2)
D = 0.20


def usd(s):
    return s * PRICE / 3600.0


def arm(n, bulk, tail):
    return n * bulk + tail + RESTART


def phi(z):
    return 0.5 * (1 + math.erf(z / math.sqrt(2)))


def zq(p):                                           # the upper p quantile of N(0,1), by bisection
    lo, hi = 0.0, 10.0
    for _ in range(200):
        mid = (lo + hi) / 2
        lo, hi = (mid, hi) if 1 - phi(mid) > p else (lo, mid)
    return lo


def main():
    print("price US$%.2f/h; bulk %.3f s/answer at 32,768 (measured), %.3f at 81,920 (%s); tail %.0f s / %.0f s"
          % (PRICE, BULK32, BULK82, "measured in 1b" if MEASURED82 else "assumed", TAIL32, TAIL82))
    rows = [
        ("dev screen, one candidate, dev-A 245, S32", arm(245, BULK32, TAIL32)),
        ("dev base, dev-A + dev-B 490, S32", arm(490, BULK32, TAIL32)),
        ("dev confirm, one candidate, dev-B 245, S32", arm(245, BULK32, TAIL32)),
        ("calibration, base on dev-B 245, S82", arm(245, BULK82, TAIL82)),
        ("sealed test-1, one arm, 1,000, S82", arm(1000, BULK82, TAIL82)),
        ("second draw test-2, one arm, 1,000, S82", arm(1000, BULK82, TAIL82)),
        ("MATH-500 eligible 423, one arm, S82", arm(423, BULK82, TAIL82)),
        ("self-proposal round (base server start + at most 2 batches of 8)", SELF_ROUND),
        ("fixed per pod session", FIXED),
    ]
    print("\n| item | seconds | hours | US$ |\n|---|---|---|---|")
    for name, s in rows:
        print("| %s | %.0f | %.2f | %.2f |" % (name, s, s / 3600, usd(s)))
    r = dict(rows)
    s1a = FIXED + r["dev base, dev-A + dev-B 490, S32"] + 6 * r["dev screen, one candidate, dev-A 245, S32"]
    s1b = FIXED + 4 * r["dev screen, one candidate, dev-A 245, S32"] + 3 * r["dev confirm, one candidate, dev-B 245, S32"] \
        + r["calibration, base on dev-B 245, S82"]
    scr = r["dev screen, one candidate, dev-A 245, S32"]
    s1c = FIXED + 2 * SELF_ROUND + 5 * scr + 1 * r["dev confirm, one candidate, dev-B 245, S32"]
    s2 = FIXED + 6 * r["sealed test-1, one arm, 1,000, S82"]
    s2_shared = FIXED + 5 * r["sealed test-1, one arm, 1,000, S82"]
    s3 = FIXED + 2 * r["second draw test-2, one arm, 1,000, S82"] + 2 * r["MATH-500 eligible 423, one arm, S82"]
    s3_more = r["second draw test-2, one arm, 1,000, S82"] + r["MATH-500 eligible 423, one arm, S82"]
    print("\n| session | contents | hours | US$ | ceiling with 10% margin |\n|---|---|---|---|---|")
    for name, what, s in (("1a", "fixed + base dev 490 + R0 and 5 candidates on dev-A", s1a),
                          ("1b", "fixed + 4 candidates on dev-A + 3 on dev-B + base S82 calibration", s1b),
                          ("1c", "fixed + 2 self-proposal rounds + 5 self candidates on dev-A + 1 on dev-B", s1c),
                          ("2", "fixed + base, 4 accuracy finalists (3 agent + 1 self) and 1 efficiency finalist on sealed "
                                "test-1 (S82)", s2),
                          ("2'", "the same when the efficiency finalist is an accuracy finalist (5 arms)", s2_shared),
                          ("3", "fixed + base and 1 finalist on test-2 and MATH-500 (S82)", s3)):
        print("| %s | %s | %.2f | %.2f | %.2f |" % (name, what, s / 3600, usd(s), usd(s) * 1.10))
    print("each further finalist in session 3 (W1 or W2): US$%.2f" % usd(s3_more))
    print("program, sums of the ceilings: one finalist in session 3 US$%d; all five US$%d" % (
        32 + 35 + 28 + 110 + 57, 32 + 35 + 28 + 110 + 57 + 4 * 27))
    print("\ndeadline rule: DEADLINE = POD_START + CAP / PRICE h - 900 s; at US$%.2f/h a US$32 cap gives %.2f h of pod"
          % (PRICE, 32 / PRICE))
    # power of the one-sided exact sign test, normal planning approximation, one answer per problem
    print("\npower of W-a alone, normal approximation (the whole bar passes less often; A9-6), one-sided, alpha 0.05/5"
          " (z %.3f) and 0.05 (z %.3f); SE = sqrt(D/n), D = %.2f" % (zq(ALPHA), zq(0.05), D))
    print("| n | SE (points) | true +2 | +3 | +4 | +5 | at alpha 0.05: +3 |\n|---|---|---|---|---|---|---|")
    for n in (245, 490, 1000, 1470, 2000):
        se = math.sqrt(D / n) * 100
        pw = [phi(d / se - zq(ALPHA)) for d in (2, 3, 4, 5)]
        print("| %d | %.2f | %s | %.0f%% |" % (n, se, " | ".join("%.0f%%" % (100 * p) for p in pw), 100 * phi(3 / se - zq(0.05))))
    print("80%% power at n = 1,000 needs a true gain of +%.1f points" % ((zq(ALPHA) + zq(0.20)) * math.sqrt(D / 1000) * 100))
    # the winner's curse on dev-A: the expected maximum of k null candidates, two ways (B9-4)
    for k in (5, 6, 10):
        em = expected_max(k)
        print("winner's curse: the best of %d candidates with NO effect shows on average +%.1f points on dev-A (245), "
              "independent paired changes; +%.1f with the common base sampled once (exact)"
              % (k, em * math.sqrt(D / 245) * 100, common_base_curse(k, 245, D) * 100))


# ---------------------------------------------------------------- the exact trinomial model (--exact)
def _row(k, memo={}):
    if k not in memo:
        r = [1]
        for j in range(k):
            r.append(r[-1] * (k - j) // (j + 1))
        memo[k] = r
    return memo[k]


def _need(k, num, den, memo={}):
    """the least m with P(Bin(k, 1/2) >= m) < num/den, exactly (k + 1 if none)"""
    if (k, num, den) not in memo:
        r, tot, two, m0 = _row(k), 0, 1 << k, 0
        for m in range(k, -1, -1):
            tot += r[m]
            if tot * den >= num * two:
                m0 = m + 1
                break
        memo[(k, num, den)] = m0
    return memo[(k, num, den)]


def _lp(n, x, p):
    return math.lgamma(n + 1) - math.lgamma(x + 1) - math.lgamma(n - x + 1) + x * math.log(p) + (n - x) * math.log1p(-p)


def trinomial_rate(n, p_up, p_down, rule):
    """P(rule(n, k, up)) when each of n problems is up / down / tie with these probabilities (exact thresholds)"""
    d = p_up + p_down
    tot = 0.0
    for k in range(n + 1):
        wk = math.exp(_lp(n, k, d))
        if wk < 1e-14:
            continue
        q = p_up / d
        for u in range(k + 1):
            w = math.exp(_lp(k, u, q))
            if w > 1e-16 and rule(n, k, u):
                tot += wk * w
    return tot


def wa_rule(n, k, u):           # W-a at 0.05/5: delta >= 2 points and P(Bin(k, 1/2) >= u) < 1/100
    return (2 * u - k) * 100 >= 2 * n and u >= _need(k, 1, 100)


def harm_pass(n, k, u):         # a check for harm at 0.05 passes unless down > up with P(Bin(k, 1/2) >= down) < 0.05
    return not (k - u > u and k - u >= _need(k, 1, 20))


def common_base_curse(k, n, d):
    """B9-4: one base B and k null candidates C_j, each answering each problem right independently with probability
    p = (1 + sqrt(1 - 2d)) / 2 (so every pair has discordance d); the base cancels between candidates, so the expected
    best gain is (E[max_j C_j] - n p) / n, with E[max] = sum_j (1 - F(j)^k) from the binomial CDF"""
    p = (1 + math.sqrt(1 - 2 * d)) / 2
    pmf = [math.comb(n, j) * p ** j * (1 - p) ** (n - j) for j in range(n + 1)]
    cdf, acc = [], 0.0
    for x in pmf:
        acc += x
        cdf.append(acc)
    emax = sum(1 - min(1.0, cdf[j]) ** k for j in range(n))
    return (emax - n * p) / n


def exact_tables():
    print("\nW-a pass rate at 0.05/5, n = 1,000, D = 0.20, exact over the trinomial model (true gain g, undecided cost b'):")
    for b in (0.0, 1.2, 4.5):
        rates = [trinomial_rate(1000, 0.1 + (g - b) / 200, 0.1 - (g - b) / 200, wa_rule) for g in (2, 3, 4, 5, 6, 8, 9)]
        print("  b' = %.1f: g = 2 / 3 / 4 / 5 / 6 / 8 / 9 points -> %s" % (b, " / ".join("%.3f" % x for x in rates)))
    print("a check for harm at 0.05 passes an edit that changes nothing (D = 0.15 / 0.20):")
    for n, name in ((423, "W-c2 / E-e on MATH-500"), (1000, "E-a on test-1")):
        for b in (0.0, 1.2, 4.5):
            print("  %s, b' = %.1f: %s" % (name, b, " / ".join("%.3f" % trinomial_rate(n, D_ / 2 - b / 200, D_ / 2 + b / 200,
                                                                                       harm_pass) for D_ in (0.15, 0.20))))


def expected_max(k, steps=20000):
    lo, hi = -8.0, 8.0
    h = (hi - lo) / steps
    tot = 0.0
    for i in range(steps):
        z = lo + (i + 0.5) * h
        pdf = math.exp(-z * z / 2) / math.sqrt(2 * math.pi)
        tot += z * k * pdf * phi(z) ** (k - 1) * h
    return tot


if __name__ == "__main__":
    main()
    if "--exact" in sys.argv:
        exact_tables()
