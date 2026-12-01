# F1 — OpenAI's Yang–Mills existence statements read against the published problem description (Jaffe–Witten)

Decided 2026-12-01 under corpus/ym-fidelity/PREREG.md (sealed b149ce5a) by two fresh Claude readers confined to the
hashed input folder (MANIFEST c05756a6…), with no web tools, blind to each other. Each reading was sealed by its sha256
and an OpenTimestamps proof before the other was opened (B: F1-reader-B.sha256; A: F1-reader-A.sha256). This is a
reading of statements only: no build, no kernel check. Public wording: "read against the published problem
description", never "Clay ruling".

| Package | Existence half (reader A) | Existence half (reader B) | Row verdict, existence | Mass gap (both readers) |
|---|---|---|---|---|
| October (OpenAI-YM-20261028 @ 3456e5e7) | NO | NO | **REFUSED** (clauses below, found by both) | MISSING, as the claimants say → REFUSED (reading), never refuted |
| November (OpenAI-YM-20261104 @ c1bb5a55) | YES | YES, with notes | **CERTIFIED** on the readings recorded below | MISSING, as the claimants say → REFUSED (reading), never refuted |

**October — the clauses both readers found, independently:**
- MISSING: no tie of the field spaces to gauge-invariant polynomials in F (Clay's footnote 1); no stress tensor.
- WEAKER: only one short-distance signature is pinned (no free-field ultraviolet limit); the OPE singularities are only
  bounded, not prescribed; the lattice running slope may be any positive number and the lattice insertions are free.
- Yardstick note (both readers): the label action may be any representation, with no finite-dimensionality. This rests
  on the yardstick's "finite-dimensional representation", which Clay's text does not state; recorded as a note.
- Undecided by both: whether a degenerate witness (a generalized free field; a trivial theory using the boundary clause's
  missing integrability premise, where Mathlib's integral returns 0) can actually exploit these.

**November — every clause matched or stronger in both readings,** closing the October gaps (multilinear correlations;
integrability in the boundary clause; the slope pinned at the one-loop value, re-derived by both readers; a stress
tensor with Ward identities; field spaces tied exactly to gauge-invariant polynomials). Recorded readings, not proofs:
- "Agree with asymptotic freedom and perturbative renormalization" is read as the leading free ultraviolet limit, one-loop
  running and the trace-anomaly logarithm; if agreement to all perturbative orders is required, November is weaker there.
- Footnote 1's polynomials are read on shell at zero coupling (reader A); under an off-shell reading, weaker.
- Separability of the Hilbert space is not stated in either package; both readers derive it inside the theorems, so it is
  counted a match (if that derivation is rejected, it is weaker in both packages).

**Not established here:** that the Lean proves these statements (no build, no kernel — a later pod lane with its own
rules), anything about the mass gap beyond its absence, anything beyond the two packages read (QCD and chiral SU(5) out
of scope). Disclosed in the sealed rules: Arthur Jaffe, co-author of the problem description, co-prepared the claimant
group's assessment, which used Anthropic's Fable and OpenAI's Astra.
