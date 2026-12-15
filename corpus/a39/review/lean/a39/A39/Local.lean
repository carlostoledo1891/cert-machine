import A39.Counting
open Finset
namespace A39
abbrev P := Fin 22
variable {X : Book 22}
@[simp] theorem low_iff {c : Coord} : c ∈ low X ↔ size X c < 4 := by simp [low]
@[simp] theorem high_iff {c : Coord} : c ∈ high X ↔ 4 < size X c := by simp [high]
@[simp] theorem block_iff {i : P} {c : Coord} : i ∈ block X c ↔ X i c := by simp [block]

theorem linear (h : Good X) {i j : P} (ne : i ≠ j) {a b : Coord}
    (hi : X i a) (hj : X j a) (hi' : X i b) (hj' : X j b) : a = b := by
  have k := ((packing X).mp h).2 i j ne
  simp only [meet,sum_boole,Nat.cast_id] at k
  apply card_le_one.mp k <;> simp [hi,hj,hi',hj']

theorem shared {i j : P} {c : Coord} (hai : X i c) (haj : X j c) :
    1 ≤ meet (X i) (X j) := by
  simp only [meet,sum_boole,Nat.cast_id]
  exact card_pos.mpr ⟨c, by simp [hai,haj]⟩

theorem low_weight (h : Good X) (i : P)
    (hn : ∀ c ∈ low X, X i c ≠ true) :
    load X i = 28 ∧ ∀ c ∈ high X, X i c ≠ true := by
  have hl : ∀ c ∈ (univ : Finset Coord),
      (if X i c then 4 else 0) ≤ (if X i c then size X c else 0) := by
    intro c _
    split
    · exact le_of_not_gt fun he => hn c (low_iff.mpr he) (by assumption)
    · exact le_rfl
  have e : (∑ c, if X i c then 4 else 0) = 28 := by
    have he := h.1 i
    simp only [wt,sum_boole,Nat.cast_id] at he
    rw [← sum_filter,sum_const_nat (m := 4) (fun _ _ => rfl),he]
  have eq := le_antisymm (sum_le_sum hl) (show load X i ≤ _ by rw [e]; exact load_le h i)
  refine ⟨eq.symm.trans e, fun c hc hi => ?_⟩
  have ht := (sum_eq_sum_iff_of_le hl).mp eq c (mem_univ _)
  simp [hi] at ht
  exact (ne_of_lt (high_iff.mp hc)) ht

theorem high_needs_low (h : Good X) {c : Coord} (hc : c ∈ high X) :
    size X c ≤ #(low X) := by
  have existsSmall : ∀ i : P, ∃ d, X i c → d ∈ low X ∧ X i d := by
    intro i
    by_cases hi : X i c = true
    · by_contra! he
      exact (low_weight h i (fun d hd => (he d).2 hd)).2 c hc hi
    · exact ⟨c, fun k => False.elim (hi k)⟩
  choose f hf using existsSmall
  rw [← size_block]
  apply card_le_card_of_injOn f
  · exact fun i hi => (hf i (block_iff.mp hi)).1
  · intro i hi j hj he
    by_contra hne
    have e := linear h hne (block_iff.mp hi) (block_iff.mp hj)
      (hf i (block_iff.mp hi)).2 (he.symm ▸ (hf j (block_iff.mp hj)).2 : X j (f i))
    have hl := low_iff.mp (hf i (block_iff.mp hi)).1
    have hh := high_iff.mp hc
    rw [e] at hh
    omega

theorem deficit_pair (h : Good X) (i : P) (ns : load X i ≠ 28) :
    ∃ j, meet (X i) (X j) = 0 ∧ i ≠ j ∧ load X j ≠ 28 := by
  have hn : ¬∀ j, meet (X i) (X j) = cap i j := fun e => ns ((full_iff h i).mpr e)
  obtain ⟨j,hj⟩ := not_forall.mp hn
  have ne : i ≠ j := by
    intro e
    subst j
    apply hj
    simpa [cap,meet,wt] using h.1 i
  have hu := capacity h i j
  have he : meet (X i) (X j) = 0 := by simp [cap,ne] at hu hj; omega
  refine ⟨j,he,ne, fun hj' => ?_⟩
  have eq := (full_iff h j).mp hj' i
  rw [meet_symm,he] at eq
  simp [cap,Ne.symm ne] at eq

theorem miss_small (h : Good X) (hmax : ∀ c, size X c ≤ 4)
    {i : P} {a : Coord} (ha : a ∈ low X) (hi : X i a) :
    ∃ b ∈ low X, X i b ≠ true := by
  have hlt : load X i < 28 := by
    have ht : (∑ c, if X i c then 4 else 0) = 28 := by
      have he := h.1 i
      simp only [wt,sum_boole,Nat.cast_id] at he
      rw [← sum_filter,sum_const_nat (m := 4) (fun _ _ => rfl),he]
    rw [← ht]
    apply sum_lt_sum
    · intro c _
      split
      · exact hmax c
      · exact le_rfl
    · exact ⟨a,mem_univ a, by simpa [hi] using low_iff.mp ha⟩
  obtain ⟨j,hj,_,hj'⟩ := deficit_pair h i hlt.ne
  by_contra! hh
  apply hj'
  apply (low_weight h j _).1
  intro b hb hjb
  have := shared (hh b hb) hjb
  omega
end A39
