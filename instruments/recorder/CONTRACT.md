# The lane recorder: its contract

Pilot 1 of cert-machine 2.0. Written on 8 December 2026, before the recorder existed, on the operator's go of that
day. The pre-registration of the pilot is `corpus/recorder-pilot/preregistration.json`.

## Why

The 41 record writers of 1.x each carry their own copy of the same five steps: run the deciders, compare each run
with its kept output, compare the deciders with each other, read the controls, write the record. The newest of
them, `tools/record-multiplier-conjecture.js`, exits without a record when its two deciders disagree. That is the
moment a refusal is owed (rule I3). The unit lane's writer prints REFUSED for control beside its amended outcome,
through code written for that one case.

The recorder is one module that does the five steps for any lane whose plan it can read, and that can always write
the refusal. It sits beside the old writers. No old file is edited.

## The three questions

A record answers three questions, and they are kept apart.

1. **What was decided about the claim?** Each item gets one verdict: CERTIFIED, REFUTED with its witness, or
   REFUSED with a kind. The words come from `instruments/verdict.js` and nowhere else.
2. **Is the record intact?** `--check` answers this. It passes for an intact record whatever the verdicts are, and
   fails for an altered one whatever the verdicts are.
3. **May a page show an item as certified?** Only when its verdict is CERTIFIED and the check is green as the page
   is built. The recorder answers the first two questions and leaves this one to the page gates.

## The lane plan

The recorder reads one JSON file, the lane plan. Everything a 1.x writer held in code is a typed field there.

| Field | What it fixes |
|---|---|
| `laneId`, `route`, `what` | Which lane, which of the six routes, one sentence on what is checked |
| `sealed` | The pre-registration the plan transcribes or is: its file and its registered time |
| `inputs` | Files the record pins besides the methods' own |
| `methods` | For each decider: the command, its cap in seconds, its code files, a kept output if one exists, and what its author was exposed to |
| `volatile` | Keys that may differ from run to run (timings, runtime versions) |
| `controls` | Each red control: what it is, whether it blocks, and the condition under which it has fired, per method |
| `items` | Each decided item: its statement and source, where each method reports it, the values that bind it to the claim, the fields the methods must agree on, when it holds, when it fails, what to print |
| `composed` | Claims that follow from the items, each with its own row |
| `revisions` | The plan as sealed and each later revision, with the amendment's own words on what had been seen |
| `notDecided` | What this lane leaves undecided |

A condition is `[pointer, "=", value]`, `[pointer, "!=", value]`, `{"all": [...]}` or `{"any": [...]}`. A pointer is
a JSON pointer into a method's output. Values are compared exactly, as canonical JSON. There is no arithmetic in a
plan and no code: a decision that needs either belongs in a decider.

## How an item gets its verdict

For one item, under one revision of the plan, in this order. The first rule that applies gives the verdict.

| # | Condition | Verdict |
|---|---|---|
| 1 | A pinned input is missing or its sha256 is not the one the plan states | REFUSED, data |
| 2 | A required method met its cap | REFUSED, resources |
| 3 | A required method ended without a result | REFUSED, control |
| 4 | A fresh run differs from its kept output outside the volatile keys | REFUSED, control |
| 5 | A binding value differs from the claim in some method: what was decided is not the stated claim | REFUSED, statement |
| 6 | The methods disagree on a field they must agree on | REFUSED, control |
| 7 | A blocking control did not fire in some method | REFUSED, control |
| 8 | The item holds in every method | CERTIFIED |
| 9 | The item fails in every method | REFUTED, with the witness fields |
| 10 | The methods differ on whether it holds or fails | REFUSED, control |
| 11 | It neither holds nor fails as registered | REFUSED, statement |

Every reason that applies is written in the item's `why`, not only the first. Rule 7 comes before rule 9 on
purpose: with a control down, a failure is not a refutation.

A refusal is never an error of the recorder. The recorder exits 0 after writing a record full of refusals. It
exits 1 only when it cannot write a faithful record at all: the plan does not parse, a method's command is not
found, the output folder is not writable.

## What each verdict carries

- the statement decided, its source, and the sha256 of the statement as the plan words it;
- the sha256 of the item's policy (where it is read, its bindings, its agreement list, its conditions);
- the decided values, and for a refusal every disagreement with both values;
- the methods it rests on.

The outcome block the verdict sits in carries the plan's file, its sha256 and the revision. The record carries the
receipt of each method (the command, the cap, how it ended, the sha256 of its output without the volatile keys)
and pins the plan, every input, every method's code and kept output, and the recorder's own modules. Keeping the
bytes keeps the replay path.

## Revisions: both outcomes are printed

A plan may carry revisions. Each names its amendment and repeats the amendment's own statement of what had been
seen when it was written. When a revision changes a control or a condition, the record prints the outcome under
every revision, the plan as sealed first. No headline hides the sealed outcome. A revision that changes a method
cannot be assessed as sealed, and the record says so in words.

## What `--check` does

1. **Pins.** Every pinned file is hashed again. One mismatch fails the check and names the file.
2. **Re-derivation.** Every method the record says finished is run again. The record is rebuilt from the plan and
   the fresh outputs and compared with the record on disk, every field outside the volatile keys. A refusal with a
   deterministic cause re-derives: the control still does not fire, the deciders still disagree.
3. **A refusal for resources** describes one attempt in one environment. The method that met its cap is not run to
   its cap again. The check verifies that attempt's receipt instead: the cap is the plan's, the elapsed time
   reached it, and the receipt hashes as written. The item's verdict is rebuilt from the receipt.

What the check cannot do: it cannot witness again that a method ran out. A forged receipt that says "cap met"
would pass. Such a forgery can turn a result into a refusal and can never turn anything into CERTIFIED, because a
method the record says finished is always run again. A later attempt with more time or memory is a new attempt
and a new record; the old refusal stays true of the attempt it describes.

## What the recorder does not do

- It does not decide. The deciders decide; the plan says how their outputs combine; the recorder applies the plan.
- It does not run a claimant's program (rule I10). A method is a decider written here.
- It does not write the battery row, the shelf row, the targets row or the HANDOFF line. That is step 5 of the 2.0
  order of work, after a second use asks for it.
- It does not replace any 1.x writer. Each old record keeps its writer and its `--check`.

## Limits known before the first run

- The plan language was shaped by two lanes, the multiplier conjecture and one item of the unit lane. A lane whose
  agreement needs more than exact equality of JSON values does not fit it yet.
- Independence is not measured. The record lists what each method's author was exposed to; whether two methods can
  share a mistake is a question for an experiment.
- The seal is the pre-registration's commit in this repository. A commit date is set by whoever commits and is not
  an outside timestamp.
