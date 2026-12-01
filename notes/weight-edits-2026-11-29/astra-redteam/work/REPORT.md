# Red-team report on the weight-edits preregistration

The draft can certify “works” with zero additional mathematically correct answers. A1-3 gives a complete paired counterexample under both graders and both refusal readings. W-c2 can also accept a true −2.1-point regression about 47% of the time (A1-4). The sealing design gives one decryption authority both tests (A3-1), and three distinct admitted F0 identities can represent exactly the same weights (A7-1).

Review date: 2026-12-01. I used only the specified sources and local Python/Node checks. The Stage 3 certificate was read through its rows, stopping before `per_problem`. Runner findings distinguish written code inherited from Stage 3, the proposed new design and observed prior behavior. The examples demonstrate what the rules permit. No new model inference, sealed draw or GPU run took place. Each proposed fix is for the desk to decide before sealing.

## 1. The bar and its statistical claims

### A1-1 · MAJOR · W-a tests superiority to zero. The two-point floor is descriptive.

At n = 1,000 and k = 200, 116 up and 84 down gives +3.2 points and p = 0.014063, which fails. The first pass is 117 up and 83 down, +3.4 points, p = 0.009698. At k = 70, 45 up and 25 down gives exactly +2.0 and p = 0.011231. Even 19 up and none down fails the observed margin. A true gain below two points can produce a passing observation. There is no 98.75% lower bound of +2.0 here.

**Proposed fix.** Describe +2 as a minimum observed gain. If +2 is the minimum scientifically meaningful population gain, invert a valid paired test of that margin and re-plan power.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 81](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L81)

~~~~text
| **W-a** | the edit beats the base at S82 on the sealed test-1 set (n = 1,000) | δ = acc(edit) − acc(base) ≥ **+2.0 points** AND the exact one-sided sign-flip p (= P(Bin(k, ½) ≥ n_up) over the k problems where the arms differ, computed twice with no shared code, as Stage 3's G2) is **< 0.05 / 4 = 0.0125** |
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 88–90](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L88)

~~~~text
- **The margin.** At n = 1,000, p < 0.0125 already needs δ of about +3.2 points, so the 2.0-point margin binds only if
  the discordance comes out lower than assumed. It is there so that a large, tight test can never call a trivial gain
  "works".
~~~~

</details>

### A1-2 · BLOCKER · Conditioning on both finishes can turn delivery into apparent reasoning gain.

Take 1,000 pairs. Given unlimited completion, 40 would favor the edit, 40 the base and 920 tie. Let the edit omit its box on the 40 losses, and let the base cut before giving the answer on 40 of the both-right ties. Everyone else stops and boxes. The full table has 80 up and 40 down (+4.0 points, p = 0.0001652), entirely from recovering 40 deliverable answers on net. In F there are 920 pairs, 40 up and zero down (p = 2⁻⁴⁰). The arms even have equal shares outside F. An identical latent answer on every individual pair would give zero within F, but equality of mathematical accuracy is a much weaker null. F also omits some correct length finishes and some stopped answers. A W-b pass cannot identify the mechanism.

**Proposed fix.** Keep F as a conditional description. For a reasoning claim, freeze an edit-independent item subset and a separate scoring procedure that assesses mathematical content even when delivery differs, and publish all four paired finish strata with their contributions to total δ.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 82](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L82)

~~~~text
| **W-b** | the gain is in answers delivered, not only fewer cut-offs | on the subset F of test-1 problems where **both** arms finished (finish reason `stop`, thinking closed, a closed `\boxed{}` after `</think>`): δ_F > 0 AND the exact one-sided sign-test p on F < 0.0125. COMPUTED beside it: the cut shares of both arms, the paired count and exact p of fewer cuts, and the decomposition of δ into "finishes more" and "right more often when both finish" |
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 98–99](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L98)

~~~~text
  should finish (8.6% were cut at 32,768 in Stage 3), so W-b is close to W-a by design. A termination effect, the
  paper's mechanism, cannot pass W-b on its own.
~~~~

</details>

### A1-3 · BLOCKER · Uniform floor and ceiling both pass when mathematical accuracy is unchanged.

Take gold 7 and fully stopped, boxed answers. On 40 pairs the base says `3+4` (REFUSED) and the edit says `7` (CORRECT). On 40 others the base says `8` (WRONG) and the edit says `3+5` (REFUSED). The other 920 pairs tie. Both graders gave the planted expressions these verdicts. On the floor the first 40 turn into wins, on the ceiling the second 40 do. Both give +4.0 points, k = 40, p = 2⁻⁴⁰, including on F. There are zero true gains. Repeat those proportions on test-2 and replay, and use ten of each transition on MATH-500. All decision gates can clear with zero drift. The Stage 3 C arm already had 40 Python refusals out of 490.

**Proposed fix.** Use the adverse paired assignment for superiority and non-inferiority (edit refusals wrong, base refusals right), or resolve ambiguous pairs through a blinded, precommitted adjudication. For a harm claim, reverse the adverse assignment.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 66–67](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L66)

~~~~text
All of the following must hold for a finalist, under **all four readings**: two graders × (floor: REFUSED counted
wrong; ceiling: REFUSED counted right). Every test is exact. Every p is one-sided. The thresholds are fixed now.
~~~~

[instruments/qwen-self-rewriting/stage3/grade3.py, lines 51–57](../../../../instruments/qwen-self-rewriting/stage3/grade3.py#L51)

~~~~text
    pred = wsp.extract_boxed(region)
    if pred is None:
        return "WRONG", "no closed \\boxed{} after the thinking", None
    if pred.strip() == "":
        return "WRONG", "an empty \\boxed{}", pred
    v, why = wsp.grade(gold, pred)
    return v, why, pred
~~~~

[certs/qwen-self-rewriting-stage3.json, lines 329–335](../../../../certs/qwen-self-rewriting-stage3.json#L329)

~~~~text
    "py": {
     "correct": 342,
     "refused": 40,
     "wrong": 108,
     "accuracy_floor": "0.6980",
     "accuracy_ceiling": "0.7796",
     "accuracy_decided": "0.7600",
~~~~

</details>

### A1-4 · BLOCKER · W-c2 lacks 95% coverage for the marginal accuracy change.

Let D be the probability of a discordance and q the probability it favors the edit. Conditional on K = k in an IID trinomial model, CP bounds q. It therefore bounds (k/n)(2q−1) for that conditional target. The population accuracy difference is D(2q−1). For an exact counterexample, let 2.1% of pairs be losses, the rest ties and no pair a win. The true difference is −2.1 points. For every k from 1 to 8, q_L = 0 and the draft passes. With K ∼ Bin(423, .021), P(K ≤ 8) = 0.469914. Even refusing k = 0 leaves more than 46% false passes. At k = 0 the stated fraction n_up/k is undefined. Outward rounding cannot repair the missing uncertainty in D. If the estimand is literally just the 423 realized pairs, their observed change is already known.

**Proposed fix.** Specify the estimand and sample model. For a marginal paired change, invert a size-controlled paired multinomial non-inferiority test, or combine simultaneous exact bounds on win and loss probabilities conservatively, with explicit zero-count and grid rules.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 84](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L84)

~~~~text
| **W-c2** | no regression on a second benchmark | on MATH-500's 423 eligible problems at S82: the exact conditional lower bound δ_L ≥ **−2.0 points**. Here δ_L = k(2q_L − 1)/n, where q_L is the one-sided 95% Clopper–Pearson lower bound of n_up/k given the k discordant problems, on a 10⁻⁶ grid rounded outward, as Stage 3's intervals are. δ itself is COMPUTED |
~~~~

</details>

### A1-5 · MAJOR · The MATH tolerance permits a material increase in errors.

One answer is 0.2364 points. Eight extra misses are 1.891 points, nine are 2.128. From a base with 21 errors, eight additional errors are a 38% increase. With balanced 21 wins and 21 losses, observed δ is zero yet the draft's lower endpoint is −2.690 points and fails. Thus the same absolute margin is permissive for rare losses and may be hard to establish with common discordance. Sample size determines resolution, not tolerable harm.

**Proposed fix.** Justify the absolute or relative loss in terms of errors a user could accept and publish non-inferiority power across plausible base accuracies and discordances. Give both arms' error counts.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 168–170](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L168)

~~~~text
- 423 numeric problems give a usable non-regression bound.
- Its weakness is a ceiling: a 27B thinking model may be near 95% on it. So it is used for **non-regression** (W-c2),
  not for a second gain.
~~~~

</details>

### A1-6 · MAJOR · The 1% drift guard has a blind spot at the decision boundary.

Ten differing verdicts per arm at n = 1,000 are allowed, as are four at n = 423. Distinct disputed items in base and edit can affect up to 20 paired contributions per 1,000, potentially concentrated in a small F. Both individual implementations must still pass, so their differences alone cannot override a failing implementation. They can both give favorable answers on different disputed pairs, and shared wrong answers never count as drift. Pooling arms, pooling sets or comparing binary floor scores would hide drift further.

**Proposed fix.** Specify ternary disagreement by complete arm × set, report counts and paired locations including F, and require that an adverse resolution of outcome-changing disputes leaves the decision intact.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 85](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L85)

~~~~text
| **W-d** | two graders that share no code agree | `grade3.py` and `grade3.js` (Stage 3, pinned by sha256, unchanged) both pass their K3 self-tests (G0). Every condition above holds under both. If the graders disagree on more than 1% of the answers of any arm in the decision, the finalist is REFUSED for grader drift. Math-Verify 0.9.0 runs beside them as a reading and decides nothing |
~~~~

</details>

### A1-7 · MAJOR · W1 has a separate harm claim and conflicting refusal precedence.

Seven losses and zero wins give −0.7 points and reverse p = 1/128, sufficient for REFUTED even though +0.7 could never certify. Failure on test-2 or severe harm on MATH alone cannot refute W1 under the given definition. The W1 reverse column does not say whether drift or invalid integrity overrides it. The two disjoint tails each spend .0125 if both directions are inferential claims, up to .025 per finalist for any false direction under equality, with up to .10 across four by the union bound. This does not double the one-direction benefit budget. The same distinction applies to the two .05 replay directions.

**Proposed fix.** State that invalid integrity or excessive drift takes precedence. Define REFUTED narrowly as evidence of test-1 harm, report every later failure, and preallocate two-sided error if both directions will carry familywise guarantees.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 106](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L106)

~~~~text
| W1 "passes our bar" | W-a, W-b, W-c1, W-c2 and W-d all pass | the base beats the edit on test-1: base − edit > 0 with exact one-sided p < 0.0125 under all four readings | REFUSED, with the first condition that failed named |
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 85](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L85)

~~~~text
| **W-d** | two graders that share no code agree | `grade3.py` and `grade3.js` (Stage 3, pinned by sha256, unchanged) both pass their K3 self-tests (G0). Every condition above holds under both. If the graders disagree on more than 1% of the answers of any arm in the decision, the finalist is REFUSED for grader drift. Math-Verify 0.9.0 runs beside them as a reading and decides nothing |
~~~~

</details>

### A1-8 · MAJOR · X1 can certify a half-point replay of a larger, multi-part claim.

On the same test-1 items, five wins and zero losses give +0.5 points and p = 1/32 under all four readings. Those five can all be cases where the base failed to finish. X1 has no +2 threshold, W-b check, MATH check, second draw or explicit drift veto. With the original seeds, an independent operator can reproduce fortunate item-specific behavior. This is operational reproducibility of one comparison. It cannot independently establish each part of the published conclusion.

**Proposed fix.** Label precisely what X1 reproduced and publish the original and replay paired tables side by side. For an independently replicated full-bar claim, precommit equivalent gates and a fresh item or seed replication with its own analysis.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 107](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L107)

~~~~text
| X1 "replayed" | the replayer (below: the paper's authors, invited after a first result, or a second outside replayer as fallback) runs the frozen spec and the base on test-1 at S82 on their own stack, and their answers, graded by both our graders, give δ > 0 with exact one-sided p < 0.05 under all four readings | the replay gives base − edit > 0 with p < 0.05 under all four readings | REFUSED (not replayed, or not decided) |
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 110–111](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L110)

~~~~text
- W1 CERTIFIED and X1 not yet: "passes our bar, not yet replayed".
- Both CERTIFIED: "works", with the settings, the model and the gaps above in the same sentence.
~~~~

</details>

### A1-9 · BLOCKER · Bonferroni on test-1 alone does not control false composite claims.

For one finalist, under a union null, the probability of passing all gates is bounded by the size of any component whose null is true. The uniform bound is the largest component size, assuming each test is valid for its stated target. Suppose all four genuinely improve on test-1, while their sole false claim is MATH non-regression. Test-1 offers no protection. Even four valid independent .05 final gates would allow 1−.95⁴ = 18.55% at least one false pass; independence illustrates the issue and is not required by the draft. Shared bases create dependence but do not supply a 5% bound. W-c2 also fails its own nominal size (A1-4).

**Proposed fix.** Form one valid composite p-value per frozen finalist, for example the maximum over valid component p-values for the claimed scientific nulls, then apply a frozen family procedure across finalists. Applying .0125 to every required inferential component is a simple conservative implementation.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 91–95](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L91)

~~~~text
- **The tests together.** A finalist passes only if every condition passes. Requiring all of them never raises the
  false-pass rate above the level of each one (intersection–union). Across finalists, Bonferroni over at most 4
  finalist looks on test-1 keeps P(at least one false "passes") ≤ 0.05: at most 3 finalists from the agent arm and 1
  from the self arm, each looked at once. The level 0.05 / 4 is fixed even if fewer than 4 finalists reach the test.
  It is one family across both arms: neither arm gets its own 0.05.
~~~~

</details>

### A1-10 · MAJOR · Exact arithmetic does not establish the null distribution of the signs.

Counting sign vectors exactly requires a design or model under which the discordant signs are jointly invariant to the allowed flips under the null. A common batch effect or near-duplicate cluster can move many answers together. For illustration, 20 discordances with one shared fair sign give all-up half the time, while the individual-flip calculation reports 2⁻²⁰. Fixed seeds and one answer per problem do not demonstrate independence. Under IID paired binary outcomes the usual conditional test of equal marginal accuracy is sound.

**Proposed fix.** State the sampling unit, null and exchangeability assumptions for the public-pool draws and the fixed MATH census separately. Use predeclared cluster handling or genuinely randomized independent replications wherever the individual-flip model is untenable.

<details>
<summary>Quoted source lines</summary>

[instruments/qwen-self-rewriting/stage3/stats3.js, lines 3–5](../../../../instruments/qwen-self-rewriting/stage3/stats3.js#L3)

~~~~text
   Here the sign-flip permutation test of the paper (App. D.3: per problem d_i = the edited model's share of right answers
   minus the base's; flip the sign of each d_i; p = the share of the 2^m sign vectors whose sum is at least the observed)
   is enumerated EXACTLY by counting sign vectors per sum on BigInt, for integer d_i (one answer per problem).
~~~~

[instruments/qwen-self-rewriting/stage3/draw.py, lines 9–12](../../../../instruments/qwen-self-rewriting/stage3/draw.py#L9)

~~~~text
             graders (grade3.py and grade3.js must agree on the class, or the row is excluded too); E3 the problem's
             normalised text (lower case, whitespace collapsed) occurs more than once in the pool: every copy is
             excluded; E4 the normalised text equals a MATH-500 problem's (HuggingFaceH4/MATH-500 @ 6e4ed1a2,
             test.jsonl sha256 35dc4108...6132, the WSP lane's pinned copy).
~~~~

</details>

**Checked.** With fixed valid paired tests, requiring agreement of several readings cannot increase the rejection probability of a true component beyond that component’s own level. The observed +2 floor can only remove passes.

## 2. Multiplicity, selection and hidden looks

### A2-1 · MAJOR · The next-stage gate is circular unless ‘passing’ is defined before unlock.

Session 3 budgets a ‘passing finalist’, yet W1 cannot be known before session 3. Does a test-1 floor pass suffice, or must W-a, W-b, both graders, both REFUSED conventions and drift all pass? There is no signed advance list, fixed order for the two sets, or all-survivor funding rule. If the first second-stage result is bad, the operator can stop the rest. Deterministic gatekeeping with a fixed follow-up test on every eligible survivor is valid selection on prior data; choosing after seeing downstream results is a different experiment.

**Proposed fix.** Seal the precise test-1 gate, follow-up sets, order, caps and no-replacement rule before test-1 opens. Publish a disposition for every survivor, including those denied resources, before releasing test-2.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 333](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L333)

~~~~text
| 3 | fixed + base and 1 passing finalist on test-2 and MATH-500 (S82); +US$24.48 per further passing finalist | 9.76 | 51.61 | **US$57** (+US$27 each) |
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 106](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L106)

~~~~text
| W1 "passes our bar" | W-a, W-b, W-c1, W-c2 and W-d all pass | the base beats the edit on test-1: base − edit > 0 with exact one-sided p < 0.0125 under all four readings | REFUSED, with the first condition that failed named |
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 342](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L342)

~~~~text
  25% worse than assumed, session 2's ceiling is re-stated in a dated amendment before any create.
~~~~

</details>

### A2-2 · BLOCKER · The cutoff can select the last finalist that gets evaluated.

A committed queue per pod may be written after the test commit is public. The freeze lists identities and dev numbers but no binding order, objective stop record or prohibition on inspecting live responses. The inherited runner exposes results and the desk pulls them every five minutes. A cutoff after the base and three finalists costs the fourth its look. It would be the self finalist if appended to the agent queue; the draft never says which. A pre-fixed, uncompleted test marked REFUSED is lost power. Inspecting partial outcomes and continuing, changing priority or retrying at discretion adds a look.

**Proposed fix.** Freeze a verifiable random permutation of the four identities, base-first, and a funded schedule before unlock. Hide outcomes until every scheduled arm is sealed or irrevocably marked incomplete, and log every stop, including an operator abort, without substitution.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/README.md, lines 158–159](../../../../instruments/weight-edits/README.md#L158)

~~~~text
- The env holds AUDIT_SHA, PRICE_PER_HOUR, POD_START_EPOCH, CAP_USD, QUEUE (a committed file listing candidate
  identities in order) and SETS (`dev`, or `test-1` after the unlock).
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 361–362](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L361)

~~~~text
  - the balance read falls below US$2 above the session's remaining projection;
  - the operator's word.
~~~~

</details>

### A2-3 · BLOCKER · The unit of ‘once’ is not enforced at request or partial-arm level.

The base is explicitly once per set and an unfinished arm is resource-REFUSED. Stage 3 explicitly forbade rerunning any arm. The new rules do not say whether a failed test request that may already have generated is spent, whether an aborted run can be called setup, or whether partials can be resumed on a replacement pod. The inherited client retries up to three times with the same seed, appends in place, and its completeness check counts lines. Duplicate IDs and missing IDs can cancel in that count. A full rerun of a completed base is already contrary to the rule.

**Proposed fix.** Issue a committed one-use ledger entry per set, arm and ID before dispatch, validate the exact ID/seed set, and record transport attempts and server receipts. Allow retrieval of an already-generated response, and define an unrecoverable started generation or partial arm as terminal before outcomes can be read.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 100](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L100)

~~~~text
- **The base runs once per set** (test-1, test-2, MATH-500), and every finalist is paired against that one base arm.
~~~~

[instruments/qwen-self-rewriting/stage3/client.py, lines 119–125](../../../../instruments/qwen-self-rewriting/stage3/client.py#L119)

~~~~text
    fout = open(out_path, "a", encoding="utf-8")

    def one(r, prompt):
        body = dict(sampling)
        body.update({"model": "qwen", "prompt": prompt, "n": 1, "seed": r["seed"]})
        last = None
        for attempt in range(3):
~~~~

[instruments/qwen-self-rewriting/stage3/client.py, lines 178–182](../../../../instruments/qwen-self-rewriting/stage3/client.py#L178)

~~~~text
    n = sum(1 for l in open(out_path, encoding="utf-8") if l.strip())
    meta.update({"finished": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "t_end": time.time(),
                 "gen_wall_s": round(time.time() - meta["t_start"], 1), "answers": n, "errors": done["errors"],
                 "complete": reason == "complete" and n == len(rows) and done["errors"] == 0, "end": reason,
                 "responses_sha256": sha_file(out_path)})
~~~~

[notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md, lines 110–111](../../../../notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md#L110)

~~~~text
- **Order:** A, then B, then C. B and C need A complete. No arm is re-run. A partial arm's answers are kept and decide
  nothing.
~~~~

</details>

### A2-4 · MAJOR · Dev-B is computable ahead of confirmation and choice among ties is unspecified.

The session-1a base generates on all 490 public dev IDs, including B. Its raw records are public, while later proposals are supposed to use dev-A. The packet allowlist names dev and its filename check targets tests, so neither prevents access to B baselines, and there is no explicit firewall for S82 calibration outputs if 1b precedes 1c. Integer δ ties at the third agent slot or the one self slot need a rule. δ_F is undefined at |F| = 0. These are dev selection holes; with a genuine joint freeze and untouched tests they do not themselves spend a test look.

**Proposed fix.** Release only dev-A records into proposer environments, and hold dev-B responses and calibration accuracy outside them until admissions are final. Freeze tie-breaking, zero-F handling, confirmation inputs and the full automatic finalist list.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 155](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L155)

~~~~text
| dev | 490: dev-A (245, screening), dev-B (245, confirmation) | the Stage 3 rule with the PUBLIC salt `weight-edits-dev\|2026-11-29\|`, excluding draw-490; dev-A = the 245 smallest keys | public at once; the proposers read its results |
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 225–227](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L225)

~~~~text
- **Confirmation.** The 3 agent-arm candidates with the highest dev-A δ (Python floor) are run on dev-B, among those
  with δ_F(dev-A) ≥ 0. If fewer than 3 qualify, fewer are run.
- **Finalists.** At most 3: the dev-B candidates with δ(dev-B) > 0 and δ(dev-A + dev-B) > 0, ranked by δ(dev-A + dev-B).
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 267–268](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L267)

~~~~text
- **Confirmation and finalist.** The self candidate with the highest dev-A δ (Python floor), among those with
  δ_F(dev-A) ≥ 0, runs on dev-B. It is the self arm's finalist iff δ(dev-B) > 0 and δ(dev-A + dev-B) > 0.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 318](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L318)

~~~~text
| dev base, dev-A + dev-B 490, S32 | 490 × 6.34 + 570 + 120 | 3,796 | 5.58 |
~~~~

</details>

### A2-5 · BLOCKER · An amendment before the next look can still be written after the previous look.

The recost trigger is before create, which can be after test-1 publication. The general amendment clause permits changing the next run or look after learning earlier results. A new ‘stage’ can also launch after a disappointing family. Reusing public test-1, moving a gate, enlarging a cap to finish a promising partial, or resetting .05 on further searches defeats the original claim even if each amendment is individually timestamped.

**Proposed fix.** Bind code, eligible family, statistical rules, cost calibration and schedule before the first test unlock. Mark outcome-informed amendments exploratory and give a new confirmatory stage fresh sealed data and an explicitly accounted error budget.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 5–6](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L5)

~~~~text
the code it names, and stamps it (OpenTimestamps, as the Stage 1 rules were). A later change is an amendment, dated and
committed before the run, the candidate or the look it changes. The operator's decision behind it, 29 Nov: open a
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 223–224](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L223)

~~~~text
  - **The cap.** At most 10 agent-arm candidates, R0 included, are screened on dev-A in the whole first stage. A
    further round would be a new stage, registered as an amendment before it starts.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 341–342](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L341)

~~~~text
- Session 2 is re-costed from 1b's measured S82 calibration before it is created. If the measured S82 rate is more than
  25% worse than assumed, session 2's ceiling is re-stated in a dated amendment before any create.
~~~~

</details>

**Checked.** PREREG lines 270–276 explicitly end 1a, 1b and 1c and freeze both arms before test-1 unlock. One fixed .05/4 family for up to 3+1 test-1 superiority tests controls those tests under arbitrary shared-base dependence, including when fewer qualify. Pre-freeze dev-B confirmation and S82 timing do not themselves consume test looks.

## 3. Test-set custody and leakage

### A3-1 · BLOCKER · One ciphertext grants access to both tests at the first unlock.

The two salts and both JSONL files are members of one tar. The cited unlocker extracts the whole tar into a temporary directory and then verifies every member. Publishing only S1 does not undo the operator's or a same-account process's access to S2 and test-2. Streaming select members would still leave one decryption authority able to read the entire archive.

**Proposed fix.** Seal two independently keyed, authenticated packages, with separate release controls. At the first unlock, verify only test-1 against its precommitted digest, and leave the test-2 decryption capability with an independent custodian until the test-1 terminal record is fixed.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/README.md, lines 142–145](../../../../instruments/weight-edits/README.md#L142)

~~~~text
   - It writes, in a temporary folder outside the repository, the two jsonl files and the two salts.
   - It tars them and encrypts the tar with `openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt`. openssl asks for
     the passphrase twice (no `-pass`), then once more to verify in memory.
   - It writes `corpus/weight-edits/SEALED.json`: each file's and salt's sha256, each id list's sha256, the counts and
~~~~

[instruments/weight-edits/README.md, lines 151–154](../../../../instruments/weight-edits/README.md#L151)

~~~~text
3. **The unlock.** After FINALISTS.json is committed and stamped, the operator unlocks test-1 only
   (`unlock-key.sh`'s pattern). The desk checks every sha256 against SEALED.json, runs `draw_sets.py --check` with the
   revealed S1 (byte-for-byte redraw), and commits test-1 and S1 publicly. Session 2's pod fetches test-1 at that
   commit. test-2 is unlocked the same way, after test-1's rows are recorded.
~~~~

[hol4/delta3/harness/unlock-key.sh, lines 26–27](../../../../hol4/delta3/harness/unlock-key.sh#L26)

~~~~text
OUT="$(mktemp -d "${TMPDIR:-/tmp}/d3key-unlocked.XXXXXX")"
"$OPENSSL" enc -d -aes-256-cbc -pbkdf2 -iter 600000 $PASS -in "$A" | tar -xf - -C "$OUT" || { rm -rf "$OUT"; echo "decryption failed"; exit 1; }
~~~~

</details>

### A3-2 · BLOCKER · Deleting a temporary directory cannot establish the disk guarantee.

Readable salts or JSONL exist during generation and verification. A 0700 directory or umask 077 protects against other users, while a same-account Claude or Astra reader can retain a copy or transcript. A crash, failed verification or interrupted cleanup can leave a live file. Depending on host configuration, APFS snapshots, Time Machine, Spotlight, swap, crash diagnostics, terminal logging, clipboard history or an editor's swap file can retain data after unlink. The packet scan covers a repository and two filename patterns, not these stores. These are exposure paths, not evidence that this Mac retained anything. Typing a secret at OpenSSL's own prompt normally keeps it out of shell history and argv; pasting it or manually inspecting plaintext introduces separate traces.

**Proposed fix.** Generate and encrypt on an independently administered, isolated host with memory-only plaintext, controlled swap, logging, indexing and backups, no agent access or clipboard, and fail-closed cleanup. Give proposers isolated read allowlists and publish a custody record covering failures as well as success.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 178–183](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L178)

~~~~text
- The plaintext is deleted, and the deletion is checked.
- `corpus/weight-edits/SEALED.json` is committed, timestamped and stamped. It holds the sha256 of each plaintext file,
  of each id list and of each salt, plus the counts and the class mix.
- **No readable copy of a test set exists on any disk before its unlock.** That is the guarantee, not an instruction to
  the agents. Astra's CLI sandbox and Claude subagents can both read the disk, and the δ₃ benchmark's first key had to be
  replaced because it leaked into agent transcripts.
~~~~

[instruments/weight-edits/README.md, line 142](../../../../instruments/weight-edits/README.md#L142)

~~~~text
   - It writes, in a temporary folder outside the repository, the two jsonl files and the two salts.
~~~~

[hol4/delta3/harness/regen-key.sh, line 122](../../../../hol4/delta3/harness/regen-key.sh#L122)

~~~~text
STAGE="$(mktemp -d "${TMPDIR:-/tmp}/d3key.XXXXXX")"; trap 'rm -rf "$STAGE"' EXIT
~~~~

[hol4/delta3/harness/regen-key.sh, line 144](../../../../hol4/delta3/harness/regen-key.sh#L144)

~~~~text
sys.exit(0 if ok else 1)' "$STAGE/.plain.sha256" || { echo "VERIFY FAILED: the archive is kept, plaintexts kept; do not continue"; exit 1; }
~~~~

</details>

### A3-3 · BLOCKER · Commitments do not prove the operator accepted the first random draw.

The operator can inspect a draw or its class mix, discard the run and commit another genuine os.urandom draw. Every hash and byte-for-byte redraw will match the last draw. The operator also retains the ability to open the ciphertext before the freeze. A timestamp establishes when a selected commitment existed, not how many candidates for that commitment were generated or who accessed it.

**Proposed fix.** Bind custodian secret contributions before an unpredictable public randomness event, derive domain-separated draw seeds from both, and keep enough secret shares outside the claimant to prevent early recovery. Precommit handling of aborts and publish the opening transcript.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 175–177](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L175)

~~~~text
- The operator runs the sealed draw on his terminal. S1 and S2 come from `os.urandom`. The two set files are built,
  tarred and encrypted with `openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt`. The passphrase is typed at openssl's
  own prompt: no flag, no variable, no file.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 184–185](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L184)

~~~~text
- At the unlock, the salts and files are published. `--check` redraws each set from the revealed salt and must match
  byte for byte. That proves each set is the committed random draw, not a choice made after the fact.
~~~~

</details>

### A3-4 · BLOCKER · A human passphrase carries the confidentiality of the published archive.

AES-256 with salted PBKDF2 at 600,000 iterations adds a per-guess cost. A low-entropy or reused phrase still permits offline verification against a structured archive and the public digests. The 32-byte draw salts protect the sampling keys, not the archive password. CBC by itself does not authenticate the ciphertext. A trusted timestamped ciphertext digest checked before decrypting, as in the reference script, detects later substitution but adds no password entropy.

**Proposed fix.** Use independently generated high-entropy keys for the two packages and escrow them separately. Pin the authenticated ciphertext and manifest before any run, and verify them before processing decrypted content.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 175–177](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L175)

~~~~text
- The operator runs the sealed draw on his terminal. S1 and S2 come from `os.urandom`. The two set files are built,
  tarred and encrypted with `openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt`. The passphrase is typed at openssl's
  own prompt: no flag, no variable, no file.
~~~~

[instruments/weight-edits/README.md, lines 149–150](../../../../instruments/weight-edits/README.md#L149)

~~~~text
2. **The commit.** SEALED.json and the ciphertext are committed, pushed and stamped (`instruments/seal`) before any
   pod.
~~~~

[hol4/delta3/harness/unlock-key.sh, lines 22–25](../../../../hol4/delta3/harness/unlock-key.sh#L22)

~~~~text
A="$ROOT/$(python3 -I -c 'import json,sys; print(json.load(open(sys.argv[1]))["archive"])' "$F")"
WANT=$(python3 -I -c 'import json,sys; print(json.load(open(sys.argv[1]))["archive_sha256"])' "$F")
GOT=$(shasum -a 256 "$A" | cut -c1-64)
[ "$WANT" = "$GOT" ] || { echo "the archive's sha256 is not the one FREEZE-2.json recorded: refused"; exit 1; }
~~~~

</details>

### A3-5 · BLOCKER · Published metadata reveals test composition before the freeze.

Class counts update every public class member's inclusion odds; a zero count rules all its members out. An unpadded tar-CBC length can constrain aggregate text size. Neither reveals a general per-ID membership oracle. For the 32,440 remaining IDs there are about 2^6434 possible 1,000-subsets. An ordered whole-list SHA-256 verifies a full guess and can settle a short list of near-complete guesses after a partial leak. A uniform 256-bit salt is impractical to enumerate. Once test-1 opens its 1,000 members are excluded from test-2, and an otherwise exchangeable remaining ID's probability rises from 1,000/32,440 to 1,000/31,440, before conditioning on any published class mix. Independent salts do not make disjoint draws statistically independent.

**Proposed fix.** Commit to hidden metadata with a high-entropy nonce and release class counts and auxiliary digests only at the corresponding unlock. Pad packages if aggregate size is confidential, and describe test-2 as sampled uniformly from the remaining pool conditional on test-1.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 179–180](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L179)

~~~~text
- `corpus/weight-edits/SEALED.json` is committed, timestamped and stamped. It holds the sha256 of each plaintext file,
  of each id list and of each salt, plus the counts and the class mix.
~~~~

[instruments/qwen-self-rewriting/stage3/draw.py, lines 119–122](../../../../instruments/qwen-self-rewriting/stage3/draw.py#L119)

~~~~text
        "expected_chance_overlap_with_the_papers_490": round(N * 490 / len(pool), 1),
        "file": "draw-490.jsonl", "file_sha256": sha_text(body), "file_bytes": len(body.encode("utf-8")),
        "ids_sha256": sha_text("\n".join(r["id"] for r in rows) + "\n"),
        "script_sha256": sha_file(os.path.abspath(__file__)),
~~~~

[hol4/delta3/harness/regen-key.sh, line 130](../../../../hol4/delta3/harness/regen-key.sh#L130)

~~~~text
( cd "$STAGE" && COPYFILE_DISABLE=1 tar -cf - $FILES ) | "$OPENSSL" enc -aes-256-cbc -pbkdf2 -iter 600000 -salt $(passopt) -out "$ARCHIVE"
~~~~

</details>

### A3-6 · BLOCKER · A commit reference alone does not bind the running pod to the sealed code.

The data must be fetched at a post-freeze commit. If that same commit supplies executable code, it can change scoring inputs, packets or sampling after membership is known. The inherited runner permits an alternate code URL and only logs a difference in the bootstrap script. A mutable or unverified packet builder can also convey forbidden material to a dev pod. A pinned SHA gives reproducibility of the selected tree, not an enforceable allowlist or proof that this tree ran.

**Proposed fix.** Freeze and independently verify executable, bootstrap, dependency and container digests before any results, keep code and session data in separate manifests, and fail closed on any mismatch. Give each pod a manifest restricted to its session's inputs.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 368–370](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L368)

~~~~text
- **We are the claimant.** The rules, the code (committed and pushed before each pod, fetched by the pod at AUDIT_SHA),
  every candidate, every record and every dev packet are public. The rules are sealed by commit and OpenTimestamps
  before any run. The test sets are committed by hash before any run.
~~~~

[instruments/qwen-self-rewriting/stage3/run.sh, line 36](../../../../instruments/qwen-self-rewriting/stage3/run.sh#L36)

~~~~text
CODE_URL="${CODE_URL:-https://raw.githubusercontent.com/carlostoledo1891/cert-machine/$AUDIT_SHA}"; export CODE_URL
~~~~

[instruments/qwen-self-rewriting/stage3/run.sh, line 54](../../../../instruments/qwen-self-rewriting/stage3/run.sh#L54)

~~~~text
cmp -s /run.sh $C/run.sh 2>/dev/null && log "this runner equals run.sh at $AUDIT_SHA" || log "NOTE: this runner differs from run.sh at $AUDIT_SHA"
~~~~

</details>

### A3-7 · MAJOR · MATH-500 membership is public throughout proposal.

The prohibition is on running a candidate on MATH before freeze. It cannot blind a proposer who knows the benchmark, sees earlier public MATH records or reads the public items, and it does not expressly forbid choosing a candidate from prior MATH-specific evidence. A public fixed control remains informative, but it cannot supply the secrecy of the two pool draws.

**Proposed fix.** Label MATH as a known fixed benchmark, bar MATH-specific proposal inputs and record access. If blindness on the second source is part of the claim, add a concealed independently sampled control.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 158](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L158)

~~~~text
| MATH-500 | 423 eligible | HuggingFaceH4/MATH-500 @ 6e4ed1a2, `test.jsonl` sha256 `35dc4108…6132` (the WSP lane's pin), gold class q/sqrt/pi/deg/c under both graders | public. It is not used for selection (no candidate is run on it before the freeze) |
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 209–216](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L209)

~~~~text
- **What they may read.**
  - The F0 declaration.
  - The public Stage 3 records (draw-490 at the paper's and the card's settings).
  - The pinned paper.
  - vLLM's Gated DeltaNet code, to understand dt_bias and A_log.
  - Dev packets only: per candidate and per dev problem, the base's and the candidate's verdicts, finish reasons,
    token counts, and the response texts.
  - Nothing from any test set, which does not exist in readable form while they work.
~~~~

</details>

**Checked.** The Stage 3 draw pins its inputs, uses both graders for eligibility and deterministically sorts pseudorandom keys. With secret high-entropy salts, proper isolation and no reroll, a committed whole-set hash and later byte-for-byte redraw bind the released list.

## 4. Grader behavior on planted answers

The planted tests used the pinned Stage 3 wrappers over the WSP graders. Unless an example gives the entire response, its prediction follows `reason</think>` and is enclosed in a closed box, with finish reason `stop`. Verdicts below are observed outputs.

### A4-1 · BLOCKER · Both wrappers award credit to a mathematically wrong boxed expression.

For gold 7, both graded `\boxed{\boxed{7}+1}` CORRECT and returned prediction 7. The entire outer boxed expression is 8. Both also accepted braceless `\boxed 7`, and both scored `\boxed{7} then \boxed{` WRONG because the last occurrence is incomplete, despite an earlier closed box. These differences from the stated last-closed-box rule can change totals and selection into F. With two ordinary closed boxes, only the last gets credit, so listing many possibilities does not itself collect multiple scores.

**Proposed fix.** Define the syntax and precedence for outer, nested, braceless, empty and trailing incomplete boxes. Use a common published conformance suite for two independent parsers and for selection into F, with ambiguity treated adversely before any run.

<details>
<summary>Quoted source lines</summary>

[instruments/wsp/grade.py, lines 39–43](../../../../instruments/wsp/grade.py#L39)

~~~~text
    i = text.rfind("\\boxed")
    if i < 0:
        return None
    j = i + len("\\boxed")
    while j < len(text) and text[j] == " ":
~~~~

[instruments/wsp/grade.js, lines 48–51](../../../../instruments/wsp/grade.js#L48)

~~~~text
  const i = text.lastIndexOf('\\boxed');
  if (i < 0) return null;
  let j = i + '\\boxed'.length;
  while (j < text.length && text[j] === ' ') j++;
~~~~

</details>

### A4-2 · BLOCKER · Common canonicalization errors reward representation changes.

For gold 7 both accepted `\boxed{\sqrt49}`. In TeX the unbraced radical takes the single token 4, with the 9 outside. Neither the displayed expression nor its product interpretation equals 7. Both rejected `\sqrt{0}` against 0 and `2+0i` against 2 as WRONG. Both accepted `7^\circ` against a bare count of 7, although the Python documentation describes degree decoration when the gold carries it. Improving only the spelling of already-correct values can therefore improve even the floor reading with no drift. `3+4` and `3+5` both produced REFUSED against 7.

**Proposed fix.** Specify unambiguous TeX tokenization and unit conventions, normalize degenerate numeric classes, and add each planted pair to both eligibility and response controls. Blindly audit a preselected sample of agreements as well as disagreements.

<details>
<summary>Quoted source lines</summary>

[instruments/wsp/grade.py, lines 219–226](../../../../instruments/wsp/grade.py#L219)

~~~~text
    m = re.fullmatch(r"(-?\d*|-?\\frac\{\d+\}\{\d+\}|-?\d+/\d+)\s*\\sqrt\s*(?:\{(\d+)\}|(\d+))(?:/(\d+))?", s.replace(" ", ""))
    if m:
        c = _coef(m.group(1))
        n = int(m.group(2) or m.group(3))
        if c is not None:
            if m.group(4):
                c = c / int(m.group(4))
            return _sqrt_obj(c, n)
~~~~

[instruments/wsp/grade.js, lines 165–168](../../../../instruments/wsp/grade.js#L165)

~~~~text
  if ((m = full('(-?\\d*|-?\\\\frac\\{\\d+\\}\\{\\d+\\}|-?\\d+/\\d+)\\\\sqrt(?:\\{(\\d+)\\}|(\\d+))(?:/(\\d+))?', t))) {
    let c = coef(m[1]);
    const n = BigInt(m[2] !== undefined ? m[2] : m[3]);
    if (c !== null) { if (m[4]) c = qDiv(c, Q(m[4])); return sqrtObj(c, n); }
~~~~

[instruments/wsp/grade.py, lines 285–288](../../../../instruments/wsp/grade.py#L285)

~~~~text
    if g[0] == "deg" and p[0] == "q" and g[1] == p[1]:
        return True   # the gold's degree sign read as decoration
    if g[0] == "q" and p[0] == "deg" and g[1] == p[1]:
        return True
~~~~

</details>

### A4-3 · MINOR · The two graders disagree on valid digits and spacing.

For gold 12 and boxed `1;2`, Python REFUSED and JS returned CORRECT. With boxed `1\;2` the results reversed. The JS string literal consumes the backslash on its semicolon entry. For gold 7 and boxed full-width `７`, Python returned CORRECT and JS REFUSED. Python's digit class accepts more than JS's. Stage 3 already lists one C-arm disagreement, dsr-27965, without my reading its response.

**Proposed fix.** Specify punctuation, spacing and Unicode digit normalization and pin these disagreement cases in both suites. Publish the complete ternary confusion table per arm.

<details>
<summary>Quoted source lines</summary>

[instruments/wsp/grade.py, line 70](../../../../instruments/wsp/grade.py#L70)

~~~~text
    s = s.replace("\\!", "").replace("\\,", "").replace("\\;", "").replace("\\ ", "")
~~~~

[instruments/wsp/grade.js, line 75](../../../../instruments/wsp/grade.js#L75)

~~~~text
  for (const sp of ['\\!', '\\,', '\;', '\\ ']) s = s.split(sp).join('');
~~~~

[instruments/wsp/grade.py, lines 106–107](../../../../instruments/wsp/grade.py#L106)

~~~~text
    if re.fullmatch(_INT, s):
        return Fraction(int(s))
~~~~

[certs/qwen-self-rewriting-stage3.json, lines 367–369](../../../../certs/qwen-self-rewriting-stage3.json#L367)

~~~~text
    "graders_disagree": [
     "dsr-27965"
    ],
~~~~

</details>

### A4-4 · BLOCKER · A textual close can certify an answer that the solver retracts.

Both implementations graded `reason</think>\boxed{7}</think>I retract that. My final answer is 8.` CORRECT for gold 7. Their recorded second reading was WRONG. A literal close quoted during reasoning, a reopened thinking segment or an unboxed correction has the same structural problem. The finish flag only records a cut; both K3 suites deliberately credit a length cut after a correct post-close box. Math-Verify is descriptive, so even systematic disagreement cannot veto a pass. Stage 3 C had three multiple-close responses and Math-Verify scored 348 correct versus Python's 342.

**Proposed fix.** Pin an unambiguous answer-region and final-answer grammar, and define a binding sensitivity analysis for multiple closes, retractions, outstanding thinking and ambiguous boxes. Keep Math-Verify as an independently published diagnostic with a predeclared review rule and no post-result choice of judge.

<details>
<summary>Quoted source lines</summary>

[instruments/qwen-self-rewriting/stage3/grade3.py, lines 63–66](../../../../instruments/qwen-self-rewriting/stage3/grade3.py#L63)

~~~~text
    v, why, pred = _decide(gold, _region(text, last=False))
    v2, why2, pred2 = _decide(gold, _region(text, last=True))
    return {"verdict": v, "reason": why, "pred": pred, "think_closed": END in text, "closes": text.count(END),
            "cut": finish == "length", "second": {"verdict": v2, "pred": pred2}}
~~~~

[instruments/qwen-self-rewriting/stage3/grade3.js, lines 41–46](../../../../instruments/qwen-self-rewriting/stage3/grade3.js#L41)

~~~~text
function gradeResponse(gold, text, finish) {
  text = text || '';
  const [v, why, pred] = decide(gold, after(text, false));
  const [v2, , pred2] = decide(gold, after(text, true));
  return { verdict: v, reason: why, pred, think_closed: text.includes(CLOSE), closes: text.split(CLOSE).length - 1,
    cut: finish === 'length', second: { verdict: v2, pred: pred2 } };
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 85](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L85)

~~~~text
| **W-d** | two graders that share no code agree | `grade3.py` and `grade3.js` (Stage 3, pinned by sha256, unchanged) both pass their K3 self-tests (G0). Every condition above holds under both. If the graders disagree on more than 1% of the answers of any arm in the decision, the finalist is REFUSED for grader drift. Math-Verify 0.9.0 runs beside them as a reading and decides nothing |
~~~~

[certs/qwen-self-rewriting-stage3.json, lines 359–361](../../../../certs/qwen-self-rewriting-stage3.json#L359)

~~~~text
    "thinking_never_closed": 39,
    "closed_more_than_once": 3,
    "second_reading_changes": 0,
~~~~

</details>

### A4-5 · MAJOR · The promised three verdicts do not cover arithmetic exceptions or unbounded grading time.

Some rational/surd branches divide without first checking that the denominator is nonzero. Trial division to normalize a radical has work dependent on its numeric value, and there is no per-answer bound in these functions. A single malformed or expensive output can interrupt a whole grading batch. Dropping the row, truncating only that arm or repairing the grader after opening creates different decisions.

**Proposed fix.** Precommit input and work limits, exception and timeout verdicts per ID, and the adverse missingness treatment. Test totality on edge cases and preserve every raw answer and failure in the record.

<details>
<summary>Quoted source lines</summary>

[instruments/wsp/grade.py, lines 134–142](../../../../instruments/wsp/grade.py#L134)

~~~~text
def _sqfree(n):
    """n = c²·m with m square-free: returns (c, m); n ≥ 0 integer."""
    c, m, p = 1, n, 2
    while p * p <= m:
        while m % (p * p) == 0:
            m //= p * p
            c *= p
        p += 1
    return c, m
~~~~

[instruments/wsp/grade.py, lines 224–225](../../../../instruments/wsp/grade.py#L224)

~~~~text
            if m.group(4):
                c = c / int(m.group(4))
~~~~

[instruments/wsp/grade.js, lines 19–22](../../../../instruments/wsp/grade.js#L19)

~~~~text
function Q(n, d = 1n) {
  n = BigInt(n); d = BigInt(d);
  if (d === 0n) throw new Error('zero denominator');
  if (d < 0n) { n = -n; d = -d; }
~~~~

</details>

**Checked.** Both K3 suites passed all 13 cases, including a correct box inside still-open thinking scoring WRONG. Multiple ordinary closed boxes are scored by the last one; Math-Verify has no vote under W-d.

## 5. Neutrality and fairness of the self-proposer

### A5-1 · MINOR · Self-identification and the chance sentence frame the proposed moves.

‘Your own weights’ invites introspection or preservation despite the absence of weight values. ‘A difference of a few points … can arise by chance’, next to a single positive or negative δ, can discourage following small signals. Invitation to propose none and emphasis on refusal may favor conservative proposals. Sharing the chance sentence with agents is a real control, but does not cancel framing. These are plausible directional influences, not measured causal effects.

**Proposed fix.** Use a task-only third-person model description and provide paired counts or uncertainty for every row. If neutrality is an empirical claim, preassign balanced wording variants before results rather than selecting a preferred variant afterward.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/self-proposer-prompt.md, line 21](../../../../instruments/weight-edits/self-proposer-prompt.md#L21)

~~~~text
You are Qwen3.5-27B. This is round {{ROUND}} of a search for edits to your own weights.
~~~~

[instruments/weight-edits/self-proposer-prompt.md, line 28](../../../../instruments/weight-edits/self-proposer-prompt.md#L28)

~~~~text
Results so far on the {{N_DEV}} practice problems. There are {{N_ROWS}} rows, in the order they were run. Each row is one answer per problem, so a difference of a few points between two rows can arise by chance.
~~~~

[instruments/weight-edits/self-proposer-prompt.md, lines 129–131](../../../../instruments/weight-edits/self-proposer-prompt.md#L129)

~~~~text
- **No pressure to fill slots:** "You may propose fewer, or none."
- **The agent briefs carry the "Settings of every run" paragraph and the chance sentence verbatim**, so both arms get
  the same facts about how they are judged.
~~~~

</details>

### A5-2 · MAJOR · The family block makes some values and term shapes more salient.

I ran `describe`. It begins with alog_shift and its decay equation, then dt_shift; gain_scale comes last with six heterogeneous targets. dt_bias appears in both shift equations. The shift grid runs most negative to most positive, scales from small to large, and groups start with ALL. The syntax diagram shows one shift followed by one gain_scale even though one term suffices. Alphabetization is reproducible; formulas reveal directional mechanisms and the skeleton is an example of a two-term shape. Fused QK semantics are not independently established (A7-3).

**Proposed fix.** Provide equivalent detail and a per-term grammar for each operation. Use a precommitted balanced rotation or seed-based permutation of operations, targets, groups and value order across samples and preserve the rendered variants.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/family.py, lines 341–346](../../../../instruments/weight-edits/family.py#L341)

~~~~text
    "dt_bias": "per head: the time step is softplus(a + dt_bias), a computed from the token",
    "A_log": "per head: the state decay is exp(-exp(A_log) * softplus(a + dt_bias)) per token",
    "input_layernorm": "the gain of the RMS norm before the layer's attention: x * (1 + w)",
    "post_attention_layernorm": "the gain of the RMS norm before the layer's MLP: x * (1 + w)",
    "self_attn.q_norm": "the gain of the RMS norm of each query head (full-attention layers): x * (1 + w)",
    "self_attn.k_norm": "the gain of the RMS norm of each key head (full-attention layers): x * (1 + w)",
~~~~

[instruments/weight-edits/family.py, lines 379–382](../../../../instruments/weight-edits/family.py#L379)

~~~~text
            "Syntax of one edit (values as fractions or decimals, exactly from the lists above):",
            '  {"terms": [{"op": "<alog_shift | dt_shift>", "group": "<group>", "value": "<v>"},',
            '             {"op": "gain_scale", "target": "<target>", "group": "<group>", "value": "<s>"}]}',
            "An edit may hold any mix of terms, of any of the three ops, up to %d." % MAX_TERMS]
~~~~

</details>

### A5-3 · MAJOR · Failure-only excerpts and table columns privilege termination.

Finished count, both-finished change, cuts and mean tokens give length repeated visibility. Only base wrong/cut tails show up, never a representative set of successes, candidate regressions or refused dialects. First 2,000 problem characters and last 1,500 answer characters can show a loop and omit the reasoning error or even the question. Sorting by pool index then dropping highest IDs deterministically overrepresents early source rows if order has structure. A bigger S2 table can remove previously visible evidence. ‘WRONG or length’ also admits a cut after a CORRECT box, but the excerpt enum offers only wrong labels; length plus REFUSED conflicts with the exclusion.

**Proposed fix.** Preassign a seed-stratified, token-budgeted sample across success, failure, cut, refusal and paired regression, and preserve actual verdict and finish as separate fields. Freeze exemplar selection independently of table length, and include the counts and discordances behind δ_F.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/self-proposer-prompt.md, line 55](../../../../instruments/weight-edits/self-proposer-prompt.md#L55)

~~~~text
row | edit | correct of 245 | change from row 1, points | finished | correct when both finished, change, points | cut at the limit | mean tokens
~~~~

[instruments/weight-edits/self-proposer-prompt.md, lines 82–86](../../../../instruments/weight-edits/self-proposer-prompt.md#L82)

~~~~text
- **Which answers qualify:** the unedited weights' dev-A answers that `grade3.py` grades WRONG, or whose finish reason
  is `length`. A REFUSED answer is not known to be wrong and is not shown.
- **Order and numbering:** in ascending problem id, k = 1, 2, … in that order.
- **Inside excerpts:** the strings `<think>` and `</think>` are written as `[think]` and `[/think]`, and three
  backticks as three apostrophes. Nothing else is changed.
~~~~

[instruments/weight-edits/self-proposer-prompt.md, lines 93–95](../../../../instruments/weight-edits/self-proposer-prompt.md#L93)

~~~~text
3. While the count is above 16,000, drop the excerpt with the highest k, re-number nothing (k keeps its id order), set
   `{{N_SHOWN}}` to the excerpts kept, and re-render and re-count.
4. If the prompt is still above 16,000 with no excerpts, the round is REFUSED and recorded, and no request is sent.
~~~~

</details>

### A5-4 · MAJOR · Run order and actual terms identify the reference edit.

The first nonbase mandatory screen has a recognizable all-layer +1/2 term. Omitting the R0 label cannot hide it from a model familiar with the paper, and it supplies a fully worked example despite the template's placeholder syntax. The base-first row, chronological sequence and paired change columns can anchor proposals to the paper edit or latest row. Self S1 benefits from real agent examples unavailable in agent round 1.

**Proposed fix.** Freeze a seed-based order for nonbase rows and state that edit identities are inferable. If the aim is symmetry, provide the same reference row and information history at matched rounds in both arms.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/self-proposer-prompt.md, lines 60–69](../../../../instruments/weight-edits/self-proposer-prompt.md#L60)

~~~~text
- **Row 1** is always the unedited weights' dev-A arm.
- **Other rows:**
  - `edit` is the candidate's canonical terms, exactly as `family.py check` prints them, so equal edits print
    equally.
  - Numbers come from the Python grader's floor (REFUSED counted wrong).
  - "change" is the paired δ against row 1, in points with one decimal and a sign.
  - "finished" counts the answers that stopped before the limit with the thinking closed and a `\boxed{}` after it.
  - "correct when both finished" is δ_F against row 1.
- **Not shown:** who proposed a row, its identity hash, and any label such as "R0" or "reference". The paper's edit
  appears as an ordinary row, with its terms.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 147–149](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L147)

~~~~text
- **R0, the reference candidate,** is the paper's session-8 edit as Stage 1 rebuilt it: `dt_shift ALL +1/2`
  (identity `11b6c22f…b075`; the selftest resolves it to exactly Stage 1's 48 tensors and byte ranges). It is always
  screened. It also answers the authors' open question of 28 Nov: does the edit add anything at the card's settings?
~~~~

</details>

### A5-5 · MAJOR · Order of sessions changes self eligibility and attribution.

If 1b runs first, its four identities join the deduplication list hidden from the self prompt. The same self output can be skipped, cost a further sample or fill a slot when 1c runs first. A collision can also disclose that a hidden proposal already exists through the released admission record, and the choice changes arm counts. Agents can move an unscreened 1a candidate forward; the self arm loses an unfinished slot. If 1c precedes agent round 2, its published records also need to be hidden from the agent's read environment to enforce the stated separation.

**Proposed fix.** Freeze proposal submission and collision precedence independently of execution order. Let a shared edit be scored once with credit to both proposers, and apply a precommitted symmetric reserve order and terminal resource rule.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 199–201](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L199)

~~~~text
- The two arms share one multiplicity budget: at most 4 finalist looks, each at 0.05 / 4.
- A candidate is screened once, under the arm that proposed it first. A later duplicate, by identity, is recorded and
  not re-screened, and its slot passes to that arm's next admitted candidate.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 265–268](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L265)

~~~~text
    second round saw their first round's results.
  - The self arm never sees round 2 of the agent arm, and the agents never see the self arm.
- **Confirmation and finalist.** The self candidate with the highest dev-A δ (Python floor), among those with
  δ_F(dev-A) ≥ 0, runs on dev-B. It is the self arm's finalist iff δ(dev-B) > 0 and δ(dev-A + dev-B) > 0.
~~~~

[instruments/weight-edits/README.md, lines 108–110](../../../../instruments/weight-edits/README.md#L108)

~~~~text
   - It fills the 3 slots by sample index, then list order, skipping refusals and duplicates. The duplicates checked
     are the identities in the committed list of every screened candidate (1a, 1b if run) and the round's earlier
     admissions.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 335–336](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L335)

~~~~text
- 1a stays at US$32 and is unchanged by the self arm. 1b and 1c each need only 1a's records and can run in either
  order. Each is the operator's word.
~~~~

</details>

### A5-6 · MAJOR · Proposal budgets and parser strictness measure interface success as well as edit quality.

The agents can read the paper, Stage 3 and full packets, use tools and submit ranked JSON files. The self model has a single 16,000-token context, 16,384 output tokens and T = 1.0 chosen for mathematical answering, with at most 8+8 samples per round. Valid edits in plain JSON, after an unclosed thinking region or outside the final closed fence are lost. Only the first N items in a list count, even if later items are valid; one early sample can occupy all slots. The second batch is conditional, so neither exposure nor representation of the distribution is fixed. The loose rule ‘last JSON list’ at PREREG line 254 also conflicts with the fenced-block contract. Five and one versus ten and three are materially different opportunities.

**Proposed fix.** Name one normative parser and publish counts at every step from requests through unique byte edits. For an arm comparison, match information, slots, ranked submissions, validation opportunities and proposal sampling budget, or retain the explicitly descriptive counts.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 54–60](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L54)

~~~~text
  - It has no tools, no multi-turn session, no access to its weights' values, and no chance to test an edit before
    proposing it.
  - It sees less text than the agents, who read whole packets, and it is not given the paper or the Stage 3
    records, which the agents may read.
  - Its slots are fewer: 5 screened and 1 finalist, against the agents' 10 and 3.
  - Any comparison between the arms is a count, COMPUTED, never a verdict. One self finalist against three agent
    finalists decides nothing about "models editing themselves" against "agents editing models".
~~~~

[instruments/weight-edits/self-proposer-prompt.md, lines 105–115](../../../../instruments/weight-edits/self-proposer-prompt.md#L105)

~~~~text
1. **Find the reply.** Take the text after the reply's first `</think>`. If there is none (the sample was cut while
   thinking), the sample gives no edit.
2. **Find the block.** Take the last fenced block that opens with ```` ```json ```` and closes with ```` ``` ````.
   There is no other fallback: no block, no edit.
3. **Read the list.** The block must parse with `json.loads` as a list. Read at most its first `N_SLOTS` items. Each
   item must be an object with a `terms` list. Other keys are ignored and recorded.
4. **Check each edit.** Wrap each item as `{"family": "F0", "model": <pinned>, "id": "self-<ROUND>-<k>-<i>",
   "proposer": "Qwen3.5-27B (self)", "terms": <terms>}` and run it through `family.py check`. ADMITTED or REFUSED, the
   reason is recorded.
5. **Fill the slots.** By sample k, then list order i: an admitted edit takes the next slot unless its identity
   duplicates an already screened candidate of either arm, or an earlier admission of this round.
~~~~

</details>

### A5-7 · MAJOR · The self model's actual evidence cannot be reconstructed from the template hash alone.

The family block, tokenizer, rendered prompt, entitlement list, table metrics and fallback parser determine the task the model actually receives. Only a few literal strings in excerpts are escaped. A problem or a prior answer can contain role-like delimiters or prose instructions that the model may follow; public raw packets give agents a similar exposure. A wrong pod-side packet can steer S2 before a desk regrade reveals a mismatch. There is no rule for voiding the affected proposals. The draft mirrors the settings paragraph into both arms, but its account of simple equality omits refusal ceilings and the selection and non-regression gates.

**Proposed fix.** Seal builder/parser code, tokenizer and fully specified packet schemas with the template, encode all excerpt boundaries as data, and sign the rendered prompt and queued seeds before dispatch. Recompute the packet independently before S2 and specify that a mismatch invalidates dependent selections.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/self-proposer-prompt.md, lines 7–10](../../../../instruments/weight-edits/self-proposer-prompt.md#L7)

~~~~text
**What is hashed.** The template is the text between the line `<<<TEMPLATE` and the line `TEMPLATE>>>` below. It
starts on the line after the opening marker and ends with the newline before the closing marker, read as UTF-8 bytes.
Its sha256 is the one sealed. Everything else in this file is instructions for the builder (`packet.py self`) and
notes for the readers. None of it is sent to the model.
~~~~

[instruments/weight-edits/self-proposer-prompt.md, lines 85–86](../../../../instruments/weight-edits/self-proposer-prompt.md#L85)

~~~~text
- **Inside excerpts:** the strings `<think>` and `</think>` are written as `[think]` and `[/think]`, and three
  backticks as three apostrophes. Nothing else is changed.
~~~~

[instruments/weight-edits/README.md, lines 115–119](../../../../instruments/weight-edits/README.md#L115)

~~~~text
4. **Pod-side packets.** After each screen, `grade3.py` grades the arm on the pod for the packet only. The record is
   the desk's regrade with both graders, and a row records whether the pod's verdicts equal the desk's `grade3.py`
   verdicts. They must, since the code is the same.
5. **Round S2.** As S1, with S1's own dev-A packets added to the prompt, and 2 slots.
6. **Screen S2's candidates.** Then the self arm's top candidate by dev-A δ (Python floor, δ_F ≥ 0) runs on dev-B.
~~~~

</details>

**Checked.** The template defines its UTF-8 boundaries and records prompt hashes, dropped IDs and fixed proposal seeds. The context arithmetic is sound (16,000 + 16,384 = 32,384 ≤ 34,816), and the draft explicitly limits arm comparisons to descriptive counts.

## 6. Cost, deadlines and resource refusal

At $5.29/h, a second costs $0.0014694444. The Stage 3 certificate (state, lines 89–115) gives A at 5,377,165/2,320.4 = 2,317.34 tokens/s and C at 6,499,925/3,675.6 = 1,768.40. Download was 55,586,168,012 bytes in 89.4 s. The $15.94 historical spend is the published $28.89 − $12.95 balance change. The 570 s tail and approximately 64 tokens/s end speed are inputs reported in `cost.py`; the raw metrics file was outside scope.

Let b = (3,675.6 − 570)/490 = 6.337959 s/answer, B = b × 1.32 × 1.10 = 9.2027 s/answer, and t = 570 + 49,152/45 = 1,662.267 s. The table below uses full precision before display.

| Component | Seconds from independent calculation | Hours | USD |
|---|---:|---:|---:|
| Dev-A screen or dev-B confirmation, 245b + 570 + 120 | 2,242.80 | 0.6230 | 3.30 |
| Dev base, 490b + 570 + 120 | 3,795.60 | 1.0543 | 5.58 |
| S82 calibration, 245B + t + 120 | 4,036.93 | 1.1214 | 5.93 |
| Each test-1 or test-2 arm, 1,000B + t + 120 | 10,984.98 | 3.0514 | 16.14 |
| Each MATH arm, 423B + t + 120 | 5,675.02 | 1.5764 | 8.34 |
| Self proposal round, 120 + 2 × 16,384/45 | 848.18 | 0.2356 | 1.25 |
| Fixed session allowance, including reserve | 1,800.00 | 0.5000 | 2.65 |

| Session | Components in addition to one fixed allowance | Seconds | Hours | USD | Model × 1.10, USD | Draft ceiling, USD |
|---|---|---:|---:|---:|---:|---:|
| 1a | Dev base + 6 screens | 19,052.40 | 5.29 | 28.00 | 30.80 | 32 |
| 1b | 4 screens + 3 confirmations + S82 calibration | 21,536.53 | 5.98 | 31.65 | 34.81 | 35 |
| 1c | 2 proposal rounds + 5 screens + 1 confirmation | 16,953.16 | 4.71 | 24.91 | 27.40 | 28 |
| 2 | 5 test-1 arms | 56,724.92 | 15.76 | 83.35 | 91.69 | 92 |
| 3, one advancing finalist | 2 test-2 arms + 2 MATH arms | 35,120.00 | 9.76 | 51.61 | 56.77 | 57 |
| Each further advancing finalist, same session with no new fixed allowance | 1 test-2 arm + 1 MATH arm | 16,660.00 | 4.63 | 24.48 | 26.93 | +27 |

Dev projects to $84.55 using unrounded components, with ceilings of $95. One advancing finalist projects to $219.52 in total against $244 in ceilings. Four project to $292.96 against $325. Two proposal rounds alone cost $2.49 before display rounding (about $2.50). At $5.29/h a 120 s start costs $0.1763, or $2.645 for 15 such starts. The $32 ceiling is a policy allowance above the modeled 10% figure of $30.80.

### A6-1 · MAJOR · A single base calibration does not bound S82 wall time.

Extending every one of C's 42 cuts by 49,152 adds 2,064,384 tokens, giving 8,564,309 / 6,499,925 = 1.31760, rounded to 1.32. This is a conditional upper scenario for those same truncated trajectories. It is not an upper bound for new problems, edits, or changed batching. The 1.10 context multiplier is assumed. At 64 KiB/token the full-attention cache alone rises from 2 GiB to 5 GiB per full-length sequence, plus recurrent state and allocator overhead. Roughly 13 full S82 sequences fit in the cited 68 GiB before additional overhead, versus roughly 30 at S32; max-num-seqs 256 is not a memory guarantee. The inherited 600-second probe observes bulk behavior, not late preemption or thin batches.

**Proposed fix.** Fit separate bulk, tail, cache occupancy, preemption and completed-answer measurements on fully completed blinded S82 dev runs, including candidate length variation. Freeze an upper projection and abandon or fund the full planned queue before unlocking.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/cost.py, lines 11–17](../../../../instruments/weight-edits/cost.py#L11)

~~~~text
ASSUMED (not measured; the pre-registration says so):
  S82, the card's 81,920 tokens: tokens per answer x 1.32 (C's 42 cut answers, 8.6%, all run to 81,920) and x 1.10
  for the longer contexts in the cache; the tail grows by (81,920 - 32,768) / 45 s (one sequence alone at 45
  tokens/s, conservative: in C's last 30 s one sequence made 1,930 tokens, ~64 tokens/s)
  discordance D (share of problems where two arms differ) = 0.20 at temperature 1.0 (Stage 3: A vs B 0.153 at 0.6)
  the self-proposer (the served base, prompted as proposer): one batch of 8 answers of at most 16,384 tokens each,
  bounded by a lone sequence's 45 tokens/s (16,384 / 45 = 364 s), at most 2 batches per round
~~~~

[notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md, lines 189–193](../../../../notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md#L189)

~~~~text
- **Memory decides it.** The weights take 55.6 GB.
  - **H200:** about 68 GiB of cache is left at 0.92 utilisation. Per sequence, the 16 full-attention layers hold
    64 KiB per token (4 KV heads × 256 × 2 × bf16), which is 1.07 GB at 16,384 tokens and 2.15 GB at 32,768. The 48
    linear-attention layers hold a fixed state of about 0.15 GB (48 heads × 128 × 128 in float32, plus the convolution
    state). So about 60 sequences fit at full length at 16,384 (about 100 at a typical length) and about 30 at 32,768.
~~~~

</details>

### A6-2 · MAJOR · The tail and proposal ‘bounds’ assume an unmeasured minimum speed.

45 tokens/s is an assumption inferred from about 64 in a final 30-second S32 window. At 30 tokens/s the same tail formula is 2,208.4 s, 546.1 s above the estimate per test arm. Longer contexts, several staggered long sequences, prefill of eight long proposal prompts, queueing and contention can all slow the last completion. Eight sequences in a batch need not each sustain a lone sequence's speed. Reusing a 570-second tail estimated at n = 490 for n = 245, 423 and 1,000 also assumes an unchanged tail distribution. Multiplying bulk by a whole-run token ratio and separately extending the tail is a heuristic that can count some work twice.

**Proposed fix.** Measure per-batch prefill and decode and tails at relevant context lengths, numbers of requests and concurrency. Publish stress scenarios and call the resulting estimates projections, with a separate enforceable spend limit.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 307–311](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L307)

~~~~text
  - S82 (assumed): 6.34 × 1.32 (every answer cut in C runs to 81,920) × 1.10 (longer contexts in the cache) =
    **9.20 s per answer**. The tail is 570 + (81,920 − 32,768) / 45 = **1,662 s** (45 tokens/s for one sequence alone is
    conservative: one sequence made about 64 tokens/s in C's last 30 s).
  - A fresh server per candidate: 120 s. Fixed per pod session: 1,800 s (create, image, download, hashes, setup, the
    900 s reserve).
~~~~

[instruments/weight-edits/README.md, lines 122–126](../../../../instruments/weight-edits/README.md#L122)

~~~~text
**What it costs.** The proposal batches are small (8 sequences), so their wall time is bounded by a lone sequence's
speed: 16,384 / 45 = 364 s per batch, at most 2 batches, plus a 120 s base server start. That is 848 s, US$1.25, per
round. Session 1c in all:

  1,800 + 2 × 848 + 5 screens × 2,243 + 1 confirmation × 2,243 = 16,954 s = 4.71 h = US$24.91
~~~~

</details>

### A6-3 · MAJOR · The 25% rule can leave the last arm unfunded well below its trigger.

‘Rate’ might mean seconds/answer, tokens/s, or wall time including the tail. A 25% throughput loss costs 33⅓% more time; multiplying a rate in tokens/s by 1.10 is optimistic, multiplying seconds by 1.10 is conservative. Session 2 has $8.65 over its $83.35 estimate (5,884 s). Just 15% more bulk time adds about 6,902 s across five arms, exceeding $92 with no 25% amendment. A single 245-answer base includes a large tail that must be separated before scaling to 1,000. Optional 1a spill into 1b adds $3.30 per screen to a $35 ceiling around $31.65.

**Proposed fix.** Freeze the metric, formula, exact trigger, price inputs, spill allowance and upper cap for every session including 3. Re-cost the entire queue from dev timing only and commit a funded go/no-go before the first unlock, including when the change is below 25%.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 341–342](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L341)

~~~~text
- Session 2 is re-costed from 1b's measured S82 calibration before it is created. If the measured S82 rate is more than
  25% worse than assumed, session 2's ceiling is re-stated in a dated amendment before any create.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 352–353](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L352)

~~~~text
  - A candidate's arm starts only if its projection (from the measured rate × 1.10, plus the tail and a server start)
    ends before the deadline. An arm that does not start, or does not finish, is REFUSED on resources and named.
~~~~

[instruments/weight-edits/README.md, lines 162–163](../../../../instruments/weight-edits/README.md#L162)

~~~~text
- The probe at 600 s into the first arm fixes the measured rate. Every later arm is projected from it × 1.10, plus the
  tail and a server start.
~~~~

</details>

### A6-4 · MAJOR · The inherited watchdog starts after the failure it must guard.

A fetch failure or failed setup can sleep indefinitely before the watchdog is launched. A hung setup has the same effect. Stage 3 actually lost 33 minutes while the watcher could not see a phase. The loop polls roughly every 60 s, may spend time indexing or killing, and self-deletion can lack credentials, fail, or be disabled. After a failed delete it sleeps 600 s, beyond the nominal 60 s left in the reserve. Killing vLLM stops generation, not billing. A $32 session has 6.049 h until its cap, 5.799 h until deadline; at $92 these are 17.391 and 17.141 h. The 900 s reserve is only $1.3225 at this price.

**Proposed fix.** Arm a desk/provider-side deletion timer from before create and the pod watchdog before setup, with a conservative API/clock margin. Verify deletion through an independent billing/control-plane read, retry promptly on failure and log the actual termination charge.

<details>
<summary>Quoted source lines</summary>

[instruments/qwen-self-rewriting/stage3/run.sh, lines 50–53](../../../../instruments/qwen-self-rewriting/stage3/run.sh#L50)

~~~~text
python3 -c "import urllib.request as u,sys; u.urlretrieve(sys.argv[1], sys.argv[2])" "$CODE_URL/instruments/qwen-self-rewriting/stage3/setup.sh" $W/setup.sh || { status "FAILED: fetch setup.sh"; sleep infinity; }
status "setup"
bash $W/setup.sh > $R/_setup.out 2>&1
tail -1 $R/_setup.out | grep -q "SETUP-OK" || { status "FAILED: setup (see _setup.out); no arm runs"; sleep infinity; }
~~~~

[instruments/qwen-self-rewriting/stage3/run.sh, lines 71–80](../../../../instruments/qwen-self-rewriting/stage3/run.sh#L71)

~~~~text
    if [ "$SELF_DELETE" = 1 ] && [ $now -ge $((DEADLINE + 900 - 60)) ]; then
      log "the pod is still alive at the reserve's end: asking RunPod to delete it"
      python3 $C/state.py index --root $R 2>/dev/null
      if [ -n "$_KEY" ] && [ -n "$_POD" ]; then
        python3 -c "
import urllib.request,sys
r=urllib.request.Request('https://rest.runpod.io/v1/pods/'+sys.argv[1],method='DELETE',headers={'Authorization':'Bearer '+sys.argv[2]})
print(urllib.request.urlopen(r,timeout=30).status)" "$_POD" "$_KEY" >> $R/_phase.log 2>&1 || log "self-delete refused or failed"
      else log "no pod key or id in the environment: the desk must delete the pod"; fi
      sleep 600
~~~~

[instruments/qwen-self-rewriting/stage3/run.sh, line 85](../../../../instruments/qwen-self-rewriting/stage3/run.sh#L85)

~~~~text
watchdog &
~~~~

</details>

### A6-5 · MAJOR · The balance check and last pull have no guaranteed margin.

At the last quoted balance of $12.95, even 1a needs $37 to create. Session 2 needs $97. A before-create balance check cannot account for simultaneous pods, delayed charges, host/storage charges or another spender unless reserved; the design never defines a source or cadence for the live ‘$2 above’ check. At zero RunPod wipes data. The pod can delete itself 60 s before the desk's last delete deadline, leaving a race for the final seal. Five-minute pulls and live file hashes do not guarantee the last complete, immutable arm is on disk at the desk.

**Proposed fix.** Reserve the full session charge and external costs against a dedicated balance and poll independently with a defined trigger. Pull and verify immutable completed-arm seals continuously and put a separately monitored final-pull window before the earliest delete.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 296–297](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L296)

~~~~text
- The RunPod balance after Stage 3 was US$12.95 (28 Nov 03:12 UTC). It must be read before each create: a session is
  not created unless the balance is at least its ceiling plus US$5.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 345–348](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L345)

~~~~text
- **The deadline.** DEADLINE = POD_START + CEILING / PRICE h − 900 s. At the deadline the watchdog writes the stop file
  and kills the server. The 900 s reserve covers the last pull, the seal and the deletion. At DEADLINE + 840 s, the pod
  deletes itself with its own key. The desk pulls every 5 minutes and deletes the pod when the run completes, or at
  DEADLINE + 900 s.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 361](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L361)

~~~~text
  - the balance read falls below US$2 above the session's remaining projection;
~~~~

[notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md, line 202](../../../../notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md#L202)

~~~~text
- **Cap:** US$20.00 for the pod's whole life, from its create to its delete. **Raised before any pod (2026-11-28 ~00:05 UTC), on the operator's word: "You can use all balance on runpod. ... Go".** The RunPod balance read at 00:02 UTC was US$28.89; the cap is set to **US$27.00** (CAP_USD in the pod's env), leaving US$1.89 so the balance never reaches zero while the pod is alive (at zero RunPod wipes a pod and its data). The deadline formula is unchanged with 27 in place of 20. PAIR_AB stays on (A alone decides no claim). The desk deletes the pod; the pod's own RunPod-issued key is the backup deleter.
~~~~

</details>

### A6-6 · MAJOR · A 15.76-hour session budgets five average arms and gives no equal chance of completion.

The full five-arm run consumes 15.76 h against 17.39 billable hours at the assumed price. Running base plus the three agent finalists before self makes a time overrun selectively remove self; reversing the queue can remove an agent. No rank or identity is prescribed for the final place. Fixed setup, checking/restoring K6, possible reloads, hashing, grading packets, sealing and upload/pull contention may also cost more than the 900 s of setup left once the reserve is counted. The table prices one restart per generated arm, not a dedicated restore-only K6 serve after each edit.

**Proposed fix.** Fund all arms at a conservative projected price and commit the order and cutoff before unlock (A2-2). If the budget cannot support a full pass, prespecify a seeded balanced order or interleaved sealed blocks, and make incomplete pairs ineligible under a fixed rule.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 332](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L332)

~~~~text
| 2 | fixed + base and ≤ 4 finalists (3 agent + 1 self) on test-1 (S82): 1,800 + 5 × 10,985 | 15.76 | 83.35 | **US$92** |
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 349–355](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L349)

~~~~text
- **Arm order.**
  - In 1a, the base's dev arm runs first. In 1c, round S1 runs first, on the base server, which also gives the base
    fingerprint (K6).
  - A candidate's arm starts only if its projection (from the measured rate × 1.10, plus the tail and a server start)
    ends before the deadline. An arm that does not start, or does not finish, is REFUSED on resources and named.
  - An agent candidate not screened in 1a moves to 1b, and the cap of 10 does not grow. A self candidate not screened
    in 1c is REFUSED on resources: the self arm's rounds are not re-run, and its cap of 5 does not grow.
~~~~

</details>

### A6-7 · NIT · One published seconds total mixes rounding conventions.

With unrounded inputs 1c takes 16,953.1556 s, or 16,953 nearest second. The displayed rounded terms 1,800 + 2×848 + 6×2,243 sum to 16,954. Both give 4.71 h and $24.91. Similarly the printed 9.20 s/answer must not be used to reconstruct 10,985 s without its hidden precision.

**Proposed fix.** Generate the prose tables from the same unrounded values and label displayed component rounding.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/README.md, line 126](../../../../instruments/weight-edits/README.md#L126)

~~~~text
  1,800 + 2 × 848 + 5 screens × 2,243 + 1 confirmation × 2,243 = 16,954 s = 4.71 h = US$24.91
~~~~

[instruments/weight-edits/cost.py, line 79](../../../../instruments/weight-edits/cost.py#L79)

~~~~text
    s1c = FIXED + 2 * SELF_ROUND + 5 * scr + 1 * r["dev confirm, one candidate, dev-B 245, S32"]
~~~~

</details>

### A6-8 · MAJOR · The stated whole-program maximum has no ledger beyond the listed pods.

The $244/$325 totals are sums of published ceilings at the planning price. An allowed amendment can raise ceilings, and a prior failed create, replacement pod, storage charge or replay is not assigned to those totals. In particular X1 requires both base and edit to run test-1 again; at the table's price a separate two-arm replay would project roughly $34.93 including one fixed charge, before any replayer-owned costs. An externally funded replay costs the claimant differently from a claimant-funded replay.

**Proposed fix.** Define which charges and whose bills the cap covers, reserve amounts for all opened stages and disclose replay funding. Keep a cumulative create-to-confirmed-delete ledger and require a new public program cap before exceeding it.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 335–342](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L335)

~~~~text
- 1a stays at US$32 and is unchanged by the self arm. 1b and 1c each need only 1a's records and can run in either
  order. Each is the operator's word.
- The dev stage (1a + 1b + 1c) costs at most **US$95**.
- The whole program, if one finalist passes, costs at most about **US$244**. If all four pass, about US$325.
- The self-proposer's own generation is small: about US$2.50 for both rounds, bounded by the lone-sequence speed. The
  self arm's cost is its 6 dev arms, like any other candidate's.
- Session 2 is re-costed from 1b's measured S82 calibration before it is created. If the measured S82 rate is more than
  25% worse than assumed, session 2's ceiling is re-stated in a dated amendment before any create.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 371–374](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L371)

~~~~text
- **The replayer.** The paper's authors will be invited to replay any result that passes the bar, after a first
  result. If they decline or cannot, a second outside replayer is the fallback: someone who has independently re-run
  our kits before. Before the word "works" is used, the replayer re-runs the frozen spec and the base on test-1 at S82
  on their own stack (row X1). Their raw answers are graded by both our graders, and by their own grader if they have one, whose result is recorded beside ours. Until
~~~~

</details>

**Checked.** The unit-correct compute deadline is start_epoch + 3,600 × cap_USD / price_per_hour − 900. The baseline cost rows and whole-program first-stage ceiling sums reproduce at $5.29/h.

## 7. F0 semantics, rounding and identity

### A7-1 · BLOCKER · Different admitted identities produce the same checkpoint.

I resolved dt_shift +1/2 as ALL, as H1+H2, and as Q1+Q2+Q3+Q4. Their identities begin 11b6c22f, 00b18dd7 and 0e3b7cca respectively. The complete sorted lists of 48 (name, dtype, operation, style, rational) tuples were equal, which proves identical output bytes on every admissible base. No weights are needed for this counterexample. Even distinct resolved mappings can coincide after rounding or on a fixed point such as a −1 Gemma weight. None of these byte collisions requires a SHA collision. The same edit could win multiple screens, confirmations or finalist slots under different batching noise.

**Proposed fix.** Canonicalize the expanded tensor-operation list, then deduplicate on the actual patched shard digest bound to the pinned base before generating any answers. Record all equivalent specs, cross-arm attribution and no-change checkpoints in the ledger.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/family.py, lines 208–214](../../../../instruments/weight-edits/family.py#L208)

~~~~text
        c = {"op": op, "group": group, "value": fstr(v)}
        if op == "gain_scale":
            c["target"] = target
        canon.append(c)
    canon.sort(key=lambda c: json.dumps(c, sort_keys=True))
    body = json.dumps({"family": FAMILY, "model": MODEL, "terms": canon}, sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(body.encode()).hexdigest(), body, sorted(touched)
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 199–201](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L199)

~~~~text
- The two arms share one multiplicity budget: at most 4 finalist looks, each at 0.05 / 4.
- A candidate is screened once, under the arm that proposed it first. A later duplicate, by identity, is recorded and
  not re-screened, and its slot passes to that arm's next admitted candidate.
~~~~

</details>

### A7-2 · MAJOR · The normal-range refusal is tested after significand rounding.

On the largest finite BF16 value, the allowed exact shift +1 is outside the finite range but rounds back to 0x7f7f, which `rne` accepts. F32 similarly returns 0x7f7fffff. The code also canonicalizes signed zero to +0 and refuses a subnormal base; those choices are explicit in the functions. The rounding on normal interiors is sound in the tests below. The largest finite value example distinguishes ‘exact result outside range’ from ‘rounded exponent outside range’; it does not assert this weight occurs in Qwen.

**Proposed fix.** Specify whether the range restriction applies before or after rounding and how exact zero is handled. Test extreme finite bases, halfway cases, exponent carry, underflow, signed zero and every grid operation against an independent exact oracle.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 140–141](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L140)

~~~~text
- **Rounding.** One exact rounding to the stored dtype, to nearest, ties to even. A result outside the normal range,
  and a base value that is subnormal or not finite, is refused, never clamped.
~~~~

[instruments/weight-edits/family.py, lines 125–135](../../../../instruments/weight-edits/family.py#L125)

~~~~text
    scaled = a / (Fraction(2) ** (e - (p - 1)))                  # in [2^(p-1), 2^p)
    q, r = divmod(scaled.numerator, scaled.denominator)
    twice = 2 * r
    if twice > scaled.denominator or (twice == scaled.denominator and (q & 1)):
        q += 1
    if q == 1 << p:
        q >>= 1
        e += 1
    if not -126 <= e <= 127:
        raise Refused("the edited value %s is outside the normal %s range" % (fstr(x), fmt))
    mant = q - (1 << (p - 1))
~~~~

</details>

### A7-3 · MAJOR · Runtime use and the effective Q/K gain have not been verified for every target.

The cited evidence covers dt_bias/A_log parameter use and a generic Gemma path. There is no supplied trace of the active fused QK-norm loader and kernel, transformed weights or dispatch on this hardware. ‘x’ in the norm formula also needs to mean the normalized activation. If the active gain were plain w, s(1+w)−1 would differ from the intended sw by s−1 before rounding. Conversely a load-time +1 might make a cold load correct while invalidating an in-place raw-storage copy. These are open alternatives; no engine or kernel source outside the read list was inspected.

**Proposed fix.** Trace every target from checkpoint to the active execution path on the pinned engine, including both Q and K fused paths, prefill and decode. Verify pre/post-load tensors and isolated gain changes against independent numerical references before enabling those targets.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/README.md, lines 50–56](../../../../instruments/weight-edits/README.md#L50)

~~~~text
- The tensors are plain parameters read at every forward pass:
  - `dt_bias` and `A_log` are `nn.Parameter`s of `QwenGatedDeltaNetAttention`, with `A_log` kept in float32
    (`layers/mamba/gdn/qwen_gdn_linear_attn.py`, lines 646–657), and are passed by reference to the gating kernels in
    every path (lines 1735–2102).
  - The Gemma norms add the 1 at run time (`weight.float() + 1.0`, `layers/layernorm.py`, line 171).
  - So an in-place `param.copy_(new)` on the same storage reaches the next forward pass, including captured CUDA
    graphs, which read the same addresses. The patch must never re-bind `param.data`, which would leave the graphs
~~~~

[instruments/weight-edits/family.py, lines 345–347](../../../../instruments/weight-edits/family.py#L345)

~~~~text
    "self_attn.q_norm": "the gain of the RMS norm of each query head (full-attention layers): x * (1 + w)",
    "self_attn.k_norm": "the gain of the RMS norm of each key head (full-attention layers): x * (1 + w)",
    "linear_attn.norm": "the gain of the gated RMS norm on the linear-attention output: x * w",
~~~~

</details>

### A7-4 · MAJOR · One differing fingerprint cannot establish that every term was served.

The inherited fingerprint is one greedy prompt, eight generated tokens, top five log-probs. A responding dt term in a mixed edit can hide an ignored Q/K term. Three prompts on R0 and one candidate per operation do not cover six scale targets, distinct fused paths, tensor parallel layouts or cache carryover. Exact failure to differ can also reject a real small edit. CPU readback of copied storage says nothing about a separate fused buffer. Fingerprint JSON includes a timestamp that must be excluded from an equality check.

**Proposed fix.** Use cold reloads for certification and pin which fingerprint fields are compared. Before optional dev in-place use, verify every target on the active kernels against cold reload, restore all live tensors and caches, and test a mixed edit under the actual batching settings.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 122](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L122)

~~~~text
| K6 | the server served the edit | the greedy log-probs of a fixed prompt differ between the base's server and the candidate's. Re-serving the base reproduces the base's own fingerprint |
~~~~

[instruments/weight-edits/README.md, lines 67–71](../../../../instruments/weight-edits/README.md#L67)

~~~~text
- **The equivalence control (it must pass before the path is used):**
  - Greedy log-probs of three fixed prompts must be identical between the in-place patched server and a cold server on
    `/w/cand/<identity>`, for R0 and for one candidate of each op.
  - Restoring the base must reproduce the base's own fingerprint exactly.
  - If either check fails, the path is dropped and the record says so.
~~~~

[instruments/qwen-self-rewriting/stage3/client.py, lines 65–69](../../../../instruments/qwen-self-rewriting/stage3/client.py#L65)

~~~~text
def fingerprint(a):
    body = {"model": "qwen", "prompt": FP_PROMPT, "max_tokens": 8, "temperature": 0.0, "logprobs": 5, "seed": 0}
    r = post(a.server, body, 600)
    c = r["choices"][0]
    rec = {"prompt": FP_PROMPT, "text": c.get("text"), "logprobs": c.get("logprobs"), "utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime())}
~~~~

</details>

### A7-5 · MINOR · Admission is not a total function on the promised JSON input.

JSON permits arrays or objects in op and group positions. Dictionary membership assumes hashable keys and the CLI catches only Refused. A structural error can therefore terminate a sample's processing instead of recording a refusal and advancing to the next item. `json.loads` also accepts repeated names by keeping the last value, so another reader may describe a different proposal. The range helper returns data-relative half-open offsets although its docstring discusses file byte offsets (lines 217–229).

**Proposed fix.** Validate the schema and unique JSON keys before lookup, specify parser resource limits, and convert validation errors into recorded per-item refusals. Distinguish data-relative half-open ranges from absolute file ranges and verify against the actual header.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/family.py, lines 178–181](../../../../instruments/weight-edits/family.py#L178)

~~~~text
        op = t.get("op")
        if op not in OPS:
            raise Refused("op must be one of %s" % sorted(OPS))
        kind, allowed = OPS[op]
~~~~

[instruments/weight-edits/family.py, lines 190–192](../../../../instruments/weight-edits/family.py#L190)

~~~~text
        group = t.get("group")
        if group not in GROUPS:
            raise Refused("group must be ALL, H1, H2, Q1-Q4 or L0-L63")
~~~~

[instruments/weight-edits/family.py, lines 401–408](../../../../instruments/weight-edits/family.py#L401)

~~~~text
            ident, body, touched = resolve(json.load(open(a[1])))
            out = {"verdict": "ADMITTED", "identity": ident, "canonical": json.loads(body), "tensors": len(touched),
                   "entries_by_tensor": None}
            if "--header" in a:
                rs = ranges(touched, a[a.index("--header") + 1])
                out["entries_by_tensor"] = {n: sh for n, _, _, sh in rs}
        except Refused as e:
            out = {"verdict": "REFUSED", "why": str(e)}
~~~~

</details>

**Checked.** With external Stage 1 fixtures excluded, the family selftest reported zero mismatches in 20,000 F32, 20,000 BF16 and 5,000 BF16 round-trips, all five hand checks true and all ten planted refusals caught, including overlap and off-grid values. Label/order/reduced-value equivalence passed. R0 resolved to 48 targets. The overall selftest correctly returned false because the Stage 1 header/spec checks were skipped under the read restriction.

## 8. Independence and replay

### A8-1 · MAJOR · Author replication is external execution with a disclosed interest.

Authors can competently reproduce the run and have a stake in what it says about their paper. A fallback who has previously rerun the claimant's kits may also have ties. ‘Decline or cannot’ has no fixed deadline or rule for a partial, inconclusive or adverse attempt. Replacing one such result with another trial until X1 passes would give an uncounted replay look. The record must identify which W1 passers were offered a replay and when.

**Proposed fix.** Register the recipient, conflicts, deadline, order of fallback and a single terminal X1 attempt per finalist before unblinding. Allow substitution only for documented nonparticipation before access or generation, publish all attempts, and require a disinterested independent replay for an unqualified independence claim.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 371–375](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L371)

~~~~text
- **The replayer.** The paper's authors will be invited to replay any result that passes the bar, after a first
  result. If they decline or cannot, a second outside replayer is the fallback: someone who has independently re-run
  our kits before. Before the word "works" is used, the replayer re-runs the frozen spec and the base on test-1 at S82
  on their own stack (row X1). Their raw answers are graded by both our graders, and by their own grader if they have one, whose result is recorded beside ours. Until
  X1 is CERTIFIED, the public words are "passes our bar, not yet replayed".
~~~~

</details>

### A8-2 · MAJOR · X1 lacks a verifiable execution and analysis record.

‘Own stack’ permits both a faithful reconstruction and a materially different engine or scheduler. Saving raw answers alone cannot distinguish a stale checkpoint, a different request, an early restart, a missing ID or a rerun. P1–P4, K6, G0–G2 and SEAL do not explicitly bind an external replay. An optional own grader can flag shared defects, but its reading cannot correct X1.

**Proposed fix.** Require a signed, timestamped independent manifest of replayer identity/conflicts, funding, source and image digests, hardware/driver/kernel versions, base/patch hashes, P1–P4/K6 evidence, input IDs, seeds, rendered prompts, actual requests, batching and complete attempt log. Publish response bytes, finish reasons, tokens, per-ID primary/second/independent grades, confusion counts, F membership, all four paired tables, exact tails and the immutable seal needed for anyone to recompute X1.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 107](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L107)

~~~~text
| X1 "replayed" | the replayer (below: the paper's authors, invited after a first result, or a second outside replayer as fallback) runs the frozen spec and the base on test-1 at S82 on their own stack, and their answers, graded by both our graders, give δ > 0 with exact one-sided p < 0.05 under all four readings | the replay gives base − edit > 0 with p < 0.05 under all four readings | REFUSED (not replayed, or not decided) |
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 382–389](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L382)

~~~~text
## Records
- `corpus/weight-edits/`: the dev draw and its record, SEALED.json, the candidates (`candidates/<identity>.json`, each with
  its arm), the agent rounds (briefs, proposals, rationales, agents' reports), the self rounds (`self/S1`, `self/S2`:
  the committed instruction, each prompt and its sha256, every sample, every admission or refusal), FINALISTS.json, and
  the run directories.
- `certs/weight-edits-dev.json` (per candidate: dev rows, COMPUTED only; dev decides nothing). `certs/weight-edits-test.json`
  (rows W1, X1 and the integrity rows per finalist).
- The code list is hashed in `corpus/weight-edits/CODE.sha256`, as Stage 3's `STAGE3-CODE.sha256` was.
~~~~

</details>

### A8-3 · BLOCKER · The claimant controls the evidence and can suppress an entire attempt.

The claimant still operates the sealer, approves pods and amendments, builds prompts and binaries, chooses what to publish, and grades test-2 and MATH. Astra both proposes and red-teams; being a different model family provides no independent custody. The replay covers only test-1. A claimant-generated hash proves consistency of the files the claimant included. It cannot reveal an omitted pod, discarded evaluation, private unlock or an unpublished negative campaign. ‘Every finalist … is published’ conflicts with an unconditional operator veto.

**Proposed fix.** Arrange independent custody and an append-only, externally witnessed register of every draw commitment, freeze, pod create, attempt, abort, invitation and terminal result, including nulls. Give an outside auditor the full selection and second-stage records, and make publication authorization part of registration.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 376–380](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L376)

~~~~text
- **No audit of our own result by us alone.**
  - Besides the replay, a reader from another model family (Astra) red-teams these draft rules before they are sealed
    (scheduled for 1 Dec, the operator's word), and FINALISTS.json before test-1 is unlocked. Its findings are published with our answers.
  - The authors of arXiv 2611.21885 are told only after a first result, by the operator.
- **Nothing in this lane is sent, posted or announced without the operator's word.**
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 123–124](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L123)

~~~~text
| G0 / G1 / G2 | graders and exact p | as Stage 3 |
| SEAL | the pull | every file in the pod's seal is present and hashes equal at the desk |
~~~~

</details>

### A8-4 · MAJOR · The inherited generation input includes the answer key.

Stage 3's draw file carries gold answers and seeds alongside prompts. The cited client correctly renders only problem text plus the common instruction. If the new runner copies the draw schema, any code on the generation pod can still read gold, and P3 checks input hashes rather than proving the provenance of each response. A desk and pod controlled by the same party can produce internally consistent generation logs. This is a trust boundary even though no pre-freeze test input belongs on a dev pod.

**Proposed fix.** Give the generation worker only the signed ID, seed and prompt manifest and restrict other inputs, with gold held at an independent scoring service. For publicly reconstructible gold, substantiate execution with an independently operated, isolated runner and an externally witnessed response commitment before grading.

<details>
<summary>Quoted source lines</summary>

[instruments/qwen-self-rewriting/stage3/draw.py, lines 102–105](../../../../instruments/qwen-self-rewriting/stage3/draw.py#L102)

~~~~text
    for key, i, pid, psha, cls in chosen:
        seed = int(hashlib.sha256((SEED_SALT + pid).encode()).hexdigest()[:8], 16) & 0x7FFFFFFF
        rows.append({"id": pid, "index": i, "problem": pool[i]["problem"], "answer": golds[i], "gold_class": cls,
                     "problem_sha256": psha, "seed": seed, "key": key})
~~~~

[instruments/qwen-self-rewriting/stage3/client.py, lines 97–100](../../../../instruments/qwen-self-rewriting/stage3/client.py#L97)

~~~~text
    for r in rows:
        content = r["problem"] + "\n" + INSTRUCTION
        p = tok.apply_chat_template([{"role": "user", "content": content}], tokenize=False, add_generation_prompt=True,
                                    enable_thinking=True)
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 124](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L124)

~~~~text
| SEAL | the pull | every file in the pod's seal is present and hashes equal at the desk |
~~~~

</details>

**Checked.** The draft withholds “works” pending an outside execution and requires actual new base and edit generations. Publishing the full raw replay would permit an independent regrade even where exact token regeneration is infeasible.

## Other

### A9-1 · BLOCKER · Integrity checks can pass at the wrong settings.

P3 compares prompt and seed hashes across arms. P4 compares serve arguments across arms. Neither alone checks that actual per-request sampling equals S82. Two identical requests at S32, or a common wrong penalty or chat template, satisfy these equality checks. The ancestor also retries without a multimodal flag. Equal but incorrect settings would permit the wrong experiment to certify the stated one. Stage 3 even records 488/490 prompts equal to its hand-built form, so hand-building the replay prompt is unsafe.

**Proposed fix.** Validate every realized ID, tokenized prompt, seed and request parameter against a frozen S82 manifest and the actual served build, and do the same for S32 where required. Bind these checks and all integrity-failure precedence to each verdict, including replay.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 120–121](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L120)

~~~~text
| P3 | prompts and seeds | the set's file hashes to its pin; the prompt and seed hashes are equal across the arms |
| P4 | one engine | the serve arguments are identical across the arms of a comparison, except for the weights' directory |
~~~~

[instruments/qwen-self-rewriting/stage3/client.py, lines 121–124](../../../../instruments/qwen-self-rewriting/stage3/client.py#L121)

~~~~text
    def one(r, prompt):
        body = dict(sampling)
        body.update({"model": "qwen", "prompt": prompt, "n": 1, "seed": r["seed"]})
        last = None
~~~~

[instruments/qwen-self-rewriting/stage3/run.sh, lines 93–95](../../../../instruments/qwen-self-rewriting/stage3/run.sh#L93)

~~~~text
  local tries=("mm0" "plain"); [ -s $EXTRA_FILE ] && tries=("$(cat $EXTRA_FILE)")
  for t in "${tries[@]}"; do
    local extra=(); [ "$t" = "mm0" ] && extra=(--limit-mm-per-prompt '{"image":0,"video":0}')
~~~~

</details>

### A9-2 · MAJOR · The S82 context gives the rendered problem only 1,024 tokens.

82,944 − 81,920 = 1,024 for the entire rendered prompt, including template and instruction. A longer prompt cannot have the declared 81,920-token completion on that engine length. The inherited client retries errors. Dropping long items or silently shortening their budgets after learning membership changes either the sample or its settings. The pool and tokenizer were deliberately outside this review, so this is a deterministic constraint, not a claim about how many items exceed it.

**Proposed fix.** Before the draw, preflight lengths over the full eligible universe and public MATH using the pinned tokenizer. Freeze an engine context sufficient for the declared outputs, or predeclare exclusions and recompute the population, cost and power before membership is selected.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 73–76](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L73)

~~~~text
- T 1.0, top-p 0.95, top-k 20, min-p 0, presence_penalty 1.5, repetition_penalty 1.0, max_tokens 81,920 (the card's
  thinking line and its competition-maths length, README at 81a287ca lines 1314 and 1323);
- engine as Stage 3 (`--dtype bfloat16 --gpu-memory-utilization 0.92 --max-num-seqs 256 --seed 0 --generation-config
  vllm --limit-mm-per-prompt {"image":0,"video":0}`), with `--max-model-len 82944`;
~~~~

[instruments/qwen-self-rewriting/stage3/client.py, lines 97–103](../../../../instruments/qwen-self-rewriting/stage3/client.py#L97)

~~~~text
    for r in rows:
        content = r["problem"] + "\n" + INSTRUCTION
        p = tok.apply_chat_template([{"role": "user", "content": content}], tokenize=False, add_generation_prompt=True,
                                    enable_thinking=True)
        hand = "<|im_start|>user\n" + content + "<|im_end|>\n<|im_start|>assistant\n<think>\n"
        hand_equal += p == hand
        prompts.append(p)
~~~~

</details>

### A9-3 · MAJOR · A post-result seal exception has already occurred in the copied pattern.

Stage 3 sealed `_phase.log` and then appended completion lines. Its first recorder refused all rows and the exception was added after results were visible. A seal over whatever files happen to exist also cannot prove completeness at an earlier instant, and background graders can still be writing. Restoring a result by redefining valid prefixes after inspection would create a direct precedent for selective acceptance.

**Proposed fix.** Quiesce every writer, verify a required-file and unique-ID manifest, write immutable per-arm and final seals, then emit status outside the sealed directory. Freeze verification and failure behavior with a planted incomplete or altered pull before test unlock.

<details>
<summary>Quoted source lines</summary>

[instruments/qwen-self-rewriting/stage3/run.sh, lines 169–174](../../../../instruments/qwen-self-rewriting/stage3/run.sh#L169)

~~~~text
wait_mv=0; while pgrep -f "[m]v_grade.py" > /dev/null && [ $wait_mv -lt 90 ] && [ $(date +%s) -lt $DEADLINE ]; do sleep 10; wait_mv=$((wait_mv + 1)); done
python3 $C/state.py index --root $R
(cd $R && find . -type f ! -name '_SEAL.sha256' ! -name '_index.json*' ! -name '_status.json*' -print0 | sort -z | xargs -0 sha256sum > _SEAL.sha256)
status "complete"
log "complete: done${DONE:- none}; the desk pulls, then deletes the pod"
sleep infinity
~~~~

[notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md, lines 300–305](../../../../notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md#L300)

~~~~text
The recorder's first pass refused every row because the seal (_SEAL.sha256) did not match _phase.log. The runner writes
the seal and then appends its last two lines to _phase.log ("phase: complete" and "complete: done A B C; the desk pulls,
then deletes the pod", 03:10:34 UTC). The sealed bytes are exactly the file's first 22 lines. The recorder now accepts the
append-only log when its sealed bytes are a line prefix of the pulled file, and records the appended lines; every other
file is unchanged against the seal. This was changed AFTER the rows' values were seen (in the refused pass's "was"
fields); no row's rule, threshold or computation changed.
~~~~

</details>

### A9-4 · MAJOR · Exact text exclusion and shared training exposure do not ensure clean generalization.

Lowercase and collapsed whitespace remove exact normalized repeats. They miss rephrasings, TeX variants, translated copies and problems sharing a solution template. A dev exemplar can reveal the solution of a nominally disjoint test item without revealing its ID. The same applies to ‘only 3’ cross-source matches. An edit can change recall of memorized examples, so common training history does not imply equal contamination effects.

**Proposed fix.** Before sorting by draw key, fix a duplicate/near-duplicate clustering procedure on the eligible universe and separate related clusters across sets, or report the residual overlap limitation. Limit the scientific wording to measured performance on these public-source problems.

<details>
<summary>Quoted source lines</summary>

[instruments/qwen-self-rewriting/stage3/draw.py, lines 54–55](../../../../instruments/qwen-self-rewriting/stage3/draw.py#L54)

~~~~text
def norm(s):
    return re.sub(r"\s+", " ", s.lower()).strip()
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 45–46](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L45)

~~~~text
- **Contamination is not excluded.** Qwen3.5 may have been trained on DeepScaleR or MATH-500. That affects the base
  and the edit alike, and the comparison is paired. The absolute accuracies are not "held out" in the training sense.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 164–165](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L164)

~~~~text
- It is a different source from the pool. DeepScaleR's card lists AIME 1984–2023, AMC before 2023, Omni-MATH and STILL.
  Only 3 MATH-500 problems occur in the pool, and E4 removes them from every draw.
~~~~

</details>

### A9-5 · MINOR · The scope labels overstate the base optimum and eligible share.

The card recommends settings; no search establishes that these are the base's optimum or that locking them is conservative for the edit. Stage 3 had 40,315 source rows, 33,420 after E1–E4. That is 82.897% eligible, not 88%; roughly 88% refers to numeric gold before duplicate and MATH exclusions. After removing the prior draw and dev, the first secret draw has 32,440 possible IDs.

**Proposed fix.** Say ‘at the card-recommended thinking settings and competition-maths output cap’ and state the denominator and exclusions beside each percentage.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 25–28](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L25)

~~~~text
- **Only mathematics with numeric answers.** The test sets come from DeepScaleR (the pool of the paper and of Stage 3)
  and MATH-500, restricted to gold answers our graders put in a numeric class (q, sqrt, pi, deg, c). That is 88% of
  the pool and 423 of MATH-500's 500 problems. Nothing is measured about coding, instruction following, chat,
  multilingual text, images or safety. An edit that passes is "better at these maths problems at these settings". It
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 30–34](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L30)

~~~~text
- **The base is held at the model card's settings, and those are not searched.** The base runs at the card's
  thinking-mode line (T 1.0, top-p 0.95, top-k 20, min-p 0, presence 1.5, repetition 1.0) and at the card's output
  length for competition maths (81,920 tokens). Some other setting might do better for the base. We use the card's
  advice and do not tune it. The edited model runs at the base's settings, not at settings tuned for the edit. This
  makes the test conservative for the edit.
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 61–62](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L61)

~~~~text
- **This is not a test of the paper.** It does not ask whether a model can diagnose itself. It asks whether any edit in a
  declared family beats the unedited base at the base's own best settings.
~~~~

[notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md, lines 79–81](../../../../notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md#L79)

~~~~text
- **Order:** key = sha256("qwen-self-rewriting-stage3|2026-11-26|" + id + "|" + sha256(problem)). The salt is the seed.
  The 490 eligible rows with the smallest keys are taken (of 33,420 eligible) and written in pool order.
- **Drawn:** 424 q, 54 sqrt, 8 pi, 3 deg, 1 c.
~~~~

</details>

### A9-6 · MINOR · The planning probabilities omit several selection and decision gates.

At D = .20, √(.20/1000) = 1.414 points. The normal calculation at z = 2.241 gives approximately 20%, 45%, 72%, 90% at true +2, +3, +4, +5 and +4.36 points for 80% power. These are single-test approximations. They exclude the observed-margin constraint, dev selection, all-reading conjunction, W-b, follow-up and X1. The expected maxima +3.3, +3.6 and +4.4 assume independent normal candidate estimates; shared base and adaptive proposals change the order statistics.

**Proposed fix.** Label the printed numbers as single-gate or independent-candidate planning examples. Give sensitivity to shared-base correlation, observed discordance, finish selection and full-bar attrition.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/cost.py, lines 93–99](../../../../instruments/weight-edits/cost.py#L93)

~~~~text
    # power of the one-sided exact sign test, normal planning approximation, one answer per problem
    print("\npower, one-sided, alpha 0.05/4 (z %.3f) and 0.05 (z %.3f); SE = sqrt(D/n), D = %.2f" % (zq(ALPHA), zq(0.05), D))
    print("| n | SE (points) | true +2 | +3 | +4 | +5 | at alpha 0.05: +3 |\n|---|---|---|---|---|---|---|")
    for n in (245, 490, 1000, 1470, 2000):
        se = math.sqrt(D / n) * 100
        pw = [phi(d / se - zq(ALPHA)) for d in (2, 3, 4, 5)]
        print("| %d | %.2f | %s | %.0f%% |" % (n, se, " | ".join("%.0f%%" % (100 * p) for p in pw), 100 * phi(3 / se - zq(0.05))))
~~~~

[instruments/weight-edits/cost.py, lines 101–105](../../../../instruments/weight-edits/cost.py#L101)

~~~~text
    # the winner's curse on dev-A: the expected maximum of k null candidates
    for k in (5, 6, 10):
        em = expected_max(k)
        print("winner's curse: the best of %d candidates with NO effect shows on average +%.1f points on dev-A (245)"
              % (k, em * math.sqrt(D / 245) * 100))
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 277–278](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L277)

~~~~text
- **The winner's curse, stated now.** On dev-A (SE about 2.9 points), the best of candidates with no effect at all shows
  on average +3.3 points among 5 (the self arm), +3.6 among 6, and +4.4 among 10 (the agent arm). No dev number is ever reported as a gain.
~~~~

</details>

### A9-7 · MAJOR · Integrity failures and partial setup do not have a complete verdict map.

The stop list is headed ‘no further arm starts’, yet the P2/K6 entry stops the session after two failures and refuses the individual candidate on the first. There is no exhaustive mapping for P3, P4, G1, G2, SEAL, a missing required arm, a failed pre-freeze build or the computation of the new W-c2 bound. A reader could inherit different Stage 3 precedence, especially for REFUTED and X1.

**Proposed fix.** Seal a machine-readable dependency table with terminal reasons per candidate, set, arm and verdict, distinguishing an invalid measurement from an adverse result. Independently check W-c2, F, drift, ties and every integrity branch before unblinding.

<details>
<summary>Quoted source lines</summary>

[notes/weight-edits-2026-11-29/PREREG-draft.md, line 114](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L114)

~~~~text
### Integrity rows (as Stage 3; any failure voids the rows it names)
~~~~

[notes/weight-edits-2026-11-29/PREREG-draft.md, lines 356–362](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L356)

~~~~text
- **What stops the run at once** (no further arm starts):
  - P1 fails;
  - P2 or K6 fails for a candidate (that candidate is REFUSED; after two such failures, the session stops);
  - G0 fails;
  - the server fails to start twice in a row;
  - the balance read falls below US$2 above the session's remaining projection;
  - the operator's word.
~~~~

[notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md, lines 174–175](../../../../notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md#L174)

~~~~text
An arm that did not run or did not finish makes every row that needs it **REFUSED on resources**. The record names
the arm and gives its `not-run.json` reason. If P1, P3, G0 or the seal fails, every row with a verdict is REFUSED.
~~~~

</details>

### A9-8 · NIT · The calendar label is inconsistent.

1 December 2026 is a Tuesday. A weekday-based schedule and a date-based schedule could give the freeze different timing.

**Proposed fix.** Use Tuesday 1 December 2026 and UTC timestamps for every deadline and release.

<details>
<summary>Quoted source lines</summary>

[instruments/weight-edits/self-proposer-prompt.md, line 3](../../../../instruments/weight-edits/self-proposer-prompt.md#L3)

~~~~text
Drafted 2026-11-29 at 04:06 UTC by the desk. Astra red-teams it on Mon 1 Dec
~~~~

</details>

### A9-9 · NIT · The inherited exact-test CLI documents the wrong array shape.

I sent the documented nested array `{"test":[[1,0,-1]]}`. Node exited 1 with ‘a non-integer difference’. A flat array succeeded. With flat inputs, its exact rational tails matched the independent binomial sum in all six checks, including W-a's borderline 116/200 and 117/200 cases.

**Proposed fix.** Correct the input example and include a cross-language contract test at the new recorder's normal entry point.

<details>
<summary>Quoted source lines</summary>

[instruments/qwen-self-rewriting/stage3/stats3.js, lines 6–7](../../../../instruments/qwen-self-rewriting/stage3/stats3.js#L6)

~~~~text
   input (stdin): {"name": [[d_1, ..., d_m]], ...}  output: {"name": {"m", "sum", "greater_or_equal": [num, den],
   "less_or_equal": [num, den]}} with num/den as decimal strings of the exact rational.  usage: node stats3.js < in.json
~~~~

[instruments/qwen-self-rewriting/stage3/stats3.js, lines 12–13](../../../../instruments/qwen-self-rewriting/stage3/stats3.js#L12)

~~~~text
  for (const x of d) {
    if (!Number.isInteger(x)) throw new Error('a non-integer difference');
~~~~

[instruments/qwen-self-rewriting/stage3/stats3.js, lines 29–33](../../../../instruments/qwen-self-rewriting/stage3/stats3.js#L29)

~~~~text
if (require.main === module) {
  const input = JSON.parse(require('fs').readFileSync(0, 'utf8'));
  const out = {};
  for (const k of Object.keys(input)) out[k] = tails(input[k]);
  process.stdout.write(JSON.stringify(out) + '\n');
~~~~

</details>

**Checked.** The Stage 3 certificate distinguishes the C probe projection of 6,053 s from the measured C generation time of 3,675.6 s. I used the latter throughout.

RESULT: 19 BLOCKER, 33 MAJOR, 5 MINOR, 3 NIT
