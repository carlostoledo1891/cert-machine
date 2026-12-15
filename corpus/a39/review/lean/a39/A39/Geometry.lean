import A39.Profiles
open Finset
namespace A39
variable {X : Book 22}

def visits (X : Book 22) (i : P) (S : Finset Coord) := S.filter fun c => X i c
def missing (X : Book 22) (i : P) := univ.filter fun j => meet (X i) (X j) = 0

theorem accounting (h : Good X) (t : ∀ c ∈ low X, size X c = 3)
    (f : ∀ c ∈ high X, size X c = 5) (i : P) :
    load X i + #(visits X i (low X)) = 28 + #(visits X i (high X)) := by
  have ht : (∑ c, if X i c then 4 else 0) = 28 := by
    have he := h.1 i
    simp only [wt,sum_boole,Nat.cast_id] at he
    rw [← sum_filter,sum_const_nat (m := 4) (fun _ _ => rfl),he]
  have hn (S : Finset Coord) : #(visits X i S) =
      ∑ c, if c ∈ S ∧ X i c then 1 else 0 := by
    rw [sum_boole,Nat.cast_id]
    apply congrArg Finset.card
    ext c
    simp [visits]
  rw [load,hn,hn,← ht,← sum_add_distrib,← sum_add_distrib]
  apply sum_congr rfl
  intro c _
  by_cases e : X i c = true
  · simp only [e,ite_true,and_true,low_iff,high_iff]
    rcases lt_trichotomy (size X c) 4 with a|a|a
    · rw [t c (low_iff.mpr a)]; decide
    · rw [a]
    · rw [f c (high_iff.mpr a)]; decide
  · simp [e]

theorem absent_count (h : Good X) (i : P) : load X i + #(missing X i) = 28 := by
  have ha : #(missing X i) = ∑ j, if meet (X i) (X j) = 0 then 1 else 0 := by
    simp [sum_boole,missing]
  rw [load_eq,ha,← sum_add_distrib]
  change _ = 22 + 6
  rw [← cap_sum i]
  apply sum_congr rfl
  intro j _
  by_cases he : i = j
  · subst j
    have h7 : meet (X i) (X i) = 7 := by simpa [meet,wt] using h.1 i
    simp [cap,h7]
  · have := ((packing X).mp h).2 i j he
    simp only [cap,he,ite_false]
    split <;> omega

theorem match_degree (h : TwoTriples X) (i : P) :
    #(missing X i) = #(visits X i (low X)) ∧ #(missing X i) ≤ 1 := by
  have z : high X = ∅ := by ext c; simp [not_lt.mpr (h.maxSize c)]
  have v := accounting h.words h.triple (by simp [z]) i
  rw [z,show visits X i ∅ = ∅ by simp [visits],card_empty] at v
  have w := absent_count h.words i
  have e : #(missing X i) = #(visits X i (low X)) := by omega
  refine ⟨e, ?_⟩
  rw [e]
  apply card_le_one.mpr
  intro a ha b hb
  obtain ⟨ha,ea⟩ := mem_filter.mp ha
  obtain ⟨hb,eb⟩ := mem_filter.mp hb
  by_contra ne
  exact h.separate a ha b hb ne i ea eb

theorem balanced (h : ThreeFives X) (i : P) :
    #(visits X i (low X)) = #(visits X i (high X)) := by
  have hf : load X i = 28 := by
    apply (full_iff h.words i).mpr
    intro j
    by_cases e : i = j
    · subst j; simpa [meet,cap,wt] using h.words.1 i
    · simp [cap,e,h.full i j e]
  have := accounting h.words h.triple h.five i
  omega

theorem grid_intersections (h : ThreeFives X) {a : Coord} (ha : a ∈ high X) :
    (∀ b ∈ low X, #(block X a ∩ block X b) = 1) ∧
    ∀ i ∈ block X a, #(visits X i (high X)) = 1 := by
  have eq : (∑ i ∈ block X a, #(visits X i (high X))) =
      ∑ b ∈ low X, #(block X a ∩ block X b) := by
    simp_rw [← balanced h]
    have hg (i : P) : #(visits X i (low X)) = ∑ b ∈ low X, if X i b then 1 else 0 :=
      by simp [sum_boole,visits]
    simp_rw [hg]
    rw [sum_comm]
    apply sum_congr rfl
    intro b _
    rw [sum_boole,Nat.cast_id]
    apply congrArg Finset.card
    ext i
    simp
  have ge : ∀ i ∈ block X a, 1 ≤ #(visits X i (high X)) :=
    fun i hi => card_pos.mpr ⟨a,mem_filter.mpr ⟨ha,block_iff.mp hi⟩⟩
  have le : ∀ b ∈ low X, #(block X a ∩ block X b) ≤ 1 := by
    intro b hb
    apply card_le_one.mpr
    intro i hi j hj
    simp only [mem_inter,block_iff] at hi hj
    by_contra ne
    have e := linear h.words ne hi.1 hj.1 hi.2 hj.2
    have h₁ := high_iff.mp ha
    have h₂ := low_iff.mp hb
    rw [e] at h₁
    omega
  have l := sum_le_sum le
  have r := sum_le_sum ge
  have m : ∑ _ ∈ block X a, (1 : ℕ) = 5 := by simp [h.five a ha]
  have n : ∑ _ ∈ low X, (1 : ℕ) = 5 := by simp [h.lows]
  exact ⟨(sum_eq_sum_iff_of_le le).mp (by omega), fun i hi =>
    ((sum_eq_sum_iff_of_le ge).mp (by omega) i hi).symm⟩

theorem grid_separate (h : ThreeFives X) {a b : Coord} (ha : a ∈ high X)
    (hb : b ∈ high X) (i : P) (hi : X i a) (hj : X i b) : a = b := by
  have hs := (grid_intersections h ha).2 i (block_iff.mpr hi)
  exact card_le_one.mp hs.le a (mem_filter.mpr ⟨ha,hi⟩) b (mem_filter.mpr ⟨hb,hj⟩)
end A39
