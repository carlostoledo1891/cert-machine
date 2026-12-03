Repository root: /Users/carlostoledo/Projects/cert-machine (every path below is relative to it). Read-only; your only
writable folder is this task's work/ folder. No network.

# Weight-edits lane: read the frozen finalists before the sealed test is unlocked

You are the reader from another model family that the lane's rules require at this point ("Independence": a reader
from another model family "reads FINALISTS.json before test-1 is unlocked. Its findings are published with our
answers."). You red-teamed these rules on 1 December; this is the second reading the rules name. We are the claimant:
find what is wrong, missing or undeclared. A reading that finds nothing must say what it checked.

## The state

- The rules: notes/weight-edits-2026-11-29/PREREG-draft.md (sealed 1 Dec 2026; amendments A1 to A4 at its end; the
  bytes as sealed are PREREG-sealed-2026-12-01.md beside it).
- The practice stage is over: sessions 1a, 1b, 1c (run folders corpus/weight-edits/runs/1a, 1b, 1c; their manifests
  corpus/weight-edits/sessions/; the desk's record certs/weight-edits-dev.json; the pod's own choices
  runs/1b/_select-agent.json and runs/1c/_select-self.json; the proposal rounds corpus/weight-edits/ROUND1-SLOTS.json,
  ROUND2-SLOTS.json and runs/1c/self/S1, S2; spend corpus/weight-edits/spend.json).
- The freeze: corpus/weight-edits/FINALISTS.json (committed and stamped on 3 Dec 2026 at 10:27 UTC).
- The sealed test sets are still sealed: corpus/weight-edits/SEALED.json holds hashes only; test-1.tar.enc and
  test-2.tar.enc are ciphertext. Nothing of them is readable, and you are not asked to try.
- The code: instruments/weight-edits/ (record.py writes the dev record and FINALISTS.json; devstats.py holds the one
  definition of the dev numbers and the mechanical choices; plan.py is the pod's planner; cost.py the cost tables),
  frozen by corpus/weight-edits/CODE.sha256.

## What to check (in this order; go as far as the time allows)

1. **FINALISTS.json against the rules and the record.** From certs/weight-edits-dev.json (and, where you can, from
   the answers in the run folders with the pinned graders), re-derive by the rules' own words ("The agent arm":
   confirmation and finalists; "The self arm"; "Both arms: the freeze"): who was confirmed on dev-B, who is an
   accuracy finalist, who is the efficiency finalist, the order of session 2's queue, the looks and the level per
   look. Does FINALISTS.json say exactly that? Is anything in it that the rules do not put there, or missing that
   they do?
2. **The pins.** Does FINALISTS.json's dev_record_sha256 equal the record's bytes, its code_list_sha256 equal
   corpus/weight-edits/CODE.sha256, and does every file CODE.sha256 lists still hash to its line? Do the finalists'
   identities, effect keys and bytes keys equal those in the slot records and the run folders?
3. **Deviations.** Read amendments A1 to A4 against what the records show actually happened. Is each one stated
   truthfully and completely? Find any deviation from the sealed rules that is NOT declared in an amendment (for
   example: the order of steps in a session, a manifest field, a tool the desk wrote, a number changed after it was
   first published, a packet not written, a balance not read). For each, say what the rule says, what happened, and
   whether it could have changed which edits became finalists.
4. **Room left to choose after the unlock.** Is there any choice still open to us once test-1 is readable (which arms
   run, in what order, at what ceiling, which grader reading decides, which finalist gets which look, what counts as
   a replay)? Amendment A4 names no outside replayer: say what that does to rows X1 and X2 and whether the amendment
   states it correctly.
5. **Session 2's plan.** A4's ceiling (US$51) and its arithmetic from session 1b's calibration
   (runs/1b/arms/base/dev-B/meta.json and metrics.jsonl; cost.py): is the calibration read as cost.py defines it, and
   does the planner's funding check (plan.py, kind 2) pass with those rates for four arms of 1,000 problems?

Do not run anything that needs a GPU or the network. You may run the repository's Python and Node tools read-only
(write outputs only under work/). About 45 minutes of CPU at most.

## What to write

work/FINDINGS.md: a numbered list. For each finding: severity (BLOCKER: the unlock should wait; MAJOR; MINOR; NOTE),
the rule or file it concerns, what you observed (with the command or the path), and what you would have us do. Then a
section "Checked and found in order" listing what you verified. Then, as the last line of your final message, exactly:
FINDINGS: <n> (BLOCKER <a>, MAJOR <b>, MINOR <c>, NOTE <d>)
