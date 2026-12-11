import Neuron.Branch.Red.Controls

/-!
# Red control RB9 of PREREG-3 Part B, Lean side: a theorem closed by `sorry` is caught by the axiom check

Not part of any library build (it carries `sorry`); compiled alone with `lake env lean` by check3/run3.sh.
`#print axioms` must list `sorryAx` for `RB9_sorry`, and check3/axioms_check.py must refuse it (exit 1).
The statement is RB4's variant (B4 with `n ≤ 2B + 1`), which `RB4_false` proves false.
-/

namespace Neuron.Branch.Red

theorem RB9_sorry : RB4Variant := by
  sorry

end Neuron.Branch.Red

#print axioms Neuron.Branch.Red.RB9_sorry
