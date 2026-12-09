# W1n recheck (second program, a Claude agent; 2026-12-09 13:27:58 → 14:05 UTC). Saved by the control room from the
# agent's hand-back (its file tool refused the write); spot-checked here: BATCH-TABLE.tsv 18/2 split, all 18 own LRATs
# "c VERIFIED" + "s VERIFIED UNSAT" in checkers/mine-*.out, SIX.txt written first.

Gaps first:
- **What W1n settles.** It settles a test on charts. It does not exclude any graph family. 3,438 of the 10,298 charts pass
  both inequalities, and nothing here decides them. Two of the 20 batch charts have trace packings (open for this test).
- **Shared trusted tools.** The same CaDiCaL, lrat-check and cake_lpr binaries as Astra (tools-bin SHA256SUMS match),
  plus Python. The solver, the checkers and the problem statement were not independent. The CNF encoding, the frame
  enumeration and the inequality arithmetic were.
- **Proofs not replayed.** 347 of Astra's 365 receipts were not replayed: the 30 cut-core CNFs, the 263 post-batch pair
  proofs, the mutants and the alternates; what those CNFs encode was not audited. Instead inequalities A and B were proved
  by hand (REDUCTION.md Steps 6–7) and the charts that violate them recomputed.
- **Unused claims.** PROOF.md's statement that every frame chart admits some trace multiset (cyclic dealing) was not
  checked; soundness does not need it. The mutant control was not re-run. The symmetry-ledger discrepancies in WINDOW.md
  (outside W1n) were not audited.
- **G's source.** G comes from Astra's positive/G-reference.g6 (the same string is in the W1j files), checked here: 40
  vertices, 9-regular, triangle-free, non-adjacent codegrees {1:30, 2:300, 3:270}. Not compared with the original
  c4-claude witness.
- **Deleted proofs.** 5 of the 18 own batch LRATs were deleted after both checkers accepted them, at the control room's
  disk instruction (each over 50 MB gzipped); their sha256 and checker lines are kept. Every own C3 LRAT was deleted
  after it was dual-checked.

Re-derived:
- **Soundness (REDUCTION.md).** Every step of PROOF.md holds by hand: traces of size 1–3, with counts (s, 18−2s, 12+s);
  L_i = Σ_j p_ij = b_i + 2t_i and the vertex-sum identity 108 + 2s(v); the pair cap p_ij ≤ 2, from codeg = 1 + p_ij ≤ 3;
  coverage (root at an endpoint of a globally heaviest edge, so the chart maximum M is the global maximum); the endpoint
  bound 108 + 2h_i ≤ L_i + 8M; inequalities A and B with their top-k exchange arguments. Neither the test nor the
  inequalities use alpha, so G must survive, and does. No step failed to follow.
- **Hashes.** All 3,909 SHA256SUMS entries match; no file in w1n/ is unlisted.
- **Frame.** Own enumeration (all sorted 9-vectors, row feasibility by subset-sum): **10,298** charts; identifier set and
  s of every chart equal CHARTS.txt; by-s counts equal frame.json; the hash draw recomputed from this frame reproduces
  BATCH.txt exactly.
- **Inequalities.** Own program over all 511 subsets of every chart: **6,860** excluded, **3,438** pass; the excluded set
  equals Astra's chart for chart; its 263 A-only charts are exactly Astra's "pair"-scope charts; every k Astra names
  violates the bound here; 439 passing charts have maximum load 14. The projection 4,601,057/20 µs × 10,298 =
  2,369.0842493 s is exact.
- **Batch, Astra's proofs.** Each of the 18 concluding proofs checked against SHA256SUMS; both checkers accept every one
  (lrat-check "c VERIFIED" exit 0; cake_lpr "s VERIFIED UNSAT" exit 0; no empty input clause) (checkers/astra18.log).
- **Batch, own decisions.** decisions/SIX.txt written before any decision. All 20 batch charts decided with an own CNF of
  the full packing system (own totalizer, singletons eliminated, CaDiCaL --lrat): 18 UNSAT, every LRAT accepted by both
  checkers (the six included); 2 SAT (ranks 1 and 10), the decoded multisets and Astra's two witnesses validated by an own
  direct checker. Exactly Astra's 18/2 split; 556 CPU-s total (rank 19: 268 s here, 1.4 s for Astra).
- **Encoder fidelity.** G's physical trace multiset forced as units at each of its 40 roots: SAT in 40 of 40. G realizes
  exactly 2 charts (M = 14, 60 heaviest directed edges, 40 roots), as Astra reports.

C3 (controls/C3-table.json; Astra's per-chart `trial` run from a hash-checked COPY in astra-copy/, python 3.14):

| input (truth known by construction) | n | both right | only claimant wrong | only ours wrong | both wrong | claimant undecided at its cap |
|---|---:|---:|---:|---:|---:|---:|
| G's two charts (feasible: G's own traces) | 2 | 2 | 0 | 0 | 0 | 0 |
| constructed feasible near misses, tight on A (3) or B (3), witness built and checked | 6 | 6 | 0 | 0 | 0 | 0 |
| infeasible near misses violating A (3) or B (3) by exactly 1 | 6 | 5 | 0 | 0 | 0 | 1 |
| total | 14 | 13 | 0 | 0 | 0 | 1 |

The undecided case (load-10-10-11-12-12-12-15-15-15, violates B by 1) hit Astra's 45 s packing cap and was recorded
"undecided", crediting nothing (no wrong verdict); the own CNF decides it UNSAT, both checkers accept. Astra's C3 closures
are all dual-accepted; the own direct checker validates all 8 of its open witnesses.

W1n RECHECK: CONFIRMED
