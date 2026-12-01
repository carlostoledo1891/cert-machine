import FormalConjectures.ErdosProblems.«189»
import Intake.Claim.proofs_Erdos189_erdos_189_variants_parallelogram

/-!
# cert-machine, lane erdos189-parallelogram, rows AX and F1P (corpus/erdos189-parallelogram/PREREG.md)

Run by instruments/erdos189-parallelogram/run-mac.sh with `lake env lean` inside lean-intake's checkout of
formal-conjectures at 9097e2f9, after `tools/lean-intake.js run erdos189-parallelogram` has built the claimant's file
as the module `Intake.Claim.proofs_Erdos189_erdos_189_variants_parallelogram` (the tool's name for it). Written
2026-12-01 before any run; not compiled when sealed.

F1P: the positive statement, with P and A copied verbatim from formal-conjectures' 189.lean:84–87 (not taken by
`type_of%`), proved by the claimant's `E189.positive` and nothing else. The kernel accepts it only if the claimant's own
statement of `E189.positive` is formal-conjectures' `Erdos189For P A` up to definitional unfolding.
-/

open Affine EuclideanGeometry

theorem CertMachine.E189.f1p :
    Erdos189.Erdos189For
      (fun a b c d ↦
        line[ℝ, a, b] ∥ line[ℝ, c, d] ∧
        line[ℝ, a, d] ∥ line[ℝ, b, c])
      (fun a b c d ↦ dist a b * dist b c * (∡ a b c).sin) := E189.positive

#print axioms OMA.disproof
#print axioms E189.positive
#print axioms CertMachine.E189.f1p
