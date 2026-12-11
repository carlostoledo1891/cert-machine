import Neuron.Window.Red.Controls
set_option linter.unreachableTactic false
namespace Neuron.Window.Red
open Neuron.GLIF1 Neuron.Window
-- RC1
example : RC1Variant ℚ := by
    intro p h I N hN
    rw [G2b h I N, gt_iff_lt, div_lt_iff₀ (one_sub_pow_pos h hN)]

-- RC2
example : RC2Variant ℚ := by
    intro p h I N
    rw [G2b h I N, gt_iff_lt, div_lt_iff₀ (one_sub_pow_pos h hN)]

-- RC3
example : RC3Variant ℚ := by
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

-- RC4
example : RC4Variant ℚ := by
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

-- RC5i
example : RC5iVariant ℚ := by
    intro p h I K₀ hK N
    rw [count_eq_length, filter_range'_eq h I K₀ hK N, List.length_map, List.length_range]
    rfl

-- RC5ii
example : RC5iiVariant ℚ := by
    intro p h I K₀ hK N
    rw [count_eq_length, filter_range'_eq h I K₀ hK N, List.length_map, List.length_range]
    rfl

-- RC6
example : RC6Variant ℚ := by
    intro p h I N
    unfold sdk
    rw [sdkLoop_eq I N (N - 0) 0 0 [] rfl]
    · simp
    · show next p I (run p I 0) = _
      simp [run, next, not_lt.mpr h.θ_pos.le]

-- RC10
example : OldReading ℚ := by
    intro S R L U hS hL hU
    exact ⟨not_lt.mp (fun h => hL ((hS L).mpr h)), (hS U).mp hU⟩

end Neuron.Window.Red