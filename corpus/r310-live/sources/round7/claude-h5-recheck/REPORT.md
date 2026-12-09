# H5 recheck (second program, a Claude agent, 08:53–10:24 UTC 9 Dec); saved by the control room 2026-12-09T10:23:52Z

Gaps first: H5 is conditional on H4's single-source premises (exterior edges <= 60 via the 61–63-edge shells; the (3,3,3)
exclusion, whose replay fast333all.tsv and two proof payloads are missing per archive_gaps.tsv); the catalogues r37_21.g6
and bases4.g6 were re-hashed, not regenerated; line F's reduction premises (9-regularity, the t = 4 codegree-5 case) and the
known values R(3,5), R(3,6), R(3,8) are assumed. Astra's physical and projection encoders were not audited (the conclusion
no longer rests on them).

Re-derived: REDUCTION.md, Lemmas A–D, no unjustified step. Hashes: all match (134 physical, 4,570 other proofs). Both
checkers accept all 134 physical disjunctions. Own enumeration: 31 bases and 29,915 exteriors, identities equal to LIST.txt.
Own joint row test (step5/h5check.cpp, stronger: applies Lemma A to pair-trace rows with other roots): ALL 927,365
base/exterior cells excluded locally, including all 1,163 exteriors Astra sent to SAT; 0 exteriors Astra excluded that this
keeps. Own physical SAT on 20 exteriors chosen by hash (27 pairs): all UNSAT, both checkers. C3: 10 known inputs from H4's
plant: 5 SAT both right; 5 UNSAT right in this pipeline with dual-checked LRAT, refused at input by Astra's encoder (no claim,
no certificate): 0 wrong verdicts on either side.

FINDING (reproduced by the control room, scratchpad/segv): cross_bases/82434_direct (and 82409_direct per the agent) is a
3-clause CNF with the contradictory units 127 and -127; lrat-check exits 139 (SIGSEGV) on it, cake_lpr prints
s VERIFIED UNSAT, while Astra's archived lrat-check.log records a verified run. The conclusion is unaffected (the cells are
excluded independently above), but "every LRAT accepted by both checkers" does not reproduce for these two. Like the
empty-input-clause case: lrat-check is unreliable on trivially contradictory inputs; the both-checkers rule must treat a
crash as a failure.

Housekeeping lapses by the agent, recorded: two processes at once on short runs; a one-line file nonphysical.tsv written into
Astra's work/h5/ by a path bug, removed (work/h5/SHA256SUMS re-checked by the control room: all pass); h5check.cpp and
physsat.py edited after their main runs (no effect at alpha 9, checked on 50 exteriors; BINARIES.sha256).

H5 RECHECK: PARTIAL — conclusion re-derived independently on all 29,915 exteriors (all 927,365 cells), but 2 of Astra's 4,704 dual-checked proofs do not reproduce under lrat-check (SIGSEGV; cake_lpr accepts), and H4's premises are unchecked
