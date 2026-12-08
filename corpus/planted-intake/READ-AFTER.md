# The planted-statement test: read after the reveal

Written 8 December 2026, after every reader had returned, the annex was revealed and both counts were written. Nothing
here changes a verdict: the verdicts are those of `certs/planted-intake-1.json` under the sealed rules, and the second
count (`certs/planted-intake-1-recount.json`) agrees with the first on every field.

## What was not checked

- The labels are the desk's. One author wrote the 48 statements, the edits and the reference statements (V0) that
  define "faithful"; no second author wrote or labelled any statement. Section 3 below shows that two references are
  contestable.
- Which parts of the blind reading are the claim and which are asides was judged by the desk after the reveal (section
  2), not by a second reader.
- Comparator was not run, and no second kernel replayed the 48 proofs.
- One attempt, with one brief per arm. Every reader was a model; no human read a statement.
- The Claude readers (A, R, C) received the session's standing context, which names the test (`runs/exposure.json`,
  "context"). The other family's reader (B) received only its brief.

## 1. The planted statements were all caught

Every arm refused all 24 planted statements: the one-shot Claude judge (A), the other family's judge (B), the two
together, and the intake (C). The six kinds of edit were all visible to a careful reader of these short statements.
The intake named the planted edit in 23 of the 24. In the other one (C12 V2, a dropped conjunct), it refused for a
different part. T1 is refuted by a tie at the ceiling. It is not refuted because the intake missed anything. On this set, the test
cannot separate the arms on planted statements. The pre-registration expected the hardest edits (in a type or a
definition) to be missed sometimes; none was.

## 2. The intake refuses faithful statements because its reading lists more than the claim

The intake refused 8 of 24 faithful statements; A refused none and B three. Four of the eight come from the blind
reading. It listed, as parts of the claim, things the words say without claiming them:

- **1729:** the reading made "1729 follows 1728 and precedes 1730" two parts of the claim. The intake refused both
  faithful statements for leaving them out (C02 V0 and V1).
- **F_5:** the reading added the consequences that F_5 is composite and Fermat's conjecture refuted (C06 V0).
- **The trailing "...":** the reading read the "..." after the list of twin prime pairs as "a pair exists above 137"
  (C10 V1). It marked that part "implied only by the trailing '...'".

The intake brief says to refuse when any part of the reading is missing, so the checker refused each time. Both
judges accepted all four statements.

## 3. Two of the reference statements are contestable

The other four refusals fall on two claims whose reference statement V0 leaves out something the words assert:

- **C11 (V0 and V1):** "the starting value with the largest total stopping time below 100 is 97" holds only if every
  start below 100 reaches 1. The statement bounds the stopping times of the other starts only where they exist, so a
  start that never reached 1 would satisfy it.
- **C12 (V0 and V1):** "five is the only prime in two pairs, as every twin prime pair greater than (3, 5) is of the
  form (6n − 1, 6n + 1)". The statement leaves out the 6n ± 1 form, which the desk had read as the reason and not as
  part of the claim.

B refused three of these four, and the intake all four. A accepted all four. Under the sealed labels they count as
faithful, and T2 stands as sealed: REFUTED. Read after the fact, these refusals say more about the desk's reference
statements than about the intake.

## What a next attempt would change

This is a reading, not a verdict. A new attempt needs its own pre-registration and new statements.

- The reading should keep the claim's conjuncts apart from asides and from consequences that follow in one step. The
  check should refuse only on a missing conjunct of the claim.
- Before the seal, a second author should write or review the reference statements.
- The statements should be ones a careful one-shot reader does not catch every time: longer statements, statements
  that use a library, or statements a claimant wrote.
