import Mathlib.Analysis.ODE.ExistUnique
import Mathlib.Analysis.SpecialFunctions.ExpDeriv
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Analysis.Calculus.Deriv.Shift
import Mathlib.Data.Finset.Max

/-!
# Continuous LIF over ℝ: `C·V' = I − G·V`

Solutions are taken on `[t₀, ∞)`: continuous there, with right derivative `(I − G·V t)/C` at every `t ≥ t₀`.
Uniqueness is Mathlib's Gronwall-based `ODE_solution_unique` (the right-hand side is `G/C`-Lipschitz).
-/

namespace Neuron.LIF

open Real Set

/-- The closed form from `V(t₀) = V₀`, written as a function of the elapsed time `u = t − t₀`. -/
noncomputable def sol (C G I V₀ u : ℝ) : ℝ := I / G + (V₀ - I / G) * exp (-(u * G / C))

theorem sol_hasDerivAt {C G : ℝ} (hC : C ≠ 0) (hG : G ≠ 0) (I V₀ u : ℝ) :
    HasDerivAt (sol C G I V₀) ((I - G * sol C G I V₀ u) / C) u := by
  have h1 : HasDerivAt (fun u : ℝ => -(u * G / C)) (-(1 * G / C)) u :=
    (((hasDerivAt_id' u).mul_const G).div_const C).neg
  have h3 := (h1.exp.const_mul (V₀ - I / G)).const_add (I / G)
  have hf : sol C G I V₀ = fun u => I / G + (V₀ - I / G) * exp (-(u * G / C)) := rfl
  rw [hf]
  convert h3 using 1
  field_simp
  ring

/-- The right-hand side `x ↦ (I − G·x)/C` is Lipschitz with constant `G/C`. -/
theorem rhs_lipschitz {C G : ℝ} (hC : 0 < C) (hG : 0 < G) (I : ℝ) :
    LipschitzWith ⟨G / C, (div_pos hG hC).le⟩ (fun x : ℝ => (I - G * x) / C) := by
  refine LipschitzWith.of_dist_le_mul fun x y => ?_
  rw [Real.dist_eq, Real.dist_eq]
  show _ ≤ G / C * |x - y|
  have : (I - G * x) / C - (I - G * y) / C = -(G / C) * (x - y) := by field_simp; ring
  rw [this, abs_mul, abs_neg, abs_of_pos (div_pos hG hC)]

/-- Existence and uniqueness: a solution of `C·V' = I − G·V` on `[t₀, ∞)` with `V(t₀) = V₀` is
`V t = I/G + (V₀ − I/G)·e^{−(t−t₀)G/C}`. -/
theorem unique {C G : ℝ} (hC : 0 < C) (hG : 0 < G) (I V₀ t₀ : ℝ) (V : ℝ → ℝ)
    (hcont : ContinuousOn V (Ici t₀))
    (hder : ∀ t, t₀ ≤ t → HasDerivWithinAt V ((I - G * V t) / C) (Ici t) t)
    (h0 : V t₀ = V₀) : ∀ t, t₀ ≤ t → V t = sol C G I V₀ (t - t₀) := by
  intro t ht
  have hg : ∀ s, HasDerivAt (fun s => sol C G I V₀ (s - t₀)) ((I - G * sol C G I V₀ (s - t₀)) / C) s :=
    fun s => (sol_hasDerivAt hC.ne' hG.ne' I V₀ (s - t₀)).comp_sub_const s t₀
  have key := ODE_solution_unique (v := fun _ x => (I - G * x) / C) (fun _ => rhs_lipschitz hC hG I)
    (a := t₀) (b := t) (hcont.mono Icc_subset_Ici_self) (fun s hs => hder s hs.1)
    (fun s _ => (hg s).continuousAt.continuousWithinAt) (fun s _ => (hg s).hasDerivWithinAt)
    (by simp [h0, sol])
  exact key ⟨ht, le_rfl⟩

/-- The solution from `V(0) = 0` is `(I/G)·(1 − e^{−tG/C})`. -/
theorem solution_from_rest {C G : ℝ} (hC : 0 < C) (hG : 0 < G) (I : ℝ) (V : ℝ → ℝ)
    (hcont : ContinuousOn V (Ici 0))
    (hder : ∀ t, 0 ≤ t → HasDerivWithinAt V ((I - G * V t) / C) (Ici t) t)
    (h0 : V 0 = 0) : ∀ t, 0 ≤ t → V t = I / G * (1 - exp (-(t * G / C))) := by
  intro t ht
  rw [unique hC hG I 0 0 V hcont hder h0 t ht, sol, sub_zero]
  ring

/-- The closed form satisfies the equation (existence, on all of ℝ). -/
theorem solution_from_rest_exists {C G : ℝ} (hC : 0 < C) (hG : 0 < G) (I t : ℝ) :
    HasDerivAt (fun t => I / G * (1 - exp (-(t * G / C))))
      ((I - G * (I / G * (1 - exp (-(t * G / C))))) / C) t := by
  have h := sol_hasDerivAt hC.ne' hG.ne' I 0 t
  have hf : sol C G I 0 = fun t => I / G * (1 - exp (-(t * G / C))) := by
    funext u; simp only [sol]; ring
  rw [hf] at h
  exact h

/-- With `I = 0` the potential decays to rest exponentially: `|V t| = |V 0|·e^{−tG/C}`. -/
theorem decay_to_rest {C G : ℝ} (hC : 0 < C) (hG : 0 < G) (V : ℝ → ℝ)
    (hcont : ContinuousOn V (Ici 0))
    (hder : ∀ t, 0 ≤ t → HasDerivWithinAt V ((0 - G * V t) / C) (Ici t) t) :
    ∀ t, 0 ≤ t → |V t| = |V 0| * exp (-(t * G / C)) := by
  intro t ht
  rw [unique hC hG 0 (V 0) 0 V hcont hder rfl t ht, sol, sub_zero, zero_div, sub_zero, zero_add,
    abs_mul, abs_of_pos (exp_pos _)]

/-- The hitting time `t* = (C/G)·log(I/(I − θG))`. -/
noncomputable def tstar (C G I θ : ℝ) : ℝ := C / G * log (I / (I - θ * G))

theorem exp_neg_tstar {C G I θ : ℝ} (hC : 0 < C) (hG : 0 < G) (hθ : 0 < θ) (hI : θ * G < I) :
    exp (-(tstar C G I θ * G / C)) = (I - θ * G) / I := by
  have hIpos : 0 < I := lt_trans (mul_pos hθ hG) hI
  have hd : 0 < I - θ * G := by linarith
  have : tstar C G I θ * G / C = log (I / (I - θ * G)) := by
    unfold tstar; field_simp
  rw [this, exp_neg, exp_log (div_pos hIpos hd), inv_div]

theorem tstar_pos {C G I θ : ℝ} (hC : 0 < C) (hG : 0 < G) (hθ : 0 < θ) (hI : θ * G < I) :
    0 < tstar C G I θ := by
  have hIpos : 0 < I := lt_trans (mul_pos hθ hG) hI
  have hd : 0 < I - θ * G := by linarith
  have h1 : 1 < I / (I - θ * G) := by
    rw [one_lt_div hd]; linarith [mul_pos hθ hG]
  exact mul_pos (div_pos hC hG) (log_pos h1)

/-- Below the threshold current the closed form from rest never reaches `θ`. -/
theorem closed_lt_of_le {G I θ : ℝ} (hG : 0 < G) (hθ : 0 < θ) (hI : I ≤ θ * G) (e : ℝ)
    (he : 0 < e) (he1 : e ≤ 1) : I / G * (1 - e) < θ := by
  rcases le_or_gt I 0 with hI0 | hI0
  · have : I / G * (1 - e) ≤ 0 :=
      mul_nonpos_of_nonpos_of_nonneg (div_nonpos_of_nonpos_of_nonneg hI0 hG.le) (by linarith)
    linarith
  · have hIG : I / G ≤ θ := by rw [div_le_iff₀ hG]; linarith
    have hpos := div_pos hI0 hG
    nlinarith

/-- First passage: the solution from rest is below `θ` on `[0, t*)` and equals `θ` at `t*`. -/
theorem first_passage {C G : ℝ} (hC : 0 < C) (hG : 0 < G) (I θ : ℝ) (hθ : 0 < θ) (hI : θ * G < I)
    (V : ℝ → ℝ) (hcont : ContinuousOn V (Ici 0))
    (hder : ∀ t, 0 ≤ t → HasDerivWithinAt V ((I - G * V t) / C) (Ici t) t) (h0 : V 0 = 0) :
    V (tstar C G I θ) = θ ∧ ∀ t, 0 ≤ t → t < tstar C G I θ → V t < θ := by
  have hIpos : 0 < I := lt_trans (mul_pos hθ hG) hI
  have hsol := solution_from_rest hC hG I V hcont hder h0
  have hts := tstar_pos hC hG hθ hI
  refine ⟨?_, ?_⟩
  · rw [hsol _ hts.le, exp_neg_tstar hC hG hθ hI]
    field_simp
    ring
  · intro t ht htl
    rw [hsol t ht]
    have hlt : exp (-(tstar C G I θ * G / C)) < exp (-(t * G / C)) := by
      apply exp_lt_exp.mpr
      have : t * G / C < tstar C G I θ * G / C :=
        div_lt_div_of_pos_right (mul_lt_mul_of_pos_right htl hG) hC
      linarith
    rw [exp_neg_tstar hC hG hθ hI] at hlt
    -- (I/G)(1 − e) < (I/G)(1 − (I − θG)/I) = θ
    have hIG := div_pos hIpos hG
    calc I / G * (1 - exp (-(t * G / C))) < I / G * (1 - (I - θ * G) / I) :=
          mul_lt_mul_of_pos_left (by linarith) hIG
      _ = θ := by field_simp; ring

/-- The solution from rest reaches `θ` in finite time iff `I > θ·G`. -/
theorem reaches_iff {C G : ℝ} (hC : 0 < C) (hG : 0 < G) (I θ : ℝ) (hθ : 0 < θ) (V : ℝ → ℝ)
    (hcont : ContinuousOn V (Ici 0))
    (hder : ∀ t, 0 ≤ t → HasDerivWithinAt V ((I - G * V t) / C) (Ici t) t) (h0 : V 0 = 0) :
    (∃ t, 0 ≤ t ∧ V t = θ) ↔ θ * G < I := by
  constructor
  · rintro ⟨t, ht, hVt⟩
    by_contra hI
    replace hI := not_lt.mp hI
    rw [solution_from_rest hC hG I V hcont hder h0 t ht] at hVt
    have := closed_lt_of_le hG hθ hI (exp (-(t * G / C))) (exp_pos _)
      (exp_le_one_iff.mpr (by have := div_nonneg (mul_nonneg ht hG.le) hC.le; linarith))
    linarith
  · intro hI
    exact ⟨tstar C G I θ, (tstar_pos hC hG hθ hI).le,
      (first_passage hC hG I θ hθ hI V hcont hder h0).1⟩

/-- The same with "at or above θ": `∃ t ≥ 0, V t ≥ θ` iff `I > θ·G`. -/
theorem reaches_ge_iff {C G : ℝ} (hC : 0 < C) (hG : 0 < G) (I θ : ℝ) (hθ : 0 < θ) (V : ℝ → ℝ)
    (hcont : ContinuousOn V (Ici 0))
    (hder : ∀ t, 0 ≤ t → HasDerivWithinAt V ((I - G * V t) / C) (Ici t) t) (h0 : V 0 = 0) :
    (∃ t, 0 ≤ t ∧ θ ≤ V t) ↔ θ * G < I := by
  constructor
  · rintro ⟨t, ht, hVt⟩
    by_contra hI
    replace hI := not_lt.mp hI
    rw [solution_from_rest hC hG I V hcont hder h0 t ht] at hVt
    have := closed_lt_of_le hG hθ hI (exp (-(t * G / C))) (exp_pos _)
      (exp_le_one_iff.mpr (by have := div_nonneg (mul_nonneg ht hG.le) hC.le; linarith))
    linarith
  · intro hI
    exact ⟨tstar C G I θ, (tstar_pos hC hG hθ hI).le,
      (first_passage hC hG I θ hθ hI V hcont hder h0).1.ge⟩

/-! ## Refractory period and firing rate -/

/-- After a spike at `s`, `V` is held at the reset value for an absolute refractory period `r` and then follows
the equation from `V(s + r) = 0`: the next time `V` reaches `θ` is exactly `s + r + t*`. So under constant
`I > θG` every interspike interval is `r + t*`. -/
theorem next_spike_time {C G : ℝ} (hC : 0 < C) (hG : 0 < G) (I θ : ℝ) (hθ : 0 < θ)
    (hI : θ * G < I) (s r : ℝ) (V : ℝ → ℝ) (hcont : ContinuousOn V (Ici (s + r)))
    (hder : ∀ t, s + r ≤ t → HasDerivWithinAt V ((I - G * V t) / C) (Ici t) t)
    (h0 : V (s + r) = 0) :
    V (s + r + tstar C G I θ) = θ ∧ ∀ t, s + r ≤ t → t < s + r + tstar C G I θ → V t < θ := by
  have hu := unique hC hG I 0 (s + r) V hcont hder h0
  -- the shifted function `W u = V (s + r + u)` is the solution from rest
  have hW : ∀ u, 0 ≤ u → V (s + r + u) = I / G * (1 - exp (-(u * G / C))) := by
    intro u hu0
    rw [hu (s + r + u) (by linarith), sol, add_sub_cancel_left]; ring
  have hIpos : 0 < I := lt_trans (mul_pos hθ hG) hI
  have hts := tstar_pos hC hG hθ hI
  refine ⟨?_, ?_⟩
  · rw [hW _ hts.le, exp_neg_tstar hC hG hθ hI]
    field_simp
    ring
  · intro t ht htl
    have := hW (t - (s + r)) (by linarith)
    rw [add_sub_cancel] at this
    rw [this]
    have hlt : exp (-(tstar C G I θ * G / C)) < exp (-((t - (s + r)) * G / C)) := by
      apply exp_lt_exp.mpr
      have : (t - (s + r)) * G / C < tstar C G I θ * G / C :=
        div_lt_div_of_pos_right (mul_lt_mul_of_pos_right (by linarith) hG) hC
      linarith
    rw [exp_neg_tstar hC hG hθ hI] at hlt
    have hIG := div_pos hIpos hG
    calc I / G * (1 - exp (-((t - (s + r)) * G / C))) < I / G * (1 - (I - θ * G) / I) :=
          mul_lt_mul_of_pos_left (by linarith) hIG
      _ = θ := by field_simp; ring

/-- The firing rate `1/(r + t*)` under constant `I > θG` is strictly below `1/r`. -/
theorem rate_lt {C G I θ r : ℝ} (hC : 0 < C) (hG : 0 < G) (hθ : 0 < θ) (hI : θ * G < I)
    (hr : 0 < r) : 1 / (r + tstar C G I θ) < 1 / r :=
  one_div_lt_one_div_of_lt hr (by linarith [tstar_pos hC hG hθ hI])

/-- Any spike train with an absolute refractory period `r` (spikes at least `r` apart) has at most
`(b − a)/r + 1` spikes in `[a, b]`; so its rate over a window of length `T` is at most `1/r + 1/T`. -/
theorem count_le (r : ℝ) (hr : 0 < r) (S : Finset ℝ) (a b : ℝ) (hab : a ≤ b)
    (hS : ∀ x ∈ S, x ∈ Icc a b) (hsep : ∀ x ∈ S, ∀ y ∈ S, x < y → x + r ≤ y) :
    (S.card : ℝ) ≤ (b - a) / r + 1 := by
  classical
  -- the core: for nonempty S, (card − 1)·r ≤ b − a
  have core : ∀ (S : Finset ℝ) (b : ℝ), (∀ x ∈ S, x ∈ Icc a b) →
      (∀ x ∈ S, ∀ y ∈ S, x < y → x + r ≤ y) → S.Nonempty → ((S.card : ℝ) - 1) * r ≤ b - a := by
    intro S
    induction S using Finset.induction_on_max with
    | empty => intro b _ _ hne; exact absurd hne Finset.not_nonempty_empty
    | insert m s hlt ih =>
      intro b hS hsep _
      have hm : m ∈ Icc a b := hS m (Finset.mem_insert_self m s)
      have hms : m ∉ s := fun h => lt_irrefl m (hlt m h)
      rw [Finset.card_insert_of_notMem hms]
      push_cast
      rcases s.eq_empty_or_nonempty with rfl | hne
      · simp; linarith [hm.1, hm.2]
      · have hs' : ∀ x ∈ s, x ∈ Icc a (m - r) := by
          intro x hx
          refine ⟨(hS x (Finset.mem_insert_of_mem hx)).1, ?_⟩
          have := hsep x (Finset.mem_insert_of_mem hx) m (Finset.mem_insert_self m s) (hlt x hx)
          linarith
        have hsep' : ∀ x ∈ s, ∀ y ∈ s, x < y → x + r ≤ y := fun x hx y hy hxy =>
          hsep x (Finset.mem_insert_of_mem hx) y (Finset.mem_insert_of_mem hy) hxy
        have := ih (m - r) hs' hsep' hne
        linarith [hm.2]
  rcases S.eq_empty_or_nonempty with rfl | hne
  · simp
    have := div_nonneg (sub_nonneg.mpr hab) hr.le
    linarith
  · have h := core S b hS hsep hne
    have : (S.card : ℝ) * r ≤ b - a + r := by linarith
    calc (S.card : ℝ) = (S.card : ℝ) * r / r := by field_simp
      _ ≤ (b - a + r) / r := div_le_div_of_nonneg_right this hr.le
      _ = (b - a) / r + 1 := by field_simp

/-- Rate form: over `[0, T]`, `count / T ≤ 1/r + 1/T`. -/
theorem rate_le (r T : ℝ) (hr : 0 < r) (hT : 0 < T) (S : Finset ℝ)
    (hS : ∀ x ∈ S, x ∈ Icc 0 T) (hsep : ∀ x ∈ S, ∀ y ∈ S, x < y → x + r ≤ y) :
    (S.card : ℝ) / T ≤ 1 / r + 1 / T := by
  have h := count_le r hr S 0 T hT.le hS hsep
  rw [sub_zero] at h
  rw [div_le_iff₀ hT]
  calc (S.card : ℝ) ≤ T / r + 1 := h
    _ = (1 / r + 1 / T) * T := by field_simp

end Neuron.LIF
