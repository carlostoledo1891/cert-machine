import Neuron.Discrete

set_option linter.unusedSectionVars false

/-!
# PREREG-3 Part A, items G1-G3: GLIF1 in a finite window (the onset threshold)

corpus/neuron-allen/PREREG-3.md (sealed in commit 398881ce). Every statement is about the run of
`Neuron/Discrete.lean` (imported, not edited): `step`, `next`, `run`, `Spike`, `free`, `decay` (`q`), `Hyp`.
Over any ordered field `K` (`[Field K] [LinearOrder K] [IsStrictOrderedRing K]`, plus `[Archimedean K]` where the
PREREG marks it); the instances at `ℚ` and `ℝ` are in `Neuron/Window/Instances.lean`.

The window threshold `R_N = θ·G / (1 − q^N)` is the definition `R` below. The PREREG defines it for `N ≥ 1`; in Lean
`R p 0 = θ·G / 0 = 0` is a junk value that no item uses (every item on `R` assumes `1 ≤ N`, and G3(d) gives an
`N₀ ≥ 1`).
-/

namespace Neuron.Window

open Neuron.GLIF1

variable {K : Type*} [Field K] [LinearOrder K] [IsStrictOrderedRing K]

/-- The window threshold `R_N = θ·G / (1 − q^N)` (PREREG-3, "The objects"), `q = decay p`. -/
def R (p : Params K) (N : ℕ) : K := p.θ * p.G / (1 - decay p ^ N)

variable {p : Params K}

/-! ## Helpers -/

theorem one_sub_decay_pos (h : Hyp p) : 0 < 1 - decay p := by
  linarith [decay_lt_one h]

theorem one_sub_pow_pos (h : Hyp p) {N : ℕ} (hN : 1 ≤ N) : 0 < 1 - decay p ^ N := by
  have := pow_lt_one₀ (decay_pos h).le (decay_lt_one h) (by omega : N ≠ 0)
  linarith

theorem one_sub_pow_nonneg (h : Hyp p) (N : ℕ) : 0 ≤ 1 - decay p ^ N := by
  have := pow_le_one₀ (decay_pos h).le (decay_lt_one h).le (n := N)
  linarith

/-- "A spike by step N" is "the free run exceeds θ by step N" (no hypothesis). -/
theorem exists_spike_le_iff_free {I : K} {N : ℕ} :
    (∃ k, k ≤ N ∧ Spike p I k) ↔ (∃ k, k ≤ N ∧ free p I k > p.θ) := by
  classical
  constructor
  · rintro ⟨k, hkN, hk⟩
    have hex : ∃ k, Spike p I k := ⟨k, hk⟩
    have hb : ∀ i < Nat.find hex, ¬ Spike p I i := fun i hi => Nat.find_min hex hi
    exact ⟨Nat.find hex, le_trans (Nat.find_min' hex hk) hkN,
      (spike_iff_of_before hb).mp (Nat.find_spec hex)⟩
  · rintro ⟨k, hkN, hk⟩
    have hex : ∃ k, free p I k > p.θ := ⟨k, hk⟩
    have hb : ∀ i < Nat.find hex, ¬ free p I i > p.θ := fun i hi => Nat.find_min hex hi
    exact ⟨Nat.find hex, le_trans (Nat.find_min' hex hk) hkN,
      (spike_iff_of_before (no_spike_before_of_free hb)).mpr (Nat.find_spec hex)⟩

theorem free_succ_sub (h : Hyp p) (I : K) (k : ℕ) :
    free p I (k + 1) - free p I k = I / p.G * decay p ^ k * (1 - decay p) := by
  rw [free_eq p h.C_pos.ne' h.G_pos.ne', free_eq p h.C_pos.ne' h.G_pos.ne', pow_succ]
  ring

theorem free_mono (h : Hyp p) {I : K} (hI : 0 ≤ I) {i k : ℕ} (hik : i ≤ k) :
    free p I i ≤ free p I k := by
  have hs : ∀ k, free p I k ≤ free p I (k + 1) := by
    intro k
    have := free_succ_sub h I k
    have hnn : 0 ≤ I / p.G * decay p ^ k * (1 - decay p) :=
      mul_nonneg (mul_nonneg (div_nonneg hI h.G_pos.le) (pow_nonneg (decay_pos h).le k))
        (one_sub_decay_pos h).le
    linarith
  exact monotone_nat_of_le_succ hs hik

/-- The multiplicative window criterion, through the free run. -/
theorem exists_free_le_iff (h : Hyp p) (I : K) (N : ℕ) :
    (∃ k, k ≤ N ∧ free p I k > p.θ) ↔ p.θ * p.G < I * (1 - decay p ^ N) := by
  have hG := h.G_pos
  have hθG : 0 < p.θ * p.G := mul_pos h.θ_pos hG
  rcases le_or_gt I 0 with hI | hI
  · constructor
    · rintro ⟨k, -, hk⟩
      rw [free_eq p h.C_pos.ne' hG.ne'] at hk
      have : I / p.G * (1 - decay p ^ k) ≤ 0 :=
        mul_nonpos_of_nonpos_of_nonneg (div_nonpos_of_nonpos_of_nonneg hI hG.le)
          (one_sub_pow_nonneg h k)
      linarith [h.θ_pos]
    · intro hlt
      have : I * (1 - decay p ^ N) ≤ 0 := mul_nonpos_of_nonpos_of_nonneg hI (one_sub_pow_nonneg h N)
      linarith
  · have key : free p I N > p.θ ↔ p.θ * p.G < I * (1 - decay p ^ N) := by
      rw [free_eq p h.C_pos.ne' hG.ne', gt_iff_lt, div_mul_eq_mul_div, lt_div_iff₀ hG, mul_comm I]
    rw [← key]
    constructor
    · rintro ⟨k, hkN, hk⟩
      exact lt_of_lt_of_le hk (free_mono h hI.le hkN)
    · intro hN
      exact ⟨N, le_rfl, hN⟩

/-! ## G1 · the closed form before the first spike, and monotonicity -/

/-- **G1 (a).** For `C ≠ 0`, `G ≠ 0` and any `θ`, `n`, `I`, `k`: if no spike before step `k`, then
`run k = ((I/G)·(1 − q^k), 0)`. -/
theorem G1a (p : Params K) (hC : p.C ≠ 0) (hG : p.G ≠ 0) (I : K) (k : ℕ)
    (hb : ∀ i < k, ¬ Spike p I i) :
    run p I k = (I / p.G * (1 - decay p ^ k), 0) := by
  rw [run_eq_free k hb, free_eq p hC hG]

/-- **G1 (b), first half.** Under Hyp and `0 ≤ I`: `free k ≤ free (k+1)` for every `k`. -/
theorem G1b_le (h : Hyp p) (I : K) (hI : 0 ≤ I) (k : ℕ) : free p I k ≤ free p I (k + 1) :=
  free_mono h hI (Nat.le_succ k)

/-- **G1 (b), second half.** Under Hyp and `0 < I`: `free k < free (k+1)` for every `k`. -/
theorem G1b_lt (h : Hyp p) (I : K) (hI : 0 < I) (k : ℕ) : free p I k < free p I (k + 1) := by
  have := free_succ_sub h I k
  have hpos : 0 < I / p.G * decay p ^ k * (1 - decay p) :=
    mul_pos (mul_pos (div_pos hI h.G_pos) (pow_pos (decay_pos h) k)) (one_sub_decay_pos h)
  linarith

/-! ## G2 · the finite-window firing threshold -/

/-- **G2 (b).** The multiplicative form, for every `N`: a spike by step `N` iff `θ·G < I·(1 − q^N)`. -/
theorem G2b (h : Hyp p) (I : K) (N : ℕ) :
    (∃ k, k ≤ N ∧ Spike p I k) ↔ p.θ * p.G < I * (1 - decay p ^ N) := by
  rw [exists_spike_le_iff_free]
  exact exists_free_le_iff h I N

/-- **G2 (a).** For `1 ≤ N`: a spike by step `N` iff `I > θ·G / (1 − q^N)`. -/
theorem G2a (h : Hyp p) (I : K) (N : ℕ) (hN : 1 ≤ N) :
    (∃ k, k ≤ N ∧ Spike p I k) ↔ I > p.θ * p.G / (1 - decay p ^ N) := by
  rw [G2b h I N, gt_iff_lt, div_lt_iff₀ (one_sub_pow_pos h hN)]

/-- **G2 (c).** `N = 0`: no spike by step 0. -/
theorem G2c (h : Hyp p) (I : K) : ¬ ∃ k, k ≤ 0 ∧ Spike p I k := by
  rintro ⟨k, hk, hs⟩
  obtain rfl : k = 0 := by omega
  exact no_spike_zero h I hs

/-- **G2 (d).** If `I ≤ θ·G`: for every `N`, no spike by step `N`. -/
theorem G2d (h : Hyp p) (I : K) (hI : I ≤ p.θ * p.G) (N : ℕ) : ¬ ∃ k, k ≤ N ∧ Spike p I k := by
  rw [G2b h I N]
  intro hlt
  have h1 := one_sub_pow_nonneg h N
  have h2 : 1 - decay p ^ N ≤ 1 := by linarith [pow_nonneg (decay_pos h).le N]
  rcases le_or_gt I 0 with hI0 | hI0
  · have : I * (1 - decay p ^ N) ≤ 0 := mul_nonpos_of_nonpos_of_nonneg hI0 h1
    linarith [mul_pos h.θ_pos h.G_pos]
  · have : I * (1 - decay p ^ N) ≤ I := by nlinarith
    linarith

/-- **G2 (e).** The strict boundary: if `1 ≤ N` and `I = θ·G / (1 − q^N)`, there is no spike by step `N` and
there is a spike at step `N + 1` (the first spike is at `N + 1` exactly). -/
theorem G2e (h : Hyp p) (I : K) (N : ℕ) (hN : 1 ≤ N) (hI : I = p.θ * p.G / (1 - decay p ^ N)) :
    (¬ ∃ k, k ≤ N ∧ Spike p I k) ∧ Spike p I (N + 1) := by
  have hnone : ¬ ∃ k, k ≤ N ∧ Spike p I k := by
    rw [G2a h I N hN, ← hI]
    exact lt_irrefl I
  refine ⟨hnone, ?_⟩
  have hb : ∀ i < N + 1, ¬ Spike p I i := fun i hi hs => hnone ⟨i, by omega, hs⟩
  have hpos := one_sub_pow_pos h hN
  have hIpos : 0 < I := by rw [hI]; exact div_pos (mul_pos h.θ_pos h.G_pos) hpos
  have hIeq : I * (1 - decay p ^ N) = p.θ * p.G := by rw [hI]; field_simp
  have hq : decay p ^ (N + 1) < decay p ^ N := by
    rw [pow_succ]
    exact mul_lt_of_lt_one_right (pow_pos (decay_pos h) N) (decay_lt_one h)
  have hlt : p.θ * p.G < I * (1 - decay p ^ (N + 1)) := by
    rw [← hIeq]; nlinarith
  rw [spike_iff_of_before hb]
  have := (exists_free_le_iff h I (N + 1)).mpr hlt
  obtain ⟨k, hk, hfk⟩ := this
  exact lt_of_lt_of_le hfk (free_mono h hIpos.le hk)

/-! ## G3 · the window threshold falls to the rheobase -/

/-- **G3 (a).** For every `N ≥ 1`: `θ·G < R_N`. -/
theorem G3a (h : Hyp p) (N : ℕ) (hN : 1 ≤ N) : p.θ * p.G < R p N := by
  unfold R
  have hpos := one_sub_pow_pos h hN
  have hlt1 : 1 - decay p ^ N < 1 := by linarith [pow_pos (decay_pos h) N]
  rw [lt_div_iff₀ hpos]
  have := mul_pos h.θ_pos h.G_pos
  nlinarith

/-- **G3 (b).** `R_1 = θ·C / dt`. -/
theorem G3b (h : Hyp p) : R p 1 = p.θ * p.C / p.dt := by
  unfold R decay
  have hC := h.C_pos.ne'
  have hdt := h.dt_pos.ne'
  have hG := h.G_pos.ne'
  rw [pow_one, sub_sub_cancel]
  field_simp

/-- **G3 (c).** For every `N ≥ 1`: `R_{N+1} < R_N`. -/
theorem G3c (h : Hyp p) (N : ℕ) (hN : 1 ≤ N) : R p (N + 1) < R p N := by
  unfold R
  have hpos := one_sub_pow_pos h hN
  have hq : decay p ^ (N + 1) < decay p ^ N := by
    rw [pow_succ]
    exact mul_lt_of_lt_one_right (pow_pos (decay_pos h) N) (decay_lt_one h)
  exact div_lt_div_of_pos_left (mul_pos h.θ_pos h.G_pos) hpos (by linarith)

/-- **G3 (d).** `[Archimedean K]`: for every `ε > 0` there is `N₀` (taken `≥ 1`, inside the domain of `R_N`) such
that for every `N ≥ N₀`, `R_N < θ·G + ε`. -/
theorem G3d [Archimedean K] (h : Hyp p) (ε : K) (hε : 0 < ε) :
    ∃ N₀ : ℕ, 1 ≤ N₀ ∧ ∀ N, N₀ ≤ N → R p N < p.θ * p.G + ε := by
  have hθG := mul_pos h.θ_pos h.G_pos
  have hS : 0 < p.θ * p.G + ε := by linarith
  obtain ⟨N₁, hN₁⟩ := exists_pow_lt_of_lt_one (div_pos hε hS) (decay_lt_one h)
  refine ⟨N₁ + 1, by omega, fun N hN => ?_⟩
  have hq : decay p ^ N ≤ decay p ^ N₁ :=
    pow_le_pow_of_le_one (decay_pos h).le (decay_lt_one h).le (by omega)
  have hqN : decay p ^ N < ε / (p.θ * p.G + ε) := lt_of_le_of_lt hq hN₁
  rw [lt_div_iff₀ hS] at hqN
  unfold R
  rw [div_lt_iff₀ (one_sub_pow_pos h (by omega))]
  nlinarith

end Neuron.Window
