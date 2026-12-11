import Neuron.TwoGate.Items

/-!
# Can two gates compute noisy 3-bit parity? (PREREG-6), Lean side: the objects

corpus/neuron-allen/PREREG-6.md (sealed in commit 60fd74d8). PREREG-2's and PREREG-5's objects are imported from
Neuron/Gate/ and Neuron/TwoGate/ and not edited: `G` (0 or 1 in `ℝ`), `ind`, `InBallL` (the closed unclipped
infinity-norm ball around a Boolean point of `{0,1}^L`), `N5`, `step_raw`, and PREREG-5's circuit convention
`Circuit n` with its `eval`. New file.

Readings (each recorded in the report; none changes an item):
* `ℝ^3` is `Fin 3 → ℝ`, `{0,1}^3` is `Fin 3 → Bool`; the PREREG's 1-indexed `y₁, y₂, y₃`, `b₁, b₂, b₃` are
  `y 0, y 1, y 2` and `b 0, b 1, b 2`; `a·y` is `∑ i, a i * y i`.
* `B_r(b)` is PREREG-5's `InBallL r b` at `L = 3` (`∀ i, |y i − ind (b i)| ≤ r`), the same definition.
* `par b = b₁ xor b₂ xor b₃` is `b 0 ^^ b 1 ^^ b 2`; "its output is `ind(par b)`" is `= ind (par b)`.
* "A circuit computes 3-bit parity at radius `r`" is `ComputesPar f r` for the circuit's output function `f`
  (`Circuit.eval C` for a circuit `C` under PREREG-5's convention, `TwoGate a c u v d` for the normal form).
* "A circuit of at most two gates" is a `C : Circuit 3` with `C.length ≤ 2`. The empty list is included, which
  only strengthens a "no circuit" statement (its output is the constant 0, which is never parity on the ball of
  `(1,0,0)`); a statement "some circuit" is witnessed by a circuit of one or two gates.
-/

noncomputable section

namespace Neuron.ParityLB

open Neuron.Gate Neuron.TwoGate Neuron.TwoGate.Circuit

/-- The dot product on `ℝ^3`. -/
def dot (a y : Fin 3 → ℝ) : ℝ := ∑ i, a i * y i

/-- `par(b) = b₁ xor b₂ xor b₃`. -/
def par (b : Fin 3 → Bool) : Bool := b 0 ^^ b 1 ^^ b 2

/-- `TwoGate(a, c, u, v, d)(y) = G(u·y + v·G(a·y + c) + d)`. -/
def TwoGate (a : Fin 3 → ℝ) (c : ℝ) (u : Fin 3 → ℝ) (v d : ℝ) (y : Fin 3 → ℝ) : ℝ :=
  G (dot u y + v * G (dot a y + c) + d)

/-- A function of `y ∈ ℝ^3` (a circuit's output) computes 3-bit parity at radius `r`: for every `b ∈ {0,1}^3` and
every `y ∈ B_r(b)`, its value is `ind(par b)`. -/
def ComputesPar (f : (Fin 3 → ℝ) → ℝ) (r : ℝ) : Prop :=
  ∀ (b : Fin 3 → Bool) (y : Fin 3 → ℝ), InBallL r b y → f y = ind (par b)

/-- `R₂ = {r ≥ 0 : some circuit of at most two gates computes 3-bit parity at radius r}`. -/
def R2 : Set ℝ := {r | 0 ≤ r ∧ ∃ C : Circuit 3, C.length ≤ 2 ∧ ComputesPar C.eval r}

end Neuron.ParityLB

end
