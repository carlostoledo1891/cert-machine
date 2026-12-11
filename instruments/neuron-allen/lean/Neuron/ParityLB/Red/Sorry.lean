import Neuron.ParityLB.Red.Controls

/-!
# Red control R7 of PREREG-6, Lean side: a theorem closed by `sorry` is refused by the axiom check

Not part of any library build (it carries `sorry`); compiled alone with `lake env lean` by check6/run6.sh.
`#print axioms` must list `sorryAx` for `red7_sorry`, and check6/axioms_check.py must refuse it (exit 1).
The statement is P2− at `r = 1/5`, which `red5_fifth_false` proves false.
-/

namespace Neuron.ParityLB.Red

theorem red7_sorry : P2minusAt (1 / 5) := by
  sorry

end Neuron.ParityLB.Red

#print axioms Neuron.ParityLB.Red.red7_sorry
