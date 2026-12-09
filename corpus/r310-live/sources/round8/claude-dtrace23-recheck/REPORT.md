# The double-trace closure of regular 23: second-program recheck (rule D3)

A Claude agent ran this recheck from 17:17 to 18:41 UTC on 9 Dec 2026. The harness refused it a REPORT file, so the control room saved its final message here, condensed, with no claim changed. The agent wrote its verdict at 2026-12-09T18:41:31Z, before opening astra-flip.

## Not established

- **The cap-3 closure relies on nauty geng listing every possible 12-vertex interior D.** Two attempts to decide the case without geng did not finish:
  - M1 (D left free, no symmetry breaking): stopped after about 6.5 min, with its LRAT already past 800 MB;
  - M2 (D left free, with symmetry breaking): stopped after 1,030 s CPU.

  As a control only, the 12 interiors equal McKay's r35_12 catalogue up to isomorphism (symmetric difference 0). The catalogue was not an input to the proof.
- **Two small Ramsey numbers are assumed, not machine-checked here.** The D enumeration uses R(3,4) = 9 through the degree bounds -d3 -D4. The hand steps use R(3,5) = 14.
- **Three hand steps are REASONED only:**
  - c ≤ 2 (the parity argument);
  - c = 4 (the edge identity);
  - c ≥ 5 (R(3,5) = 14).
- **The encoder is not formally verified.**
  - Its symmetry breaking (sorted rows in C, A and B) and the redundant f-count are justified in writing.
  - It is supported by the controls below.
- **Not re-derived:** the link boards, the window assignments, and the first program's counts of 24 boards, 568 assignments and 14 classes.

## Verdict

**DTRACE23 RECHECK: CONFIRMED**

## Hand-proof check (REASONED)

- **Rules (1) and (2) are correct.**
- **An unstated condition:** the rule applies only at centres of degree exactly t. In the 6-regular case that is every vertex.
- **The cap-2 parity is correct but uses domination without saying so.**
  - With domination, n2 = 161.
  - Without it, n2 = 161 + n0.
  - The pairing behind the parity is xy → wz, where w and z are the two common neighbours of x and y. It is a fixed-point-free involution, so n2 is even, and 161 is odd.
- **Each other step was re-derived:**
  - c ≥ 2, since 345 two-paths exceed 184 nonedges;
  - c ≤ 4, by R(3,5) = 14;
  - degrees in D between 3 and 4, by R(3,4) = 9;
  - the edge identity e(D) = nd/2 − 2d² + cd + f.
- **At c = 4 the edge identity forces f = 5 > 4.**
- **An extra closure:** interiors with e(D) ≥ 23 (so f ≥ 8) die with no rule at all. Two full rows of the link give a codegree of 4.

## Encoding (enc.py)

- **The frame:** 23 labelled vertices.
  - u = 0, v = 1, C = {2,3,4}, A = {5,6,7}, B = {8,9,10}, D = {11..22}.
  - D–D is fixed to one interior per instance.
- **Constraints:**
  - 6-regular;
  - triangle-free;
  - codegree ≤ 3 everywhere;
  - α(D) ≤ 4;
  - rules (1) and (2) at **every** one of the 23 centres and every pair p, q, using exact common-neighbour indicators.
- **Deliberately left out:**
  - every α ≤ 6 clause on the whole graph;
  - domination;
  - the degree bounds on D.
- **Interiors:** geng gave 4,080 graphs. The agent's own filter kept 12, with edge counts {20:1, 21:2, 22:5, 23:2, 24:2}.

## Results (COMPUTED)

- All 12 instances are UNSAT under cadical 3.0.1, in 0 to 19 s each.
- **Checkers.** Both accepted all 12 LRAT proofs:
  - lrat-check gave "c VERIFIED";
  - cake_lpr gave "s VERIFIED UNSAT".

  The proofs were deleted after checking; their sha256 hashes are in perD/results_s.txt.
- **Ablation** (solver verdicts only, no proofs):
  - rule (2) alone is UNSAT on D1–D8;
  - rule (1) alone is SAT on D1–D8.

  So rule (2) does the work there. D9–D12 die from the frame alone.

## Controls (COMPUTED)

- **(a) Positive.**
  - All ten real 6-regular 22-vertex graphs have 0 rule violations. Seven have maximum codegree 4, three have 3.
  - All ten are SAT, both pinned and through the per-interior route.
  - The free 22-vertex frame with the rule is SAT, with a model of α = 7. So the rule is strictly weaker than α ≤ 6.
- **(b) Red.** A planted false rule (no pentagon through any vertex) rejects all ten real 22s: UNSAT ×20.
- **(c) Rule dropped at 23.** The free version is SAT, with α = 8 and 38 violations. Per interior, D1–D8 are SAT, with α of 7 or 8.

## Comparison with the first program (read after the verdict)

- **Interiors:** both found the same 12 from 4,080 inputs; both used geng.
- **Counts:** the first program's 24 boards, 568 assignments and 14 classes were not re-derived.
- **What each assumes:**
  - the first program uses domination and applies the rule only at centres inside D;
  - this recheck assumes less, with no domination and the rule at every centre, and is still UNSAT.

## Files

Hashes are in SHA256SUMS in this folder:

- VERDICT.txt
- enc.py, graphlib.py, gen_D.py, relabel.py, run_perD.sh, ctrl_perD.sh
- perD/: D12.g6, results_s.txt, norule_perD.txt, ablation.txt
- ctrl/perD_controls.txt
- main/: M1.ABORTED, M2.ABORTED, C3norule.graph.json
