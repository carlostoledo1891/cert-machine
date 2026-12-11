# SIDE-A: side A of PREREG-CIRC's decision pipeline (verifier A's side; checker B's side is in ../checkb/)

**Written** 2026-12-11T04:59:58Z (date -u read in the command that wrote this file, D9) by a Claude agent (model opus), after
PREREG-CIRC's seal (225a9dfc) and **before any circuit of the matrix was trained**. No trained circuit, the smoke's
included, was read or queried by side A: every run below is on hand-built circuits. Nothing is staged or committed.

## What was not checked (gaps first, D11)

- **No trained circuit has been through this code.** Trained exports carry float32 dyadic weights with large
  denominators; the hand-built circuits have small ones. Speed and cap behaviour on trained circuits are unknown.
- **Check 4 has not run** (it needs a trained primary circuit). check4_moved_weight.py ran once on hand-built E1 as a
  development test of the script (controls-a/check4-dev-1): A refuted (1,0) and (1,1), B accepted both witnesses.
- **r\* has one implementation** (verifier A's own state sets, split rows and LP engine, imported) and carries no
  verdict. It was compared with hand values on 8 hand-built circuits only (CALIB-MATCH items 1 to 5, 8; items 6 and 7
  as information). The enumeration is exponential in the number of gates in the worst case; its cap is the cell's
  per-ball cap times the number of vertices, and a capped r\* is reported as an upper bound only.
- **The class ONE-GATE and the precedence of the classes are side A's reading** (below). B's classifier is written
  apart from PREREG-CIRC and CERT-FORMAT.md; the two may read the one-gate case differently, which the comparison
  will show.
- **Side A's tests share code with what they test** (controls_a.py drives the same functions). The independent check
  is checker B (frozen, run on every bundle here) and B's own classifier and count.
- **Readers' agreement** (Python count against B's Node count) is not computed here.
- One writer (Claude, opus) wrote side A, verifier A, checker B and the training code; they share no code but may
  share blind spots.

## Files (side A, new in this folder; nothing frozen or written by the training agent was changed)

| file | what |
|---|---|
| CALIB-MATCH.md | check 3's hand computations (items 1, 2, 3, 4, 5 of PREREG-CIRC; side A's extras 4b, 6, 7, 8), written before any code below |
| TRUNCATION.md | the exact definition of the derived exports (truncation to gate k; XOR-2's one-gate section) and of the match queries, for B |
| side_a_lib.py | shared orchestration: imports verifier A after checking code/rv/FROZEN.json (sha256 699a1143…6c0e) and each decision file; queries, bundles, derived exports |
| verify_circ.py | `run`: the ladder, 1/2, certificates, r\*; `standing`: the standing per radius from B's acceptances, and check 2 |
| match_a.py | `run`: the match classifier at the cell's radius; `final`: the class on B's acceptances |
| count_a.py | `fit-summary`, `cell` (counts, Clopper–Pearson, S+ and S− for the primary), `check2` (over every cell) |
| check4_moved_weight.py | check 4, to run after the primary cell (not run on a trained circuit) |
| pipeline_cell.sh | one cell after run_matrix.py: per fit verify, B, standing, match, B, final, summary; then the cell count |
| controls_a.py | checks 2 (planted), 3 and 6, and side A's red controls, on hand-built circuits |
| controls-a/ | every attempt (runs.log has the clock of each) |

## Readings taken where PREREG-CIRC leaves a choice (fixed before any trained circuit)

1. **Standing precedence:** REFUSED (control) (a B REJECT or ERROR, a missing B result, or A's own control refusal)
   before REFUTED, before REFUSED (resources). Radii above the ladder's stop are REFUTED by nesting; if the stop
   radius's standing is not REFUTED (B rejected the witness), they are REFUSED (control).
2. **Check 2, "the whole run":** read as the whole experiment. A CERTIFIED at 1/2 in any cell fails the controls
   entry `check2_every_circuit_REFUTED_at_half` (count_a.py check2), which makes S+ and S− REFUSED (control). A circuit
   REFUSED (resources or control) at 1/2 also fails it ("not shown"), the conservative side.
3. **Refusals counted against the statement:** a circuit REFUSED (resources) at 3/8, a training error (REFUSED
   (resources)), REFUSED (data) (a hash mismatch) and REFUSED (fidelity) all count as not robust for S+ and robust for
   S−. The stricter alternative (any of those makes S± REFUSED of that kind) is printed beside it. A fit with no
   export (non-finite) is a result: not robust for both. A primary circuit REFUSED (control) makes S± REFUSED
   (control).
4. **The match radius** is the cell's radius ("the radius in question"); match_a.py can be asked at any radius.
5. **The match query is asked for every gate k, the last included**, though for the last gate it repeats robustness.
6. **The one-gate class (XOR-2, r < 1/4):** gate 1 can be held at a constant v ∈ {0, 1} without changing any output on
   the balls, decided as "the one-gate section is CERTIFIED on all four balls" (TRUNCATION.md 2). Class order MATCH,
   ONE-GATE, OTHER. The planted AND pair of check 3 is NOT MATCH and ONE-GATE.
7. **Vertex functions** are read as GF(2)-affine forms; the candidate is unique when it exists.
8. **Vertex order** lexicographic in (b_0, …, b_{n−1}); queries stop at the first REFUTED.
9. **Caps:** 10 CPU s per ball for XOR-2/r=3/8, 1 s for every other cell, the same for match queries; A's own
   verify() measures them (process CPU time).
10. **Controls required for S±** (count_a.py REQUIRED_CONTROLS): checks 1, 2 (run-wide), 3 (A and B), 4, 5, 6 (A and
    B), 7, 8; a missing entry counts as not fired.
