# A(39, 12, 7) = 21

Carlos Toledo, 15 December 2026

[Interactive report](https://carlostoledo.co/reports/a39.html) · [Proof](unconditional/compressed/PROOF.md) · [Replay instructions](unconditional/compressed/README.md)

Lean 4.35.0 proves the [closed theorem](unconditional/compressed/Optimum.lean) against the [binary code specification](review/lean/a39/A39/Base.lean). The [axiom list](unconditional/compressed/records/axioms.txt) contains only `propext`, `Classical.choice` and `Quot.sound`. The 21 codewords appear in [Witness.lean](review/lean/a39/A39/Witness.lean).
