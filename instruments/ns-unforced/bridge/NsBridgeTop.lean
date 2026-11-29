import CertMachineBr.NsBridge
import Solution

/-!
# cert-machine, the ns-unforced lane, row BR: the release's theorems composed with the bridge

Written by cert-machine on 2026-11-29 (corpus/ns-unforced-check/PREREG.md, row BR) WITHOUT being compiled. It is
compiled on the pod after B1, as `CertMachineBr.NsBridgeTop`, beside the release's `Solution`. Each theorem below
states Fefferman's ¬(A), that is, (C) with f ≡ 0, for every ν > 0, from the premise that the release leaves open:
a profile (`PeriodicSimilarityProfileExists`), or data satisfying `CellSystemCondition`. Neither premise is proved
anywhere. The certificate the paper announces is meant to supply the second.
-/

open CertMachine.NsBridge

namespace CertMachine.NsBridge

/-- From a profile, the open premise of the paper's Theorem 1.1: Fefferman's ¬(A) for every ν > 0. -/
theorem not_clayA_of_profile (h : Breakdown.PeriodicSimilarityProfileExists) : ∀ ν : ℝ, 0 < ν → ¬ ClayA ν :=
  not_clayA_of_breakdownOnSpace (Breakdown.breakdown_on_space h)

/-- From data satisfying `CellSystemCondition`, the open premise that the unreleased certificate is meant to meet:
Fefferman's ¬(A) for every ν > 0. The binder types are those of `CellSystemCondition`, inferred by Lean. -/
theorem not_clayA_of_cell_system_condition :
    ∀ {k : ℕ} {C : Type} {nE nM : ℕ} (D X R T Y N B),
      Breakdown.CellLayerSystem.CellSystemCondition (k := k) (C := C) (nE := nE) (nM := nM) D X R T Y N B →
      ∀ ν : ℝ, 0 < ν → ¬ ClayA ν :=
  fun D X R T Y N B h =>
    not_clayA_of_breakdownOnSpace
      (Breakdown.CellLayerSystem.breakdownOnSpace_of_cell_system_condition D X R T Y N B h)

end CertMachine.NsBridge
