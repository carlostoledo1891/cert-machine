import Neuron.Window.Red.Controls

/-!
# Red control RC7 of PREREG-3 Part A, Lean side: a theorem closed by `sorry` is caught by the axiom check

Not part of any library build (it carries `sorry`); compiled alone with `lake env lean` by check3/run3.sh.
`#print axioms` must list `sorryAx` for `RC7_sorry`, and check3/axioms_check.py must refuse it (exit 1).
The statement is RC1's variant (G2(a) with `≥`), which `RC1_false` proves false.
-/

namespace Neuron.Window.Red

theorem RC7_sorry : RC1Variant ℚ := by
  sorry

end Neuron.Window.Red

#print axioms Neuron.Window.Red.RC7_sorry
