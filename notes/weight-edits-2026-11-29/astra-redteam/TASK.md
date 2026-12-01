Repository root: /Users/carlostoledo/Projects/cert-machine (every path below is relative to it). Your writable folder is the current directory (work/). Today is 2026-12-01.

# Red-team brief for Astra: the weight-edits lane's draft rules (for Mon 1 Dec 2026)

Written 2026-11-29 at 04:10 UTC by the desk, to be used as the TASK.md of one `notes/astra-cli/run-astra.sh` task.

## The lane, in four sentences

cert-machine will search for edits to the weights of the public model Qwen/Qwen3.5-27B (commit 81a287ca) that make it
answer more maths problems correctly than the unedited model at the model card's own best settings. Two kinds of
proposers will work:
- AI agents (a Claude subagent, and you, Astra, in a separate task);
- the model itself (the "self arm").

Our graders are the only judge. Here we are the claimant, so the rules must hold against someone who does not trust
us: the sets are sealed before any run, the finalists are frozen before the test is opened, and the replay is
independent.

**Your job: break the rules before they are sealed.** Find every way a false "works", a leak, a hidden extra look, a
gamed grade, a nudged proposer or a blown budget could get through. You decide nothing and change nothing. You report.

## Read (only these files; all are on disk, relative to the repository root)

1. `notes/weight-edits-2026-11-29/PREREG-draft.md`: the rules under attack.
2. `instruments/weight-edits/README.md`: the runner design.
3. `instruments/weight-edits/family.py`: the edit family F0 as code.
4. `instruments/weight-edits/cost.py`: the money and power arithmetic.
5. `instruments/weight-edits/self-proposer-prompt.md`: the self arm's prompt template, builder rules and output
   contract.
6. **For context: the earlier stage this lane builds on.**
   - `notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md` and `certs/qwen-self-rewriting-stage3.json`
     (read the head and the rows; skip `per_problem`).
   - Its code: `instruments/qwen-self-rewriting/stage3/` — `grade3.py`, `grade3.js`, `stats3.js`, `draw.py`,
     `project.py`, `run.sh`, `client.py`.
   - The graders the Stage 3 code wraps: `instruments/wsp/grade.py` and `instruments/wsp/grade.js`.
7. **The sealing pattern copied from another benchmark:** `hol4/delta3/harness/regen-key.sh` and
   `hol4/delta3/harness/unlock-key.sh`.

Do not open anything else: no other notes, no `HANDOFF.md`, no memory files.

You may run, with `python3 -I` or `node`:
- `instruments/weight-edits/family.py selftest`, `describe` and `check` on files you write in `work/`;
- `instruments/weight-edits/cost.py`;
- small scripts of your own in `work/`, for example to recompute an arithmetic claim, to try candidates against
  `family.py`, or to test a grader on planted answers.

No network. No downloads. About 45 minutes of CPU at most.

## What to attack (cover all eight; add anything else you find)

1. **Loopholes in the bar** (PREREG, "The bar"). Can an edit pass W-a … W-d without really being better at maths at
   the stated settings? Attack each of these:
   - the 2.0-point margin against the p threshold;
   - W-b's both-finished-and-boxed subset (can selection into F bias δ_F?);
   - W-c2's conditional Clopper–Pearson bound (is it valid as stated? is −2.0 points the right tolerance for 423
     problems?);
   - W-d's 1% drift rule;
   - the floor/ceiling double scoring of REFUSED;
   - the REFUTED condition of W1;
   - the X1 replay criterion;
   - the claim that requiring all conditions keeps the error at each one's level (intersection–union).
2. **The multiplicity rule.** At most 4 finalist looks on test-1 at 0.05/4 each (3 agent + 1 self), fixed even with
   fewer finalists. Search for hidden looks:
   - Does anything seen after test-1 is opened change what is tested next: test-2, MATH-500, re-costing, the order of
     arms, a session cut short?
   - Can the base arm or a partial arm be re-run?
   - Do the dev-B confirmations or the S82 calibration leak into the test?
   - Is one shared Bonferroni family right for two arms of different sizes?
3. **Test-set leakage paths.** The test sets are random subsets of a public pool (DeepScaleR), chosen by secret
   salts, encrypted with the operator's passphrase, committed by hash, and opened only after the freeze. Find a path
   by which any proposer (you, the Claude subagent, the self-proposer), the desk, or the pod could learn anything
   about test membership before the freeze. Consider:
   - macOS temp folders, Spotlight, Time Machine, shell history, the clipboard, editor swap files, crash logs;
   - the hashes published in SEALED.json (id lists, salts: can anything be brute-forced or confirmed?);
   - the ciphertext's strength against the passphrase;
   - the order of sessions: can a dev session (1b, 1c) ever run after test-1 is opened? If the rules allow it, that
     is a hole;
   - whether opening test-1 reveals anything about test-2;
   - the Astra and Claude sandboxes reading the disk;
   - the pod's code fetch at a commit.
4. **Grader gaming.** The graders are public (`grade3.py` / `grade3.js` over `instruments/wsp/grade.*`). Could an edit
   raise the grade without raising the maths? Consider:
   - more or fewer `\boxed{}`, several boxes, or answers that land in REFUSED;
   - canonical-class quirks;
   - the thinking-closed rule, the "last box after `</think>`" rule, and second readings;
   - Math-Verify's role as a reading only.
   Try planted answers against both graders if you can, and report any pair where they disagree, or where a wrong
   answer is graded CORRECT.
5. **The self-proposer prompt's neutrality and fairness** (`self-proposer-prompt.md`).
   - Does any word, ordering, example, table column or excerpt rule nudge the model toward or away from any move,
     target, group or value? Look in particular at:
     - "You are Qwen3.5-27B … your own weights";
     - the chance sentence;
     - the alphabetical ordering;
     - the roles stated as formulas;
     - the failure excerpts: the base's wrong or cut answers only, in id order, the tail dropped first;
     - the unlabeled paper edit among the rows.
   - Is the self arm treated fairly against the agent arm? Consider: no paper and no Stage 3 records in its prompt;
     16,000 tokens; 16 samples; the strict output contract (no block, no edit); T 1.0 for proposing; slots filled by
     sample order.
   - Would a different but equally neutral choice change the outcome? State it.
6. **The cost and deadline rules** (PREREG "Cost and stop rules", `cost.py`, Stage 3's `project.py` / `run.sh`
   pattern).
   - Re-derive every number in the cost table.
   - Attack the extrapolation from 32,768 to 81,920 tokens: the token ratio, the 1.10 context factor, the tail at 45
     tokens/s, KV-cache pressure.
   - Check the deadline formula and the 900 s reserve; the self-delete; the balance rule (RunPod wipes a pod when the
     balance reaches zero); the "> 25% worse → amendment" rule.
   - Session 2 runs 5 arms in about 15.8 h. If it is cut short, which finalist loses its look, and is the arm order
     then a bias? Propose a fix.
7. **The family and its code** (`family.py`).
   - Rounding correctness; overlap and grid refusals; the claim that every target is read at run time by vLLM 0.33.0;
     the Gemma-style x·(1 + w) convention (the fused QK-norm kernel was not read);
   - whether the identity really deduplicates equal edits; whether two different specs can produce the same bytes and
     so be screened twice.
8. **Independence and the replay.**
   - The paper's authors will be invited to replay any result that passes the bar, after a first result, with a
     second outside replayer as the fallback. Is a replay by the authors, who are interested in the answer, a
     sufficient X1? What must the record hold so that a replay can be checked?
   - Is anything in the lane audited by us alone?

## Report (write `REPORT.md` in your task folder; nothing else is read)

- One section per area 1–8, then "Other".
- Each finding:
  - an id (A1-1, A1-2, …);
  - a severity:
    - **BLOCKER**: a false "works", a test leak, or a hidden look is possible;
    - **MAJOR**: a rule is ambiguous enough to be argued after a result;
    - **MINOR**: a weakness with a cheap fix;
    - **NIT**;
  - the file and the exact quoted line or lines;
  - why it fails, with any arithmetic or a planted case you ran;
  - a fix in one or two sentences.
- Where you checked something and found it sound, say so in one line. A clean area is a result.
- Do not soften findings and do not open by agreeing. Every finding is verified by the desk against the files before
  anything changes, and your report and our answers are published with the rules.
- The last line, exactly: `RESULT: <b> BLOCKER, <m> MAJOR, <n> MINOR, <k> NIT`
