import FormalConjectures.ErdosProblems.«189»

/-!
# cert-machine, lane erdos189-parallelogram, row CTRL C4 (corpus/erdos189-parallelogram/PREREG.md)

A control: the challenge with `∧ dist a b = dist b c` added to P (a rhombus). Comparator must refuse the genuine solution against it.

Written 2026-12-01 before any run; compiled on the pod by instruments/erdos189-parallelogram/run-pod.sh.
-/

open Affine EuclideanGeometry

theorem CertMachine.E189.target :
    ¬ Erdos189.Erdos189For
      (fun a b c d ↦
        line[ℝ, a, b] ∥ line[ℝ, c, d] ∧
        line[ℝ, a, d] ∥ line[ℝ, b, c] ∧
        dist a b = dist b c)
      (fun a b c d ↦ dist a b * dist b c * (∡ a b c).sin) := by
  sorry
