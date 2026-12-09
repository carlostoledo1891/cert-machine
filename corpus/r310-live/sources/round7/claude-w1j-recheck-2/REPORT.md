# W1j recheck — the agent's final report, saved by the control room (2026-12-09T05:44:37Z); the agent could not write it itself

Gaps: loopless 2^13 1^14 re-decided by the second encoder on 1,152 of 10,607 fixed graphs only; the internal-edge part
of 2^13 1^14 rests on W1c alone (worksheet missing, REPORT-8.md table only); selector k = catalogue graph k-1 assumed;
trusted tools geng/labelg, CaDiCaL (LRAT-checked), PySAT cardinality encodings, the two checkers; alpha <= 9 encoded by
neither side (weakening only, UNSAT stands).
Step 2: 2 concluding proofs, all four sha256 match FINAL-INDEX.json; both `c VERIFIED` and `s VERIFIED UNSAT`.
Step 3: own geng enumeration + filter: 10,607 / 10,607 and 798 / 798 fixed graphs, canonical sets identical; seeds 447 / 447
(402+38+7), 234 / 234 (187+38+7+2).
Step 4: own encoder (step4/enc.py), UNSAT with LRAT (both checkers) on 1,176 graphs of the 10 selected batches (1,152
fixed-14, 24 fixed-12), 0 SAT, 0 timeouts; extended to ALL 798 fixed-12 graphs: 798 UNSAT, both checkers (step4/all12.jsonl).
Step 5 (C3): 21 near-miss rows through a copy of Astra's pipeline and the second program: 21 both right, 0 only Astra
wrong, 0 only ours wrong, 0 both wrong. Limits: pack2 is hard-coded to n=40, d=9, cap=3; 9 of 11 signing UNSAT rows were
decided by an empty input clause.
Findings: no disagreement; W1j does not decide every involution type (2^12 1^16 and 2^20 open; internal-edge 2^13 1^14
rests on W1c); lrat-check prints NOT VERIFIED and cake_lpr s VERIFIED UNSAT on a CNF with an empty input clause (harness
only, not in Astra's proofs); the remaining 9,455 fixed-14 graphs need about 2 CPU-hours with the second encoder.

W1j RECHECK: PARTIAL — 2^14 1^12 independently confirmed in full (798/798, both checkers), catalogues match exactly; loopless 2^13 1^14 re-decided on 1,152 of 10,607 fixed graphs, the other 9,455 rest on Astra's encoders

## Step 6, added by the control room 2026-12-09T07:31:39Z from the agent's second report (checked against step6/)
The second encoder (enc.py sha256 ebc6da0d…, unchanged since step 4; solve.py c816e5bb…) re-decided the other 9,455
fixed-14 graphs: all UNSAT, every one "c VERIFIED" and "s VERIFIED UNSAT"; 0 SAT, 0 timeouts, 0 disagreements.
Control-room check: step 4 (1,152 ids) and step 6 (9,455 ids) are disjoint and together give 10,607 distinct ids.
1.77 h wall, about 1.75 CPU-hours. Limits unchanged: loopless as worded; the internal-edge part of 2^13 1^14 rests on W1c
alone (files missing); 2^12 1^16 and 2^20 open; alpha <= 9 encoded by neither side.

W1j RECHECK: CONFIRMED
