# How much is one round of follow-ups worth?

[Interactive example](https://carlostoledo.co/reports/overlap.html) · [Paper](../../paper/overlap.pdf) · [Replay ZIP](https://carlostoledo.co/reports/overlap-replay.zip)

A learner can choose an input and observe one exact bit. The unknown function is a multilinear polynomial over GF(2) with at most four terms, counting a constant if present. For *n* ≥ 2, the optimal deterministic worst-case number of questions is **n(n − 1)/2 + 2n − 1**. Two batches attain it.

At 64 inputs, the first batch uses 2,081 questions. Start with every switch on, then turn off each single switch and each pair in turn. The answers determine which follow-ups to ask. At most 62 more questions suffice. Planning all questions before receiving any answers costs 43,745 in the worst case.

## Replay the finite experiments

From the repository root, use Python 3.12, Node.js 24, `unzip` and `shasum`. The archive includes the code and data. The replay runs offline.

```sh
work=$(mktemp -d)
unzip -q corpus/overlap/overlap-replay.zip -d "$work"
(
  cd "$work/overlap" &&
  shasum -a 256 -c SHA256SUMS &&
  sh replay.sh
)
```

On Linux, `sha256sum -c SHA256SUMS` also verifies the files. The last line of the replay confirms that the labels, models, small cases, checks, witnesses and summaries matched. The archive README explains the independent audit if your compression library produces different bytes.

## What each piece establishes

- [Exhaustive results](overlap-exhaustive.json) cover every eligible target for *n* = 2 through 5. At *n* = 5 there are 41,449 targets.
- [Evidence](overlap-evidence.json) records the counts and the demonstration. The replay also checks a separate family of constructed examples.
- The [paper](../../paper/overlap.pdf) proves the general bound. The archive describes the scope of the Lean lower-bound proof. Finite experiments alone cannot establish the theorem.

The count measures noiseless queries. No claim about wall time or noisy labels follows from the result.
