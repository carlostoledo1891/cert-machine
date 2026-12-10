import Mathlib.Analysis.SpecialFunctions.Exp
import Mathlib.Analysis.Complex.Exponential

/-!
# A human dendrite that computes XOR (PREREG Step 3)

The dendritic calcium action potential rule of Gidon et al. 2020 as written in ModelDB 254217:
`K(v) = min(1, exp(−(v − vth)/((vth − vrest)·D)))`, `vth = −36`, `vrest = −75`, `D = 3/10`.
The declared two-compartment abstraction: dendritic input `v = vrest + a·(x₁ + x₂)` for `x ∈ {0,1}²` (here
`x : Bool × Bool`, `true ↦ 1`, `false ↦ 0`), dendritic output `y = [v > vth]·K(v)`, somatic output
`[w·y ≥ θ_s]`. Exp bounds: only `Real.add_one_le_exp` (`x + 1 ≤ exp x`) and the monotonicity of `exp`; no
interval tactic and no kernel reduction.
-/

noncomputable section

namespace Neuron.Xor

open Real

/-- `{0,1}` as real numbers. -/
def ind (b : Bool) : ℝ := if b then 1 else 0

/-- (i) No single threshold unit `[α·x₁ + β·x₂ ≥ γ]` computes XOR on `{0,1}²`. -/
theorem no_threshold_unit :
    ¬ ∃ α β γ : ℝ, ∀ x₁ x₂ : Bool, (α * ind x₁ + β * ind x₂ ≥ γ ↔ (x₁ ^^ x₂) = true) := by
  rintro ⟨α, β, γ, h⟩
  have h00 := h false false
  have h10 := h true false
  have h01 := h false true
  have h11 := h true true
  simp [ind] at h00 h10 h01 h11
  linarith

def vth : ℝ := -36
def vrest : ℝ := -75
def D : ℝ := 3 / 10

/-- The dCaAP activation `K(v) = min(1, exp(−(v − vth)/((vth − vrest)·D)))`. -/
noncomputable def Kfun (v : ℝ) : ℝ := min 1 (exp (-(v - vth) / ((vth - vrest) * D)))

/-- The dendritic input `v = vrest + a·(x₁ + x₂)`. -/
def vin (a : ℝ) (x₁ x₂ : Bool) : ℝ := vrest + a * (ind x₁ + ind x₂)

/-- The dendritic output `y = [v > vth]·K(v)`. -/
noncomputable def dend (a : ℝ) (x₁ x₂ : Bool) : ℝ :=
  (if vin a x₁ x₂ > vth then 1 else 0) * Kfun (vin a x₁ x₂)

/-- The unit computes XOR: `[w·y ≥ θ_s] = x₁ xor x₂` on all four inputs. -/
def ComputesXor (a w θs : ℝ) : Prop :=
  ∀ x₁ x₂ : Bool, (w * dend a x₁ x₂ ≥ θs ↔ (x₁ ^^ x₂) = true)

/-- `K` on `v > vth` is the exponential (the `min` with 1 is inactive). -/
theorem Kfun_of_gt {v : ℝ} (hv : v > vth) :
    Kfun v = exp (-(v - vth) / ((vth - vrest) * D)) := by
  unfold Kfun
  apply min_eq_right
  apply exp_le_one_iff.mpr
  have hden : 0 < (vth - vrest) * D := by norm_num [vth, vrest, D]
  exact div_nonpos_of_nonpos_of_nonneg (by linarith) hden.le

/-- The dendritic output with `s = x₁ + x₂` inputs on, in closed form. -/
theorem dend_eq (a : ℝ) (x₁ x₂ : Bool) :
    dend a x₁ x₂ = if a * (ind x₁ + ind x₂) > 39 then
      exp ((390 - 10 * a * (ind x₁ + ind x₂)) / 117) else 0 := by
  unfold dend
  by_cases hs : a * (ind x₁ + ind x₂) > 39
  · have hv : vin a x₁ x₂ > vth := by unfold vin vrest vth; linarith
    rw [ite_eq_left hv, ite_eq_left hs, one_mul, Kfun_of_gt hv]
    congr 1
    unfold vin vth vrest D
    field_simp
    ring
  · have hv : ¬ vin a x₁ x₂ > vth := by unfold vin vrest vth; intro h; apply hs; linarith
    rw [ite_eq_right hv, ite_eq_right hs, zero_mul]

/-- (iii) The exact set, `w = 1`: the unit computes XOR iff `a > 39` and
`exp((390 − 20a)/117) < θ_s ≤ exp((390 − 10a)/117)`; i.e.
`θ_s ∈ (exp(−(2a − 39)/11.7), exp(−(a − 39)/11.7)]`, a non-empty interval for every `a > 39`. -/
theorem computesXor_iff (a θs : ℝ) :
    ComputesXor a 1 θs ↔
      39 < a ∧ exp ((390 - 20 * a) / 117) < θs ∧ θs ≤ exp ((390 - 10 * a) / 117) := by
  unfold ComputesXor
  simp only [one_mul]
  constructor
  · intro h
    have h00 := h false false
    have h10 := h true false
    have h11 := h true true
    rw [dend_eq] at h00 h10 h11
    simp only [ind, ite_true, ite_false, Bool.xor_self, Bool.xor_false, Bool.false_eq_true,
      iff_false, iff_true, add_zero, mul_zero, mul_one] at h00 h10 h11
    -- (0,0): y = 0, so θ_s > 0
    have hθ : 0 < θs := by
      have : ¬ (0:ℝ) > 39 := by norm_num
      rw [ite_eq_right this] at h00
      exact lt_of_not_ge h00
    -- (1,0): y ≥ θ_s > 0 forces a > 39
    have ha : 39 < a := by
      by_contra hna
      rw [ite_eq_right hna] at h10
      linarith
    rw [ite_eq_left ha] at h10
    have h2 : a * (1 + 1) > 39 := by linarith
    rw [ite_eq_left h2] at h11
    refine ⟨ha, ?_, ?_⟩
    · have : (390 - 10 * a * (1 + 1)) / 117 = (390 - 20 * a) / 117 := by ring
      rw [this] at h11
      exact lt_of_not_ge h11
    · exact h10
  · rintro ⟨ha, hlo, hhi⟩
    have hθ : 0 < θs := lt_trans (exp_pos _) hlo
    intro x₁ x₂
    rw [dend_eq]
    cases x₁ <;> cases x₂ <;>
      simp only [ind, ite_true, ite_false, Bool.xor_self, Bool.xor_false, Bool.xor_true,
        Bool.not_false, Bool.false_eq_true, iff_false, iff_true, add_zero, zero_add, mul_zero, mul_one]
    · rw [ite_eq_right (by norm_num)]; exact not_le.mpr hθ
    · rw [ite_eq_left ha]; exact hhi
    · rw [ite_eq_left ha]; exact hhi
    · have h2 : a * (1 + 1) > 39 := by linarith
      rw [ite_eq_left h2]
      have : (390 - 10 * a * (1 + 1)) / 117 = (390 - 20 * a) / 117 := by ring
      rw [this]
      exact not_le.mpr hlo

/-- (ii) One explicit rational point: `a = 40`, `w = 1`, `θ_s = 1/2` computes XOR. Exp bounds:
`exp(−10/117) ≥ 1 − 10/117 = 107/117 ≥ 1/2` and `exp(410/117) ≥ 1 + 410/117 > 2`. -/
theorem computesXor_40_half : ComputesXor 40 1 (1 / 2) := by
  rw [computesXor_iff]
  refine ⟨by norm_num, ?_, ?_⟩
  · have h1 : (390 - 20 * (40 : ℝ)) / 117 = -(410 / 117) := by norm_num
    rw [h1, exp_neg]
    have h2 : (2 : ℝ) < exp (410 / 117) := by
      have := add_one_le_exp (410 / 117 : ℝ)
      linarith
    have h3 : (0 : ℝ) < 2 := by norm_num
    calc (exp (410 / 117))⁻¹ < 2⁻¹ := inv_strictAnti₀ h3 h2
      _ = 1 / 2 := by norm_num
  · have h1 : (390 - 10 * (40 : ℝ)) / 117 = -(10 / 117) := by norm_num
    rw [h1]
    have := add_one_le_exp (-(10 / 117) : ℝ)
    linarith

/-- The same point stated over ℚ and cast: the rational triple `(a, w, θ_s) = (40, 1, 1/2)`. -/
theorem computesXor_rat : ComputesXor ((40 : ℚ) : ℝ) ((1 : ℚ) : ℝ) ((1 / 2 : ℚ) : ℝ) := by
  push_cast
  exact computesXor_40_half

/-- A control inside Lean: the same `a = 40` with `θ_s = 1` does not compute XOR (`exp(−10/117) < 1`). -/
theorem not_computesXor_40_one : ¬ ComputesXor 40 1 1 := by
  rw [computesXor_iff]
  rintro ⟨-, -, h⟩
  have : exp ((390 - 10 * (40 : ℝ)) / 117) < 1 := exp_lt_one_iff.mpr (by norm_num)
  linarith

/-- The unit with these parameters is not a single threshold unit's function, yet it computes XOR. -/
theorem dendrite_beats_threshold_unit :
    ComputesXor 40 1 (1 / 2) ∧
      ¬ ∃ α β γ : ℝ, ∀ x₁ x₂ : Bool, (α * ind x₁ + β * ind x₂ ≥ γ ↔ (x₁ ^^ x₂) = true) :=
  ⟨computesXor_40_half, no_threshold_unit⟩

end Neuron.Xor

end
