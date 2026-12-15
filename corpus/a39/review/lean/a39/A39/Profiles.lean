import A39.Local
open Finset
namespace A39

variable {X : Book 22}

theorem budget (h : Good X) :
    deficiency X = excess X + 2 ∧ deficiency X ≤ 5 ∧
    (∑ c, gap (size X c) ^ 2) ≤ 8 := by
  have h1 := deficiency_eq h
  have h2 := deviation X
  have h3 := bound' h
  rw [← square_eq] at h3
  have h4 := square_le h
  omega

theorem nonempty_block (h : Good X) (c : Coord) : 2 ≤ size X c := by
  have e : gap (size X c) ^ 2 ≤ 8 :=
    (single_le_sum (f := fun d => gap (size X d) ^ 2)
      (fun _ _ => Nat.zero_le _) (mem_univ c)).trans (budget h).2.2
  by_contra! k
  have q : size X c = 0 ∨ size X c = 1 := by omega
  rcases q with q | q <;> simp [q,gap] at e

theorem low_count (X : Book 22) : #(low X) ≤ deficiency X ∧
    (#(low X) = deficiency X → ∀ c ∈ low X, size X c = 3) := by
  have a : #(low X) = ∑ c, if size X c < 4 then 1 else 0 := by simp [sum_boole,low]
  have b : ∀ c ∈ (univ : Finset Coord), (if size X c < 4 then 1 else 0) ≤ 4 - size X c :=
    fun c _ => by split <;> omega
  rw [a]
  refine ⟨sum_le_sum b, fun e c hc => ?_⟩
  have he := (sum_eq_sum_iff_of_le b).mp e c (mem_univ _)
  rw [ite_eq_left (low_iff.mp hc)] at he
  omega

theorem high_count (X : Book 22) (h5 : ∀ c ∈ high X, size X c = 5) :
    #(high X) = excess X := by
  have a : #(high X) = ∑ c, if 4 < size X c then 1 else 0 := by simp [sum_boole,high]
  rw [a]
  apply sum_congr rfl
  intro c _
  split
  · rw [h5 c (high_iff.mpr (by assumption))]
  · omega

/-- The prism profile includes the disjointness of the two exceptional blocks. -/
structure TwoTriples (X : Book 22) : Prop where
  words : Good X
  maxSize : ∀ c, size X c ≤ 4
  count : #(low X) = 2
  triple : ∀ c ∈ low X, size X c = 3
  separate : ∀ a ∈ low X, ∀ b ∈ low X, a ≠ b → ∀ i, X i a → X i b ≠ true

/-- Saturation is coverage of every pair of distinct words. -/
structure ThreeFives (X : Book 22) : Prop where
  words : Good X
  lows : #(low X) = 5
  triple : ∀ c ∈ low X, size X c = 3
  highs : #(high X) = 3
  five : ∀ c ∈ high X, size X c = 5
  full : ∀ i j, i ≠ j → meet (X i) (X j) = 1

theorem small_case (h : Good X) (hmax : ∀ c, size X c ≤ 4) : TwoTriples X := by
  have z : excess X = 0 := by
    unfold excess
    exact sum_eq_zero fun c _ => Nat.sub_eq_zero_of_le (hmax c)
  have d : deficiency X = 2 := by rw [(budget h).1,z]
  have ex : ∃ a, a ∈ low X := by
    by_contra! hh
    have : deficiency X = 0 :=
      sum_eq_zero (fun c _ => Nat.sub_eq_zero_of_le
        (le_of_not_gt fun hs => hh c (low_iff.mpr hs)))
    omega
  obtain ⟨a,ha⟩ := ex
  obtain ⟨i,hi⟩ := card_pos.mp (show 0 < #(block X a) by
    rw [size_block]; have := nonempty_block h a; omega)
  obtain ⟨b,hb,hb'⟩ := miss_small h hmax ha (block_iff.mp hi)
  have ne : a ≠ b := fun e => hb' (e ▸ block_iff.mp hi)
  have ge := one_lt_card.mpr ⟨a,ha,b,hb,ne⟩
  have le := (low_count X).1
  have cnt : #(low X) = 2 := by omega
  refine ⟨h,hmax,cnt,(low_count X).2 (by omega),?_⟩
  intro c hc f hf hne j hj hk
  obtain ⟨g,hg,hg'⟩ := miss_small h hmax hc hj
  have eq : ({c,f} : Finset Coord) = low X := by
    apply eq_of_subset_of_card_le
    · simp [insert_subset_iff,hc,hf]
    · simp [cnt,hne]
  rw [← eq] at hg
  simp at hg
  rcases hg with rfl | rfl
  · exact hg' hj
  · exact hg' hk

theorem big_case (h : Good X) {a : Coord} (ha : a ∈ high X) : ThreeFives X := by
  have ⟨e,b,f⟩ := budget h
  have k := (low_count X).1
  have hl := high_needs_low h ha
  have hh := high_iff.mp ha
  have cnt : #(low X) = 5 := by omega
  have h5 : ∀ c ∈ high X, size X c = 5 := by
    intro c hc
    have := high_needs_low h hc
    have := high_iff.mp hc
    omega
  refine ⟨h,cnt,(low_count X).2 (by omega), (high_count X h5).trans (by omega),h5,?_⟩
  have g := deviation X
  have t := bound' h
  have tot : (∑ i, load X i) = ∑ _ : P, (28 : ℕ) := by
    have z : ∑ _ : P, (28 : ℕ) = 616 := by simp
    omega
  have hfull := (sum_eq_sum_iff_of_le (fun i _ => load_le h i)).mp tot
  intro i j hij
  simpa [cap,hij] using (full_iff h i).mp (hfull i (mem_univ _)) j

theorem profiles (h : Good X) : TwoTriples X ∨ ThreeFives X := by
  by_cases hv : ∀ c, size X c ≤ 4
  · exact .inl (small_case h hv)
  · obtain ⟨c,hc⟩ := not_forall.mp hv
    exact .inr (big_case h (high_iff.mpr (lt_of_not_ge hc)))

end A39
