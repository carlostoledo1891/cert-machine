import Neuron.Gate.Interval
import Mathlib.Analysis.Complex.ExponentialBounds
import Mathlib.Analysis.SpecialFunctions.Log.Deriv

/-!
# Unequal-input XOR, a rational robustness box, the nominal point (PREREG-2, N3, N3n, N4, N10, N11)

corpus/neuron-allen/PREREG-2.md. "The unit computes XOR on `{0,1}²`" is `ComputesXor`: on all four Boolean
inputs the unit's output (0 or 1) is `ind (x₁ xor x₂)`. Exp and log bounds: `Real.add_one_le_exp`, the
monotonicity of `exp` and `log`, Mathlib's `Real.log_two_gt_d9` and `Real.log_two_lt_d9`, and, for N11, Mathlib's
`Real.abs_log_sub_add_sum_range_le` (the series of `log (1 − x)` at `x = 1/2`, 55 terms, remainder `2⁻⁵⁵`)
evaluated by `norm_num`.
-/

noncomputable section

namespace Neuron.Gate

open Real

/-- The unit `x ↦ H(a₁·ind x₁ + a₂·ind x₂)` computes XOR on `{0,1}²`. -/
def ComputesXor (b d g θ a₁ a₂ : ℝ) : Prop :=
  ∀ x₁ x₂ : Bool, H b d g θ (a₁ * ind x₁ + a₂ * ind x₂) = ind (x₁ ^^ x₂)

/-- **N3.** For `b > 0`, `d > 0`, `g > 0` and every `a₁, a₂, θ`: the unit computes XOR on `{0,1}²` iff
`a₁ > b ∧ a₂ > b ∧ g·exp(−(a₁ + a₂ − b)/d) < θ ∧ θ ≤ g·exp(−(max a₁ a₂ − b)/d)`. -/
theorem N3 (b d g : ℝ) (hb : 0 < b) (hd : 0 < d) (hg : 0 < g) (a₁ a₂ θ : ℝ) :
    ComputesXor b d g θ a₁ a₂ ↔
      a₁ > b ∧ a₂ > b ∧ g * exp (-(a₁ + a₂ - b) / d) < θ ∧
        θ ≤ g * exp (-(max a₁ a₂ - b) / d) := by
  constructor
  · intro h
    have h00 : H b d g θ 0 = 0 := by simpa using h false false
    have h10 : H b d g θ a₁ = 1 := by simpa using h true false
    have h01 : H b d g θ a₂ = 1 := by simpa using h false true
    have h11 : H b d g θ (a₁ + a₂) = 0 := by simpa using h true true
    rw [H_eq_zero_iff, D_of_le hb.le, mul_zero] at h00
    have hθ : 0 < θ := lt_of_not_ge h00
    have ha₁ : b < a₁ := by
      by_contra hn
      rw [H_eq_one_iff, D_of_le (not_lt.mp hn), mul_zero] at h10
      linarith
    have ha₂ : b < a₂ := by
      by_contra hn
      rw [H_eq_one_iff, D_of_le (not_lt.mp hn), mul_zero] at h01
      linarith
    rw [H_eq_one_iff, D_of_gt ha₁] at h10
    rw [H_eq_one_iff, D_of_gt ha₂] at h01
    rw [H_eq_zero_iff, D_of_gt (by linarith : b < a₁ + a₂)] at h11
    refine ⟨ha₁, ha₂, lt_of_not_ge h11, ?_⟩
    rcases le_total a₁ a₂ with hle | hle
    · rw [max_eq_right hle]; exact h01
    · rw [max_eq_left hle]; exact h10
  · rintro ⟨ha₁, ha₂, hlo, hhi⟩
    have hθ : 0 < θ := lt_trans (mul_pos hg (exp_pos _)) hlo
    -- the weaker single-input response bounds both single-input responses from below
    have hmono : ∀ a, a ≤ max a₁ a₂ →
        g * exp (-(max a₁ a₂ - b) / d) ≤ g * exp (-(a - b) / d) := by
      intro a ha
      apply mul_le_mul_of_nonneg_left _ hg.le
      apply exp_le_exp.mpr
      apply div_le_div_of_nonneg_right _ hd.le
      linarith
    intro x₁ x₂
    cases x₁ <;> cases x₂
    · show H b d g θ (a₁ * 0 + a₂ * 0) = 0
      rw [H_eq_zero_iff, mul_zero, mul_zero, add_zero, D_of_le hb.le, mul_zero]
      exact not_le.mpr hθ
    · show H b d g θ (a₁ * 0 + a₂ * 1) = 1
      rw [H_eq_one_iff, mul_zero, mul_one, zero_add, D_of_gt ha₂]
      exact le_trans hhi (hmono a₂ (le_max_right _ _))
    · show H b d g θ (a₁ * 1 + a₂ * 0) = 1
      rw [H_eq_one_iff, mul_zero, mul_one, add_zero, D_of_gt ha₁]
      exact le_trans hhi (hmono a₁ (le_max_left _ _))
    · show H b d g θ (a₁ * 1 + a₂ * 1) = 0
      rw [H_eq_zero_iff, mul_one, mul_one, D_of_gt (by linarith : b < a₁ + a₂)]
      exact not_le.mpr hlo

/-- **N3n.** For `b > 0`, `d > 0`, `g ≤ 0`: no `a₁, a₂, θ` make the unit compute XOR. -/
theorem N3n (b d g : ℝ) (hb : 0 < b) (_hd : 0 < d) (hg : g ≤ 0) :
    ¬ ∃ a₁ a₂ θ : ℝ, ComputesXor b d g θ a₁ a₂ := by
  rintro ⟨a₁, a₂, θ, h⟩
  have h00 : H b d g θ 0 = 0 := by simpa using h false false
  have h10 : H b d g θ a₁ = 1 := by simpa using h true false
  rw [H_eq_zero_iff, D_of_le hb.le, mul_zero] at h00
  rw [H_eq_one_iff] at h10
  have : g * D b d a₁ ≤ 0 := mul_nonpos_of_nonpos_of_nonneg hg (D_nonneg _ _ _)
  exact h00 (le_trans h10 this)

/-- In N4's box, one active input: `g·D_{b,d}(a) ≥ (9/10)·(1 − 7/44) = 333/440`. -/
theorem box_single {a b d g : ℝ} (ha : a ∈ Set.Icc (159 / 4 : ℝ) (161 / 4))
    (hb : b ∈ Set.Icc (77 / 2 : ℝ) (79 / 2)) (hd : d ∈ Set.Icc (11 : ℝ) (25 / 2))
    (hg : g ∈ Set.Icc (9 / 10 : ℝ) (11 / 10)) : 333 / 440 ≤ g * D b d a := by
  obtain ⟨ha1, ha2⟩ := ha; obtain ⟨hb1, hb2⟩ := hb; obtain ⟨hd1, hd2⟩ := hd; obtain ⟨hg1, hg2⟩ := hg
  have hdpos : 0 < d := by linarith
  rw [D_of_gt (by linarith : b < a)]
  have ht : (a - b) / d ≤ 7 / 44 := by
    rw [div_le_iff₀ hdpos]; linarith
  have he : 37 / 44 ≤ exp (-(a - b) / d) := by
    have := add_one_le_exp (-(a - b) / d)
    rw [neg_div] at this ⊢
    linarith
  calc (333 / 440 : ℝ) = 9 / 10 * (37 / 44) := by norm_num
    _ ≤ g * exp (-(a - b) / d) := mul_le_mul hg1 he (by norm_num) (by linarith)

/-- In N4's box, two active inputs: `g·D_{b,d}(a₁ + a₂) ≤ (11/10)/(1 + 16/5) = 11/42`. -/
theorem box_double {a₁ a₂ b d g : ℝ} (ha₁ : a₁ ∈ Set.Icc (159 / 4 : ℝ) (161 / 4))
    (ha₂ : a₂ ∈ Set.Icc (159 / 4 : ℝ) (161 / 4))
    (hb : b ∈ Set.Icc (77 / 2 : ℝ) (79 / 2)) (hd : d ∈ Set.Icc (11 : ℝ) (25 / 2))
    (hg : g ∈ Set.Icc (9 / 10 : ℝ) (11 / 10)) : g * D b d (a₁ + a₂) ≤ 11 / 42 := by
  obtain ⟨ha11, ha12⟩ := ha₁; obtain ⟨ha21, ha22⟩ := ha₂; obtain ⟨hb1, hb2⟩ := hb
  obtain ⟨hd1, hd2⟩ := hd; obtain ⟨hg1, hg2⟩ := hg
  have hdpos : 0 < d := by linarith
  rw [D_of_gt (by linarith : b < a₁ + a₂), neg_div, exp_neg]
  have ht : 16 / 5 ≤ (a₁ + a₂ - b) / d := by
    rw [le_div_iff₀ hdpos]; linarith
  have he : 21 / 5 ≤ exp ((a₁ + a₂ - b) / d) := by
    have := add_one_le_exp ((a₁ + a₂ - b) / d)
    linarith
  have hinv : (exp ((a₁ + a₂ - b) / d))⁻¹ ≤ (21 / 5 : ℝ)⁻¹ := inv_anti₀ (by norm_num) he
  calc g * (exp ((a₁ + a₂ - b) / d))⁻¹ ≤ 11 / 10 * (21 / 5 : ℝ)⁻¹ :=
        mul_le_mul hg2 hinv (inv_nonneg.mpr (exp_pos _).le) (by norm_num)
    _ = 11 / 42 := by norm_num

/-- **N4.** For every `a₁, a₂ ∈ [159/4, 161/4]`, `b ∈ [77/2, 79/2]`, `d ∈ [11, 25/2]`, `g ∈ [9/10, 11/10]`,
`θ ∈ [9/20, 11/20]` and every `e : Bool → Bool → ℝ` with `|e x₁ x₂| ≤ 1/10`:
`g·D_{b,d}(a₁·ind x₁ + a₂·ind x₂) + e x₁ x₂ ≥ θ ↔ (x₁ xor x₂)` for all four inputs. -/
theorem N4 (a₁ a₂ b d g θ : ℝ) (ha₁ : a₁ ∈ Set.Icc (159 / 4 : ℝ) (161 / 4))
    (ha₂ : a₂ ∈ Set.Icc (159 / 4 : ℝ) (161 / 4)) (hb : b ∈ Set.Icc (77 / 2 : ℝ) (79 / 2))
    (hd : d ∈ Set.Icc (11 : ℝ) (25 / 2)) (hg : g ∈ Set.Icc (9 / 10 : ℝ) (11 / 10))
    (hθ : θ ∈ Set.Icc (9 / 20 : ℝ) (11 / 20)) (e : Bool → Bool → ℝ)
    (he : ∀ x₁ x₂ : Bool, |e x₁ x₂| ≤ 1 / 10) :
    ∀ x₁ x₂ : Bool, (g * D b d (a₁ * ind x₁ + a₂ * ind x₂) + e x₁ x₂ ≥ θ ↔ (x₁ ^^ x₂) = true) := by
  have hθ1 := hθ.1; have hθ2 := hθ.2
  have hb0 : (0 : ℝ) ≤ b := by linarith [hb.1]
  intro x₁ x₂
  have hex := abs_le.mp (he x₁ x₂)
  cases x₁ <;> cases x₂
  · simp only [ind_false, mul_zero, add_zero, Bool.xor_false, Bool.false_eq_true, iff_false]
    rw [D_of_le hb0, mul_zero, zero_add]
    exact not_le.mpr (by linarith [hex.2])
  · simp only [ind_false, ind_true, mul_zero, mul_one, zero_add, Bool.xor_true, Bool.not_false,
      iff_true]
    have := box_single ha₂ hb hd hg
    linarith [hex.1]
  · simp only [ind_false, ind_true, mul_zero, mul_one, add_zero, Bool.xor_false, iff_true]
    have := box_single ha₁ hb hd hg
    linarith [hex.1]
  · simp only [ind_true, mul_one, Bool.xor_self, Bool.false_eq_true, iff_false]
    have := box_double ha₁ ha₂ hb hd hg
    exact not_le.mpr (by linarith [hex.2])

/-- The closed unclipped infinity-norm ball of radius `r` around the Boolean vertex `(b₁, b₂)`. -/
def InBall (r : ℝ) (b₁ b₂ : Bool) (y : ℝ × ℝ) : Prop :=
  |y.1 - ind b₁| ≤ r ∧ |y.2 - ind b₂| ≤ r

/-- The output of `H` is 0 when it is not 1. -/
theorem H_eq_zero_of_ne_one {b d g θ z : ℝ} (h : ¬ H b d g θ z = 1) : H b d g θ z = 0 := by
  unfold H at *; split_ifs at * <;> simp_all

/-- **N10.** With `b = 39`, `d = 117/10`, `g = 1`, `θ = 1/2`, the unit `y ↦ H(43·(y₁ + y₂))` computes
`b₁ xor b₂` on the closed ball of radius `9/200` around every vertex. -/
theorem N10 (b₁ b₂ : Bool) (y : ℝ × ℝ) (hy : InBall (9 / 200) b₁ b₂ y) :
    H 39 (117 / 10) 1 (1 / 2) (43 * (y.1 + y.2)) = ind (b₁ ^^ b₂) := by
  have key := fun z => N1a 39 (117 / 10) 1 (1 / 2) z (by norm_num) (by norm_num) (by norm_num) (by norm_num)
  have hlog : log (1 / (1 / 2 : ℝ)) = log 2 := by norm_num
  have l1 := log_two_gt_d9
  have l2 := log_two_lt_d9
  obtain ⟨h1, h2⟩ := hy
  rw [abs_le] at h1 h2
  cases b₁ <;> cases b₂ <;> simp only [ind_true, ind_false] at h1 h2 <;>
    simp only [Bool.xor_false, Bool.xor_true, Bool.not_false, Bool.xor_self, ind_true, ind_false]
  · apply H_eq_zero_of_ne_one
    rw [key, hlog]
    rintro ⟨h, -⟩
    linarith
  · rw [key, hlog]
    constructor <;> norm_num at l1 ⊢ <;> linarith
  · rw [key, hlog]
    constructor <;> norm_num at l1 ⊢ <;> linarith
  · apply H_eq_zero_of_ne_one
    rw [key, hlog]
    rintro ⟨-, h⟩
    norm_num at l2
    linarith

/-- **N11.** `47.10982201255012 < 39 + (117/10)·log 2 < 47.10982201255138`. -/
theorem N11 : (47.10982201255012 : ℝ) < 39 + (117 / 10) * log 2 ∧
    39 + (117 / 10) * log 2 < 47.10982201255138 := by
  have z := abs_log_sub_add_sum_range_le (x := (1 / 2 : ℝ)) (by norm_num) 55
  rw [show |(1 / 2 : ℝ)| = 1 / 2 by norm_num, show (1 : ℝ) - 1 / 2 = 2⁻¹ by norm_num, log_inv,
    abs_le] at z
  norm_num [Finset.sum_range_succ] at z
  obtain ⟨z1, z2⟩ := z
  constructor <;> norm_num <;> linarith

end Neuron.Gate

end
