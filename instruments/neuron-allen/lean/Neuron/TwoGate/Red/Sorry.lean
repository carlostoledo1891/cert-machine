import Neuron.TwoGate.Red.Controls

/-!
# Red control 5 of PREREG-5, Lean side: a theorem closed by `sorry` is refused by the axiom check

Not part of any library build (it carries `sorry`); compiled alone with `lake env lean` by check5/run5.sh.
`#print axioms` must list `sorryAx` for `red5_sorry`, and check5/axioms_check.py must refuse it (exit 1).
The statement is E1 at `r = 1/2`, which `red1_false` proves false.
-/

namespace Neuron.TwoGate.Red

theorem red5_sorry : E1At (1 / 2) := by
  sorry

end Neuron.TwoGate.Red

#print axioms Neuron.TwoGate.Red.red5_sorry
