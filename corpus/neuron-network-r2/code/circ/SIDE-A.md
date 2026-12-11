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

## Amendment 2 (numbered by the lane lead): r\* bug, and r\* may never block

**Written** 2026-12-11T05:11:25Z (date -u read in the command that wrote this section, D9), **after** side A's attempt 1 on the
primary cell (`matrix/XOR-2_r3-8.attempt-1/XOR-2_r3_8/side-a/attempt-1/`) and **before** any change of code.
**Already seen:** attempt 1's logs and summaries. 63 of 100 fits ended verify_circ.py with "REFUSED (control): r*: the
distance LP of a nonempty region is infeasible", wrote no verify-a.json, and so had no standing, match or summary.
Checker B accepted all 1,196 robustness certificates. Ball verdicts: 1/8 399 CERTIFIED, 1 REFUTED; 1/4 196 CERTIFIED,
200 REFUTED; 1/2 400 REFUTED. The diagnosis below read the export of XOR-2_s101806996 and replayed the r\* loop on it.

**Diagnosis.** The lane lead's guess (a strict row, or the closure of a region, handled differently in the
feasibility test and in the distance LP) is **not** the cause. The cause is a radius mismatch inside r\*'s search:
- For each vertex, the box of the feasibility tests is the ball of radius ρ, where ρ is the least distance found
  **when that vertex's search began** (1/2 at the first vertex).
- The distance LP of a wrong region was bounded by the **current** least distance, which can shrink during the same
  vertex's search.
- In XOR-2_s101806996, at vertex (0,0): the region "gate 1 in case 0" gives s0 = 16509691/60689600 (about 0.272), and
  the least distance shrinks to it. The next region, "gate 1 in case 2", is nonempty in the ball of radius 1/2. Its
  distance LP was then bounded by 0.272, while that region's distance is 17044741/60689600 (about 0.281). So the LP is
  infeasible for a correct reason, a region farther than the current least, and the code wrongly called that a
  control failure.
- The replay with the box radius gives r\* = 13473161/60689600 (about 0.222) for this fit. That value is verifier A
  only and carries no verdict.
- **The fix:** the distance LP is bounded by the same radius as the feasibility tests of that vertex. Robustness
  queries, certificates and the standing are untouched: r\* never fed them. It blocked them only because
  verify_circ.py stopped before writing verify-a.json.
- **The never-block rule:** any failure inside r\* is caught and written as `r*: REFUSED (kind), reason`.
  verify-a.json is always written, and r\* stays without a verdict.

**Control item 9, by hand (before the fix):** n = 2,
`u_0 = {G, a=[[0,"-1"],[1,"1"]], v=[], c="3/8"}`, `u_1 = {G, a=[], v=[[0,"-1"]], c="1/4"}`. Then u_1 = 1 iff
u_0 = 0, so the output is NOT u_0. With `t_0 = −y_0 + y_1 + 3/8`, the vertices give `t_0` = 3/8 (0,0), 11/8 (0,1),
−5/8 (1,0) and 3/8 (1,1). So `u_0` = 1, 0, 0, 1 and the output is XOR at the vertices. On the ball of radius r,
`−y_0 + y_1` moves by at most 2r.
- (0,0), target 0, wrong iff u_0 = 0. In case 0 (`t_0 ≤ 0`, so `−y_0 + y_1 ≤ −3/8`) the distance is ≥ 3/16, attained.
  In case 2 (`t_0 > 1`, so `−y_0 + y_1 > 5/8`) the distance is > 5/16, infimum 5/16. Both lie within 1/2.
  The search visits case 0 first, so before the fix the least distance shrinks to 3/16 and case 2's distance LP,
  bounded by 3/16, is infeasible: **the old code refuses**.
- (0,1), target 1, wrong iff `0 < t_0 ≤ 1`, which means `−y_0 + y_1 ≤ 5/8` from 1. The distance is ≥ 3/16, attained.
- (1,0), target 1, wrong iff `t_0 > 0`, which means `−y_0 + y_1 > −3/8` from −1. The distance is > 5/16.
- (1,1): as (0,0).
- **After the fix: r\* = 3/16, attained (not robust at r\*).**
- Ladder: at 1/8 every `t_0` range keeps its case (`[1/8, 5/8]`, `[9/8, 13/8]`, `[−7/8, −3/8]`), so **CERTIFIED**.
  At 1/4 the ball of (0,0) holds `t_0 = −1/8`, so **REFUTED**. 1/2 is REFUTED.

**After the fix** (written 2026-12-11T05:13:17Z, date -u, D9):
- **Item 9 before the fix:** the superseded verify_circ.py (a9a50339…) refused item 9 with the same message and wrote
  no verify-a.json (controls-a/amend2-before-fix/).
- **Item 9 after the fix:** r* = 3/16, attained, as computed by hand above (controls-a/attempt-3).
- **Controls:** attempt-3 met 116 of 116 expectations. That includes item 9, and a planted failure inside r*: the
  record, the standing (CERTIFIED), the class (MATCH) and the summary were all still written, with r* REFUSED
  (control).
- **Primary cell, side-a/attempt-2:**
  - 100 of 100 fits have a summary. Checker B accepted all 1,196 robustness certificates.
  - Every fit is REFUTED at 3/8: 99 were CERTIFIED at 1/8 and REFUTED at 1/4, 1 was REFUTED at 1/8.
  - R = 0, with Clopper–Pearson [0.0000, 0.0363]. M = 0.
  - r* was computed for all 100 fits, none REFUSED; 53 infima are attained and 47 are not. r* is verifier A only and
    carries no verdict.
- Superseded files are kept in controls-a/superseded-amendment2/.

## Check 4 at r = 1/8, the lane lead's reading (written 2026-12-11T05:17:02Z, date -u, D9)

- **Why a new reading.** No primary circuit is CERTIFIED at 3/8, so check4_moved_weight.py has no circuit to run on.
  It is kept unchanged and is not used. PREREG-CIRC's check 4 does not require 3/8.
- **The reading, in check4_eighth.py:**
  - The circuit is the first fit, in seeds-circ.json order, whose standing is CERTIFIED at 1/8.
  - Gate 1's bias moves by the first d in (1/8, −1/8, 1/4, −1/4, 1/2, −1/2, 1, −1) for which A refutes a ball at 1/8.
    That list was fixed in the file before any fit was looked at.
  - The control fires iff that ball's witness is accepted by frozen B and B rejects nothing.
- **Result:**
  - Seed 1038170283 (first in the order), CERTIFIED at 1/8.
  - +1/8 and −1/8 left all four balls CERTIFIED.
  - +1/4 (bias 15708177/33554432 → 24096785/33554432) is REFUTED at (1,0), witness (7/8, 1/8), B ACCEPT. **Fired.**
  - Record: matrix/XOR-2_r3-8.attempt-1/XOR-2_r3_8/side-a/check4-eighth-1/.
- **Controls file and count:**
  - The controls file for the primary cell, with each entry's evidence and its sha256, and the count made with it,
    are in side-a/count-with-controls-1/.
  - Not fired: check 2 (run-wide; the secondary cells have no count yet) and check 7 (the seed-file half has no kept
    evidence). So S+ and S− stay REFUSED (control) by the rule.
