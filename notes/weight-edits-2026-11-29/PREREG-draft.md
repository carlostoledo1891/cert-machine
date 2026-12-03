# Pre-registration (SEALED 2026-12-01): weight edits that work on Qwen3.5-27B, searched by AI proposers, judged by our graders

**Sealed 2026-12-01 ~20:45 UTC** by the commit that adds this line, with the code listed in `corpus/weight-edits/CODE.sha256` (sha256 899da25c5e1c7489acd2b6c0eb16262d7cd629a88ce6518b70db620261f794a0), the self-proposer template (sha256 41a05dea9c5b34e0eb7b7b38c27d4dacfdf9b2ce9066a8d7519f2133003ed611) and the public dev draw (`corpus/weight-edits/dev.json`), and stamped by OpenTimestamps (`PREREG-draft.md.ots`). The file keeps its drafting name because 32 files cite it. At sealing: no candidate exists beyond R0, no test set is drawn, no pod has been created for this lane. Every later change is a dated amendment at the end of this file.

Drafted 2026-11-29 from 03:10 UTC, before any candidate exists, any dev set is drawn, any test set is sealed or any pod
is created. Nothing in this file has run. It becomes the lane's rules when the control room commits it, together with
the code it names, and stamps it (OpenTimestamps, as the Stage 1 rules were). A later change is an amendment, dated and
committed before the run, the candidate or the look it changes. Once test-1 is unlocked, no amendment may change the
bar, the levels, the readings, the finalists, the sets or the order of the looks: only a session's cost ceiling may
change. A further stage after that point draws new sealed sets, has its own error budget, is never pooled with this
one, and every public sentence about it says how many stages ran before it.

Red-teamed by GPT-6.2 Astra on 1 Dec 2026 (60 findings, `astra-redteam/work/REPORT.md`). The desk verified every
finding against its source and re-did its arithmetic (`astra-redteam/desk/V1–V3`). The answers, one row per finding
with what changed and where, are in `RED-TEAM-ANSWERS.md`. The report, the verifications and the answers are published
with these rules. The version before the red-team is kept as `PREREG-draft-v1-before-redteam.md`. Astra's second
reading of the revised rules (1 Dec, `astra-redteam/work/REPORT-2.md`) is answered in the same file, "Round 2", with the
desk's evidence in `astra-redteam/desk/R2-rules.md` and `R2-code-fixes.md`.

The operator's decision behind it, 29 Nov: open a lane where we search for weight edits that really work, straight on
Qwen3.5-27B, with AI agents (Claude, and GPT-6.2 Astra) as the proposers and our graders as the only judge; the paper's
authors are told only after a first result. The operator's additions, 29 Nov:
- **A self-proposal arm.** Qwen3.5-27B itself proposes edits to its own weights from the same family. It sees the same
  dev results as the agents, under the same screening, the same bar and the same sealed sets.
- **The paper's authors as replayers.** They will be invited to replay any result that passes the bar, after a first
  result.

**Here we are the claimant.** Every rule below is written so that someone who does not trust us can check what we
did: the rules are sealed before any run, the code and every record are public, the test set is fixed by a committed
secret before anything is seen and opened only after the finalists are frozen, and an outside party re-runs any
result before the word "works" is used. Custody of the secrets is ours; what that leaves unproved is stated in the
first list below ("Custody is ours").

## What this lane cannot establish (read first)

- **Only one model, one revision, one engine.** Qwen/Qwen3.5-27B at commit 81a287ca, bf16, vLLM 0.33.0, one H200
  type. An edit that passes here is not shown to work under another engine, another dtype (fp8, int4), another GPU, or
  another revision of the base.
- **Only mathematics with numeric answers.** The test sets come from DeepScaleR (the pool of the paper and of Stage 3)
  and MATH-500, restricted to gold answers our graders put in a numeric class (q, sqrt, pi, deg, c). That is 88% of
  the pool and 423 of MATH-500's 500 problems. Nothing is measured about coding, instruction following, chat,
  multilingual text, images or safety. An edit that passes is "better at these maths problems at these settings". It
  is not shown to be "a better model".
- **The base is held at the model card's settings, and those are not searched.** The base runs at the card's
  thinking-mode line (T 1.0, top-p 0.95, top-k 20, min-p 0, presence 1.5, repetition 1.0) and at the card's output
  length for competition maths (81,920 tokens). Some other setting might do better for the base. We use the card's
  advice and do not tune it. The edited model runs at the base's settings; no setting is tuned for the edit.
- **The 81,920-token cost and throughput are estimated, not measured.** Stage 3 measured 32,768 tokens. Session 1b
  measures 81,920 on 245 dev problems before any money goes to the test set, and session 2 is always re-costed from
  that measurement.
- **One answer per problem.** On 1,000 problems, the standard error of a paired change is about 1.4 points (D = 0.20,
  assumed). At the level 0.05 / 5 and with no undecided answers, a real gain of 3 points passes W-a about 39% of the
  time (W-a alone, exact over a trinomial model; the whole bar passes less often), a gain of 2 points about 16%, and
  80% power needs about +4.5 points (`cost.py`). These gains are gains as the adverse reading measures them (the bar,
  below): a pair where only one arm's answer is REFUSED counts against the edit. The adverse δ is then the floor δ minus
  b', the share of pairs where only the base's answer is REFUSED (an identity, read off the record; it says nothing about
  whether those answers are true). For an edit that changes nothing, b' is modelled as (the base's REFUSED share) × (1 −
  the share of those pairs where the edit's answer is REFUSED too). At the card's settings the base's REFUSED share is
  8.2% (Stage 3 arm C, 40 of 490, mostly multi-part answers); the second share is unmeasured there and assumed (0.45 to
  0.85 in Stage 3's two cases), so b' is about 1.2 to 4.5 points. With that cost a
  real gain of 3 points passes W-a about 13% to 0% of the time, and 80% power needs about +5.8 to +9.1 points. On Stage
  3's own record (paper settings, 490 pairs), the paper's edit reads +3.47 points under the floor reading and +2.86 under
  the adverse reading. Session 1a measures b' at S32 (every candidate against the base on dev-A, in the dev record).
  W-c2 fails about 4% of edits that change nothing on MATH-500 when no answer there is undecided, and about 11–13% at
  b' = 1.2 or 63–74% at b' = 4.5; MATH-500's REFUSED share at S82 is unmeasured. "Did not pass" means "not shown at
  this size". It never means "no effect".
- **A search that finds nothing proves nothing about edits in general.** It shows that at most 15 candidates of
  family F0 (10 in the agent arm, R0 included, and 5 proposed by the model itself) did not clear the bar.
- **vLLM is not reproducible to the token.** Batching changes the arithmetic. A re-run changes some answers, as Stage 3
  stated. The per-problem seeds are shared across arms, which makes the comparison paired. They do not make it
  bit-exact.
- **Contamination is not excluded.** Qwen3.5 may have been trained on DeepScaleR or MATH-500; the comparison is paired,
  but an edit can change how much memorised material is recalled, so a gain is a gain on these public problems. E3 and
  E4 remove only exact repeats (lower-cased, whitespace collapsed); rephrased near-duplicates remain within the pool
  and between the pool and MATH-500. The absolute accuracies are not "held out" in the training sense.
- **The dev set is open, and the proposers are not blind to it.** The proposers read the dev results by design.
  Selection on dev is biased (the winner's curse, below). Only the sealed test decides anything. The base's dev-B
  answers are public from session 1a, so dev-B is not hidden from round 2. It confirms a selection and decides
  nothing.
- **One proposer shares a model family with the desk.** Claude is a proposer, and Claude also runs the desk. Astra is
  from another family. The judge is code (two graders that share no code, exact tests), not a model.
- **The self arm is not the paper's protocol.** The self-proposer is the unedited base, served on our pod. Each round it
  gets one prompt, built mechanically from the same dev results the agents see and cut to fit 16,000 tokens. It answers
  in at most 2 batches of 8 samples.
  - It has no tools, no multi-turn session, no access to its weights' values, and no chance to test an edit before
    proposing it.
  - It sees less text than the agents, who read whole packets, and it is not given the paper or the Stage 3
    records, which the agents may read.
  - Its slots are fewer: 5 screened and 1 finalist, against the agents' 10 and 3.
  - Its prompt is one fixed wording (first person, the chance sentence, "you may propose fewer, or none"); the effect
    of that wording on what it proposes is not measured.
  - Its table shows Python-floor changes and mean lengths; the efficiency rule's adverse δ and exact ratio of sums are
    not in it, while the agents can compute them from their packets. The arms are not equal in access to W2's
    criterion, so arm attribution for W2 is descriptive.
  - Any comparison between the arms is a count, COMPUTED, never a verdict. One self finalist against three agent
    finalists decides nothing about "models editing themselves" against "agents editing models".
- **This is not a test of the paper.** It does not ask whether a model can diagnose itself. It asks whether any edit in a
  declared family beats the unedited base at the model card's recommended settings, held fixed.
- **MATH-500 is a check for harm, not a bound.** W-c2 fails a finalist only when MATH-500 shows a significant loss. A
  real loss of 3 points passes it about 28% of the time when the arms disagree on 7% of problems (wins 2%, losses
  5%). "Works" never means "no loss on MATH-500".
- **The second claim (W2) counts tokens, not money or time.** Its length is the engine's completion-token count per
  answer, thinking included, on one engine at S82. Price per token, batching, cache pressure, latency and throughput are
  not measured. "N% fewer tokens" is never written as "N% cheaper" or "N% faster".
- **"No significant loss" is not "as accurate".** W2's accuracy conditions are checks for harm. At n = 1,000 a real loss
  of 2 points passes the test-1 check about 54–62% of the time, before the cost of undecided answers below. A bound of
  2 points on the loss would need, for 80% power, about 3,100 problems at level 0.05 and about 5,000 at 0.01. An edit
  that loses 4 answers and wins none on each of test-1, test-2 and MATH-500 passes all three checks (p = 1/16 on each).
  No public sentence and no record label says "as accurate": W2's words are "no significant loss of accuracy".
- **Undecided answers weigh on the accuracy checks.** At the card's settings about 8% of the base's answers are
  REFUSED (Stage 3 arm C, 40 of 490). The adverse reading counts a pair against the edit when only the base's answer
  is REFUSED; a pair where both arms' answers are REFUSED is a tie. For an edit that changes nothing, that is a loss of
  about 1.2 to 4.5 points on average under the assumed share above, which the accuracy checks then see: E-a passes such
  an edit about 77–81% of the time at 1.2 and 2–7% at 4.5. A shorter edit can fail W2 because of answers neither grader
  can decide. In the other direction, a real loss that sits in pairs where both answers are REFUSED is not seen by the
  checks for harm (E-a, E-d, E-e, W-c2); its largest possible size is COMPUTED beside them ("The undecided bound").
- **One length limit.** A cut answer counts at 81,920 tokens. Its true length is unknown, so a saving on answers that
  would run past the limit is not seen. At another limit the ratio differs.
- **One efficiency candidate.** At most one candidate is tested for W2, chosen on dev-A at 32,768 tokens. Finding no
  such edit proves nothing about shorter edits in general.
- **The graders have known limits.** They are pinned and not edited; the lane's answer rule (W-d) sits in front of
  them. What remains:
  - `\sqrt{0}` and `2+0i` against a gold 0 or 2 are graded WRONG. They count against whichever arm writes them.
  - A degree sign on either side is decoration: `80^{\circ}` against a bare gold 80 is CORRECT.
  - The JavaScript grader deletes every `;` and the Python one only `\;`; Python's `\d` matches non-ASCII digits and
    JavaScript's only ASCII (a full-width `７` against a gold 7 is CORRECT in Python and REFUSED in JavaScript). Both
    differences are kept. W-d needs every condition to hold under each grader on its own verdicts, so such a
    disagreement can block a pass, never make one; and when the two graders' verdicts differ on more than 1% of one
    arm's answers on one set, the finalist is REFUSED for grader drift (W-d, G1).
  - An error both graders share is not seen by W-d. Disagreement on up to 1% of an arm's answers (10 of 1,000) is
    admitted; each grader's own reading still decides.
  - An unboxed retraction written after the last box is not read.
- **Custody is ours.** The operator draws the test sets, holds their passphrases, approves every pod and runs the
  desk. Nothing here proves that we did not look at a test set early, draw a set more than once and keep one, run a pod
  we did not record, or run the model elsewhere (another provider, another machine). What anyone can check:
  - each set is the draw from its committed salt;
  - the rules, the code list, SEALED.json and FINALISTS.json predate each unlock by OpenTimestamps;
  - RunPod's own pod and billing list for the account, over the lane's whole window, is published, and every pod in it
    appears in the record;
  - an outside replayer re-runs each passing finalist.

  Every record is pushed whatever it says. The operator's word governs announcements, never whether the records are
  pushed.

## The bar: when an edit "works"

All of the following must hold for a finalist under **the adverse reading** of each of the two graders, decided pair
by pair: a problem where both arms' answers are REFUSED under that grader is a tie, whatever the predictions; otherwise
an edit's REFUSED counts wrong and the base's REFUSED counts right. (The operator's decision, 1 Dec, for W1 and W2
alike: a pair with no decided answer is no evidence either way. No gain can come from a REFUSED answer: an edit's
REFUSED is never counted right.) Every test is exact. Every p is one-sided. The thresholds are fixed now. The adverse
reading implies the four uniform readings (floor: REFUSED counted wrong; ceiling: REFUSED counted right; × two
graders), which are COMPUTED beside it and never decide. A REFUTED uses the reverse assignment (an edit's REFUSED
right, the base's wrong), with the same tie. (The earlier tie for identical predictions is removed, round 2: grade3
decides from the prediction and the gold alone, so two identical predictions get different verdicts only when a clause
of the answer rule fires on one of them, which is when the extracted prediction is not the answer.)

**The undecided bound.** A pair where both answers are REFUSED can hide a real loss or a real gain. Two answers with the
same prediction (whitespace removed) and no clause of the answer rule have the same truth. Every other both-REFUSED pair
is counted, per grader, as H. Then δ_worst = δ − H/n is the least the paired change can be under any truth for the
REFUSED answers that gives one prediction one truth (a pair with one REFUSED answer is already read against the edit),
and δ_best = δ_rev + H/n, with δ_rev the reverse reading's δ, the most. Both are COMPUTED beside every comparison, with
H. W-a and the accuracy halves of W1's and W2's REFUTED use them (below), so no truth for these pairs can turn a gain W-a
certifies into a loss, or a loss a REFUTED states into a gain. The checks for harm do not use them (first list). On Stage
3's record H is 5 of 490 pairs between the base and the paper's edit (17 both-REFUSED, 12 of them with the same
prediction) and 11–12 of 490 between arms at different settings; W-a's smallest passing gain is 20 problems net at
n = 1,000 (34 at k = 200), so the bound binds only when H exceeds 2.0–3.4% of the set. (W-a's condition δ_worst ≥ 0:
the operator's decision, 1 Dec.)

Settings for every arm of the bar, called **S82**:
- the pinned chat template, thinking on, the Stage 3 prompt (problem + "\n" + "Please reason step by step, and put your
  final answer within \boxed{}.");
- `/v1/completions`, n = 1, the problem's own seed in every arm; max_tokens is never changed per request. Stage 3's
  client (pinned, unchanged) sends a problem at most 3 times, the same request and seed, 5 s apart; the answer kept
  records which attempt returned it. A request that failed on the client may still have been generated by the server;
  only the attempt that returned is kept. A problem with no answer after 3 attempts leaves the arm incomplete;
- T 1.0, top-p 0.95, top-k 20, min-p 0, presence_penalty 1.5, repetition_penalty 1.0, max_tokens 81,920 (the card's
  thinking line and its competition-maths length, README at 81a287ca lines 1314 and 1323);
- engine as Stage 3 (`--dtype bfloat16 --gpu-memory-utilization 0.92 --max-num-seqs 256 --seed 0 --generation-config
  vllm --limit-mm-per-prompt {"image":0,"video":0}`), with `--max-model-len 83968` (81,920 + 2,048 for the prompt,
  E5). There is no fallback line: if the server fails with the declared line, the arm is not run;
- only the weights change between arms (row P4).

| id | condition | passes iff |
|---|---|---|
| **W-a** | the edit beats the base at S82 on the sealed test-1 set (n = 1,000) | δ = acc(edit) − acc(base) ≥ **+2.0 points** AND the exact one-sided sign-flip p (= P(Bin(k, ½) ≥ n_up) over the k problems where the arms differ, computed twice with no shared code, as Stage 3's G2) is **< 0.05 / 5 = 0.01** AND δ_worst ≥ 0 ("The undecided bound") |
| **W-b** | the gain is not only the base's cut-offs | on the subset F of test-1 problems where **both** arms finished (finish reason `stop`, thinking closed, and the answer rule's closed braced box: the last `\boxed` after the first `</think>` followed by `{` whose `}` closes): δ_F > 0 AND the exact one-sided sign-test p on F < 0.01. COMPUTED beside it: the cut shares of both arms, the paired count and exact p of fewer cuts, and the decomposition of δ into "finishes more" and "right more often when both finish" |
| **W-c1** | it holds on a second draw | on the sealed test-2 set (n = 1,000, a second draw, with its own secret salt, from the pool minus test-1): δ > 0 AND exact one-sided p < **0.05** |
| **W-c2** | no significant loss on a second benchmark | on MATH-500's 423 eligible problems at S82, the base does not beat the edit: it fails iff base − edit > 0 with exact one-sided p (P(Bin(k, ½) ≥ n_down), computed as G2) **< 0.05**. δ and both arms' counts are COMPUTED |
| **W-d** | two graders that share no code agree | `grade3.py` and `grade3.js` (Stage 3, pinned by sha256, unchanged) and the lane's answer rule (`answer_rule.py` / `answer_rule.js`, pinned with these rules) applied in front of each, all passing their self-tests and planted controls (G0). Every condition above holds under both. If the two graders' three-valued verdicts differ on more than 1% of one arm's answers on one set, the finalist is REFUSED for grader drift. Math-Verify 0.9.0 runs beside them on dev only (a test generation file carries no answers), as a reading that decides nothing |

**The answer rule** (in front of each pinned grader; it shares no code between its two languages, as the graders do
not). The grader reads the last `\boxed` of the region after the first `</think>`; an unclosed last box is WRONG, as
grade3's K3 fixes it. After the grader returns, the verdict becomes REFUSED, with the clause named, when:
- R1: the two readings (after the first `</think>` and after the last) differ, in verdict or in prediction;
- R2: the last `\boxed`, after spaces, is not followed by `{`;
- R3: that last `\boxed` lies inside the braces of an earlier `\boxed{…}` that closes within the region;
- R4: the prediction holds `\sqrt`, an unbraced digit, then another digit with nothing between them but whitespace,
  `~ ; : ! '`, braces, a backslash and a non-letter, or a control word other than `\cdot`, `\times`, `\div`, `\pm`,
  `\mp` (TeX's unbraced radical takes one digit: `\sqrt4 9` is 2 × 9, which grade3 reads as √49);
- R5: grading raised any exception, or took more than 10 s of wall time for that answer; the 10 s cover grade3 and
  every clause of the rule.

On Stage 3's 1,470 responses R1–R5 fire 0 times. The record gives the count of each clause per arm, and the Python
and node versions that graded; the desk grades with one named Python interpreter.

Notes on the bar:
- **The margin.** δ ≥ +2.0 is a floor on the observed gain, not a bound on the true one: a true gain below 2 points
  can still pass. At n = 1,000 and k = 200 discordant problems, p < 0.01 needs n_up ≥ 117 (p = 0.009698), δ = +3.4 points, so the
  floor binds only if the discordance comes out lower than assumed.
- **The tests together.** A finalist passes only if every condition passes. The false-pass rate of such a conjunction
  is at most the largest level among its inferential parts, not the smallest. There are at most 5 looks on test-1: up
  to 4 W1 looks (3 agent, 1 self) and 1 W2 look (the efficiency finalist, below), each at 0.05 / 5 = 0.01. W-a, W-b and
  E-b are tested at 0.01, so a look's false pass has probability ≤ 0.01, and P(at least one false CERTIFIED) ≤ 0.05
  (Bonferroni). W-c1, W-c2, E-a, E-d and E-e re-test a claim on fresh problems or check for harm: they can only remove
  passes. The level 0.01 is fixed even if fewer than 5 looks reach the test, and an unused look's level is never moved
  to another. It is one family across both arms and both claims: no arm and no claim gets its own 0.05. REFUTED
  statements form their own family under the same split: W1's at 0.01, W2's two halves at 0.005 each. For the W2 look
  the 0.01 is E-b's sign test, whose null is that the edit is shorter on at most half of the problems whose lengths
  differ. R ≤ 0.90 is a floor on an observed ratio and carries no error rate, and no level here is a level for a claim
  about total or mean tokens in the pool ("The floor", under W2).
- **What W-b shows.** F, the problems both arms finished, pairs the same problems in both arms, but F is chosen after
  the edit acts: an edit that fails to finish exactly where it would have been wrong looks better on F. W-b rules out
  one case only: a gain made of the base's cut-offs while the arms answer alike where both finish. It does not
  identify the mechanism. The decomposition of δ beside it is a description. At S82 nearly every answer should
  finish (8.6% were cut at 32,768 in Stage 3), so F is close to the whole set. δ_F is 0 when F is empty.
- **What the exact p covers.** The unit is the problem. test-1 and test-2 are uniform draws from the pool, so their
  pairs are independent draws from it, whatever the pool holds (related problems and near-duplicates included), and
  their p is about the pool at S82. MATH-500 is the whole fixed set of 423: its p covers only the sampling of the
  answers and speaks about those problems alone. p assumes that answers to different problems are independent given the
  arm. It does not cover a shock shared by many answers of one arm's run (one server, one time window): no row
  detects one, and the outside replay (X1, X2), run at another time on another stack, is the check against it.
- **The base runs once per set** (test-1, test-2, MATH-500), and every finalist is paired against that one base arm.
- **Once means once.** No test arm is re-run. A finalist's arm that started and did not finish keeps its answers,
  decides nothing, and that finalist is REFUSED on resources for good. Each test set's base runs once, first, in its
  session. A session whose set already has a started finalist arm is refused; a qualified finalist whose arm never
  started is REFUSED on resources and named. The manifest's started list is written by the desk from every pulled run
  of the stage. An arm is complete only if its answers' ids are exactly the set's ids, each once.

### The verdict rows of a finalist

| id | CERTIFIED iff | REFUTED iff | otherwise |
|---|---|---|---|
| W1 "passes our bar" | W-a, W-b, W-c1, W-c2 and W-d all pass | the base beats the edit on test-1: base − edit > 0 with exact one-sided p < 0.01 and δ_best < 0 under the reverse adverse reading of both graders. It states only that the base is better on test-1 at S82; across at most 5 looks, P(at least one false REFUTED) ≤ 0.05 | REFUSED, with the first condition that failed named |
| X1 "replayed" | the replayer (below: the paper's authors, invited after a first result, or a named outside replayer as fallback) runs the frozen spec and the base on test-1 at S82 on their own stack, and their answers, graded by both our graders with the answer rule, give δ > 0 with exact one-sided p < 0.05 under the adverse reading of both graders | the replay gives base − edit > 0 with p < 0.05 under the reverse adverse reading of both graders | REFUSED (not replayed, or not decided) |

X1 counts only if the delivered record passes our own integrity checks:
- the base shards' and the patched shard 11's sha256 equal ours (P1, P2);
- the prompts' and seeds' sha256 equal ours (P3): the replayer sends exactly the strings of the published
  `prompts.jsonl`;
- the serve arguments and vLLM version are S82's (P4);
- the two fingerprints differ (K6);
- each test-1 id has exactly one response, with its finish reason and token count;
- it is the replayer's own: a directory holding REPLAY.json (a replayer named in FINALISTS.json's order and their
  receipt), its own seal, P1 and P2 records, fingerprints and serve lines. A copy of our run is refused. That a
  delivered replay is not our run re-sealed rests on the replayer's receipt, not on code.

A record that fails any of these leaves X1 REFUSED.

**Words in public:**
- W1 CERTIFIED and X1 not yet: "passes our bar, not yet replayed".
- Both CERTIFIED: "works", with the settings, the model and the gaps above in the same sentence. If the paper's
  authors replayed, the row says so ("replayed by the paper's authors").
- Anything else: "did not pass", with the failed condition named.
- "Replayed" means: an outside party ran the frozen spec and the base on the same test-1 problems and seeds on their
  own stack, and their answers also favour the edit (δ > 0, p < 0.05). It checks our run, not chance. Their δ and
  ours are published side by side.

### The second claim: fewer tokens, no significant loss of accuracy (W2)

The operator's decision, 1 Dec: an edit that keeps accuracy and uses fewer tokens per answer ("as accurate, fewer
tokens") is a result too. The row's label, "fewer tokens, no significant loss of accuracy", is also the operator's
decision, 1 Dec. What W2 can certify is narrower, since its accuracy conditions are checks for harm: fewer
tokens, with no significant loss of accuracy. One finalist, the efficiency finalist (chosen on dev, "Both arms: the
freeze"), is judged on it, on the same sealed sets, at S82, by the same graders and answer rule. Its accuracy conditions
use the adverse reading, as the bar does (both-REFUSED pairs tie).

**Length** is the engine's completion-token count of an answer, thinking included, as the response records it. A cut
answer (finish `length`) counts 81,920. A pair of answers is a tie for length when the counts are equal, which includes
two cut answers, and an answer that stopped at exactly 81,920 against a cut one. Each case is decided by the counts
alone. A response counts only if its finish is `stop` or `length`, its count is an integer from 1 to 81,920, and a cut
response's count is exactly 81,920; on any set, one response that fails this makes the arm incomplete for every length
row that uses it (REFUSED on resources).

| id | condition | passes iff |
|---|---|---|
| **E-a** | no significant loss of accuracy on test-1 | the base does not beat the edit on test-1 at S82: it fails iff base − edit > 0 with exact one-sided p (P(Bin(k, ½) ≥ n_down), computed as G2) **< 0.05**, under the adverse reading of either grader. δ, δ_worst with H, both arms' counts and the floor reading are COMPUTED |
| **E-b** | fewer tokens on test-1 | on test-1 at S82: the exact one-sided sign test over the problems whose lengths differ, P(Bin(k, ½) ≥ n_shorter) computed as G2, is **< 0.05 / 5 = 0.01**, AND the length ratio R = Σ length(edit) / Σ length(base) over all 1,000 problems is **≤ 0.90**, AND the same ratio on the UTF-8 bytes of the answers' texts is **< 1** (the saving shows in the text the record holds) |
| **E-c** | two graders, one count | E-a holds under both graders, with W-d's G0 and its drift rule (the graders' three-valued verdicts differ on more than 1% of one arm's answers on one set: REFUSED for grader drift). Every response's count passes the check under "Length"; otherwise the arm is incomplete for E-b. The sign test on UTF-8 bytes is COMPUTED beside E-b |
| **E-d** | it holds on a second draw | on test-2 (n = 1,000): the exact sign test gives n_shorter > n_longer with one-sided p **< 0.05** and R < 1; and E-a's check passes on test-2 |
| **E-e** | no significant loss on a second benchmark | W-c2's rule, on MATH-500's 423 eligible problems at S82 |

Notes on W2:
- **The floor.** R ≤ 0.90 is a floor on the observed ratio of totals, not a bound on the true one. For an edit that
  changes nothing, the observed R has a standard deviation of about 1.0–1.7% at n = 1,000; it cleared 0.90 in none of
  4,000 simulated runs. A true 15% reduction passes E-b at least 99% of the time; a true 10% reduction, 8–51%, depending
  on how long the base's longest answers run. The sign test alone is not the binding part: it passes a true 5% reduction
  88–99% of the time. (The simulation is `eb_power.py` in `EFFICIENCY-CLAIM-draft.md`'s appendix, seed 1, 1,000 runs
  per cell, four cells at no change; its model: problems drawn with replacement from Stage 3 arm C's lengths, a twin's
  spread from Stage 3's A–B pairs. `cost.py` does not hold it.)
- **What the floor does not bound.** E-b's error rate is the sign test's. A saving in the pool's total tokens is not
  tested: a rare, very long answer of the edit that both 1,000-problem draws miss can make the pool's total larger than
  the base's. Lengths are at most 81,920, so a part of the edit's lengths that both draws miss with probability at least
  1% has a rate of at most 1 − 0.01^(1/2000) = 0.23% and adds at most 189 tokens per answer to the pool's mean: 1.4% of
  the base's mean in Stage 3 arm C (13,265 tokens at 32,768). N in the words is what test-1 showed, not an estimate.
- **Why bytes too.** The count is the engine's, as our pod recorded it, and nothing at the desk recounts it. The texts
  are in the record, so E-b also asks that the saving shows in their bytes. On Stage 3 the bytes per token moved by
  0.4–3.2% between arms (the paper's edit against the base at the paper's settings: R 0.985 on tokens, 1.017 on bytes),
  so a token saving of 10% shows in the bytes unless the edit changes how densely the model's text tokenizes by more
  than about 10%. A count and a text forged together are custody ("Custody is ours"); the replay measures both again.
- **Why totals.** Totals are what an operator of the model pays for, and they include the cut answers at the limit, so
  an edit that is shorter on most problems but runs more answers into the limit does not pass on the sign test alone.
  The median of the per-problem ratio is COMPUTED beside it.
- **Why a check, not a margin.** A bound on the loss (non-inferiority) at a margin of 2 points has almost no power at
  this size: a valid exact bound clears −2 points for an edit that changes nothing 8–10% of the time at n = 1,000, and
  20–27% at n = 2,000 (test-1 and test-2 pooled), before the cost of undecided answers. E-a is therefore a check for
  harm, like W-c2, and the words say "no significant loss", never "as accurate".
- **COMPUTED beside W2:** the median per-problem ratio; R on the problems both arms answer correctly (Python grader) and
  on F (both finished); both arms' cut shares, with the paired count and exact p of fewer cuts; the sign test on UTF-8
  bytes; the adverse and floor δ with their decomposition, δ_worst and H; and, on every set, both arms' up and down
  counts with their δ, so a loss the checks let through is in the record. Every finalist's lengths on every set it ran
  are COMPUTED the same way, with no verdict.
- **The checks' level.** E-a, E-d's check and E-e are checks for harm at 0.05. A higher level makes a check stricter, so
  their level is not part of the multiplicity family.

| id | CERTIFIED iff | REFUTED iff | otherwise |
|---|---|---|---|
| W2 "fewer tokens, no significant loss of accuracy" | E-a, E-b, E-c, E-d and E-e all pass | on test-1, the base is shorter (exact sign test, base shorter, p < 0.005), or the base beats the edit under the reverse adverse reading of both graders (p < 0.005, and δ_best < 0). The record says which. Each half is at 0.005, so the row's false REFUTED ≤ 0.01 | REFUSED, with the first condition that failed named |
| X2 "replayed" | the replayer (X1's order and integrity checks) runs the frozen spec and the base on test-1 at S82 on their own stack, and their answers give n_shorter > n_longer with exact one-sided p < 0.05 and R < 1, and E-a's check passes on them under both graders | their answers give the base shorter with p < 0.025, or the base more accurate under the reverse adverse reading of both graders with p < 0.025. Each half is at 0.025, so the row's false REFUTED ≤ 0.05 | REFUSED (not replayed, or not decided) |

If the efficiency finalist is also an accuracy finalist, one replay serves X1 and X2. X2 checks the direction (shorter
on more problems than longer), not the size: the replay's own R, its counts and its p are published beside ours.

**Words in public for W2:**
- W2 CERTIFIED and X2 not yet: "N% fewer tokens on our 1,000 test problems, with no significant loss of accuracy, at
  these settings; not yet replayed". N = ⌊100 × (1 − R)⌋ on test-1, rounded down, never up. It is what test-1 showed,
  not an estimate for the pool.
- Both CERTIFIED: the same words, with the settings, the model and the gaps in the same sentence, who replayed it, and
  the replay's own N' = ⌊100 × (1 − R_replay)⌋ beside ours.
- REFUTED: "longer than the base on more problems than shorter" or "less accurate than the base", whichever half was
  shown, at these settings.
- Anything else: "did not pass", with the failed condition named.
- Never "as accurate". Never "cheaper" or "faster".

### Integrity rows

| id | what | passes iff |
|---|---|---|
| P1 | the base on the pod | the 11 shards hash whole to Stage 3's PINS; config, index, README, generation_config and tokenizer as pinned |
| P2 | each candidate's bytes | `family.py` ADMITS the spec. The pod applier builds the touched tensors from the base bytes with one exact rounding, and their sha256 equals the desk's computation. A second reader (safetensors + torch, no shared code) finds that exactly the declared tensors differ and that each equals the declared operation (a zero result is +0, as F0 stores it). The patched shard 11 differs from the base only inside the declared ranges, and its sha256 is recorded (a no-op or a duplicate is caught here: "Identity", below). A declared tensor that its own rounding leaves bit-identical is allowed; P2's record lists it (declared_bit_identical). "Exactly the declared tensors differ" means that no undeclared tensor differs. Duplicates are decided by the bytes key, which covers only the tensors that change |
| P3 | prompts and seeds | the set's file hashes to its pin (the recorder reads a test set only if its sha256, ids and size equal SEALED.json's, dev.json's for MATH-500, and its ids are distinct); every arm's prompt hash equals the desk's re-render with the pinned template, its seeds equal the set's, and each response's prompt_tokens is at most its prompt's UTF-8 byte count (desk decision, 1 Dec: a bound, since no tokenizer is on the desk). In a test session the generation file carries id, problem and seed only |
| P4 | one engine, the declared settings | every arm's serve line equals the declared engine line, and its sampling equals the declared settings (S82 or S32), except for the weights' directory. The recorder holds the declared lines and sampling as constants |
| K6 | the server served the edit | the greedy `logprobs` of a fixed prompt differ between the base's server and the candidate's (the field compared is `logprobs` only). Re-serving the base reproduces the base's own fingerprint: a base re-fingerprint that differs stops the session, and every row of that session is REFUSED. K6 is read from the raw fingerprint files. K6 shows that a different model was served; that each term acts is P2 plus the source readings ("The edit family F0") |
| G0 | graders | as Stage 3: both graders pass their K3 self-tests; and the answer rule's planted controls give their expected verdicts in both languages |
| G1 | the graders agree | the drift rule of W-d |
| G2 | exact p | as Stage 3: every p that a row's verdict uses is computed twice with no shared code. The recorder states the input as a flat list at its call, and feeds one known case to both computations before any real p. A p that is only COMPUTED (on bytes, of fewer cuts) is computed once, in Python |
| SEAL | the pull | every file in the pod's seal is present and hashes equal at the desk, and every code file the pod ran equals CODE.sha256 as frozen in FINALISTS.json. A mismatch is never repaired after any value is seen: the rows that need the file are REFUSED, and Stage 3's S3-A3 prefix rule is not inherited |

What a failure voids (one table, used by the recorder's rows and by the page alike):

| failure | effect |
|---|---|
| P1 · G0 | every row with a verdict is REFUSED, and the session stops |
| P2 or K6 for a candidate | that candidate's rows are REFUSED; two in one session stop it |
| P3 · P4 for a comparison | that comparison's W and X rows are REFUSED |
| G1 (graders disagree > 1% on an arm) | that finalist is REFUSED (grader drift) |
| G2 (two p computations differ) | the rows using that p are REFUSED |
| SEAL for a file | the rows needing that file are REFUSED |
| an arm not run or incomplete | the rows needing it are REFUSED on resources |

An integrity failure is never read as REFUTED. The same effects apply to W2 and X2 as to W1 and X1: a failure that voids
a finalist's W1 or X1 voids its W2 or X2.

## The search protocol

### The edit family F0 (declared; `instruments/weight-edits/family.py`)
- **Operations.** All values come from fixed grids, the same value for every entry of a touched tensor:
  - `dt_shift`: `linear_attn.dt_bias` (BF16; the 48 linear-attention layers), y = rne(x + v).
  - `alog_shift`: `linear_attn.A_log` (F32; the 48 linear-attention layers), y = rne(x + v).
  - `gain_scale`: a norm's effective gain times s. The Gemma-style norms (input_layernorm, post_attention_layernorm,
    q_norm, k_norm, the final norm, all BF16; vLLM computes x·(1 + w)) take y = rne(s(1 + x) − 1). The gated linear-attention
    norm (`linear_attn.norm`, F32, plain x·w) takes y = rne(s·x).
- **What the engine does with each target, read in vLLM's source.** q_norm and k_norm: both the eager path and the
  fused QK-norm-RoPE kernel compute x·inv_rms·(w + 1.0). input_layernorm, post_attention_layernorm and the final norm:
  `GemmaRMSNorm` adds the 1 before any fused op (CUDA path = native path). `linear_attn.norm`: `RMSNormGated`, plain
  x·w in the FLA kernel; its fused spec-decode path is never taken (no speculative decoding). All read in vLLM v0.33.0
  by file and line, recorded in `QK-NORM-READ.md` before these rules were sealed, so every F0 target is admissible.
- **Grids.** Shifts v = k/8 for k in −8…8, k ≠ 0. Scales s ∈ {9/10, 19/20, 49/50, 51/50, 21/20, 11/10}. A value is
  written as a fraction of at most two digits over two, or a decimal of at most three places; anything else is
  refused before it is read.
- **Layer groups.** ALL; halves H1 (layers 0–31), H2 (32–63); quarters Q1–Q4 (16 layers each); a single layer Lk. Layer
  l is full attention iff l mod 4 = 3.
- **Shape.** 1 to 6 terms. No two terms may touch one tensor. No per-head values. Excluded: the MTP head, the vision
  tower, every matrix.
- **Rounding.** One exact rounding in the stored format's own arithmetic (IEEE binary, subnormals included, ties to
  even). A result that is not a finite normal number or zero is refused, never clamped: at the top a value at or past
  the midpoint above the largest finite number; at the bottom a value below the midpoint between the greatest subnormal
  and 2^−126 (a value at or above that midpoint rounds to 2^−126 and is admitted). A zero result is +0. A base value
  that is subnormal or not finite is refused.
- **Identity and duplicates.** The identity is the sha256 of the canonical {family, model, terms}. Labels are not part
  of it. Two different specs can make the same weights (`dt_shift ALL +1/2` and `H1 +1/2` with `H2 +1/2`), so
  duplicates are decided by effect, not by identity: by the effect key (the sha256 of the sorted expanded list of
  [tensor, dtype, op kind, style, exact value]) and by the sha256 of the patched shard 11. A candidate whose effect key
  or patched shard 11 equals an earlier candidate's is that candidate's duplicate: recorded, not run. A candidate whose
  patched shard 11 equals the base's is a no-op and is REFUSED before any server starts.
- **Admission is total.** `family.py check` answers ADMITTED or REFUSED for any input: a field of the wrong type, a
  duplicated JSON key or a malformed value is REFUSED, and so is anything that raises.
- All 305 touched tensors live in shard 11 (2.15 GB), next to the 48 that Stage 3 already patched there.
- Anything else (MLP or attention matrices, embedding rows, per-head values, rank-1 directions, new grids) must first be
  declared in a dated amendment. The amendment is committed before the first candidate that uses it is evaluated.
- **R0, the reference candidate,** is the paper's session-8 edit as Stage 1 rebuilt it: `dt_shift ALL +1/2`
  (identity `11b6c22f…b075`, effect key `3fd956ad…e8bf`; the selftest resolves it to exactly Stage 1's 48 tensors and
  byte ranges). It is always screened. It also answers the authors' open question of 28 Nov: does the edit add
  anything at the card's settings?
- Every edit is applied by a fresh server on a rebuilt checkpoint (the reload path). No result is certified from an
  edit patched into a running server.

### The sets (all from the pinned pool, after Stage 3's exclusions E1–E4 and E5; 33,420 eligible after E1–E4, 33,391 after E5, minus draw-490 = 32,901)

**E5.** The rendered prompt (`devstats.render_prompt`, which reproduces Stage 3's recorded prompt hash with the pinned
chat template) is longer than 2,048 UTF-8 bytes. The pinned tokenizer is byte-level BPE, so every token covers at least
one byte; this excludes every prompt that could exceed 2,048 tokens. It removes 29 pool rows and 0 MATH-500 rows. E5 is
applied by `draw_sets.py` to the whole public pool and to MATH-500 before any draw (dev and both sealed draws), and its
count is committed with the dev draw. It keeps every prompt inside the 2,048 tokens that S82 and S32 both leave for it.
(Desk decision, 1 Dec: the byte bound, not a token count. It is stricter than a token count and needs no tokenizer on
the desk.)

| set | size | how drawn | who sees it, and when |
|---|---|---|---|
| dev | 490: dev-A (245, screening), dev-B (245, confirmation) | the Stage 3 rule with the PUBLIC salt `weight-edits-dev\|2026-11-29\|`, excluding draw-490; dev-A = the 245 smallest keys | public at once; the proposers read its results |
| test-1 | 1,000 | the same rule with a 32-byte SECRET salt S1, excluding draw-490 and dev | nobody until the finalists are frozen |
| test-2 | 1,000 | a second secret salt S2, uniform over the pool minus draw-490, dev and test-1 | nobody until test-1's results are recorded |
| MATH-500 | 423 eligible (E5 removes none) | HuggingFaceH4/MATH-500 @ 6e4ed1a2, `test.jsonl` sha256 `35dc4108…6132` (the WSP lane's pin), gold class q/sqrt/pi/deg/c under both graders | public. It is not used for selection (no candidate is run on it before the freeze) |

Seeds: per problem, int(sha256("weight-edits-seed|" + id)[:8], 16) & 0x7fffffff, the same in every arm. A pool row i
is `dsr-%05d`; a MATH-500 row j (0-based, file order) is `m500-%03d`. The secret draws key with the salt string
`weight-edits-test-N|<64 lowercase hex of the 32 salt bytes>|` in place of the public one.

**Why MATH-500 is the second benchmark.**
- It is public and already pinned here (revision and sha256).
- It is a different source from the pool. DeepScaleR's card lists AIME 1984–2023, AMC before 2023, Omni-MATH and STILL.
  Only 3 MATH-500 problems occur in the pool, and E4 removes them from every draw.
- Our two graders are proven on it: the WSP lane graded 7,440 MATH-500 answers with both, and the third-party regrade
  more.
- 423 numeric problems are enough to show a large loss.
- Its weakness is a ceiling: a 27B thinking model may be near 95% on it. So it is used only as a check for harm
  (W-c2), not for a second gain.
- The alternatives are worse. AIME 2025 and HMMT 2025 have 30 problems each. OlympiadBench and Omni-MATH overlap the
  pool's sources.

**Sealing** (the δ₃ blind benchmark's pattern, `hol4/delta3/harness/regen-key.sh`, without its plaintext staging):
- The operator runs `draw_sets.py sealed` on his terminal, with no agent session open. S1 and S2 come from
  `os.urandom`. Each test set and its salt form one package: test-N.jsonl and SN.hex. The package is tarred in memory
  and piped to `openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -md sha256 -salt`, one passphrase per package, typed at
  openssl's own prompt: no flag, no variable, no file. The unlock also publishes test-N-gen.jsonl (id, problem, seed),
  which is the pod's generation file and is pinned in SEALED.json.
- Each package's passphrase is at least 7 words drawn uniformly from the EFF large wordlist (≥ 90 bits), by dice or a
  password manager's generator. It is used for nothing else, kept only in the operator's password manager, and never
  typed or pasted into an agent session.
- No plaintext file of a test set or a salt is written at any point. The check decrypts each package into a pipe and
  compares the sha256 in memory. If any step fails, the ciphertexts are deleted and nothing is committed.
- `corpus/weight-edits/SEALED.json` is committed, timestamped and stamped. It holds the sha256 of each plaintext file,
  of each id list and of each salt, and the counts. Each package's class mix is published at its unlock, not before. The
  ciphertexts' sizes are public and give each package's total length to within a tar block (512 bytes); nothing else
  about a set is published before its unlock.
- **No plaintext file of a test set or a salt is written before its unlock.** That is the guarantee, not an
  instruction to the agents. Astra's CLI sandbox and Claude subagents can both read the disk, and the δ₃ benchmark's
  first key had to be replaced because it leaked into agent transcripts. It is a guarantee about the files the
  procedure writes, not about what the operating system does with a process's memory (swap, crash captures); custody
  of the passphrases is ours ("Custody is ours", above).
- Each unlock decrypts one package only: test-1 after the freeze, test-2 after test-1's rows are recorded. At each
  unlock, that package's salt and file are published, with its class mix and its rendered prompts as
  `test-N-prompts.jsonl` (id, prompt string, seed: the `prompts.jsonl` of row X1). `draw_sets.py` opens test-1 only
  when FINALISTS.json and its OpenTimestamps proof are on origin/main, and test-2 only when the test-1 record of that
  FINALISTS.json is on origin/main; it checks these and the redraw before writing anything, and writes nothing on a
  refusal. Each unlock also writes `test-N-unlock.json`, the sha256 of every file published at that unlock. The
  passphrase holder's restraint is custody, not code. `--check` redraws the set from the revealed salt and must match byte for byte. That proves
  each set is the draw from its committed salt, and the timestamp proves the salt was fixed before any candidate other
  than R0 existed and before any test answer. It does not prove that the committed salt was the first one drawn: a
  drawer could draw several times and keep one, choosing by what is public (the source mix, the lengths, R0's Stage 3
  answers at other settings), and only the operator's word excludes it ("Custody is ours"). Each set is public after
  its unlock, so anyone can compare it with the pool.
- No pod ever holds a test set before its session, and no pod holds a passphrase. Session 2 fetches test-1 from the
  public commit made after the freeze, as Stage 3's pod fetched its draw.
- A manifest names only its kind's sets — dev-A and dev-B for sessions 1a–1c, `test-1-gen.jsonl` for 2,
  `test-2-gen.jsonl` and `math500-423-gen.jsonl` for 3 — and only candidate files, dev responses (dev sessions) and its
  pin files; setup.sh checks this before any fetch, and the init checks every set's sha256 against dev.json or
  SEALED.json. No dev session's manifest is accepted once FINALISTS.json exists.

### Two arms, judged alike

| | agent arm | self arm |
|---|---|---|
| proposers | a fresh Claude subagent; GPT-6.2 Astra through the Codex CLI (`notes/astra-cli/run-astra.sh`) | Qwen3.5-27B itself: the unedited base at 81a287ca, served on our pod |
| screened on dev-A (245) | ≤ 10, R0 included (R0 + 5 in round 1, 4 in round 2) | ≤ 5 (3 in round S1, 2 in round S2) |
| confirmed on dev-B (245) | the top 3 | the top 1 |
| finalists (each looked at once on test-1) | ≤ 3 | ≤ 1, its best |
| efficiency finalist (W2, looked at once on test-1) | ≤ 1 for both arms together, from every screened candidate | (the same single slot) |
| screening, bar, sets, graders, tests | the same | the same |

- The two arms share one multiplicity budget with both claims: at most 5 looks on test-1 (4 W1, 1 W2), each at 0.05 / 5.
- The efficiency finalist is chosen from both arms' candidates together, by one mechanical rule ("Both arms: the
  freeze"). The arm it came from is recorded and counted in the comparison of the arms, which stays COMPUTED.
- A candidate is screened once, under the arm that proposed it first. A later duplicate (by effect key or patched
  shard 11, "Identity and duplicates" above) is recorded and not re-screened, and its slot passes to that arm's next
  admitted candidate. A self proposal whose effect equals any committed agent-arm proposal, screened or not, is a
  duplicate. Self duplicates are checked by identity, effect key and bytes key; the bytes key is computed on the pod
  from the base shard 11.
- Every candidate of both arms is published side by side, with its arm. The comparison of the arms is COMPUTED and
  never a verdict: screened, confirmed, finalists, passing, for each arm.

### The agent arm: proposers and what they see
- **Who.** Two proposers: a fresh Claude subagent, and Astra 6.2 through `notes/astra-cli/run-astra.sh`. Each works from
  a self-contained brief and writes candidate JSON files that `family.py check` must ADMIT. Each also writes a
  rationale. Every proposal, its rationale and the agent's report are kept and published, whether run or not.
- **What they may read, and nothing else:**
  - The F0 declaration.
  - The public Stage 3 records (draw-490 at the paper's and the card's settings).
  - The pinned paper.
  - vLLM's Gated DeltaNet code, to understand dt_bias and A_log.
  - Dev packets only: per candidate and per dev problem, the base's and the candidate's verdicts, finish reasons,
    token counts, and the response texts.
  - Nothing from any test set, which does not exist in readable form while they work. In particular no MATH-500
    problem, answer or record.
- **Rounds.** Every slot is filled by a fixed rule, never by judgement:
  - **Round 1**, before any pod, US$0. Each proposer reads only the Stage 3 records and proposes up to 6 candidates,
    ranked. Slots are filled alternately (Claude #1, Astra #1, Claude #2, …), skipping duplicates, until 5 slots are
    filled. With R0, that makes 6 candidates for session 1a.
  - **Round 2**, between sessions 1a and 1b, with no pod alive. Each proposer gets the dev-A packets of round 1 and
    proposes up to 4. Slots are filled alternately until 4 are filled. Round 2's proposals are committed before
    session 1c starts.
  - **The cap.** At most 10 agent-arm candidates, R0 included, are screened on dev-A in the whole first stage. A
    further round would be a new stage, registered as an amendment before it starts (after test-1's unlock it also
    draws new sealed sets: the amendment rule at the top).
- **Confirmation.** The 3 agent-arm candidates with the highest dev-A δ (Python floor) are run on dev-B, among those
  with δ_F(dev-A) ≥ 0. If fewer than 3 qualify, fewer are run. Ties in δ are broken by screening order (round, then
  slot). δ_F is 0 when F is empty.
- **Finalists.** At most 3: the dev-B candidates with δ(dev-B) > 0 and δ(dev-A + dev-B) > 0, ranked by δ(dev-A + dev-B).

### The self arm: the model proposes edits to its own weights
- **Who.** The unedited base, served on the pod by the same engine as the S32 screening (`--max-model-len 34816`). The
  paper's model edited itself, and so does this one. It is never an edited copy: every round is proposed by the base.
- **What it sees** is the same material the agents see at the same point, built into one prompt by `packet.py`, with no
  choice by anyone:
  - the F0 declaration exactly as `family.py describe` prints it: moves in alphabetical order, the tensors' roles as
    formulas, the syntax as a per-term grammar with placeholders only; the only worked examples are the screened edits
    in the results table, which every proposer also sees;
  - a table of every dev-A packet it is entitled to: per candidate, its terms and its δ, δ_F, cut shares and mean
    lengths;
  - its own failures: the base's dev-A answers that `grade3.py` grades WRONG (whatever their finish reason), ordered by
    the dev draw's key, ascending. Each excerpt holds the problem, the gold answer, the finish reason, the token count,
    grade3's reason when it is one of its named ones, and the last 1,500 characters of the answer. Excerpts are
    dropped from the end until the prompt fits 16,000 tokens, counted by the pinned tokenizer.
  - No test set, which does not exist in readable form until the freeze. No weight values: the agents get none either.
- **The instruction** is the template in `instruments/weight-edits/self-proposer-prompt.md`. Its slots, the results
  table format, the excerpt format, the 16,000-token truncation rule and the output contract are fixed there. The
  sha256 of the template text is sealed with these rules after the Astra red-team. It leaves out, on purpose:
  - the paper and the audit's findings, which the agents may read: this asymmetry is declared;
  - proposer names and labels;
  - any worked example beyond the results table's rows.
  The agent briefs carry its "Settings of every run" paragraph, its chance sentence and its task sentence ("…that you
  expect to make more of your answers correct at the settings above, or to keep as many correct while using fewer
  tokens") verbatim, so both arms are told about both claims in the same words.
- **Sampling.** The card's thinking line (T 1.0, top-p 0.95, top-k 20, presence 1.5) with max_tokens 16,384. One batch
  is 8 samples with fixed seeds, int(sha256("weight-edits-self|" + round + "|" + k)[:8], 16) & 0x7fffffff. If the
  first batch yields fewer admitted distinct candidates than the round's slots, one second batch of 8 runs, and no
  more.
- **Admission.**
  - From each sample, the output contract of `self-proposer-prompt.md`: the text after the first `</think>`; the last
    ```` ```json ```` fenced block; at most N_SLOTS items.
  - Each item goes through `family.py check`, which refuses anything outside F0.
  - Slots are filled by sample index, then list order, skipping refusals, no-ops and duplicates (of any committed
    agent-arm proposal, R0 and rounds 1 and 2, screened or not; of any screened candidate; and of this round's earlier
    admissions).
  - Slots left empty stay empty, and the record says so.
  - Every sample, refused items included, is published.
  - Each round's record gives the counts at every step: requests, replies with the thinking closed, replies with a
    block, blocks that parse as a list, items read, items admitted, duplicates, slots filled.
- **Rounds** (both in session 1c, on the pod; the pod grades dev-A with `grade3.py` for the packet only, and the
  desk's regrade with both graders makes the record):
  - **S1** sees exactly what agent round 2 sees: the dev-A packets of session 1a (the base, R0 and the 5 round-1
    candidates) and the base's own failures. 3 slots.
  - **S2** sees the same, plus the dev-A packets of its own S1 candidates. 2 slots. This mirrors the agents, whose
    second round saw their first round's results.
  - The self arm never sees round 2 of the agent arm, and the agents never see the self arm.
  - If the pod's verdicts differ from the desk's `grade3.py` verdicts on any answer, the S2 prompt was built from a
    wrong packet: S2's candidates are recorded and stay screened, but none of them can be the self arm's dev-B
    candidate (it is chosen among S1's), and the record says why. The self prompt records the verdicts it was built from,
    answer by answer, with each responses file's sha256; the recorder regrades those files and compares.
- **Confirmation and finalist.** The self candidate with the highest dev-A δ (Python floor), among those with
  δ_F(dev-A) ≥ 0, runs on dev-B. Ties in δ are broken by screening order (round, then slot). It is the self arm's
  finalist iff δ(dev-B) > 0 and δ(dev-A + dev-B) > 0.

### Both arms: the freeze
- The finalists of both arms (at most 3 + 1, and the efficiency finalist) are frozen in `corpus/weight-edits/FINALISTS.json`, committed, pushed and
  stamped before test-1 is unlocked. It holds:
  - the identities, effect keys, arms, spec sha256s and dev numbers;
  - session 2's queue order (`session_2_order`): the base, then the accuracy finalists by δ(dev-A + dev-B) descending,
    ties by identity, then the efficiency finalist if it is not already among them;
  - the sha256 of `corpus/weight-edits/CODE.sha256` as it stands at the freeze (`code_list_sha256`);
  - the replayer order: the paper's authors, then one named outside replayer.
- **The efficiency finalist** (at most 1, for W2). Among every candidate screened on dev-A, of both arms, R0 included,
  a candidate is eligible iff its dev-A arm is complete, its P2, K6 and seal rows pass, and:
  - its Python adverse δ on dev-A is at least −5/245 (at most 5 more problems lost than won), and
  - its dev-A length ratio, Σ length(edit) / Σ length(base) over the 245 problems at S32 (a cut answer counts 32,768),
    is at most 0.93.
  The eligible candidate with the lowest ratio is the efficiency finalist; ties by screening order (round, then slot).
  If it is already an accuracy finalist, it gets the W2 look as well and no further arm runs. If no candidate is
  eligible, there is no W2 look in this stage, and its level is not moved. No dev-B arm is run for it. FINALISTS.json
  records the eligibility table, the choice and each finalist's looks (W1, W2, or both).
- Sessions 1a, 1b and 1c all end before FINALISTS.json is frozen. No dev arm, proposal round or calibration of any kind
  runs after test-1 is unlocked. A frozen finalist is never changed, re-tuned or withdrawn.
- Session 3 runs, against one base arm per set, every finalist that passed W-a, W-b and W-d on test-1, and the
  efficiency finalist if it passed E-a, E-b and E-c on test-1, in FINALISTS.json's order: test-2 first, then MATH-500. A finalist that qualified is never left out for cost: if the
  money is short, the rest wait for the next session in that order. In session 3 each arm runs test-2 to its end, then
  MATH-500; the projection counts one tail per set. Who runs in session 3 is decided by test-1's evidence alone;
  session 3 can void a row, never the list.
- **Failed finalists are published.** Every finalist's test-1 row is published with its verdict and numbers, and so is
  every dev-screened candidate. No result is dropped. "Did not pass" is a result.
- **The winner's curse, stated now.** On dev-A, the best of candidates with no effect at all, each against the one base
  arm, shows on average about +2.3 points among 5 (the self arm), +2.5 among 6, and +3.0 among 10 (the agent arm), when
  every arm answers each problem independently with D = 0.20 (exact over the binomial). If the candidates' paired
  changes were independent of each other (SE about 2.9 points each), it would be +3.3, +3.6 and +4.4; candidates that
  share answers with each other sit lower still. No dev number is ever reported as a gain.

### The settings used for screening (S32), and why they differ from the bar
- Dev screening and confirmation run at Stage 3 arm C's exact settings and engine: the card's sampling, 32,768 tokens,
  `--max-model-len 34816` (32,768 + 2,048, the same prompt room as S82). This costs about half of S82 per candidate
  (cost table).
- The risk: at 32,768 tokens, an edit that only shortens answers can look good on dev. The guards:
  - every dev packet shows the cut shares and δ_F;
  - candidates with δ_F(dev-A) < 0 are not confirmed;
  - the bar itself is at S82, where nearly every answer should finish, so a gain made only of the base's cut-offs
    cannot pass W-b.
- The selection may be less efficient for this. The test cannot be fooled by it.
- **Lengths at S32.** The efficiency finalist is chosen on lengths capped at 32,768. In Stage 3's arm C, 8.6% of the
  base's answers reached that cap and 31% ran past 16,384. A saving that lies beyond 32,768 is invisible on dev, and an
  edit that moves answers into the cap shows as longer. This can only make the rule pick a weaker candidate, or none.
  The test is at S82 and cannot be fooled by it. No dev ratio is ever reported as a saving: the best of 15 candidates
  that change nothing would show about 3.6–4.4% on dev-A by chance.

## Cost and stop rules

### The GPU and the price
- One H200 SXM, secure cloud, the pinned image `vllm/vllm-openai:v0.33.0` (CUDA ≥ 13.0), 160 GB of disk. The same
  shape as Stage 3.
- PRICE is the catalog price read at each create. The figures below use US$5.29/h, the price read for Stage 3 on
  27–28 Nov.
- The RunPod balance after Stage 3 was US$12.95 (28 Nov 03:12 UTC). It is read before each create: a session is not
  created unless the balance is at least its ceiling plus US$5 plus the remaining ceilings of every other live pod on
  the account.

### Throughput (measured in Stage 3, `certs/qwen-self-rewriting-stage3.json` and its run's `metrics.jsonl`)
- **Arm C** (card sampling, 32,768 tokens): 6,499,925 tokens in 3,675.6 s of generation (1,768 tokens/s), plus 80 s
  to start the server. Its last 570 s ran with 50 or fewer sequences: the tail.
  - The figure "about 6,053 s" is the probe's **projection** for C (`projected_C_s`), not the measurement.
- **Arm A** (paper settings, 16,384): 5,377,165 tokens in 2,320.4 s (2,317 tokens/s).
- **Server starts:** 80–132 s. **Download:** 55.6 GB in 89.4 s. **Stage 3 in all:** US$15.94.
- **The model** (`instruments/weight-edits/cost.py` prints all of this):
  - S32 bulk: (3,675.6 − 570) / 490 = **6.34 s per answer**, plus a 570 s tail per arm.
  - S82 (assumed): 6.34 × 1.32 (every answer cut in C runs to 81,920) × 1.10 (longer contexts in the cache) =
    **9.20 s per answer**. The tail is 570 + (81,920 − 32,768) / 45 = **1,662 s** (45 tokens/s for one sequence alone;
    one sequence made about 64 tokens/s in C's last 30 s). The 1.10 has no derivation: C's bulk was already bound by
    the KV cache at 32,768, so S82 may run slower. Session 1b measures it.
  - A fresh server per candidate: 120 s. Fixed per pod session: 1,800 s (create, image, download, hashes, setup, the
    900 s reserve).

### The cost table (US$5.29/h = US$0.0014694 per second)

| item | arithmetic (s) | seconds | US$ |
|---|---|---|---|
| dev screen, one candidate, dev-A 245, S32 | 245 × 6.34 + 570 + 120 | 2,243 | 3.30 |
| dev base, dev-A + dev-B 490, S32 | 490 × 6.34 + 570 + 120 | 3,796 | 5.58 |
| dev confirm, one candidate, dev-B 245, S32 | 245 × 6.34 + 570 + 120 | 2,243 | 3.30 |
| calibration, base on dev-B 245, S82 | 245 × 9.20 + 1,662 + 120 | 4,037 | 5.93 |
| finalist confirmation, one arm on test-1 (1,000), S82 | 1,000 × 9.20 + 1,662 + 120 | 10,985 | 16.14 |
| second draw, one arm on test-2 (1,000), S82 | as above | 10,985 | 16.14 |
| second benchmark, one arm on MATH-500 (423), S82 | 423 × 9.20 + 1,662 + 120 | 5,675 | 8.34 |
| self-proposal round: a base server start + at most 2 batches of 8, each ≤ 16,384 tokens, estimated at 45 tokens/s per sequence (Stage 3 measured 50–59 tokens/s per sequence with 7–11 in flight) | 120 + 2 × 16,384 / 45 | 848 | 1.25 |
| fixed, per pod session | | 1,800 | 2.65 |

| session | contents | hours | US$ | **ceiling** |
|---|---|---|---|---|
| 1a | fixed + base on dev (490) + R0 and 5 round-1 candidates on dev-A | 5.29 | 28.00 | **US$32** |
| 1b | fixed + 4 round-2 candidates on dev-A + 3 on dev-B + base S82 calibration | 5.98 | 31.65 | **US$35** |
| 1c | fixed + 2 self-proposal rounds + 5 self candidates on dev-A + 1 on dev-B: 1,800 + 2 × 848 + 6 × 2,243 | 4.71 | 24.91 | **US$28** |
| 2 | fixed + base, ≤ 4 accuracy finalists and ≤ 1 efficiency finalist on test-1 (S82): 1,800 + 6 × 10,985; re-costed after 1b | 18.81 | 99.50 | **US$110**, until re-stated |
| 3 | fixed + base and 1 passing finalist on test-2 and MATH-500 (S82); +US$24.48 per further finalist that qualifies (W1 or W2) | 9.76 | 51.61 | **US$57** (+US$27 each) |

- 1a stays at US$32 and is unchanged by the self arm. Agent round 2's proposals are committed before 1c starts; then
  1b and 1c can run in either order (the operator's word). A self proposal whose effect equals any committed
  agent-arm proposal, screened or not, is a duplicate.
- The dev stage (1a + 1b + 1c) costs at most **US$95**.
- The whole program, if one finalist reaches session 3 (W1 or W2), costs at most about **US$262**; each further finalist
  that reaches it adds about US$27, so about US$370 if all five do. If the efficiency finalist is also an accuracy
  finalist, session 2 has 5 arms (US$92) and the totals fall by US$18. The dev stage is unchanged: the efficiency
  finalist is chosen from arms already run. These are the sums of the session ceilings. They exclude failed or replacement pods, raised ceilings and any replay we pay
  for; every pod's billed charge, create to confirmed delete, is added to `corpus/weight-edits/spend.json`, and
  spending past these totals needs the operator's word.
- The self-proposer's own generation is small: about US$2.50 for both rounds, estimated from a sequence's speed. The
  self arm's cost is its 6 dev arms, like any other candidate's.
- Session 2 is re-costed by `cost.py` from 1b's measured S82 calibration (bulk seconds per answer and tail, measured
  separately) before it is created, whatever the difference, and its ceiling, the projection × 1.10 for the base and
  every finalist, is stated in a dated amendment committed before the create. A candidate spilled from 1a into 1b
  raises 1b's ceiling by US$3.30 each, stated before 1b's create.

### Stop rules (Stage 3's `project.py` and watchdog, carried over)
- **The deadline.** DEADLINE = POD_START + CEILING / PRICE h − 900 s. The pod's first action, before any download,
  fetch or setup, computes DEADLINE from its environment alone and arms the self-delete. At the deadline the watchdog
  writes the stop file and kills the server. The 900 s reserve covers the last pull, the seal and the deletion. At
  DEADLINE + 840 s, the pod deletes itself with its own key, retrying until RunPod accepts. A setup or fetch failure
  leaves 600 s for one desk pull, then the pod deletes itself; no branch waits forever. The start command's own fetch
  of run.sh, before the timer exists, is covered only by the desk's deletion at DEADLINE + 900 s. The desk pulls every 5 minutes and deletes the pod when the run
  completes, or at DEADLINE + 900 s.
- **Arm order.**
  - In 1a, the queue is the base, then R0, then the round-1 candidates in slot order. In 1c, round S1 runs first, on
    the base server, which also gives the base fingerprint (K6).
  - In session 2 the queue is the base, then the finalists in FINALISTS.json order, fixed at the freeze: the accuracy
    finalists by δ(dev-A + dev-B) descending, ties by identity, then the efficiency finalist if it is not one of them. Session 2 is created only when its re-costed projection funds every
    arm of that queue. The funding check counts the 900 s reserve once (the deadline holds it back) and uses 1b's
    measured S82 bulk and tail as measured. Once its first test arm has started, it stops only at the deadline, on an integrity failure or
    on the balance rule, not on the operator's word. The same holds for session 3.
  - A candidate's arm starts only if its projection (from the measured rate × 1.10, plus the tail and a server start)
    ends before the deadline. An arm that does not start, or does not finish, is REFUSED on resources and named.
  - An agent candidate not screened in 1a moves to 1b, and the cap of 10 does not grow: session 1b screens round 2's
    candidates and every 1a candidate that did not start, up to the agent arm's 10 in all. A self candidate not screened
    in 1c is REFUSED on resources: the self arm's rounds are not re-run, and its cap of 5 does not grow.
- **What stops the run at once** (no further arm starts):
  - P1 fails;
  - P2 or K6 fails for a candidate (that candidate is REFUSED; after two such failures, the session stops);
  - G0 fails;
  - the server fails to start twice in a row;
  - the desk's balance read, made at every pull, falls below US$2 above the session's remaining projection (the desk
    then pulls once more and deletes the pod; unfinished arms are REFUSED on resources);
  - the operator's word, in a dev session, or in a test session before its first test arm starts.
- **No pod is alive while the agent proposers think.** Their rounds run between sessions, never on a billing pod. The
  self-proposer is the pod's own work, so its generation is billed and costed above.

## Independence

- **We are the claimant.** The rules, the code (committed and pushed before each pod, fetched by the pod at AUDIT_SHA
  and checked file by file against CODE.sha256; a runner that differs stops the run, and the code's address cannot be
  overridden), every candidate, every record and every dev packet are public. The rules are sealed by commit and
  OpenTimestamps before any run. The test sets are committed by hash before any run.
- **The replayer.** The paper's authors will be invited to replay any result that passes the bar, after a first
  result. The replayer order is fixed in FINALISTS.json before test-1 is unlocked: the paper's authors, then one named
  outside replayer, someone who has independently re-run our kits before, named in FINALISTS.json. Each has 30 days
  from the invitation. The replayer says publicly (a comment on the lane's GitHub issue) when each run starts, before
  its answers exist; X1 is decided on the first announced run that completes, and every announced run is published,
  complete or not. A run not announced decides nothing. The record names the replayer. A fallback replaces the authors only if the authors decline or deliver nothing in
  time. Before the word "works" is used, the replayer re-runs the frozen spec and the base on test-1 at S82 on their
  own stack, from the published `prompts.jsonl` (row X1). Their raw answers are graded by both our graders, and by
  their own grader if they have one, whose result is recorded beside ours. Until X1 is CERTIFIED, the public words are
  "passes our bar, not yet replayed".
- **No audit of our own result by us alone.**
  - Besides the replay, a reader from another model family (Astra) red-teamed these draft rules before they were
    sealed (1 Dec, 60 findings; `RED-TEAM-ANSWERS.md`), and reads FINALISTS.json before test-1 is unlocked. Its
    findings are published with our answers.
  - The authors of arXiv 2611.21885 are told only after a first result, by the operator.
- **Nothing in this lane is sent, posted or announced without the operator's word.** Records are not announcements:
  every record is pushed whatever it says.

## Records
- `corpus/weight-edits/`: the dev draw and its record (E5's count included), SEALED.json, each unlock's record (the
  salt, the file, the class mix, `prompts.jsonl`), the candidates (`candidates/<identity>.json`, each with its arm and
  effect key), the agent rounds (briefs, proposals, rationales, agents' reports), the self rounds (`self/S1`, `self/S2`:
  the committed instruction, each prompt and its sha256, every sample, every admission or refusal, the funnel counts),
  FINALISTS.json, the run directories, `spend.json`, and RunPod's pod and billing list for the lane's window.
- The source readings of every F0 target (`QK-NORM-READ.md`), sealed with these rules.
- `certs/weight-edits-dev.json` (per candidate: dev rows, COMPUTED only; dev decides nothing). `certs/weight-edits-test.json`
  (rows W1, X1, W2 and X2 and the integrity rows per finalist, every finalist's lengths, and the Python and node
  versions; per arm and grader, the counts of CORRECT, WRONG and REFUSED and of each clause of the answer rule; per
  comparison and grader, the 3 × 3 table of base verdict against edit verdict, with the both-REFUSED pairs split by
  same and different prediction, H, δ_worst and δ_best, on test-1, test-2, MATH-500 and every replay). The dev record gives, per
  candidate, its lengths on dev (sums, ratio, sign counts, cut shares) and the gap between its floor and adverse δ, with
  the REFUSED pairs behind it, COMPUTED.
- The code list is hashed in `corpus/weight-edits/CODE.sha256`, as Stage 3's `STAGE3-CODE.sha256` was.
- The red-team: `astra-redteam/` (Astra's report, the desk's verifications) and `RED-TEAM-ANSWERS.md`.

## Amendments

### A1 (2026-12-02 17:20 UTC, committed and stamped before the sealed draw): candidates existed when the salt was fixed

**What the rules say** ("Sealing", the unlock paragraph): the timestamp of the sealed sets "proves the salt was fixed
before any candidate other than R0 existed and before any test answer".

**What happened.** The rules were sealed on 2026-12-01 at 20:39 UTC (commit 549bdba3). Agent round 1 was run at
US$0 and committed at 20:52 UTC the same day (commit d22904f3): twelve candidate definitions, five of them queued for
session 1a (`corpus/weight-edits/ROUND1-SLOTS.json`, `candidates/`). The sealed draw had not been made then and has
not been made at the time of this amendment. So the salts of test-1 and test-2 will be fixed AFTER the twelve round-1
definitions existed, and the sentence above will not hold as written.

**Why.** The operator chose on 1 December to start round 1 before the draw and the top-up, on the desk's
recommendation. The desk did not check that choice against this sentence. The error is the desk's.

**What holds instead, and replaces that clause for every public sentence about this lane:** the timestamp proves the
salt was fixed before any candidate was EVALUATED and before any test answer. When the salt is fixed: R0 and the twelve
round-1 definitions exist as definitions only; no pod of this lane has been created; no candidate, and not the
unedited base at this lane's settings, has produced an answer on any problem; `certs/weight-edits-dev.json` does not
exist. Every later candidate (round 2, the self arm) is proposed after the salt is fixed, as the rules intended.

**What it weakens.** The rules already say the timestamp does not prove the committed salt was the first one drawn,
and that a drawer could choose by what is public. "What is public" now also includes the terms of the twelve
round-1 definitions. A definition carries no result on any problem; choosing a draw by it would need the edits'
effects, which nothing has measured. The custody statement ("Custody is ours") is unchanged and still the only thing
that excludes a chosen draw.

**What does not change:** the bar, the levels, the readings, the sets' construction, the order of the looks, the
ceilings, the code (`corpus/weight-edits/CODE.sha256` is unchanged).

**The files.** The rules as sealed on 1 December are kept byte for byte in `PREREG-sealed-2026-12-01.md` (sha256
bed8c1eb…, the bytes of this file before this section) with their OpenTimestamps proof,
`PREREG-sealed-2026-12-01.md.ots` (the proof that was `PREREG-draft.md.ots` until now). This file with its amendments
is stamped again as `PREREG-draft.md.ots`.

### A2 (2026-12-02 18:03 UTC, committed and stamped before session 1a's pod is created): the candidate files as the pod reads them, and where the balance is read

**1. The candidate files.**

*What the rules say* (row P2; "Identity and duplicates"): `family.py` ADMITS the spec, and anything it does not admit
is REFUSED.

*What happened.* On 1 December the desk wrote the six files of session 1a's queue,
`corpus/weight-edits/candidates/<identity>.json` (commit d22904f3). Beside each proposer's spec it added four fields of
its own: `arm`, `identity`, `effect_key`, `bytes_key`. `family.py` refuses a spec with an unknown field. The pod would
have refused all six candidates at the build, and the session would have stopped after the second (the P2 stop rule),
with the base arm paid for and nothing screened. The desk found it on 2 December, before any pod, by running each file
through `apply_family.py keys` while it wrote the session's manifest. The error is the desk's: the files were never
run through the admission they exist for.

*What changes.* Each of the five slots' files is now the proposer's own file, byte for byte: its sha256 is the
`file_sha256` that `corpus/weight-edits/ROUND1-SLOTS.json` recorded on 1 December. R0's file is the 1 December file
without the four fields (R0 has no proposer file). The manifest `corpus/weight-edits/sessions/1a.json` pins all six by
sha256.

*What does not change:* every candidate's terms, identity, effect key and bytes key (re-derived from the new files and
equal to ROUND1-SLOTS.json), the queue and its order, and every file of the code list (`CODE.sha256` is unchanged). The
files as written on 1 December stay in the history at d22904f3.

**2. Session 1a's manifest names no earlier proposal.** Its `screened` and `proposals` lists are empty. Nothing was
screened before 1a. The slot rule already left out round 1's equal-effect proposal (astra-r1-3 = claude-r1-1); listing
the twelve proposals would make the planner refuse claude-r1-1 as a duplicate of a proposal that is not in the queue.
The committed proposals enter the duplicate list in session 1c, for the self arm, as the rules say.

**3. Where the balance is read.**

*What the rules say* ("Stop rules"): the desk reads the RunPod balance at every pull, every 5 minutes.

*What happens.* The desk's pull loop (`tools/weight-edits-watch.py`, around Stage 3's `pull.py`) holds no RunPod
credential. The balance is read by the control session each time the loop hands back: when the arm in the pod's phase
changes, and at least every 30 minutes. The threshold is unchanged (US$2 above the session's remaining projection),
and so is the pod's own deadline, which holds the ceiling whatever the desk does. The balance read before 1a's create
is US$160.09 against a ceiling of US$32.

**What was checked before the create, at US$0.** The committed `run.sh` ran at the desk from start to seal on session
1a's real manifest, against stand-ins: no GPU, no model, an answering stub in place of the engine, a stand-in shard 11
that holds the real bytes of the 305 F0 tensors and zeros elsewhere, the second reader on its pure backend. In the
desk's copy the two paths were redirected, the setup step was replaced by a copy of the tree the pod fetches (built
from the committed blobs, every sha256 as pinned), the runner's check against its own bytes was left out, and one line
was adapted to the desk's bash 3.2 (it refuses an empty array under `set -u`; bash 4.4 and later accept it, and the
pod's bash version is read at the start of the session). All seven arms finished, the six candidates were built from
the real base bytes with the keys ROUND1-SLOTS.json records, and the final seal re-hashed clean (96 files). This proves
nothing about the engine, torch or the host: `setup.sh` and the torch reader still run for the first time on the pod.

**The files.** The rules with A1 (sha256 53a30ccc…, this file's bytes at commit f7a720b7) keep their OpenTimestamps
proof as `PREREG-with-A1-2026-12-02.md.ots` (the proof that was `PREREG-draft.md.ots` until now; it verifies against
`git show f7a720b7:notes/weight-edits-2026-11-29/PREREG-draft.md`). This file with A2 is stamped again as
`PREREG-draft.md.ots`.

### A3 (2026-12-02 22:12 UTC, committed and stamped before session 1b's pod is created): a reading of the slot rule, the hourly price, and 1b's manifest

**1. The slot rule when a duplicate is met.**

*What the rules say* ("The agent arm", "Rounds"): "Slots are filled alternately (Claude #1, Astra #1, Claude #2, …),
skipping duplicates", and for round 2, "Slots are filled alternately until 4 are filled".

*What happened.* In round 2 both proposers ranked the same edit, `dt_shift ALL 1`: Claude first (claude-r2-1), Astra
second (astra-r2-2). The sentence admits two readings at that point. Read as one interleaved list with the duplicate
left out, the slots are claude-r2-1, astra-r2-1, claude-r2-2, claude-r2-3. Read as slots that alternate between the
proposers, a duplicate's slot going to the same proposer's next candidate, they are claude-r2-1, astra-r2-1,
claude-r2-2, astra-r2-3. Slots 1 to 3 are the same; slot 4 differs. Round 1's slots are the same under both readings.

*The reading applied, from round 2 on:* the slots alternate between the two proposers; on its turn a proposer's slot
takes its next admitted candidate that is not a duplicate; if one proposer's list is exhausted, the other's continues.
Slot 4 of round 2 is astra-r2-3 (`dt_shift ALL 7/8; alog_shift ALL -1/8`). claude-r2-3
(`dt_shift ALL 3/4; gain_scale final_norm ALL 11/10`) is not screened in session 1b.

*Why this reading.* It keeps the alternation the sentence names, two slots for each proposer. It is the principle the
rules state for the two arms ("its slot passes to that arm's next admitted candidate"). And the desk that applies the
rule is itself a Claude: of two readings it takes the one that does not favour Claude's list. The desk decided it, on
2 December, after both proposers had reported and before any round-2 candidate was evaluated; the operator was told
in the same hour. Both readings and their slots are in `corpus/weight-edits/ROUND2-SLOTS.json`.

**2. The hourly price.**

*What the rules say* ("Stop rules"; the runner's header): PRICE_PER_HOUR is the price read from the RunPod catalog at
the create.

*What session 1a showed.* RunPod bills the pod's 160 GB of container disk beside the catalog's GPU price: a full hour
cost US$5.3139 (GPU 5.2917, disk 0.0222) against the catalog's US$5.29. A deadline computed from 5.29 lets the billed
charge pass the ceiling by about 0.4% if a session runs to its last second.

*What changes, from session 1b on:* PRICE_PER_HOUR is the catalog price plus the disk's hourly charge, rounded up to
the cent (US$5.32 at today's catalog price). The only effect is an earlier deadline (134 s earlier for 1b); the ceilings
are unchanged and now hold in billed dollars. Session 1a was billed US$19.33 of its US$32
(`corpus/weight-edits/spend.json`), so the difference did not matter there.

**3. Session 1b's manifest names no earlier proposal**, for the reason A2 gives for 1a. An edit proposed in round 1
and not screened may be proposed again in round 2 ("A candidate is screened once"): claude-r2-1 is round 1's unscreened
claude-r1-4. Listing the committed proposals would make the planner refuse it as a duplicate of its own earlier
proposal. The manifest's `screened` list holds the six candidates of session 1a, with the keys the dev record gives
them; duplicates of those are refused, as the rules say. The committed proposals enter the duplicate list in session
1c, for the self arm.

**What was checked before the create, at US$0.** Session 1b's manifest ran at the desk from start to seal against
the same stand-ins as before (A2): the base's fingerprint, the four screens, the confirmation choice computed on the
"pod" from session 1a's real answers (it chose R0, claude-r1-3 and astra-r1-1, as the desk's recorder does), the three
confirmation arms, the base at S82, the second fingerprint, the seal (109 files, re-hashed clean). The stand-in's
answers are not the model's, so this says nothing about any edit, the engine at 81,920 tokens or the host.

**The files.** The rules with A1 and A2 (sha256 6b5b9a47…, this file's bytes at commit bffa366e) keep their
OpenTimestamps proof as `PREREG-with-A2-2026-12-02.md.ots` (it verifies against
`git show bffa366e:notes/weight-edits-2026-11-29/PREREG-draft.md`). This file with A3 is stamped again as
`PREREG-draft.md.ots`.

### A4 (2026-12-03 10:27 UTC, committed and stamped before FINALISTS.json is frozen and before test-1 is unlocked): no outside replayer is named, and session 2's ceiling

**1. No outside replayer is named at the freeze.**

*What the rules say* ("Both arms: the freeze"; "Independence", "The replayer"): FINALISTS.json holds the replayer
order, "the paper's authors, then one named outside replayer, someone who has independently re-run our kits before",
fixed before test-1 is unlocked; "A fallback replaces the authors only if the authors decline or deliver nothing in
time."

*What happens.* The operator decided on 3 December 2026 not to name an outside replayer: the lane does not wait on an
outside party, and the work continues. FINALISTS.json is frozen with the replayer order "the paper's authors" and no
second name.

*What it weakens, and it weakens only our own claim.* There is no fallback. Rows X1 and X2 ("replayed") can be
CERTIFIED only by a replay from the paper's authors, under the same integrity checks. If they decline or deliver
nothing in their 30 days, no replay exists and the public words stay "passes our bar, not yet replayed" (W1) and the
corresponding words for W2: the word "works" is not used. Naming a replayer after test-1 is unlocked would be a new
stage with its own amendment, and such a replay would be labelled as named after the unlock.

*What does not change:* the bar, the levels, the looks, the sets, the graders, the invitation to the paper's authors
after a first result, the rule that every announced replay is published, and the second model's reading of
FINALISTS.json before test-1 is unlocked.

**2. Session 2's ceiling.**

*What the rules say* ("Cost and stop rules"): session 2 is re-costed from session 1b's measured S82 calibration before
it is created, and "its ceiling, the projection × 1.10 for the base and every finalist, is stated in a dated amendment
committed before the create".

*The calibration* (session 1b, the base on dev-B at S82, `corpus/weight-edits/runs/1b/arms/base/`): 245 answers in
2,985.2 s, none cut at 81,920 tokens. By `cost.py`'s definition the tail is the time from the last moment with more
than 50 sequences in flight to the arm's end, 1,635 s, and the bulk is (2,985.2 − 1,635) / 245 = 5.512 s per answer.

*The queue* (by the fixed rules, from `certs/weight-edits-dev.json`): the base, then the accuracy finalists
astra-r2-3 and claude-r1-3, then the efficiency finalist claude-r2-1. Four arms, three looks on test-1 (two W1, one
W2), each at 0.05 / 5 as sealed: the level per look is not moved because fewer looks are used.

*The projection* (`cost.py --price 5.32 --bulk82 5.512 --tail82 1635`): 7,267 s per arm of 1,000 problems, so
1,800 + 4 × 7,267 = 30,868 s = 8.57 h = US$45.62 at US$5.32 per hour (the catalog's 5.29 plus the disk, amendment
A3). Times 1.10: US$50.18.

*The ceiling:* **US$51** (the projection × 1.10, rounded up to the dollar), in place of the sealed US$110. The
operator approved it on 3 December 2026. The planner's own funding check must still pass at the create, with the
calibration's rates in the manifest.

**The files.** The rules with A1, A2 and A3 (sha256 680db73d…, this file's bytes at commit f1621b54) keep their
OpenTimestamps proof as `PREREG-with-A3-2026-12-02.md.ots` (it verifies against
`git show f1621b54:notes/weight-edits-2026-11-29/PREREG-draft.md`). This file with A4 is stamped again as
`PREREG-draft.md.ots`.

### A5 (2026-12-03 10:54 UTC, committed and stamped before test-1 is unlocked): what the second reader found in the freeze

A reader from another model family (GPT-6.2 Astra) read FINALISTS.json on 3 December, as the rules require before
the unlock: 18 findings (2 blockers, 6 major, 8 minor, 2 notes) in `astra-finalists/work/FINDINGS.md`, each answered
in `astra-finalists/ANSWERS.md`. It re-graded all 5,390 practice answers with both graders and re-derived the
confirmations, the finalists, the efficiency pick, the queue and the looks: they are as frozen. This amendment states
what its findings change or make us declare. Nothing here changes a finalist, the order, a look, a level or a set.

**1. Session 3 runs the whole qualified queue, or it does not run** (findings 1 and 8).

*What the rules say.* "A finalist that qualified is never left out for cost: if the money is short, the rest wait for
the next session in that order." And: "A session whose set already has a started finalist arm is refused; a qualified
finalist whose arm never started is REFUSED on resources and named."

*What the reader found.* The two sentences cannot both hold, and the planner accepts a manifest that holds only the
first of the qualifiers. With test-1's results in hand the desk could choose how many qualifiers to fund, and the
rest would be lost for good.

*What holds from now on.* Session 3 is created only with a manifest whose queue is the complete list of test-1's
qualifiers, in FINALISTS.json's order, and only when the planner's funding check passes for that whole queue with the
calibration's rates and the balance holds its ceiling plus US$5. If the money is short, session 3 waits for money;
it never runs a part of the queue. The sentence "the rest wait for the next session in that order" is withdrawn. A
resource failure inside the session is what the rules already say: that finalist is REFUSED on resources and named,
and no later session runs on that set. The planner learns its in-session rate for a two-set arm from the longer of
the two wall times over the sum of the answers, which is too fast (finding 8); because the whole queue is funded at
the create from the calibration's rates, an arm the planner starts has the time those rates give it.

**2. A replay is REFUTED only if the undecided pairs cannot close the gap** (finding 2).

*What the rules say.* Rows X1 and X2 call a replay REFUTED when it "gives base − edit > 0 with p < 0.05 under the
reverse adverse reading of both graders" (X2: p < 0.025 for each half). "The undecided bound" names W1 and W2 for the
further condition δ_best < 0.

*What the frozen recorder does.* It asks δ_best < 0 in X1 and X2 as well. The reader's case: 1,000 pairs, six where
only the base is right, none where only the edit is, six where both answers are REFUSED; reverse p = 1/64, δ_best = 0;
the written rows say REFUTED, the recorder says REFUSED.

*What holds, on the reader's recommendation:* the recorder's rule, in X1 and X2 as in W1 and W2. A replay is REFUTED
when the base is ahead under the reverse reading of both graders at the row's level AND δ_best < 0. This makes REFUTED
harder to reach, which is in our favour, so: whenever the first half holds and only the bound keeps the row from
REFUTED, the public sentence says so in words, with the replay's p and the number of undecided pairs.

**3. What round 2's proposers were given beyond the rules' list** (finding 3). The rules name dev packets (with F0,
the Stage 3 records, the paper and the engine's code). Both round-2 briefs also listed the twelve round-1 proposals by
their ranked ids, the six that were not screened included, and said an unscreened one could be proposed again; and five
of the six packets carry the proposer's own rationale, because since A2 the candidate files are the proposers' bytes.
Both proposers then ranked round 1's unscreened claude-r1-4 (`dt_shift ALL 1`), Claude first and Astra second; it is
claude-r2-1, the efficiency finalist. What the extra inputs changed cannot be recovered. The briefs' sentence "a cut
answer counts as wrong" was also too strong: an answer cut at the cap whose thinking had closed with a correct boxed
answer would count; none of the cut answers in the six packets did.

**4. Session 2's launch, fixed before the unlock** (finding 4).
- Its manifest is committed now: `corpus/weight-edits/sessions/2.json`, sha256 9906dccb…, with `started: []`. The
  generation file it names does not exist yet; after the unlock its bytes must hash to SEALED.json's pin, or nothing
  is created.
- **When an arm has started:** when the pod's planner has returned it as the next action (the arm's `outcome.json`
  exists; the "next:" line in `_phase.log`). That is the earliest moment the records show, and the least favourable
  to us. The desk may delete the pod only before the base arm has started in this sense (a failed setup). After it,
  session 2 is spent whatever happens: no second pod runs on test-1.
- **The start command** is the runner's own, prefixed with `ulimit -Sn "$(ulimit -Hn)" 2>/dev/null;`. The client
  opens one connection per problem, 1,000 at once, twice what any session has run, and a container's default soft
  limit of open files can be 1,024. The start command is outside the sealed code; nothing the pod runs changes. The
  desk may read a container's limits beforehand on a separate short-lived pod with the same image, which serves no
  model and fetches no set; if it does, the pod's charge goes into `spend.json` as a probe.
- The create-time price and balance go into the session's watch log, and at every hand-back the balance, the
  remaining projection and the stop decision (finding 6).
- Before test-2 is unlocked, the test-1 record states each frozen look's outcome, look by look.

**5. A4 corrected** (finding 5). A4 says naming no outside replayer "weakens only our own claim". That is wrong in one
respect: without a fallback there is also no second party whose replay could refute a result if the authors do not
run one. The rest of A4 stands. The replay's conditions are the rules': a public announcement before any answer
exists, the first announced run that completes decides (an adverse one included), every announced run is published,
30 days from the invitation. FINALISTS.json's note "the first complete replay" means that. With no eligible delivery,
X1 and X2 are REFUSED. The desk publishes the invitation's time, the announcements, the order of completion, the
receipts, the base-shard hashes and the authors' own grader's result if they have one.

**6. Balance reads that missed A2's schedule** (finding 6). A2 promised a read at each hand-back and at least every
30 minutes. The logs show longer gaps: 38 min 12 s and 40 min 54 s in session 1b (the control session was waiting on
the operator's answer to a question), gaps over 30 minutes in 1a and 1c, and in 1c no read between 05:00:26 UTC and
the delete at 05:32:31. No stop was missed: the lowest balance read was US$105.10 and every session ended under its
ceiling. In the test sessions the control session asks the operator nothing that holds the loop while a pod runs.

**7. Who qualified on test-1 is read from one committed record** (finding 7). The test-1 record is committed before
test-2 is unlocked, and session 3's amendment pins it by sha256. Session 3's queue is that record's list. If the
recorder is run again later and a comparison on another set or on a replay fails its second computation, the frozen
recorder would clear that finalist's rows on every set; the test-1 record as committed is kept beside any later one,
and both are published.

**8. Smaller corrections** (findings 9 to 18; the answers file has each).
- A1 says no candidate, "and not the unedited base at this lane's settings, has produced an answer on any problem".
  Too broad: the base answered Stage 3's 490 problems at the card's sampling and 32,768 tokens on 28 November (arm C),
  and the proposers were given those answers. What holds: no answer existed on this lane's draws.
- A3 calls US$19.33 session 1a's bill. That was two balance reads while the billing was settling; the settled bill is
  US$19.55 (`spend.json`). The practice stage's three pods and no other are in RunPod's account-wide billing list
  for the window, `corpus/weight-edits/runpod-billing.json` (US$58.11).
- The dev record's CODE rows say `passed: false` in all three sessions because no frozen code list existed when they
  were written; the pods' code list equals the desk's, and with FINALISTS.json's pin the same check passes for all
  three. Its field `paired_across_sessions` is wrong for dev-B: every dev-B pair crosses sessions (the base's answers
  are session 1a's). FINALISTS.json's `spec_sha256` repeats the identity; the submitted files' own sha256 are in
  `corpus/weight-edits/packets/INDEX.json`, with every practice arm's spec, keys and answer files (packets were
  written only for the six candidates round 2 read; the index says how to rebuild any other).
- Round S1 of the self arm had 11 duplicates among its 24 admitted items, not the 10 its record counts: one edit
  proposed twice after the last slot was filled was not counted. Of the 10 recorded, 9 repeat a committed agent
  proposal and 1 repeats an earlier slot of the round. No slot changes.
- The pods ran the Python grader's and answer rule's controls; no Node was on the pod, so the JavaScript controls ran
  at the desk only. Before any test answer is graded, the desk runs both graders' full controls (the slow case
  included) and the known G2 vector, and keeps their outputs.
- Session 1a has one capture of the base's fingerprint and no repeat within the session; the base's fingerprint is
  the same in all seven captures of the three sessions. Session 2's manifest holds no repeat either; its record says
  how many captures it has.
- Desk tools outside `CODE.sha256`, none of which grades or selects: `tools/weight-edits-watch.py` (the pull loop),
  `.github/workflows/weight-edits-pull.yml` (a second pull off the desk, used in 1c and not needed),
  `tools/weight-edits-session2.py` (session 2's manifest), and the lane page's two builders.

**The files.** The rules with A1 to A4 (this file's bytes at commit b788e9c6) keep their OpenTimestamps proof as
`PREREG-with-A4-2026-12-03.md.ots` (it verifies against
`git show b788e9c6:notes/weight-edits-2026-11-29/PREREG-draft.md`). This file with A5 is stamped again as
`PREREG-draft.md.ots`.
