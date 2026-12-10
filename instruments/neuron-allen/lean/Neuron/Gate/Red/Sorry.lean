import Neuron.Gate.Circuits

/-!
# Red control (5) of PREREG-2, Lean side: a theorem closed by `sorry` is caught by the axiom check

Not part of any library build (it carries `sorry`); compiled alone with `lake env lean`. `#print axioms` must list
`sorryAx` for `red5_sorry`, and check2/axioms_check.py must refuse it; a check that let it through would not fire.
The statement is N5 at `r = 1/4`, which red control (2) proves false.
-/

namespace Neuron.Gate.Red

open Neuron.Gate

theorem red5_sorry : ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ), InBall (1 / 4) b₁ b₂ y →
    G (y.1 + y.2 - 1 / 2) = ind (b₁ ^^ b₂) := by
  sorry

end Neuron.Gate.Red

#print axioms Neuron.Gate.Red.red5_sorry
