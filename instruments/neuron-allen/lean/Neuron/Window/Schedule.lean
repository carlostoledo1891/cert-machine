import Neuron.Window.Threshold
import Mathlib.Order.Interval.Finset.Nat

set_option linter.unusedSectionVars false

/-!
# PREREG-3 Part A, items G4-G6: the spike schedule, the count in a window, the AllenSDK loop's indexing

corpus/neuron-allen/PREREG-3.md (sealed in commit 398881ce). The first spike step `K` is a hypothesis
`Spike K ∧ ∀ i < K, ¬ Spike i` (written `K₀` here, because `K` names the field), never a choice function.

* `count N = #{k : 1 ≤ k ≤ N ∧ Spike k}` is `((Finset.Icc 1 N).filter (Spike p I)).card` with classical
  decidability, as the PREREG writes it.
* `sdkLoop`/`sdk` transcribe the AllenSDK loop exactly as PREREG-3 ("The objects") states it: state `(t, v, S)`,
  start `(0, 0, [])`; while `t < N`: `v1 = step v`; if `θ < v1` then `(t + n + 1, 0, S ++ [t])` else
  `(t + 1, v1, S)`; at `t ≥ N` return `S`. Termination: `t` strictly increases (measure `N − t`). This is the shared
  statement translation the PREREG names (rule D4), challenged by red control RC6.
-/

namespace Neuron.Window

open Neuron.GLIF1

variable {K : Type*} [Field K] [LinearOrder K] [IsStrictOrderedRing K]

open Classical in
/-- `count N = #{k ∈ ℕ : 1 ≤ k ≤ N ∧ Spike k}` (classical decidability). -/
noncomputable def count (p : Params K) (I : K) (N : ℕ) : ℕ :=
  ((Finset.Icc 1 N).filter (Spike p I)).card

/-- The AllenSDK loop of PREREG-3, transcribed: one pass of `while t < N`. -/
def sdkLoop (p : Params K) (I : K) (N : ℕ) (t : ℕ) (v : K) (S : List ℕ) : List ℕ :=
  if h : t < N then
    let v1 := step p I v
    if p.θ < v1 then sdkLoop p I N (t + p.n + 1) 0 (S ++ [t])
    else sdkLoop p I N (t + 1) v1 S
  else S
termination_by N - t

/-- `sdk N`: the list the transcribed loop returns from `(0, 0, [])`. -/
def sdk (p : Params K) (I : K) (N : ℕ) : List ℕ := sdkLoop p I N 0 0 []

variable {p : Params K}

/-! ## G4 · the event schedule -/

/-- **G4 (a).** The first spike step is at least 1. -/
theorem G4a (h : Hyp p) (I : K) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) : 1 ≤ K₀ := by
  rcases Nat.eq_zero_or_pos K₀ with h0 | h0
  · exact absurd (h0 ▸ hK.1) (no_spike_zero h I)
  · exact h0

theorem spike_of_form (h : Hyp p) {I : K} {K₀ : ℕ} (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i)
    (m : ℕ) : Spike p I (K₀ + m * (p.n + K₀)) := by
  induction m with
  | zero => simpa using hK.1
  | succ m ih =>
    have := (isi_eq h ih hK).1
    have he : K₀ + (m + 1) * (p.n + K₀) = K₀ + m * (p.n + K₀) + p.n + K₀ := by ring
    rw [he]; exact this

/-- **G4 (b).** For every `k`: `Spike k ↔ ∃ m, k = K + m·(n + K)`; the period is `n + K`. -/
theorem G4b (h : Hyp p) (I : K) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) (k : ℕ) :
    Spike p I k ↔ ∃ m : ℕ, k = K₀ + m * (p.n + K₀) := by
  constructor
  · intro hs
    have hKk : K₀ ≤ k := by
      by_contra hlt
      exact hK.2 k (by omega) hs
    have hK1 := G4a h I K₀ hK
    have hPpos : 0 < p.n + K₀ := by omega
    obtain ⟨m, r, hdm, hr⟩ : ∃ m r, m * (p.n + K₀) + r = k - K₀ ∧ r < p.n + K₀ :=
      ⟨(k - K₀) / (p.n + K₀), (k - K₀) % (p.n + K₀),
        by rw [mul_comm]; exact Nat.div_add_mod _ _, Nat.mod_lt _ hPpos⟩
    have hj := spike_of_form h hK m
    refine ⟨m, ?_⟩
    rcases Nat.eq_zero_or_pos r with hr0 | hr0
    · omega
    · exfalso
      have hgap := (isi_eq h hj hK).2 k
      exact hgap (by omega) (by omega) hs
  · rintro ⟨m, rfl⟩
    exact spike_of_form h hK m

/-! ## The ordered list of spike steps in a window -/

/-- `M N = if N < K then 0 else 1 + (N − K)/(n + K)`, the closed form of G5(a). -/
def Mcount (n K₀ N : ℕ) : ℕ := if N < K₀ then 0 else 1 + (N - K₀) / (n + K₀)

theorem Mcount_succ_of (n K₀ N : ℕ) (hK1 : 1 ≤ K₀) (hm : ∃ m : ℕ, N + 1 = K₀ + m * (n + K₀)) :
    Mcount n K₀ (N + 1) = Mcount n K₀ N + 1 ∧ K₀ + Mcount n K₀ N * (n + K₀) = N + 1 := by
  obtain ⟨m, hm⟩ := hm
  unfold Mcount
  have hP : 0 < n + K₀ := by omega
  rcases m with _ | m
  · have hN : N < K₀ := by omega
    have hN1 : ¬ N + 1 < K₀ := by omega
    simp only [hN, hN1, ↓reduceIte]
    have : N + 1 - K₀ = 0 := by omega
    rw [this, Nat.zero_div]; omega
  · have hN : ¬ N < K₀ := by
      intro hlt
      have : (m + 1) * (n + K₀) ≥ n + K₀ := Nat.le_mul_of_pos_left _ (by omega)
      omega
    have hN1 : ¬ N + 1 < K₀ := by omega
    simp only [hN, hN1, ↓reduceIte]
    have e1 : N + 1 - K₀ = (m + 1) * (n + K₀) := by omega
    have e2 : (N - K₀) / (n + K₀) = m := by
      apply Nat.div_eq_of_lt_le
      · have : (m + 1) * (n + K₀) = m * (n + K₀) + (n + K₀) := by ring
        omega
      · have : (m + 1) * (n + K₀) = m * (n + K₀) + (n + K₀) := by ring
        omega
    rw [e1, Nat.mul_div_cancel _ hP, e2]
    constructor
    · omega
    · have : (1 + m) * (n + K₀) = (m + 1) * (n + K₀) := by ring
      omega

theorem Mcount_succ_of_not (n K₀ N : ℕ) (hK1 : 1 ≤ K₀) (hm : ¬ ∃ m : ℕ, N + 1 = K₀ + m * (n + K₀)) :
    Mcount n K₀ (N + 1) = Mcount n K₀ N := by
  unfold Mcount
  have hP : 0 < n + K₀ := by omega
  by_cases hN1 : N + 1 < K₀
  · have hN : N < K₀ := by omega
    simp [hN, hN1]
  · have hNK : N + 1 ≠ K₀ := fun he => hm ⟨0, by omega⟩
    have hN : ¬ N < K₀ := by omega
    simp only [hN, hN1, ↓reduceIte]
    have e1 : N + 1 - K₀ = (N - K₀) + 1 := by omega
    rw [e1, Nat.succ_div]
    have hnd : ¬ (n + K₀) ∣ (N - K₀) + 1 := by
      rintro ⟨m, hm'⟩
      exact hm ⟨m, by rw [mul_comm] at hm'; omega⟩
    simp [hnd]

open Classical in
/-- The spike steps in `1 … N`, in increasing order, are `K + m·(n + K)` for `m < M N`. -/
theorem filter_range'_eq (h : Hyp p) (I : K) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i)
    (N : ℕ) :
    (List.range' 1 N).filter (fun k => decide (Spike p I k)) =
      (List.range (Mcount p.n K₀ N)).map (fun m => K₀ + m * (p.n + K₀)) := by
  have hK1 := G4a h I K₀ hK
  induction N with
  | zero =>
    have : Mcount p.n K₀ 0 = 0 := by unfold Mcount; simp [show 0 < K₀ by omega]
    simp [this]
  | succ N ih =>
    rw [List.range'_concat, List.filter_append, ih]
    have e : 1 + 1 * N = N + 1 := by ring
    rw [e]
    by_cases hs : Spike p I (N + 1)
    · have hm := (G4b h I K₀ hK (N + 1)).mp hs
      obtain ⟨h1, h2⟩ := Mcount_succ_of p.n K₀ N hK1 hm
      rw [h1, List.range_succ, List.map_append]
      simp [hs, h2]
    · have hm : ¬ ∃ m : ℕ, N + 1 = K₀ + m * (p.n + K₀) := fun hm =>
        hs ((G4b h I K₀ hK (N + 1)).mpr hm)
      rw [Mcount_succ_of_not p.n K₀ N hK1 hm]
      simp [hs]

/-- `count` read through the list. -/
theorem count_eq_length (I : K) (N : ℕ) :
    count p I N = ((List.range' 1 N).filter (fun k => @decide (Spike p I k) (Classical.propDecidable _))).length := by
  unfold count
  rw [Nat.Icc_eq_range']
  have e : N + 1 - 1 = N := by omega
  simp only [e]
  rfl

/-! ## G5 · the spike count in a window -/

/-- **G5 (a).** For the first spike step `K` and every `N`: `count N = if N < K then 0 else 1 + (N − K)/(n + K)`. -/
theorem G5a (h : Hyp p) (I : K) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) (N : ℕ) :
    count p I N = if N < K₀ then 0 else 1 + (N - K₀) / (p.n + K₀) := by
  rw [count_eq_length, filter_range'_eq h I K₀ hK N, List.length_map, List.length_range]
  rfl

/-- **G5 (b).** If `I ≤ θ·G`: `count N = 0` for every `N`. -/
theorem G5b (h : Hyp p) (I : K) (hI : I ≤ p.θ * p.G) (N : ℕ) : count p I N = 0 := by
  classical
  unfold count
  rw [Finset.card_eq_zero, Finset.filter_eq_empty_iff]
  intro k hk hs
  exact G2d h I hI N ⟨k, (Finset.mem_Icc.mp hk).2, hs⟩

/-- **G5 (c).** For every `N ≥ 1`: `1 ≤ count N ↔ I > R_N`. -/
theorem G5c (h : Hyp p) (I : K) (N : ℕ) (hN : 1 ≤ N) : 1 ≤ count p I N ↔ I > R p N := by
  unfold R
  rw [← G2a h I N hN]
  classical
  unfold count
  rw [Nat.one_le_iff_ne_zero, Ne, Finset.card_eq_zero, ← Ne, ← Finset.nonempty_iff_ne_empty]
  constructor
  · rintro ⟨k, hk⟩
    rw [Finset.mem_filter, Finset.mem_Icc] at hk
    exact ⟨k, hk.1.2, hk.2⟩
  · rintro ⟨k, hkN, hs⟩
    have hk1 : 1 ≤ k := by
      rcases Nat.eq_zero_or_pos k with rfl | hk
      · exact absurd hs (no_spike_zero h I)
      · exact hk
    exact ⟨k, Finset.mem_filter.mpr ⟨Finset.mem_Icc.mpr ⟨hk1, hkN⟩, hs⟩⟩

open Classical in
/-- **G5 (d).** For every `N`: `#{k : k ≤ N ∧ Spike k} = count N` (from step 0 or from step 1, the same). -/
theorem G5d (h : Hyp p) (I : K) (N : ℕ) :
    ((Finset.Iic N).filter (Spike p I)).card = count p I N := by
  unfold count
  congr 1
  ext k
  simp only [Finset.mem_filter, Finset.mem_Iic, Finset.mem_Icc]
  constructor
  · rintro ⟨hkN, hs⟩
    have hk1 : 1 ≤ k := by
      rcases Nat.eq_zero_or_pos k with rfl | hk
      · exact absurd hs (no_spike_zero h I)
      · exact hk
    exact ⟨⟨hk1, hkN⟩, hs⟩
  · rintro ⟨⟨-, hkN⟩, hs⟩
    exact ⟨hkN, hs⟩

/-! ## G6 · the count against the AllenSDK loop's indexing -/

theorem filter_skip {P : ℕ → Bool} :
    ∀ (j a len : ℕ), (∀ k, a ≤ k → k < a + j → P k = false) →
      (List.range' a len).filter P = (List.range' (a + j) (len - j)).filter P := by
  intro j
  induction j with
  | zero => intro a len _; simp
  | succ j ih =>
    intro a len hP
    rcases len with _ | len
    · simp
    · rw [List.range'_succ, List.filter_cons_of_neg (by simp [hP a le_rfl (by omega)])]
      rw [ih (a + 1) len (fun k hk1 hk2 => hP k (by omega) (by omega))]
      congr 2 <;> omega

open Classical in
/-- The loop invariant: if `run (t+1) = (step v, 0)`, the loop from `(t, v, S)` returns `S` followed by the
spike steps in `t+1 … N`, each shifted down by one. -/
theorem sdkLoop_eq (I : K) (N : ℕ) :
    ∀ d t (v : K) (S : List ℕ), N - t = d → run p I (t + 1) = (step p I v, 0) →
      sdkLoop p I N t v S =
        S ++ ((List.range' (t + 1) (N - t)).filter (fun k => decide (Spike p I k))).map (· - 1) := by
  intro d
  induction d using Nat.strong_induction_on with
  | _ d ih =>
    intro t v S hd hrun
    rw [sdkLoop]
    by_cases ht : t < N
    · simp only [ht, ↓reduceDIte]
      have hlen : N - t = (N - t - 1) + 1 := by omega
      rw [hlen, List.range'_succ]
      have hspk : Spike p I (t + 1) ↔ p.θ < step p I v := by
        simp [Spike, hrun]
      by_cases hθ : p.θ < step p I v
      · simp only [hθ, ↓reduceIte]
        have hs : Spike p I (t + 1) := hspk.mpr hθ
        rw [List.filter_cons_of_pos (by simp [hs])]
        rw [ih (N - (t + p.n + 1)) (by omega) (t + p.n + 1) 0 (S ++ [t]) rfl]
        · rw [filter_skip p.n (t + 1 + 1) (N - t - 1)]
          · have e1 : t + 1 + 1 + p.n = t + p.n + 1 + 1 := by omega
            have e2 : N - t - 1 - p.n = N - (t + p.n + 1) := by omega
            rw [e1, e2]
            simp only [List.map_cons, List.append_assoc, List.cons_append, List.nil_append,
              Nat.add_sub_cancel]
          · intro k hk1 hk2
            have := after_spike hs (k - (t + 1)) (by omega) (by omega)
            have e : t + 1 + (k - (t + 1)) = k := by omega
            rw [e] at this
            simp [Spike, this]
            omega
        · have := run_after_reset hs
          rw [show t + p.n + 1 + 1 = t + 1 + p.n + 1 by omega]
          exact this
      · simp only [hθ, ↓reduceIte]
        have hs : ¬ Spike p I (t + 1) := fun hs => hθ (hspk.mp hs)
        rw [List.filter_cons_of_neg (by simp [hs])]
        rw [ih (N - (t + 1)) (by omega) (t + 1) (step p I v) S rfl]
        · rw [show N - t - 1 = N - (t + 1) by omega]
        · show next p I (run p I (t + 1)) = _
          rw [hrun]
          simp [next, hθ]
    · simp only [ht, ↓reduceDIte]
      have : N - t = 0 := by omega
      simp [this]

open Classical in
/-- **G6 (a).** `sdk N` is the list, in increasing order, of `k − 1` for the `k` with `1 ≤ k ≤ N` and `Spike k`. -/
theorem G6a (h : Hyp p) (I : K) (N : ℕ) :
    sdk p I N = ((List.range' 1 N).filter (fun k => decide (Spike p I k))).map (· - 1) := by
  unfold sdk
  rw [sdkLoop_eq I N (N - 0) 0 0 [] rfl]
  · simp
  · show next p I (run p I 0) = _
    simp [run, next, not_lt.mpr h.θ_pos.le]

/-- **G6 (b).** `length (sdk N) = count N`. -/
theorem G6b (h : Hyp p) (I : K) (N : ℕ) : (sdk p I N).length = count p I N := by
  rw [G6a h I N, List.length_map, count_eq_length]

/-- **G6 (c).** For the first spike step `K`, the `m`-th recorded index (from 0) is `K − 1 + m·(n + K)` whenever
`K + m·(n + K) ≤ N`. -/
theorem G6c (h : Hyp p) (I : K) (K₀ : ℕ) (hK : Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) (N m : ℕ)
    (hm : K₀ + m * (p.n + K₀) ≤ N) :
    (sdk p I N)[m]? = some (K₀ - 1 + m * (p.n + K₀)) := by
  have hK1 := G4a h I K₀ hK
  rw [G6a h I N, filter_range'_eq h I K₀ hK N, List.map_map]
  have hlt : m < Mcount p.n K₀ N := by
    unfold Mcount
    have hN : ¬ N < K₀ := by omega
    simp only [hN, ↓reduceIte]
    have : m ≤ (N - K₀) / (p.n + K₀) := (Nat.le_div_iff_mul_le (by omega)).mpr (by omega)
    omega
  rw [List.getElem?_map, List.getElem?_range hlt]
  simp only [Option.map_some, Function.comp_apply]
  congr 1
  omega

end Neuron.Window
