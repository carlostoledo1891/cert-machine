import Mathlib.Algebra.Order.Archimedean.Basic
import Mathlib.Algebra.Order.Archimedean.Real.Basic
import Mathlib.Tactic.FieldSimp
import Mathlib.Tactic.Linarith
import Mathlib.Tactic.Ring

set_option linter.unusedSectionVars false

/-!
# GLIF1, discrete (forward Euler), over any Archimedean ordered field (so over ℚ and over ℝ)

PREREG (corpus/neuron-allen/PREREG.md), Step 1. From `V₀ = 0` under constant `I`,
`V_{k+1} = V_k + (dt/C)·(I − G·V_k)`; a spike at step `k` when `V_k > θ` (strict, as the PREREG states the source's
comparison); after a spike `V` is reset to 0 and `n` steps are skipped.

Reading of "reset to 0 and n steps are skipped" used here (stated, not inferred from AllenSDK indexing): after a spike
at step `k`, steps `k+1, …, k+n` are skipped (no update, no spike), and step `k+n+1` is the first update from the
reset value, `V_{k+n+1} = step 0`. Under this reading the gap `n + 1` is attained (theorem `isi_eq` below).
-/

namespace Neuron.GLIF1

variable {K : Type*} [Field K] [LinearOrder K] [IsStrictOrderedRing K]

/-- GLIF1 parameters as the PREREG names them: capacitance `C`, conductance `G`, step `dt`, threshold `θ`
(all relative to `El`), and `n = spike_cut_length`. -/
structure Params (K : Type*) where
  C : K
  G : K
  dt : K
  θ : K
  n : ℕ

/-- PREREG claim (a), stability: `0 < dt·G/C < 1`. -/
def Stable (p : Params K) : Prop := 0 < p.dt * p.G / p.C ∧ p.dt * p.G / p.C < 1

/-- The hypotheses of the general theorem: `C > 0`, `G > 0`, `dt > 0`, `θ > 0` and (a). -/
structure Hyp (p : Params K) : Prop where
  C_pos : 0 < p.C
  G_pos : 0 < p.G
  dt_pos : 0 < p.dt
  θ_pos : 0 < p.θ
  stable : Stable p

/-- One forward-Euler step, `V ↦ V + (dt/C)·(I − G·V)`. -/
def step (p : Params K) (I V : K) : K := V + p.dt / p.C * (I - p.G * V)

/-- The free run from `V₀ = 0` (no threshold, no reset). -/
def free (p : Params K) (I : K) : ℕ → K
  | 0 => 0
  | k + 1 => step p I (free p I k)

/-- `a = 1 − dt·G/C`. -/
def decay (p : Params K) : K := 1 - p.dt * p.G / p.C

/-- Closed form: `V_k = (I/G)·(1 − a^k)`. -/
theorem free_eq (p : Params K) (hC : p.C ≠ 0) (hG : p.G ≠ 0) (I : K) (k : ℕ) :
    free p I k = I / p.G * (1 - decay p ^ k) := by
  induction k with
  | zero => simp [free]
  | succ k ih =>
    rw [free, ih, step, decay, pow_succ]
    field_simp
    ring

variable {p : Params K}

theorem decay_pos (h : Hyp p) : 0 < decay p := by unfold decay; linarith [h.stable.2]

theorem decay_lt_one (h : Hyp p) : decay p < 1 := by unfold decay; linarith [h.stable.1]

/-- The closed form never exceeds `θ` when `I ≤ θ·G`. -/
theorem closed_le_of_le (h : Hyp p) {I : K} (hI : I ≤ p.θ * p.G) (k : ℕ) :
    ¬ (I / p.G * (1 - decay p ^ k) > p.θ) := by
  have hG := h.G_pos
  have ha : 0 < decay p ^ k := pow_pos (decay_pos h) k
  have ha1 : decay p ^ k ≤ 1 := pow_le_one₀ (decay_pos h).le (decay_lt_one h).le
  intro hk
  rcases le_or_gt I 0 with hI0 | hI0
  · have : I / p.G * (1 - decay p ^ k) ≤ 0 :=
      mul_nonpos_of_nonpos_of_nonneg (div_nonpos_of_nonpos_of_nonneg hI0 hG.le) (by linarith)
    linarith [h.θ_pos]
  · have hIG : I / p.G ≤ p.θ := by rw [div_le_iff₀ hG]; linarith
    have hpos := div_pos hI0 hG
    have : I / p.G * (1 - decay p ^ k) < I / p.G := by nlinarith
    linarith

/-- The free run eventually exceeds `θ` (strictly) iff `I > θ·G`. -/
theorem free_exceeds_iff [Archimedean K] (h : Hyp p) (I : K) :
    (∃ k, free p I k > p.θ) ↔ I > p.θ * p.G := by
  have hG := h.G_pos
  constructor
  · rintro ⟨k, hk⟩
    rw [free_eq p h.C_pos.ne' hG.ne'] at hk
    by_contra hI
    exact closed_le_of_le h (not_lt.mp hI) k hk
  · intro hI
    have hIpos : 0 < I := lt_trans (mul_pos h.θ_pos hG) hI
    have hx : 0 < 1 - p.θ * p.G / I := by rw [sub_pos, div_lt_one hIpos]; exact hI
    obtain ⟨k, hk⟩ := exists_pow_lt_of_lt_one hx (decay_lt_one h)
    refine ⟨k, ?_⟩
    rw [free_eq p h.C_pos.ne' hG.ne']
    have hIne : I ≠ 0 := hIpos.ne'
    have hGne : p.G ≠ 0 := hG.ne'
    calc p.θ = I / p.G * (p.θ * p.G / I) := by field_simp
      _ < I / p.G * (1 - decay p ^ k) :=
        mul_lt_mul_of_pos_left (by linarith) (div_pos hIpos hG)

/-! ## The run with reset to 0 and `n` skipped steps -/

/-- One clock step of the run. State `(V, s)`: `s = 0` is a live step, `s > 0` a skipped step (no update, no
spike). A live step with `V > θ` is a spike: `V` is reset to 0 and the next `n` steps are skipped; the first step
after them updates from the reset value. -/
def next (p : Params K) (I : K) : K × ℕ → K × ℕ
  | (V, 0) => if p.θ < V then (if p.n = 0 then (step p I 0, 0) else (0, p.n)) else (step p I V, 0)
  | (V, 1) => (step p I V, 0)
  | (V, s + 2) => (V, s + 1)

/-- The run from `V₀ = 0`, a live step. -/
def run (p : Params K) (I : K) : ℕ → K × ℕ
  | 0 => (0, 0)
  | k + 1 => next p I (run p I k)

/-- A spike at step `k`: a live step with `V_k > θ`. -/
def Spike (p : Params K) (I : K) (k : ℕ) : Prop := (run p I k).2 = 0 ∧ (run p I k).1 > p.θ

/-- After a spike at `j`, the steps `j+1, …, j+n` are skipped with `V = 0`. -/
theorem after_spike {I : K} {j : ℕ} (hj : Spike p I j) :
    ∀ i, 1 ≤ i → i ≤ p.n → run p I (j + i) = (0, p.n + 1 - i) := by
  intro i hi1 hin
  induction i with
  | zero => omega
  | succ i ih =>
    rcases Nat.eq_zero_or_pos i with rfl | hi
    · obtain ⟨hs, hV⟩ := hj
      have hn : p.n ≠ 0 := by omega
      show next p I (run p I j) = _
      have hr : run p I j = ((run p I j).1, 0) := Prod.ext rfl hs
      rw [hr]
      simp [next, hV, hn]
    · have ih' := ih hi (by omega)
      show next p I (run p I (j + i)) = _
      rw [ih']
      obtain ⟨s, hs⟩ : ∃ s, p.n + 1 - i = s + 2 := ⟨p.n + 1 - i - 2, by omega⟩
      rw [hs]
      simp only [next, Prod.mk.injEq, true_and]
      omega

/-- PREREG claim (c): consecutive spikes are at least `n + 1` steps apart. No hypothesis on the parameters. -/
theorem spike_gap {I : K} {j k : ℕ} (hj : Spike p I j) (hk : Spike p I k) (hjk : j < k) :
    j + p.n + 1 ≤ k := by
  by_contra hcon
  obtain ⟨i, rfl⟩ : ∃ i, k = j + i := ⟨k - j, by omega⟩
  have h := after_spike hj i (by omega) (by omega)
  have := hk.1
  rw [h] at this
  simp only at this
  omega

/-- PREREG claim (c) in time: consecutive spikes are at least `(n + 1)·dt` apart. -/
theorem spike_gap_time (h : Hyp p) {I : K} {j k : ℕ} (hj : Spike p I j) (hk : Spike p I k)
    (hjk : j < k) : ((p.n : K) + 1) * p.dt ≤ ((k : K) - j) * p.dt := by
  have hg := spike_gap hj hk hjk
  have : ((p.n : K) + 1) ≤ (k : K) - j := by
    have : ((j + p.n + 1 : ℕ) : K) ≤ (k : K) := by exact_mod_cast hg
    push_cast at this
    linarith
  exact mul_le_mul_of_nonneg_right this h.dt_pos.le

/-- After a spike at `j`, step `j + n + 1` is the first update from the reset value. -/
theorem run_after_reset {I : K} {j : ℕ} (hj : Spike p I j) :
    run p I (j + p.n + 1) = (step p I 0, 0) := by
  rcases Nat.eq_zero_or_pos p.n with hn | hn
  · show next p I (run p I (j + p.n)) = _
    rw [hn, Nat.add_zero]
    obtain ⟨hs, hV⟩ := hj
    have hr : run p I j = ((run p I j).1, 0) := Prod.ext rfl hs
    rw [hr]
    simp [next, hV, hn]
  · show next p I (run p I (j + p.n)) = _
    rw [after_spike hj p.n hn le_rfl]
    simp [next]

/-- Renewal: the state `m ≥ 1` steps after the reset equals the state at step `m` of the run from rest. -/
theorem run_renewal (h : Hyp p) {I : K} {j : ℕ} (hj : Spike p I j) (m : ℕ) :
    run p I (j + p.n + m + 1) = run p I (m + 1) := by
  induction m with
  | zero =>
    rw [Nat.add_zero, run_after_reset hj]
    show _ = next p I (0, 0)
    simp [next, not_lt.mpr h.θ_pos.le]
  | succ m ih =>
    show next p I (run p I (j + p.n + m + 1)) = next p I (run p I (m + 1))
    rw [ih]

omit [IsStrictOrderedRing K] in
/-- Before the first spike the run is the free run. -/
theorem run_eq_free {I : K} : ∀ k, (∀ i < k, ¬ Spike p I i) → run p I k = (free p I k, 0) := by
  intro k
  induction k with
  | zero => intro _; rfl
  | succ k ih =>
    intro hbefore
    have hk := ih (fun i hi => hbefore i (by omega))
    have hns : ¬ Spike p I k := hbefore k (by omega)
    show next p I (run p I k) = _
    rw [hk]
    have : ¬ p.θ < free p I k := fun hlt => hns ⟨by rw [hk], by rw [hk]; exact hlt⟩
    simp [next, this, free]

theorem spike_iff_of_before {I : K} {k : ℕ} (hb : ∀ i < k, ¬ Spike p I i) :
    Spike p I k ↔ free p I k > p.θ := by
  rw [Spike, run_eq_free k hb]
  simp

theorem no_spike_before_of_free {I : K} {k : ℕ} (hb : ∀ i < k, ¬ free p I i > p.θ) :
    ∀ i < k, ¬ Spike p I i := by
  intro i
  induction i using Nat.strong_induction_on with
  | _ i ih =>
    intro hi hsp
    have hb' : ∀ i' < i, ¬ Spike p I i' := fun i' hi' => ih i' hi' (by omega)
    exact hb i hi ((spike_iff_of_before hb').mp hsp)

/-- The first spike step is the least `k` with `(I/G)·(1 − a^k) > θ`. -/
theorem first_spike_iff (h : Hyp p) (I : K) (k : ℕ) :
    (Spike p I k ∧ ∀ i < k, ¬ Spike p I i) ↔
      (I / p.G * (1 - decay p ^ k) > p.θ ∧ ∀ i < k, ¬ (I / p.G * (1 - decay p ^ i) > p.θ)) := by
  simp only [← free_eq p h.C_pos.ne' h.G_pos.ne']
  constructor
  · rintro ⟨hk, hb⟩
    refine ⟨(spike_iff_of_before hb).mp hk, fun i hi hfi => ?_⟩
    have hbi : ∀ i' < i, ¬ Spike p I i' := fun i' hi' => hb i' (by omega)
    exact hb i hi ((spike_iff_of_before hbi).mpr hfi)
  · rintro ⟨hk, hb⟩
    have hb' := no_spike_before_of_free hb
    exact ⟨(spike_iff_of_before hb').mpr hk, hb'⟩

/-- PREREG claim (b), rheobase: the run spikes in finitely many steps iff `I > θ·G`. -/
theorem rheobase [Archimedean K] (h : Hyp p) (I : K) :
    (∃ k, Spike p I k) ↔ I > p.θ * p.G := by
  rw [← free_exceeds_iff h I]
  classical
  constructor
  · rintro hex
    let k₀ := Nat.find hex
    have hk₀ : Spike p I k₀ := Nat.find_spec hex
    have hb : ∀ i < k₀, ¬ Spike p I i := fun i hi => Nat.find_min hex hi
    exact ⟨k₀, (spike_iff_of_before hb).mp hk₀⟩
  · rintro hex
    let m := Nat.find hex
    have hm : free p I m > p.θ := Nat.find_spec hex
    have hb : ∀ i < m, ¬ free p I i > p.θ := fun i hi => Nat.find_min hex hi
    exact ⟨m, (spike_iff_of_before (no_spike_before_of_free hb)).mpr hm⟩

omit [IsStrictOrderedRing K] in
/-- Under the hypotheses the run has no spike at step 0, so the first spike step is at least 1. -/
theorem no_spike_zero (h : Hyp p) (I : K) : ¬ Spike p I 0 := by
  rintro ⟨-, hV⟩
  exact absurd hV (not_lt.mpr h.θ_pos.le)

/-- The interspike interval is exact: if `k₁` is the first spike step and `j` is any spike, the next spike after
`j` is at `j + n + k₁`. So every interspike interval equals `n + k₁ ≥ n + 1`, attained when `k₁ = 1`. -/
theorem isi_eq (h : Hyp p) {I : K} {j k₁ : ℕ} (hj : Spike p I j)
    (hk₁ : Spike p I k₁ ∧ ∀ i < k₁, ¬ Spike p I i) :
    Spike p I (j + p.n + k₁) ∧ ∀ i, j < i → i < j + p.n + k₁ → ¬ Spike p I i := by
  have hk₁pos : 1 ≤ k₁ := by
    rcases Nat.eq_zero_or_pos k₁ with h0 | h0
    · exact absurd (h0 ▸ hk₁.1) (no_spike_zero h I)
    · exact h0
  have key : ∀ m, Spike p I (j + p.n + m + 1) ↔ Spike p I (m + 1) := by
    intro m; simp only [Spike, run_renewal h hj m]
  refine ⟨?_, ?_⟩
  · obtain ⟨m, rfl⟩ : ∃ m, k₁ = m + 1 := ⟨k₁ - 1, by omega⟩
    rw [← Nat.add_assoc]
    exact (key m).mpr hk₁.1
  · intro i hji hik hsp
    by_cases hin : i ≤ j + p.n
    · exact absurd (spike_gap hj hsp hji) (by omega)
    · obtain ⟨m, rfl⟩ : ∃ m, i = j + p.n + m + 1 := ⟨i - (j + p.n) - 1, by omega⟩
      exact hk₁.2 (m + 1) (by omega) ((key m).mp hsp)

/-! ## The instances the PREREG names: ℚ and ℝ -/

theorem free_eq_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (k : ℕ) :
    free p I k = I / p.G * (1 - (1 - p.dt * p.G / p.C) ^ k) :=
  free_eq p h.C_pos.ne' h.G_pos.ne' I k

theorem free_eq_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (k : ℕ) :
    free p I k = I / p.G * (1 - (1 - p.dt * p.G / p.C) ^ k) :=
  free_eq p h.C_pos.ne' h.G_pos.ne' I k

theorem rheobase_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) :
    (∃ k, Spike p I k) ↔ I > p.θ * p.G := rheobase h I

theorem rheobase_real (p : Params ℝ) (h : Hyp p) (I : ℝ) :
    (∃ k, Spike p I k) ↔ I > p.θ * p.G := rheobase h I

theorem spike_gap_rat (p : Params ℚ) {I : ℚ} {j k : ℕ} (hj : Spike p I j) (hk : Spike p I k)
    (hjk : j < k) : j + p.n + 1 ≤ k := spike_gap hj hk hjk

theorem spike_gap_real (p : Params ℝ) {I : ℝ} {j k : ℕ} (hj : Spike p I j) (hk : Spike p I k)
    (hjk : j < k) : j + p.n + 1 ≤ k := spike_gap hj hk hjk

theorem first_spike_iff_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) (k : ℕ) :
    (Spike p I k ∧ ∀ i < k, ¬ Spike p I i) ↔
      (I / p.G * (1 - decay p ^ k) > p.θ ∧ ∀ i < k, ¬ (I / p.G * (1 - decay p ^ i) > p.θ)) :=
  first_spike_iff h I k

theorem first_spike_iff_real (p : Params ℝ) (h : Hyp p) (I : ℝ) (k : ℕ) :
    (Spike p I k ∧ ∀ i < k, ¬ Spike p I i) ↔
      (I / p.G * (1 - decay p ^ k) > p.θ ∧ ∀ i < k, ¬ (I / p.G * (1 - decay p ^ i) > p.θ)) :=
  first_spike_iff h I k

end Neuron.GLIF1
