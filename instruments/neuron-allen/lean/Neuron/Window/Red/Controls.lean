import Neuron.Window.Instances
import Mathlib.Tactic.IntervalCases

set_option linter.unusedSectionVars false
-- Inside `fail_if_success` the item's script stops at its first failing step; the steps after it are never run,
-- which this linter would report (and the library's warningAsError would turn into a build error).
set_option linter.unreachableTactic false

/-!
# Red controls of PREREG-3 Part A (rule I9), Lean side: RC1-RC6 and RC10

corpus/neuron-allen/PREREG-3.md, "Red controls". "Fires" means: the variant, with the true item's proof unchanged,
fails to build (here: the item's proof script, run on the variant inside `fail_if_success`, fails, so this file
builds only if it fails), and the variant's negation is proved at the stated witness. Each variant is stated over an
ordered field, as the item is; its negation is proved at `ℚ` with the toy parameters of HAND-CALC.md:
`C = 1`, `G = 1/2`, `dt = 1`, `θ = 1` (`q = 1/2`), `n` as the control states.

RC7 (a `sorry` is refused by the axiom checker) is `Neuron/Window/Red/Sorry.lean` with check3/run3.sh; RC8 (a
tampered export is refused by nanoda and con-leche) is check3/tamper3.py with run3.sh; RC9 was dropped with G9.
-/

namespace Neuron.Window.Red

open Neuron.GLIF1 Neuron.Window

/-- The toy parameters of HAND-CALC.md: `C = 1`, `G = 1/2`, `dt = 1`, `θ = 1`, and `n`. -/
def toy (n : ℕ) : Params ℚ := ⟨1, 1 / 2, 1, 1, n⟩

theorem toy_hyp (n : ℕ) : Hyp (toy n) where
  C_pos := by norm_num [toy]
  G_pos := by norm_num [toy]
  dt_pos := by norm_num [toy]
  θ_pos := by norm_num [toy]
  stable := by constructor <;> norm_num [toy]

/-! ### The runs used as witnesses, computed step by step -/

theorem ex1_run1 : run (toy 2) (3 / 4) 1 = (3 / 4, 0) := by norm_num [run, next, step, toy]
theorem ex1_run2 : run (toy 2) (3 / 4) 2 = (9 / 8, 0) := by rw [run, ex1_run1]; norm_num [next, step, toy]
theorem ex1_run3 : run (toy 2) (3 / 4) 3 = (0, 2) := by rw [run, ex1_run2]; norm_num [next, step, toy]
theorem ex1_run4 : run (toy 2) (3 / 4) 4 = (0, 1) := by rw [run, ex1_run3]; norm_num [next, step, toy]
theorem ex1_run5 : run (toy 2) (3 / 4) 5 = (3 / 4, 0) := by rw [run, ex1_run4]; norm_num [next, step, toy]
theorem ex1_run6 : run (toy 2) (3 / 4) 6 = (9 / 8, 0) := by rw [run, ex1_run5]; norm_num [next, step, toy]

theorem ex1_s0 : ¬ Spike (toy 2) (3 / 4) 0 := by norm_num [Spike, run, toy]
theorem ex1_s1 : ¬ Spike (toy 2) (3 / 4) 1 := by rw [Spike, ex1_run1]; norm_num [toy]
theorem ex1_s2 : Spike (toy 2) (3 / 4) 2 := by rw [Spike, ex1_run2]; norm_num [toy]
theorem ex1_s3 : ¬ Spike (toy 2) (3 / 4) 3 := by rw [Spike, ex1_run3]; norm_num
theorem ex1_s4 : ¬ Spike (toy 2) (3 / 4) 4 := by rw [Spike, ex1_run4]; norm_num
theorem ex1_s5 : ¬ Spike (toy 2) (3 / 4) 5 := by rw [Spike, ex1_run5]; norm_num [toy]
theorem ex1_s6 : Spike (toy 2) (3 / 4) 6 := by rw [Spike, ex1_run6]; norm_num [toy]

/-- In Example 1 (`n = 2`, `I = 3/4`) the first spike step is `K = 2`. -/
theorem ex1_first : Spike (toy 2) (3 / 4) 2 ∧ ∀ i < 2, ¬ Spike (toy 2) (3 / 4) i := by
  refine ⟨ex1_s2, fun i hi => ?_⟩
  interval_cases i
  · exact ex1_s0
  · exact ex1_s1

/-! ## RC1 · `≥` in the window iff -/

/-- RC1: G2(a) with `I ≥ θG/(1−q^N)`. -/
def RC1Variant (F : Type*) [Field F] [LinearOrder F] [IsStrictOrderedRing F] : Prop :=
  ∀ (p : Params F), Hyp p → ∀ (I : F) (N : ℕ), 1 ≤ N →
    ((∃ k, k ≤ N ∧ Spike p I k) ↔ I ≥ p.θ * p.G / (1 - decay p ^ N))

/-- RC1: G2(a)'s proof script, run on the variant, fails. -/
theorem RC1_script_fails : True := by
  fail_if_success
    have _h : RC1Variant ℚ := by
      intro p h I N hN
      rw [G2b h I N, gt_iff_lt, div_lt_iff₀ (one_sub_pow_pos h hN)]
  trivial

/-- RC1 fired: at `n = 2`, `I = 2/3 = R_2`, `N = 2` there is no spike by step 2 (`V_2 = 1 = θ`). -/
theorem RC1_false : ¬ RC1Variant ℚ := by
  intro hv
  have hr1 : run (toy 2) (2 / 3) 1 = (2 / 3, 0) := by norm_num [run, next, step, toy]
  have hr2 : run (toy 2) (2 / 3) 2 = (1, 0) := by rw [run, hr1]; norm_num [next, step, toy]
  have hspike := (hv (toy 2) (toy_hyp 2) (2 / 3) 2 (by norm_num)).mpr (by norm_num [toy, decay])
  obtain ⟨k, hk, hs⟩ := hspike
  interval_cases k
  · exact absurd hs (by norm_num [Spike, run, toy])
  · exact absurd hs (by rw [Spike, hr1]; norm_num [toy])
  · exact absurd hs (by rw [Spike, hr2]; norm_num [toy])

/-! ## RC2 · `N = 0` in the division form -/

/-- RC2: G2(a) without `1 ≤ N`. -/
def RC2Variant (F : Type*) [Field F] [LinearOrder F] [IsStrictOrderedRing F] : Prop :=
  ∀ (p : Params F), Hyp p → ∀ (I : F) (N : ℕ),
    ((∃ k, k ≤ N ∧ Spike p I k) ↔ I > p.θ * p.G / (1 - decay p ^ N))

/-- RC2: G2(a)'s proof script, run on the variant, fails. -/
theorem RC2_script_fails : True := by
  fail_if_success
    have _h : RC2Variant ℚ := by
      intro p h I N
      rw [G2b h I N, gt_iff_lt, div_lt_iff₀ (one_sub_pow_pos h hN)]
  trivial

/-- RC2 fired: at `n = 2`, `I = 1`, `N = 0`, Lean's `x / 0 = 0` makes the right side `1 > 0`; the left side is
false. -/
theorem RC2_false : ¬ RC2Variant ℚ := by
  intro hv
  have := (hv (toy 2) (toy_hyp 2) 1 0).mpr (by norm_num [toy, decay])
  obtain ⟨k, hk, hs⟩ := this
  obtain rfl : k = 0 := by omega
  exact absurd hs (by norm_num [Spike, run, toy])

/-! ## RC3, RC4 · the period `p + 1`, `p − 1` -/

/-- G4(b) with the period `n + K + d` in place of `n + K` (`d = 1`: RC3); and with `n + K − 1` (RC4). -/
def RC3Variant (F : Type*) [Field F] [LinearOrder F] [IsStrictOrderedRing F] : Prop :=
  ∀ (p : Params F), Hyp p → ∀ (I : F) (K₀ : ℕ), (Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) →
    ∀ k, (Spike p I k ↔ ∃ m : ℕ, k = K₀ + m * (p.n + K₀ + 1))

def RC4Variant (F : Type*) [Field F] [LinearOrder F] [IsStrictOrderedRing F] : Prop :=
  ∀ (p : Params F), Hyp p → ∀ (I : F) (K₀ : ℕ), (Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) →
    ∀ k, (Spike p I k ↔ ∃ m : ℕ, k = K₀ + m * (p.n + K₀ - 1))

/-- RC3: G4(b)'s proof script, run on the variant, fails. -/
theorem RC3_script_fails : True := by
  fail_if_success
    have _h : RC3Variant ℚ := by
      intro p h I K₀ hK k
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
  trivial

/-- RC4: G4(b)'s proof script, run on the variant, fails. -/
theorem RC4_script_fails : True := by
  fail_if_success
    have _h : RC4Variant ℚ := by
      intro p h I K₀ hK k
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
  trivial

/-- RC3 fired: `n = 2`, `I = 3/4` (`K = 2`): `Spike 6`, and `6` is not `2 + 5m`. -/
theorem RC3_false : ¬ RC3Variant ℚ := by
  intro hv
  obtain ⟨m, hm⟩ := (hv (toy 2) (toy_hyp 2) (3 / 4) 2 ex1_first 6).mp ex1_s6
  simp only [toy] at hm
  omega

/-- RC4 fired: same witness: `5 = 2 + 3·1`, and `¬ Spike 5`. -/
theorem RC4_false : ¬ RC4Variant ℚ := by
  intro hv
  exact ex1_s5 ((hv (toy 2) (toy_hyp 2) (3 / 4) 2 ex1_first 5).mpr ⟨1, by simp [toy]⟩)

/-! ## RC5 · the count ±1 -/

/-- RC5 (i): G5(a) with `(N − K)/(n + K + 1)`. -/
def RC5iVariant (F : Type*) [Field F] [LinearOrder F] [IsStrictOrderedRing F] : Prop :=
  ∀ (p : Params F), Hyp p → ∀ (I : F) (K₀ : ℕ), (Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) →
    ∀ N, count p I N = if N < K₀ then 0 else 1 + (N - K₀) / (p.n + K₀ + 1)

/-- RC5 (ii): the window shifted by one, `if N − 1 < K then 0 else 1 + (N − 1 − K)/(n + K)`. -/
def RC5iiVariant (F : Type*) [Field F] [LinearOrder F] [IsStrictOrderedRing F] : Prop :=
  ∀ (p : Params F), Hyp p → ∀ (I : F) (K₀ : ℕ), (Spike p I K₀ ∧ ∀ i < K₀, ¬ Spike p I i) →
    ∀ N, count p I N = if N - 1 < K₀ then 0 else 1 + (N - 1 - K₀) / (p.n + K₀)

theorem RC5i_script_fails : True := by
  fail_if_success
    have _h : RC5iVariant ℚ := by
      intro p h I K₀ hK N
      rw [count_eq_length, filter_range'_eq h I K₀ hK N, List.length_map, List.length_range]
      rfl
  trivial

theorem RC5ii_script_fails : True := by
  fail_if_success
    have _h : RC5iiVariant ℚ := by
      intro p h I K₀ hK N
      rw [count_eq_length, filter_range'_eq h I K₀ hK N, List.length_map, List.length_range]
      rfl
  trivial

open Classical in
/-- The spike steps of Example 1 in `1 … 6` are `{2, 6}`, computed from the run (not from G5). -/
theorem ex1_filter6 : (Finset.Icc 1 6).filter (Spike (toy 2) (3 / 4)) = {2, 6} := by
  ext k
  simp only [Finset.mem_filter, Finset.mem_Icc, Finset.mem_insert, Finset.mem_singleton]
  constructor
  · rintro ⟨⟨h1, h6⟩, hs⟩
    interval_cases k
    · exact absurd hs ex1_s1
    · left; rfl
    · exact absurd hs ex1_s3
    · exact absurd hs ex1_s4
    · exact absurd hs ex1_s5
    · right; rfl
  · rintro (rfl | rfl)
    · exact ⟨by norm_num, ex1_s2⟩
    · exact ⟨by norm_num, ex1_s6⟩

open Classical in
theorem ex1_filter2 : (Finset.Icc 1 2).filter (Spike (toy 2) (3 / 4)) = {2} := by
  ext k
  simp only [Finset.mem_filter, Finset.mem_Icc, Finset.mem_singleton]
  constructor
  · rintro ⟨⟨h1, h2⟩, hs⟩
    interval_cases k
    · exact absurd hs ex1_s1
    · rfl
  · rintro rfl
    exact ⟨by norm_num, ex1_s2⟩

theorem ex1_count6 : count (toy 2) (3 / 4) 6 = 2 := by
  unfold count; rw [ex1_filter6]; rfl

theorem ex1_count2 : count (toy 2) (3 / 4) 2 = 1 := by
  unfold count; rw [ex1_filter2]; rfl

/-- RC5 (i) fired: at `N = 6` the count is 2, the variant gives `1 + 4/5 = 1`. -/
theorem RC5i_false : ¬ RC5iVariant ℚ := by
  intro hv
  have := hv (toy 2) (toy_hyp 2) (3 / 4) 2 ex1_first 6
  rw [ex1_count6] at this
  simp [toy] at this

/-- RC5 (ii) fired: at `N = 2` the count is 1, the shifted window gives 0. -/
theorem RC5ii_false : ¬ RC5iiVariant ℚ := by
  intro hv
  have := hv (toy 2) (toy_hyp 2) (3 / 4) 2 ex1_first 2
  rw [ex1_count2] at this
  simp at this

/-! ## RC6 · the SDK skip mis-read -/

/-- The loop with `t + n` in place of `t + n + 1` (the mis-read skip). With `n = 0` this loop need not terminate
(`t` does not move after a spike), so the Lean transcription carries a fuel: at most `N` passes. For `n ≥ 1` the
mis-read loop's `t` still grows by at least 1 per pass from 0, so `N` passes are all it can make before `t ≥ N`, and
the fuel never cuts it; the witness below has `n = 2`. -/
def sdkLoopBad {F : Type*} [Field F] [LinearOrder F] [IsStrictOrderedRing F]
    (p : Params F) (I : F) (N : ℕ) : ℕ → ℕ → F → List ℕ → List ℕ
  | 0, _, _, S => S
  | fuel + 1, t, v, S =>
    if t < N then
      let v1 := step p I v
      if p.θ < v1 then sdkLoopBad p I N fuel (t + p.n) 0 (S ++ [t])
      else sdkLoopBad p I N fuel (t + 1) v1 S
    else S

/-- `sdk` for the mis-read loop. -/
def sdkBad {F : Type*} [Field F] [LinearOrder F] [IsStrictOrderedRing F] (p : Params F) (I : F) (N : ℕ) :
    List ℕ := sdkLoopBad p I N N 0 0 []

open Classical in
/-- RC6: G6(a) for the mis-read loop. -/
def RC6Variant (F : Type*) [Field F] [LinearOrder F] [IsStrictOrderedRing F] : Prop :=
  ∀ (p : Params F), Hyp p → ∀ (I : F) (N : ℕ),
    sdkBad p I N = ((List.range' 1 N).filter (fun k => decide (Spike p I k))).map (· - 1)

/-- RC6: G6(a)'s proof script, run on the variant, fails. -/
theorem RC6_script_fails : True := by
  fail_if_success
    have _h : RC6Variant ℚ := by
      intro p h I N
      unfold sdk
      rw [sdkLoop_eq I N (N - 0) 0 0 [] rfl]
      · simp
      · show next p I (run p I 0) = _
        simp [run, next, not_lt.mpr h.θ_pos.le]
  trivial

/-- The mis-read loop on Example 1 at `N = 6` returns `[1, 4]` (HAND-CALC.md section 5). -/
theorem ex1_sdkBad6 : sdkBad (toy 2) (3 / 4) 6 = [1, 4] := by
  unfold sdkBad
  simp only [sdkLoopBad]
  norm_num [step, toy]

/-- The true loop on Example 1 at `N = 6` returns `[1, 5]`, computed by running it (not from G6). -/
theorem ex1_sdk6 : sdk (toy 2) (3 / 4) 6 = [1, 5] := by
  unfold sdk
  rw [sdkLoop]; norm_num [step, toy]
  rw [sdkLoop]; norm_num [step, toy]
  rw [sdkLoop]; norm_num [step, toy]
  rw [sdkLoop]; norm_num [step, toy]
  rw [sdkLoop]; norm_num

open Classical in
/-- The run's spike steps in `1 … 6`, shifted down by one: `[1, 5]`, from the run. -/
theorem ex1_list6 :
    ((List.range' 1 6).filter (fun k => decide (Spike (toy 2) (3 / 4) k))).map (· - 1) = [1, 5] := by
  simp [List.range', ex1_s1, ex1_s2, ex1_s3, ex1_s4, ex1_s5, ex1_s6]

/-- RC6 fired: at `n = 2`, `I = 3/4`, `N = 6` the mis-read loop returns `[1, 4]`, the run gives `[1, 5]`. -/
theorem RC6_false : ¬ RC6Variant ℚ := by
  intro hv
  have := hv (toy 2) (toy_hyp 2) (3 / 4) 6
  rw [ex1_sdkBad6, ex1_list6] at this
  simp at this

/-! ## RC10 · the old convention is not the theorem -/

/-- RC10: G7(a)'s proof, run on the old reading's conclusion `L < R ∧ R ≤ U`, fails. -/
theorem RC10_script_fails : True := by
  fail_if_success
    have _h : OldReading ℚ := by
      intro S R L U hS hL hU
      exact ⟨not_lt.mp (fun h => hL ((hS L).mpr h)), (hS U).mp hU⟩
  trivial

/-- RC10 fired: G8(d), the old reading's negation at `S x :⇔ 0 < x`, `R = L = 0`, `U = 1`. -/
theorem RC10_false : ¬ OldReading ℚ := G8d

end Neuron.Window.Red
