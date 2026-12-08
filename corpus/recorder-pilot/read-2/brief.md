# A second independent read of the lane recorder

You are reading code you did not write, to find where it can say more than its contract allows. Nobody here wants
it to pass: a fault you find and confirm is the result. Your report is checked against the code before anything
rests on it.

## What it is

The lane recorder writes a lane's record from a JSON plan. A record gives each item one of three verdicts:
CERTIFIED, REFUTED (with its witness) or REFUSED (with a kind). The plan carries the methods (deciders) with their
caps, the items, the controls and the revisions. `--check` re-derives a record and must fail for any altered
record. The contract fixes all of this in eleven ordered rules.

Read these files in the repository at `<repo>` (the working directory):

- `instruments/recorder/CONTRACT.md`: the contract. Where the code and the contract differ, the contract is right.
- `tools/lib/recorder.js` and `tools/record-lane.js`: the code under review.
- `instruments/recorder/battery.js`: the author's battery, 67 checks and 29 red controls. It passes.
- `instruments/recorder/fixtures/`: the plans of the pilot's tests and two toy deciders.
- `corpus/recorder-pilot/multiplier.plan.json`: a real lane's plan.
- `instruments/verdict.js`: the only source of the verdict words.
- `corpus/recorder-pilot/attempt-1/read.json`: a first reader's 18 findings on the FIRST version, and what the
  present version does about each. They are fixed. Check that each fix holds (a fix that fails is a finding), then
  look for faults that are not on that list. Its `notClosed` list holds four known limits: leave those alone
  unless you find a way around a limit that the contract does not state.

## What to look for

1. **Verdict:** an input plan, decider output or revision that reaches CERTIFIED or REFUTED where the contract owes
   REFUSED, or the wrong kind of refusal, or a REFUTED without its witness.
2. **Check:** a record altered after writing, or a record in the wrong place, or a record whose pinned inputs
   changed, that still passes `--check`. Also the reverse: an intact record that fails `--check`.
3. **Contract:** a sentence of the contract that the code does not do, or does differently.
4. **Paths and inputs:** what a careless or hostile plan can make the recorder read, run or write outside the
   repository, or overwrite without being asked.

Hint at nothing you have not confirmed. A finding is confirmed **by running it** (give the plan or input you built,
the command and the output) or **by reading** (give the line numbers and the contract sentence it breaks, and say
why you could not run it).

## How to work

- Read-only in the repository: do not create, edit, move or delete any file under
  `<repo>`, do not run `git` commands that change anything, and do not run
  `make`. Do not write a record into `certs/`.
- Work in `/private/tmp/claude-501/s/202215270885/scratchpad/read2/work/`. The recorder takes its root to be two
  folders above `tools/lib/recorder.js` and refuses any plan, input or record outside that root. So build a mirror:
  copy `tools/lib/recorder.js`, `tools/record-lane.js`, `instruments/verdict.js` and `instruments/recorder/` into
  `work/mirror/`, keeping their relative paths, plus anything else a plan of yours needs. In the mirror the recorder
  treats `work/mirror/` as its repository: write plans, deciders and records there and run
  `node work/mirror/tools/record-lane.js ...` freely. You may also run the repository's own battery
  (`node instruments/recorder/battery.js` from the repository), which writes nothing in the repository. Before
  you report, check that the mirror's copies of `recorder.js` and `record-lane.js` still have the bytes of the
  repository's (sha256), so that what you ran is the code under review.
- No network. No pods. No more than about 90 minutes of work in all.
- If you run out of time, report what you confirmed and list what you did not reach.

## Your final message

Only this, as JSON, nothing before or after:

```json
{
  "fixesHold": [{"n": 1, "holds": true, "how": "..."}],
  "findings": [
    {"n": 1, "class": "verdict | check | contract | paths", "fault": "one sentence",
     "contract": "the sentence of CONTRACT.md it breaks, quoted, or null",
     "where": "file:line", "confirmed": "by running it | by reading",
     "evidence": "the plan or input (short), the command, the output that shows it",
     "severity": "reaches a wrong verdict | passes a bad record | departs from the contract | other"}
  ],
  "notReached": ["what you did not get to"],
  "files": ["the files you wrote in your work folder"]
}
```
