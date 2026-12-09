A4 — local search for a (3,10;40)-graph inside the surviving non-regular degree patterns (a Claude agent; lane 41)

Lane 41 RESUMED 2026-12-09 on the operator's word. A2c FAILED at 06:57 UTC (blind K1 calibration not found in 30 min);
its stop rule parked the symmetric-SAT route. This is the lane's next queued row, A4.

[line 6 withheld from the public copy: a home path beyond the repository]
ROOT/lane41/SCOUT.md (sections 0 and the near-miss records) first, then ROOT/round5/c4-claude/REPORT-6.md (the windows'
floors: cap 3 stuck at 281 independent 10-sets, cap 4 floor 84; the lane's records outside any window 24 and 30).
Work only in ROOT/lane41/a4/. date -u before any time. WORKLOG.md every half hour, CHECKPOINT.md every hour.
ONE heavy process at a time, under `nice -n 10` (8 cores shared with four other long runs). No network, git, pods or other
agents. Nothing written outside a4/. Tools: nauty (geng/labelg/shortg/countg), cadical/kissat in /opt/homebrew/bin;
the alpha programs ROOT/lane41/a2/src/alphaA.c (C branch and bound) and alphaB.py (SAT) may be reused or you may write your own.

THE TARGET: a (3,10;40)-graph: 40 vertices, triangle-free, no independent 10-set. One makes R(3,10) = 41.
A witness must be NON-REGULAR here, with its degree counts (n6, n7, n8, n9) and edge count equal to one of the 236 rows
of ROOT/round4/astra-nonregular/work/g27/remaining_keys.tsv (the survivors of the lane's degree-pattern exclusions;
another line may shrink that list while you run — ignore that, use the file as it is now, and record its sha256 first).

TASK.
(1) Fix the batch before searching: 24 of the 236 rows, chosen by the smallest sha256("a4-2026-12-09:" + the row's five
    fields joined by tabs); list and hash written to a4/BATCH.txt before any search.
(2) A local search you write (write its design in WORKLOG.md before building): state = a triangle-free graph with the
    row's exact degree sequence; moves preserve degrees and triangle-freeness (e.g. 2-switches); energy = number of
    independent 10-sets (exact count, incremental where you can; ties broken by the number of independent 9-sets or
    another measure you state in advance). Restarts and tabu/annealing at your choice, fixed in advance.
(3) Calibration first, written before the main run: the same engine with n = 35, K = 9 must reach a (3,9;35)-graph
    (energy 0 for independent 9-sets) from random starts in the 8-regular degree class within 10 min; and on n = 39 with a
    degree sequence of a known (3,10;39)-graph (ROOT/lane41/a2/pool/pool0.g6) it must reach energy 0 for 10-sets. Report
    time to hit for each. If either calibration fails, say so and run the main search anyway, labelled UNCALIBRATED.
(4) Main run: equal CPU per batch row. Report per row: best energy (fewest independent 10-sets), its graph (graph6), and
    how many distinct local minima at that energy (labelg).
(5) Any energy-0 graph: verified triangle-free and alpha <= 9 by TWO alpha programs that share no code, degree sequence
    checked against its row, written as WITNESS-<n>.g6 BEFORE anything else, reported at once in WORKLOG.md, then stop.
Gate A4 (written before you start): PASS = a verified witness. FAIL otherwise, with the per-row table and the best
nearest miss. A measured side result, not a verdict: whether any row reaches fewer than 23 independent 10-sets (the best
published triangle-free 40-vertex count known to the lane's scout, unrefereed) — report the best count and its row.
STOP RULE written now: if after the full budget no row goes below 30 independent 10-sets, the non-regular local-search
route is parked with its numbers.
Budget: 3 core-hours, 4 h wall.
Final message: (1) `A4: PASS — WITNESS <row>` or `A4: FAIL — best <k> independent 10-sets on row <row>`; (2) what is NOT
established, first; (3) the engine and the two calibrations; (4) the per-row table; (5) the one next experiment.
COMPUTED / REASONED on every claim. Verdict line last.
