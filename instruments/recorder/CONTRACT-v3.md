# The lane recorder: its contract, third version

Written on 8 December 2026, after a second independent read of the recorder's second version. The contract of the
second version, `instruments/recorder/CONTRACT.md`, is pinned by the pre-registration of pilot 1 and stays as it
is. This text keeps it and changes what the read showed to be wrong or silent. Each change is marked **(R2.n)**,
for finding n of `corpus/recorder-pilot/read-2/read.json`. The code is `tools/lib/recorder-v3.js` and the command
`tools/record-lane-v3.js`.

## Why

The 41 record writers of 1.x each carry their own copy of the same five steps: run the deciders, compare each run
with its kept output, compare the deciders with each other, read the controls, write the record. The recorder is
one module that does the five steps for any lane whose plan it can read, and that can always write the refusal
(rule I3). It sits beside the old writers. No old file is edited.

## The three questions

A record answers three questions, and they are kept apart.

1. **What was decided about the claim?** Each item gets one verdict: CERTIFIED, REFUTED with its witness, or
   REFUSED with a kind. The words come from `instruments/verdict.js` and nowhere else.
2. **Is the record intact?** `--check` answers this. It passes for an intact record whatever the verdicts are, and
   fails for an altered one whatever the verdicts are.
3. **May a page show an item as certified?** Only when its verdict is CERTIFIED and the check is green as the page
   is built. The recorder answers the first two questions and leaves this one to the page gates.

## The lane plan

The recorder reads one JSON file, the lane plan. Everything a 1.x writer held in code is a typed field there. The
plan language is the second version's (`"format": "cert-machine lane plan 2"`); the loader is stricter.

| Field | What it fixes |
|---|---|
| `laneId`, `route`, `what` | Which lane, which of the six routes, one sentence on what is checked |
| `sealed` | The pre-registration the plan transcribes or is: its `file` and its `registered` time. Required, and the file is pinned **(R2.7)** |
| `inputs` | Files the record pins besides the methods' own: a path, or `{ "path", "sha256" }` and no other key **(R2.4)** |
| `methods` | For each decider: the command, its cap in seconds, its code files, a kept output if one exists, and what its author was exposed to |
| `volatile` | Keys that may differ from run to run (timings, runtime versions) |
| `controls` | Each red control: what it is, whether it blocks, and the condition under which it has fired, per method |
| `items` | Each decided item: its statement (`text` and `source`, no other key) and where each method reports it, the values that bind it to the claim, the fields the methods must agree on, when it holds, when it fails, what to print |
| `composed` | Claims that follow from the items, each with its own row |
| `revisions` | The plan as sealed and each later revision, with the amendment's own words on what had been seen |
| `notDecided` | What this lane leaves undecided |

A condition is `[pointer, "=", value]`, `[pointer, "!=", value]`, `{"all": [...]}` or `{"any": [...]}`. An `all`
or an `any` has at least one part: an empty one reads nothing **(R2.3)**. A pointer is a JSON pointer into a
method's output; into a list, only an index below its length is a path, and `length` is not one **(R2.17)**.
Values are compared exactly, as canonical JSON, and every key is data: a key named `__proto__` is compared like
any other **(R2.1)**. A JSON text with a repeated key, or with a number a double cannot carry exactly, is not read
**(R2.8)**. There is no arithmetic in a plan and no code: a decision that needs either belongs in a decider.

The loader also refuses:

- a plan with no blocking control, in the plan as sealed or in any revision: an item would be certified with no red
  control read (rule I9) **(R2.3)**;
- a method whose command is not `node` or `python3` run on one of the method's own code files, with no flag but a
  few named ones before it, or whose arguments name a path outside the repository **(R2.10)**;
- two methods that run the same command: one decider run twice decides nothing twice **(R2.21)**;
- a name for a method, a control, an item, a composed claim or a kept value that every object already carries
  (`constructor`, `__proto__`, `toString` and the rest), and a key named `__proto__` anywhere in a plan **(R2.16)**;
- an item or a control that reads a field through a key the plan calls volatile: volatile keys are dropped before
  any comparison, so such an item would be decided on a value no comparison sees **(R2.18)**.

## How an item gets its verdict

For one item, under one revision of the plan, in this order. The first rule that applies gives the verdict.

| # | Condition | Verdict |
|---|---|---|
| 1 | A pinned input is missing, cannot be read, is not the file the plan states, or changed while the methods ran | REFUSED, data |
| 2 | A required method met its cap | REFUSED, resources |
| 3 | A required method ended without a result | REFUSED, control |
| 4 | A fresh run differs from its kept output outside the volatile keys | REFUSED, control |
| 5 | A binding value differs from the claim in some method: what was decided is not the stated claim | REFUSED, statement |
| 6 | The methods disagree on a field they must agree on | REFUSED, control |
| 7 | A blocking control did not fire in some method | REFUSED, control |
| 8 | The item holds in every method | CERTIFIED |
| 9 | The item fails in every method, each with a witness | REFUTED, with the witness fields |
| 10 | The methods differ on whether it holds or fails | REFUSED, control |
| 11 | It neither holds nor fails as registered | REFUSED, statement |

Every reason that applies is written in the item's `why`, not only the first. Rule 7 comes before rule 9 on
purpose: with a control down, a failure is not a refutation.

**Rule 1 (R2.6, R2.13).** Every pinned file is hashed, and every kept output read, before any method runs; every
pin is hashed again after the last one. A method that writes its own kept output is therefore compared with the
output kept before it ran, and the change is a fault of the data. A pinned path that is a directory, a symbolic
link or an unreadable file is a fault of the data, never an error of the recorder.

**Rule 9 (R2.2).** A method fails an item as registered only when it also gives a witness: a number, or a string,
list or object that is not empty, in one of the item's witness fields; when the plan names no witness field, in one
of the values the item prints. `null`, `true`, `false`, `""`, `[]` and `{}` are not witnesses. A failure with no
witness is REFUSED for statement under rule 11.

A refusal is never an error of the recorder. The recorder exits 0 after writing a record full of refusals. It
exits 1 only when it cannot write a faithful record at all: the plan does not parse or the loader refuses it, a
method's command is not found, the output folder is not writable.

## What each verdict carries

- the statement decided, its source, and the sha256 of the statement as the plan words it;
- the sha256 of the item's policy (where it is read, its bindings, its agreement list, its conditions);
- the decided values, and for a refusal every disagreement with both values, under `disagreements`, each marked
  with its rule **(R2.19)**: for rule 4 every place the fresh run differs from its kept output; for rule 5 the value
  reported and the value the claim binds; for rule 6 each method's value, and the methods that report none; for
  rule 10 what each method says of the item and every value its conditions read. A side that lacks a value has no
  key there;
- the methods it rests on.

The outcome block the verdict sits in carries the plan's file, its sha256 and the revision **(R2.20)**. The record
carries the receipt of each method (the command, the cap, how it ended, the sha256 of its output without the
volatile keys) and pins the plan, the sealed pre-registration, every input, every method's code and kept output,
every amendments file, the recorder's own modules and this contract. Keeping the bytes keeps the replay path.

A composed claim is REFUTED when one of the items it lists is CERTIFIED. Otherwise it is REFUSED, with the kind of
the first of its own items that is REFUSED, or for statement when every item it lists is REFUTED; its `why` gives
each listed item's verdict **(R2.15)**.

## Revisions: both outcomes are printed

A plan may carry revisions. Revision 1 is the plan as sealed: it changes no control and no item. Every later
revision names its amendment, and the record repeats the amendment's own statement of what had been seen when it
was written **(R2.7)**. When a revision changes a control or a condition, the record prints the outcome under every
revision, revision 1 first. No headline hides the sealed outcome.

A method is not revised. When a method was changed after the seal, revision 1 names the amendment that changed it,
and the record says in words, under `plan.asSealed`, that the outcome of the plan as sealed is not assessed and
why **(R2.12)**.

## What `--check` does

1. **Form.** The record is read exactly: a repeated key or a number a double cannot carry fails it. The stamps of
   the attempt, which no re-derivation reproduces, are held to their form: `started` and `finished` are times as
   the recorder writes them, in order; each method's `seconds` is a time, and together they fit inside the
   attempt; a method that met its cap has the seconds of its receipt; only a method that ended without a result
   carries a stderr tail **(R2.9)**. Every earlier attempt the record lists is a record of the same plan, with the
   sha256 the record gives it **(R2.14)**.
2. **Pins.** Every pinned file is hashed again. One mismatch fails the check and names the file, and **nothing is
   run**: neither an edited plan nor an edited decider is executed by checking an old record **(R2.11)**.
3. **Re-derivation.** Every method the record says finished is run again. The record is rebuilt from the plan, the
   fresh outputs and the record's own stamps, and compared with the file **byte for byte** **(R2.8)**. A refusal
   with a deterministic cause re-derives: the control still does not fire, the deciders still disagree.
4. **A refusal for resources** describes one attempt in one environment. The method that met its cap is not run to
   its cap again. The check verifies that attempt's receipt instead: the cap is the plan's, the elapsed time
   reached it, and the receipt hashes as written. The item's verdict is rebuilt from the receipt.

What the check cannot do: it cannot witness again that a method ran out. A forged receipt that says "cap met"
would pass. Such a forgery can turn a result into a refusal and can never turn anything into CERTIFIED, because a
method the record says finished is always run again.

## Attempts

A later attempt with more time or memory is a new attempt and a new record; the old refusal stays true of the
attempt it describes. `--replace` keeps the earlier record beside the new one, as `<record>.attempt-<k>.json`, and
never writes over it; the new record lists every earlier attempt with its sha256 **(R2.14)**.

## What the recorder does not do

- It does not decide. The deciders decide; the plan says how their outputs combine; the recorder applies the plan.
- It does not run a claimant's program (rule I10). A method is a decider written here. The recorder holds the
  command to a decider file the plan lists, and the arguments to paths inside the repository; it does not sandbox
  what that file then reads or writes.
- It does not write the battery row, the shelf row, the targets row or the HANDOFF line.
- It does not replace any 1.x writer, nor the second version: each record keeps the writer and the check it was
  written with.

## Limits known before the first use

- The plan language was shaped by two lanes, the multiplier conjecture and one item of the unit lane. A lane whose
  agreement needs more than exact equality of JSON values does not fit it yet.
- Independence is not measured. The record lists what each method's author was exposed to; two methods that run
  different files can still share a mistake. Two methods with the same command are refused; two that replay the
  same bytes through different files are not.
- Non-integer numbers are compared as doubles.
- An argument is held to the repository by its spelling; a decider that builds a path of its own is not.
- A method whose child process keeps its output open past the cap is not tested.
- The seal is the pre-registration's commit in this repository. A commit date is set by whoever commits and is not
  an outside timestamp.
