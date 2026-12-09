# Task A5: a search engine that can find Ramsey graphs, calibrated before it is trusted

Written 9 December 2026, before any work. Read `date -u` before you write any time.

## Why

R(3,10) is 40 or 41. It is 41 exactly when ONE graph exists on 40 vertices with no triangle and no independent set of
10 vertices (a "(3,10;40)-graph"). Others have searched hard and found none; the best published near misses are
triangle-free 40-vertex graphs with 23 or 24 independent 10-sets (heuristic, unrefereed). An earlier engine of ours
(a tabu walk over degree-preserving 2-switches, energy = number of independent 10-sets, exact incremental counts)
FAILED both of its calibrations: it could not re-find a known (3,9;35)-graph in 10 minutes (best 170 independent
9-sets; inputs/C1.log) nor reach energy 0 on the degree sequence of a known (3,10;39)-graph in 15 minutes (best 93;
inputs/C2.log). A search that cannot re-find known graphs says nothing about 40. Your job is to build one that can.

## Inputs (read only; all in inputs/)

- `r39_35.g6`: a (3,9;35)-graph (35 vertices, triangle-free, independence number 8, 8-regular).
- `known39-first.g6`: a (3,10;39)-graph (39 vertices, triangle-free, independence number 9); `pool39.g6`: 258 of them,
  distinct up to isomorphism.
- `remaining_keys.tsv`: 236 degree distributions (n6 n7 n8 n9 and the edge count) that a 40-vertex witness could still
  have if it is not 9-regular.
- `A4-BATCH.txt`: the 24 of those rows our earlier engine searched (rows R01..R24, fixed by hash).
- `C1.log`, `C2.log`: the earlier engine's failed calibrations.
Tools on the machine: nauty (geng, labelg, shortg) and cadical, kissat in /opt/homebrew/bin. No network.

## Rules

Write only in `work/`. One heavy process at a time, under `nice -n 10`: the machine has 8 cores shared with four other
long jobs. Hourly CHECKPOINT.md and a WORKLOG.md entry every half hour in work/. New file names; never overwrite a
reported file. Every number you report is labelled COMPUTED (you ran it; give the file) or REASONED.

## The task

1. DESIGN, written in work/WORKLOG.md before you build: your engine (any method: e.g. vertex re-attachment that picks
   the neighbourhood hitting the most independent (K-1)-sets of the rest, exact or by MaxSAT; one-vertex-deleted
   extension; edge-flip local search with a different energy; SAT/MaxSAT-guided large neighbourhood moves; a learned or
   tuned proposal). The exact count of independent sets is the only judge of a graph; nothing else may admit a result.
2. CALIBRATION, from random starts only (do not seed from the known graphs or anything derived from them), fixed seeds
   written before each run:
   - K1: n = 35, K = 9: reach a triangle-free 35-vertex graph with no independent 9-set within 10 minutes of wall time.
   - K2: n = 39, K = 10: reach a triangle-free 39-vertex graph with no independent 10-set within 30 minutes of wall
     time (any degree sequence, or the degree sequence of known39-first.g6 — say which).
   Any graph claimed found is checked by TWO independence-number programs you write differently (e.g. bitset branch
   and bound, and a SAT/clique formulation), plus a triangle check, and saved as a .g6 file before it is reported.
   Report for each found graph whether it is isomorphic (labelg) to an input graph.
3. ONLY IF K1 and K2 both pass: run the engine on n = 40, K = 10, for the 24 rows of A4-BATCH.txt and for the 9-regular
   case, equal wall time per case within the budget. Per case: best number of independent 10-sets, the graph (graph6).
   Any graph with ZERO independent 10-sets: check it with both programs and the triangle check, save it as
   work/WITNESS-<n>.g6 FIRST, write one line in WORKLOG.md, and stop.

Gate A5 (written before you start): PASS when K1 and K2 both pass from random starts within their limits. A 40-vertex
witness is reported separately and supersedes everything. FAIL otherwise, with the best energies reached.
Budget: 3 core-hours, 3 hours of wall time. Deliver the verdict before the wall deadline even if a side check is
unfinished.

## Final message (your last message is your report)

(1) `A5: PASS — K1 <time>, K2 <time>` or `A5: FAIL — <what>` (and, on its own line, `WITNESS FOUND: work/WITNESS-<n>.g6`
if one was found); (2) what is NOT established, first; (3) the engine; (4) the calibrations with times and files;
(5) the 40-vertex table if run (best independent 10-set count per case); (6) the one next experiment.
COMPUTED / REASONED on every claim. Last line exactly the verdict line.
