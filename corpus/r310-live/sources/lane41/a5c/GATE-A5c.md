# Gate A5c (lane 41): exact large-neighbourhood search over A5's near misses. Written 2026-12-09T13:29:53Z, before any computation
# on these inputs (control room, Claude, desk; no Astra, no pod). Follows A5b (REPORT in ../a5b/), which showed one exact
# re-solve after deleting two vertices takes seconds.

Inputs: every graph6 file A5 saved in ../astra-a5/work/ (the trajectory files E40-*-b*-e*.g6, equal-*.g6, best-*.g6;
1,678 files at the time of writing), deduplicated by nauty canonical form; only 40-vertex triangle-free graphs are kept.
Fact used (exact, no heuristic): if a (3,10;40)-graph W agrees with G off a vertex set S (W − S = G − S as induced
subgraphs), then G − S has no independent 10-set, so S meets every independent 10-set of G. Hence for each G, the
candidate S are exactly the vertex sets of size 2 or 3 meeting all independent 10-sets of G (all of them, minimal or not).
For each such (G, S): decide EXACTLY whether the core G − S extends by |S| new vertices (any adjacency among the new
vertices, any degrees) to a triangle-free graph with alpha <= 9.
Decider 1: CNF (src/extend_cnf_m.py; m new vertices, adjacency variables among them; every independent subset T of new
vertices against every independent (10 − |T|)-set of the core) + CaDiCaL with LRAT; every UNSAT's LRAT checked by
lrat-check AND cake_lpr (crash = failure). Decider 2, written apart (src/decider3.py): branching search over the
triangle-free graphs on the m new vertices and the neighbourhoods, own reader and enumerator, no SAT.
Order: all size-2 sets first, then size-3, in sha256("a5c:" + canonical g6 + ":" + sorted S) order within each size.
Controls (must fire): A5b's C1 and C2 (SAT), and a 3-vertex control: K2 minus vertices 0, 1, 2 (36-vertex core) must
extend by 3 vertices to a (3,10;39)-graph — wait, the target alpha bound is the same (9), so this control decides
extension to a 39-vertex graph, which exists (K2): SAT required in both deciders.
PASS: a witness (40 vertices, no triangle, alpha 9, checked by both alpha programs of ../a5b/src/check_graph.py and by
decider-independent recount) — then STOP and tell the operator; no word outside this folder.
Otherwise: FAIL with the count of (G, S) pairs excluded (each: "no (3,10;40)-graph contains this core"), the count
undecided, and the nearest structures. Budget: 2 CPU-hours at the desk; any single (G, S) over 120 s in decider 1 is
recorded undecided. Decider 2 runs on every size-2 pair and on at most 200 size-3 pairs chosen by the order above
(more if time allows); every UNSAT also carries its dual-checked LRAT.
Stop rule: no witness after the whole sweep parks exact LNS on A5's graphs; the next experiment is named in the report.
