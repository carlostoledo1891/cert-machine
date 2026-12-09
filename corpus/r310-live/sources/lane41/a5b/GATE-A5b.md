# Gate A5b (lane 41), written 2026-12-09T13:26:02Z before any computation on these inputs (control room, Claude, desk; no Astra, no pod)

Inputs (copied from lane41/astra-a5/work/, sha256 in INPUTS.sha256): K2.g6 (= K2G-b8-e0.g6, the 39-vertex graph A5 reports
outside our pool), R06.g6 (= equal-R06.g6, 40 vertices, 26 independent 10-sets as reported).

Step 1 (K2 check). Two alpha programs written here (bitset branch-and-bound max independent set; SAT with a
cardinality encoding, pysat), triangle check, degree sequence and edge count. Isomorphism by nauty labelg canonical form
against pool39 (258), known39-first, and Exoo's 1989 graph (sources-2026-11-23/indstate copy, complement matrix).
Outcome is a fact, not a gate: "K2 is a (3,10;39)-graph, isomorphic to X / to none of the 260". It is NOT a claim of novelty:
the 43M census is not public.

Step 2 (one-vertex extension of K2 to 40). Exact: a new vertex w with N(w) independent in K2 and meeting every
independent 9-set of K2. Decided by SAT (kissat, LRAT checked by lrat-check AND cake_lpr) and by a second decider
written apart (direct DFS over the hitting condition). Expected UNSAT (GR 2012: none of 37M+ 39s extends).

Step 3 (the 38-core of R06). R06 minus vertices 3 and 18 (0-based, graph6 order). Check: triangle-free, alpha <= 9 (two
programs). Then the EXACT two-vertex extension, with NO degree restriction (stronger than A5's proposal, which fixed
R06's degree distribution): u, v new; N(u), N(v) independent in the core; N(u) and N(v) each meet every independent
9-set of the core; if u ~ v then N(u), N(v) disjoint; if u !~ v then N(u) union N(v) meets every independent 8-set.
SAT = a witness (checked by both alpha programs before any word); UNSAT = no (3,10;40)-graph contains this core as an
induced subgraph, with LRAT accepted by both checkers and agreement of the second decider.

Red controls (must fire, or the step is REFUSED for control): (C1) K2 minus its vertex 0 -> 38 vertices: the one-vertex
extension to 39 must be SAT (recovers a good graph). (C2) K2 minus vertices 0 and 1 -> 37 vertices: the two-vertex
extension to 39 must be SAT. (C3) mutant: alpha bound 8 instead of 9 on C1 must be UNSAT (K2 has alpha 9 so restoring
the vertex cannot reach alpha 8 unless ... — run and record; a mutant result equal to the unmutated one on C1 means the
bound is not wired).

PASS (lane 41's sense): a checked witness. Otherwise the outcome is an EXCLUSION recorded with its certificates.
Stop rule: if step 3's SAT does not finish in 60 CPU-minutes, record undecided and stop.
