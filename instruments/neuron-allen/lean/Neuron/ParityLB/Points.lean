import Neuron.ParityLB.Defs
import Mathlib.Tactic.FinCases

/-!
# PREREG-6, Lean side: what a circuit that computes 3-bit parity says at one point

A `TwoGate` that computes 3-bit parity at radius `r`, read at a point `y = (p₀, p₁, p₂)` of the ball of `b`, gives a
disjunction of linear inequalities in its parameters: the first gate is on (`0 < g ≤ 1`, where `g = a·y + c`) or off
(`g ≤ 0` or `g > 1`), and the second gate's input `ℓ_h = u·y + v·h + d` is in `(0, 1]` (`b` odd) or not (`b` even).
This is the unfolding of PREREG-6's Lemma R at one point, with no reduction: nothing here quantifies over the ball.
New file.
-/

noncomputable section

namespace Neuron.ParityLB

open Neuron.Gate Neuron.TwoGate

/-- `G(ℓ + v·G(g) + d) = 1` unfolds into: the first gate on and `0 < ℓ + v + d ≤ 1`, or off and `0 < ℓ + d ≤ 1`. -/
theorem odd_pt {L g v d : ℝ} (h : G (L + v * G g + d) = 1) :
    (0 < g ∧ g ≤ 1 ∧ 0 < L + v + d ∧ L + v + d ≤ 1) ∨ ((g ≤ 0 ∨ 1 < g) ∧ 0 < L + d ∧ L + d ≤ 1) := by
  by_cases hg : 0 < g ∧ g ≤ 1
  · rw [show G g = 1 from G_eq_one_iff.mpr hg, mul_one, G_eq_one_iff] at h
    exact Or.inl ⟨hg.1, hg.2, by linarith [h.1], by linarith [h.2]⟩
  · rw [show G g = 0 from G_eq_zero_iff.mpr hg, mul_zero, add_zero, G_eq_one_iff] at h
    refine Or.inr ⟨?_, h.1, h.2⟩
    by_contra hc
    exact hg ⟨lt_of_not_ge fun h' => hc (Or.inl h'), le_of_not_gt fun h' => hc (Or.inr h')⟩

/-- `G(ℓ + v·G(g) + d) = 0` unfolds into: the first gate on and `ℓ + v + d ∉ (0, 1]`, or off and `ℓ + d ∉ (0, 1]`. -/
theorem even_pt {L g v d : ℝ} (h : G (L + v * G g + d) = 0) :
    (0 < g ∧ g ≤ 1 ∧ (L + v + d ≤ 0 ∨ 1 < L + v + d)) ∨ ((g ≤ 0 ∨ 1 < g) ∧ (L + d ≤ 0 ∨ 1 < L + d)) := by
  have split : ∀ x : ℝ, ¬ (0 < x ∧ x ≤ 1) → (x ≤ 0 ∨ 1 < x) := by
    intro x hx
    by_contra hc
    exact hx ⟨lt_of_not_ge fun h' => hc (Or.inl h'), le_of_not_gt fun h' => hc (Or.inr h')⟩
  by_cases hg : 0 < g ∧ g ≤ 1
  · rw [show G g = 1 from G_eq_one_iff.mpr hg, mul_one, G_eq_zero_iff] at h
    exact Or.inl ⟨hg.1, hg.2, split _ h⟩
  · rw [show G g = 0 from G_eq_zero_iff.mpr hg, mul_zero, add_zero, G_eq_zero_iff] at h
    exact Or.inr ⟨split _ hg, split _ h⟩

/-- The value of `TwoGate` at the point `(p₀, p₁, p₂)`. -/
theorem twoGate_at (a : Fin 3 → ℝ) (c : ℝ) (u : Fin 3 → ℝ) (v d p0 p1 p2 : ℝ) :
    TwoGate a c u v d ![p0, p1, p2] =
      G ((u 0 * p0 + u 1 * p1 + u 2 * p2) + v * G (a 0 * p0 + a 1 * p1 + a 2 * p2 + c) + d) := by
  simp [TwoGate, dot, Fin.sum_univ_three]

/-- A `TwoGate` that computes 3-bit parity at radius `r`, read at a point of the ball of an odd `b`. -/
theorem pt_odd {a : Fin 3 → ℝ} {c : ℝ} {u : Fin 3 → ℝ} {v d r : ℝ} (h : ComputesPar (TwoGate a c u v d) r)
    (b : Fin 3 → Bool) (p0 p1 p2 : ℝ) (hb : par b = true) (hy : InBallL r b ![p0, p1, p2]) :
    (0 < a 0 * p0 + a 1 * p1 + a 2 * p2 + c ∧ a 0 * p0 + a 1 * p1 + a 2 * p2 + c ≤ 1 ∧
        0 < (u 0 * p0 + u 1 * p1 + u 2 * p2) + v + d ∧ (u 0 * p0 + u 1 * p1 + u 2 * p2) + v + d ≤ 1) ∨
      ((a 0 * p0 + a 1 * p1 + a 2 * p2 + c ≤ 0 ∨ 1 < a 0 * p0 + a 1 * p1 + a 2 * p2 + c) ∧
        0 < (u 0 * p0 + u 1 * p1 + u 2 * p2) + d ∧ (u 0 * p0 + u 1 * p1 + u 2 * p2) + d ≤ 1) := by
  have := h b _ hy
  rw [twoGate_at, hb, ind_true] at this
  exact odd_pt this

/-- A `TwoGate` that computes 3-bit parity at radius `r`, read at a point of the ball of an even `b`. -/
theorem pt_even {a : Fin 3 → ℝ} {c : ℝ} {u : Fin 3 → ℝ} {v d r : ℝ} (h : ComputesPar (TwoGate a c u v d) r)
    (b : Fin 3 → Bool) (p0 p1 p2 : ℝ) (hb : par b = false) (hy : InBallL r b ![p0, p1, p2]) :
    (0 < a 0 * p0 + a 1 * p1 + a 2 * p2 + c ∧ a 0 * p0 + a 1 * p1 + a 2 * p2 + c ≤ 1 ∧
        ((u 0 * p0 + u 1 * p1 + u 2 * p2) + v + d ≤ 0 ∨ 1 < (u 0 * p0 + u 1 * p1 + u 2 * p2) + v + d)) ∨
      ((a 0 * p0 + a 1 * p1 + a 2 * p2 + c ≤ 0 ∨ 1 < a 0 * p0 + a 1 * p1 + a 2 * p2 + c) ∧
        ((u 0 * p0 + u 1 * p1 + u 2 * p2) + d ≤ 0 ∨ 1 < (u 0 * p0 + u 1 * p1 + u 2 * p2) + d)) := by
  have := h b _ hy
  rw [twoGate_at, hb, ind_false] at this
  exact even_pt this

/-- Membership of a concrete rational point in a concrete ball, coordinate by coordinate. -/
macro "ball_tac" : tactic =>
  `(tactic| (intro i; fin_cases i <;> norm_num [abs_le]))

end Neuron.ParityLB

end
