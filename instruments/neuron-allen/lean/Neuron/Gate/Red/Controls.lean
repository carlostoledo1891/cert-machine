import Neuron.Gate.Circuits

/-!
# Red controls (1)–(4) of PREREG-2 (rule I9), Lean side

Each control is a false variant of an item; each is fired by a kernel-checked proof of its negation.
(1) N1(a) with `z < b + d·log(g/θ)` (strict): the N1(a) proof script does not prove it (`fail_if_success`),
and its negation is proved at the witness `b = 0`, `d = 1`, `g = 1`, `θ = 1/2`, `z = log 2`.
(2) N5 at `r = 1/4` is false: at the vertex `(1, 0)` the ball holds `y = (3/4, −1/4)`, where `G(0) = 0`.
The PREREG names `y = (3/4, 1/4)`; there `G(1/2) = 1`, the correct output, so that point is no counterexample
(`red2_prereg_point`); the control fires at `(3/4, −1/4)`.
(3) N7 at `r = 1/2` is false: at the vertex `(1, 0)` the ball holds `y = (1/2, 0)`, where `q(1/2) = G(0) = 0`.
(4) N3 with `≤` for `<` on the left of its double inequality is false: `b = d = g = 1`, `a₁ = a₂ = 2`,
`θ = exp(−3)`, where the right side holds and the unit fires on `(1, 1)`.
-/

noncomputable section

namespace Neuron.Gate.Red

open Real Neuron.Gate

/-- (1) The strict-upper variant of N1(a). -/
def N1aStrict : Prop :=
  ∀ b d g θ z : ℝ, 0 < d → 0 < g → 0 < θ → θ < g →
    (H b d g θ z = 1 ↔ b < z ∧ z < b + d * log (g / θ))

/-- (1) The N1(a) proof script, run on the strict variant, fails. -/
theorem red1_script_fails : True := by
  fail_if_success
    have _h : N1aStrict := by
      intro b d g θ z hd hg hθ0 _hθg
      rw [H_eq_one_iff]
      by_cases hz : z ≤ b
      · rw [D_of_le hz, mul_zero]
        constructor
        · intro h; exact absurd h (not_le.mpr hθ0)
        · rintro ⟨h, -⟩; exact absurd hz (not_le.mpr h)
      · have hz' : b < z := lt_of_not_ge hz
        rw [D_of_gt hz', ge_iff_le, active_iff hd hg hθ0]
        exact ⟨fun h => ⟨hz', h⟩, fun h => h.2⟩
  trivial

/-- (1) Its green twin: the same script, on N1(a) as written (`≤`), succeeds; so the failure above is the
strict inequality's, not the script's. -/
theorem red1_script_green :
    ∀ b d g θ z : ℝ, 0 < d → 0 < g → 0 < θ → θ < g →
      (H b d g θ z = 1 ↔ b < z ∧ z ≤ b + d * log (g / θ)) := by
  intro b d g θ z hd hg hθ0 _hθg
  rw [H_eq_one_iff]
  by_cases hz : z ≤ b
  · rw [D_of_le hz, mul_zero]
    constructor
    · intro h; exact absurd h (not_le.mpr hθ0)
    · rintro ⟨h, -⟩; exact absurd hz (not_le.mpr h)
  · have hz' : b < z := lt_of_not_ge hz
    rw [D_of_gt hz', ge_iff_le, active_iff hd hg hθ0]
    exact ⟨fun h => ⟨hz', h⟩, fun h => h.2⟩

/-- (1) fired: the strict variant is false (`z = u` fires but is not `< u`). -/
theorem red1_strict_false : ¬ N1aStrict := by
  intro h
  have hH : H 0 1 1 (1 / 2) (log 2) = 1 := by
    rw [N1a 0 1 1 (1 / 2) (log 2) (by norm_num) (by norm_num) (by norm_num) (by norm_num)]
    refine ⟨log_pos (by norm_num), ?_⟩
    norm_num
  have := ((h 0 1 1 (1 / 2) (log 2) (by norm_num) (by norm_num) (by norm_num) (by norm_num)).mp hH).2
  norm_num at this

/-- (2) N5's conclusion at `r = 1/4`. -/
def N5At (r : ℝ) : Prop :=
  ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ), InBall r b₁ b₂ y → G (y.1 + y.2 - 1 / 2) = ind (b₁ ^^ b₂)

/-- (2) fired: N5 at `r = 1/4` is false, at the vertex `(1, 0)` and `y = (3/4, −1/4)`. -/
theorem red2_N5_quarter_false : ¬ N5At (1 / 4) := by
  intro h
  have := h true false (3 / 4, -1 / 4) (by constructor <;> norm_num [abs_le])
  norm_num [G] at this

/-- (2) The PREREG's named point `y = (3/4, 1/4)` lies in the ball, but the gate is correct there. -/
theorem red2_prereg_point :
    InBall (1 / 4) true false (3 / 4, 1 / 4) ∧ G (3 / 4 + 1 / 4 - 1 / 2) = ind (true ^^ false) := by
  refine ⟨by constructor <;> norm_num [abs_le], ?_⟩
  norm_num [G]

/-- (3) N7's conclusion at radius `r`. -/
def N7At (r : ℝ) : Prop :=
  ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ), InBall r b₁ b₂ y → G (q y.1 + q y.2 - 1 / 2) = ind (b₁ ^^ b₂)

/-- (3) fired: N7 at `r = 1/2` is false, at the vertex `(1, 0)` and `y = (1/2, 0)`. -/
theorem red3_N7_half_false : ¬ N7At (1 / 2) := by
  intro h
  have := h true false (1 / 2, 0) (by constructor <;> norm_num [abs_le])
  norm_num [q, G] at this

/-- (4) N3 with `≤` for `<` on the left of its double inequality. -/
def N3Le : Prop :=
  ∀ b d g : ℝ, 0 < b → 0 < d → 0 < g → ∀ a₁ a₂ θ : ℝ,
    (ComputesXor b d g θ a₁ a₂ ↔
      a₁ > b ∧ a₂ > b ∧ g * exp (-(a₁ + a₂ - b) / d) ≤ θ ∧ θ ≤ g * exp (-(max a₁ a₂ - b) / d))

/-- (4) fired: the `≤` variant is false at `b = d = g = 1`, `a₁ = a₂ = 2`, `θ = exp(−3)`. -/
theorem red4_N3_le_false : ¬ N3Le := by
  intro h
  have hθ : exp (-((2 : ℝ) + 2 - 1) / 1) = exp (-3) := by norm_num
  have hrhs : (2 : ℝ) > 1 ∧ (2 : ℝ) > 1 ∧ 1 * exp (-((2 : ℝ) + 2 - 1) / 1) ≤ exp (-3) ∧
      exp (-3) ≤ 1 * exp (-(max (2 : ℝ) 2 - 1) / 1) := by
    refine ⟨by norm_num, by norm_num, by rw [one_mul, hθ], ?_⟩
    rw [one_mul, max_self, exp_le_exp]
    norm_num
  have hx := (h 1 1 1 one_pos one_pos one_pos 2 2 (exp (-3))).mpr hrhs
  have := ((N3 1 1 1 one_pos one_pos one_pos 2 2 (exp (-3))).mp hx).2.2.1
  rw [one_mul, hθ] at this
  exact lt_irrefl _ this

end Neuron.Gate.Red

end
