import CertMachineClaim.Parallelogram

/-!
# cert-machine, lane erdos189-parallelogram, row K1N, the solution (corpus/erdos189-parallelogram/PREREG.md)

The challenge's theorem, stated identically, proved by the claimant's `OMA.disproof` (the claimant's file byte for byte as the module CertMachineClaim.Parallelogram). Nothing else.

Written 2026-12-01 before any run; compiled on the pod by instruments/erdos189-parallelogram/run-pod.sh.
-/

open Affine EuclideanGeometry

theorem CertMachine.E189.target :
    ¬ Erdos189.Erdos189For
      (fun a b c d ↦
        line[ℝ, a, b] ∥ line[ℝ, c, d] ∧
        line[ℝ, a, d] ∥ line[ℝ, b, c])
      (fun a b c d ↦ dist a b * dist b c * (∡ a b c).sin) :=
  OMA.disproof
