# Desk verification V3: Astra's red-team, sections 5, 6 and "Other" (A5-1…A5-7, A6-1…A6-8, A9-1…A9-9)

Written 2026-12-01 ~17:40 UTC on the Mac, with no network, no pods and no edits outside this file. The report checked
is `notes/weight-edits-2026-11-29/astra-redteam/work/REPORT.md`. Every quote in these 24 findings was compared with
its file at the cited lines, and **all 24 match**. Every cost and time number was worked out again with `python3 -I`
from Stage 3's records: `certs/qwen-self-rewriting-stage3.json` and the run folder
`corpus/qwen-self-rewriting/runs/stage3/6muofpeqzx8fax/` (`{A,B,C}/metrics.jsonl`, `responses.jsonl`, `meta.json`,
`_serve_args.txt`). **All of Astra's arithmetic reproduces.**

Severity scale. BLOCKER means a false "works", a test leak or a hidden look is possible. MAJOR means something that
can be argued after a result. The self arm against agent arm comparison is COMPUTED only, so a fairness finding that
cannot produce a false "works" is not a BLOCKER here.

## Summary

| id | Astra | verdict | desk | one-line fix |
|---|---|---|---|---|
| A5-1 | MINOR | PARTLY | NIT | Keep the template. Add one gaps sentence: the wording is one fixed choice, and its effect is not measured. |
| A5-2 | MAJOR | PARTLY | MINOR | Replace the two-term syntax skeleton in `describe()` with a per-term grammar. Keep the alphabetical order. |
| A5-3 | MAJOR | PARTLY (sharper) | **MAJOR** | Order the excerpts by the dev draw **key**, not by problem id (id order drops the hardest pool block). Qualify on grade3 WRONG only and print grade3's reason. Correct the README's "nothing about lengths" claim. |
| A5-4 | MAJOR | PARTLY | MINOR | Withdraw the "no worked example" claim: the table rows are worked examples. Fix the 1a run order. |
| A5-5 | MAJOR | PARTLY | MINOR | Agent round-2 proposals are committed before 1c starts. A self duplicate is checked against every committed agent proposal. One rule in all three files. |
| A5-6 | MAJOR | PARTLY | MINOR | Replace PREREG l.254 with the fenced-block contract. Publish the funnel counts per round. |
| A5-7 | MAJOR | PARTLY (headline not confirmed) | MINOR | Add a packet-mismatch rule for S2. The rendered prompt is already recorded in full. |
| A6-1 | MAJOR | CONFIRMED | MINOR | Re-cost session 2 from 1b's measured S82 bulk and tail, each measured separately. |
| A6-2 | MAJOR | PARTLY | NIT | "bounded by" becomes "estimated from". Stage 3 measured 50–59 tok/s per sequence at 7–8 in flight. |
| A6-3 | MAJOR | CONFIRMED | MINOR | Always re-cost session 2 (no 25% trigger). "Rate" means measured seconds per answer. |
| A6-4 | MAJOR | CONFIRMED | MINOR (operational: fix in the runner now) | Arm the self-delete timer before any fetch or setup. A failure deletes the pod, never `sleep infinity`. |
| A6-5 | MAJOR | PARTLY | MINOR | The desk reads the balance at every pull. The create check counts the ceilings of the other live pods. |
| A6-6 | MAJOR | CONFIRMED | **MAJOR** | Fix session 2's queue order at the freeze and fund all 5 arms before the create. Once a test arm has started, the operator's word does not stop the session. |
| A6-7 | NIT | CONFIRMED | NIT | Print the 1c total from the unrounded values (16,953 s). |
| A6-8 | MAJOR | PARTLY | MINOR | State what the totals exclude, and keep a cumulative billed-spend ledger. |
| A9-1 | BLOCKER | CONFIRMED (+ P4 is not gated in the inherited recorder) | **BLOCKER** | The recorder checks declared values, not only equality across arms. P4 gates W1/X1. No `plain` fallback. |
| A9-2 | MAJOR | CONFIRMED (bounded by characters; no tokenizer on disk) | **MAJOR** | E5 (rendered prompt > 2,048 tokens) applied to the public universe before the dev draw. S82 `--max-model-len 83968`. |
| A9-3 | MAJOR | CONFIRMED | **MAJOR** | The seal is the last write. Writers are waited on, not polled. A seal mismatch is never repaired after values are seen. |
| A9-4 | MAJOR | PARTLY | MINOR | Two sentences: near-duplicates remain, and "alike" overstates. |
| A9-5 | MINOR | PARTLY ("88%" is correct as worded) | NIT | Replace "the base's own best settings" with "the model card's recommended settings, held fixed". |
| A9-6 | MINOR | CONFIRMED | NIT | Label the power numbers "W-a alone, normal approximation". |
| A9-7 | MAJOR | CONFIRMED | **MAJOR** | One integrity → verdict table, P4 included. |
| A9-8 | NIT | CONFIRMED | NIT | "Mon 1 Dec" becomes "Tue 1 Dec". |
| A9-9 | NIT | CONFIRMED | NIT | Leave the pinned `stats3.js` alone. The new recorder states the flat input and self-tests it. |

**Counts by desk severity: BLOCKER 1 · MAJOR 5 · MINOR 11 · NIT 7 (24 findings).**

The desk found five things Astra did not report, set out under the findings below:
- (a) Stage 3's recorder computes P4 but leaves it out of the verdict gate (A9-1/A9-7).
- (b) In the pool, problem-id order has strong block structure, so truncating excerpts by id hides the hardest block's
  failures (A5-3).
- (c) The excerpt label list has no entry for grade3's "an empty \boxed{}" (A5-3).
- (d) The operator's-word stop lets session 2 be stopped after some test-1 answers have been pulled (A6-6).
- (e) One over-long prompt makes the whole 1,000-problem arm incomplete, because the client marks the arm incomplete on
  any error (A9-2).

---

## Section 5: the self-proposer

### A5-1 · Astra MINOR · PARTLY · desk NIT
- **Quotes.** They match the prompt file at l.21, l.28 and l.129–131.
- **The claim.** The first-person framing ("your own weights") is the operator's design: the arm exists to mirror the
  paper's self-edit (PREREG l.10).
- **Astra's fix would remove the arm's premise.** A third-person "task-only" description is not more neutral. It is a
  different arm.
- **The chance sentence.** It is a true statement, and the agents receive it word for word.
- **"You may propose fewer, or none".** This removes pressure to fill slots. It is no push toward caution.
- **The wording influences.** They are plausible, not measured, and no verdict depends on them.
- **Balanced wording variants.** These would be ceremony: another arbitrary choice, applied several times over.
- **Fix.** One sentence in PREREG "What this lane cannot establish", in the self-arm bullet:
  > "Its prompt is one fixed wording (first person, the chance sentence, 'you may propose fewer, or none'); the effect
  > of that wording on what it proposes is not measured."

### A5-2 · Astra MAJOR · PARTLY · desk MINOR
- **Confirmed by running `python3 -I family.py describe`.**
  - The order is alog_shift, dt_shift, gain_scale.
  - The grids run in ascending order, and the groups start with ALL.
  - The syntax block is a two-term skeleton: one shift followed by one gain_scale (family.py l.379–382).
- **Ordering.** Alphabetical order and ascending grids are one reproducible choice. A seeded per-sample rotation would
  be another arbitrary choice and is not an improvement.
- **The real defect is the skeleton.** It is a structural example: two terms, one of each kind. That contradicts the
  claim "syntax with placeholders only, and no worked example" (PREREG l.234–235; prompt file l.126), and it plausibly
  pulls proposals toward that shape. The fix costs nothing.
- **Fix.** In `family.py describe()`, replace the three syntax lines (l.379–382) with:
  ```
  "Syntax. An edit is {\"terms\": [<term>, ...]} with 1 to %d terms. Each term is one of:",
  '  {"op": "alog_shift", "group": "<group>", "value": "<v>"}',
  '  {"op": "dt_shift", "group": "<group>", "value": "<v>"}',
  '  {"op": "gain_scale", "target": "<target>", "group": "<group>", "value": "<s>"}',
  "Terms may be of any ops, in any order and mix. Values are written as fractions or decimals, exactly from the lists above."
  ```
  The `describe` output is part of the sealed family block, so this change must land before the seal.

### A5-3 · Astra MAJOR · PARTLY, sharper than Astra · desk MAJOR
- **Quotes.** They match the prompt file at l.55, l.82–86 and l.93–95.
- **Astra's structural worry (id order) is real, and larger than she showed.** The pinned DeepScaleR pool is ordered
  in source blocks:
  - The first fifth carries solutions (672 empty solutions), and the other four fifths have none (8,063 empty each).
  - On Stage 3's arm C (card settings, S32, which is exactly the dev screening setting), accuracy by pool fifth is
    0.75 / 0.79 / 0.71 / **0.39** / 0.89.
  - Of C's 108 grade3-WRONG answers, 59 come from the last two fifths (53 from the 4th).
- **How many excerpts fit.** Mean excerpt length on C is about 1,920 characters. At dev-A scale (about 54 qualifying
  failures, 12,500 tokens of room) roughly 40% of the excerpts fit.
- **The effect of the order.** Keeping the first 41% of C's failures:
  - by id keeps fifths {0: 19, 1: 19, 2: 6} and **drops every failure from the hardest block**;
  - by draw key keeps {0: 9, 1: 9, 2: 3, 3: 21, 4: 2}, in proportion to where the failures are.
  - This is a measured, systematic selection, not an arbitrary one. The key is already in every dev row (the Stage 3
    rule writes `key`), so the fix is free.
- **Other parts of the finding.**
  - *Columns.* The table shows what the agents' packets show (δ, δ_F, cut shares, mean lengths; README l.83), so
    there is no asymmetry. But README l.127, "Nothing is said about lengths, cut-offs or loops beyond the grading
    rule", is false: the table has "cut at the limit" and "mean tokens", and the excerpts say "cut at the token
    limit". Fix the claim, not the table.
  - *The rule "WRONG, or finish `length`".* grade3 grades a closed, cut-after-the-box answer CORRECT (its own K3
    case, grade3.py l.78), and Stage 3's arm B had one length + REFUSED answer.
    - Both cases contradict the rule as written.
    - The label list also has no entry for grade3's reason "an empty \boxed{}" (grade3.py l.56).
    - Every length answer whose thinking never closed is already WRONG, so the "or length" clause adds nothing but
      conflicts.
  - *A bigger S2 table removes excerpts.* True, but at most 2 rows of about 80 tokens each: NIT.
- **Fix.** Replace prompt-file l.82–84 with:
  > "- **Which answers qualify:** the unedited weights' dev-A answers that `grade3.py` grades WRONG (whatever their
  > finish reason). CORRECT and REFUSED answers are not shown.
  > - **Order and numbering:** by the dev draw's `key` (the sha256 sort key of the public draw), ascending, k = 1, 2, …
  > in that order; truncation drops the highest k."

  In the excerpt format, `graded {{…}}` becomes
  `graded wrong{{": " + grade3's reason if it is one of "the thinking never closed", "no closed \boxed{} after the thinking", "an empty \boxed{}"}}`.

  Replace README l.127 with:
  > "Lengths and cut-offs appear only as the facts the agents' packets also carry: the table's finished, cut and
  > mean-token columns, and each excerpt's finish line."

  Optionally, the README could also say "first 2,000 characters" for the problem cut. No change is needed there.

### A5-4 · Astra MAJOR · PARTLY · desk MINOR
- **Quotes.** They match.
- **Not confirmed: the model "familiar with the paper".** Qwen3.5-27B at 81a287ca predates arXiv 2611.21885, which
  evaluated it, so the model cannot know the paper's edit. Hiding the R0 label is enough.
- **Confirmed: worked examples.** Every table row prints a real edit in canonical JSON. The results table is a set of
  worked examples, which contradicts PREREG l.235 and l.247 ("no worked example") and prompt-file l.126.
- **Confirmed: unfixed row order.** The rows are in run order, and the order of 1a's six candidates is not fixed
  anywhere. The PREREG only says the base runs first.
- **The S1 versus agent round-1 information gap.** This is declared (S1 mirrors agent round 2) and is not a defect.
- **A seeded row order.** This would be no better than a fixed rule.
- **Fix.**
  - PREREG l.235 and prompt-file l.126 get: "the syntax with placeholders only; the only worked examples are the
    screened edits in the results table, which every proposer also sees."
  - Add to the arm-order bullet (l.350): "In 1a the queue is the base, then R0, then the round-1 candidates in slot
    order."

### A5-5 · Astra MAJOR · PARTLY · desk MINOR
- **Confirmed, and an inconsistency besides.** The rules disagree on which list a self proposal is checked against:
  - PREREG l.200: "screened once, under the arm that **proposed** it first".
  - README l.108–110 and prompt-file l.114–115: duplicates are checked against **screened** candidates only.
- **How the order changes things.** If 1c runs after agent round 2 is proposed but before 1b is screened, the
  following happens:
  - A self proposal equal to a committed agent round-2 proposal is admitted by the README rule.
  - It is credited to the agent by the PREREG rule.
  - The arm counts depend on the session order.
- **Disk visibility.** If 1c ran before agent round 2, the agents (which can read the disk) could read the self
  records. "The agents never see the self arm" rests only on the brief.
- **Shared credit for an edit both arms propose.** This is ceremony.
- **Fix.** Replace PREREG l.335–336 with:
  > "1a stays at US$32 and is unchanged by the self arm. Agent round 2's proposals are committed before 1c starts; then
  > 1b and 1c can run in either order (the operator's word). A self proposal whose identity equals any committed
  > agent-arm proposal, screened or not, is a duplicate."

  Make README l.108–110 and prompt-file l.114–115 say "every committed agent-arm proposal (R0, rounds 1 and 2) and the
  round's earlier admissions". The self prompt still shows only 1a's arms (S1) and its own (S2), so nothing it sees
  changes.

### A5-6 · Astra MAJOR · PARTLY · desk MINOR
- **The parser conflict is confirmed and must be fixed before the seal.**
  - PREREG l.254: "take the last JSON list after `</think>`".
  - Prompt contract l.107–108: "the last fenced block that opens with ```json … There is no other fallback".
- **The rest is the declared asymmetry** (PREREG l.50–60), and the comparison is COMPUTED only.
  - Matching the arms' information and budgets is a different design, not a fix.
  - "Only the first N items" and "one sample can fill all slots" are stated to the model and fixed by rule.
- **One measured fact worth stating.**
  - On Stage 3's arm C (card settings), 152 of 490 answers ran past 16,384 tokens.
  - A thinking model given a hard 16,000-token prompt may often hit max_tokens 16,384 while still thinking, which
    yields no edit.
  - The record should show this as a count, not leave it to be inferred.
- **Fix.**
  - Replace PREREG l.254 with: "From each sample, the output contract of `self-proposer-prompt.md` (the text after the
    first `</think>`; the last ```json fenced block; at most N_SLOTS items)."
  - Add to "Admission": "Each round's record gives the counts at every step: requests, replies with the thinking
    closed, replies with a block, blocks that parse as a list, items read, items admitted, duplicates, slots filled."

### A5-7 · Astra MAJOR · PARTLY (headline not confirmed) · desk MINOR
- **Not confirmed: "cannot be reconstructed".** Each round writes the final rendered prompt, its token count, sha256
  and dropped ids before any request (prompt file l.98–99). Every reply is published (l.116; PREREG l.385–386). With
  `packet.py` in CODE.sha256, the evidence is fully reconstructible.
- **Injection: checked on the data.**
  - No pool problem contains `<|im_`, `<|endoftext|>`, `<think>` or `</think>`.
  - No Stage 3 response contains `<|im_`.
  - 11 problems contain triple backticks, which the escape rule already covers.
  - The risk is negligible.
- **Confirmed: no rule for a packet mismatch.** README l.115–117 records whether the pod's verdicts equal the desk's
  `grade3.py` verdicts, but says nothing about what a mismatch does to S2, whose prompt was built from the pod's
  packets.
- **Fix.** Append to README step 4:
  > "If they differ on any answer, the S2 prompt was built from a wrong packet: S2's candidates are recorded and stay
  > screened, but none of them can be the self arm's dev-B candidate (it is chosen among S1's), and the record says why."

  This is one deterministic rule, with no re-run.

---

## Section 6: cost, deadlines and resource refusal

Re-derived, all matching Astra:

| quantity | value |
|---|---|
| bulk per answer at S32 | (3,675.6 − 570)/490 = 6.33796 s |
| bulk per answer at S82 | 9.20272 s |
| tail at S82 | 1,662.27 s |
| one screen | 2,242.80 s |
| one test-1 arm | 10,984.98 s |
| session 1c | 16,953.16 s |
| session 2 | 56,724.92 s = US$83.354 |
| session 2 margin under US$92 | 5,883.8 s |

Measured in C's metrics:
- The tail starts at 3,093 s and ends at 3,663 s, which gives 570 s. The last lone sequence made 1,930 tokens in 30 s
  (64 tok/s).
- Extending C's 42 cut answers to 81,920 tokens gives 8,564,309 / 6,499,925 = 1.3176.

### A6-1 · Astra MAJOR · CONFIRMED · desk MINOR
- **The claim is true, and C's metrics strengthen it.**
  - C's bulk was already **KV-cache bound** at 32,768: `kv_usage` ≥ 0.99 in 92 of 123 samples, and running fell from
    256 to about 165 while about 300 requests waited.
  - At 81,920 tokens one sequence's full-attention cache is 5.0 GiB, so about 13 fit in 68 GiB, against about 32 at
    32,768.
  - The long-answer phase therefore runs at low concurrency.
  - Measured per-sequence speeds: about 28 tok/s at 40–50 sequences in flight and 41–45 tok/s at 11–17.
- **The model is soft.** It covers the extra tokens with 1,000 × (9.203 − 6.338) + 1,092 = 3,957 s per test-1 arm.
  Suppose 8.6% of answers extend by 49,152 tokens (4.23 M tokens) at roughly 13 × 42 ≈ 550 tok/s. That alone needs
  about 7,700 s. Fewer cuts at 81,920 pull the other way. The 1.10 factor has no derivation.
- **The draft already labels this ASSUMED** (PREREG l.35–36; cost.py l.11). The deadline caps the money, and an
  overrun gives REFUSED on resources, never a false verdict. Hence MINOR here. The consequence lives in A6-3 and A6-6.
- **One correction to Astra.** With max-num-seqs 256, the 245-problem calibration is itself KV-bound at S82, so it
  does measure the regime. What it must not do is fold the tail into the per-answer rate.
- **Fix.** Replace PREREG l.341–342 with A6-3's text. Add to cost.py's docstring: "At S82 the per-answer rate and the
  tail are taken from 1b's calibration: tail = the time from the last moment with more than 50 sequences in flight to
  the arm's end; bulk = (wall − tail)/245."

### A6-2 · Astra MAJOR · PARTLY · desk NIT
- **Self-proposal rounds.** Stage 3's measured per-sequence speeds support 45 tok/s for a batch of 8: 49.6–58.7 tok/s
  at 7–11 sequences in flight, at contexts up to 32k (C's last sequences were its longest). Prefill of 8 × 16,000
  tokens takes seconds.
- **"Bounded" is the wrong word.** The S82 tail part belongs to A6-1. "30 tok/s would give 2,208 s" is correct
  arithmetic, but 30 tok/s is not what was measured for one sequence.
- **Fix.**
  - README l.122: "bounded by a lone sequence's speed" becomes "estimated at 45 tok/s per sequence (Stage 3 measured
    50–59 tok/s per sequence with 7–11 in flight)".
  - PREREG l.324 and cost.py l.16–17 change in the same way.

### A6-3 · Astra MAJOR · CONFIRMED · desk MINOR
- **Confirmed.**
  - "Rate" is undefined.
  - A 15% slower bulk adds 5 × 1,000 × 9.2027 × 0.15 = 6,902 s (US$10.14) to session 2. That is more than its 5,884 s
    margin, yet triggers no amendment.
  - One 1a candidate spilled into 1b takes 1b to US$34.94 against a US$35 ceiling; two exceed it.
- **The consequence** is an unfunded last arm, which is A6-6.
- **Fix.** Replace PREREG l.341–342 with:
  > "Session 2 is re-costed by `cost.py` from 1b's measured S82 calibration (bulk seconds per answer and tail, measured
  > separately) before it is created, whatever the difference, and its ceiling, the projection × 1.10 for the base and
  > every finalist, is stated in a dated amendment committed before the create. A candidate spilled from 1a into 1b
  > raises 1b's ceiling by US$3.30 each, stated before 1b's create."

### A6-4 · Astra MAJOR · CONFIRMED · desk MINOR (operational: must be in the runner being written now)
- **The order in `stage3/run.sh`.**
  - The fetch of setup.sh (l.50) and setup (l.52–53) each end in `sleep infinity` on failure.
  - `state.py init` and DEADLINE come at l.56–57, and `watchdog &` only at **l.85**.
  - So a failed or hung setup has no deadline, no stop and no self-delete.
- **This happened in Stage 3.** The first pod sat failed for 33 minutes (S3-A2, Stage 3 PREREG l.296), saved only by
  the desk.
- **After a failed self-delete,** the loop sleeps 600 s before retrying (l.80).
- **Cost class.** This is money and balance risk (at zero balance RunPod wipes the pod), not a verdict risk. It is
  still a must-fix for the new runner.
- **Requirement for `instruments/weight-edits/run.sh`.**
  1. As its first action, before any download, fetch or setup, compute DEADLINE from the environment alone, with no
     fetched code: `POD_START_EPOCH + 3600*CAP_USD/PRICE_PER_HOUR − 900`. Then start a self-delete loop that uses only
     `python3 -c` and the in-shell key: at DEADLINE + 840 s it sends DELETE, and it retries every 60 s until it gets
     HTTP 2xx.
  2. No branch ends in `sleep infinity` before the run completes. A setup or fetch failure writes its status and
     **sends the DELETE at once**. The desk has already pulled `_setup.out` or can read the status from the pod's
     log, so if that log matters, it waits 600 s for one pull first.
  3. The full watchdog (stop file, server kill) is started as soon as DEADLINE exists, before setup.

### A6-5 · Astra MAJOR · PARTLY · desk MINOR
- **Confirmed.**
  - The live check (PREREG l.361) has no source or cadence. The pod holds no credential of ours, so only the desk can
    read the balance, and its only lever is to delete the pod.
  - The create check ignores other lanes' pods on the same account, and the operator runs several lanes on RunPod.
- **Not a real risk: "the race for the final seal".**
  - The README design already seals each arm's folder at its end (README l.161).
  - Compute stops at DEADLINE.
  - The desk pulls every 300 s, so at least two pulls fall between DEADLINE and the self-delete at +840 s.
  - A missed last pull costs at most the final arm's seal, which gives REFUSED, not a false verdict.
- **US$12.95 and a 1a create needing US$37.** True, and the rule already blocks it until the top-up.
- **Fix.**
  - Replace PREREG l.296–297's second sentence with: "It is read before each create: a session is not created unless
    the balance is at least its ceiling plus US$5 plus the remaining ceilings of every other live pod on the account."
  - Replace l.361 with: "the desk's balance read, made at every pull, falls below US$2 above the session's remaining
    projection (the desk then pulls once more and deletes the pod; unfinished arms are REFUSED on resources)."

### A6-6 · Astra MAJOR · CONFIRMED · desk MAJOR
- **Confirmed.** The PREREG fixes the arm order only for 1a and 1c (l.349–351). Session 2's queue (base plus at most
  4 finalists) is unordered. With a 10.4% time margin (planned compute ends at 15.51 h against a deadline at 17.14 h),
  the queue position decides which finalist loses its look.
- **Another degree of freedom Astra did not name.** "The operator's word" stops the run at once (l.362). During
  session 2 the desk pulls test-1 answers every 5 minutes. A stop after the base's and early finalists' answers have
  been seen turns later finalists into "REFUSED on resources" instead of whatever their result would have been. That
  is selective reporting, which can be argued after a result.
- **Fix.** Add to "Arm order":
  > "In session 2 the queue is the base, then the finalists in FINALISTS.json order, fixed at the freeze: by
  > δ(dev-A + dev-B) descending, ties by identity. Session 2 is created only when its re-costed projection (A6-3)
  > funds every arm of that queue. Once its first test arm has started, it stops only at the deadline, on an
  > integrity failure or on the balance rule, not on the operator's word."

  Add the same sentence for session 3. Do not add balanced or interleaved block schemes.

### A6-7 · Astra NIT · CONFIRMED · desk NIT
- **Confirmed.** The unrounded total is 16,953.16 s. README l.126 adds rounded parts to get 16,954 s. The hours and
  dollars are the same either way.
- **Fix.** README l.126 becomes "… = 16,953 s = 4.71 h = US$24.91 (unrounded parts, `cost.py`)".

### A6-8 · Astra MAJOR · PARTLY · desk MINOR
- **The totals.** They are the sums of the ceilings: 32 + 35 + 28 + 92 + 57 = 244, and + 3 × 27 = 325. These are
  correct as "about" statements.
- **What they exclude.**
  - Failed creates and replacement pods. Stage 3's first pod idled for 33 minutes, about US$2.9.
  - Amendments that raise a ceiling.
  - Any replay we fund: a two-arm test-1 replay is US$34.93 at this price.
- **Fix.** Append to PREREG l.338:
  > "These are the sums of the session ceilings. They exclude failed or replacement pods, raised ceilings and any
  > replay we pay for; every pod's billed charge, create to confirmed delete, is added to `corpus/weight-edits/spend.json`,
  > and spending past these totals needs the operator's word."

---

## Section "Other"

### A9-1 · Astra BLOCKER · CONFIRMED, with a further gap · desk BLOCKER
- **Confirmed.**
  - P3 and P4 test equality across arms only (PREREG l.120–121). The inherited recorder `tools/qwen-stage3-record.py`
    implements exactly that:
    - P3 compares prompt and seed hashes across arms (l.299).
    - P4 compares the normalised serve lines across arms (l.302).
  - No row compares `meta.sampling` with the declared S82 sampling, or the serve line with the declared engine line.
  - `run.sh` falls back to serving **without** `--limit-mm-per-prompt` (l.93–108), and P4 would pass if every arm
    used the fallback.
- **The further gap.** In that recorder **P4 is not part of the verdict gate**: `gate` = P1, P3, G0, SEAL (l.316),
  matching Stage 3's rule (Stage 3 PREREG l.175). The draft's "as Stage 3; any failure voids the rows it names" does
  not say what P4 voids.
- **Why BLOCKER.** The runner is being written now, starting from Stage 3's per-arm `settings()`/`serve()`. One
  copy-paste slip, such as max_tokens 32,768 or max-model-len 34,816 in the test arms, gives equal-but-wrong settings.
  - That produces a W1 "passes our bar at S82" which is false.
  - The fallback replayer "has independently re-run our kits", so X1 can inherit the same slip.
- **The 488/490 hand-built prompts.**
  - The two mismatches are most likely the two draw problems with leading whitespace (dsr-16337, dsr-25319), which
    the chat template trims. This was not verified, because no Qwen tokenizer or template is on disk.
  - The point stands: a replayer must get the exact rendered prompts, not rebuild them by hand.
- **Fix: requirements for the runner and recorder.**
  1. The recorder holds the declared S82 and S32 sampling dicts and engine lines as constants.
     - For every arm in a comparison, `meta.sampling` must equal the declared dict, key for key.
     - The arm's line in `_serve_args.txt` must equal the declared engine line, apart from the weights' directory.
     - Each response's `prompt_tokens` must equal the desk's count of the same prompt.
  2. P3 additionally requires that the arm's `prompts_sha256` equals the desk's re-render of the set with the pinned
     chat template.
  3. P4 (as redefined in 1) gates W1 and X1.
  4. The new `run.sh` has no `plain` fallback. If the server fails with the declared line, the arm is not run.
  5. At each unlock, the rendered prompts are published as `prompts.jsonl` (id, prompt string, seed). X1 sends exactly
     those strings.
- **PREREG text.**
  - P3's "passes iff" becomes: "the set's file hashes to its pin; every arm's prompt hash equals the desk's re-render
    with the pinned template, and its seeds equal the set's".
  - P4's becomes: "every arm's serve line equals the declared engine line, and its sampling equals the declared
    settings (S82 or S32), except for the weights' directory".

### A9-2 · Astra MAJOR · CONFIRMED (bounded by characters) · desk MAJOR
- **The budget.** 82,944 − 81,920 = 1,024 tokens for the whole rendered prompt.
- **No tokenizer on disk.** There is no Qwen `tokenizer.json` on the Mac and no `tokenizers` module, so lengths are
  bounded by characters from Stage 3's own records.
  - In draw-490, vLLM's `prompt_tokens` runs from 34 to **838**. The template plus instruction is about 34 tokens.
  - For problems over 200 characters, density runs from 0.17 to **0.56 tokens per character** (median 0.28).
  - Of the 33,420 eligible pool problems (the pinned pool, sha `4e9e7b18…`, recomputed with the E1–E4 rule), 39 are
    longer than 1,775 characters, and so could exceed 1,024 tokens at the densest measured rate. 21 are longer than
    2,000 characters, and the longest is 5,154 characters, which exceeds 1,024 tokens at any density above 0.19.
  - MATH-500's 423 eligible problems are at most 1,700 characters, which is at most about 986 tokens at the densest
    rate: borderline, but under.
- **What happens on an over-long prompt.**
  - vLLM's serving layer rejects a request whose prompt plus max_tokens exceeds max-model-len. This is general vLLM
    behaviour, not checked on v0.33.0 here.
  - The client retries 3 times, logs an error, and `complete` becomes false for the **whole arm** (client.py l.181).
  - So one such problem in test-1 makes the entire base or finalist arm incomplete, and every W row REFUSED.
  - Alternatively, it tempts an after-unlock fix (drop the item, shorten max_tokens), which can be argued after a
    result.
- **Exposure.** If all 39 such problems were over-long, the chance that at least one lands in a 1,000 draw from 32,440
  would be about 70%. With a few, it is about 10–15%.
- **Fix.** Add to the eligibility rules, before the dev draw:
  > "E5: the rendered prompt (pinned tokenizer and chat template, exactly as sent) is longer than 2,048 tokens. E5 is
  > applied by `draw_sets.py` to the whole public pool and to MATH-500 before any draw, and its count is committed."

  Set S82's engine to `--max-model-len 83968` (81,920 + 2,048), and S32's stays 34,816 (32,768 + 2,048). Both
  settings then have the same 2,048-token prompt room, and E5 likely removes 0–1 problems. Runner requirement: the
  client never changes max_tokens per request.

### A9-3 · Astra MAJOR · CONFIRMED · desk MAJOR
- **Confirmed.**
  - `stage3/run.sh` writes `_SEAL.sha256` (l.171) and then appends two lines to `_phase.log` (l.172–173).
  - The background `mv_grade.py` is waited on by a `pgrep` loop capped at 900 s and at DEADLINE (l.169), so it can
    still be writing.
  - Stage 3's S3-A3 changed the recorder's acceptance rule **after the values were seen**.
- **Fix: runner requirements.**
  - Every writer is waited on by PID, and is killed at DEADLINE before sealing.
  - Each arm's folder is sealed after its writers exit.
  - The final `status`/`log` lines are written **before** the final seal, and nothing in the sealed set is written
    after it. `_status.json` and `_index.json` are excluded, as today.
- **PREREG line for SEAL.**
  > "every file in the pod's seal is present and hashes equal at the desk. A mismatch is never repaired after any value
  > is seen: the rows that need the file are REFUSED, and the S3-A3 prefix rule is not inherited."

### A9-4 · Astra MAJOR · PARTLY · desk MINOR
- **Confirmed.** E3 and E4 use only exact matching after lower-casing and collapsing whitespace (draw.py l.54–55), so
  near-duplicates remain.
- **Not a leak path.** An F0 edit is at most 6 global scalar shifts or scales from fixed grids. It cannot store an
  item's answer. Near-duplicates between dev and test occur at the population's own rate.
- **Confirmed: "alike" overstates.** "That affects the base and the edit alike" is too strong: an edit can change
  recall of memorised items.
- **Fix.** Replace PREREG l.45–46 with:
  > "Contamination is not excluded. Qwen3.5 may have been trained on DeepScaleR or MATH-500; the comparison is paired,
  > but an edit can change how much memorised material is recalled, so a gain is a gain on these public problems. E3
  > and E4 remove only exact repeats (lower-cased, whitespace collapsed); rephrased near-duplicates remain within the
  > pool and between the pool and MATH-500."

### A9-5 · Astra MINOR · PARTLY · desk NIT
- **Not confirmed: "88%".** The sentence says 88% of the pool has a numeric gold class: (40,315 − 6 − 118 − 4,038 −
  237 − 90 − 407)/40,315 = 35,419/40,315 = **87.9%**, which is correct as worded. 33,420 is the eligible count after
  E3 and E4, a different quantity. The 32,930 at PREREG l.151 is also correct.
- **Confirmed.** "at the base's own best settings" (l.62) contradicts l.32 ("Some other setting might do better").
  "Conservative for the edit" (l.33–34) overstates.
- **Fix.**
  - l.62 becomes "… beats the unedited base at the model card's recommended settings, held fixed."
  - l.33–34 becomes "The edited model runs at the base's settings; no setting is tuned for the edit."

### A9-6 · Astra MINOR · CONFIRMED · desk NIT
- **Re-derived.** z(0.0125) = 2.241, SE = 1.414 points, and the powers are 20/45/72/90%. 80% power needs 4.36 points.
  The expected maxima are 3.32/3.62/4.40.
- **What the numbers are.** They are single-gate and independent-candidate approximations.
  - Candidates share the base arm, which positively correlates their δs and lowers the expected maximum. So the
    winner's-curse figures are conservative warnings.
- **Fix.** PREREG l.38 becomes "… a real gain of 3 points passes W-a about 45% of the time (W-a alone, normal
  approximation; the whole bar passes less often) …". Add to cost.py's power header: "W-a alone; normal approximation".

### A9-7 · Astra MAJOR · CONFIRMED · desk MAJOR
- **Confirmed.**
  - The draft's integrity table never says which rows each failure voids.
  - The stop list (l.356–362) mixes "stop the session" with "refuse a candidate".
  - G1, G2, P3, P4 and the SEAL have no mapping.
  - The inherited recorder leaves P4 out entirely (A9-1).
- **Fix.** One table under "Integrity rows", replacing "(as Stage 3; any failure voids the rows it names)":

  | failure | effect |
  |---|---|
  | P1 · G0 | every row with a verdict is REFUSED, and the session stops |
  | P2 or K6 for a candidate | that candidate's rows are REFUSED; two in one session stop it |
  | P3 · P4 for a comparison | that comparison's W and X rows are REFUSED |
  | G1 (graders disagree > 1% on an arm) | that finalist is REFUSED (grader drift) |
  | G2 (two p computations differ) | the rows using that p are REFUSED |
  | SEAL for a file | the rows needing that file are REFUSED |
  | an arm not run or incomplete | the rows needing it are REFUSED on resources |

  An integrity failure is never read as REFUTED. Write it in the recorder as one dict, used by both the rows and the
  page.

### A9-8 · Astra NIT · CONFIRMED · desk NIT
- **Confirmed.** 2026-12-01 is a Tuesday.
- **Fix.** Prompt-file l.3: "on Mon 1 Dec" becomes "on Tue 1 Dec".

### A9-9 · Astra NIT · CONFIRMED · desk NIT
- **Reproduced.** `{"test":[[1,0,-1]]}` exits 1 with "a non-integer difference", while `{"test":[1,0,-1]}` returns
  3/4 and 3/4. The Stage 3 recorder passes flat lists (l.230), so the results were never affected.
- **Do not change the comment.** `stats3.js` is pinned by sha256 in STAGE3-CODE.sha256 and reused "unchanged", so
  editing even the comment changes the hash.
- **Fix.** The new recorder states the input as `{"name": [d_1, …, d_m]}` (flat) at its call. Its G2 self-test feeds
  one known case to both computations before any real p.
