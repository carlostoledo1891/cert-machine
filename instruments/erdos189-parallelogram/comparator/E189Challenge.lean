import FormalConjectures.ErdosProblems.«189»

/-!
# cert-machine, lane erdos189-parallelogram, row K1N, the challenge (corpus/erdos189-parallelogram/PREREG.md)

formal-conjectures' statement of the parallelogram variant at 9097e2f9 (189.lean:83–87, the two functions verbatim), under a name of cert-machine's so that the solution can state it beside the claimant's file, which imports formal-conjectures' own declaration. It imports formal-conjectures only and is compiled, made root-owned and hashed before the claimant's file is on the machine.

Written 2026-12-01 before any run; compiled on the pod by instruments/erdos189-parallelogram/run-pod.sh.
-/

open Affine EuclideanGeometry

theorem CertMachine.E189.target :
    ¬ Erdos189.Erdos189For
      (fun a b c d ↦
        line[ℝ, a, b] ∥ line[ℝ, c, d] ∧
        line[ℝ, a, d] ∥ line[ℝ, b, c])
      (fun a b c d ↦ dist a b * dist b c * (∡ a b c).sin) := by
  sorry
