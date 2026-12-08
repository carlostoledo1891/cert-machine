# Pilot 2 (the Petersen-graph lane): read after the record

Written on 8 December 2026 after `certs/petersen-ramsey.json`. This file is not a verdict. The verdicts are in
the record. The times are in `clock.json`, and what each decider's author saw is in `exposure.json`.

## What was not checked

- **The paper's proof of Theorem 1.1.** It is a case analysis in prose, and it was not read for correctness. What is
  decided is the finite statement, by two exhaustive searches.
- **The step from T4 to R(P) ≥ 22.** It is the definition of the Ramsey number and is not run by a program.
- **Both deciders were written by one AI model, Claude.**
  - Decider A was written by the session that also wrote the pre-registration and the plan.
  - Decider B was written by a fresh agent. Its brief and its folder held only the pre-registration and the paper.
    Like every agent of this session, it also received the repository's standing context.
  - The two share the statement translation: the definition of S and the labelling of P. That translation is
    challenged by controls c1, c2 and c5, and by the agreement of the two edge-list hashes. It is not challenged by
    a reader of another model family.
- **The two isomorphism searches share a design.** Both backtrack, both filter by degree and number of triangles,
  and in effect both take the vertices in the same order. They found the same permutation in 22 nodes, so their
  agreement on T3 says little about the searches. T3 rests on something else: each decider checked its permutation
  on all 210 pairs.
- **The recorder does not check a witness itself.** Control c4 reads each decider's own `witnessChecked`.
- **One machine, one attempt, no outside replay.** Python 3.9.6 and Node.js v24.14.1.

## The outcome against the sealed expectations

| Expectation (probability at the seal) | Outcome |
|---|---|
| T1 holds (0.97) | CERTIFIED |
| T2 holds (0.97) | CERTIFIED |
| T3 holds (0.98) | CERTIFIED |
| T4 holds (0.96) | CERTIFIED |
| Every control fires in both deciders on the first attempt (0.85) | yes: 5 of 5 in both |
| The two edge-list hashes agree on the first attempt (0.95) | yes |
| Seal to first record within 1 h 37 min (0.6) | yes: 5 min 57 s |

The two deciders agree on every field outside the volatile keys and the decider's name, including fields no item
compares:
- the planted count, 20,198,760 in both;
- the planted witness, [1, …, 10];
- the permutation, [2, 3, 4, 1, 6, 7, 8, 5, …, 21], which turns each block of four by one and fixes 21.

The main session had found by hand, before the seal, another permutation that does the same: i → i + 1 on 1..20,
with 20 → 1 and 21 fixed. It was checked after the record on all 210 pairs. It is not part of any verdict.

## The pilot's question: does the plan fit a lane it was not written against?

It did, with no change to the recorder. The third version ran the lane as sealed, under revision 1, with no
amendment. Four things the plan language could not say:

1. **No "CERTIFIED when all" composition.** A composed claim can only be "REFUTED when one of its items is
   CERTIFIED". The corollary is therefore its own item, T4, read from the same two counts as T1 and T2. This was
   written at the seal.
2. **No "greater than".** A condition compares by = and != only, so "embeddings > 0" is written "!= 0". The two are
   the same on counts. This was written at the seal.
3. **A control has no agreement list.**
   - Each control fires on a fixed expected value. Control c4 can only ask for a non-zero count.
   - So the agreement of the two planted counts (20,198,760) is in the kept outputs, not in the record.
   - A planted control whose count is unknown in advance cannot be held to agreement without an extra item.
4. **A failure of T3 would carry a node count as its witness.** The plan names `searchNodes` because a
   non-isomorphism has no short witness. A REFUTED T3 would have rested on the exhaustiveness of two searches, which
   the record cannot show. This did not arise.

None of the four changed a verdict. Points 3 and 4 are worth a line in the next version of the contract. Until a
second lane asks for them, they are only noted here.

## The cost

From `clock.json` (date -u, process and mathematics apart):

| Step | Kind | Start | End | Length |
|---|---|---|---|---|
| sources, scout, pre-registration and plan drafted | process | 20:42:27 | 20:48:28 | 6 min 1 s |
| waiting for every battery over the session's two earlier commits | other | 20:42:26 | 21:03:03 | 20 min 37 s |
| the seal: commit, leak check, push | process | 21:03:24 | 21:04:15 | 51 s |
| decider A written and run once | mathematics | 21:04:15 | 21:06:21 | 2 min 6 s |
| decider B written by a fresh agent (in parallel with A) | mathematics | 21:04:21 | 21:07:58 | 3 min 37 s |
| each decider run once for its kept output | mathematics | 21:08:24 | 21:09:01 | 37 s |
| the record and its check | process | 21:09:06 | 21:10:39 | 1 min 33 s |

From the seal (21:03:46) to the first record (21:09:43) took 5 min 57 s. The three lanes closed the 1.x way on
8 December took 11 min, 1 h 37 min and 1 h 41 min. Three things make this lane cheaper than those:
- the claim is small: one graph of 21 vertices, and searches that end in seconds;
- the plan was drafted before the seal, while another run went on;
- the recorder replaced a writer of the lane's own. In the 1.x way, each lane wrote and checked its own writer.

The wiring after the record (exposure, this file, the battery, shelf and target rows, the handoff, the gates) is the
last step of the clock.
