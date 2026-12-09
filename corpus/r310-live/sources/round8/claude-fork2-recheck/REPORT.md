# Codegree-two fork at 23: second-program recheck (rule D3)

This recheck ran from 18:04 to 19:37 UTC on 9 Dec 2026. Verdict and counting are confirmed. I wrote the verdict to `verdict.txt` at 2026-12-09T18:44:20Z and appended part (c) at 19:22:06Z and 19:34Z, all before opening `round8/astra-forkladder/`. One later line, marked AFTER, records a sharpness probe and changes no verdict.

## Not established
- **"At least ten distinct independent 7-sets meet {s1, s2}" is not proved here.** The instance c12 ("at most 9") hit its 1500 s limit without an answer (cadical exit 0, 671 MB). I did find a model in which the count is exactly 10, so 10 is attained. COMPUTED.
- **"For either centre three exterior vertices suffice" was not checked.** I didn't encode it.
- **c2 ("at most 3 sets through s2") is UNSAT by the solver only, with no LRAT.** Its proof would be the same size as c1's, and cake_lpr already peaked at 2.9 GB on c1, at the 3 GB ceiling. It is the s1↔s2 mirror of c1, which is checked.
- **Every UNSAT rests on lex-leader symmetry breaking.** It is sound by the standard argument (every generator preserves the formula; the lex-least labelling of each orbit satisfies x ≤lex σ(x) for every σ) and by the positive control below. It is not formally proved. I did not run the version without symmetry breaking (`main_nosb.cnf`, generated).
- **The encoder is not formally verified.** That the CNF states the theorem is argued and tested by controls, not proved.
- **The first program's 116 normalized completions, 105 exterior graphs, the flag inequality, P5 and the 28/40 material were not rebuilt.**

## Verdict lines
**FORK2-23 RECHECK: CONFIRMED** (parts a and b fully, each with two checkers; part c: "at least four 7-sets through each s_i" reached, checked LRAT for s1 and solver only for s2; "at least ten" PARTIAL, not reached)

**COUNTING: CONFIRMED**

## Encoding (enc2.py, written from the statement alone)
- **Frame:** u=0, v=1, s1=2, s2=3, A=4..7, B=8..11, O=12..22. Unit clauses fix N(u)={s1,s2}∪A and N(v)={s1,s2}∪B, so the codegree is exactly 2.
- **Edges:** 253 edge variables in lexicographic pair order.
- **Triangle-free:** all 1771 triples.
- **Degree exactly 6:** my own unary counter with both directions, on every vertex.
- **Good x:** one clause per 7-set through x listing its pairs (sets already satisfied by a fixed frame edge are dropped). With all four vertices good that is 88,454 clauses.
- **Counting (part c):** one indicator per candidate 7-set, forced true when the set is independent, then a Sinz at-most-K counter. There are 38,760 candidates for s1 and 65,892 for "meets {s1,s2}".
- **Symmetry breaking:** x ≤lex σ(x) in the global variable order, for:
  - adjacent transpositions within A, within B and within O;
  - s1↔s2, used only where the formula is symmetric in s1 and s2;
  - u↔v together with A_i↔B_i.
- **Model checker (checkmodel.py):** decodes a model and recomputes everything from the graph with its own code: triangles, degrees, codegree, the count of independent 7-sets through each of u, v, s1, s2, alpha, and the sets meeting {s1, s2}.

## Results (COMPUTED; cadical 3.0.1, `nice -n 10`)

| Instance | Result | Solver time | LRAT size | lrat-check | cake_lpr |
|---|---|---|---|---|---|
| (a) `main_sb.cnf`: u, v, s1, s2 all good (3,754 vars, 103,209 clauses) | UNSAT | 5.1 s (5.7 s with proof) | 38.6 MB | exit 0, "c VERIFIED", 1.9 s | "s VERIFIED UNSAT", 3.9 s |
| (b1) `partb/b1_s1good`: u, v, s1 good | UNSAT | 5.6 s | 51.6 MB | VERIFIED | s VERIFIED UNSAT |
| (b2) `partb/b2_s2good`: u, v, s2 good | UNSAT | 8.1 s | 54.3 MB | VERIFIED | s VERIFIED UNSAT |
| (c1) u, v good and at most 3 sets through s1 | UNSAT | 351.9 s (480.7 s with proof) | 2,898,824,543 B (sha256 e0483d10…, deleted after checking) | exit 0, "c VERIFIED", 65 s | "s VERIFIED UNSAT", 137 s, peak 2.9 GB |
| (c2) u, v good and at most 3 sets through s2 | UNSAT | 558.5 s | none | — | — |
| (c12) at most 9 sets meeting {s1, s2} | no answer at 1500 s limit | 1444 s | — | — | — |

`main_sb.cnf` has sha256 fce732cd…; its LRAT ccec55c6….

- **Sharpness (after the comparison):** "at most 4 through s1" is SAT in 140.8 s. In the checked model, s1 lies in exactly 4 sets, s2 in 7, and exactly 10 distinct sets meet {s1, s2}. So the bounds 4 and 10 are both attained.
- **Checker controls:** on a PHP(5,4) toy, both checkers accepted the genuine proof and rejected two tampered ones (one with a hint removed, one with the final empty clause removed). lrat-check exited 1 with "NOT VERIFIED"; cake_lpr exited 0 without "s VERIFIED UNSAT".

## Controls (COMPUTED)
- **(a) Positive, n = 22, McKay r37_22, control data only:**
  - 10 of the 191 graphs are 6-regular, triangle-free with alpha ≤ 6.
  - They have 747 unordered codegree-two nonedges, giving 2,988 ordered forks.
  - All 2,988 raw labellings are SAT against the CNF without symmetry breaking.
  - All 2,988 raw labellings are rejected by the CNF with symmetry breaking, which shows it is active.
  - All 2,988 are SAT against it after a descent under the generators.
  - The 747 equals the sum of N2 over the 10 graphs, computed separately.
- **(b) Red, goodness of s1 and s2 dropped:** SAT in 7.6 s. The model is 6-regular and triangle-free, u and v are in 0 sets, s1 and s2 in 7 each. It fires.
- **(c) Red, triangle-freeness dropped:** SAT, with 57 triangles. It fires.
- **Degree control did not fire:** the main formula without degree constraints (only deg u = deg v = 6, from the frame) is still UNSAT in 5.9 s. That is a stronger statement, but I did not check a proof for it. I added a red control (no degree constraints, only u and v good): SAT with degrees 5 to 8. It fires.

## Counting (REASONED by hand, then COMPUTED by counting.py with exact integers)
- **N0 = 0:** a codegree-0 nonedge {u, v} would make N(u)+v an independent (d+1)-set.
- **Matching lemma:** two codegree-one partners v, w of u through s give (N(u)−s)+v+w, an independent (d+1)-set, since v and w are nonadjacent as both lie in N(s). So N1 ≤ n·floor(d/2).
- **Identities:** sum Nj = C(n,2) − nd/2 = n(n−1−d)/2, and sum j·Nj = n·C(d,2).
- **Bound:** N2 ≥ 3T − 2·N1max − S, where T is the first sum and S the second.
- An exhaustive integer search gives the same minima:

| (n, d) | sum Nj | sum j·Nj | N1 at most | N2 at least |
|---|---|---|---|---|
| (18, 5) | 108 | 180 | 36 | 72 |
| (23, 6) | 184 | 345 | 69 | 69 |
| (28, 7) | 280 | 588 | 84 | 84 |
| (40, 9) | 600 | 1440 | 160 | 40 |

All numbers in the statement are right. "At most 83 (resp. 39) all-good codegree-two forks" would close regular 28 (resp. 40), since in the all-good case every codegree-two nonedge is an all-good fork. On the 10 real 22-vertex graphs the identities, N0 = 0, N1 ≤ 66 and the matching structure all hold (counting_graphs.log).

## Comparison with the first program (read after the verdict)
- **The approaches share nothing:**
  - Mine is one direct CNF over the whole 23-vertex frame with lex-leader symmetry breaking, solved in 5 s.
  - Theirs is a census of 105 admissible exterior graphs on O, joined into 116 normalized completions, with one SAT case per exterior lifted into a joint LRAT: 8.3 s of solving; lrat-check 4.7 s; cake_lpr 18.0 s. Their unsplit pilot returned UNKNOWN at 30,000 conflicts.
- **The results agree:**
  - Their "both centres bad on every good-tip fork" (that is, U2 = 0 at 23) matches my (a) and (b).
  - Their "each centre in at least four" matches c1 (checked) and c2.
  - Their "all bounds attained" matches my sharp model with exactly 4 and exactly 10.
  - Their "at least ten" I could not prove within budget.
  - Their counting table (36/72, 69/69, 84/84, 160/40; sufficient bounds 71, 68, 83, 39) matches mine exactly.
- **Not compared:** the radius-three claim, the 116/22/17 type counts, the flag row 4#C4 − 6#K2,3 ≤ 203·I7, and P5.

## Files
[line 88 withheld from the public copy: a home path beyond the repository]
- verdict.txt
- enc2.py, checkmodel.py, posctl.py, counting.py, counting_graphs.py
- main_sb.cnf with main_sb.lrat and both checker logs; main_nosb.cnf
- partb/ (CNFs, LRATs and checker logs)
- partc/ (CNFs, run logs, the c1 checker logs and c1.lrat.sha256, the sharpness model)
- controls/ (including posctl.log)
- checker-tamper/

Peak memory was 2.9 GB (cake_lpr on c1). The largest solver run used 671 MB. Disk stayed above 47 GiB free.
