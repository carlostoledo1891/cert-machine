import Neuron.ParityLB.Defs

noncomputable section

namespace Neuron.ParityLB

open Neuron.Gate Neuron.TwoGate

theorem odd_pt {L g v d : ℝ} (h : G (L + v * G g + d) = 1) :
    (0 < g ∧ g ≤ 1 ∧ 0 < L + v + d ∧ L + v + d ≤ 1) ∨ ((g ≤ 0 ∨ 1 < g) ∧ 0 < L + d ∧ L + d ≤ 1) := by
  by_cases hg : 0 < g ∧ g ≤ 1
  · rw [show G g = 1 from G_eq_one_iff.mpr hg, mul_one, G_eq_one_iff] at h
    exact Or.inl ⟨hg.1, hg.2, by linarith [h.1], by linarith [h.2]⟩
  · rw [show G g = 0 from G_eq_zero_iff.mpr hg, mul_zero, add_zero, G_eq_one_iff] at h
    refine Or.inr ⟨?_, h.1, h.2⟩
    by_contra hc; push_neg at hc; exact hg ⟨by linarith [hc.1], hc.2⟩

theorem even_pt {L g v d : ℝ} (h : G (L + v * G g + d) = 0) :
    (0 < g ∧ g ≤ 1 ∧ (L + v + d ≤ 0 ∨ 1 < L + v + d)) ∨ ((g ≤ 0 ∨ 1 < g) ∧ (L + d ≤ 0 ∨ 1 < L + d)) := by
  by_cases hg : 0 < g ∧ g ≤ 1
  · rw [show G g = 1 from G_eq_one_iff.mpr hg, mul_one, G_eq_zero_iff] at h
    refine Or.inl ⟨hg.1, hg.2, ?_⟩
    by_contra hc; push_neg at hc; exact h ⟨by linarith [hc.1], by linarith [hc.2]⟩
  · rw [show G g = 0 from G_eq_zero_iff.mpr hg, mul_zero, add_zero, G_eq_zero_iff] at h
    refine Or.inr ⟨?_, ?_⟩
    · by_contra hc; push_neg at hc; exact hg ⟨by linarith [hc.1], hc.2⟩
    · by_contra hc; push_neg at hc; exact h ⟨by linarith [hc.1], hc.2⟩

/-- The value of `TwoGate` at a point given by its three coordinates. -/
theorem twoGate_at (a : Fin 3 → ℝ) (c : ℝ) (u : Fin 3 → ℝ) (v d p0 p1 p2 : ℝ) :
    TwoGate a c u v d ![p0, p1, p2] =
      G ((u 0 * p0 + u 1 * p1 + u 2 * p2) + v * G (a 0 * p0 + a 1 * p1 + a 2 * p2 + c) + d) := by
  simp [TwoGate, dot, Fin.sum_univ_three]

example (a : Fin 3 → ℝ) (c : ℝ) (u : Fin 3 → ℝ) (v d : ℝ) (h : ComputesPar (TwoGate a c u v d) (1 / 4)) :
    G ((u 0 * (3/4) + u 1 * (-1/4) + u 2 * (1/4)) + v * G (a 0 * (3/4) + a 1 * (-1/4) + a 2 * (1/4) + c) + d) = 1 := by
  have := h ![true, false, false] ![3/4, -1/4, 1/4] (by
    intro i; fin_cases i <;> norm_num [abs_le])
  rw [twoGate_at] at this
  simpa [par] using this

end Neuron.ParityLB
