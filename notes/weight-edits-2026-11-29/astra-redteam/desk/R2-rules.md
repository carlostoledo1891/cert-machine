# Round 2, rules and statistics: the desk's verification

Written 2026-12-01, 19:29–19:45 UTC, by a Claude verifier for the desk. Scope: Astra's second reading
(`../work/REPORT-2.md`), findings B1-1 … B1-8 and B9-1 … B9-4, the round-1 items it marks OPEN (A1-10, A3-3, A4-3), and
the PARTLY CLOSED items whose remaining gap is a rule or a statistical claim. Code findings (B2–B8, and the code half of
B1-6) are answered in `R2-code-fixes.md`. No code file and no README was edited here. Every number below was re-derived
with `python3 -I -B` on the files named; the scripts are at the end.

Inputs: `PREREG-draft.md` as of 1 Dec 16:00 UTC; `certs/qwen-self-rewriting-stage3.json` (per_problem, arms A, B, C;
A = the base at the paper's settings, B = the paper's edit at the paper's settings, C = the base at the card's settings,
32,768); `corpus/qwen-self-rewriting/runs/stage3/6muofpeqzx8fax/{A,B,C}/responses.jsonl`;
`instruments/weight-edits/devstats.py`, `answer_rule.py`; `instruments/qwen-self-rewriting/stage3/grade3.py`.

## 1. The scoring rule against Stage 3's record (B1-1, B1-2, B1-3)

### What grade3 decides from

`grade3._decide`: once a prediction is extracted, the verdict is `wsp.grade(gold, pred)`: a function of the gold and the
prediction alone. So two answers with the same prediction get the same grade3 verdict. Under the lane's answer rule they
can differ only when a clause R1–R4 fires on one of them (R5 sets the prediction to None). Those clauses fire exactly
when the extracted prediction is not the answer (R3: a box nested in an earlier box; R2: a braceless box; R1: the two
readings differ; R4: an unbraced radicand).

Reproduced (devstats, unchanged):

| base answer | edit answer | base | edit | adverse pair score | floor pair score |
|---|---|---|---|---|---|
| `\boxed{7}` | `\boxed{\boxed{7}+1}` | CORRECT, pred 7 | REFUSED (R3), pred 7 | (0, 0): tie | (1, 0): loss |
| `\boxed{3+4}` | `\boxed{3+5}` | REFUSED | REFUSED | (0, 0): tie | (0, 0) |

### Stage 3's pairs, per grader (n = 490 each)

| pair (base → edit) | grader | base REFUSED | edit REFUSED | both REFUSED | of which same prediction | H (different prediction) | same prediction, different verdict | adverse up / down | δ (points) | δ_worst | δ_best |
|---|---|---|---|---|---|---|---|---|---|---|---|
| A → B (the paper's edit, paper settings) | py | 20 | 29 | 17 | 12 | **5** | **0** | 44 / 30 | +2.86 | +1.84 | +3.88 |
| A → B | js | 20 | 29 | 17 | 12 | **5** | **0** | 44 / 30 | +2.86 | +1.84 | +3.88 |
| C → A (settings differ) | py | 40 | 20 | 18 | 7 | 11 | 0 | 3 / 104 | −20.61 | −22.86 | −18.37 |
| C → A | js | 39 | 20 | 18 | 7 | 11 | 0 | 3 / 103 | −20.41 | −22.65 | −18.16 |
| C → B | py | 40 | 29 | 24 | 12 | 12 | 0 | 6 / 84 | −15.92 | −18.37 | −13.47 |
| C → B | js | 39 | 29 | 24 | 12 | 12 | 0 | 6 / 83 | −15.71 | −18.16 | −13.27 |

(δ_best here is δ + H/n on the adverse δ, for scale.) The identical-prediction tie acted on **0** pairs of the 2,940
pair-gradings: with and without it, every up/down count is the same. Its only possible effect is the one B1-2 plants.

### B1-1: what the both-REFUSED tie can hide

- **Worst case.** A both-REFUSED pair with different predictions (or with a clause on either side) can be a real loss
  or a real gain; one with the same prediction and no clause cannot (same prediction, same truth). Every other pair is
  already read at its worst for the edit by the adverse reading (one-sided REFUSED: the edit's wrong, the base's right).
  So δ_worst = δ − H/n is the exact minimum of the paired change over every truth for the REFUSED answers that gives one
  prediction one truth. Astra's plant: 20 gains, 40 hidden losses: up − down = 20, H = 40, δ_worst = −2.0 points.
- **Realistic case.** Stage 3: H = 5 of 490 (1.0%) between the base and an edit at the same settings; 11–12 of 490
  (2.2–2.4%) between arms at different settings. Scaled to 1,000: H about 10 to 24.
- **What a passing W-a already needs.** The smallest up − down that passes W-a (δ ≥ +2.0 points and p < 0.01):

  | k (discordant) | 20–60 | 80 | 100 | 150 | 200 | 250 | 300 |
  |---|---|---|---|---|---|---|---|
  | min up − down | 20 | 22 | 26 | 30 | 34 | 38 | 42 |

  A cap δ_worst ≥ 0 binds only if H > up − down, i.e. H above 2.0–3.4% of the set at the assumed k ≤ 200, against
  1.0–2.4% measured. At Stage 3's rates it removes no realistic pass; it removes the plant (and any edit whose gain the
  hidden pairs could cancel).
- **What the alternatives cost.** The fully adverse rule (both-REFUSED pairs against the edit) is the worst case over all
  17–24 both-REFUSED pairs, the same-prediction ones included, and costs a neutral edit 3.3–6.7 points: the operator
  rejected it. A cap on δ_worst counts only the H pairs, never scores them, and does not touch p.

**Decision.** The scoring rule stays as the operator set it (both-REFUSED tie; one-sided REFUSED adverse). Added: the
undecided bound (H, δ_worst, δ_best COMPUTED on every comparison) and one condition in W-a (δ_worst ≥ 0 under both
graders); the accuracy halves of W1's and W2's REFUTED need δ_best < 0. This is a condition on W-a, not a change of the
scoring; it is flagged to the operator.

### B1-2: the identical-prediction tie

The tie was the desk's (round 1), not the operator's; it contradicts "one-sided REFUSED stays adverse" exactly where it
acts. Removed from the rule text. Code: `devstats.pair_score` lines 121–123 must go (R2-code-fixes). With it gone, the
plant reads up 20, down 40: W-a fails.

### B1-3: b'

With the tie gone, floor δ − adverse δ = (pairs where only the base is REFUSED)/n exactly: both-REFUSED pairs score
(0, 0) under both readings; an edit-only REFUSED scores the same in both. Check on A → B: 2.86 + (20 − 17)/490 =
3.47 points, the recorded floor. The 1.2–4.5 points is a model with an assumed concordance (0.45–0.85), not a penalty on
true accuracy. The two PREREG sentences now say so.

## 2. W2 (B1-4 … B1-8)

### B1-4: the sign test and total tokens

Re-derived exactly: pool 32,411; edit mean (89 × 32,406 + 5 × 81,920)/32,411 = 101.624; P(one 1,000-draw misses all
five) = C(31,411, 5)/C(32,411, 5) = 0.85495; both disjoint draws = C(30,411, 5)/C(32,411, 5) = 0.72725. CONFIRMED: E-b's
0.01 is the sign test's (null: shorter on at most half of the untied problems); R ≤ 0.90 is an observed floor.

How far it reaches in practice: lengths are at most 81,920, so a part of the edit's lengths that both draws miss with
probability ≥ 1% has rate r ≤ 1 − 0.01^(1/2000) = 0.002300 and adds at most r × 81,920 = 188.4 tokens per answer to the
pool's mean. Stage 3 arm C's mean is 13,265.2 tokens (6,499,925 / 490): 1.42%. Astra's example works because its base
mean is 100 tokens (the hidden tail is 819 times the base's mean). At real lengths, an observed R ≤ 0.90 with a pool
ratio ≥ 1 is out of reach; the words still must not claim a pool parameter. Changed: the familywise sentence names E-b's
null; a note "What the floor does not bound" with the 189-token arithmetic; the public words say "N% fewer tokens on our
1,000 test problems", N "is what test-1 showed, not an estimate"; REFUTED says "longer than the base on more problems
than shorter".

### B1-5: three checks for harm

P(Bin(4, ½) ≥ 4) = 1/16 = 0.0625 > 0.05 on each set: 4 losses and 0 wins pass E-a, E-d's check and E-e; 5 losses
(1/32 = 0.031) fail. CONFIRMED. A record label "as accurate, shorter: CERTIFIED" on that edit is a false statement.
Changed: the row label, the heading and every public sentence say "fewer tokens, no significant loss of accuracy";
"as accurate" stays only as the operator's name for the goal, in quotes; both arms' up and down counts on every set are
COMPUTED beside W2. Flagged to the operator (the label of their claim).

### B1-6: length validation (rule half)

Rule text now: a response counts only if finish ∈ {stop, length}, the count is an integer 1..81,920 and a cut count is
exactly 81,920; one failing response makes the arm incomplete for every length row that uses it, on any set. The tie
sentence now says a stop at exactly 81,920 against a cut is a tie (the counts decide). The type checks before
arithmetic and E-d/X2's use of the check are code (R2-code-fixes).

### B1-7: X2

Two routes at 0.05 each: union ≤ 0.10 (0.0975 if independent). CONFIRMED. Changed: X2's REFUTED halves at 0.025 each
(row ≤ 0.05), as W2's are split. X2 checks the direction, not N: the replay's R, counts and p are published beside ours,
and the both-CERTIFIED words carry the replay's own N'.

### B1-8: an invented count

The planted record (identical texts, counts 100 vs 80) certifies W2 and X2 because nothing ties the count to the text.
What the record can check is the text. Stage 3's 1,470 responses: bytes per token 1.38–4.74 (per answer), 2.534 / 2.615 /
2.629 per arm (A / B / C); R on tokens against R on bytes: A → B 0.9852 / 1.0167, C → A 0.8273 / 0.7974, C → B 0.8150 /
0.8107. An edit shifts the density by 0.4–3.2%. Changed: E-b also needs R on UTF-8 bytes < 1. The plant has R_bytes = 1
and fails. A true 10% token saving fails it only if the edit changes the density by about 10% or more. A count and text
forged together are custody, stated; the replay re-measures both. (No response in Stage 3 has tokens > bytes + 2; a
per-response bound was considered and not added: it would catch only gross inflation.)

## 3. Other (B9-1 … B9-4)

- **B9-1.** The test record now holds, per arm and grader, CORRECT/WRONG/REFUSED and clause counts; per comparison and
  grader, the 3 × 3 verdict table with both-REFUSED split by same/different prediction, H, δ_worst, δ_best, on test-1,
  test-2, MATH-500 and every replay (Records). Needed by the cap.
- **B9-2.** Math-Verify runs on dev only (`run.sh` skips test sets: their generation files carry no answers); the W-d
  row says so. G2 covers every p a verdict uses; the bytes and fewer-cuts p are COMPUTED, once, in Python; the G2 row
  says so. (E-b's new bytes clause is a ratio of exact integers, not a p.)
- **B9-3.** Re-ran `eb_power.py` from `EFFICIENCY-CLAIM-draft.md`'s appendix (seed 1, 1,000 runs per cell): at r = 1.00
  the ratio's SD is 0.0100 / 0.0125 / 0.0133 / 0.0164 and R ≤ 0.90 in 0 of 4,000 runs; at r = 0.90 E-b passes 0.084 /
  0.110 / 0.513 / 0.511. The PREREG numbers reproduce; the program was not named. Now cited, with its model.
- **B9-4.** q = (1 + √0.6)/2 gives discordance 2q(1 − q) = 0.20. E[max of k candidates] − E[base] from the binomial CDF
  at n = 245: 2.30 / 2.50 / 3.01 points (k = 5 / 6 / 10). The rules' 3.3 / 3.6 / 4.4 is the same max over independent
  paired changes (SE 2.86); a common base makes them correlated (ρ = ½), hence the factor about 1/√2 (2.35 / 2.56 /
  3.11 by the normal formula). Both now given, each with its model.

## 4. Round-1 items

- **A1-10 (OPEN).** The sign test's unit is the problem. test-1/test-2 are uniform draws from the pool, so the pairs are
  independent draws whatever the pool contains (near-duplicates included); MATH-500 is a fixed census (p about answer
  sampling on those 423 only). Astra's shared-sign case (20 discordances, one fair sign: ½ against 2⁻²⁰) is a shock
  common to one arm's run; the old sentence said P4 and K6 cover it, which they do not. Now stated: p assumes answers to
  different problems are independent given the arm, no row detects a shared shock, and the outside replay is the check.
  Desk: PARTLY, MINOR.
- **A3-3 (OPEN).** R0 exists before the draw and its Stage 3 answers are public; the source mix and lengths are public.
  The timestamp proves when the salt was fixed, not that it was the first drawn. The sentence "so no redraw could have
  been chosen to favour an edit" is removed; the Sealing paragraph says what the check proves and what it does not, and
  "Custody is ours" names drawing more than once. A public-randomness beacon would close it (commit H(S), then mix in a
  future block hash); it was not adopted in round 1 and is not adopted here. Desk: CONFIRMED, MINOR (a custody act,
  now named).
- **A4-3 (OPEN).** Reproduced by Astra; the claim "can block a pass, never make one" holds because each condition must
  hold under each grader on its own verdicts. The graders bullet now gives the ７ example and the drift rule
  (> 1% of an arm's answers on one set: REFUSED). Desk: CONFIRMED, NIT.
- **A1-6 (rule half).** A shared error is invisible to W-d and up to 1% disagreement is admitted: one bullet added.
  The drift-with-REFUTED precedence (B8-4) is code.
- **A3-2.** The guarantee is now "no plaintext file is written", explicitly not about swap or crash captures.
- **A3-5.** Ciphertext size gives a package's total length to within a tar block: stated.
- **A8-1 (rule half).** The replayer announces each run's start publicly before its answers exist; the first announced
  run that completes decides; every announced run is published; the fallback is named in FINALISTS.json and the record
  names the replayer. Default-null and identity fields are code.
- **A8-3.** "Custody is ours" also names running the model elsewhere (another provider, another machine).
- **A4-4, A5-1, A5-4, A3-7.** Their remaining gap is already a stated limit in the rules (unboxed retraction; the
  self prompt's wording; the table's worked examples; public MATH-500 and contamination). No change.
- **A1-3, A1-9, A9-6.** Closed through B1-1/B1-2, B1-4/B1-5 and B1-3 above.

## 5. What the code needs (for R2-code-fixes; nothing edited here)

1. `devstats.pair_score`: drop the identical-prediction tie (lines 121–123).
2. Per comparison and grader: H = both-REFUSED pairs whose stripped predictions differ, or where either prediction is
   None, or either answer carries a clause; δ_worst = δ − H/n (adverse), δ_best = δ_rev + H/n (reverse). W-a passes
   only with δ_worst ≥ 0 under both graders; W1's REFUTED and W2's accuracy REFUTED need δ_best < 0 under both.
3. E-b: also R on UTF-8 bytes < 1.
4. Length validity: finish ∈ {stop, length}; integer 1..81,920; cut = 81,920; type checks before any arithmetic; the
   check applied to every length row (E-b, E-d, X2) on its own set.
5. X2's REFUTED halves at 0.025.
6. Test record: the per-arm verdict and clause counts, the 3 × 3 tables with the same/different split, H, δ_worst,
   δ_best on every set and replay; the replay's R and N'; the replayer's name.
7. `cost.py`: print the winner's curse both ways (common base; independent changes).

## Scripts

`s3pairs.py` (section 1):

```python
import json, sys
from fractions import Fraction
from math import comb
d = json.load(open(sys.argv[1]))
pp = d['per_problem']
def strip(p): return None if p is None else "".join(p.split())
def binge(k, x): return Fraction(sum(comb(k, j) for j in range(x, k+1)), 2**k)
def pair(vb, vc, pb, pc, shortcut):
    if vb == "REFUSED" and vc == "REFUSED": return 0, 0
    if shortcut and strip(pb) is not None and strip(pb) == strip(pc): return 0, 0
    return int(vb in ("CORRECT", "REFUSED")), int(vc == "CORRECT")
for base, edit in (("A", "B"), ("C", "A"), ("C", "B")):
    for g in ("py", "js"):
        ids = sorted(pp[base]); n = len(ids)
        both = [i for i in ids if pp[base][i][g] == "REFUSED" and pp[edit][i][g] == "REFUSED"]
        same = [i for i in both if strip(pp[base][i]["pred"]) is not None
                and strip(pp[base][i]["pred"]) == strip(pp[edit][i]["pred"])]
        res = {}
        for sc in (True, False):
            up = down = 0
            for i in ids:
                b, c = pair(pp[base][i][g], pp[edit][i][g], pp[base][i]["pred"], pp[edit][i]["pred"], sc)
                up += c > b; down += b > c
            res[sc] = (up, down)
        up, down = res[False]; H = len(both) - len(same)
        print(base, edit, g, len(both), len(same), H, res, 100*(up-down)/n, 100*(up-down-H)/n, 100*(up-down+H)/n)
```

Usage: `python3 -I -B s3pairs.py certs/qwen-self-rewriting-stage3.json`.

W-a's smallest passing margin (section 1):

```python
from fractions import Fraction as F
from math import comb
def ge(k, x): return F(sum(comb(k, j) for j in range(x, k + 1)), 2 ** k)
for k in (20, 30, 40, 60, 80, 100, 120, 150, 200, 250, 300):
    nu = next(x for x in range(k + 1) if ge(k, x) < F(1, 100))
    print(k, nu, max(2 * nu - k, 20))
```

Tokens against bytes (B1-8): per arm, Σ tokens and Σ UTF-8 bytes of `text` over `responses.jsonl`; per pair, the two
ratios of totals. Winner's curse (B9-4): `sum(1 - F(j)**k for j in range(n + 1)) - n*q` over the Bin(245, q) CDF,
q = (1 + √0.6)/2, divided by 245.
