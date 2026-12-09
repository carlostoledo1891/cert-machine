# W1k + W1l recheck (second program, a Claude agent; finished and tallied by the control room 2026-12-09T09:02:07Z)

Gaps first:
- W1c's rebuilt frame (130 parts, 109 + 21) was not replayed. The argument needs no part list: with no internal edges and no
  double links (re-derived), the maximum moving degree d = 9 - min|T_i|, so d in {6,7} means every mask has size 2 or 3
  (W1k) and d = 8 means some mask is a singleton (W1l); the proofs exclude every fixed graph in those classes.
- Astra's combined LRATs prove each guarded case formula UNSAT; case coverage (universal/disjunction.json) and the fidelity of
  the prover-written case CNFs were not audited. The second program's own enumeration and own encoding stand in for both.
- Shared trusted tools: nauty, CaDiCaL, lrat-check, cake_lpr. The independence bound is used by neither argument.

Checked:
- Reductions re-derived by hand, no unjustified step (REDUCTION.md; w1l/REDUCTION.md).
- Hashes: all 4,480 (W1k) and 539 (W1l) SHA256SUMS entries match; both checkers accept every concluding LRAT; none has an
  empty input clause.
- Own enumeration: exactly Astra's 236 fixed graphs (geng sweep of 116,950,303 graphs for max degree 5 -> 232; a SAT
  enumeration with a different symmetry breaking for 7 and 9 -> 4 and 0; canonical forms equal).
- Own packing encoding, W1k (sizes 2-3): 236 of 236 UNSAT, lrat-check VERIFIED and cake_lpr s VERIFIED UNSAT on every one,
  no empty input clause (pack/results-w1k.jsonl; control room tallied).
- Own packing encoding, W1l (singletons as integer multiplicities, no profile filter): 236 of 236 UNSAT, both checkers on every
  one (w1l/results-w1l.jsonl; control room tallied). Own profile arithmetic: 14 graphs / 24 profiles, equal to Astra's.
- C3, W1k (controls/C3-table.json): 12 near misses (6 SAT with checked witnesses, 6 UNSAT by counting): 12 both right, 0 only
  Astra wrong, 0 only ours wrong, 0 both wrong.
- C3, W1l (w1l/controls/, Astra's copy run by the control room with python 3.14 because it needs int.bit_count, output inside
  its own folder): 9 near misses (5 SAT with one or two singletons, 4 UNSAT): 9 both right, 0/0/0, Astra's pipeline scored
  with its deployed profile filter (5c - 6x >= 28) OFF: the filter rejects 4 of the 5 SAT plants, as expected, because it is
  valid only for the real demands and the plants move the demands (the agent's note). The filter is not needed for the
  result: the second program's singleton encoding has no filter and also allows x = 0, so its 236/236 UNSAT covers W1k and
  W1l together.

W1k RECHECK: CONFIRMED
W1l RECHECK: CONFIRMED
