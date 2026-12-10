import Mathlib.Analysis.SpecialFunctions.Log.Basic

/-!
# The hard dendritic neuron as an interval gate (PREREG-2, N1 and N2)

corpus/neuron-allen/PREREG-2.md, "The objects": reals throughout, Booleans read as 0 and 1 (`ind`);
the canonical hard neuron `G(t) = 1 iff 0 < t ≤ 1`; the source-linked rule
`D_{b,d}(z) = 0` if `z ≤ b`, `exp(−(z − b)/d)` if `z > b`, and the hard neuron
`H_{b,d,g,θ}(z) = 1 iff g·D_{b,d}(z) ≥ θ`. `G` and `H` take the values 0 and 1 in `ℝ` (so that a gate's
output can be the input of the next gate, as N7 and N9 need), and "`H(z)`" read as a proposition is `H … z = 1`.
New file; the first lane's files (Neuron/Xor.lean and the rest) are not edited.
-/

noncomputable section

namespace Neuron.Gate

open Real

/-- Booleans read as 0 and 1. -/
def ind (b : Bool) : ℝ := if b then 1 else 0

@[simp] theorem ind_true : ind true = 1 := rfl
@[simp] theorem ind_false : ind false = 0 := rfl

/-- The source-linked rule `D_{b,d}(z)`: 0 if `z ≤ b`, `exp(−(z − b)/d)` if `z > b`. -/
def D (b d z : ℝ) : ℝ := if z ≤ b then 0 else exp (-(z - b) / d)

/-- The hard neuron `H_{b,d,g,θ}(z)`: 1 iff `g·D_{b,d}(z) ≥ θ`, else 0. -/
def H (b d g θ z : ℝ) : ℝ := if g * D b d z ≥ θ then 1 else 0

/-- The canonical hard neuron `G(t)`: 1 iff `0 < t ≤ 1`, else 0. -/
def G (t : ℝ) : ℝ := if 0 < t ∧ t ≤ 1 then 1 else 0

theorem D_of_le {b d z : ℝ} (h : z ≤ b) : D b d z = 0 := by
  unfold D; simp [h]

theorem D_of_gt {b d z : ℝ} (h : b < z) : D b d z = exp (-(z - b) / d) := by
  unfold D; simp [not_le.mpr h]

theorem D_nonneg (b d z : ℝ) : 0 ≤ D b d z := by
  unfold D; split_ifs
  · exact le_refl 0
  · exact (exp_pos _).le

theorem H_eq_one_iff {b d g θ z : ℝ} : H b d g θ z = 1 ↔ g * D b d z ≥ θ := by
  unfold H; split_ifs with h <;> simp [h]

theorem H_eq_zero_iff {b d g θ z : ℝ} : H b d g θ z = 0 ↔ ¬ g * D b d z ≥ θ := by
  unfold H; split_ifs with h <;> simp [h]

theorem G_eq_one_iff {t : ℝ} : G t = 1 ↔ 0 < t ∧ t ≤ 1 := by
  unfold G; split_ifs with h <;> simp [h]

theorem G_eq_zero_iff {t : ℝ} : G t = 0 ↔ ¬ (0 < t ∧ t ≤ 1) := by
  unfold G; split_ifs with h <;> simp [h]

/-- The active branch: for `z > b`, `θ ≤ g·exp(−(z − b)/d) ↔ z ≤ b + d·log(g/θ)` (`d > 0`, `0 < θ`, `0 < g`). -/
theorem active_iff {b d g θ z : ℝ} (hd : 0 < d) (hg : 0 < g) (hθ : 0 < θ) :
    θ ≤ g * exp (-(z - b) / d) ↔ z ≤ b + d * log (g / θ) := by
  rw [← div_le_iff₀' hg, ← log_le_iff_le_exp (div_pos hθ hg), log_div hθ.ne' hg.ne',
    log_div hg.ne' hθ.ne', le_div_iff₀ hd]
  constructor <;> intro h <;> linarith

/-- **N1 (a).** For `d > 0`, `g > 0` and `0 < θ < g`: `H(z) ↔ b < z ∧ z ≤ b + d·log(g/θ)`. -/
theorem N1a (b d g θ z : ℝ) (hd : 0 < d) (hg : 0 < g) (hθ0 : 0 < θ) (_hθg : θ < g) :
    H b d g θ z = 1 ↔ b < z ∧ z ≤ b + d * log (g / θ) := by
  rw [H_eq_one_iff]
  by_cases hz : z ≤ b
  · rw [D_of_le hz, mul_zero]
    constructor
    · intro h; exact absurd h (not_le.mpr hθ0)
    · rintro ⟨h, -⟩; exact absurd hz (not_le.mpr h)
  · have hz' : b < z := lt_of_not_ge hz
    rw [D_of_gt hz', ge_iff_le, active_iff hd hg hθ0]
    exact ⟨fun h => ⟨hz', h⟩, fun h => h.2⟩

/-- **N1 (b).** For `d > 0`, `g > 0` and `θ ≥ g`: `¬ H(z)`. -/
theorem N1b (b d g θ z : ℝ) (hd : 0 < d) (hg : 0 < g) (hθ : θ ≥ g) :
    ¬ H b d g θ z = 1 := by
  rw [H_eq_one_iff]
  by_cases hz : z ≤ b
  · rw [D_of_le hz, mul_zero]
    intro h; linarith
  · have hz' : b < z := lt_of_not_ge hz
    rw [D_of_gt hz']
    have hneg : -(z - b) / d < 0 := div_neg_of_neg_of_pos (by linarith) hd
    have h1 : exp (-(z - b) / d) < 1 := exp_lt_one_iff.mpr hneg
    have h2 : g * exp (-(z - b) / d) < g := by
      calc g * exp (-(z - b) / d) < g * 1 := mul_lt_mul_of_pos_left h1 hg
        _ = g := mul_one g
    intro h; linarith

/-- **N1 (c).** For `d > 0`, `g > 0` and `θ ≤ 0`: `H(z)`. -/
theorem N1c (b d g θ z : ℝ) (_hd : 0 < d) (hg : 0 < g) (hθ : θ ≤ 0) :
    H b d g θ z = 1 := by
  rw [H_eq_one_iff]
  have := mul_nonneg hg.le (D_nonneg b d z)
  linarith

/-- `u = b + d·log(g/θ)`, the upper end of the firing interval. -/
def u (b d g θ : ℝ) : ℝ := b + d * log (g / θ)

theorem u_sub_pos {b d g θ : ℝ} (hd : 0 < d) (hθ0 : 0 < θ) (hθg : θ < g) : 0 < u b d g θ - b := by
  unfold u
  have hlog : 0 < log (g / θ) := log_pos ((one_lt_div hθ0).mpr hθg)
  have := mul_pos hd hlog
  linarith

/-- **N2 (a).** For `0 < θ < g`, `d > 0`, with `u = b + d·log(g/θ)`: `H(z) ↔ G((z − b)/(u − b))` for every `z`. -/
theorem N2a (b d g θ : ℝ) (hd : 0 < d) (hθ0 : 0 < θ) (hθg : θ < g) (z : ℝ) :
    H b d g θ z = 1 ↔ G ((z - b) / (u b d g θ - b)) = 1 := by
  have hg : 0 < g := lt_trans hθ0 hθg
  have hp := u_sub_pos (b := b) hd hθ0 hθg
  rw [N1a b d g θ z hd hg hθ0 hθg, G_eq_one_iff, div_pos_iff_of_pos_right hp, div_le_one hp]
  unfold u
  constructor
  · rintro ⟨h1, h2⟩; exact ⟨by linarith, by linarith⟩
  · rintro ⟨h1, h2⟩; exact ⟨by linarith, by linarith⟩

/-- **N2 (b).** For `0 < θ < g`, `d > 0`: for every `n`, every affine input `x ↦ v·x + c` on `Fin n → ℝ` has a
`v'`, `c'` with `H(v·x + c) ↔ G(v'·x + c')` for every `x`, and conversely every `v'`, `c'` has such a `v`, `c`
(the two affine-input families are the same set of functions). `v·x` is `∑ i, v i * x i`. -/
theorem N2b (b d g θ : ℝ) (hd : 0 < d) (hθ0 : 0 < θ) (hθg : θ < g) (n : ℕ) :
    (∀ (v : Fin n → ℝ) (c : ℝ), ∃ (v' : Fin n → ℝ) (c' : ℝ), ∀ x : Fin n → ℝ,
        (H b d g θ (∑ i, v i * x i + c) = 1 ↔ G (∑ i, v' i * x i + c') = 1)) ∧
    (∀ (v' : Fin n → ℝ) (c' : ℝ), ∃ (v : Fin n → ℝ) (c : ℝ), ∀ x : Fin n → ℝ,
        (H b d g θ (∑ i, v i * x i + c) = 1 ↔ G (∑ i, v' i * x i + c') = 1)) := by
  have hp := u_sub_pos (b := b) hd hθ0 hθg
  set s := u b d g θ - b with hs
  constructor
  · intro v c
    refine ⟨fun i => v i / s, (c - b) / s, fun x => ?_⟩
    rw [N2a b d g θ hd hθ0 hθg, ← hs]
    have h1 : ∑ i, v i / s * x i = (∑ i, v i * x i) * s⁻¹ := by
      rw [Finset.sum_mul]
      refine Finset.sum_congr rfl fun i _ => ?_
      ring
    have : (∑ i, v i * x i + c - b) / s = ∑ i, v i / s * x i + (c - b) / s := by
      rw [h1]
      ring
    rw [this]
  · intro v' c'
    refine ⟨fun i => s * v' i, b + s * c', fun x => ?_⟩
    rw [N2a b d g θ hd hθ0 hθg, ← hs]
    have : (∑ i, s * v' i * x i + (b + s * c') - b) / s = ∑ i, v' i * x i + c' := by
      have h1 : ∑ i, s * v' i * x i = s * ∑ i, v' i * x i := by
        rw [Finset.mul_sum]
        refine Finset.sum_congr rfl fun i _ => ?_
        ring
      rw [h1]
      field_simp
      ring
    rw [this]

end Neuron.Gate

end
