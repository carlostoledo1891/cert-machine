Superseded 1 Dec by PREREG-draft.md and RED-TEAM-ANSWERS.md; kept as history.

# The second claim, "as accurate, shorter" (W2): a draft addition to the weight-edits rules

Drafted 2026-12-01 ~18:40 UTC for the desk, on the operator's decision of 1 Dec: add a second claim to the lane, an
edit that keeps accuracy and uses fewer tokens per answer, judged on the same sealed test-1 at S82 by the same graders.
Nothing here has run. It edits no file: `PREREG-draft.md`, the README and the code are being edited by another session.
Part 1 is rule text ready to paste, each block with the section it goes into. Part 2 is the arithmetic behind every
number, from Stage 3's record (`certs/qwen-self-rewriting-stage3.json`, `per_problem`). Part 3 lists what the recorder,
the planner and their neighbours would need. Part 4 is the two choices left to the operator. The scripts that print every
number are in the appendix (`python3 -I`).

**The one finding to read first.** At the card's settings, 8.2% of the base's answers are REFUSED by our graders (Stage 3
arm C: 40 of 490 under `grade3.py`, 39 under `grade3.js`). The adverse reading counts every one of them against the edit
unless the two arms' predictions are identical. For an edit that changes nothing, that costs about 3.3 to 6.7 points of
accuracy on average (Part 2.2). A check for accuracy loss under that reading then fails a truly neutral, truly shorter
edit 73–84% of the time on test-1 alone, and W2 as a whole passes it only 3–7% of the time. The rule below is written
with the adverse reading, as asked. Part 4 gives the one-clause alternative and what it costs.

---

## Part 1. The rule text

### 1.1 Into "What this lane cannot establish (read first)", after "MATH-500 is a check for harm, not a bound"

```markdown
- **The second claim (W2) counts tokens, not money or time.** Its length is the engine's completion-token count per
  answer, thinking included, on one engine at S82. Price per token, batching, cache pressure, latency and throughput are
  not measured. "N% fewer tokens" is never written as "N% cheaper" or "N% faster".
- **"No significant loss" is not "as accurate".** W2's accuracy conditions are checks for harm. At n = 1,000 a real loss
  of 2 points passes the test-1 check about 54–62% of the time, before the cost of undecided answers below. A bound of
  2 points on the loss would need, for 80% power, about 3,100 problems at level 0.05 and about 5,000 at 0.01. No public
  sentence says "as accurate" without "no significant loss of accuracy" beside it.
- **Undecided answers weigh on the accuracy checks.** At the card's settings about 8% of the base's answers are
  REFUSED (Stage 3 arm C, 40 of 490). The adverse reading counts each against the edit unless both arms extracted the
  same prediction. For an edit that changes nothing, that is a loss of about 3.3 to 6.7 points on average, which the
  accuracy checks then see. A shorter edit can fail W2 because of answers neither grader can decide.
- **One length limit.** A cut answer counts at 81,920 tokens. Its true length is unknown, so a saving on answers that
  would run past the limit is not seen. At another limit the ratio differs.
- **One efficiency candidate.** At most one candidate is tested for W2, chosen on dev-A at 32,768 tokens. Finding no
  such edit proves nothing about shorter edits in general.
```

### 1.2 Into "The bar: when an edit 'works'": the level changes from 0.05 / 4 to 0.05 / 5

In the W-a row, replace `**< 0.05 / 4 = 0.0125**` with `**< 0.05 / 5 = 0.01**`. In the W-b row, replace `< 0.0125`
with `< 0.01`. In the W1 row's REFUTED cell, replace `p < 0.0125` with `p < 0.01` and `across at most 4 finalists` with
`across at most 5 looks`.

In "One answer per problem" (first list), replace the power sentence with:

```markdown
At the level 0.05 / 5, a real gain of 3 points passes W-a about 42% of the time (W-a alone, normal approximation; the
whole bar passes less often), a gain of 2 points about 18%, and 80% power needs about +4.5 points (`cost.py`).
```

In "The margin" note, replace `p < 0.0125` with `p < 0.01`; its figures stand: at k = 200, p < 0.01 still needs
n_up ≥ 117 (δ = +3.4 points, p = 0.009698).

Replace the note "The tests together" with:

```markdown
- **The tests together.** A finalist passes only if every condition passes. The false-pass rate of such a conjunction
  is at most the largest level among its inferential parts, not the smallest. There are at most 5 looks on test-1: up
  to 4 W1 looks (3 agent, 1 self) and 1 W2 look (the efficiency finalist, below), each at 0.05 / 5 = 0.01. W-a, W-b and
  E-b are tested at 0.01, so a look's false pass has probability ≤ 0.01, and P(at least one false CERTIFIED) ≤ 0.05
  (Bonferroni). W-c1, W-c2, E-a, E-d and E-e re-test a claim on fresh problems or check for harm: they can only remove
  passes. The level 0.01 is fixed even if fewer than 5 looks reach the test, and an unused look's level is never moved
  to another. It is one family across both arms and both claims: no arm and no claim gets its own 0.05. REFUTED
  statements form their own family under the same split: W1's at 0.01, W2's two halves at 0.005 each.
```

### 1.3 A new subsection, after "Words in public" and before "Integrity rows"

```markdown
### The second claim: as accurate, shorter (W2)

The operator's decision, 1 Dec: an edit that keeps accuracy and uses fewer tokens per answer is a result too. One
finalist, the efficiency finalist (chosen on dev, "Both arms: the freeze"), is judged on it, on the same sealed sets, at
S82, by the same graders and answer rule. Its accuracy conditions use the adverse reading, as the bar does.

**Length** is the engine's completion-token count of an answer, thinking included, as the response records it. A cut
answer (finish `length`) counts 81,920. A pair of answers is a tie for length when the counts are equal, which includes
two cut answers. When only the edit's answer is cut, the edit is longer; when only the base's is, the edit is shorter.
Each case is decided by the counts alone.

| id | condition | passes iff |
|---|---|---|
| **E-a** | no significant loss of accuracy on test-1 | the base does not beat the edit on test-1 at S82: it fails iff base − edit > 0 with exact one-sided p (P(Bin(k, ½) ≥ n_down), computed as G2) **< 0.05**, under the adverse reading of either grader. δ, both arms' counts and the floor reading are COMPUTED |
| **E-b** | fewer tokens on test-1 | on test-1 at S82: the exact one-sided sign test over the problems whose lengths differ, P(Bin(k, ½) ≥ n_shorter) computed as G2, is **< 0.05 / 5 = 0.01**, AND the length ratio R = Σ length(edit) / Σ length(base) over all 1,000 problems is **≤ 0.90** |
| **E-c** | two graders, one count | E-a holds under both graders, with W-d's G0 and its drift rule (the graders' three-valued verdicts differ on more than 1% of one arm's answers on one set: REFUSED for grader drift). Every response carries an integer length of at most 81,920, and a cut response carries exactly 81,920; otherwise the arm is incomplete for E-b. E-b read on the UTF-8 bytes of each answer's text is COMPUTED beside it |
| **E-d** | it holds on a second draw | on test-2 (n = 1,000): the exact sign test gives n_shorter > n_longer with one-sided p **< 0.05** and R < 1; and E-a's check passes on test-2 |
| **E-e** | no significant loss on a second benchmark | W-c2's rule, on MATH-500's 423 eligible problems at S82 |

Notes on W2:
- **The floor.** R ≤ 0.90 is a floor on the observed ratio of totals, not a bound on the true one. For an edit that
  changes nothing, the observed R has a standard deviation of about 1.0–1.7% at n = 1,000; it cleared 0.90 in none of
  4,000 simulated runs. A
  true 15% reduction passes E-b at least 99% of the time; a true 10% reduction, 8–51%, depending on how long the
  base's longest answers run. The sign test alone is not the binding part: it passes a true 5% reduction 88–99% of
  the time.
- **Why totals.** Totals are what an operator of the model pays for, and they include the cut answers at the limit, so
  an edit that is shorter on most problems but runs more answers into the limit does not pass on the sign test alone.
  The median of the per-problem ratio is COMPUTED beside it.
- **Why a check, not a margin.** A bound on the loss (non-inferiority) at a margin of 2 points has almost no power at
  this size: a valid exact bound clears −2 points for an edit that changes nothing 8–10% of the time at n = 1,000, and
  20–27% at n = 2,000 (test-1 and test-2 pooled), before the cost of undecided answers. E-a is therefore a check for
  harm, like W-c2, and the words say "no significant loss", never "as accurate" alone.
- **COMPUTED beside W2:** the median per-problem ratio; R on the problems both arms answer correctly (Python grader) and
  on F (both finished); both arms' cut shares, with the paired count and exact p of fewer cuts; R and the sign test on
  UTF-8 bytes; the adverse and floor δ with their decomposition. Every finalist's lengths on every set it ran are
  COMPUTED the same way, with no verdict.
- **The checks' level.** E-a, E-d's check and E-e are checks for harm at 0.05. A higher level makes a check stricter, so
  their level is not part of the multiplicity family.

| id | CERTIFIED iff | REFUTED iff | otherwise |
|---|---|---|---|
| W2 "as accurate, shorter" | E-a, E-b, E-c, E-d and E-e all pass | on test-1, the base is shorter (exact sign test, base shorter, p < 0.005), or the base beats the edit under the reverse adverse reading of both graders (p < 0.005). The record says which. Each half is at 0.005, so the row's false REFUTED ≤ 0.01 | REFUSED, with the first condition that failed named |
| X2 "replayed" | the replayer (X1's order and integrity checks) runs the frozen spec and the base on test-1 at S82 on their own stack, and their answers give n_shorter > n_longer with exact one-sided p < 0.05 and R < 1, and E-a's check passes on them under both graders | their answers give the base shorter with p < 0.05, or the base more accurate under the reverse adverse reading of both graders with p < 0.05 | REFUSED (not replayed, or not decided) |

If the efficiency finalist is also an accuracy finalist, one replay serves X1 and X2.

**Words in public for W2:**
- W2 CERTIFIED and X2 not yet: "N% fewer tokens per answer, with no significant loss of accuracy, at these settings;
  not yet replayed". N = ⌊100 × (1 − R)⌋ on test-1, rounded down, never up.
- Both CERTIFIED: "N% fewer tokens per answer, with no significant loss of accuracy", with the settings, the model and
  the gaps in the same sentence, and who replayed it.
- REFUTED: "longer than the base" or "less accurate than the base", whichever half was shown, at these settings.
- Anything else: "did not pass", with the failed condition named.
- Never "as accurate" without "no significant loss" beside it. Never "cheaper" or "faster".
```

### 1.4 Into "Integrity rows": the failure table

Add one sentence under the table:

```markdown
The same effects apply to W2 and X2 as to W1 and X1: a failure that voids a finalist's W1 or X1 voids its W2 or X2.
```

### 1.5 Into "Two arms, judged alike": one row in the table, one bullet replaced, one added

Replace "The two arms share one multiplicity budget: at most 4 finalist looks, each at 0.05 / 4." with "The two arms
share one multiplicity budget with both claims: at most 5 looks on test-1 (4 W1, 1 W2), each at 0.05 / 5."

```markdown
| efficiency finalist (W2, looked at once on test-1) | ≤ 1 for both arms together, from every screened candidate | (the same single slot) |
```

```markdown
- The efficiency finalist is chosen from both arms' candidates together, by one mechanical rule ("Both arms: the
  freeze"). The arm it came from is recorded and counted in the comparison of the arms, which stays COMPUTED.
```

### 1.6 Into "Both arms: the freeze"

In the first bullet, replace "(at most 3 + 1)" with "(at most 3 + 1, and the efficiency finalist)". After its list (what FINALISTS.json holds), add:

```markdown
- **The efficiency finalist** (at most 1, for W2). Among every candidate screened on dev-A, of both arms, R0 included,
  a candidate is eligible iff its dev-A arm is complete and:
  - its Python adverse δ on dev-A is at least −5/245 (at most 5 more problems lost than won), and
  - its dev-A length ratio, Σ length(edit) / Σ length(base) over the 245 problems at S32 (a cut answer counts 32,768),
    is at most 0.93.
  The eligible candidate with the lowest ratio is the efficiency finalist; ties by screening order (round, then slot).
  If it is already an accuracy finalist, it gets the W2 look as well and no further arm runs. If no candidate is
  eligible, there is no W2 look in this stage, and its level is not moved. No dev-B arm is run for it. FINALISTS.json
  records the eligibility table, the choice and each finalist's looks (W1, W2, or both).
```

Replace "session 2's queue order (`session_2_order`): the base, then the finalists by δ(dev-A + dev-B) descending, ties
by identity" with:

```markdown
  - session 2's queue order (`session_2_order`): the base, then the accuracy finalists by δ(dev-A + dev-B) descending,
    ties by identity, then the efficiency finalist if it is not already among them;
```

Replace the session 3 bullet's first sentence with:

```markdown
- Session 3 runs, against one base arm per set, every finalist that passed W-a, W-b and W-d on test-1, and the
  efficiency finalist if it passed E-a, E-b and E-c on test-1, in FINALISTS.json's order: test-2 first, then MATH-500.
```

### 1.7 Into "The settings used for screening (S32)": one paragraph at the end

```markdown
- **Lengths at S32.** The efficiency finalist is chosen on lengths capped at 32,768. In Stage 3's arm C, 8.6% of the
  base's answers reached that cap and 31% ran past 16,384. A saving that lies beyond 32,768 is invisible on dev, and an
  edit that moves answers into the cap shows as longer. This can only make the rule pick a weaker candidate, or none.
  The test is at S82 and cannot be fooled by it. No dev ratio is ever reported as a saving: the best of 15 candidates
  that change nothing would show about 3.6–4.4% on dev-A by chance.
```

### 1.8 Into "Cost and stop rules": the session table and the bullets

Replace the session 2 row with:

```markdown
| 2 | fixed + base, ≤ 4 accuracy finalists and ≤ 1 efficiency finalist on test-1 (S82): 1,800 + 6 × 10,985; re-costed after 1b | 18.81 | 99.50 | **US$110**, until re-stated |
```

In the session 3 row, replace "+US$24.48 per further passing finalist" with "+US$24.48 per further finalist that
qualifies (W1 or W2)". Replace the bullet on the program's total with:

```markdown
- The whole program, if one finalist reaches session 3 (W1 or W2), costs at most about **US$262**; each further finalist
  that reaches it adds about US$27, so about US$370 if all five do. If the efficiency finalist is also an accuracy
  finalist, session 2 has 5 arms (US$92) and the totals fall by US$18. These are the sums of the session ceilings. They
  exclude failed or replacement pods, raised ceilings and any replay we pay for; every pod's billed charge, create to
  confirmed delete, is added to `corpus/weight-edits/spend.json`, and spending past these totals needs the operator's
  word.
```

The dev stage (1a + 1b + 1c, at most US$95) is unchanged: the efficiency finalist is chosen from arms already run.

### 1.9 Into "Records"

Replace "(rows W1, X1 and the integrity rows per finalist, …)" with "(rows W1, X1, W2 and X2 and the integrity rows per
finalist, every finalist's lengths, …)". Add to the dev record: "per candidate, its lengths on dev (sums, ratio, sign
counts, cut shares) and the gap between its floor and adverse δ, with the REFUSED pairs behind it, COMPUTED".

### 1.10 Only if the operator chooses it (Part 4, choice 2): the proposers' task sentence

In `self-proposer-prompt.md` and in every agent brief, the same sentence:

```text
Your task: propose up to {{N_SLOTS}} edits, using only the allowed moves, that you expect to make more of your answers correct at the settings above, or to keep as many correct while using fewer tokens.
```

---

## Part 2. The arithmetic

All counts are from `certs/qwen-self-rewriting-stage3.json` (`per_problem`, arms A, B, C; 490 problems each). Exact
binomial tails are integer sums. The Monte Carlo figures are planning figures, with the method stated.

### 2.1 What Stage 3 says about lengths

| arm | settings | mean tokens | median | SD | cut at the limit | REFUSED (py / js) |
|---|---|---|---|---|---|---|
| A, base | paper, T 0.6, 16,384 | 10,973.8 | 11,814.5 | 5,219 | 165 (33.7%) | 20 / 20 |
| B, R0 | paper, T 0.6, 16,384 | 10,811.4 | 11,297 | 5,067 | 145 (29.6%) | 29 / 29 |
| C, base | card, T 1.0, presence 1.5, 32,768 | 13,265.2 | 10,246 | 9,561 | 42 (8.6%) | 40 / 39 |

Arm C's lengths (the k-th smallest at k = 0.1n, 0.25n, 0.75n, 0.9n): 2,514; 5,852; 19,151; 30,629 tokens. 31.0% of
its answers ran past 16,384. Total 6,499,925 tokens.

**What is known about R0's lengths, and what is not.**
- Known, at the paper's settings only (T 0.6, 16,384): R0's answer is shorter than the base's on 227 problems and
  longer on 152; 111 are ties, all of them both cut. Exact one-sided p = 6.9 × 10⁻⁵. On the 291 problems both arms
  finished, R0 is shorter on 173 and longer on 118 (p = 0.00075), with a median per-problem ratio of 0.928 and a ratio
  of totals of 0.929. Over all 490 the ratio of totals is 0.985, because a third of each arm's answers sit at the cap.
  This fits Stage 3's reading that R0's gain at the paper's settings is mostly termination.
- Not known: anything about R0 at the card's sampling. R0 was never run at T 1.0 with presence 1.5. Arm C is the base
  at the card's settings; row C2 compared it with R0 at the paper's settings, which mixes the settings with the edit.
  R0's length and accuracy at S32 or S82 are unmeasured.
- The both-finished subset is chosen after both arms act, so 0.928 is a hint, not an estimate. If R0's per-problem
  reduction at the card's settings were near 7%, it would not clear the 0.93 dev bound or the 0.90 floor.
- R0 is always screened in session 1a, so its first card-settings lengths come from dev-A at S32, and it competes for
  the efficiency slot like any candidate.

### 2.2 The undecided answers under the adverse reading (the finding)

Under the adverse reading, a pair where the base's answer is REFUSED counts for the base unless the edit is CORRECT
(then it is level) or the two predictions are identical (a tie). Against the floor reading, that removes exactly one
point per base-REFUSED pair that is not tied. So for an edit that changes nothing, the adverse δ is lower than the
floor δ by b = (base REFUSED share) × (1 − share of those with identical predictions). Stage 3 confirms the identity:

| pair | base REFUSED | other arm also REFUSED | identical predictions | adverse − floor |
|---|---|---|---|---|
| A (base) vs B (R0), same settings | 20 of 490 | 17 | 12 | −8/490 = −1.63 points (floor +3.47, adverse +1.84, as recorded) |
| C (base, card) vs A (base, paper) | 40 of 490 | 18 | 7 | −33/490 = −6.73 points |

The edit's own REFUSED answers count as wrong in both readings, so they add nothing to b.

At the card's settings the base's REFUSED share is 40/490 = 8.16%, twice the paper settings' 4.1%. No pair of arms at
the card's settings exists, so the share of identical predictions for a twin there is unmeasured. Between Stage 3's two
cases (0.60 for A–B, 0.175 for C–A): **b ≈ 3.3 to 6.7 points**. If pairs of REFUSED answers were tied instead (Part 4,
choice 1), only base-REFUSED pairs where the edit is not REFUSED remain: 8.16% × (1 − 0.85) to 8.16% × (1 − 0.45),
**b' ≈ 1.2 to 4.5 points**.

The REFUSED answers are mostly multi-part answers to problems with one gold answer (`m=7, AD=\frac{5\sqrt{2}}{2}`,
`(a)\ 6,\ (b)\ 64`), units (`42 \mathrm{~cm}^2`) and forms the graders do not decide (`2:1`, `\$1.45`). The numeric-class
restriction is on the gold answer, not the prediction, so they stay in every draw.

### 2.3 E-a: why a check, and what it passes

Model: one answer per problem; the arms differ on a share D of problems (cost.py's D = 0.20 at T 1.0; Stage 3's A–B,
0.153 at T 0.6), split by the true δ; the adverse cost b moves b/2 of that share from "edit up" to "edit down". Pass
rates are sums over every outcome of this trinomial model (float probabilities), with exact integer thresholds.

**A bound (non-inferiority), Clopper–Pearson split** (the desk's fix (a) in V1 A1-4: the upper bound on D and the lower
bound on the share of discordant problems won, each at α/2, δ_L = min(0, U(2q_L − 1)); pass iff δ_L > −M), at α = 0.01,
for an edit with no true effect (D 0.15 / 0.20):

| n | margin M | b = 0 | b = 1.2 | b = 3.3 |
|---|---|---|---|---|
| 1,000 | 2 points | 0.098 / 0.076 | 0.012 / 0.011 | 0.000 / 0.000 |
| 1,000 | 3 | 0.271 / 0.205 | 0.056 / 0.047 | 0.000 / 0.001 |
| 1,000 | 4 | 0.535 / 0.417 | 0.188 / 0.146 | 0.005 / 0.006 |
| 1,000 | 5 | 0.784 / 0.659 | 0.426 / 0.332 | 0.029 / 0.028 |
| 2,000 (test-1 + test-2) | 2 | 0.274 / 0.203 | 0.024 / 0.021 | 0.000 / 0.000 |
| 2,000 | 3 | 0.663 / 0.528 | 0.169 / 0.130 | 0.000 / 0.001 |
| 2,000 | 4 | 0.926 / 0.835 | 0.527 / 0.411 | 0.009 / 0.010 |

At a true loss equal to the margin, every row passes at most 0.002 of the time: the bound is valid, and conservative
(0.002 against its nominal 0.01). A better exact test would not rescue it: even the normal approximation with no
undecided cost needs about 5,000 problems at α = 0.01 (about 3,100 at 0.05) for 80% power at a 2-point margin. A
margin of 4–5 points is passable at n = 1,000 without undecided answers, but "at most 5 points less accurate" is not
"as accurate". So E-a is a check, as W-c2 is.

**The check (E-a's rule)**, the base beats the edit at exact one-sided p < α, pass rates (D 0.15 / 0.20):

| n, α | true δ (floor) | b = 0 | b = 1.2 | b = 3.3 |
|---|---|---|---|---|
| 1,000, 0.05 | 0 | 0.958 / 0.957 | 0.773 / 0.807 | 0.163 / 0.266 |
| | −1 point | 0.819 / 0.843 | 0.471 / 0.563 | 0.034 / 0.089 |
| | −2 | 0.536 / 0.618 | 0.184 / 0.290 | 0.004 / 0.019 |
| | −3 | 0.231 / 0.340 | 0.041 / 0.102 | 0.000 / 0.003 |
| 1,000, 0.01 | 0 | 0.992 / 0.992 | 0.923 / 0.939 | 0.380 / 0.524 |
| | −2 | 0.779 / 0.838 | 0.413 / 0.552 | 0.023 / 0.083 |
| 2,000, 0.05 | 0 | 0.956 / 0.955 | 0.624 / 0.689 | 0.016 / 0.053 |
| | −2 | 0.270 / 0.379 | 0.022 / 0.065 | 0.000 / 0.000 |

E-a is at 0.05 (as W-c2), on test-1 alone, with a separate check on test-2 (E-d). Pooling the two would make the check
more sensitive to a real loss (−2 passes 27–38% instead of 54–62%) and also to b, so it is not proposed.

**W2's chance for an edit that is truly 15% shorter and changes no answer's truth** (E-b and E-d's length test pass
about 100% of the time, 2.4; three checks: test-1, test-2, and MATH-500 at about 0.96–0.98 for a neutral edit, V1
A1-4, assuming no undecided cost there):

| reading | b | W2 passes |
|---|---|---|
| adverse (the rule as written) | 3.3 to 6.7 points | about 0.03–0.07 at b = 3.3; about 0 at 6.7 |
| both-REFUSED pairs tied (choice 1) | 1.2 to 4.5 points | about 0.58–0.63 at b' = 1.2; under 0.07 above 3.3 |
| no undecided cost | 0 | about 0.89 |

### 2.4 E-b: the length test

**The test.** The sign test over problems whose lengths differ is exact under one assumption only: for an edit that
changes nothing, each untied problem is equally likely to come out shorter or longer. Two cut answers are a tie and drop
out. That holds whatever the length distribution and the cap, and the simulation below confirms the size (0.009 at
α = 0.01; 0.057–0.058 at α = 0.05, Monte Carlo SE about 0.007).

**The spread of a pair.** A twin of the base (an edit that changes nothing) differs from the base only by run-to-run
variation. Stage 3 has no pair of arms at the card's settings, so the spread comes from A–B at the paper's settings: on
the 291 problems both finished, the log-length difference has SD 0.3335 (mean −0.0674, R0's own shortening, removed).
At T 1.0 the spread is likely larger, so every figure is also given with the spread × 1.25.

**The simulation.** Draw 1,000 problems with replacement from arm C's 490 (the pool's length distribution at the card's
sampling). C's 42 cut answers have unknown length: either they run to 81,920 and are cut there too (cost.py's
assumption; "cut at 81,920") or they finish at 49,152 ("finish at 49k"). For each problem, draw x from the centred,
symmetrised A–B differences (× 1 or × 1.25); base = L·e^(x/2), edit = r·L·e^(−x/2), both capped at 81,920; r is the true
ratio. 1,000 runs per cell, exact thresholds.

The spread it implies: the paired difference in tokens has SD 5,690 / 7,073 (cut at 81,920; × 1 / × 1.25) and 6,548 /
8,151 (finish at 49k), 33–54% of a mean base length of 14,900–17,200 tokens. The ratio of totals at n = 1,000 then has
SD 1.0% / 1.25% / 1.3% / 1.6% (simulated: 0.0100, 0.0125, 0.0133, 0.0164).

**E-b's pass rate at α = 0.01, n = 1,000** (cut at 81,920 × 1 · × 1.25 · finish at 49k × 1 · × 1.25):

| true r | sign test alone | sign test AND R ≤ 0.90 (E-b) |
|---|---|---|
| 1.00 (no change) | 0.009 · 0.009 · 0.009 · 0.009 | 0 · 0 · 0 · 0 |
| 0.95 | 0.990 · 0.881 · 0.990 · 0.881 | 0 · 0 · 0 · 0 |
| 0.90 (10% shorter) | 1.000 everywhere | 0.084 · 0.110 · 0.513 · 0.511 |
| 0.85 | 1.000 | 1.000 · 0.993 · 1.000 · 1.000 |
| 0.80 (20% shorter) | 1.000 | 1.000 everywhere |

With the cut answers held at 81,920, a true 10% reduction shows as R ≈ 0.914: the cap hides part of the saving on the
longest answers, which is why the floor passes it only 8–11% there.

**E-d at test-2** (α = 0.05, R < 1): a true 5% reduction passes the sign test 0.96–0.999 of the time; a true 10% or more,
1.000.

**Why 0.90.**
- An edit that changes nothing does not clear it: R's SD is at most 1.7% at n = 1,000, so 0.90 is 6–10 SDs away (0 of
  1,000 runs in every cell).
- It asks for more than any edit on record shows: R0 changed the totals by 1.5% at the paper's settings, and its
  per-problem median on finished pairs by 7.2%.
- A true 15% reduction passes at least 99% of the time in every cell, and 20% always. The words then carry a number
  ("N% fewer tokens") that is not within our own noise.
- Below 10%, "shorter" would be true and of little use to anyone serving the model. It is a round number, fixed before
  any data at the card's settings exists.

**Not adopted: a shifted sign test** (count problems with edit < 0.90 × base against the rest, exact, so that "the
median per-problem ratio is below 0.90" is proved rather than observed). It is valid (size 0.009 at r = 0.90) and passes
a true 15% reduction 0.98–0.999 of the time. It was not adopted because it speaks about the median problem while the
cost is in the totals, and an edit that saves mostly on long answers would fail it while being clearly cheaper. The
median ratio is COMPUTED instead.

### 2.5 Multiplicity

| design | looks on test-1 | level per look | W-a exact pass rate, D 0.20, n = 1,000: true +2 / +3 / +4 / +5 | 80% power needs (normal) |
|---|---|---|---|---|
| now: 4 W1 | 4 | 0.0125 | 0.184 / 0.425 / 0.701 / 0.894 | +4.4 |
| **proposed: 4 W1 + 1 W2** | 5 | **0.01** | 0.162 / 0.392 / 0.671 / 0.878 | +4.5 |
| every accuracy finalist on both claims, no extra slot | 8 | 0.00625 | 0.124 / 0.328 / 0.607 / 0.840 | +4.7 |
| 5 finalists, each on both claims | 10 | 0.005 | 0.109 / 0.300 / 0.576 / 0.820 | +4.8 |

The proposed split lowers W-a's pass rate at a true +3 from 0.425 to 0.392. Testing the accuracy finalists on W2 too
would lower it to 0.328 (8 looks) or 0.300 (10), for looks with little chance: they were chosen for accuracy, and their
lengths are published anyway (COMPUTED). E-b itself loses nothing at 0.01: its binding part is the floor, not the p. E-a's check
is at 0.05 and outside the family, since a higher level only makes a check stricter.

### 2.6 The efficiency slot on dev

- **Why a slot.** Finalists are chosen by dev accuracy (δ(dev-A) for confirmation, then δ(dev-B) > 0 and
  δ(dev-A + dev-B) > 0). An edit whose effect is on length alone has δ ≈ 0 and is confirmed only by chance, so without a
  slot of its own W2 would mostly have no candidate.
- **Why dev-A alone.** Every candidate has a dev-A arm; only the confirmed ones have dev-B. A dev-B arm for the
  efficiency choice would need a step after both 1b and 1c and US$3.30. Length is a strong signal (below), so dev-A is
  enough to choose with.
- **The length bound, 0.93 at S32** (simulated on dev-A, 245 problems, lengths capped at 32,768, 4,000 runs; spread × 1 /
  × 1.25):

  | true r | dev-A ratio, mean (SD) | P(≤ 0.95) | P(≤ 0.93) |
  |---|---|---|---|
  | 1.00 | 1.001 (0.021 / 0.025) | 0.007 / 0.018 | 0.000 / 0.002 |
  | 0.95 | 0.956 (0.020 / 0.024) | 0.380 / 0.399 | 0.097 / 0.144 |
  | 0.90 | 0.910 / 0.913 | 0.981 / 0.937 | 0.847 / 0.764 |
  | 0.85 | 0.863 / 0.866 | 1.000 / 1.000 | 1.000 / 0.996 |

  With 15 candidates of no effect, at 0.95 at least one of them is eligible 10–24% of the time and would cost a
  US$16.14 arm that fails E-b; at 0.93, 0–3%. A true 15% edit is eligible at either bound. 0.93 is proposed.
- **The accuracy floor.** The adverse δ on dev-A is the reading the test uses, so the floor also prunes candidates whose
  undecided answers would sink E-a. Its SE on 245 problems is about 2.9 points (D = 0.20), so it only prunes: a neutral
  edit clears −5/245 about 76% of the time with no undecided cost, 67% at b = 3.3 (normal approximation).
- **The S32 cap** (1.7): savings beyond 32,768 are invisible on dev. In the simulation (a reduction that is the same at
  every length) the capped dev ratio still tracks the true one (0.910 for a true 0.90), so the cap matters only for an
  edit whose saving lies in the longest answers. It can cost the slot a better candidate, never the test its validity.
- **The winner's curse.** The best of 15 candidates with no effect shows a dev-A ratio about 1.736 × (0.021 to 0.025)
  = 3.6–4.4% below 1 by chance (1.736 is the expected maximum of 15 standard normals). No dev ratio is reported as a
  saving.

### 2.7 Cost

From cost.py's model (US$5.29/h; one test-1 arm at S82 = 1,000 × 9.20 + 1,662 + 120 = 10,985 s = US$16.14):

| | before | with W2 |
|---|---|---|
| session 2 | 1,800 + 5 × 10,985 = 56,725 s, 15.76 h, US$83.35, ceiling **US$92** | 1,800 + 6 × 10,985 = 67,710 s, 18.81 h, US$99.50, ceiling **US$110** |
| session 3, per further qualifying finalist | +US$24.48 (+US$27) | the same; the efficiency finalist counts as one |
| program, one finalist in session 3 | about US$244 | about **US$262** |
| program, all finalists in session 3 | about US$325 (4) | about US$370 (5) |
| dev stage | US$95 | US$95 (unchanged) |

If the efficiency finalist is an accuracy finalist, nothing is added. Session 2 is still re-costed after 1b's S82
calibration; that calibration (the base on dev-B at S82) also gives the base's S82 length distribution, from which the
desk can re-state E-b's power in the same amendment (COMPUTED, no gate).

### 2.8 Two side findings for the desk (not part of W2)

- **W1's power at the card's settings.** The rules' power line quotes the adverse cost from the paper's settings (1.63
  points, base REFUSED 4.1%). At the card's settings the base's REFUSED share is 8.2%, so the same cost to W1 is likely
  3.3–6.7 points, unless a twin's REFUSED answers repeat their predictions more often than Stage 3 shows. Session 1a
  measures it at S32 (R0 and every candidate against the base on dev-A).
- **W-c2's "a neutral edit passes it 96–98% of the time"** assumes no undecided cost. Under the adverse reading it holds
  only if REFUSED answers are rare on MATH-500 for this model at S82, which is unmeasured.

---

## Part 3. What the code would need (requirements only; nothing here is edited)

### `instruments/weight-edits/record.py` (the recorder)
1. `ALPHA_LOOK = Fraction(1, 100)` (0.05 / 5). Every printed level follows it: FINALISTS.json's and the test record's
   `alpha_per_look` become `"1/100"`, and W1's REFUTED text says p < 0.01.
2. A length reading taken from one module (`devstats.py`, below), used for dev and test alike: per problem +1 (the
   edit shorter), −1 (longer), 0 (equal counts, two cut answers included); the sums and R as exact Fractions; the median
   per-problem ratio; R on both-correct (Python) and on F; cut shares; the same on UTF-8 bytes. `grade_both` carries
   each response's byte length (`len(text.encode("utf-8"))`) beside `tokens`.
3. A length check per response: `tokens` an integer in 1…cap (81,920 at S82, 32,768 at S32), and `tokens == cap`
   whenever `finish == "length"`. A failure makes the arm incomplete for E-b, and the W2 row REFUSED on resources.
4. `dev_record`: per candidate and dev set, the length block (COMPUTED); the gap δ(py floor) − δ(py adverse) with the
   counts behind it (base REFUSED, by the edit's verdict and by identical prediction); and `choices["efficiency"]` from
   `devstats.efficiency_pick` with its eligibility table.
5. `finalists_file`: the efficiency finalist, each finalist's `looks` (`["W1"]`, `["W2"]` or both), the eligibility table,
   `session_2_order` with the efficiency finalist last unless it is already listed.
6. `test_record`: for a finalist with a W2 look, E-a…E-e as written (E-a by the same `compare`; E-b's sign vector added
   to the vectors that `stats3.js` re-computes, so G2 covers its p; R ≤ 9/10 exactly; E-d on test-2; E-e by W-c2's
   code), the W2 verdict with the first failed condition, REFUTED by either half at 1/200 with the half named, and the
   words with N = ⌊100(1 − R)⌋ as an integer. X2 from the replay, under X1's integrity checks. The integrity effects
   apply to W2/X2 as to W1/X1.
7. The length block COMPUTED for every finalist on every set it ran, with no verdict.
8. After session 2, the record lists who qualifies for session 3 (W1: W-a, W-b, W-d; W2: E-a, E-b, E-c), in
   FINALISTS.json's order, so the session 3 manifest is built from the record, never by hand.

### `instruments/weight-edits/plan.py` (the planner)
1. `CAPS["finalists"]`: 4 → 5 candidate arms in sessions 2 and 3 (at most 4 accuracy finalists + 1 efficiency
   finalist); `check_manifest`'s messages and the docstring's session kinds 2 and 3 follow.
2. No new step type and no pod-side choice: the efficiency finalist is chosen at the desk from the dev record and arrives
   in the manifest's `finalists_order` like any finalist.
3. The funding check is unchanged in logic and now covers up to 6 arms in session 2.
4. `max_tokens` is never changed per request (already asserted by `assert-sampling`). E-b depends on it: both arms share
   one cap.

### Its neighbours
- `devstats.py`: `efficiency_pick(entries)` (eligibility: py adverse δ(dev-A) ≥ −5/245 and dev-A ratio ≤ 93/100; rank by
  ratio, then screening order) and the length reading of item 2, defined once and used by the recorder.
- `cost.py`: `ALPHA = 0.05 / 5`; session 2 with 6 arms (US$99.50, ceiling US$110); the power line at 0.01. Optionally the
  E-a and E-b tables, ported from this file's appendix, so the rules' numbers re-derive from the repository.
- `selftest.py`: planted cases for the length reading (two cut answers tie; the edit cut alone is longer; equal counts
  tie; a cut answer below the cap refused), for `efficiency_pick` (the bound, the floor, the tie-break, the "already an
  accuracy finalist" case), for every W2 verdict path, and for α = 1/100.
- `self-proposer-prompt.md`, `packet.py` and the agent briefs: the task sentence of 1.10, only if the operator chooses
  it. The template's sha256 is sealed with the rules, so the change must land before the seal.
- `instruments/weight-edits/README.md`: the second claim, the efficiency slot and the new session 2 ceiling.

---

## Part 4. Choices for the operator

1. **The reading of W2's accuracy checks.** As written, E-a, E-d's check, E-e and X2's check use the adverse reading,
   as W1 does. It is sound in the worst case, but at the card's settings it charges an edit that changes nothing about
   3.3–6.7 points, and W2 then passes a truly 15%-shorter, truly neutral edit about 3–7% of the time. The alternative,
   ready to paste under the W2 table:

   ```markdown
   - **Pairs that neither grader decides.** For E-a, E-d's check, E-e and X2's check only, a problem where both arms'
     answers are REFUSED under a grader is a tie under that grader, whatever the predictions. The record counts these
     pairs. A loss that sits entirely in such pairs is not seen.
   ```

   with one more line in the gaps: "In W2's accuracy checks, a problem where both answers are undecided counts as level:
   the record gives how many there were." It reads a pair with no decided answer as no evidence either way, rather than
   as a loss. It lowers the charge to about 1.2–4.5 points and W2's chance to about 0.6 at the low end. It does not touch
   W1, whose gain claim still needs the worst case. Session 1a measures the real charge at S32 before any test money
   (the gap in Part 3, record.py item 4); the rules' amendment clause allows the change up to the freeze, but deciding
   it now keeps the rule from being argued after a dev result. Drafter's view: take the tie for W2's checks. Under the
   adverse reading W2 is most likely REFUSED for answers the graders cannot decide, and its arms (US$16–41) would then
   measure the graders, not the edit.
2. **Tell the proposers, or not.** As drafted, both arms are asked for edits that make more answers correct, so an
   efficiency candidate appears only by accident (R0 is the likeliest). The sentence in 1.10, given to both arms alike,
   makes W2 searched for. It changes the sealed self-proposer template and the briefs, so it must be decided before
   round 1. Drafter's view: tell both arms; otherwise the W2 slot mostly tests whatever R0 does at the card's settings.

---

## Appendix: the scripts (`python3 -I`, standard library only)

<details><summary><code>ea_power.py</code>: E-a's tables and W-a's pass rates, exact over the trinomial model</summary>

```python
"""E-a and W-a pass rates, exact over a trinomial model (one answer per problem; each problem up / down / tie).
Thresholds of the sign test are exact (integer binomial tails); the model's probabilities are floats."""
import math
import sys
from fractions import Fraction
from functools import lru_cache

# ---------- exact sign-test thresholds
@lru_cache(maxsize=None)
def row(k):
    r = [1]
    for j in range(k):
        r.append(r[-1] * (k - j) // (j + 1))
    return r

@lru_cache(maxsize=None)
def need(k, a_num, a_den):
    """min m with P(Bin(k,1/2) >= m) < a (exact); k+1 if none"""
    r = row(k)
    tot = 0
    two = 1 << k
    for m in range(k, -1, -1):
        tot += r[m]
        if tot * a_den >= a_num * two:     # tail(m) >= a
            return m + 1
    return 0

# ---------- float binomial pmf
def lpmf(n, x, p):
    if p <= 0:
        return 0.0 if x == 0 else -math.inf
    if p >= 1:
        return 0.0 if x == n else -math.inf
    return math.lgamma(n + 1) - math.lgamma(x + 1) - math.lgamma(n - x + 1) + x * math.log(p) + (n - x) * math.log1p(-p)

def pmf_list(n, p):
    return [math.exp(lpmf(n, x, p)) for x in range(n + 1)]

# ---------- regularized incomplete beta (Numerical Recipes betacf)
def betacf(a, b, x):
    qab, qap, qam = a + b, a + 1, a - 1
    c, d = 1.0, 1 - qab * x / qap
    d = 1 / (d if abs(d) > 1e-300 else 1e-300)
    h = d
    for m in range(1, 1000):
        m2 = 2 * m
        aa = m * (b - m) * x / ((qam + m2) * (a + m2))
        d = 1 + aa * d; d = 1 / (d if abs(d) > 1e-300 else 1e-300)
        c = 1 + aa / c; c = c if abs(c) > 1e-300 else 1e-300
        h *= d * c
        aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2))
        d = 1 + aa * d; d = 1 / (d if abs(d) > 1e-300 else 1e-300)
        c = 1 + aa / c; c = c if abs(c) > 1e-300 else 1e-300
        de = d * c
        h *= de
        if abs(de - 1) < 1e-14:
            break
    return h

def betai(a, b, x):
    if x <= 0:
        return 0.0
    if x >= 1:
        return 1.0
    bt = math.exp(math.lgamma(a + b) - math.lgamma(a) - math.lgamma(b) + a * math.log(x) + b * math.log1p(-x))
    if x < (a + 1) / (a + b + 2):
        return bt * betacf(a, b, x) / a
    return 1 - bt * betacf(b, a, 1 - x) / b

def bisect(f, lo=0.0, hi=1.0, it=70):
    for _ in range(it):
        mid = (lo + hi) / 2
        if f(mid):
            hi = mid
        else:
            lo = mid
    return (lo + hi) / 2

def cp_lower(x, k, a):
    """one-sided lower 1-a bound for a binomial proportion x/k"""
    if x == 0:
        return 0.0
    return bisect(lambda q: betai(x, k - x + 1, q) >= a)   # P(Bin(k,q) >= x) = I_q(x, k-x+1)

def cp_upper(x, n, a):
    if x == n:
        return 1.0
    return bisect(lambda u: 1 - betai(x + 1, n - x, u) <= a)  # P(Bin(n,u) <= x) = 1 - I_u(x+1, n-x)

# ---------- rules
def ni_threshold(n, k, M, a):
    """min u (ups out of k discordant) with min(0, U*(2 q_L - 1)) > -M, each bound at a/2"""
    U = cp_upper(k, n, a / 2)
    lo, hi = 0, k + 1
    def ok(u):
        ql = cp_lower(u, k, a / 2)
        return min(0.0, U * (2 * ql - 1)) > -M
    while lo < hi:
        mid = (lo + hi) // 2
        if ok(mid):
            hi = mid
        else:
            lo = mid + 1
    return lo

def pass_rate(n, p_up, p_down, rule, eps=1e-12):
    D = p_up + p_down
    q = p_up / D if D > 0 else 0.5
    pk = pmf_list(n, D)
    tot = 0.0
    for k in range(n + 1):
        if pk[k] < eps:
            continue
        pu = pmf_list(k, q)
        tot += pk[k] * sum(pu[u] for u in range(k + 1) if rule(n, k, u))
    return tot

def harm_rule(a):
    an, ad = a.numerator, a.denominator
    def r(n, k, u):
        v = k - u
        return not (v > u and v >= need(k, an, ad))
    return r

def ni_rule(M, a):
    cache = {}
    def r(n, k, u):
        if (n, k) not in cache:
            cache[(n, k)] = ni_threshold(n, k, M, a)
        return u >= cache[(n, k)]
    return r

def wa_rule(a, margin=Fraction(2, 100)):
    an, ad = a.numerator, a.denominator
    def r(n, k, u):
        v = k - u
        return Fraction(u - v, n) >= margin and u >= need(k, an, ad)
    return r

if __name__ == "__main__":
    what = sys.argv[1]
    if what == "wa":
        for a in (Fraction(1, 80), Fraction(1, 100), Fraction(1, 160), Fraction(1, 200)):
            out = []
            for d in (0.02, 0.03, 0.04, 0.05):
                D = 0.20
                out.append("%.3f" % pass_rate(1000, (D + d) / 2, (D - d) / 2, wa_rule(a)))
            print("W-a n=1000 D=0.20 alpha", a, "true +2,+3,+4,+5:", out)
    elif what == "harm":
        n = int(sys.argv[2]); a = Fraction(sys.argv[3])
        for D in (0.15, 0.20):
            for floor_delta in (0.0, -0.01, -0.02, -0.03):
                res = []
                for b in (0.0, 0.012, 0.033):
                    pu, pd = (D + floor_delta) / 2 - b / 2, (D - floor_delta) / 2 + b / 2
                    res.append("%.3f" % pass_rate(n, pu, pd, harm_rule(a)))
                print("harm n=%d a=%s D=%.2f true floor delta %+.0f pts; adverse bias b = 0, 1.2, 3.3 pts:" % (n, a, D, 100 * floor_delta), res)
    elif what == "ni":
        n = int(sys.argv[2]); a = float(Fraction(sys.argv[3])); M = float(sys.argv[4])
        for D in (0.15, 0.20):
            for floor_delta in (0.0, -M / 100):
                res = []
                for b in (0.0, 0.012, 0.033):
                    pu, pd = (D + floor_delta) / 2 - b / 2, (D - floor_delta) / 2 + b / 2
                    res.append("%.3f" % pass_rate(n, pu, pd, ni_rule(M / 100, a)))
                print("NI n=%d a=%s M=%s D=%.2f true floor delta %+.1f pts; b = 0, 1.2, 3.3:" % (n, sys.argv[3], M, D, 100 * floor_delta), res)
```

Usage (from a folder holding the three scripts): `python3 -I ea_power.py wa` (W-a at four levels);
`python3 -I ea_power.py harm 1000 1/20` (E-a's check); `python3 -I ea_power.py ni 1000 1/100 2` (the bound, margin in points).
</details>

<details><summary><code>eb_power.py</code>: E-b's pass rates and the dev-A ratios (Monte Carlo over arm C, exact thresholds)</summary>

```python
"""E-b planning: Monte Carlo over Stage 3's arm C (card sampling, 32,768) as the base's length distribution, and the
A-B (paper settings) both-finished log-length differences as the run-to-run spread of a twin. Thresholds exact."""
import json
import math
import random
import statistics as st
import sys
from fractions import Fraction

sys.path.insert(0, sys.argv[1])
from ea_power import need  # exact sign-test threshold

ROOT = sys.argv[2]
d = json.load(open(ROOT + "/certs/qwen-self-rewriting-stage3.json"))
A, B, C = d["per_problem"]["A"], d["per_problem"]["B"], d["per_problem"]["C"]
CAP82, CAP32 = 81920, 32768

bf = [i for i in A if A[i]["finish"] == "stop" and B[i]["finish"] == "stop"]
ld = [math.log(B[i]["tokens"]) - math.log(A[i]["tokens"]) for i in bf]
mu = st.mean(ld)
noise = [x - mu for x in ld]
noise = noise + [-x for x in noise]          # a twin is symmetric
base_c = [(C[i]["tokens"], C[i]["finish"] == "length") for i in C]


def base_len(t, cut, scen):
    if not cut:
        return t
    return CAP82 if scen == "cut-at-82k" else 49152    # cut-at-82k: cost.py's assumption; else they finish at 1.5 x 32,768


def classify(te, tb, cap, r0):
    """+1 edit short (te < r0 tb, decidable), -1 otherwise (the adverse token reading), 0 exact tie (r0 = 1 only)"""
    e_cut, b_cut = te >= cap, tb >= cap
    if r0 == 1:
        if e_cut and b_cut:
            return 0
        if te == tb:
            return 0
        return 1 if te < tb else -1
    # base cut: its true length >= cap, so te < r0 * cap is decidably short
    if e_cut:
        return -1
    return 1 if te < r0 * tb else -1   # when b_cut, tb = cap: te < r0*cap is decidable; te >= r0*cap is undecidable -> against


def one(n, r, s, scen, cap, rng):
    tb_l, te_l = [], []
    for _ in range(n):
        t, cut = base_c[rng.randrange(len(base_c))]
        L = base_len(t, cut, scen)
        if cap == CAP32:
            L = t if not cut else max(t, CAP32)   # at S32 the base is what C recorded
        x = s * rng.choice(noise)            # the two arms' log lengths differ by x, split evenly (symmetric twin)
        tb = min(cap, int(round(L * math.exp(x / 2))))
        te = min(cap, int(round(r * L * math.exp(-x / 2))))
        tb_l.append(tb)
        te_l.append(te)
    return tb_l, te_l


def stats(tb, te, cap):
    out = {}
    for r0 in (1, 0.90):
        c = [classify(e, b, cap, r0) for e, b in zip(te, tb)]
        out[r0] = (c.count(1), c.count(-1))
    out["ratio"] = sum(te) / sum(tb)
    out["median_ratio"] = st.median([e / b for e, b in zip(te, tb)])
    return out


def run(n, r, s, scen, cap, reps, alphas, seed=1):
    rng = random.Random(seed)
    res = {"ratio": [], "median": []}
    passes = {}
    for _ in range(reps):
        tb, te = one(n, r, s, scen, cap, rng)
        x = stats(tb, te, cap)
        res["ratio"].append(x["ratio"])
        res["median"].append(x["median_ratio"])
        for a in alphas:
            an, ad = a.numerator, a.denominator
            for r0 in (1, 0.90):
                up, dn = x[r0]
                k = up + dn
                p = up >= need(k, an, ad)
                passes.setdefault((a, r0), 0)
                passes[(a, r0)] += p
                key = (a, r0, "and ratio<=0.90")
                passes.setdefault(key, 0)
                passes[key] += p and x["ratio"] <= 0.90
        key = "ratio<=0.90 alone"
        passes.setdefault(key, 0)
        passes[key] += x["ratio"] <= 0.90
    return res, {k: v / reps for k, v in passes.items()}


if __name__ == "__main__":
    print("noise: %d both-finished A-B pairs, mean log diff %.4f (removed), SD %.4f" % (len(bf), mu, st.pstdev(ld)))
    reps = int(sys.argv[3])
    alphas = [Fraction(1, 100), Fraction(1, 20)]
    for n, cap in ((1000, CAP82), (245, CAP32)):
        for scen in (("cut-at-82k", "finish-49k") if cap == CAP82 else ("S32",)):
            for s in (1.0, 1.25):
                for r in (1.0, 0.95, 0.90, 0.85, 0.80):
                    res, P = run(n, r, s, scen, cap, reps, alphas)
                    print("n=%d %s spread x%.2f true r=%.2f | total ratio mean %.4f sd %.4f | median ratio %.4f sd %.4f"
                          % (n, scen, s, r, st.mean(res["ratio"]), st.pstdev(res["ratio"]), st.mean(res["median"]),
                             st.pstdev(res["median"])))
                    print("    pass: " + "; ".join("%s=%.3f" % (k if isinstance(k, str) else "a=%s r0=%s%s" % (k[0], k[1], (" " + k[2]) if len(k) > 2 else ""), v)
                                                   for k, v in sorted(P.items(), key=lambda kv: str(kv[0]))))
```

Usage: `python3 -I eb_power.py "$PWD" <repo root> 1000` (1,000 runs per cell; seed 1).
</details>

<details><summary><code>stage3_lengths.py</code>: Stage 3's lengths, the undecided-answer cost, R0, the twin's spread, dev-A eligibility, the power lines</summary>

```python
"""Stage 3 lengths, the undecided-answer cost of the adverse reading, R0's lengths at the paper's settings, the twin's
paired spread at S82, dev-A eligibility, W-a thresholds and the normal-approximation power lines.
usage: python3 -I stage3_lengths.py <dir of ea_power.py> <repo root>"""
import json, math, random, statistics as st, sys
from fractions import Fraction
sys.path.insert(0, sys.argv[1])
from ea_power import need, row
R = sys.argv[2]
d = json.load(open(R + "/certs/qwen-self-rewriting-stage3.json"))
A, B, C = (d["per_problem"][k] for k in "ABC")
tail = lambda k, m: Fraction(sum(row(k)[m:]), 2 ** k)
strip = lambda p: None if p is None else "".join(p.split())

# 1. the adverse reading's cost on undecided (REFUSED) answers: adverse - floor = -(base REFUSED, predictions differ) / n
for X, Y, name in ((A, B, "A(base) vs B(R0), paper settings"), (C, A, "C(base, card) vs A(base, paper)")):
    rX = [i for i in X if X[i]["py"] == "REFUSED"]
    tie = [i for i in rX if strip(X[i]["pred"]) is not None and strip(X[i]["pred"]) == strip(Y[i]["pred"])]
    yR = [i for i in rX if Y[i]["py"] == "REFUSED"]
    print("%s: first arm REFUSED %d of %d; second arm also REFUSED %d; identical predictions %d; cost %.2f points"
          % (name, len(rX), len(X), len(yR), len(tie), 100 * (len(rX) - len(tie)) / len(X)))

# 2. R0 at the paper's settings
sh = sum(1 for i in A if B[i]["tokens"] < A[i]["tokens"]); lo = sum(1 for i in A if B[i]["tokens"] > A[i]["tokens"])
print("R0 vs base (paper): shorter %d, longer %d, ties %d, exact one-sided p %.3g" % (sh, lo, 490 - sh - lo, float(tail(sh + lo, sh))))
both = [i for i in A if A[i]["finish"] == "stop" and B[i]["finish"] == "stop"]
s2 = sum(1 for i in both if B[i]["tokens"] < A[i]["tokens"]); l2 = sum(1 for i in both if B[i]["tokens"] > A[i]["tokens"])
print("  both finished %d: shorter %d longer %d p %.3g; median ratio %.4f; totals ratio %.4f" % (
    len(both), s2, l2, float(tail(s2 + l2, s2)), st.median([B[i]["tokens"] / A[i]["tokens"] for i in both]),
    sum(B[i]["tokens"] for i in both) / sum(A[i]["tokens"] for i in both)))
print("  all 490: totals ratio %.4f; cut A %d, B %d" % (sum(B[i]["tokens"] for i in A) / sum(A[i]["tokens"] for i in A),
      sum(A[i]["finish"] == "length" for i in A), sum(B[i]["finish"] == "length" for i in A)))

# 3. arm C (the base at the card's sampling, 32,768)
t = [C[i]["tokens"] for i in C]; q = sorted(t)
print("C: sum %d mean %.1f median %.0f SD %.0f; cut %d; quartiles %s; share > 16,384 %.3f; REFUSED py %d js %d" % (
    sum(t), sum(t) / 490, st.median(t), st.pstdev(t), sum(C[i]["finish"] == "length" for i in C),
    [q[int(p * 490)] for p in (0.1, 0.25, 0.5, 0.75, 0.9)], sum(x > 16384 for x in t) / 490,
    sum(C[i]["py"] == "REFUSED" for i in C), sum(C[i]["js"] == "REFUSED" for i in C)))

# 4. the twin's spread: A-B both-finished log-length differences, centred and symmetrised
bf = [i for i in A if A[i]["finish"] == "stop" and B[i]["finish"] == "stop"]
ld = [math.log(B[i]["tokens"]) - math.log(A[i]["tokens"]) for i in bf]
mu = st.mean(ld); nz = [x - mu for x in ld]; nz += [-x for x in nz]
print("A-B both finished %d: log-length difference SD %.4f (mean %.4f removed)" % (len(bf), st.pstdev(ld), mu))
rng = random.Random(7); ids = list(C)
for scen, cv in (("C's cut answers run to 81,920", 81920), ("C's cut answers finish at 49,152", 49152)):
    for s in (1.0, 1.25):
        diffs, tbs = [], []
        for _ in range(200000):
            i = rng.choice(ids); L = C[i]["tokens"] if C[i]["finish"] == "stop" else cv
            x = s * rng.choice(nz); tb = min(81920, L * math.exp(x / 2)); te = min(81920, L * math.exp(-x / 2))
            diffs.append(te - tb); tbs.append(tb)
        print("  twin at S82, %s, spread x%.2f: paired difference SD %.0f tokens; mean %.0f; SD of the mean difference "
              "at n = 1,000 as a share of the mean %.4f" % (scen, s, st.pstdev(diffs), st.mean(tbs),
                                                            st.pstdev(diffs) / math.sqrt(1000) / st.mean(tbs)))

# 5. dev-A eligibility (S32, n = 245): P(total ratio <= 0.95 / 0.93)
rng = random.Random(11)
for r in (1.0, 0.95, 0.90, 0.85):
    for s in (1.0, 1.25):
        v = []
        for _ in range(4000):
            tb = te = 0
            for _ in range(245):
                L = C[rng.choice(ids)]["tokens"]; x = s * rng.choice(nz)
                tb += min(32768, round(L * math.exp(x / 2))); te += min(32768, round(r * L * math.exp(-x / 2)))
            v.append(te / tb)
        print("dev-A S32 true r %.2f spread x%.2f: ratio mean %.4f SD %.4f; P(<= 0.95) %.3f; P(<= 0.93) %.3f" % (
            r, s, st.mean(v), st.pstdev(v), sum(x <= 0.95 for x in v) / 4000, sum(x <= 0.93 for x in v) / 4000))

# 6. W-a's n_up at k = 200, and the normal-approximation power line (cost.py's method)
for a in (Fraction(1, 80), Fraction(1, 100)):
    m = need(200, a.numerator, a.denominator)
    print("k = 200, alpha %s: n_up >= %d, delta %.1f points, p %.6f" % (a, m, (2 * m - 200) / 10, float(tail(200, m))))
phi = lambda z: 0.5 * (1 + math.erf(z / math.sqrt(2)))
def zq(p):
    lo_, hi_ = 0.0, 10.0
    for _ in range(200):
        mid = (lo_ + hi_) / 2; lo_, hi_ = (mid, hi_) if 1 - phi(mid) > p else (lo_, mid)
    return lo_
se = math.sqrt(0.2 / 1000) * 100
for a in (0.05 / 4, 0.05 / 5, 0.05 / 8, 0.05 / 10):
    print("alpha %.5f: +2 %.0f%%, +3 %.0f%%, 80%% power needs +%.1f" % (a, 100 * phi(2 / se - zq(a)), 100 * phi(3 / se - zq(a)),
                                                                       (zq(a) + zq(0.2)) * se))
for a in (0.01, 0.05):
    print("margin 2 points, alpha %.2f: n for 80%% power (normal, D 0.20, no undecided cost) %.0f" % (a, (zq(a) + zq(0.2)) ** 2 * 0.2 / 0.02 ** 2))
```

Usage: `python3 -I stage3_lengths.py "$PWD" <repo root>`.
</details>
