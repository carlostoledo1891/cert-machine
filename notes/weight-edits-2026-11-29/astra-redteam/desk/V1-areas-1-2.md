# Desk verification V1: Astra's red-team, areas 1 and 2 (the bar, its statistics, multiplicity, hidden looks)

Written 2026-12-01 ~17:40 UTC by a Claude verifier for the desk. Mac only, no network, no pod; nothing edited but this
file. Sources: `notes/weight-edits-2026-11-29/PREREG-draft.md` (the rules), `astra-redteam/work/REPORT.md` §1–§2 (the
report; the work/ folder holds no scratch scripts, only REPORT.md), Stage 3's `grade3.py`, `grade3.js`, `stats3.js`,
`client.py`, its pre-registration, and `certs/qwen-self-rewriting-stage3.json` (including `per_problem`, which Astra did
not read). Every number below was recomputed with `python3 -I` (exact `Fraction`/`comb` for sign-test tails; exact
trinomial enumeration with float Clopper–Pearson by 50-step bisection for the W-c2 pass rates). The scripts are in the
session scratchpad and are reproduced in short where a number depends on them.

**Every quote in §1–§2 was checked against its file and line range: all 29 exist and say what the report says they say.**

## Summary

| id | Astra | verdict | desk | one-line fix |
|---|---|---|---|---|
| A1-1 | MAJOR | CONFIRMED (arithmetic); the rule is unambiguous, only the note overclaims | MINOR | Say +2.0 is a floor on the observed δ, not a bound; correct "+3.2" to +3.4 |
| A1-2 | BLOCKER | PARTLY: F is post-treatment and the "cannot pass W-b" sentence is false; no false "works" | MAJOR | Narrow W-b's stated meaning to "not only the base's cut-offs"; drop the mechanism sentence |
| A1-3 | BLOCKER | CONFIRMED, reproduced on both graders | **BLOCKER** | Decide under the adverse reading (edit REFUSED wrong, base REFUSED right, identical predictions tie) |
| A1-4 | BLOCKER | CONFIRMED (0.469914 exact); W-c2 also fails 45–68% of neutral edits | **BLOCKER** | Make W-c2 a harm test (base does not beat edit, p ≥ 0.05) and drop the bound claim |
| A1-5 | MAJOR | PARTLY: arithmetic right; the real cost is power, subsumed by A1-4 | MINOR | Subsumed by the A1-4 fix; publish both arms' error counts |
| A1-6 | MAJOR | PARTLY: "both must pass" already closes the blind spot; "disagree" is undefined | MINOR | Define drift as three-valued verdicts differing on > 1% of one arm on one set |
| A1-7 | MAJOR | PARTLY: −0.7 REFUTED is by design; integrity already voids; REFUTED scope unstated | MINOR | Say what REFUTED states, its own 0.05 family, its reading |
| A1-8 | MAJOR | PARTLY: +0.5 replay certifies X1, but "works" still needs W1 | MINOR | State that X1 checks our run, not chance; publish both δ side by side |
| A1-9 | BLOCKER | CONFIRMED: the familywise sentence is false for the composite claim | MAJOR | Rewrite "The tests together"; with the A1-4 fix W-c1/W-c2 only remove passes |
| A1-10 | MAJOR | NOT CONFIRMED for this design | NIT | Optional: one sentence naming the sampling unit |
| A2-1 | MAJOR | CONFIRMED: "passing finalist" for session 3 is undefined; no false "works" | MINOR | Say who advances to session 3, in what order |
| A2-2 | BLOCKER | PARTLY: order unfixed, but no second look and no false "works" | MINOR | FINALISTS.json fixes session 2's order; covered with A2-3's sentence |
| A2-3 | BLOCKER | PARTLY: re-run after a partial is not forbidden; request retries are not looks | MAJOR | Carry over Stage 3's "no arm is re-run" and check the id set, not a line count |
| A2-4 | MAJOR | PARTLY: ties and empty F need a rule; dev-B leak only weakens selection; no S82 leak | MINOR | Tie-break by screening order, δ_F = 0 on empty F, state dev-B is public |
| A2-5 | BLOCKER | CONFIRMED | **BLOCKER** | After test-1 unlocks, no amendment may touch the bar, levels, finalists, sets or look order |

Desk counts: **3 BLOCKER** (A1-3, A1-4, A2-5), **3 MAJOR** (A1-2, A1-9, A2-3), **8 MINOR**, **1 NIT**. Astra's for the
same fifteen: 7 BLOCKER, 8 MAJOR. Four of Astra's BLOCKERs come down (A1-2, A1-9, A2-2, A2-3): in each a second look
or a false "works" is either impossible under the draft or needs an ambiguity, not a hole. Three hold. Four findings
are wording only, where the right fix deletes or narrows a claim: A1-1 ("can never call a trivial gain works"), A1-2
("a termination effect cannot pass W-b on its own"), A1-9 ("keeps P(at least one false passes) ≤ 0.05") and A1-4's
second half ("a usable non-regression bound").

**One thing Astra did not measure, and the desk should know before adopting the A1-3 fix.** On Stage 3's own record
(arm A = base vs arm B = R0, paper settings, 490 pairs, both graders identical here), the uniform readings give
floor +3.47 points (46 up / 29 down, p = 0.032) and ceiling +5.31 (54/28, p = 0.0027). The pure adverse reading gives
−0.61 (44/47). The adverse reading with identical predictions tied gives +1.84 (44/35, p = 0.18). Stage 3's REFUSED
answers are mostly multi-part answers to problems whose gold is one part ("m=7, AD=\frac{5\sqrt{2}}{2}"). So the
honest reading costs several points wherever REFUSED is common, and that cost is exactly the size of the hole. Under
the draft, an edit whose "gain" sits in REFUSED answers would pass. Under the fix it is REFUSED, which is the house
verdict for "depends on what the grader cannot decide".

---

## A1-1 · Astra MAJOR → desk MINOR · CONFIRMED (arithmetic), wording only

**Quotes:** PREREG line 81 (W-a) and lines 88–90 (the margin note): exact.

**Arithmetic, exact:** at k = 200, 116/84 gives δ = +3.2, p = 0.014063 (fails); 117/83 gives +3.4, p = 0.009698
(passes). The minimum passing n_up at k = 200 is 117, so the draft's "about +3.2" is a normal approximation; the exact
figure is +3.4. 45/25 gives +2.0, p = 0.011231 (passes). 19/0 has p = 2⁻¹⁹ but δ = 1.9 < 2 (fails). All as Astra says.

**Is a true gain below 2 points able to pass?** Yes. Exact probability that W-a passes, by enumerating K ~ Bin(1000, D)
and n_up ~ Bin(K, q) with the exact per-k threshold:

| D | true 0 | +0.5 | +1.0 | +1.5 | +2.0 | +3.0 |
|---|---|---|---|---|---|---|
| 0.05 | 0.0030 | 0.0204 | 0.0895 | 0.2601 | 0.5251 | 0.9353 |
| 0.10 | 0.0097 | 0.0330 | 0.0903 | 0.2012 | 0.3699 | 0.7560 |
| 0.20 | 0.0103 | 0.0249 | 0.0539 | 0.1049 | 0.1840 | 0.4249 |

(The draft's power line, "3 points about 45%, 2 points about 20%" at D = 0.20, matches 42.5% and 18.4%.)

**Desk.** The rule itself (observed δ ≥ +2.0 AND p < 0.0125) is mechanical and cannot be argued after a result. What is
false is the note's "a large, tight test can never call a trivial gain 'works'": a +0.5 gain passes 2–3% of the time.
That is a wording fault. Nothing in the bar says the +2.0 is a confidence bound. MINOR.

**Fix (replace PREREG lines 88–90):**

> - **The margin.** δ ≥ +2.0 is a floor on the observed gain, not a bound on the true one: a true gain below 2 points
>   can still pass. At n = 1,000 and k = 200 discordant problems, p < 0.0125 needs n_up ≥ 117, δ = +3.4 points, so the
>   floor binds only if the discordance comes out lower than assumed.

No re-planned margin test: the house wants the floor as a guard against a tiny observed gain, and the sentence now
says only that.

## A1-2 · Astra BLOCKER → desk MAJOR · PARTLY

**Quotes:** line 82 (W-b) and lines 98–99: exact.

**Arithmetic, exact:** Astra's table: full 80 up / 40 down, δ = +4.0, p = P(Bin(120, ½) ≥ 80) = 0.0001652; in F (920
pairs) 40 up / 0 down, p = 2⁻⁴⁰. The arms have 40 non-finishes each. W-a and W-b both pass. Correct.

**What is true.** F is defined after the edit acts (finish reason, closed think, closed box). An edit that fails to
finish exactly where it would have been wrong removes its own losses from F. So a pure delivery pattern can pass W-b
with zero net gain under unlimited completion. Here, the base's 40 cut-offs plus the edit's 40 selective non-boxes
are both delivery effects, and the latent wins and losses balance. The note "A termination effect, the paper's
mechanism, cannot pass W-b on its own" is therefore false in its plain reading, and W-b's title "the gain is in answers
delivered, not only fewer cut-offs" claims a mechanism it cannot identify.

**What is not true.** This does not produce a false "works". The lane's claim is accuracy as delivered at S82: "better at
these maths problems at these settings" (line 28). In Astra's example the edit really does deliver 40 more right answers
than the base at S82. W-a is a true statement about the declared settings. Only the mechanism sentence is wrong, and a
result could be argued over through it ("the gain is reasoning, W-b says so"). That makes it MAJOR, not BLOCKER.

**Fix (wording only; no new gate).** In the W-b row, replace the condition text "the gain is in answers delivered, not
only fewer cut-offs" with **"the gain is not only the base's cut-offs"**. Replace PREREG lines 96–99 with:

> - **What W-b shows.** F, the problems both arms finished, pairs the same problems in both arms, but F is chosen after
>   the edit acts: an edit that fails to finish exactly where it would have been wrong looks better on F. W-b rules out
>   one case only: a gain made of the base's cut-offs while the arms answer alike where both finish. It does not
>   identify the mechanism. The decomposition of δ beside it is a description. At S82 nearly every answer should
>   finish (8.6% were cut at 32,768 in Stage 3), so F is close to the whole set.

Astra's proposed fix (an edit-independent item subset with a separate content scorer) is a new instrument and is not
needed for the claim the lane makes.

## A1-3 · Astra BLOCKER → desk BLOCKER · CONFIRMED

**Quotes:** lines 66–67; `grade3.py` lines 51–57; the certificate's lines 329–335 (arm C, Python: 342 correct, 40
refused, 108 wrong): exact.

**Reproduced on both graders.** Gold 7, response `t</think>\boxed{…}`:

| pred | grade3.py | grade3.js |
|---|---|---|
| `3+4` | REFUSED ("not canonicalised: gold q / pred lit") | REFUSED (same reason) |
| `3+5` | REFUSED | REFUSED |
| `8` | WRONG | WRONG |
| `7` | CORRECT | CORRECT |

Astra's 1,000 pairs (40 × base `3+4` / edit `7`, 40 × base `8` / edit `3+5`, 920 ties):

```
floor    up 40 down 0  δ +4.0  p 2^-40
ceiling  up 40 down 0  δ +4.0  p 2^-40
adverse  up  0 down 0  δ  0.0  p 1
```

No pair has a true gain, yet every reading of both graders passes W-a and W-b (every pair stopped and boxed, so F is
all 1,000). Repeated on test-2, MATH-500 and the replay, it passes W1 and X1. **A false "works" is possible.** It needs
REFUSED answers whose mix shifts with correctness in opposite directions between arms. Stage 3's real record shows that
REFUSED mass is not small: 20 base and 29 R0 answers of 490 were REFUSED at the paper settings, mostly multi-part
answers. The floor/ceiling spread on real data was 1.8 points, the same size as the +2.0 floor.

**Why one reading suffices.** Under the adverse assignment (an edit REFUSED counts wrong, a base REFUSED right), every
pair's d_i is ≤ its value under any uniform reading. The sign-test p never rises when a pair moves down→tie, tie→up or
down→up: checked exhaustively for every (k, u) with k < 40, and it follows from P(Bin(k+1, ½) ≥ u+1) ≤ P(Bin(k, ½) ≥ u).
δ is monotone too. So a pass under the adverse reading implies a pass under all four uniform readings. The fix
**replaces four readings with two**: lean. A pair where both arms boxed the same prediction has the same truth in both
arms, so it can tie without breaking validity, and that recovers most of the cost (Stage 3 A vs B: 12 of 17 doubly
REFUSED pairs had identical predictions).

**The cost, measured on Stage 3 A vs B (both graders give the same counts):**

| reading | up | down | δ (points) | p (edit > base) |
|---|---|---|---|---|
| floor | 46 | 29 | +3.47 | 0.0320 |
| ceiling | 54 | 28 | +5.31 | 0.0027 |
| adverse | 44 | 47 | −0.61 | 0.66 |
| adverse, identical predictions tie | 44 | 35 | +1.84 | 0.18 |

**Fix (replace PREREG lines 66–67):**

> All of the following must hold for a finalist under **the adverse reading** of each of the two graders: an edit's
> REFUSED counts wrong, the base's REFUSED counts right, and a problem where both arms boxed the same prediction
> (whitespace removed) is a tie. Every test is exact. Every p is one-sided. The thresholds are fixed now. The adverse
> reading implies the four uniform readings (floor and ceiling × two graders), which are COMPUTED beside it. A REFUTED
> uses the reverse assignment (an edit's REFUSED right, the base's wrong).

In the W1 and X1 rows, replace "under all four readings" with "under the adverse reading of both graders" (CERTIFIED
columns) and "under the reverse adverse reading of both graders" (REFUTED columns). Rejected alternative: blinded
adjudication of REFUSEDs. It would make a person the judge, against line 50's "The judge is code".

## A1-4 · Astra BLOCKER → desk BLOCKER · CONFIRMED

**Quote:** line 84: exact.

**Arithmetic, exact:** with wins 0 and losses 2.1% (true δ = −2.1 points), q_L = 0 for every k ≥ 1 and δ_L = −k/423.
That clears −2.0 iff k ≤ 8 (8/423 = 1.891, 9/423 = 2.128), so P(pass) = P(K ≤ 8 | K ~ Bin(423, 0.021)) =
**0.469914**, or 0.469788 if k = 0 is refused (P(K = 0) = 0.000126). The draft does not say what happens at k = 0. The
conditional CP bound covers q given k. It does not cover D, so the "lower bound" equals the point estimate whenever
q_L = 0.

**Pass rates of W-c2 (the draft's rule and two valid replacements), exact over the trinomial, level 0.05:**

| truth on MATH-500 (n = 423) | draft | fix (a): bound, margin −2 | (a), margin −5 | fix (b): harm test |
|---|---|---|---|---|
| −2.1 (wins 0, losses 2.1%) | **0.470** | 0.007 | — (true > −5) | 0.057 |
| −3.0 (wins 0, losses 3%) | **0.111** | 0.000 | — | 0.004 |
| −3.0 (wins 2%, losses 5%) | 0.007 | 0.000 | — | 0.285 |
| −5.0 (wins 1%, losses 6%) | 0.000 | 0.000 | 0.002 | 0.008 |
| 0 (D 2%) | 0.946 | 0.296 | 0.999 | 0.979 |
| 0 (D 5%) | **0.546** | 0.179 | 0.899 | 0.967 |
| 0 (D 10%) | **0.324** | 0.132 | 0.678 | 0.963 |
| +1 (D 5%) | 0.850 | 0.501 | 0.987 | 0.997 |

Fix (a): δ_L = U·(2q_L − 1), with U the one-sided 97.5% CP upper bound of k/n and q_L the 97.5% lower bound of n_up/k
(q_L = 0 at k = 0). It is valid by a Bonferroni split. Fix (b): the base does not beat the edit, exact one-sided
p ≥ 0.05.

The draft fails both ways. Its "95% bound" is wrong up to 47% of the time at the boundary. It also rejects 45–68% of
edits with **no** effect at 5–10% discordance, so W-c2 as written mostly turns good finalists into "did not pass".
A valid bound at the −2.0 margin is hopeless at n = 423 (18% of neutral edits pass at D 5%). A valid bound only gets
usable power at about −5 points, which means doubling a ~5% error rate and saying little.

**Desk.** BLOCKER: as drafted, "works" includes a non-regression claim that is false ~47% of the time at the margin.
The smallest honest change drops the bound and keeps a harm check with the existing exact sign test (G2 code; the CP
grid machinery goes away):

**Fix (replace the W-c2 row):**

> | **W-c2** | no significant loss on a second benchmark | on MATH-500's 423 eligible problems at S82, the base does
> not beat the edit: the exact one-sided p of base − edit (P(Bin(k, ½) ≥ n_down), computed as G2) is ≥ 0.05. δ and
> both arms' counts are COMPUTED |

Replace line 168 ("423 numeric problems give a usable non-regression bound.") with "423 numeric problems are enough to
show a large loss." In line 169–170, replace "used for **non-regression** (W-c2)" with "used only as a check for harm
(W-c2)". Add to "What this lane cannot establish":

> - **MATH-500 is a check for harm, not a bound.** W-c2 fails a finalist only when MATH-500 shows a significant loss. A
>   real loss of 3 points passes it about 28% of the time when the arms disagree on 7% of problems (wins 2%, losses
>   5%). "Works" never means "no loss on MATH-500".

If the operator wants a stated bound instead, fix (a) with margin −5.0 is the valid version, and A1-9 then requires it
at 0.05/4 (at that level, 67% of neutral edits pass at D 5% and 41% at D 10%).

## A1-5 · Astra MAJOR → desk MINOR · PARTLY

**Quote:** lines 168–170: exact (Astra cites them for the ceiling and for "a usable bound").

**Arithmetic:** 1/423 = 0.2364 points; 8 → 1.891, 9 → 2.128; 8/21 = 0.381; at 21 up / 21 down, δ_L = −2.690 points
(fails). All correct.

**Desk.** The absolute margin is a fixed design choice and cannot be argued after a result. The substance, that W-c2 is
permissive with rare losses and harsh with common discordance, is the power half of A1-4. The table above quantifies it
better than the report does (Astra gives one point, not rates). With the A1-4 fix (b) the margin is gone. MINOR.
**Fix:** none beyond A1-4 (b), whose row already makes both arms' counts COMPUTED.

## A1-6 · Astra MAJOR → desk MINOR · PARTLY

**Quote:** line 85: exact. Numbers right: "more than 1%" allows 10 per 1,000 and 4 per 423.

**Desk.** The "blind spot" is mostly closed by the same row's "Every condition above holds under both": a disputed item
cannot create a pass, because each grader must pass on its own verdicts. Two graders each favouring the edit on
different items is a grader-correctness question (Astra's area 4, not this one). The drift rule is an extra guard on top.
What is real: "disagree" is undefined (three-valued verdict? floor-binary?), and "arm" could be read as pooling sets.
MINOR. The adverse-reading fix (A1-3) makes REFUSED vs WRONG decision-relevant, which is a reason to count three-valued
disagreements.

**Fix (W-d row, replace the drift sentence):**

> If the two graders' three-valued verdicts differ on more than 1% of one arm's answers on one set, the finalist is
> REFUSED for grader drift.

## A1-7 · Astra MAJOR → desk MINOR · PARTLY

**Quotes:** lines 106 and 85: exact. 7 down / 0 up gives p = 1/128 = 0.0078 < 0.0125 → REFUTED at −0.7 points.
Correct.

**Desk.** The asymmetry is by design and correct. REFUTED states "the base is better on test-1", a one-sided exact test
at 0.0125 with no margin; CERTIFIED states more. Integrity precedence is already stated (line 114: "any failure voids
the rows it names"). The drift precedence gap is cosmetic: a REFUTED needs both graders to agree anyway. What is real: the
REFUTED cell does not say what it states, and the REFUTED family's error is not stated. One sentence closes both; a
two-sided reallocation is ceremony. MINOR.

**Fix (W1 REFUTED cell):**

> the base beats the edit on test-1: base − edit > 0 with exact one-sided p < 0.0125 under the reverse adverse reading
> of both graders. It states only that the base is better on test-1 at S82; across at most 4 finalists, P(at least one
> false REFUTED) ≤ 0.05.

## A1-8 · Astra MAJOR → desk MINOR · PARTLY

**Quotes:** line 107 and lines 110–111: exact. 5 up / 0 down gives +0.5 points, p = 1/32 = 0.03125 < 0.05 → X1
CERTIFIED. Correct.

**Desk.** This is not a false "works": "works" needs W1 (all of the bar) and X1. Under a null edit,
P(W1 ∧ X1) ≤ P(W1) ≤ 0.0125. The sharper point, which Astra half-makes: the replay uses the same problems and the same
seeds, so if W1 passed by luck in those seeds, a replay reproduces the luck up to vLLM's non-determinism. X1 checks that
our run is what we say it is (stack, spec, records). It adds almost no protection against a chance pass, and the words
should not imply that it does. MINOR.

**Fix (add under "Words in public"):**

> - "Replayed" means: an outside party ran the frozen spec and the base on the same test-1 problems and seeds on their
>   own stack, and their answers also favour the edit (δ > 0, p < 0.05). It checks our run, not chance. Their δ and
>   ours are published side by side.

## A1-9 · Astra BLOCKER → desk MAJOR · CONFIRMED (a false sentence, fixed by rewriting it)

**Quote:** lines 91–95: exact.

**What is false.** Intersection–union bounds a composite's false-pass rate by the level of the component whose null is
true, so the composite's level is the largest component level, not the smallest. W-a and W-b are at 0.0125. W-c2 (a
95% bound) is at 0.05. W-c1 needs care. Its null ("no gain on the pool") is the same population claim as W-a's: test-1
and test-2 are disjoint random draws from one pool. So whenever W-c1's null is true, W-a's is too, and W-c1 adds no
error. W-c2's null (a MATH-500 regression) is different. A finalist that truly gains on the pool and truly regresses on
MATH-500 passes falsely with probability up to 0.05 (and up to 0.47 with W-c2 as drafted, A1-4), so four such
finalists give up to 0.20 by the union bound. "Bonferroni over at most 4 finalist looks on test-1 keeps P(at least one
false 'passes') ≤ 0.05" is therefore true only of the test-1 claims.

**Desk.** Wording: the claim is wrong, the rule's behaviour is otherwise as designed. With the A1-4 fix (b), W-c2 no
longer carries an inferential claim, and the familywise sentence becomes true once it says what it covers. MAJOR,
because the false sentence is exactly what would be quoted after a result. Not BLOCKER: given the A1-4 fix, no
additional false-"works" path remains.

**Fix (replace PREREG lines 91–95):**

> - **The tests together.** A finalist passes only if every condition passes. The false-pass rate of such a conjunction
>   is at most the largest level among its inferential parts, not the smallest. W-a and W-b are each at 0.05 / 4, so a
>   finalist's false pass of either has probability ≤ 0.0125. Across at most 4 finalist looks on test-1 (3 agent and 1
>   self, each looked at once), P(at least one false "passes") ≤ 0.05 (Bonferroni). W-c1 re-tests W-a's own claim on
>   fresh problems, and W-c2 is a check for harm: both can only remove passes. The level 0.05 / 4 is fixed even if fewer
>   than 4 finalists reach the test. It is one family across both arms: neither arm gets its own 0.05.

(If fix (a) is chosen for W-c2 instead, its level must be 0.05 / 4 for this sentence to hold.)

## A1-10 · Astra MAJOR → desk NIT · NOT CONFIRMED

**Quotes:** `stats3.js` lines 3–5 and `draw.py` lines 9–12: exact.

**Desk.** Astra's counterexample (20 discordances driven by one shared fair coin) needs answers to move together
across problems. The design gives no such mechanism. test-1 and test-2 are random draws of problems from a fixed pool,
and each answer is an independently seeded sample. So the pairs are independent, and conditional on k the signs are
Bin(k, ½) under H0: P(up) = P(down), which is exactly what the exact count computes. vLLM's batch non-determinism
perturbs arithmetic per request; it does not correlate correctness signs. Near-duplicate problems are a property of the
pool, and random sampling from that pool still gives valid inference about it. A run-level fault of one arm (wrong
settings, wrong weights) is not sampling noise, and P4 and K6 exist for it. MATH-500 is a fixed census: there p covers
sampling randomness on those 423 problems, which, with A1-4 (b), only feeds a harm check. Nothing to fix. Optionally,
one sentence for readers:

> - **What the exact p covers.** Problems are the units: the test sets are random draws from the pool and each answer is
>   an independently seeded sample. p covers that sampling, not a fault in one arm's run (P4 and K6 cover those).

## A2-1 · Astra MAJOR → desk MINOR · CONFIRMED (undefined), no false "works"

**Quotes:** lines 333, 106 and 342: exact.

**Desk.** True: "passing finalist" (session 3) is not defined, and neither is the order of test-2 and MATH-500 or the
rule that every survivor is funded. But no choice here can make a false "works": W1 needs every condition on test-1
under every reading (or the adverse reading after A1-3), so admitting a finalist to session 3 that failed any test-1
condition gains nothing. Stopping later finalists after seeing an earlier one's test-2 can only turn them into REFUSED
rows, which are published (line 275). It can be argued over ("why wasn't B funded?"), so it gets one sentence. MINOR.

**Fix (add to "Both arms: the freeze"):**

> - Session 3 runs, against one base arm per set, every finalist that passed W-a, W-b and W-d on test-1, in
>   FINALISTS.json's order: test-2 first, then MATH-500. A finalist that qualified is never left out for cost: if the
>   money is short, the rest wait for the next session in that order.

## A2-2 · Astra BLOCKER → desk MINOR · PARTLY

**Quotes:** README lines 158–159 and PREREG lines 361–362: exact.

**What is true.** Session 2's QUEUE order is committed with the pod's code at AUDIT_SHA. That commit necessarily comes
after the unlock, because the pod fetches test-1 from it. FINALISTS.json fixes identities and dev numbers, not the
order. The desk pulls results every 5 minutes, and "the operator's word" stops a session.

**What is not.** Knowing test-1's problems before any answer exists reveals no outcome. A finalist cut by the deadline
or a stop gets no look at all, so no finalist gets two looks. The 0.05/4 is fixed whatever runs (line 94). A partial
arm is REFUSED on resources (line 353) and cannot be decided early, so no optional stopping. A cut can only remove a
pass. No false "works" and no hidden look are possible, so this is not a BLOCKER. The real gap is only that order is
unfixed and that what happens to an unrun finalist is unstated. Both are closed by one clause here and A2-3's sentence.

**Fix (add to the FINALISTS.json bullet, line 271–272):** "…and fixes session 2's order: the base first, then the agent
finalists by dev rank, then the self finalist." Plus A2-3's sentence, which lets an unstarted finalist run later.

## A2-3 · Astra BLOCKER → desk MAJOR · PARTLY

**Quotes:** line 100; `client.py` lines 119–125 and 178–182; Stage 3 pre-registration lines 110–111: exact.

**What is true.** Stage 3 said "No arm is re-run. A partial arm's answers are kept and decide nothing." The new draft
does not carry that sentence over. It says the base runs once per set (line 100), a finalist is "looked at once"
(line 94) and an unfinished arm is "REFUSED on resources" (line 353). It never says whether a partial test arm,
whose answers the desk has pulled, may be run again. A re-run after seeing a partial is an unbudgeted second look. The
silence leaves that arguable, which is MAJOR on the scale. The completeness check (`n == len(rows)`, lines in an
append-mode file) would pass a file with one duplicate and one missing id. That can only happen if an arm is written
twice into one folder, i.e. a re-run, so the no-re-run sentence closes it, plus one clause.

**What is not.** `client.py` retries a request only after an exception, before any response is recorded (the record is
written only on success). The desk never sees a failed attempt's text, so a transport retry is not a look.

**Fix (add after PREREG line 100):**

> - **Once means once.** No test arm is re-run. A finalist's arm that started and did not finish keeps its answers,
>   decides nothing, and that finalist is REFUSED on resources for good. A finalist whose arm never started runs in a
>   later session against the same base arm. The base's arm may be re-run only before any finalist's arm on that set
>   has started. An arm is complete only if its answers' ids are exactly the set's ids, each once.

(The base clause is safe: while no finalist arm exists, a partial base reveals nothing a frozen finalist could use.)

## A2-4 · Astra MAJOR → desk MINOR · PARTLY

**Quotes:** lines 155, 225–227, 267–268 and 318: exact.

**What is true.** The 1a base runs on all 490 dev problems (line 318). Dev is "public at once" (line 155), and
`packet.py` reads `runs/*/dev-*` (README line 84), so the base's dev-B answers are readable before round 2. Ties in an
integer δ at the third agent slot or the self slot have no rule, though line 218 promises "a fixed rule, never by
judgement". δ_F is undefined on an empty F, which is practically impossible at S32 on 245 problems but costs one clause.

**What is not.** S82 calibration (1b) cannot reach the self arm: its prompt is built mechanically from 1a's dev-A
packets (README step 2), and agent round 2 runs before 1b. Any dev-B leak can only make the selection worse. It never
touches test-1, which Astra concedes. F0's moves are global shifts and scales, so steering them at particular dev-B
problems is implausible anyway. MINOR.

**Fix (append to the Confirmation bullets, lines 225–227 and 267–268):** "Ties in δ are broken by screening order
(round, then slot). δ_F is 0 when F is empty." Add to the dev bullet in "What this lane cannot establish": "The base's
dev-B answers are public from session 1a, so dev-B is not hidden from round 2. It confirms a selection and decides
nothing."

## A2-5 · Astra BLOCKER → desk BLOCKER · CONFIRMED

**Quotes:** lines 5–6, 223–224 and 341–342: exact.

**Desk.** Line 5–6 lets any rule change as long as it is "committed before the run, the candidate or the look it
changes". Read plainly, after test-1's results the desk could amend W-c1's level, W-c2's margin or the readings before
session 3's look, and that would be in order. That is the classic outcome-informed move, and a false "works" follows
from it. Line 224's "new stage" also has no rule against reusing the (by then public) test sets or against quietly
restarting the 0.05. The 25% re-cost amendment (lines 341–342) changes only a ceiling, and with A2-1's sentence a
smaller ceiling only delays a finalist. That part is harmless.

**Fix (replace the sentence in lines 5–6):**

> A later change is an amendment, dated and committed before the run, the candidate or the look it changes. Once test-1
> is unlocked, no amendment may change the bar, the levels, the readings, the finalists, the sets or the order of the
> looks: only a session's cost ceiling may change. A further stage after that point draws new sealed sets, has its own
> error budget, is never pooled with this one, and every public sentence about it says how many stages ran before it.

---

## What the desk should take from areas 1–2

1. **Adopt now (BLOCKERs):** the adverse reading (A1-3), W-c2 as a harm test (A1-4), and the post-unlock amendment lock
   (A2-5). All three are sentence replacements. A1-3 and A1-4 remove machinery (four readings → two; the CP grid goes),
   and none adds a gate.
2. **Then the three MAJOR sentences:** W-b's narrowed meaning (A1-2), "The tests together" (A1-9), "Once means once"
   (A2-3).
3. **Know the price of A1-3 before sealing.** On Stage 3's own A vs B the adverse reading moves δ from +3.5/+5.3 to
   +1.8. An edit whose gain sits in multi-part REFUSED answers will now be REFUSED. That is correct, and it lowers
   power; the "cannot establish" power line (lines 37–39) should say so when the rules are sealed.
