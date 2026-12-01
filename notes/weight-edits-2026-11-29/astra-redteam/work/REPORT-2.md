# Second red-team reading of the weight-edits rules

**The revised scorer can certify a mathematical regression.** On two planted 1,000-problem sets, the edit gained 20 truly correct answers and lost 40. Both graders reported +2 points, with no measured losses. W1 certified. In one version even the reported uniform floor was −2 points. The token claim has a separate problem: an edit that increases the pool’s total token use can clear both length tests with probability greater than 72% in the finite-pool example below.

**The recorder can also certify an unverified run as its own outside replay.** It returned W1, W2, X1 and X2 CERTIFIED with an empty seal, missing P2/K6 and repeated IDs. On the normal planner-to-recorder path, a newly admitted self edit is skipped as its own duplicate and a successful dev-B confirmation loses its link to the dev-A screen.

This reading covers the 1 December revision, the desk answers and their three verification notes, the named instruments and the earlier report. All dynamic evidence used local Python or Node, with synthetic records under `work/`. I ran the supplied fast answer-rule controls, the recorder’s planted suite with its cache paths pointed at the fixture, `cost.py --exact`, and additional grading, state-transition and numerical checks. The sealed-draw and pod-custody findings use source inspection and synthetic data structures. No real set was opened and no model, GPU or outside replay was run. I repeated the full-size scoring tests with 2,423 distinct subtraction questions, variable numeric golds, the declared per-ID seed formula, and a separately written synthetic replay. Both negative-mathematics examples still certified. The full-size scoring fixtures exercise the decision rules. The deliberately incomplete custody fixture separately tests what the recorder accepts as evidence.

## Round-one dispositions

**17 CLOSED, 40 PARTLY CLOSED, 3 OPEN.** 43 have a remaining gap. The footer counts only entries marked OPEN. CLOSED includes an explicit withdrawal of the disputed claim where that resolves the original issue. New evidence and newly introduced defects are counted separately below.

- **A1-1 · CLOSED** — The effect-size claim now matches the statistic. At 117/200 wins the exact p first crosses .01 and the observed gain is 3.4 points. “a floor on the observed gain” [PREREG-draft.md L173](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L173)
- **A1-2 · CLOSED** — The text limits the interpretation to a conditional delivery check and disclaims a mechanism. A new implementation error changes who enters F (B4-1). “W-b rules out” [PREREG-draft.md L185](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L185)
- **A1-3 · PARTLY CLOSED** — The original two-transition plant no longer gains. Both tie exceptions still permit false mathematical superiority (B1-1, B1-2). “return int(vb in ("CORRECT", "REFUSED")), int(vc == "CORRECT")” [devstats.py L125](../../../../instruments/weight-edits/devstats.py#L125)
- **A1-4 · CLOSED** — The invalid conditional CP bound is retired. The harm veto makes no coverage promise. “W-c2 fails a finalist only when MATH-500 shows a significant loss” [PREREG-draft.md L90](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L90)
- **A1-5 · CLOSED** — The −2-point tolerance is gone and the rules quantify a material loss that can escape the check. “"Works" never means "no loss on MATH-500".” [PREREG-draft.md L92](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L92)
- **A1-6 · PARTLY CLOSED** — Drift uses ternary verdicts by arm and set. Ten disputed verdicts per 1,000 are still admissible, shared errors are invisible, and a failed gate can still produce REFUTED (B8-4). “Fraction(k, len(g)) > DRIFT” [record.py L320](../../../../instruments/weight-edits/record.py#L320)
- **A1-7 · PARTLY CLOSED** — The direction, level and intended precedence are explicit. The synthetic drift record produced REFUTED under both claims (B8-4). “An integrity failure is never read as REFUTED.” [PREREG-draft.md L305](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L305)
- **A1-8 · PARTLY CLOSED** — The narrower replay wording is sound. The program still accepts the claimant’s original directory as its own independent replay (B8-3). “It checks our run, not chance.” [PREREG-draft.md L220](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L220)
- **A1-9 · PARTLY CLOSED** — The shared Bonferroni split controls prespecified directional test-1 nulls under their sign model. It does not cover the broader conjunction or population token savings (B1-4, B1-5). The high-level guarantee requires null hypotheses for which a level-.01 test is necessarily a gate. “P(at least one false CERTIFIED) ≤ 0.05” [PREREG-draft.md L179](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L179)
- **A1-10 · OPEN** — Independent seeds do not imply jointly flippable discordant signs with shared batches or related problems. Twenty discordances sharing one fair sign give all-up probability ½ versus the reported 2⁻²⁰. MATH is a fixed census. “p covers that sampling” [PREREG-draft.md L190](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L190)
- **A2-1 · PARTLY CLOSED** — The prose fixes session-3 qualification. The runner interleaves both sets, and later data can rewrite the recorded qualification (B2-5). “test-2 first, then MATH-500” [PREREG-draft.md L532](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L532)
- **A2-2 · PARTLY CLOSED** — The freeze specifies the queue. The planner compares it to a manifest field supplied alongside the steps and supports neither the prescribed continuation nor a binding order across creates (B2-4, B2-5). “session_2_order” [PREREG-draft.md L516](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L516)
- **A2-3 · PARTLY CLOSED** — An incomplete response list is terminal on paper. Histories are supplied afresh, a completed base can be repeated, and Stage 3’s client still retries transport without an idempotent generation receipt (B2-4). “decides nothing, and that finalist is REFUSED on resources for good” [PREREG-draft.md L193](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L193)
- **A2-4 · PARTLY CLOSED** — Dev-B exposure and empty F are disclosed and within-arm tie rules specified. Cross-arm order and the applied confirmation join still depend on recorder inputs (B2-2, B2-3). “so dev-B is not hidden from round 2” [PREREG-draft.md L72](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L72)
- **A2-5 · CLOSED** — Scientific amendments after the unlock are barred and a later stage gets new sets, a separate budget and disclosure. Changing ceilings can still censor execution (A6-6). “only a session's cost ceiling may” [PREREG-draft.md L7](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L7)
- **A3-1 · CLOSED** — Two independently salted packages and separate passphrases remove the original shared-decryption defect. Release timing is a different issue (B3-1). “pk = rec["packages"][name]” [draw_sets.py L382](../../../../instruments/weight-edits/draw_sets.py#L382)
- **A3-2 · PARTLY CLOSED** — The explicit temporary plaintext path is gone. In-memory tar/decryption does not attest absence from OS swap, crash captures or process snapshots. That stronger disk guarantee is still asserted. “input=tar” [draw_sets.py L324](../../../../instruments/weight-edits/draw_sets.py#L324)
- **A3-3 · OPEN** — R0 is already known by construction. Before the public commitment the operator can choose among draws by public source mix, length or a known reference. A timestamp establishes commitment time, not first draw. “so no redraw could have been chosen to favour an edit.” [PREREG-draft.md L405](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L405)
- **A3-4 · CLOSED** — Seven independent choices from 7,776 words give about 90.5 bits. This closes the stated human-password specification gap if followed. “at least 7 words drawn uniformly from the EFF large wordlist” [PREREG-draft.md L390](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L390)
- **A3-5 · PARTLY CLOSED** — Class counts are withheld and exclusion of test-1 is explicit. Published ciphertext size still constrains aggregate text length at tar-block resolution. Whole-list hashes confirm complete guesses, with no general single-ID oracle. “len(members[name])” [draw_sets.py L272](../../../../instruments/weight-edits/draw_sets.py#L272)
- **A3-6 · PARTLY CLOSED** — The pod checks fetched source files against the supplied digest. The initial launcher runs earlier, the recorder permits a missing frozen hash, and a fresh manifest can supply unrelated data (B2-4, B3-2, B8-1). “differs from CODE.sha256” [setup.sh L41](../../../../instruments/weight-edits/setup.sh#L41)
- **A3-7 · PARTLY CLOSED** — The read policy excludes MATH problems and answers. Its public membership and possible model familiarity persist, and manifest inputs do not enforce the exclusion (B3-2). “In particular no MATH-500” [PREREG-draft.md L442](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L442)
- **A4-1 · PARTLY CLOSED** — R2/R3 catch the original nested and braceless credited answers. Their extracted predictions still neutralize real losses and braceless answers enter F (B1-2, B4-1). “out["verdict"] = "REFUSED"” [answer_rule.py L120](../../../../instruments/weight-edits/answer_rule.py#L120)
- **A4-2 · PARTLY CLOSED** — The literal contiguous-digit plant is refused, and the degree/radical/complex limits are disclosed. A space between digits still gives false CORRECT in both languages (B4-2). “two or more unbraced digits” [PREREG-draft.md L166](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L166)
- **A4-3 · OPEN** — The desk disclosed both differences and retained them. I reproduced Python CORRECT and JS REFUSED for a full-width ７ against 7. “the Python one only” [PREREG-draft.md L114](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L114)
- **A4-4 · PARTLY CLOSED** — R1 catches divergent readings across close markers. A trailing unboxed correction can still reverse the mathematical answer without changing the verdict. “An unboxed retraction written after the last box is not read.” [PREREG-draft.md L116](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L116)
- **A4-5 · PARTLY CLOSED** — R5 covers the pinned grader on its normal path. The front rule is outside its timed region and the packet builder also calls the unguarded grader (B4-3). “clauses += box_clauses(text)” [answer_rule.py L114](../../../../instruments/weight-edits/answer_rule.py#L114)
- **A5-1 · PARTLY CLOSED** — Both arms get the same chance/task language. The first-person framing remains an unmeasured design choice, now disclosed. “the effect” [PREREG-draft.md L84](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L84)
- **A5-2 · PARTLY CLOSED** — A per-term grammar removes the worked two-move skeleton. Fixed alphabetical order, ordered values and formula detail still give unequal prominence. “Each term is one of:” [family.py L418](../../../../instruments/weight-edits/family.py#L418)
- **A5-3 · PARTLY CLOSED** — Draw-key order removes the source-block truncation bias. Wrong-only tails and the length columns still favor particular diagnoses. “sorted(dev_ids, key=lambda i: rows[i]["key"])” [packet.py L181](../../../../instruments/weight-edits/packet.py#L181)
- **A5-4 · PARTLY CLOSED** — Timing and canonical terms still identify R0 as the first edited row. The rules now acknowledge the table as a source of worked examples. “appears as an ordinary row, with its terms.” [self-proposer-prompt.md L70](../../../../instruments/weight-edits/self-proposer-prompt.md#L70)
- **A5-5 · PARTLY CLOSED** — Round-2 commitment fixes the intended precedence independently of session order. The planner now disqualifies a self candidate against itself (B2-1). “any committed agent-arm proposal” [PREREG-draft.md L425](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L425)
- **A5-6 · PARTLY CLOSED** — The contract and funnel are explicit. The unequal text, sample and tooling budgets remain and the request count omits retry attempts (B5-2). “counts at every step” [self-proposer-prompt.md L121](../../../../instruments/weight-edits/self-proposer-prompt.md#L121)
- **A5-7 · PARTLY CLOSED** — The sent prompt and dropped IDs are saved. No per-answer desk gate reconstructs the entitlements or enforces the S2 mismatch rule, especially for W2 (B2-3, B5-1). “"prompt_sha256": sha(chat)” [packet.py L273](../../../../instruments/weight-edits/packet.py#L273)
- **A6-1 · PARTLY CLOSED** — Calibration now separates bulk and tail on paper. The planner still hardcodes the tail and learns only from completed arms (B6-1). “bulk = (wall - tail) / 245” [cost.py L17](../../../../instruments/weight-edits/cost.py#L17)
- **A6-2 · CLOSED** — The prior is now explicitly an estimate, with the Stage 3 concurrency range identified. “estimated at 45 tokens/s per sequence” [cost.py L21](../../../../instruments/weight-edits/cost.py#L21)
- **A6-3 · PARTLY CLOSED** — The 25% trigger is gone. The cost amendment and funding check still use different equations. The planner also hard-caps 1b at four screens despite the stated spill rule (B6-1, B6-3). “Session 2 is re-costed” [PREREG-draft.md L615](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L615)
- **A6-4 · PARTLY CLOSED** — The timer precedes in-script downloads. The bootstrap fetch, missing environment and unbounded delete retry remain outside the guarantee (B6-2). “DEADLINE + 840” [run.sh L69](../../../../instruments/weight-edits/run.sh#L69)
- **A6-5 · PARTLY CLOSED** — Other live pods now enter the create test and checks are every pull. Intervening spends and deletion before verified receipt of the last seal remain possible. “remaining ceilings of every other live pod” [PREREG-draft.md L563](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L563)
- **A6-6 · PARTLY CLOSED** — Funding and priority are declared. A distinct efficiency finalist goes last, estimates can miss, and a replacement funded against the same completed base has no supported record path (B2-4, B6-1). “funds every” [PREREG-draft.md L631](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L631)
- **A6-7 · CLOSED** — The session-1c rounding is corrected. “16,953 s” [README.md L148](../../../../instruments/weight-edits/README.md#L148)
- **A6-8 · CLOSED** — The totals are explicitly sums of ceilings, exclusions and authorization for overruns are named, and every billed create-to-delete charge belongs in the ledger. Reconciliation is operational. “every pod's billed charge” [PREREG-draft.md L611](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L611)
- **A7-1 · PARTLY CLOSED** — Equal-byte edits have a common changed-tensor key and no-ops are recognized. Lifecycle management now confuses running one edit at two stages with screening a duplicate (B2-1). “bytes_key” [apply_family.py L141](../../../../instruments/weight-edits/apply_family.py#L141)
- **A7-2 · PARTLY CLOSED** — The specification resolves the original maximum-plus-one and +0 questions. The two implementations disagree at a different minimum-normal tie (B7-3). “the rounded value” [PREREG-draft.md L329](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L329)
- **A7-3 · CLOSED** — The revised design documents the fused Q/K convention and cold reload only. This closes the source-justification gap in the rules. No live kernel measurement was made in this review. “norm_beta=1.0” [README.md L83](../../../../instruments/weight-edits/README.md#L83)
- **A7-4 · PARTLY CLOSED** — K6 now compares logprobs only and the rules assign term-level evidence to P2. A missing field yields the string “null”, and changed base re-fingerprints do not veto (B8-2). “json.dumps(load(p).get("logprobs"), sort_keys=True)” [plan.py L610](../../../../instruments/weight-edits/plan.py#L610)
- **A7-5 · PARTLY CLOSED** — The public check refuses malformed or duplicate-key inputs. The applier and second reader use ordinary JSON loaders for the same candidate file (B7-1). “resolve(loads_strict” [family.py L442](../../../../instruments/weight-edits/family.py#L442)
- **A8-1 · PARTLY CLOSED** — Fixed priority, 30 days and author disclosure help. Started versus delivered still permits withholding, the default fallback is null, and output has no replayer identity (B8-3). “the first complete run they deliver” [PREREG-draft.md L658](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L658)
- **A8-2 · PARTLY CLOSED** — The record checks exact response-list agreement with its local set, sampling, and part of P3. It accepts the first-party run itself without the required replay evidence (B8-3). “sampling_equals_declared” [record.py L881](../../../../instruments/weight-edits/record.py#L881)
- **A8-3 · PARTLY CLOSED** — The limitation, publication duty and billing reconciliation are explicit. The claimant still controls unlock, can run offline, and selects the evidence supplied to the recorder. “Nothing here proves that we did not look” [PREREG-draft.md L118](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L118)
- **A8-4 · PARTLY CLOSED** — DeepScaleR has a gold-free projection. MATH’s generated file includes gold and there is no per-session schema or input allowlist (B3-2). “"problem": r["problem"], "seed": r["seed"]” [draw_sets.py L260](../../../../instruments/weight-edits/draw_sets.py#L260)
- **A9-1 · PARTLY CLOSED** — Sampling and engine strings have real gates. Wrong response seeds, negative prompt tokens, arbitrary served directories and unverified replay versions still pass (B8-2, B8-3). “checks["seeds_equal_set"]” [record.py L432](../../../../instruments/weight-edits/record.py#L432)
- **A9-2 · CLOSED** — E5 and 2,048 tokens of prompt room apply at both caps, and the client retains one sampling dict per arm. “devstats.prompt_token_bound(problem) > devstats.PROMPT_ROOM” [draw_sets.py L90](../../../../instruments/weight-edits/draw_sets.py#L90)
- **A9-3 · PARTLY CLOSED** — The runner separates mutable status from its final seal and the rules forbid post-result repair. The verifier accepts an empty inventory and missing arm seals (B8-1). “! -name '_SEAL.sha256'” [run.sh L246](../../../../instruments/weight-edits/run.sh#L246)
- **A9-4 · CLOSED** — The text limits the interpretation to these public problems and discloses near-duplicates. This closes the generalization overclaim. “an edit can change how much memorised material is recalled” [PREREG-draft.md L67](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L67)
- **A9-5 · CLOSED** — The claim is scoped to the card’s recommended line. The 88% describes numeric-class coverage, separate from the final draw eligibility. “advice and do not tune it” [PREREG-draft.md L43](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L43)
- **A9-6 · CLOSED** — The power calculation now labels both its gate and its model. The revised refusal-cost interpretation needs separate qualification (B1-3). “W-a alone, exact over a trinomial model” [PREREG-draft.md L49](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L49)
- **A9-7 · PARTLY CLOSED** — There is a precedence table. Missing evidence, grader drift and stale post-G2 publication fields disobey it (B8-1 to B8-5). “An integrity failure is never read as REFUTED.” [PREREG-draft.md L305](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L305)
- **A9-8 · CLOSED** — The date label is corrected. “Tue 1 Dec” [self-proposer-prompt.md L3](../../../../instruments/weight-edits/self-proposer-prompt.md#L3)
- **A9-9 · CLOSED** — The flat-vector interface and known two-tail case are explicit and passed locally. “== py_ge == Fraction(5, 16)” [record.py L156](../../../../instruments/weight-edits/record.py#L156)

## New findings

40 new findings. The counts in RESULT cover this section only. Each quoted line below comes from the revised file, except where the source is explicitly the desk’s answer or its regression fixture.

## 1. The bar, W2 and the meaning of REFUSED

**Checked.** The original round-one gain from alternating one-sided refusals disappeared in the supplied control. Both-REFUSED adds zero directly. At k = 200, the 117th win is the first to clear .01. The observed 2-point floor and the retirement of the conditional CP claim are correctly stated. The observed R rounding uses exact rational arithmetic.

### B1-1 · BLOCKER · Both-REFUSED ties can hide more real losses than W1’s measured gain

I graded stopped, boxed responses against gold 7. Both languages refused both the correct expression `3+4` and the wrong expression `3+5`. Changing a decided wrong edit answer to a refused wrong answer on a base-refused item changes the adverse difference from −1 to 0 without improving the answer. No refused edit directly earns +1. In 1,000 distinct-ID pairs, give the edit 20 genuine gains, 40 of those hidden losses and 940 unchanged answers. The delivered mathematics falls two points, while W-a and W-b both see +2 points, 20 up, 0 down, p = 1/1,048,576. I ran that pattern on both 1,000-row sets, with 10 gains and 20 hidden losses on the 423-row set. The recorder certified W1 and the same-data X1 scoring. The scoring counterexample also holds for an outside execution producing these transitions.

**Proposed fix.** For a mathematical claim, compute the worst-case paired change over unresolved different answers, or resolve them with a frozen independent rule. Otherwise name the scored outcome explicitly and publish the interval of possible mathematical changes.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L132–136](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L132)

~~~~text
by pair: a problem where both arms' answers are REFUSED under that grader is a tie, whatever the predictions; a problem
where both arms' extracted predictions are identical (whitespace removed) is a tie; otherwise an edit's REFUSED counts
wrong and the base's REFUSED counts right. (The operator's decision, 1 Dec, for W1 and W2 alike: a pair with no decided
answer is no evidence either way. The record counts these pairs; a gain or a loss that sits entirely in them is not
seen. No gain can come from a REFUSED answer: an edit's REFUSED is never counted right.) Every test is exact. Every p
~~~~

[devstats.py L119–120](../../../../instruments/weight-edits/devstats.py#L119)

~~~~text
        if vb == "REFUSED" and vc == "REFUSED":
            return 0, 0
~~~~

</details>

### B1-2 · BLOCKER · The identical-prediction exception breaks adverse dominance over the uniform readings

With gold 7, the base’s `\boxed{7}` was CORRECT and the edit’s `\boxed{\boxed{7}+1}` was REFUSED in both languages. Both extracted “7”, although the edit’s outer expression equals 8. The equality shortcut returns a tie rather than the floor’s loss. Using 20 ordinary gains and 40 such losses on 1,000 pairs, the recorder returned W1 CERTIFIED, adverse +2.0, Python floor −2.0, p(adverse) = 2⁻²⁰, with all 1,000 in F. Both graders agreed. The same exception can suppress losses in the W2 checks and wins under the reverse reading.

**Proposed fix.** Tie a one-sided REFUSED only under a frozen equivalence that identifies the entire adjudicated answer and preserves its verdict. Remove the unconditional stripped-prediction shortcut and test dominance pair by pair in both directions.

<details>
<summary>Exact source lines</summary>

[devstats.py L121–127](../../../../instruments/weight-edits/devstats.py#L121)

~~~~text
        sb, sc = _strip(pb), _strip(pc)
        if sb is not None and sb == sc:
            return 0, 0
        if reading == "adverse":
            return int(vb in ("CORRECT", "REFUSED")), int(vc == "CORRECT")
        return int(vb == "CORRECT"), int(vc in ("CORRECT", "REFUSED"))
    return score(vb, reading), score(vc, reading)
~~~~

[RED-TEAM-ANSWERS.md L98–101](../../../../notes/weight-edits-2026-11-29/RED-TEAM-ANSWERS.md#L98)

~~~~text
extracted the same prediction ties, because its truth is the same in both arms. It still closes A1-3: no gain can come
from a REFUSED answer, since an edit's REFUSED is never counted right. In the counterexample, every pair (base REFUSED
against edit right, base wrong against edit REFUSED) becomes a tie, so it shows no gain at all. Every pair's difference
is still at most its value under any uniform reading, so a pass implies a pass under all four. Why the both-REFUSED tie:
~~~~

</details>

### B1-3 · MAJOR · The quoted refusal cost is not an identified penalty on true accuracy

The formula counts base-only refusals. Without the equal-prediction exception that is the exact floor-minus-adverse gap, even when the base’s refused answers are truly wrong. It is not generally the difference from mathematical truth. With the shortcut, base CORRECT → edit REFUSED with the same extracted prediction has b′ = 0, floor difference −1 and adverse difference 0. Both-refused pairs can conceal either sign. The 1.2–4.5 points and power tables require a model for the joint transitions. S32 dev does not identify that model at S82.

**Proposed fix.** Label the arithmetic as sensitivity to an assumed adverse-score shift and concordance. Publish observed transition counts, directional equal-prediction ties and the actual floor-minus-adverse gap on each set.

<details>
<summary>Exact source lines</summary>

[cost.py L23–26](../../../../instruments/weight-edits/cost.py#L23)

~~~~text
  the undecided-answer cost b' of the adverse reading (both-REFUSED pairs tie; the operator's decision of 1 Dec):
  b' = (the base's REFUSED share) x (1 - the share of those pairs where the edit is REFUSED too). The base's share at the
  card's settings is MEASURED (Stage 3 arm C: 40 of 490, 8.16%); the second share is NOT measured at these settings
  (0.85 in Stage 3's A-B pair at the paper's settings, 0.45 in C-A), so b' = 1.2 to 4.5 points; session 1a measures it
~~~~

[PREREG-draft.md L51–55](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L51)

~~~~text
  below): a pair where only one arm's answer is REFUSED counts against the edit. That costs an edit that changes nothing
  about b' = (the base's REFUSED share) × (1 − the share of those pairs where the edit's answer is REFUSED too). At the
  card's settings the base's REFUSED share is 8.2% (Stage 3 arm C, 40 of 490, mostly multi-part answers); the second
  share is unmeasured there (0.45 to 0.85 in Stage 3's two cases), so b' is about 1.2 to 4.5 points. With that cost a
  real gain of 3 points passes W-a about 13% to 0% of the time, and 80% power needs about +5.8 to +9.1 points. On Stage
~~~~

[devstats.py L119–126](../../../../instruments/weight-edits/devstats.py#L119)

~~~~text
        if vb == "REFUSED" and vc == "REFUSED":
            return 0, 0
        sb, sc = _strip(pb), _strip(pc)
        if sb is not None and sb == sc:
            return 0, 0
        if reading == "adverse":
            return int(vb in ("CORRECT", "REFUSED")), int(vc == "CORRECT")
        return int(vb == "CORRECT"), int(vc in ("CORRECT", "REFUSED"))
~~~~

</details>

### B1-4 · BLOCKER · The sign-test error budget does not cover a saving in total or mean tokens

Use the 32,411 eligible rows after dev. The base always uses 100 tokens. The edit uses 89 on all but five rows and hits 81,920 on those five. Its pool mean is 101.624, higher than the base. The probability a 1,000-row draw misses all five is 0.85495. The probability both disjoint draws miss them is C(30,411,5)/C(32,411,5) = 0.72725. Then R = .89 and all 1,000 pairs are shorter on each draw, while fixed-item replay can reproduce the same 11% saving. Equal accuracy clears every harm veto. This example satisfies the observed-floor disclaimer and still violates a .01 claim about population mean length. Estimates from one simulated tail distribution do not bound this example. In the other direction, a majority of tiny increases can trigger “longer” even when total tokens fall.

**Proposed fix.** Tie the inferential claim to the parameter actually tested. Report the ratio explicitly as an observation on test-1, or preregister uncertainty for the paired mean/ratio under a design that handles bounded heavy tails. Use “longer on more problems” for a sign-only refutation.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L178–181](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L178)

~~~~text
  to 4 W1 looks (3 agent, 1 self) and 1 W2 look (the efficiency finalist, below), each at 0.05 / 5 = 0.01. W-a, W-b and
  E-b are tested at 0.01, so a look's false pass has probability ≤ 0.01, and P(at least one false CERTIFIED) ≤ 0.05
  (Bonferroni). W-c1, W-c2, E-a, E-d and E-e re-test a claim on fresh problems or check for harm: they can only remove
  passes. The level 0.01 is fixed even if fewer than 5 looks reach the test, and an unused look's level is never moved
~~~~

[PREREG-draft.md L238](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L238)

~~~~text
| **E-b** | fewer tokens on test-1 | on test-1 at S82: the exact one-sided sign test over the problems whose lengths differ, P(Bin(k, ½) ≥ n_shorter) computed as G2, is **< 0.05 / 5 = 0.01**, AND the length ratio R = Σ length(edit) / Σ length(base) over all 1,000 problems is **≤ 0.90** |
~~~~

[PREREG-draft.md L249–251](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L249)

~~~~text
- **Why totals.** Totals are what an operator of the model pays for, and they include the cut answers at the limit, so
  an edit that is shorter on most problems but runs more answers into the limit does not pass on the sign test alone.
  The median of the per-problem ratio is COMPUTED beside it.
~~~~

</details>

### B1-5 · MAJOR · W2 can pass all three accuracy checks with deterministic losses on each set

Four decided losses, zero wins and otherwise ties on each of test-1, test-2 and MATH give one-sided harm p = 1/16 = .0625 each. A 20% shorter edit passes E-a, the accuracy part of E-d and E-e despite losing on all three. This is a correct execution of a harm-detection rule. Neither the W2 title “as accurate” nor inclusion in a familywise guarantee establishes non-inferiority. The revised public sentence “no significant loss” is supportable if it names the checks.

**Proposed fix.** Use the latter wording alone for the verdict, title, prompt rationale and freeze, and state the observed accuracy changes and intervals beside the token ratio. Retain “as accurate” only with a prespecified non-inferiority estimand and test.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L96–99](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L96)

~~~~text
- **"No significant loss" is not "as accurate".** W2's accuracy conditions are checks for harm. At n = 1,000 a real loss
  of 2 points passes the test-1 check about 54–62% of the time, before the cost of undecided answers below. A bound of
  2 points on the loss would need, for 80% power, about 3,100 problems at level 0.05 and about 5,000 at 0.01. No public
  sentence says "as accurate" without "no significant loss of accuracy" beside it.
~~~~

[PREREG-draft.md L237](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L237)

~~~~text
| **E-a** | no significant loss of accuracy on test-1 | the base does not beat the edit on test-1 at S82: it fails iff base − edit > 0 with exact one-sided p (P(Bin(k, ½) ≥ n_down), computed as G2) **< 0.05**, under the adverse reading of either grader. δ, both arms' counts and the floor reading are COMPUTED |
~~~~

[PREREG-draft.md L265](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L265)

~~~~text
| W2 "as accurate, shorter" | E-a, E-b, E-c, E-d and E-e all pass | on test-1, the base is shorter (exact sign test, base shorter, p < 0.005), or the base beats the edit under the reverse adverse reading of both graders (p < 0.005). The record says which. Each half is at 0.005, so the row's false REFUTED ≤ 0.01 | REFUSED, with the first condition that failed named |
~~~~

</details>

### B1-6 · MAJOR · Length validation can accept unexplained completions or crash before returning REFUSED

A positive count with finish “error” passed token_ok. A stopped zero count failed even though the written bound gives no positive minimum. A string count paired with an integer threw TypeError in length_reading after checks was already false. One cap-length stop and one cap-length cut tie numerically despite the prose saying one cut makes that side longer. E-c checks test-1 counts, E-d checks test-2, and E-e ignores MATH count validity. The byte comparison has no bearing on whether server usage belongs to this response. A planted MATH record with zero counts returned counts_valid=false and W2 CERTIFIED.

**Proposed fix.** Freeze an explicit per-set schema, valid finish reasons, zero/EOS policy and equal-at-cap rule. Validate types and completeness before any arithmetic and return a scoped resource refusal on invalid records.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L230–233](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L230)

~~~~text
**Length** is the engine's completion-token count of an answer, thinking included, as the response records it. A cut
answer (finish `length`) counts 81,920. A pair of answers is a tie for length when the counts are equal, which includes
two cut answers. When only the edit's answer is cut, the edit is longer; when only the base's is, the edit is shorter.
Each case is decided by the counts alone.
~~~~

[devstats.py L147–163](../../../../instruments/weight-edits/devstats.py#L147)

~~~~text
def token_ok(x, cap):
    t = x.get("tokens")
    return isinstance(t, int) and not isinstance(t, bool) and 1 <= t <= cap and (x.get("finish") != "length" or t == cap)


def length_reading(gb, gc, ids, cap, field="tokens"):
    """the length test's numbers on ids: signs (+1 the edit shorter), sums, R, the median per-problem ratio, R on the
    problems both answer correctly (Python) and on F, cut shares, and whether every count passes the token check"""
    checks = all(token_ok(gb[i], cap) and token_ok(gc[i], cap) for i in ids) if field == "tokens" else True
    signs, sb, sc, ratios = [], 0, 0, []
    for i in ids:
        lb, lc = gb[i][field] or 0, gc[i][field] or 0
        signs.append(1 if lc < lb else -1 if lc > lb else 0)
        sb += lb
        sc += lc
        if lb:
            ratios.append(Fraction(lc, lb))
~~~~

[record.py L809–811](../../../../instruments/weight-edits/record.py#L809)

~~~~text
            wm = cmp_.get("math500")
            c2["E-e"] = ({"passed": not harm(wm), "harm": harm(wm), "ways": show(wm)} if wm else
                         {"passed": False, "why": "not run or not complete: MATH-500 (session 3)"})
~~~~

</details>

### B1-7 · MAJOR · X2 has two unadjusted routes to REFUTED and a smaller replay target

W2 divides .01 between its two negative tails. X2 rejects if either of two .05 tests fires: with independent false positives each near .05 the union approaches .0975, and the general bound is .10. Also, X2 only needs R < 1. A test-1 saving of 20% can be announced alongside a replay saving of 0.1% if enough pairs shortened. The percentage comes entirely from the first run.

**Proposed fix.** State the X2 family and level for the two negative conclusions, splitting alpha if a single .05 refutation is intended. Publish the replay’s R, paired counts and uncertainty beside the original percentage, and distinguish directional from magnitude replication.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L265–266](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L265)

~~~~text
| W2 "as accurate, shorter" | E-a, E-b, E-c, E-d and E-e all pass | on test-1, the base is shorter (exact sign test, base shorter, p < 0.005), or the base beats the edit under the reverse adverse reading of both graders (p < 0.005). The record says which. Each half is at 0.005, so the row's false REFUTED ≤ 0.01 | REFUSED, with the first condition that failed named |
| X2 "replayed" | the replayer (X1's order and integrity checks) runs the frozen spec and the base on test-1 at S82 on their own stack, and their answers give n_shorter > n_longer with exact one-sided p < 0.05 and R < 1, and E-a's check passes on them under both graders | their answers give the base shorter with p < 0.05, or the base more accurate under the reverse adverse reading of both graders with p < 0.05 | REFUSED (not replayed, or not decided) |
~~~~

[record.py L911–914](../../../../instruments/weight-edits/record.py#L911)

~~~~text
    t, b = lengths(gb, gc, ids, CAP82, vecs, lab + "|replay2-len", all_ways)
    ok = t["counts_valid"] and t["shorter"] > t["longer"] and t["p_shorter"] < ALPHA and t["R"] < 1 and not harm(wx)
    bad = t["counts_valid"] and ((t["longer"] > t["shorter"] and t["p_longer"] < ALPHA) or reverse_beats(wx, ALPHA))
    return {"verdict": "CERTIFIED" if ok else "REFUTED" if bad else "REFUSED", "lengths": show_len(t), "ways": show(wx)}
~~~~

[PREREG-draft.md L270–274](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L270)

~~~~text
**Words in public for W2:**
- W2 CERTIFIED and X2 not yet: "N% fewer tokens per answer, with no significant loss of accuracy, at these settings;
  not yet replayed". N = ⌊100 × (1 − R)⌋ on test-1, rounded down, never up.
- Both CERTIFIED: "N% fewer tokens per answer, with no significant loss of accuracy", with the settings, the model and
  the gaps in the same sentence, and who replayed it.
~~~~

</details>

### B1-8 · BLOCKER · A plausible token count is sufficient evidence for an invented W2 saving

A completion count is an integer supplied by the response record. The two independent p computations consume signs derived from that same field. In a 20-ID all-correct fixture I used identical text with completion counts 100 and 80 on every ID. Both W2 and X2 certified, R(tokens) = 4/5, R(bytes) = 1, p(shorter) = 2⁻²⁰. Hidden special tokens can legitimately differ, so bytes alone cannot settle the discrepancy. Nothing in E-c authenticates the emitted token sequence or reconciles total usage with an independent generation receipt. A checked hash of a claimant-supplied count authenticates the file, not the measurement.

**Proposed fix.** Commit per-response completion token IDs or independently witnessed engine usage, with a precise stop/special-token convention. Recount a frozen sample or every output and make unexplained discrepancies an integrity refusal.

<details>
<summary>Exact source lines</summary>

[devstats.py L147–155](../../../../instruments/weight-edits/devstats.py#L147)

~~~~text
def token_ok(x, cap):
    t = x.get("tokens")
    return isinstance(t, int) and not isinstance(t, bool) and 1 <= t <= cap and (x.get("finish") != "length" or t == cap)


def length_reading(gb, gc, ids, cap, field="tokens"):
    """the length test's numbers on ids: signs (+1 the edit shorter), sums, R, the median per-problem ratio, R on the
    problems both answer correctly (Python) and on F, cut shares, and whether every count passes the token check"""
    checks = all(token_ok(gb[i], cap) and token_ok(gc[i], cap) for i in ids) if field == "tokens" else True
~~~~

[record.py L793–800](../../../../instruments/weight-edits/record.py#L793)

~~~~text
                t = l1[0]
                c2["E-b"] = {"passed": t["counts_valid"] and t["p_shorter"] < ALPHA_LOOK and t["R"] is not None
                             and t["R"] <= RATIO_FLOOR, "lengths": show_len(t),
                             "why": None if t["counts_valid"] else "a token count fails the check: the arm is incomplete "
                                                                   "for E-b (REFUSED on resources)"}
            c2["E-c"] = {"passed": G0["passed"] and not drifted and w1w is not None and not harm(w1w) and
                         l1 is not None and l1[0]["counts_valid"], "G0": G0, "G1_grader_drift": dr,
                         "bytes_reading": show_len(l1[1]) if l1 else None}
~~~~

[record.py L911–914](../../../../instruments/weight-edits/record.py#L911)

~~~~text
    t, b = lengths(gb, gc, ids, CAP82, vecs, lab + "|replay2-len", all_ways)
    ok = t["counts_valid"] and t["shorter"] > t["longer"] and t["p_shorter"] < ALPHA and t["R"] < 1 and not harm(wx)
    bad = t["counts_valid"] and ((t["longer"] > t["shorter"] and t["p_longer"] < ALPHA) or reverse_beats(wx, ALPHA))
    return {"verdict": "CERTIFIED" if ok else "REFUTED" if bad else "REFUSED", "lengths": show_len(t), "ways": show(wx)}
~~~~

[PREREG-draft.md L239](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L239)

~~~~text
| **E-c** | two graders, one count | E-a holds under both graders, with W-d's G0 and its drift rule (the graders' three-valued verdicts differ on more than 1% of one arm's answers on one set: REFUSED for grader drift). Every response carries an integer length of at most 81,920, and a cut response carries exactly 81,920; otherwise the arm is incomplete for E-b. E-b read on the UTF-8 bytes of each answer's text is COMPUTED beside it |
~~~~

</details>

## 2. Multiplicity, selection and the freeze

**Checked.** Five prespecified directional test-1 looks at .01 use at most .05 under their respective nulls, even with a shared base and dependent finalists. The 3+1 W1 slots and a single shared W2 slot need no separate arm-level adjustment. Testing both claims on one frozen edit spends two looks and needs only one pair of generations. Unequal proposal counts affect opportunity, not this Bonferroni inequality. The exact efficiency thresholds and minimum-ratio ranking in devstats.py agree with the rule given valid inputs and a fixed order.

### B2-1 · MAJOR · An admitted self proposal is rejected as a duplicate of itself

I passed a newly admitted S1 slot through the real self_done and built events. The recorded reason was “its effect_key equals that of self-S1-aaaaaaaaaaaa”, its own label. Each queued self screen has already been appended to seen. The runner returns before inference. Prior screened entries and proposed-only entries are also globally merged, so a finalist can be skipped on test if its dev keys are carried forward. This can eliminate the whole self arm and bias the W2 pool before any test look.

**Proposed fix.** Separate reservations from completed screens, attach an owner and stage, and apply duplicate screening only across distinct proposals. Require confirm/test builds to match their own earlier bytes. Exercise admission through completed dev screen and later test in one fixture.

<details>
<summary>Exact source lines</summary>

[plan.py L578–586](../../../../instruments/weight-edits/plan.py#L578)

~~~~text
            labx = "self-%s-%s" % (step["round"], s["identity"][:12])
            new.append({"type": "arm", "label": labx, "weights": "candidate", "candidate": s["file"], "identity": s["identity"],
                        "sets": ["dev-A"], "settings": "S32", "arm_of": "self", "round": step["round"]})
            labs.append(labx)
            st["seen"].append({"label": labx, "arm": "self", "identity": s["identity"], "effect_key": s["effect_key"],
                               "bytes_key": s.get("bytes_key")})
        st.setdefault("self_round_labels", {})[step["round"]] = labs
        _finish(st, now)
        st["queue"][0:0] = new
~~~~

[plan.py L495–508](../../../../instruments/weight-edits/plan.py#L495)

~~~~text
        dup = None
        if not step.get("confirms"):
            for x in st["seen"]:
                for k in ("effect_key", "bytes_key", "edited_shard_sha256"):
                    if x.get(k) and x.get(k) == keys[k]:
                        dup = (x, k)
                        break
                if dup:
                    break
        st["arms"].setdefault(lab, {}).update(keys)
        if dup:
            write_outcome(st, lab, {"status": "duplicate", "verdict": "not screened (a duplicate)", "why":
                                    "its %s equals that of %s" % (dup[1], dup[0].get("label") or dup[0].get("identity")),
                                    "keys": keys}, now)
~~~~

[run.sh L157–159](../../../../instruments/weight-edits/run.sh#L157)

~~~~text
    cp "$cand" $d/candidate.json
    out=$(report --event built --build-s $(( $(date +%s) - t0 )))
    if [ "$(jget "$out" duplicate)" = true ]; then rm -rf $dir; return; fi
~~~~

</details>

### B2-2 · MAJOR · The recorder splits a finalist’s dev-A and dev-B results into different candidates

The planner stores confirms in the step. The recorder looks for it on the outer arm object. Synthetic planner-shaped arms “agent-1” and “agent-1-B” each beat their base on every item. The desk chose agent-1 for confirmation, listed two separate candidates, produced no W1 finalist and chose agent-1 for W2. An ordinary successful confirmation cannot form its required joint score.

**Proposed fix.** Join the confirmation through step.confirms and the verified candidate identity/bytes. Use planner-generated state directly in a dev-to-freeze integration test.

<details>
<summary>Exact source lines</summary>

[plan.py L349–351](../../../../instruments/weight-edits/plan.py#L349)

~~~~text
    new = [{"type": "arm", "label": lab + "-B", "weights": "candidate", "candidate": by[lab]["candidate"],
            "identity": by[lab].get("identity"), "sets": [step["set"]], "settings": step["settings"],
            "arm_of": step.get("arm_of"), "confirms": lab} for lab in chosen]
~~~~

[plan.py L464–466](../../../../instruments/weight-edits/plan.py#L464)

~~~~text
                write_outcome(st, step["label"], {"status": "started", "projected_s": round(proj), "step": {
                    k: v for k, v in step.items() if not k.startswith("_")}, "order": st["order"],
                    "candidate": step.get("candidate"), "identity": step.get("identity"), "arm_of": step.get("arm_of")}, now)
~~~~

[record.py L504–506](../../../../instruments/weight-edits/record.py#L504)

~~~~text
            key = a.get("confirms") or label
            ent = arms.setdefault(key, {"label": key, "session": kind, "arm": step.get("arm_of"), "outcomes": {},
                                        "order": (si, a.get("order", 0))})
~~~~

[record.py L550–552](../../../../instruments/weight-edits/record.py#L550)

~~~~text
        if "dev-A" in e.get("delta", {}) and "dev-B" in e.get("delta", {}):
            na, nb = len(sets["dev-A"][0]), len(sets["dev-B"][0])
            e["delta_AB"] = (e["delta"]["dev-A"] * na + e["delta"]["dev-B"] * nb) / (na + nb)
~~~~

</details>

### B2-3 · MAJOR · Invalid dev evidence can pick the efficiency finalist and the wrong confirmation

Eligibility uses complete paired observations and valid counts. G0, G2, P1–P4, K6, seals and pod/desk agreement are recorded separately. An unchosen candidate with dev-B data can enter the finalist list, since the ranker is not restricted to chosen. The recorder has no per-answer S2 packet comparison. Even under the written remedy an S2 candidate fed wrong results can still take the W2 slot, which needs no dev-B. The efficiency tie-break is (caller-supplied run index, arm order), so reversing the 1b and 1c arguments can reverse a cross-arm tie. Omitted runs and a later overwritten base can also change the pool.

**Proposed fix.** Accept one complete, frozen manifest of eligible screens, base records and a unique cross-arm order. Require all selection-relevant integrity and packet checks, restrict confirmations to the recomputed list, and apply the S2 mismatch rule to both finalist routes.

<details>
<summary>Exact source lines</summary>

[record.py L548–549](../../../../instruments/weight-edits/record.py#L548)

~~~~text
            if s == "dev-A":
                e["eff"] = {"delta_adverse": adv["delta"], "ratio": lt["R"], "complete": lt["counts_valid"]}
~~~~

[record.py L560–568](../../../../instruments/weight-edits/record.py#L560)

~~~~text
        chosen, table = devstats.rank_confirm(ent, n_conf)
        fin = devstats.finalists([{"label": l, "order": e["order"], "delta_B": e["delta"]["dev-B"], "delta_AB": e["delta_AB"]}
                                  for l, e in arms.items() if e.get("arm") == arm_of and "delta_AB" in e], n_fin)
        pod = None
        for run in runs:
            x = jload(os.path.join(run, "_select-%s.json" % arm_of))
            if x:
                pod = x.get("chosen")
        choices[arm_of] = {"confirm_desk": chosen, "confirm_pod": pod, "pod_equals_desk": pod == chosen if pod is not None else None,
~~~~

[record.py L574–593](../../../../instruments/weight-edits/record.py#L574)

~~~~text
    eff_entries = [{"label": l, "order": e["order"], "complete": e["eff"]["complete"],
                    "delta_adverse": e["eff"]["delta_adverse"], "ratio": e["eff"]["ratio"]}
                   for l, e in arms.items() if e.get("eff")]
    eff, eff_table = devstats.efficiency_pick(eff_entries)
    choices["efficiency"] = {"finalist": eff, "arm": arms[eff]["arm"] if eff else None,
                             "table": [dict(t, order=list(t["order"]) if isinstance(t["order"], tuple) else t["order"])
                                       for t in eff_table],
                             "rule": "eligible iff dev-A complete, Python adverse delta >= -5/245 and dev-A length ratio <= "
                                     "93/100 (S32, a cut answer counts 32,768); the lowest ratio, ties by screening order"}
    eq = {}
    for l, e in arms.items():
        for k in ("effect_key", "bytes_key"):
            if e.get(k):
                eq.setdefault((k, e[k]), []).append(l)
    rec = {"what": "the dev rows of the weight-edits lane: COMPUTED only; dev decides nothing, and no dev number is a gain",
           "generated_utc": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), "seconds": round(time.time() - t0, 1),
           "versions": versions(), "rules": "notes/weight-edits-2026-11-29/PREREG-draft.md",
           "sets": {s: sha_file(set_path(s)) for s in sets}, "integrity_effect": INTEGRITY_EFFECT,
           "G0": graders_selftest(), "G2": g2_check(all_ways, js), "sessions": sessions, "candidates": rows,
           "choices": choices, "equivalent": [{"key": k, "value": v, "labels": ls} for (k, v), ls in eq.items() if len(ls) > 1],
~~~~

[PREREG-draft.md L505–507](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L505)

~~~~text
  - If the pod's verdicts differ from the desk's `grade3.py` verdicts on any answer, the S2 prompt was built from a
    wrong packet: S2's candidates are recorded and stay screened, but none of them can be the self arm's dev-B
    candidate (it is chosen among S1's), and the record says why.
~~~~

</details>

### B2-4 · BLOCKER · Five looks and one base are declarations rather than enforced limits

The planner compares candidate identities to an order supplied by the same manifest, and uses its optional started list as history. check_manifest accepted a session-2 queue of base, finalist, then a second base on test-1 (no errors). With a hash-pinned synthetic generation file, plan.init also marked this queue funded. The recorder reads each finalist’s looks from the input, defaults missing/empty looks to W1, and enforces neither the 3+1 W1 allocation nor the single W2 slot. Its own passing fixture supplies two W2 looks. Thus one shared .01 threshold can be used more times than registered. A repeated base can also be chosen before any finalist if a completed first base is deemed replaceable.

**Proposed fix.** Validate against the timestamped freeze and an append-only cross-session start ledger. Require unique labels, identities and effects, exact per-claim caps, one immutable first completed base, and a predeclared terminal disposition for every started arm.

<details>
<summary>Exact source lines</summary>

[plan.py L201–213](../../../../instruments/weight-edits/plan.py#L201)

~~~~text
        sets = ["test-1"] if k == "2" else ["test-2", "math500"]
        if not is_base(first, sets, "S82"):
            bad.append("session %s starts with the base on %s at S82" % (k, "+".join(sets)))
        if len(cands) > CAPS["finalists"] or any(c["sets"] != sets or c["settings"] != "S82" for c in cands):
            bad.append("session %s runs at most 5 finalist arms on %s at S82" % (k, "+".join(sets)))
        if any(s["type"] != "arm" for s in steps):
            bad.append("session %s holds arms only" % k)
        fl = m.get("finalists_order")
        if not fl or [c.get("identity") for c in cands] != fl[:len(cands)] or (k == "2" and len(cands) != len(fl)):
            bad.append("session %s's candidate arms follow FINALISTS.json's order exactly (finalists_order)" % k)
        started = {(x.get("identity"), x.get("set")) for x in m.get("started", [])}
        if any((c.get("identity"), st_) in started for c in cands for st_ in c["sets"]):
            bad.append("once means once: an arm that started before is never re-run")
~~~~

[record.py L679–682](../../../../instruments/weight-edits/record.py#L679)

~~~~text
    for f in F["finalists"]:
        lab = f["label"]
        looks = f.get("looks") or ["W1"]
        res = {"label": lab, "arm": f["arm"], "identity": f["identity"], "looks": looks, "conditions": {}, "integrity": {},
~~~~

[selftest.py L707–710](../../../../instruments/weight-edits/selftest.py#L707)

~~~~text
        json.dump({"finalists": [{"label": "lean", "arm": "agent", "identity": "l", "effect_key": "l", "canonical": {},
                                  "looks": ["W1", "W2"]},
                                 {"label": "long", "arm": "self", "identity": "m", "effect_key": "m", "canonical": {},
                                  "looks": ["W2"]}]}, open(fp8, "w"))
~~~~

[PREREG-draft.md L191–195](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L191)

~~~~text
- **The base runs once per set** (test-1, test-2, MATH-500), and every finalist is paired against that one base arm.
- **Once means once.** No test arm is re-run. A finalist's arm that started and did not finish keeps its answers,
  decides nothing, and that finalist is REFUSED on resources for good. A finalist whose arm never started runs in a
  later session against the same base arm. The base's arm may be re-run only before any finalist's arm on that set
  has started. An arm is complete only if its answers' ids are exactly the set's ids, each once.
~~~~

</details>

### B2-5 · BLOCKER · Later sets can rewrite the test-1 advancement list, and continuation cannot preserve its base

The preliminary list uses W-d/E-c. Rebuilding it with --run3 includes later drift in those gates and session-3 failures in bad_integ. A qualifying row can disappear after test-2 is observed. The manifest admits a prefix against its own order, with no signed test-1 qualification record. Session 3 gives each arm test-2 and MATH simultaneously, contrary to the fixed order. Both compete for the same server and deadline. A replacement session must start a new base. The recorder takes one run2 and one run3, with no way to pair immutable earlier base data with later unstarted finalists across pods. These choices permit selective continuation or a fresh base after outcomes.

**Proposed fix.** Seal a test-1-only transition manifest before unlocking test-2. Schedule the prescribed set barriers and read runs through an immutable per-arm/per-set ledger that can reference the original base across sessions.

<details>
<summary>Exact source lines</summary>

[record.py L719–724](../../../../instruments/weight-edits/record.py#L719)

~~~~text
        dr = {}
        for s in ("test-1", "test-2", "math500"):
            for side, g in (("base", base[s][0]), ("edit", mine[s][0])):
                if g:
                    dr["%s/%s" % (s, side)] = drift(g)
        drifted = any(v["over_1pct"] for v in dr.values())
~~~~

[record.py L829–831](../../../../instruments/weight-edits/record.py#L829)

~~~~text
            if all(c2[c].get("passed") for c in ("E-a", "E-b", "E-c")) and not bad_integ:
                qualify["W2"].append(lab)
            res["X2"] = x2(replay, lab, sets, vecs, all_ways, bad_integ)
~~~~

[plan.py L201–209](../../../../instruments/weight-edits/plan.py#L201)

~~~~text
        sets = ["test-1"] if k == "2" else ["test-2", "math500"]
        if not is_base(first, sets, "S82"):
            bad.append("session %s starts with the base on %s at S82" % (k, "+".join(sets)))
        if len(cands) > CAPS["finalists"] or any(c["sets"] != sets or c["settings"] != "S82" for c in cands):
            bad.append("session %s runs at most 5 finalist arms on %s at S82" % (k, "+".join(sets)))
        if any(s["type"] != "arm" for s in steps):
            bad.append("session %s holds arms only" % k)
        fl = m.get("finalists_order")
        if not fl or [c.get("identity") for c in cands] != fl[:len(cands)] or (k == "2" and len(cands) != len(fl)):
~~~~

[run.sh L173–179](../../../../instruments/weight-edits/run.sh#L173)

~~~~text
  for i in $(seq 0 $((n - 1))); do
    python3 $S3/client.py --server $SRV --model-dir $dir --draw "$(setf "$sets" $i file)" --arm "$label/$(setf "$sets" $i name)" \
      --sampling "$sampling" --out $d/$(setf "$sets" $i name) --deadline $DEADLINE --stop-file $STOP \
      >> $d/_client-$(setf "$sets" $i name).log 2>&1 &
    pids+=($!)
  done
  rc=0; for p in "${pids[@]}"; do wait $p || rc=$?; done
~~~~

</details>

## 3. Test-set sealing and release

**Checked.** On an invented pool the two 15-row draws had no overlap, bundle/unbundle preserved the synthetic members, and the generation projection contained exactly id, problem and seed. There is no observed early disclosure. Independent 32-byte salts and withheld class mix protect against ordinary membership guesses. Opening test-1 excludes its 1,000 IDs and changes a remaining ID’s marginal chance from 1,000/32,411 to 1,000/31,411. Synthetic body sizes of 5,000 and 18,500 bytes produced 10,240- and 30,720-byte tars, respectively. The archive’s coarse length remains public.

### B3-1 · BLOCKER · The unlock writes test-2 plaintext before validating its prerequisites

The shell comments specify a freeze and recorded test-1 rows. Neither is a required argument or verified receipt. The Python path writes the clear set, salt and generation file before reading S1 or attempting the redraw. A missing S1 or failed redraw can therefore leave the second test readable after a failed unlock. The two independent packages protect the unopened package, while release timing still rests on the passphrase holder. This is a source finding. No real package was opened.

**Proposed fix.** Require and verify stamped freeze/test-1 result receipts before requesting the corresponding key. Validate every pin and redraw in memory, then publish the complete verified artifact set atomically. Independent custody can enforce the release boundary.

<details>
<summary>Exact source lines</summary>

[unseal.sh L7–8](../../../../instruments/weight-edits/unseal.sh#L7)

~~~~text
#     bash instruments/weight-edits/unseal.sh test-1        (after FINALISTS.json is committed, pushed and stamped)
#     bash instruments/weight-edits/unseal.sh test-2        (after test-1's rows are recorded)
~~~~

[draw_sets.py L398–410](../../../../instruments/weight-edits/draw_sets.py#L398)

~~~~text
    for fn, data in ((pk["file"], back[pk["file"]]), (pk["salt_file"], back[pk["salt_file"]]),
                     (pk["gen_file"], gen_body(rows).encode("utf-8"))):
        with open(os.path.join(out_dir, fn), "wb") as f:
            f.write(data)
    hx = back[pk["salt_file"]].decode("ascii")[:64]
    s1 = None
    if name == "test-2":
        s1 = read_salt(os.path.join(out_dir, rec["packages"]["test-1"]["salt_file"]))
    rows2, body2 = redraw_test(name, hx, s1, a.pool, a.math500)
    ok = body2 == body
    print(json.dumps({"set": name, "written": [pk["file"], pk["salt_file"], pk["gen_file"]], "redraw_equal": ok,
                      "class_mix_published_now": dict(sorted(Counter(r["gold_class"] for r in rows).items()))}))
    return 0 if ok else "the redraw from the revealed salt does not match"
~~~~

[PREREG-draft.md L401–405](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L401)

~~~~text
- Each unlock decrypts one package only: test-1 after the freeze, test-2 after test-1's rows are recorded. At each
  unlock, that package's salt and file are published, with its class mix and its rendered prompts as `prompts.jsonl`
  (id, prompt string, seed). `--check` redraws the set from the revealed salt and must match byte for byte. That proves
  each set is the draw from its committed salt. That this salt was the first one drawn rests on the order: the draw is
  made and committed before any candidate exists, so no redraw could have been chosen to favour an edit.
~~~~

</details>

### B3-2 · BLOCKER · Set names and manifest hashes do not enforce stage entitlement or a gold-free pod

Setup fetches every set and extra input in the supplied manifest before plan validation. It compares each to a hash in that same manifest, without a stage-specific inventory, schema or linkage to SEALED.json’s generation pin. The self prompt trusts whichever rows are named dev_A. PREREG L529–530 prohibits all later dev work, but plan.init validates a manifest in isolation and does not require evidence that test-1 is still locked. For MATH the draw builds only a gold-bearing math500-423.jsonl. No gold-free generation artifact appears in build_dev. A misbound publicly accessible MATH/other input can reach a dev session, or a gold-bearing file can be sent for test generation. Secret draws still require plaintext access by someone with custody.

**Proposed fix.** Generate and commit gold-free files for all test sets, including MATH. Validate allowed role, stage, schema, filename and independently pinned content of every input before fetch and again before dispatch.

<details>
<summary>Exact source lines</summary>

[setup.sh L47–56](../../../../instruments/weight-edits/setup.sh#L47)

~~~~text
python3 - "$REPO/$MANIFEST" > $W/inputs.txt <<'EOF' || die "the manifest names no sets"
import json, sys
m = json.load(open(sys.argv[1]))
for s in m["sets"].values(): print(s["sha256"], s["file"])
for x in m.get("inputs", []): print(x["sha256"], x["path"])
EOF
while read -r h p; do
  [ -f "$REPO/$p" ] || fetch "$p" || die "fetch $p"
  [ "$(sha256sum "$REPO/$p" | cut -c1-64)" = "$h" ] || die "P3: $p differs from the manifest's sha256"
done < $W/inputs.txt
~~~~

[plan.py L222–225](../../../../instruments/weight-edits/plan.py#L222)

~~~~text
    for name, s in m.get("sets", {}).items():
        if not s.get("file") or not s.get("sha256"):
            bad.append("set %s needs a file and a sha256" % name)
    return bad
~~~~

[draw_sets.py L176–178](../../../../instruments/weight-edits/draw_sets.py#L176)

~~~~text
            rows.append({"id": pid, "index": j, "unique_id": r.get("unique_id"), "problem": r["problem"], "answer": g,
                         "gold_class": pyc, "problem_sha256": s3.sha_text(r["problem"]), "seed": seed(pid),
                         "set": "math500"})
~~~~

[draw_sets.py L194](../../../../instruments/weight-edits/draw_sets.py#L194)

~~~~text
    files = {"dev-A.jsonl": body_of(a), "dev-B.jsonl": body_of(b), "math500-423.jsonl": body_of(m)}
~~~~

</details>

### B3-3 · MAJOR · The unlock omits the promised replay prompt artifact

The only files emitted are the gold file, salt and generation projection. The class mix is printed. There is no persisted unlock record with the rendered prompt strings, although P3 requires the external replayer to send exactly published prompts.jsonl. Naming the same file at both unlocks without set-specific paths also risks overwriting the first release.

**Proposed fix.** Write a per-set prompts.jsonl, class mix and signed unlock receipt that pins those artifacts and all generation inputs. Verify the independent render and persist the receipt before dispatch.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L401–403](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L401)

~~~~text
- Each unlock decrypts one package only: test-1 after the freeze, test-2 after test-1's rows are recorded. At each
  unlock, that package's salt and file are published, with its class mix and its rendered prompts as `prompts.jsonl`
  (id, prompt string, seed). `--check` redraws the set from the revealed salt and must match byte for byte. That proves
~~~~

[draw_sets.py L398–409](../../../../instruments/weight-edits/draw_sets.py#L398)

~~~~text
    for fn, data in ((pk["file"], back[pk["file"]]), (pk["salt_file"], back[pk["salt_file"]]),
                     (pk["gen_file"], gen_body(rows).encode("utf-8"))):
        with open(os.path.join(out_dir, fn), "wb") as f:
            f.write(data)
    hx = back[pk["salt_file"]].decode("ascii")[:64]
    s1 = None
    if name == "test-2":
        s1 = read_salt(os.path.join(out_dir, rec["packages"]["test-1"]["salt_file"]))
    rows2, body2 = redraw_test(name, hx, s1, a.pool, a.math500)
    ok = body2 == body
    print(json.dumps({"set": name, "written": [pk["file"], pk["salt_file"], pk["gen_file"]], "redraw_equal": ok,
                      "class_mix_published_now": dict(sorted(Counter(r["gold_class"] for r in rows).items()))}))
~~~~

[unseal.sh L23–24](../../../../instruments/weight-edits/unseal.sh#L23)

~~~~text
python3 -I -B "$HERE/draw_sets.py" unseal --test "$T"
echo "Next: commit $T.jsonl, its salt file and $T-gen.jsonl (explicit files), push, stamp; then the session's manifest."
~~~~

</details>

## 4. Grader gaming and agreement

**Checked.** Both shipped answer-rule control sets passed. The literal contiguous-digit radical, nested/braceless last box, divergent second reading and zero denominator have declared behavior on the covered forms. Full-width ７ against 7 still gives Python CORRECT and JS REFUSED as disclosed. Math-Verify has no veto.

### B4-1 · MAJOR · Braceless answers enter the closed-box subset

Both languages returned REFUSED, extracted “7” and marked `t</think>\boxed 7` finished. The stipulated closed braced box does not exist. Adding many such losses to F can erase a conditional gain, and matching malformed predictions can erase their adverse discrepancy. This also changes dev eligibility and the W2 ratio reported on F.

**Proposed fix.** Return a structural closed-braced-box flag in each wrapper. Use it consistently in the dev rank, W-b, the proposer tables and the length diagnostics.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L155](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L155)

~~~~text
| **W-b** | the gain is not only the base's cut-offs | on the subset F of test-1 problems where **both** arms finished (finish reason `stop`, thinking closed, a closed `\boxed{}` after `</think>`): δ_F > 0 AND the exact one-sided sign-test p on F < 0.01. COMPUTED beside it: the cut shares of both arms, the paired count and exact p of fewer cuts, and the decomposition of δ into "finishes more" and "right more often when both finish" |
~~~~

[devstats.py L94–98](../../../../instruments/weight-edits/devstats.py#L94)

~~~~text
    g = answer_rule.grade(gold, text, resp.get("finish"))
    return {"verdict": g["verdict"], "reason": g["reason"], "pred": g["pred"], "finish": resp.get("finish"),
            "clauses": g["clauses"],
            "tokens": resp.get("tokens"), "bytes": len(text.encode("utf-8")), "think_closed": g["think_closed"],
            "finished": resp.get("finish") == "stop" and g["think_closed"] and g["pred"] is not None,
~~~~

[record.py L218–219](../../../../instruments/weight-edits/record.py#L218)

~~~~text
                    "finished_py": p["finished"],
                    "finished_js": r.get("finish") == "stop" and bool(j.get("think_closed")) and j.get("pred") is not None,
~~~~

</details>

### B4-2 · BLOCKER · Both graders accept a wrong TeX radical after a space is inserted

With gold 7, both returned CORRECT for `t</think>\boxed{\sqrt4 9}` and for `\boxed{\sqrt 4 9}`. In TeX the unbraced radical consumes the 4 and leaves 9 outside, giving 2 × 9 = 18. The guard requires adjacent digits, while canonicalization treats the spaced digits as 49. Replacing a wrong scalar by this wrong expression can supply agreed W-a and W-b wins with zero drift.

**Proposed fix.** Parse the TeX argument boundary before canonicalization, or refuse ambiguous unbraced radical notation. Cover whitespace variants in both independent control suites.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L166](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L166)

~~~~text
- R4: the prediction holds `\sqrt` followed by two or more unbraced digits;
~~~~

[answer_rule.py L114–116](../../../../instruments/weight-edits/answer_rule.py#L114)

~~~~text
    clauses += box_clauses(text)
    if g["pred"] is not None and SQRT_DIGITS.search(g["pred"]):
        clauses.append("R4 \\sqrt of two or more unbraced digits")
~~~~

[answer_rule.js L69–71](../../../../instruments/weight-edits/answer_rule.js#L69)

~~~~text
  for (const c of boxRules(text)) clauses.push(c);
  if (g.pred !== null && /\\sqrt\s*\d{2,}/.test(g.pred)) clauses.push('R4 sqrt of unbraced digits');
  return { verdict: clauses.length ? 'REFUSED' : g.verdict, reason: clauses.length ? clauses[0] : g.reason, pred: g.pred,
~~~~

</details>

### B4-3 · MAJOR · The packet and certificate can give different grades to the same answer

The packet’s JavaScript column calls bare grade3, its Python column uses the new answer rule, and second_py calls bare grade3 again outside R5. The old nested-box answer was CORRECT in the packet’s JS column and REFUSED in both certificate columns. The secondary call on a boxed square root of 2 divided by zero raised ZeroDivisionError after the primary wrapper safely refused the answer. Also, both wrappers release their time limit before inspecting box structure. The recorder’s first Node batch has no timeout. Ten seconds does not bound the complete per-answer grading path.

**Proposed fix.** Use the two guarded outputs, including the secondary reading, everywhere. Place the complete per-answer procedure inside the declared limit, isolate malformed output and fail a missing grader as an integrity error.

<details>
<summary>Exact source lines</summary>

[packet.py L82–84](../../../../instruments/weight-edits/packet.py#L82)

~~~~text
    res = subprocess.run(["node", os.path.join(devstats.S3, "grade3.js"), "--batch"], input="\n".join(lines) + "\n",
                         capture_output=True, text=True, check=True)
    return {o["key"]: o for o in (json.loads(l) for l in res.stdout.splitlines() if l.strip())}
~~~~

[packet.py L108–113](../../../../instruments/weight-edits/packet.py#L108)

~~~~text
            e[side] = {"verdict_py": x["verdict"], "verdict_js": j.get(i, {}).get("verdict"), "reason": x["reason"],
                       "pred": x["pred"], "finish": x["finish"], "tokens": x["tokens"], "finished": x["finished"],
                       "looping": x["loop"], "second_py": devstats.grade3.grade_response(rows[i]["answer"],
                                                                                         r[i].get("text") or "",
                                                                                         r[i].get("finish"))["second"]["verdict"],
                       "text": r[i].get("text")}
~~~~

[answer_rule.py L106–116](../../../../instruments/weight-edits/answer_rule.py#L106)

~~~~text
    finally:
        if use_alarm:
            signal.setitimer(signal.ITIMER_REAL, 0)
            if old is not None:
                signal.signal(signal.SIGALRM, old)
    clauses = []
    if g["verdict"] != g["second"]["verdict"] or g["pred"] != g["second"]["pred"]:
        clauses.append("R1 the two readings differ")
    clauses += box_clauses(text)
    if g["pred"] is not None and SQRT_DIGITS.search(g["pred"]):
        clauses.append("R4 \\sqrt of two or more unbraced digits")
~~~~

[answer_rule.js L59–70](../../../../instruments/weight-edits/answer_rule.js#L59)

~~~~text
    ctx.input = [gold, text, finish];
    vm.runInContext('result = G.gradeResponse(input[0], input[1], input[2])', ctx, { timeout: TIMEOUT_MS });
    g = ctx.result;
  } catch (e) {
    const timeout = e && e.code === 'ERR_SCRIPT_EXECUTION_TIMEOUT';
    return { verdict: 'REFUSED', reason: timeout ? 'R5 over 10 s' : 'R5 threw: ' + String(e && e.message).slice(0, 80),
      pred: null, clauses: [timeout ? 'R5 time' : 'R5 exception'], think_closed: text.includes(END), grade3: null };
  }
  const clauses = [];
  if (g.verdict !== g.second.verdict || g.pred !== g.second.pred) clauses.push('R1 readings differ');
  for (const c of boxRules(text)) clauses.push(c);
  if (g.pred !== null && /\\sqrt\s*\d{2,}/.test(g.pred)) clauses.push('R4 sqrt of unbraced digits');
~~~~

</details>

## 5. Self-proposer evidence and fairness

**Checked.** The prompt now names both objectives, uses per-term placeholders and orders failure tails by draw key. The 16,000 + 16,384 token budget fits 34,816. Deterministic sample/list order, one optional second batch and R0’s visible terms remain protocol choices. A seeded rotation of the table, or a stratified sample of correct, wrong and refused base answers, would expose different evidence without any desk choice. The comparison between arms should remain descriptive.

### B5-1 · MAJOR · The self model can receive an incomplete or reordered evidence table

A missing template hash passes. The builder reads the named dev_A and the table in supplied order. It checks each row covers those IDs but never proves that all entitled 1a screens appear once, R0 is second, no agent round-2 row appears, or S2 has the proper S1 rows. The count in the prompt simply reports the rows supplied. The optional approximate counter also has no rejection inside self_propose. The normal runner does use the model-directory tokenizer. A perfectly well-formed prompt can steer the proposer and still have a valid self-reported hash.

**Proposed fix.** Derive and verify the exact ordered table, token counter, template digest and allowed response hashes from frozen inputs. Independently re-render and compare the saved per-answer evidence before a dependent proposal is eligible.

<details>
<summary>Exact source lines</summary>

[packet.py L247–255](../../../../instruments/weight-edits/packet.py#L247)

~~~~text
def self_prompt(inputs, counter):
    tpl = template()
    tsha = sha(tpl)
    if inputs.get("template_sha256") and inputs["template_sha256"] != tsha:
        raise SystemExit("REFUSED: the template's sha256 differs from the pinned one")
    dev_ids, rows = devstats.load_set(inputs["dev_A"])
    table, gb = results_table(inputs["table"], dev_ids, rows)
    base_resp = devstats.load_responses(inputs["table"][0]["responses"])
    ex = excerpts(gb, base_resp, dev_ids, rows)
~~~~

[plan.py L395–408](../../../../instruments/weight-edits/plan.py#L395)

~~~~text
def write_self_inputs(st, step, now):
    """the self-proposer's inputs, from the manifest and this session's own S1 arms (for S2), for self_propose.py"""
    rows = [{"edit": None, "responses": resp_path(st, step["base_devA"], "base", "dev-A")}]
    for r in step.get("table", []):
        rows.append({"edit": r["candidate"] and os.path.join(st["repo"], r["candidate"]),
                     "responses": resp_path(st, r["devA"], r.get("label"), "dev-A")})
    for prev in step.get("include_own", []):
        for lab in st.get("self_round_labels", {}).get(prev, []):
            if st["arms"].get(lab, {}).get("status") == "done":
                rows.append({"edit": st["arms"][lab]["candidate"], "responses": resp_path(st, "session:" + lab, lab, "dev-A")})
    d = os.path.join(st["results"], "self", step["round"])
    os.makedirs(d, exist_ok=True)
    inp = {"round": step["round"], "slots": step["slots"], "dev_A": os.path.join(st["repo"], st["sets"]["dev-A"]["file"]),
           "table": rows, "seen": st["seen"], "template_sha256": step.get("template_sha256"), "utc": now_utc(now)}
~~~~

[self-proposer-prompt.md L47–50](../../../../instruments/weight-edits/self-proposer-prompt.md#L47)

~~~~text
| `{{FAMILY_BLOCK}}` | the exact output of `python3 -I family.py describe` at the pinned commit (moves in alphabetical order, the role of each tensor as a formula, the grids, the groups, the shape rules, the syntax as a per-term grammar with placeholders only). It ends with a newline |
| `{{N_ROWS}}` | the number of rows of the table |
| `{{RESULTS_TABLE}}` | one row per dev-A arm the round is entitled to (S1: session 1a's arms; S2: those plus its own S1 arms), in the order the arms were run, in the format below |
| `{{N_SHOWN}}`, `{{N_TOTAL}}` | the excerpts kept after truncation, and all that qualify |
~~~~

</details>

### B5-2 · MINOR · The recorded number of requests counts samples even when an HTTP call is retried

With two retries, a nominal eight-sample batch can issue 24 generation requests. Earlier request outcomes and seeds are not kept as separate attempts, and a batch is appended only after all its futures return. A stop can lose already completed replies. Separately, the literal regex accepted a JSON list embedded between backticks in mid-sentence as a fenced block. Both choices change what the published funnel means.

**Proposed fix.** Record each dispatch and reply durably by round, sample and attempt, and distinguish logical samples from physical requests. Specify line boundaries for fences and test the implemented grammar against the contract.

<details>
<summary>Exact source lines</summary>

[self_propose.py L46–56](../../../../instruments/weight-edits/self_propose.py#L46)

~~~~text
        for attempt in range(3):
            try:
                t0 = time.time()
                r = post(server, body, 3 * 3600)
                c, u = r["choices"][0], r.get("usage") or {}
                return {"k": k, "seed": seed(rnd, k), "finish": c.get("finish_reason"), "tokens": u.get("completion_tokens"),
                        "prompt_tokens": u.get("prompt_tokens"), "text": c.get("text"), "attempt": attempt,
                        "seconds": round(time.time() - t0, 1)}
            except Exception as e:  # noqa: BLE001
                last = str(e)[:300]
                time.sleep(5)
~~~~

[packet.py L313–315](../../../../instruments/weight-edits/packet.py#L313)

~~~~text
    funnel = {"requests": len(samples), "thinking_closed": 0, "has_block": 0, "parses_as_list": 0, "items_read": 0,
              "admitted": 0, "duplicates": 0, "refused": 0, "slots_filled": 0}
    for s in sorted(samples, key=lambda s: s["k"]):
~~~~

[self-proposer-prompt.md L120–122](../../../../instruments/weight-edits/self-proposer-prompt.md#L120)

~~~~text
6. **Publish.** Every reply is published in full, with every admission and every refusal. Each round's record gives the
   counts at every step: requests, replies with the thinking closed, replies with a block, blocks that parse as a
   list, items read, items admitted, duplicates, slots filled.
~~~~

</details>

### B5-3 · MAJOR · The self proposer cannot reconstruct efficiency eligibility from its table

The self table supplies rounded mean lengths and a Python floor gain. The efficiency pick uses an exact ratio of sums and a paired adverse gain, which depends on which answers were refused together and which predictions matched. The table omits those transitions. Distinct candidate sets can display identical means and floor gains but fall on opposite sides of −5/245 or .93. Agents receive per-problem responses and can reconstruct those inputs. Copying the same task sentence does not equalize access to W2’s selection criterion.

**Proposed fix.** Show both arms the exact pooled token counts, adverse win/loss counts and fixed W2 thresholds in a common packet, or describe the information asymmetry explicitly when reporting arm attribution.

<details>
<summary>Exact source lines</summary>

[self-proposer-prompt.md L55–58](../../../../instruments/weight-edits/self-proposer-prompt.md#L55)

~~~~text
```
row | edit | correct of 245 | change from row 1, points | finished | correct when both finished, change, points | cut at the limit | mean tokens
1 | none (unedited weights) | <n> | - | <n> | - | <n> | <n>
2 | {"terms":[...]} | <n> | <+x.x or -x.x> | <n> | <+x.x or -x.x> | <n> | <n>
~~~~

[self-proposer-prompt.md L63–69](../../../../instruments/weight-edits/self-proposer-prompt.md#L63)

~~~~text
  - `edit` is the candidate's canonical terms, exactly as `family.py check` prints them, so equal edits print
    equally.
  - Numbers come from the Python grader's floor (REFUSED counted wrong).
  - "change" is the paired δ against row 1, in points with one decimal and a sign.
  - "finished" counts the answers that stopped before the limit with the thinking closed and a `\boxed{}` after it.
  - "correct when both finished" is δ_F against row 1.
- **Not shown:** who proposed a row, its identity hash, and any label such as "R0" or "reference". The paper's edit
~~~~

[PREREG-draft.md L520–525](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L520)

~~~~text
- **The efficiency finalist** (at most 1, for W2). Among every candidate screened on dev-A, of both arms, R0 included,
  a candidate is eligible iff its dev-A arm is complete and:
  - its Python adverse δ on dev-A is at least −5/245 (at most 5 more problems lost than won), and
  - its dev-A length ratio, Σ length(edit) / Σ length(base) over the 245 problems at S32 (a cut answer counts 32,768),
    is at most 0.93.
  The eligible candidate with the lowest ratio is the efficiency finalist; ties by screening order (round, then slot).
~~~~

[README.md L89–94](../../../../instruments/weight-edits/README.md#L89)

~~~~text
- After each pull, `packet.py` writes `corpus/weight-edits/packets/<identity>.json` from an explicit allowlist:
  - the dev ids and problem texts;
  - per problem: the base's and the candidate's verdicts under both graders, the finish reason, the token count and
    the second reading;
  - the arm's aggregates (δ, δ_F, cut shares, looping, mean lengths);
  - the response texts, which are what let a proposer diagnose.
~~~~

</details>

## 6. Cost, deadlines and session completion

**Checked.** At $5.29/h I reproduced the nominal table from unrounded inputs. Screen/base/confirm/calibration/test-1/test-2/MATH/self-round/fixed seconds round to 2,243/3,796/2,243/4,037/10,985/10,985/5,675/848/1,800. Sessions 1a/1b/1c/2/3 cost $28.00/$31.65/$24.91/$99.50/$51.61. Shared-slot session 2 is $83.35. One more session-3 finalist adds $24.48 nominal. Ceiling sums of $262 or $370 exclude the stated replacements, amendments and paid replays. The five-look trinomial W-a power at D=.20, b′=0 is .162 for +2 points and .392 for +3.

### B6-1 · MAJOR · The funding check discards the calibrated tail and disagrees with the amendment arithmetic

cost.py accepts a separately measured S82 tail. plan.py uses its fixed 1,662.27 s tail at every projection and subtracts that constant to estimate bulk from completed arms. A slow aborted arm contributes nothing. The session-cost formula charges one start per arm. Funding adds K6, builds and a 10% bulk margin, includes 1,800 s fixed, then compares to a deadline already reduced by 900 s even though the rules include that reserve in fixed. For five arms and $92 at $5.29/h, planner priors need 61,701.33 s against 61,708.70 s available. Passing the unrounded 9.2027167 s/answer implied by the same table needs 61,716.28 s and fails. Six arms at rounded priors leave only 264.62 s of headroom in the funding inequality. A separate efficiency finalist is last if estimates fail.

**Proposed fix.** Use one versioned, unrounded cost calculation for funding, amendment and dispatch, carry measured bulk and tail separately, and account for the reserve exactly once. Include build, P2, K6, final pull and the prescribed session-3 set barriers.

<details>
<summary>Exact source lines</summary>

[cost.py L38–42](../../../../instruments/weight-edits/cost.py#L38)

~~~~text
BULK82 = float(sys.argv[sys.argv.index("--bulk82") + 1]) if "--bulk82" in sys.argv else BULK32 * 1.32 * 1.10
TAIL82 = float(sys.argv[sys.argv.index("--tail82") + 1]) if "--tail82" in sys.argv else C_TAIL + (81920 - 32768) / 45.0
MEASURED82 = "--bulk82" in sys.argv and "--tail82" in sys.argv
RESTART = 120.0                                      # a fresh server per candidate (the reload path)
FIXED = 1800.0                                       # create, image, download, hashes, setup, base server, reserve
~~~~

[plan.py L88–96](../../../../instruments/weight-edits/plan.py#L88)

~~~~text
MARGIN = Fraction(11, 10)
PRIOR = {"bulk": {"S32": 6.34, "S82": 9.20}, "serve_s": 120.0, "build_s": 60.0}
TAIL = {"S32": 570.0, "S82": 570.0 + (81920 - 32768) / 45.0}
K6_S = 30.0
SELF_ROUND_GEN_S = 2 * 16384 / 45.0
FP_ONLY_S = 60.0
CARD = {"temperature": 1.0, "top_p": 0.95, "top_k": 20, "min_p": 0.0, "presence_penalty": 1.5, "repetition_penalty": 1.0}
SETTINGS = {"S32": {"max_tokens": 32768, "max_model_len": 34816}, "S82": {"max_tokens": 81920, "max_model_len": 83968}}
FIXED_S = 1800.0                    # create, image, download, hashes, setup (cost.py), for the funding check
~~~~

[plan.py L280–285](../../../../instruments/weight-edits/plan.py#L280)

~~~~text
def projection(st, step):
    serve = mean(st["serve_s"], PRIOR["serve_s"])
    if step["type"] == "arm":
        n = sum(len(set_rows(st, s)[0]) for s in step["sets"])
        build = mean(st["build_s"], PRIOR["build_s"]) if step.get("weights") == "candidate" else 0.0
        return build + serve + float(n * bulk(st, step["settings"]) * MARGIN) + TAIL[step["settings"]] + K6_S
~~~~

[plan.py L561–564](../../../../instruments/weight-edits/plan.py#L561)

~~~~text
        wall = max([m.get("gen_wall_s", 0.0) for m in metas] or [0.0])
        if complete:
            w, c = st["measured"][step["settings"]]
            st["measured"][step["settings"]] = [w + max(0.0, wall - TAIL[step["settings"]]), c + n]
~~~~

</details>

### B6-2 · MAJOR · The billed startup and deletion window extends outside the watchdog

The documented entrypoint must download run.sh before its timer exists. Missing environment, a failed bootstrap or a waiting download can leave a billed pod without that timer. SELF_DELETE=0 or a missing ID/key records a message and sleeps in an unbounded loop. Setup failure waits 600 s even though the rule says “at once”. Deletion requests start with about 60 s of nominal headroom, may fail or be retried after the ceiling, and have no dependency on the desk having verified its final pull.

**Proposed fix.** Arm an independent provider-side or desk-side deadline from creation and record confirmed deletion. Give the pull a guaranteed window before the earliest delete, and specify an escalated action if no delete acknowledgement arrives.

<details>
<summary>Exact source lines</summary>

[run.sh L8–13](../../../../instruments/weight-edits/run.sh#L8)

~~~~text
# start command (entrypoint /bin/bash -c; the image has python3):
#   python3 -c "import urllib.request as u;u.urlretrieve('https://raw.githubusercontent.com/carlostoledo1891/cert-machine/<AUDIT_SHA>/instruments/weight-edits/run.sh','/run.sh')" && bash /run.sh
# env (all required): AUDIT_SHA; PRICE_PER_HOUR (read at the create); POD_START_EPOCH (`date +%s` just BEFORE the
#   create); CAP_USD (the session's ceiling; must equal the manifest's); MANIFEST (a repo path); MANIFEST_SHA (its
#   sha256); CODE_LIST_SHA (the sha256 of corpus/weight-edits/CODE.sha256; for sessions 2 and 3 the one FINALISTS.json
#   froze). Optional: SELF_DELETE (default 1). There is no code-source override (A3-6).
~~~~

[run.sh L53–69](../../../../instruments/weight-edits/run.sh#L53)

~~~~text
delete_pod() {   # retries every 60 s until RunPod answers 2xx; writes only _selfdelete.log (outside the seal)
  while true; do
    if [ "$SELF_DELETE" = 1 ] && [ -n "$_KEY" ] && [ -n "$_POD" ]; then
      code=$(python3 -c "
import urllib.request,sys
r=urllib.request.Request('https://rest.runpod.io/v1/pods/'+sys.argv[1],method='DELETE',headers={'Authorization':'Bearer '+sys.argv[2]})
try: print(urllib.request.urlopen(r,timeout=30).status)
except Exception as e: print(getattr(e,'code','error'))" "$_POD" "$_KEY" 2>/dev/null)
      echo "$(date -u +%FT%TZ) DELETE -> $code" >> $R/_selfdelete.log
      case "$code" in 2??) return 0;; esac
    else
      echo "$(date -u +%FT%TZ) no pod key or id (or SELF_DELETE=0): the desk must delete the pod" >> $R/_selfdelete.log
    fi
    sleep 60
  done
}
( while [ $(date +%s) -lt $((DEADLINE + 840)) ]; do sleep 20; done; delete_pod ) &
~~~~

[run.sh L71–74](../../../../instruments/weight-edits/run.sh#L71)

~~~~text
fail() {   # a failure before the run completes: status, 600 s for one pull, then the pod deletes itself
  status "FAILED: $*"; log "FAILED: $*"
  (cd $R && nohup python3 -m http.server 8000 --bind 0.0.0.0 > /dev/null 2>&1 &) 2>/dev/null
  sleep 600; delete_pod; exit 1
~~~~

[PREREG-draft.md L621–626](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L621)

~~~~text
- **The deadline.** DEADLINE = POD_START + CEILING / PRICE h − 900 s. The pod's first action, before any download,
  fetch or setup, computes DEADLINE from its environment alone and arms the self-delete. At the deadline the watchdog
  writes the stop file and kills the server. The 900 s reserve covers the last pull, the seal and the deletion. At
  DEADLINE + 840 s, the pod deletes itself with its own key, retrying until RunPod accepts. A setup or fetch failure
  deletes the pod at once; no branch waits forever. The desk pulls every 5 minutes and deletes the pod when the run
  completes, or at DEADLINE + 900 s.
~~~~

</details>

### B6-3 · MAJOR · The planner refuses the spill budget that the rules promise

If one of six round-1 screens never starts, five have run. The registered 1b queue can have that spill plus four new screens, still only ten total. plan.py rejects any 1b with more than four dev-A candidates, even after its $3.30 ceiling increase. An error from plan.py next is also a loop break followed by a final “complete” status. Both change how a missed slot is recorded.

**Proposed fix.** Compute 1b capacity from the committed outstanding round-1 queue and the whole-program cap. Write failed, interrupted and complete terminal statuses explicitly and reconcile every expected arm before marking a session complete.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L615–618](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L615)

~~~~text
- Session 2 is re-costed by `cost.py` from 1b's measured S82 calibration (bulk seconds per answer and tail, measured
  separately) before it is created, whatever the difference, and its ceiling, the projection × 1.10 for the base and
  every finalist, is stated in a dated amendment committed before the create. A candidate spilled from 1a into 1b
  raises 1b's ceiling by US$3.30 each, stated before 1b's create.
~~~~

[PREREG-draft.md L634–637](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L634)

~~~~text
  - A candidate's arm starts only if its projection (from the measured rate × 1.10, plus the tail and a server start)
    ends before the deadline. An arm that does not start, or does not finish, is REFUSED on resources and named.
  - An agent candidate not screened in 1a moves to 1b, and the cap of 10 does not grow. A self candidate not screened
    in 1c is REFUSED on resources: the self arm's rounds are not re-run, and its cap of 5 does not grow.
~~~~

[plan.py L179–181](../../../../instruments/weight-edits/plan.py#L179)

~~~~text
        dev_a = [c for c in cands if c["sets"] == ["dev-A"]]
        if len(dev_a) > CAPS["1b_candidates"] or any(c["settings"] != "S32" for c in dev_a):
            bad.append("1b screens at most 4 candidates on dev-A at S32")
~~~~

[run.sh L224–233](../../../../instruments/weight-edits/run.sh#L224)

~~~~text
while true; do
  a=$(python3 $WE/plan.py next --state $STATE) || { log "plan.py next failed"; break; }
  log "next: $(echo "$a" | cut -c1-300)"
  case "$(jget "$a" do)" in
    arm) run_arm "$a" ;;
    fingerprint_base|refingerprint_base) run_fp "$a" ;;
    self_round) run_self "$a" ;;
    done) break ;;
    *) log "unexpected action: $a"; break ;;
  esac
~~~~

</details>

## 7. F0 admission, rounding and independent verification

**Checked.** The changed-tensor bytes key omits wholly unchanged tensors and the standalone strict check preserves R0’s identity. The base-value +1 plant at maximum finite BF16 rounded back to that maximum as the clarified range rule intends. R0 still needs an actual successful screen and byte-verified reload.

### B7-1 · MAJOR · The build path accepts candidate text rejected by F0 admission

I gave both commands the same JSON with duplicate family keys, first “BAD”, then “F0”, and otherwise the valid R0 spec. family.py check exited 2 and said “a duplicated key: ‘family’”. apply_family.py keys exited 0 and returned R0’s identity 11b6c22f…b075. Build and verification use the same permissive loader as keys. The runner does not invoke the strict CLI before building. The parsed bytes can be legal while the submitted spec fails P2’s admission requirement.

**Proposed fix.** Use the strict reader at every candidate-text boundary, including freeze, build and verification. Bind the original file digest and canonical identity so later parsing cannot reinterpret the submitted artifact.

<details>
<summary>Exact source lines</summary>

[family.py L440–448](../../../../instruments/weight-edits/family.py#L440)

~~~~text
    if len(a) >= 2 and a[0] == "check":
        try:
            ident, body, touched = resolve(loads_strict(open(a[1], encoding="utf-8").read()))
            out = {"verdict": "ADMITTED", "identity": ident, "canonical": json.loads(body), "tensors": len(touched),
                   "entries_by_tensor": None}
            if "--header" in a:
                rs = ranges(touched, a[a.index("--header") + 1])
                out["entries_by_tensor"] = {n: sh for n, _, _, sh in rs}
        except Refused as e:
~~~~

[apply_family.py L375–377](../../../../instruments/weight-edits/apply_family.py#L375)

~~~~text
        cand = json.load(open(a.cand))
        if a.cmd == "keys":
            print(json.dumps(keys(cand), indent=1))
~~~~

[verify_family_torch.py L380–383](../../../../instruments/weight-edits/verify_family_torch.py#L380)

~~~~text
    base, edited, cand_p, out = a
    be = TorchBackend() if backend == "torch" else PureBackend() if backend == "pure" else sys.exit("unknown backend")
    try:
        rec = verify(base, edited, json.load(open(cand_p)), be)
~~~~

[run.sh L150–155](../../../../instruments/weight-edits/run.sh#L150)

~~~~text
    status "arm $label: building"
    python3 $WE/apply_family.py build --cand "$cand" --base $W/base --out $dir --record $d/p2/apply.json \
      --header $HDR --pins $REPO/corpus/weight-edits/F0-TENSORS.json > $d/p2/apply.log 2>&1; rc=$?
    if [ $rc = 3 ]; then report --event noop > /dev/null; rm -rf $dir; return; fi
    if [ $rc != 0 ]; then report --event build_refused > /dev/null; rm -rf $dir; return; fi
    if ! python3 $WE/verify_family_torch.py $W/base $dir "$cand" $d/p2/second-reader.json > $d/p2/second-reader.log 2>&1; then
~~~~

</details>

### B7-2 · MAJOR · The independent reader accepts a saturated overflow and a partially inert specification

For a synthetic normal BF16 base 0x7f7e and allowed Gemma scale 11/10, the exact target overflows. The shared check_tensor comparison accepted edited 0x7f7f with bad=0 and one changed entry. It skips the infinite neighbor and lacks an upper-bound midpoint test. The primary applier refuses overflow, so both correctly functioning layers together stop this case. Independently, R2 checks that changed tensors are declared. It does not require each declared tensor to change. Whole-shard no-op rejection cannot detect one wholly inert term in a multi-term edit.

**Proposed fix.** Test the finite/overflow boundary explicitly in the independent reader. Define whether a declared unchanged tensor is allowed and either enforce equality of changed and declared sets or describe and publish the effective changed set.

<details>
<summary>Exact source lines</summary>

[verify_family_torch.py L255–265](../../../../instruments/weight-edits/verify_family_torch.py#L255)

~~~~text
        yn, yd = yv[i].as_integer_ratio()
        dy = abs(T * yd - yn * D)                     # |t - y| = dy / (D yd)
        ok = True
        for nv, nb in ((upv[i], up[i]), (dnv[i], dn[i])):
            if nb == y or nv != nv or nv in inf:
                continue
            nn, nd = nv.as_integer_ratio()
            dz = abs(T * nd - nn * D)                 # |t - y'| = dz / (D nd)
            lhs, rhs = dz * yd, dy * nd               # compare |t - y'| with |t - y|
            if lhs < rhs or (lhs == rhs and (y & 1)):
                ok = False
~~~~

[verify_family_torch.py L357–368](../../../../instruments/weight-edits/verify_family_torch.py#L357)

~~~~text
    undeclared = sorted(set(differ) - set(decl))
    checks = {"R1_names_dtypes_shapes_headers": not meta_bad and hb == he and not undeclared_missing,
              "R2_only_declared_differ": not undeclared,
              "R3_every_entry_is_the_declared_operation": not bad_ops,
              "R4_bytes_differ_only_inside_declared_ranges": outside == 0,
              "R5_other_files_identical": all(x is not False for x in files.values())}
    return {"backend": be.name, "backend_version": be.version, "declared": sorted(decl), "declared_count": len(decl),
            "tensors_in_shard": len(nb), "tensors_that_differ": len(differ), "undeclared_that_differ": undeclared,
            "declared_bit_identical": sorted(set(decl) - set(differ)), "mismatched_meta": meta_bad,
            "declared_missing": undeclared_missing, "declared_failing": bad_ops,
            "bytes_differing_outside_ranges": outside, "edited_shard_sha256": fsha(pe),
            "per_tensor": per, "other_files": files, "checks": checks, "passed": all(checks.values())}
~~~~

[PREREG-draft.md L284](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L284)

~~~~text
| P2 | each candidate's bytes | `family.py` ADMITS the spec. The pod applier builds the touched tensors from the base bytes with one exact rounding, and their sha256 equals the desk's computation. A second reader (safetensors + torch, no shared code) finds that exactly the declared tensors differ and that each equals the declared operation (a zero result is +0, as F0 stores it). The patched shard 11 differs from the base only inside the declared ranges, and its sha256 is recorded (a no-op or a duplicate is caught here: "Identity", below) |
~~~~

</details>

### B7-3 · MAJOR · A valid F32 scale is refused at the minimum-normal tie

For the plain F32 gain scale 9/10, use a synthetic normal base with bits 0x008e38e3. The target lies exactly halfway between the greatest subnormal and the minimum normal. The latter has the even significand, so round-to-nearest-even in the stored dtype gives 0x00800000, a permitted normal. family.edit_bytes refused. Check_tensor accepted 0x00800000 with bad=0. The applier rounds first using the smaller binade’s normal precision, which is finer than the actual subnormal lattice. The file’s phrase “at full precision” needs to distinguish that alternative rule if intended. No occurrence in the pinned checkpoint was measured.

**Proposed fix.** Specify the lower boundary in representable bit patterns and test this admitted operation in both implementations. Use the stored-format midpoint and parity for the common P2 contract.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L329–332](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L329)

~~~~text
- **Rounding.** One exact rounding to the stored dtype, to nearest, ties to even. The range test is on the rounded value
  at full precision: a value that does not round to a finite normal number (or zero) is refused, never clamped. This is
  IEEE overflow at the top and stricter than IEEE at the bottom. A zero result is stored as +0. A base value that is
  subnormal or not finite is refused.
~~~~

[family.py L152–161](../../../../instruments/weight-edits/family.py#L152)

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
~~~~

[verify_family_torch.py L258–265](../../../../instruments/weight-edits/verify_family_torch.py#L258)

~~~~text
        for nv, nb in ((upv[i], up[i]), (dnv[i], dn[i])):
            if nb == y or nv != nv or nv in inf:
                continue
            nn, nd = nv.as_integer_ratio()
            dz = abs(T * nd - nn * D)                 # |t - y'| = dz / (D nd)
            lhs, rhs = dz * yd, dy * nd               # compare |t - y'| with |t - y|
            if lhs < rhs or (lhs == rhs and (y & 1)):
                ok = False
~~~~

</details>

## 8. Independence, integrity gates and replay

**Checked.** The supplied recorder tests passed, including detection of a wrong sampling dictionary, a duplicated response in place of a missing unique ID, positive-case grader drift and agreement on the two binomial tails. These tests use fixture records. The additional probes below distinguish a valid control from a missing one.

### B8-1 · BLOCKER · Missing custody and build evidence can certify a model that was never established

A synthetic test directory with zero files listed in _SEAL.sha256, no per-arm seal, no state, no P2 or K6 evidence, only two “passed” P1 flags and matching local code lists returned no failed integrity checks. All four W/X rows certified. A missing frozen code-list digest is explicitly accepted. The verifier checks only listed files and treats missing P2/K6 as absence of a failure. Even with P2 present, it compares tensor hashes for the candidate file beside that run, without binding the build to the finalist’s frozen identity, effect key, bytes key, spec or edited-shard digest. A complete valid build of another edit can therefore inherit a finalist label.

**Proposed fix.** Require an exact, nonempty sealed file inventory, evidence for every mandatory gate and a mandatory frozen code hash. Recompute the identities and compare base and patch artifacts to the freeze across dev, tests and replay before assigning any verdict.

<details>
<summary>Exact source lines</summary>

[record.py L342–350](../../../../instruments/weight-edits/record.py#L342)

~~~~text
    n, bad = one(p, run)
    arms = {}
    for lab in sorted(os.listdir(os.path.join(run, "arms"))) if os.path.isdir(os.path.join(run, "arms")) else []:
        ap = os.path.join(run, "arms", lab, "_ARM-SEAL.sha256")
        if os.path.exists(ap):
            an, ab = one(ap, os.path.join(run, "arms", lab))
            arms[lab] = {"files": an, "missing_or_different": ab}
    return {"present": True, "files": n, "missing_or_different": bad, "arm_seals": arms,
            "passed": not bad and all(not a["missing_or_different"] for a in arms.values())}
~~~~

[record.py L359–374](../../../../instruments/weight-edits/record.py#L359)

~~~~text
    same = open(pod, "rb").read() == open(desk, "rb").read() if os.path.exists(desk) else False
    lst = sha_file(pod)
    return {"passed": same and (frozen_list_sha is None or lst == frozen_list_sha), "pod_list_sha256": lst,
            "equals_desk_CODE_sha256": same, "frozen_list_sha256": frozen_list_sha}


def p2_rows(run):
    out = {}
    have_blob = os.path.exists(BLOB) and os.path.exists(INDEX)
    rd = apply_family.blob_reader(BLOB, INDEX) if have_blob else None
    adir = os.path.join(run, "arms")
    for label in sorted(os.listdir(adir)) if os.path.isdir(adir) else []:
        d = os.path.join(adir, label)
        ap = jload(os.path.join(d, "p2", "apply.json"))
        if ap is None:
            continue
~~~~

[record.py L440–445](../../../../instruments/weight-edits/record.py#L440)

~~~~text
    p1 = jload(os.path.join(setup, "p1.json"), {})
    p1f = jload(os.path.join(setup, "p1-f0-tensors.json"), {})
    k6 = {lab: a.get("k6") for lab, a in (st.get("arms") or {}).items() if a.get("k6")}
    return {"P1": {"passed": bool(p1.get("passed")) and bool(p1f.get("passed"))},
            "P2": p2_rows(run), "K6": {"candidates": k6, "base_events": st.get("k6_base_events", [])},
            "SEAL": seal_check(run), "CODE": code_check(run, frozen_code), "stopped": st.get("stopped"),
~~~~

[record.py L694–699](../../../../instruments/weight-edits/record.py#L694)

~~~~text
            p2 = I["P2"].get(lab)
            if p2 is not None and not p2.get("passed"):
                bad_integ.append("P2 (%s)" % sess)
            k6 = (I["K6"]["candidates"] or {}).get(lab)
            if k6 is not None and "differs" not in k6:
                bad_integ.append("K6 (%s)" % sess)
~~~~

</details>

### B8-2 · BLOCKER · The record accepts the wrong request seeds, model directory and a missing fingerprint value

In my certificate fixture every response declared seed −99 against a set seed of 1 and prompt_tokens −1. Both serve lines pointed to /w/base. P3/P4 passed because the aggregate seed string matched the set and serve_line received the directory extracted from the same line. No comparison with the requested candidate directory, per-response seed or vLLM version was made. fingerprint_key({}) returned the nonempty string “null”, which can differ from a real logprobs result. A changed base re-fingerprint is logged but never causes a stop. These defects do not require defeating the frozen weight hash.

**Proposed fix.** Check response id/seed and nonnegative integral counts, bind the served directory to its verified checkpoint, and enforce the engine version and GPU type. Require well-formed fingerprint data and an actual passing base repeat, and rederive all K6 comparisons from the raw records.

<details>
<summary>Exact source lines</summary>

[record.py L410–432](../../../../instruments/weight-edits/record.py#L410)

~~~~text
    toks_ok = True
    if os.path.exists(rp):
        for r in devstats.load_jsonl(rp):
            pt = r.get("prompt_tokens")
            if r["id"] in rows and (pt is None or pt > devstats.prompt_token_bound(rows[r["id"]]["problem"])):
                toks_ok = False
    serve = []
    sp = os.path.join(run, "_serve_args.txt")
    if os.path.exists(sp):
        for l in open(sp).read().splitlines():
            tag, _, line = l.partition("\t")
            if tag.split(" ")[0] == label:
                serve.append(line)
    mml = plan.SETTINGS[settings]["max_model_len"]
    serve_ok = bool(serve) and all(
        l.split(" ", 3)[:2] == ["vllm", "serve"] and serve_line(l.split(" ")[2], mml) == l for l in serve)
    checks = {"sampling_equals_declared": meta.get("sampling") == want,
              "chat_template_pinned": meta.get("chat_template_sha256") == CHAT_TEMPLATE_SHA256,
              "prompts_equal_desk_render": meta.get("prompts_sha256") == prompts,
              "seeds_equal_set": meta.get("seeds_sha256") == seeds,
              "prompt_tokens_within_bound": toks_ok,
              "serve_line_equals_declared": serve_ok}
    return {"P3": checks["prompts_equal_desk_render"] and checks["seeds_equal_set"] and checks["prompt_tokens_within_bound"],
~~~~

[plan.py L527–538](../../../../instruments/weight-edits/plan.py#L527)

~~~~text
        if step["type"] in ("fingerprint_base", "refingerprint_base", "self_round") or step.get("weights") == "base":
            if k is None:
                out["k6"] = "no base fingerprint was written"
            elif stg not in bfp:
                bfp[stg] = k
                st["base_fp"] = bfp
                out["k6"] = "base fingerprint recorded (%s)" % stg
            else:
                out["k6"] = "the base reproduces its fingerprint" if k == bfp[stg] else "the base's fingerprint CHANGED"
            st["log"].append({"utc": now_utc(now), "k6_base": out["k6"], "step": step["type"], "settings": stg})
            st.setdefault("k6_base_events", []).append({"step": step.get("label") or step["type"], "settings": stg,
                                                        "result": out["k6"]})
~~~~

[plan.py L608–612](../../../../instruments/weight-edits/plan.py#L608)

~~~~text
def fingerprint_key(p):
    try:
        return json.dumps(load(p).get("logprobs"), sort_keys=True)
    except (OSError, ValueError):
        return None
~~~~

[setup.sh L59–63](../../../../instruments/weight-edits/setup.sh#L59)

~~~~text
{ echo "audit $AUDIT_SHA"; date -u +%FT%TZ
  nvidia-smi --query-gpu=name,driver_version,memory.total --format=csv,noheader
  python3 -c "import sys, vllm, torch, transformers, huggingface_hub, safetensors; print('python', sys.version.split()[0], 'vllm', vllm.__version__, 'torch', torch.__version__, 'cuda', torch.version.cuda, torch.cuda.is_available(), 'transformers', transformers.__version__, 'huggingface_hub', huggingface_hub.__version__, 'safetensors', safetensors.__version__)"
  python3 -m pip --version; nproc; free -g | head -2; df -h / $W 2>/dev/null | tail -n +2; } > $S/build.txt 2>&1
say "$(tr '\n' ' ' < $S/build.txt | cut -c1-400)"
~~~~

</details>

### B8-3 · BLOCKER · The claimant’s own test run is accepted as the independent replay

Passing the same run directory for --run2 and --replay certified X1 and X2 in the synthetic record. Replay checks completeness, aggregate P3 and sampling. It ignores P1/P2, K6, serve arguments, template/version controls, replay drift and independent provenance. The supplied selftest explicitly expects “works” from a replay with no serve lines. FINALISTS defaults the second replayer to null. The test record contains no attested executor, attempts, receipts or priority check and computes X even for primary rows that failed. Copying the directory to a new path would defeat a simple path-inequality fix.

**Proposed fix.** Require a signed replay bundle binding an independently identified executor, frozen spec, code, first-start record, settings and completed answers. Enforce the named priority, timing and every gate from the replay’s own evidence before deciding its X row.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L204–212](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L204)

~~~~text
X1 counts only if the delivered record passes our own integrity checks:
- the base shards' and the patched shard 11's sha256 equal ours (P1, P2);
- the prompts' and seeds' sha256 equal ours (P3): the replayer sends exactly the strings of the published
  `prompts.jsonl`;
- the serve arguments and vLLM version are S82's (P4);
- the two fingerprints differ (K6);
- each test-1 id has exactly one response, with its finish reason and token count.

A record that fails any of these leaves X1 REFUSED.
~~~~

[record.py L875–883](../../../../instruments/weight-edits/record.py#L875)

~~~~text
    gb, cb = arm_graded(replay, "base", "test-1", rows, ids)
    gc, cc = arm_graded(replay, lab, "test-1", rows, ids)
    db = declared_check(replay, "base", "test-1", "S82", rows, ids)
    dc = declared_check(replay, lab, "test-1", "S82", rows, ids)
    if not (cb["complete"] and cc["complete"]):
        return None, "the replay is not complete (exact ids)"
    if not (db["checks"]["sampling_equals_declared"] and dc["checks"]["sampling_equals_declared"] and db["P3"] and dc["P3"]):
        return None, "the replay's record fails the declared settings or prompts"
    return (gb, gc, ids), None
~~~~

[record.py L639–640](../../../../instruments/weight-edits/record.py#L639)

~~~~text
           "replayer_order": ["the paper's authors", None], "replayer_note": "the desk names the outside replayer before "
           "the commit; the first complete replay in this order decides X1 and X2",
~~~~

[selftest.py L652–657](../../../../instruments/weight-edits/selftest.py#L652)

~~~~text
        rep_dir = os.path.join(td, "replay")
        arm(rep_dir, "base", "test-1", base1, serve=False)
        arm(rep_dir, "good", "test-1", lambda k: "C" if k < 125 else "W", serve=False)
        arm(rep_dir, "bad", "test-1", lambda k: "C" if k < 100 else "W", sampling=dict(P.sampling("S82"), temperature=0.6), serve=False)
        rx = RC.test_record(fp, run2, run3, rep_dir, os.path.join(td, "outx.json"))["rows"]
        out["X1_replay_certified_words_works"] = rx["good"]["X1"]["verdict"] == "CERTIFIED" and rx["good"]["words_W1"].startswith("works")
~~~~

</details>

### B8-4 · BLOCKER · G0 and grader drift can coexist with decisive negative verdicts

In a synthetic set of 20, the edit had one full-width-digit disagreement and 19 clear losses. Grader drift was 5% and W-d failed. W1, W2, X1 and X2 all said REFUTED. The G1/G0 failures live in positive conditions instead of the integrity veto before the negative branches. In a separate positive replay, 19 straightforward gains and one full-width disagreement gave 5% replay drift. All four rows certified and the output said “works”. W2’s distinct reverse thresholds do not repair precedence.

**Proposed fix.** Apply integrity and completeness before either verdict direction and before computing dependent X rows. Test each mandatory failure with strong positive and negative statistics.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L297–305](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L297)

~~~~text
| P1 · G0 | every row with a verdict is REFUSED, and the session stops |
| P2 or K6 for a candidate | that candidate's rows are REFUSED; two in one session stop it |
| P3 · P4 for a comparison | that comparison's W and X rows are REFUSED |
| G1 (graders disagree > 1% on an arm) | that finalist is REFUSED (grader drift) |
| G2 (two p computations differ) | the rows using that p are REFUSED |
| SEAL for a file | the rows needing that file are REFUSED |
| an arm not run or incomplete | the rows needing it are REFUSED on resources |

An integrity failure is never read as REFUTED. The same effects apply to W2 and X2 as to W1 and X1: a failure that voids
~~~~

[record.py L763–775](../../../../instruments/weight-edits/record.py#L763)

~~~~text
            cond["W-d"] = {"passed": G0["passed"] and ways is not None and not drifted, "G0": G0, "G1_grader_drift": dr}
            order = ["W-a", "W-b", "W-c1", "W-c2", "W-d"]
            first = next((c for c in order if not cond.get(c, {}).get("passed")), None)
            if bad_integ:
                res["W1"] = {"verdict": "REFUSED", "why": "integrity: %s" % ", ".join(bad_integ)}
            elif first is None:
                res["W1"] = {"verdict": "CERTIFIED", "why": "passes our bar, not yet replayed"}
            elif ways is not None and reverse_beats(ways, ALPHA_LOOK):
                res["W1"] = {"verdict": "REFUTED", "why": "the base beats the edit on test-1 under the reverse adverse "
                                                         "reading of both graders (p < 0.01)"}
            else:
                res["W1"] = {"verdict": "REFUSED", "why": "did not pass: %s" % first}
            if all(cond.get(c, {}).get("passed") for c in ("W-a", "W-b", "W-d")) and not bad_integ:
~~~~

[record.py L815–826](../../../../instruments/weight-edits/record.py#L815)

~~~~text
            longer = l1 is not None and l1[0]["counts_valid"] and l1[0]["longer"] > l1[0]["shorter"] and \
                l1[0]["p_longer"] < ALPHA_HALF
            less_acc = w1w is not None and reverse_beats(w1w, ALPHA_HALF)
            if bad_integ:
                res["W2"] = {"verdict": "REFUSED", "why": "integrity: %s" % ", ".join(bad_integ)}
            elif first is None:
                res["W2"] = {"verdict": "CERTIFIED", "why": "as accurate (no significant loss), shorter; not yet replayed"}
            elif longer or less_acc:
                res["W2"] = {"verdict": "REFUTED", "halves": {"longer": longer, "less_accurate": less_acc},
                             "why": " and ".join(x for x, y in (("longer than the base (p < 0.005)", longer),
                                                                 ("less accurate than the base under the reverse adverse "
                                                                  "reading of both graders (p < 0.005)", less_acc)) if y)}
~~~~

[record.py L886–898](../../../../instruments/weight-edits/record.py#L886)

~~~~text
def x1(replay, lab, sets, vecs, all_ways, bad_integ):
    """the replay of W1 (A8-2: the delivered record must pass the declared-settings and exact-id checks)"""
    if bad_integ:
        return {"verdict": "REFUSED", "why": "our own integrity rows failed"}
    arms_, why = replay_arms(replay, lab, sets)
    if arms_ is None:
        return {"verdict": "REFUSED", "why": why}
    gb, gc, ids = arms_
    wx = compare(gb, gc, ids, vecs, lab + "|replay")
    all_ways[lab + "|replay"] = wx
    up = all(holds(wx, w, lambda r: r["delta"] > 0 and r["p_greater"] < ALPHA) for w in ("py", "js"))
    dn = reverse_beats(wx, ALPHA)
    return {"verdict": "CERTIFIED" if up else "REFUTED" if dn else "REFUSED", "ways": show(wx)}
~~~~

</details>

### B8-5 · BLOCKER · A G2 failure revokes the verdict but leaves “works” and the next look in the record

I injected a failed G2 result as an integrity-control test after ordinary scoring, without changing repository files. The row became REFUSED. words_W1 still read “works (at these settings, this model and these gaps)”, words_W2 said “20% fewer tokens per answer”, and session_3_qualifies still advanced the candidate. A page or scheduler consuming those documented fields can publish a false result or unlock the next test. Separately, one failed p revokes all rows, although the rule scopes the failure to rows using that p.

**Proposed fix.** Finalize dependency-scoped integrity first. Derive verdicts, public words and advancement exactly once from the same finalized result, and test that failed rows can never appear in a qualifying list.

<details>
<summary>Exact source lines</summary>

[record.py L846–853](../../../../instruments/weight-edits/record.py#L846)

~~~~text
    js = stats_js(vecs)
    G2 = g2_check(all_ways, js)
    if not (G2["passed"] and G2["selftest"]["passed"]):
        for r in rows.values():
            for k in ("W1", "X1", "W2", "X2"):
                if k in r:
                    r[k] = {"verdict": "REFUSED", "why": "G2: the two p computations differ", "was": r[k]}
    order_ids = [f["label"] for f in F["finalists"]]
~~~~

[record.py L858–864](../../../../instruments/weight-edits/record.py#L858)

~~~~text
           "decision_reading": "adverse per grader: both REFUSED tie, identical predictions tie, otherwise the edit's "
                               "REFUSED wrong and the base's right; REFUTED by the reverse; floor and ceiling COMPUTED",
           "integrity_effect": INTEGRITY_EFFECT, "G0": G0, "G2": G2, "integrity": integ, "rows": rows,
           "session_3_qualifies": {"rule": "W1: W-a, W-b and W-d passed on test-1; W2: E-a, E-b and E-c passed; in "
                                           "FINALISTS.json's order", "order": [l for l in order_ids
                                                                              if l in qualify["W1"] or l in qualify["W2"]],
                                   "W1": qualify["W1"], "W2": qualify["W2"]},
~~~~

</details>

### B8-6 · BLOCKER · A substituted or repeated test ID is enough to manufacture significance

I supplied a set with one ID repeated 20 times and matching repeated response lines. In each of three fixture sets only one distinct problem was represented. arm_graded accepted the multiset as exact, kept the first answer and compare counted it 20 times. One independent win became 20 up, p = 1/1,048,576. W1/W2 and both X rows certified. The recorder checks no SEALED.json, expected set size, disjointness, or test/MATH file pin. Even a correct count of 1,000 lines can be obtained by repetitions. Changing the local gold or set simultaneously in the digest calculation has the same provenance defect.

**Proposed fix.** Validate the independently pinned full set, projection, unique IDs, seed rule, sizes 1,000/1,000/423 and required disjointness before any grading. Enforce one response per distinct expected ID independently of claimed completeness.

<details>
<summary>Exact source lines</summary>

[devstats.py L71–74](../../../../instruments/weight-edits/devstats.py#L71)

~~~~text
def load_set(p):
    """a set file (dev-A.jsonl, ...) -> (ids in file order, {id: row})"""
    rows = load_jsonl(p)
    return [r["id"] for r in rows], {r["id"]: r for r in rows}
~~~~

[record.py L196–202](../../../../instruments/weight-edits/record.py#L196)

~~~~text
def read_responses(p):
    """(responses by id, the ids in file order) without refusing on a repeated id (the caller checks the id set)"""
    rs, order = {}, []
    for r in devstats.load_jsonl(p):
        order.append(r["id"])
        rs.setdefault(r["id"], r)
    return rs, order
~~~~

[record.py L224–233](../../../../instruments/weight-edits/record.py#L224)

~~~~text
def arm_graded(run, label, set_name, rows, ids):
    """(graded or None, completeness facts): complete iff the answers' ids are exactly the set's, each once"""
    p = os.path.join(run, "arms", label, set_name, "responses.jsonl")
    if not os.path.exists(p):
        return None, {"complete": False, "why": "no responses"}
    rs, order = read_responses(p)
    exact = sorted(order) == sorted(ids)
    meta = jload(os.path.join(run, "arms", label, set_name, "meta.json"), {})
    return grade_both(rs, rows), {"complete": exact and bool(meta.get("complete")), "answers": len(order),
                                  "distinct": len(set(order)), "ids_exact": exact, "meta_complete": meta.get("complete")}
~~~~

[record.py L665–669](../../../../instruments/weight-edits/record.py#L665)

~~~~text
    vecs, all_ways = {}, {}
    G0 = graders_selftest()
    sets = {s: load_set(s) for s in ("test-1", "test-2", "math500") if os.path.exists(set_path(s))}
    integ = {"session_2": session_integrity(run2, F.get("code_list_sha256")) if run2 else None,
             "session_3": session_integrity(run3, F.get("code_list_sha256")) if run3 else None}
~~~~

</details>

### B8-7 · MAJOR · An adverse completed replay is published as “not yet replayed”

I supplied an adverse completed replay. The primary W1 and W2 certified, X1 and X2 both returned REFUTED, and both public fields still said “not yet replayed”. The same branches conflate an inconclusive delivered run with a pending one and omit who replayed. With both W2 refutation triggers true the headline also prints only “longer”. Readers can miss completed contrary evidence.

**Proposed fix.** Represent pending, incomplete, inconclusive, adverse and positive replays separately. Generate public text from that state, include the executor and both effect estimates, and name all refutation triggers that fired.

<details>
<summary>Exact source lines</summary>

[record.py L778–781](../../../../instruments/weight-edits/record.py#L778)

~~~~text
            w1, xv = res["W1"]["verdict"], res["X1"]["verdict"]
            res["words_W1"] = ("works (at these settings, this model and these gaps)" if w1 == "CERTIFIED" and xv == "CERTIFIED"
                               else "passes our bar, not yet replayed" if w1 == "CERTIFIED"
                               else "did not pass: %s" % res["W1"]["why"])
~~~~

[record.py L836–844](../../../../instruments/weight-edits/record.py#L836)

~~~~text
            w2v, x2v = res["W2"]["verdict"], res["X2"]["verdict"]
            res["N_percent_fewer_tokens"] = n_pct
            res["words_W2"] = (
                "%d%% fewer tokens per answer, with no significant loss of accuracy (at these settings, this model and these "
                "gaps)" % n_pct if w2v == "CERTIFIED" and x2v == "CERTIFIED" else
                "%d%% fewer tokens per answer, with no significant loss of accuracy, at these settings; not yet replayed"
                % n_pct if w2v == "CERTIFIED" else
                ("longer than the base" if res["W2"].get("halves", {}).get("longer") else "less accurate than the base")
                + " at these settings" if w2v == "REFUTED" else "did not pass: %s" % res["W2"]["why"])
~~~~

[PREREG-draft.md L219–221](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L219)

~~~~text
- "Replayed" means: an outside party ran the frozen spec and the base on the same test-1 problems and seeds on their
  own stack, and their answers also favour the edit (δ > 0, p < 0.05). It checks our run, not chance. Their δ and
  ours are published side by side.
~~~~

</details>

### B8-8 · MINOR · An ordinary efficiency-only finalist makes the test CLI exit with an error

A distinct W2 finalist has only W2/X2 keys. After writing the full output, main unconditionally indexes W1 and X1 on every row. Any W2-only row therefore raises KeyError, even when its test record succeeded. Automation can mistake this legitimate outcome for a failed run and retry it. I invoked the normal CLI main on a W2-only fixture and observed KeyError for “W1” with the output file already present.

**Proposed fix.** Print the verdicts for the looks allocated to each row and test the actual CLI exit status and output for W2-only and shared finalists.

<details>
<summary>Exact source lines</summary>

[record.py L624–632](../../../../instruments/weight-edits/record.py#L624)

~~~~text
    eff = (d["choices"].get("efficiency") or {}).get("finalist")
    if eff:
        hit = next((f for f in fl if f["label"] == eff), None)
        if hit:
            hit["looks"].append("W2")
        else:
            e = entry(eff, d["choices"]["efficiency"].get("arm"))
            e["looks"] = ["W2"]
            fl.append(e)
~~~~

[record.py L946–948](../../../../instruments/weight-edits/record.py#L946)

~~~~text
    else:
        rec = test_record(a.finalists, a.run2, a.run3, a.replay, a.out or os.path.join(ROOT, "certs", "weight-edits-test.json"))
        print(json.dumps({k: [v["W1"]["verdict"], v["X1"]["verdict"]] for k, v in rec["rows"].items()}))
~~~~

</details>

## Other

**Checked.** The scope wording now identifies public-problem exposure and the model card’s recommended settings. The G2 known vector and both independent exact tails agree when supplied with the same correctly formed sign vector.

### B9-1 · MAJOR · The published test record omits evidence needed to audit the new refusal rule

Test comparisons store up, down, k, delta and tails. They drop per-grader both-REFUSED counts, the directional identical-prediction categories, the R1–R5 arm counts and ordinary arm-level verdict totals from the test artifact. Identical scored vectors can therefore represent very different hidden-loss exposure. The dev artifact has more of these fields but cannot substitute for S82 test data. An independent reader must reconstruct the transition table from the raw responses.

**Proposed fix.** Publish the per-arm verdict/clause counts and a per-grader transition table split by prediction equality, F and finish reason for every test, MATH and replay. Include the sign, cut and floor/adverse decompositions promised for W2.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L256–259](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L256)

~~~~text
- **COMPUTED beside W2:** the median per-problem ratio; R on the problems both arms answer correctly (Python grader) and
  on F (both finished); both arms' cut shares, with the paired count and exact p of fewer cuts; R and the sign test on
  UTF-8 bytes; the adverse and floor δ with their decomposition, and the count of both-REFUSED pairs. Every finalist's
  lengths on every set it ran are COMPUTED the same way, with no verdict.
~~~~

[PREREG-draft.md L679–683](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L679)

~~~~text
- `certs/weight-edits-dev.json` (per candidate: dev rows, COMPUTED only; dev decides nothing). `certs/weight-edits-test.json`
  (rows W1, X1, W2 and X2 and the integrity rows per finalist, every finalist's lengths, the answer rule's clause counts,
  the count of both-REFUSED pairs per comparison, and the Python and node versions). The dev record gives, per
  candidate, its lengths on dev (sums, ratio, sign counts, cut shares) and the gap between its floor and adverse δ, with
  the REFUSED pairs behind it, COMPUTED.
~~~~

[record.py L287–290](../../../../instruments/weight-edits/record.py#L287)

~~~~text
        out[who + "_" + reading] = {"n": len(ids), "up": up, "down": down, "k": k,
                                    "delta": Fraction(up - down, len(ids)) if ids else Fraction(0),
                                    "p_greater": binom_ge(k, up), "p_less": binom_ge(k, down)}
        vecs["%s|%s|%s" % (name, who, reading)] = d
~~~~

[record.py L294–300](../../../../instruments/weight-edits/record.py#L294)

~~~~text
def show(ways):
    return {w: {"n": r["n"], "up": r["up"], "down": r["down"], "delta": frac_s(r["delta"]),
                "delta_points": devstats.points(r["delta"], 2), "p_greater": frac_s(r["p_greater"]),
                "p_greater_dec": "%.6g" % float(r["p_greater"]), "p_less": frac_s(r["p_less"]),
                "p_less_dec": "%.6g" % float(r["p_less"]),
                "role": "decides" if w.endswith("adverse") or w.endswith("reverse") else "COMPUTED"}
            for w, r in ways.items()}
~~~~

</details>

### B9-2 · MINOR · Some advertised secondary readings never run on test and some p-values bypass G2

Math-Verify is a reading only. The runner explicitly restricts it to dev, and record.py has no test-side Math-Verify pass. The byte-length p and the fewer-cuts p are computed in Python only. Only the token-count signs enter the second length computation. Their absence cannot itself create a W1/W2 pass but it prevents checking the broader assertions that Math-Verify runs beside both graders and that every p is computed twice.

**Proposed fix.** Run the promised secondary readings desk-side after release and send their sign vectors through G2, or explicitly identify which diagnostics are optional or single-implementation.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L158](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L158)

~~~~text
| **W-d** | two graders that share no code agree | `grade3.py` and `grade3.js` (Stage 3, pinned by sha256, unchanged) and the lane's answer rule (`answer_rule.py` / `answer_rule.js`, pinned with these rules) applied in front of each, all passing their self-tests and planted controls (G0). Every condition above holds under both. If the two graders' three-valued verdicts differ on more than 1% of one arm's answers on one set, the finalist is REFUSED for grader drift. Math-Verify 0.9.0 runs beside them as a reading and decides nothing |
~~~~

[PREREG-draft.md L290](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L290)

~~~~text
| G2 | exact p | as Stage 3: every p is computed twice with no shared code. The recorder states the input as a flat list at its call, and feeds one known case to both computations before any real p |
~~~~

[run.sh L184–189](../../../../instruments/weight-edits/run.sh#L184)

~~~~text
  for i in $(seq 0 $((n - 1))); do
    local name; name=$(setf "$sets" $i name)
    case "$name" in dev-*) ;; *) continue;; esac   # test generation files carry no answers (A8-4)
    if [ -d $W/mvlib ]; then
      PYTHONNOUSERSITE=1 python3 $S3/mv_grade.py $W/mvlib "$(setf "$sets" $i file)" $d/$name/responses.jsonl $d/$name/mv.jsonl > $d/$name/_mv.log 2>&1 &
      MV_PIDS+=($!)
~~~~

[record.py L255–263](../../../../instruments/weight-edits/record.py#L255)

~~~~text
    b = devstats.length_reading(vb, vc, ids, cap, field="bytes")
    k = t["shorter"] + t["longer"]
    t["p_shorter"], t["p_longer"] = binom_ge(k, t["shorter"]), binom_ge(k, t["longer"])
    if vecs is not None:
        vecs["%s|len|tokens" % name] = t["signs"]
        all_ways[name] = {"len_tokens": {"p_greater": t["p_shorter"], "p_less": t["p_longer"]}}
    kb = b["shorter"] + b["longer"]
    b["p_shorter"] = binom_ge(kb, b["shorter"])
    return t, b
~~~~

</details>

### B9-3 · MINOR · The quoted W2 power simulation cannot be reproduced from the advertised cost program

cost.py --exact reproduced the displayed W-a and accuracy-veto sensitivities. Its exact_tables function models ternary accuracy outcomes. The program includes no length distribution, tail construction, RNG seed or simulation producing the 4,000 runs and E-b power bands. The simulation could be reasonable but the advertised reproduction path does not identify it.

**Proposed fix.** Pin the length-model parameters, draw procedure, seed and script or dump the full simulation specification beside the quoted ranges. Label each power claim with its generating model.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L244–248](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L244)

~~~~text
- **The floor.** R ≤ 0.90 is a floor on the observed ratio of totals, not a bound on the true one. For an edit that
  changes nothing, the observed R has a standard deviation of about 1.0–1.7% at n = 1,000; it cleared 0.90 in none of
  4,000 simulated runs. A true 15% reduction passes E-b at least 99% of the time; a true 10% reduction, 8–51%, depending
  on how long the base's longest answers run. The sign test alone is not the binding part: it passes a true 5% reduction
  88–99% of the time.
~~~~

[cost.py L177–186](../../../../instruments/weight-edits/cost.py#L177)

~~~~text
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
~~~~

[cost.py L200–203](../../../../instruments/weight-edits/cost.py#L200)

~~~~text
if __name__ == "__main__":
    main()
    if "--exact" in sys.argv:
        exact_tables()
~~~~

</details>

### B9-4 · MINOR · The winner’s-curse calculation treats shared-base changes as independent

The cost program multiplies the expected maximum of independent standard normals by the standard error of a paired difference. In the registered design every candidate subtracts the same base. The base cancels when comparing candidates, so its sampling variation does not inflate the expected winner. For a concrete null, let the base and each candidate answer each problem correctly independently with probability (1 + √0.6)/2. Every pair then has exactly the assumed discordance D = .20. At n = 245 the expected best observed gain among 5, 6 and 10 candidates is 2.30, 2.50 and 3.01 points, respectively. I computed E[max] from the binomial CDF as Σ(1 − F(j)ᵏ) and subtracted the expected base count. The rules give 3.3, 3.6 and 4.4. This affects a planning disclosure. The test-1 Bonferroni split does not need independent candidates.

**Proposed fix.** Label the quoted maxima with the independence assumption on the paired changes or recompute with the common base sampled once. Give a sensitivity range for correlated candidates.

<details>
<summary>Exact source lines</summary>

[PREREG-draft.md L535–537](../../../../notes/weight-edits-2026-11-29/PREREG-draft.md#L535)

~~~~text
  every dev-screened candidate. No result is dropped. "Did not pass" is a result.
- **The winner's curse, stated now.** On dev-A (SE about 2.9 points), the best of candidates with no effect at all shows
  on average +3.3 points among 5 (the self arm), +3.6 among 6, and +4.4 among 10 (the agent arm). No dev number is ever reported as a gain.
~~~~

[cost.py L119–123](../../../../instruments/weight-edits/cost.py#L119)

~~~~text
    # the winner's curse on dev-A: the expected maximum of k null candidates
    for k in (5, 6, 10):
        em = expected_max(k)
        print("winner's curse: the best of %d candidates with NO effect shows on average +%.1f points on dev-A (245)"
              % (k, em * math.sqrt(D / 245) * 100))
~~~~

</details>

OPEN-FROM-ROUND-1: 3
RESULT: 15 BLOCKER, 20 MAJOR, 5 MINOR, 0 NIT
