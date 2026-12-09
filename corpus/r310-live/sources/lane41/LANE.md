# Lane 41 — look for the graph that would make R(3,10) = 41

Opened 2026-11-25 ~02:10 UTC on the operator's word ("let's open a lane on 41"). PRIVATE, like the whole R(3,10) lane:
nothing from here goes into a tracked file, a public page or a message without his word.

R(3,10) ≤ 41 is published (2025), so R(3,10) = 41 exactly when ONE (3,10;40)-graph exists: 40 vertices, no
triangle, no independent 10-set. A witness is checked in under a second by two programs; finding one is the hard part.
Every gate in this lane is a SEARCH whose PASS is a witness; a FAIL must still return its nearest miss and any class it
EXCLUDES with a checked certificate (those exclusions count for the 40 side too).

What a witness must look like (lane records, each on two programs): WLOG maximal triangle-free (diameter 2);
degrees 6..9; at most two vertices of degree 6 (G16 + audit); if non-regular, its degree pattern is one of the 246
survivors; if 9-regular, largest non-adjacent codegree c* ∈ {3,4,5,6}, each 30-vertex residual has 99 edges and α ≤ 8,
and with c* = 3 it has no automorphism of type 10^4, 5^8, 8^5, 4^10 (W1 + W1b). Deleting any vertex leaves a
(3,10;39)-graph, so a witness contains 40 of them.

Rows (the path ledger for this side; same rules as round5/PATHS.md: a row before any work, dead only with its number):

| Id | Idea | Status | Where |
|---|---|---|---|
| A1 | Scout: who searched for a (3,10;40)-graph, how, what near misses are published, which classes are already excluded | DONE 02:23 UTC: extending known 39s published and negative (37M+ in 2012, >= 43M in 2025, 18.4M in a 2026 repo); circulants settled; Cayley excluded unrefereed; OPEN: fixed-point-free 2^20 and 5^8; nearest published misses: 810 graphs with ONE triangle (Exoo 2013), 23-24 ten-sets | lane41/SCOUT.md |
| A2 | DONE 08:25 UTC: no witness; 258-graph pool and all 14 Cayley groups of order 40 EXCLUDED with LRAT; 5^8, 2^20 (9-regular) undecided at 60 min, engine too slow (K1 failed); NEXT A2b. Was: One-vertex extension of every (3,10;39)-graph on disk and of a grown pool; all circulants and Cayley graphs of order 40; SAT for witnesses invariant under each fixed-point-free permutation type | RUNNING, REDIRECTED 02:28 UTC after A1: duplicates dropped (mass extension, pool growth; circulants and Cayley only as cheap calibration); the open classes 2^20 and 5^8 restricted to 9-REGULAR witnesses (new) | lane41/a2/ |
| A3 | Minimise the number of independent 10-sets inside the windows W(40,9,4), W(40,9,5), W(40,9,6) (N27 did cap 3: the minimum found is 281, one rigid graph) | QUEUED | — |
| A4 | Search inside the 236 surviving non-regular patterns (g27/remaining_keys.tsv): local search with the degree pattern fixed, energy = number of independent 10-sets; 24-row batch by hash; stop rule: nothing below 30 parks it | STARTED 2026-12-09T06:58:17Z (after A2c FAIL); both calibrations FAILED (C1 best 170 nine-sets in 10 min, C2 best 93 ten-sets in 15 min): main run UNCALIBRATED, 24 rows x 300 s, detached from 07:47 UTC, ends ~09:47. FAIL 2026-12-09T09:48:49Z: best 188 independent 10-sets (row R06, 0/0/6/34), worst row 1,072; no row below 30; STOP RULE: route PARKED (main/TABLE.tsv) | lane41/a4/ (brief A4-BRIEF.md, sha256 c419a112…) |
| A5 | A learned proposer (Astra writes and tunes search heuristics; the exact α check is the only judge; FunSearch / PatternBoost style) | PASS 2026-12-09T10:59:35Z (K1 0.306 s, K2 308.9 s; K2 graph reported distinct from all 258 pool39, unchecked); no witness at 40, best 26 ten-sets on R06; next: exact two-vertex extension of the 38-core R06 minus {3,18} | lane41/astra-a5/ (TASK.md sha256 8907afab…) |
| A5b | Check A5's K2 (39 vertices) and the exact two-vertex extension of R06's 38-core (R06 minus 3, 18), no degree restriction | DONE 2026-12-09T13:29Z: K2 is a (3,10;39)-graph (170 edges, 8^11 9^28; two alpha programs) outside our 260 (pool, known39-first, Exoo; census not public, no novelty claim) and does NOT extend to 40; the R06 core has NO two-vertex extension (CaDiCaL LRAT, both checkers; decider2 NONE); controls C1, C2 SAT (C2 recovers K2) | lane41/a5b/ (GATE sha256 774cb6ff…, REPORT.md) |
| A5c | Exact large-neighbourhood search: every set S of 2 or 3 vertices meeting all independent 10-sets of each of A5's 1,601 unique 40-vertex graphs; exact |S|-vertex re-solve of G - S | FAIL 2026-12-09T15:30Z: 3,165 of 7,838 (G,S) cores excluded (both checkers; decider 2 agrees on 228 of 228), 4,673 not run at the 2 CPU-h budget, 0 witnesses; PARKED by its stop rule; next on the 41 side needs a new idea row (round 8)  | lane41/a5c/ (GATE sha256 38f72a93…) |
| A6 | Start from 40-vertex graphs with exactly ONE triangle and no independent 10-set (Exoo 2013 found 810; data not public) and search for a move that removes the triangle without creating a 10-set | QUEUED (an outside suggestion, 25 Nov) | — |
| A2b | 9-regular 5^8 / 2^20 at 40 with a C++ propagator | FAIL 09:14 UTC: calibration K1 not found in 10 min; PARKED with the next experiment (deeper cube-and-conquer) named | lane41/a2/b/ |
| A2c | Deeper cube-and-conquer on 9-regular 5^8 / 2^20 at 40; K1 blind calibration first (stop rule: K1 not found in 30 min parks the route) | QUEUED 2026-12-09T05:32:26Z: LANE RESUMED 9 Dec on his word ("I want the 41 lane back"); a2/ restored 2026-12-09T05:33:04Z from cold storage r310-2026-12-05 (lane-rest + lane41 archives, GitHub digests matched; 1,349 files sha256-checked, 0 bad); A2c agent STARTED. FAIL 06:57 UTC: blind K1 not found in 30 min (level-2 cube generation unfinished; diagnostic 728 cubes, 30 min, no model); K2 PASS, K3 PASS (SAT 1.8 s); no 40-vertex run; STOP RULE: symmetric-SAT route PARKED (next experiment named in its report: propagation-only cube generator) | lane41/a2/c/ (brief A2c-BRIEF.md, sha256 7f432914…) |
