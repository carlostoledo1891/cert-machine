# W1 and the proposer, PREREG-6 (can two gates compute noisy 3-bit parity?)

Written 2026-12-11 by a Claude agent (model opus) from `corpus/neuron-allen/PREREG-6.md` (sealed at 60fd74d8) alone.
It did not read `parity-lb/HAND-NOTES.md`, W2, or the kernel folders.

**Standing.** Nothing in this folder is a result about any PREREG-6 item. W1 is one of the four deciders a witness
needs. W2 and the two kernels are written elsewhere and were not run here. The proposer only proposes (rule I2). Its
"none found" is a count and never P2− (PREREG-6, rule D8).

## What was not checked (read this first)

- **One checker.** W1 is one implementation. Its accept rests on its own Fourier–Motzkin code and its own certificate
  checker, both in `w1.py`, both by the same writer. W2 (exact simplex, Node) is the independent second implementation
  (rule D3). It has not seen any candidate here.
- **The shared piece.** W1 builds Lemma R's systems itself from the candidate. W2 does the same, separately. The
  translation of "the circuit is wrong somewhere in a ball" into those 36 (L = 3) or 18 (L = 2) systems is the piece
  both checkers share by design (rule D4). Controls C4 and R2 challenge it. Neither checker can catch a mistake in
  Lemma R itself; only the kernel theorems cover that.
- **How W1 checks its own verdicts.** On accept, every system's infeasibility carries the nonnegative multipliers that
  FM used. These are re-checked against the original inequalities: the variables cancel, and the constant is < 0, or
  = 0 with a strict inequality used. On reject, the back-substituted point is checked against every inequality of its
  system. The circuit is then evaluated directly at that point (inside the ball, output ≠ parity). Any inconsistency
  is an error, never a verdict.
- **The red controls' points.** For all five red lines (R1, R2, R3a, R3b, R4), W1's first failing point is a different
  valid failing point from the PREREG's hand-checked one. W1 returns the first feasible system in its fixed order, and
  back-substitution picks closed endpoints. Each W1 point was re-evaluated by `calibrate.py`'s own evaluator (not W1's
  code) and fails there. Each PREREG point also fails under that evaluator. With `--all`, the PREREG point's system
  (same ball, same first-gate side, same output condition) appears among W1's feasible systems on every red line.
- **The extra self-test.** `selftest.py` is not a PREREG line. It ran 3000 perturbed calibration circuits: 1736
  accepts, none contradicted by an exact probe at box corners, edge crossings and random rational points. The probe
  is incomplete, so a quiet probe proves nothing. It can only catch a wrong accept that shows at those points.
- **The proposer is float and bounded.** It uses HiGHS through scipy 1.13.1 (`requirements.txt`). The bounds are
  |u|, |v|, |d| ≤ 64 in the region program and every parameter ≤ 8 in absolute value in the all-parameter MILP. Strict
  conditions get a fixed margin δ = 1/1000, so a witness whose strict conditions can only hold with a margin below δ,
  or which needs parameters beyond the bounds, is outside what the proposer can suggest. The grid is finite. The grid
  uses two symmetries, input permutation and paired reflection `y_i → 1 − y_i, y_j → 1 − y_j`. Both are argued in
  `proposer.py`'s docstring and checked by no kernel. That reduction is a proposer's, not a decider's (rule D7).
- **Departures from PREREG-6's proposer plan** (its method is free; listed so they are not read in):
  1. The all-parameter MILP, plan (ii), starts from the eight ball centres, not all 64 ball vertices. A first MILP on
     the 64 vertices plus the centres ran past 2 minutes in a smoke test. Vertices and other points enter as W1
     returns them as counterexamples.
  2. The grid is the symmetry-reduced one above. Its directions have entries 0 to 2 in steps of 1/4, and the last
     entry may be negative. Its offsets c are every multiple of 1/8 at which the first gate switches on the cube.
  3. A local search was added: hill-climbing over rational (a, c) on an L1 guidance score, from the grid's best points,
     then random starts.
  4. A smoke-test version had a margin bug (a slack that could absorb the margin). It was found and fixed before any
     logged run. The smoke runs (r = 1/5 only, scratch folder, not kept) admitted nothing and decided nothing.
- **Clocks.** Wall-clock times come from `date -u`, read in the same step that writes them: the start and end of each
  calibration line and of each proposer run. Per-candidate times are elapsed seconds (`t_s`) from the run's start.
- **C5 used W1 only.** W2 has not checked the r = 1/5 candidates.

## Calibration (rule D2) and red controls (rule I9): `calib-log.jsonl`

Run 2026-12-11T03:11:43Z–03:11:44Z, `w1.py` sha256 `6a325117…0702`, every line through W1's command line. W1's exit
status gives the verdict: 0 is accept, 10 is reject. Nothing at r ≥ 1/4 was checked before this run held.

| line | candidate | required | W1 | W1's point |
|---|---|---|---|---|
| C1a | P1's circuit, r = 1/5 | accept | accept (36/36 certificates) | |
| C1b | P1's circuit, r = 0 | accept | accept (36/36) | |
| C2a | no-noise circuit, r = 0 | accept | accept (36/36) | |
| C2b | centred circuit, r = 1/7 | accept | accept (36/36) | |
| C3a | E1, L = 2, r = 1/4 | accept | accept (18/18) | |
| C3b | E1, L = 2, r = 49/100 | accept | accept (18/18) | |
| C4 | E1 with d = −1/4, L = 2, r = 1/4 | accept | accept (18/18) | |
| R1 | no-noise circuit, r = 1/100 | reject | reject | ball 000, y = (1/100, 1/100, −1/100), h = 0, output 1 (another valid failing point) |
| R2 | P1's circuit, r = 1/4 | reject | reject | ball 010, y = (−1/4, 3/4, −1/4), h = 0, output 0 (another valid point: the PREREG's edge with y₁ and y₂ swapped, at y₃ = −1/4 instead of 0) |
| R3a | C4's circuit, r = 26/100 | reject | reject | ball 00, y = (−13/50, 13/50), output G(1/100) = 1 (another valid point) |
| R3b | one gate G(y₁ + y₂ − 1/2), r = 1/4 | reject | reject | ball 01, y = (−1/4, 3/4), output G(0) = 0 (another valid point; the PREREG's, mirrored) |
| R4 | E1, r = 1/2 | reject | reject | ball 01, y = (−1/2, 1/2), output G(0) = 0 (another valid point) |

Every line holds.

## C5, the proposer's recall at r = 1/5: `c5/`

C5 holds: W1 accepted proposals at r = 1/5. Each mode ran separately with `--stop-on-accept`, without the hand
candidates. All three started 2026-12-11T03:28:53Z, `proposer.py` sha256 `7c2f7611…0c53`.

| mode | wall clock (date -u) | candidates | sent to W1 | duplicates | W1 accept |
|---|---|---|---|---|---|
| grid | 03:28:53Z–03:29:18Z (24.8 s) | 6,547 | 3,723 | 2,824 | 1 (the 6,547th) |
| local | 03:28:53Z–03:37:04Z (490 s) | 66,963 | 32,721 | 34,242 | 1 (the 66,963rd) |
| cegis | 03:28:53Z–03:43:53Z (900 s cap) | 330 | 176 | 154 | 0 |

The accepted candidates are in `c5/c5-accepted-grid.json` and `c5/c5-accepted-local.json`, with r = 1/5. Each was
found at its own mode's first accept.

- grid: a = (1, 3/4, 0), c = −3/8, u = (−427/998, 0, −1), v = −1, d = 1711/998.
- local: a = (−2/175, 199/221, −103/105), c = 86/171, u = (1/600, 0, 0), v = −1, d = 2999/3000.

The two candidates differ in kind. In the local one, on the balls where y₁ is near 0, the output gate's input lies within
1/1500 of an end of the window: within 1/1500 below 1 when h = 0, within 1/1500 below 0 when h = 1. Both also passed `selftest.py`'s probe, which found no failing point; that was run by hand
and is not logged. The all-parameter MILP (cegis) found nothing at r = 1/5 in 15 minutes. Its result at r = 1/4
below should be read with that recall in mind. W2 has not seen either candidate.

## The search at r = 1/4: `search-r1_4.jsonl.gz`

Run 2026-12-11T03:29:25Z to 05:24:25Z: 6,900 s of wall clock, under the 2-hour cap. Both ends were read by
`date -u`. The order was hand, then grid, then cegis (capped at 900 s), then local until the cap. `w1.py` sha256
`6a325117…0702`, `proposer.py` sha256 `7c2f7611…0c53`. Calibration C1–C4 and R1–R4 had held at 03:11:44Z, and C5's
grid mode at 03:29:18Z, before the first r = 1/4 candidate was checked.

**W1 accepted no candidate at r = 1/4.** `accepted.json` was not written. This is a proposer's count, not P2−.

| method | candidates | sent to W1 | W1 reject | duplicates | W1 accept |
|---|---|---|---|---|---|
| hand (`hand-r1_4.json`) | 8 | 8 | 8 | 0 | 0 |
| grid (whole grid: 23,614 first gates) | 118,070 | 67,585 | 67,585 | 50,485 | 0 |
| cegis (24 MILP rounds, 8 to 63 points) | 69 | 39 | 39 | 30 | 0 |
| cegis + region program | 150 | 77 | 77 | 73 | 0 |
| local (264 finished hill-climbs, one cut off by the cap) | 797,450 | 351,717 | 351,717 | 445,733 | 0 |
| **total** | **915,747** | **419,426** | **419,426** | **496,321** | **0** |

W1 errors: 0. The candidates include 101,918 distinct first gates (a, c).

- **The region program found nothing anywhere.** At no evaluated first gate did it find an output gate meeting every
  condition at the region vertices with margin δ. Its best score everywhere was −δ/2, the score of the trivial
  output that is constant at δ/2. The L1 guidance score of the local search peaked at −1.078, against a median of
  −1.567 over the hill-climbs.
- **CEGIS stopped on its time limit, not on infeasibility.** Its last MILP rounds hit the 60 s limit (HiGHS status 1)
  with score −δ/2, so the point-set MILP was not shown infeasible.
- **Where W1's first failing system fell**, over the 419,426 rejects: ball 000 with the first gate off (g ≤ 0) and
  output 1, 162,646; ball 000 with the gate on and output 1, 100,460; ball 001 with the gate off (g ≤ 0) and output 0,
  68,597; the rest smaller. The full histogram is in the log's last line and in `search-r1_4.summary.json`. W1 stops
  at the first feasible system in its fixed order, so this histogram counts the order as much as the geometry.

The log `search-r1_4.jsonl.gz` has one JSON line per candidate: method, exact rationals, W1's verdict, failing system
and exact point; a duplicate names its first occurrence. It also has the mode events and an end line. Uncompressed it
is 256,418,396 bytes, sha256 `77f093a6b9687e6ed7d1a8001b7730db325e8a69f304467f9bee971a51be9145`.
`c5/c5-local.jsonl.gz` uncompressed is sha256 `ae8f87f98148442d2c040b45a45874ea3ffc41e9a1ea5bb2fe4a25927fb140b9`.

## Files

- `w1.py`: checker W1 (stdlib only). Exit 0 accept, 10 reject, 1 error.
- `calibrate.py`, `calib/*.json`, `calib-log.jsonl`: C1–C4 and R1–R4, with W1's output per line.
- `selftest.py`, `selftest-log.txt`: the extra probe of W1's accepts (not a PREREG line).
- `proposer.py`, `requirements.txt`, `hand-r1_4.json`: the proposer and its hand candidates.
- `c5/`: C5 at r = 1/5. For each mode: the log (`c5-grid.jsonl`, `c5-cegis.jsonl`, `c5-local.jsonl.gz`), the
  summary and stderr. Also the two accepted candidates.
- `search-r1_4.jsonl.gz`, `search-r1_4.summary.json`, `search-r1_4.stderr` (empty): the r = 1/4 search.
- `run.sh`: reproduces all of the above. `SHA256SUMS`: every file here except itself.

## Reproduce

`sh run.sh` runs the calibration, the self-test, C5 (grid) and the r = 1/4 search in that order. Each step must exit
0 before the next one runs. The proposer needs `scipy==1.13.1` and `numpy==2.0.2` in a venv, which `run.sh` makes
outside this folder. New logs get a `.rerun` suffix. A rerun's proposer log is of the same kind, not the same bytes,
because MILP time limits and the wall-clock cap depend on the machine. W1's verdict on any logged candidate is
deterministic: write it as JSON (see `w1.py`'s docstring) and run `python3 -I w1.py cand.json --all`. Every `$HOME`
in the logs is written `~`.
