# Fork lemma at 23 — second-program recheck (rule D3)

A Claude agent ran this check from 17:01 to 17:47 UTC on 9 Dec 2026. The harness did not let the agent write files called REPORT, so the control room saved its final message here, condensed and with none of its claims changed. The agent fixed its verdict in verdict.txt at 17:37:36Z, before it opened round8/astra-obstruction/. Every one of the 46 files in SHA256SUMS hashed correctly when the control room re-checked them.

## Not established

- **The UNSAT depends on symmetry breaking.**
  - The instance without symmetry breaking (main_nosb.cnf) gave no answer within its 1500 s limit.
  - A split by board, with no lex constraints, was stopped because it would not finish within the budget.
  - So the result rests on lex-leader constraints. They are sound by a written argument and by an implementation test, not by a formal proof.
- **The encoder is not formally verified.** It is backed by the controls below. That the CNF states the lemma is argued, not proved.
- **The first program's 102 "normalized completions" were not rebuilt.** This check normalizes differently and found 279 models, so the two counts cannot be compared.
- **Not checked:**
  - the claim that the diameter-two window has a unique rooted type;
  - the 15-clause minimum;
  - the 491-clause MUS;
  - everything in that report at 18, 28 and 40.

## Verdict

**FORK23 RECHECK: CONFIRMED**

## Corollary check (REASONED): correct

Every step holds:

- When alpha is at most 6, every vertex is good.
- A non-neighbour of u with no common neighbour would extend N(u) to an independent 7-set, so every non-neighbour has codegree at least 1.
- u has 16 non-neighbours and sends 30 two-step paths to them. Codegree at least 2 everywhere would need 32 paths, so some non-neighbour has codegree exactly 1.
- The lemma then gives the contradiction.

The argument closes only the 6-regular case and uses no catalogue. alpha(O) ≤ 4 holds because an independent 5-set I in O makes {u,v} ∪ I independent.

## Encoding (enc.py, written from the statement alone)

- 23 vertices and 253 edge variables.
- The frame is fixed by unit clauses: u=0, v=1, s=2, A=3..7, B=8..12, O=13..22.
- Triangle-freeness takes 1,771 clauses.
- Degree exactly 6 uses the agent's own sequential counter with full equivalence.
- No independent 7-set through u, v or s: 49,274 clauses (5,257 + 5,257 + 38,760), after dropping clauses already satisfied by fixed edges.
- **Symmetry breaking:**
  - x ≤lex σ(x) for the adjacent transpositions within A, within B and within O, and for the swap u↔v with A↔B.
  - Sound because every generator preserves the constraint set, and the lex-least labelling of each orbit satisfies all of them.
  - Implementation test (sbtest.py):
    - All 914 ordered codegree-1 forks in the ten 6-regular 22-vertex graphs, used as a control only, are SAT without symmetry breaking. After a descent under the generators, all 914 are accepted with it.
    - At 23, twenty random relabellings of a control model were rejected raw and accepted after descent.

## Main result (COMPUTED)

- **main_sb.cnf:** 4,200 variables and 65,385 clauses (sha256 53facd2d…). cadical 3.0.1 returns UNSAT in 5.0 s (11.4 s when writing the proof).
- **LRAT proof:** 53 MB (sha256 4758e719…).
  - lrat-check: exit 0, "c VERIFIED", 2.2 s.
  - cake_lpr: "s VERIFIED UNSAT", 4.1 s.
- **Checker controls:** both checkers first rejected a tampered proof on a toy CNF.

## Controls (COMPUTED; every SAT model re-checked by checkmodel.py)

- **(a) Without the "no 7-set through s" clauses: SAT in 5.2 s.** The model is a real configuration with s in a 7-set. Under this symmetry breaking there are 279 models in 9 rooted isomorphism classes, and s lies in a 7-set in all 279.
- **(b) n = 22: all SAT.**
  - The catalogue graph placed in the fork frame is SAT.
  - The general n = 22 instance with symmetry breaking is SAT, with a model in which none of u, v, s lies in a 7-set.
  - All 914 forks are SAT.
- **(c) Broken encoder:**
  - Without triangle-freeness: SAT, with 63 triangles.
  - Without degree constraints: still UNSAT, which is a **stronger statement**. It needs only u and v to have degree 6; the other 21 vertices need no regularity. Both checkers verified its 98 MB LRAT.
  - Because that control did not fire, a degree red control was added: no degree constraints and no s clauses. It is SAT with degrees 5 to 8, so it fires.

## Comparison with the first program (read after the verdict)

- **Boards:**
  - This check's geng `-t 10` with its own alpha filter gives 12,172 triangle-free graphs, 313 of them with alpha ≤ 4. That equals the first program's 313.
  - Filtering the first program's boards10.g6 (12,073 graphs) by alpha ≤ 4 also gives 313, and the symmetric difference under labelg is 0.
- **Rooted classes:** 9 against 9. All nine canonical forms coincide.
- **Completions:** 102 against 279, not comparable because the normalizations differ.

## Files

All files are in this folder: verdict.txt; enc.py, sbtest.py, checkmodel.py, enum_types.py, compare_types.py; main_sb.cnf with main_sb.lrat and both checker logs; controls/; split.py with run_split.sh (the stopped route, which produced no result). That is 174 MB in all.
