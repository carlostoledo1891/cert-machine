import CertMachineCtl.ClaimC1

/-!
# cert-machine, lane erdos189-parallelogram, row CTRL C1 (Comparator) (corpus/erdos189-parallelogram/PREREG.md)

The solution over the control copy of the claimant's file in which OMA.disproof rests on the added axiom CertMachine.plantedAxiomC1 (the spec's planted defect R1, the same one replacement). Comparator must refuse it.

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
