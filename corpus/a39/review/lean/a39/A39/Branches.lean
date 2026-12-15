import A39.Moments
open Finset
namespace A39
variable {r c k m : ℕ} {Q : Fin m → Finset (Board r c k)}

/-- The zeroth and first two factorial moments classify the root types. -/
theorem branchCounts (h : isCover Q) (bound : r ≤ 3) :
    num Q 0 + num Q 1 + num Q 2 + num Q 3 = m ∧
    3 * num Q 1 + 6 * num Q 2 + 9 * num Q 3 = total r c k false ∧
    2 * num Q 2 + 6 * num Q 3 = total r c k true := by
  have b (z : Fin m) : occ (Q z) ≤ 3 := (occ_bound h z).trans bound
  constructor
  · have t : (∑ _ : Fin m, (1 : ℕ)) = m := by simp
    apply Eq.trans _ t
    unfold num
    simp only [← sum_add_distrib]
    apply sum_congr rfl
    intro z _
    have := b z
    split_ifs <;> omega
  constructor
  · rw [← moment h false]
    unfold num
    simp only [mul_sum,← sum_add_distrib]
    apply sum_congr rfl
    intro z _
    have := b z
    have he : other (Q z) false = Q z := by simp [other]
    rw [he,h.1 z]
    split_ifs <;> omega
  · rw [← moment h true]
    unfold num
    simp only [mul_sum,← sum_add_distrib]
    apply sum_congr rfl
    intro z _
    have := b z
    have he : #(other (Q z) true) = occ (Q z) := by simp [other,occ]
    rw [he]
    rcases (show occ (Q z) = 0 ∨ occ (Q z) = 1 ∨ occ (Q z) = 2 ∨ occ (Q z) = 3 by omega) with h0|h1|h2|h3 <;> simp_all

theorem prismBranches {Q : Fin 37 → Finset (Board 2 3 16)} (h : isCover Q) :
    num Q 0 = 7 ∧ num Q 1 = 24 ∧ num Q 2 = 6 ∧ num Q 3 = 0 := by
  have ⟨u,v,w⟩ := branchCounts h (by decide)
  have e : num Q 3 = 0 := by
    apply sum_eq_zero
    intro z _
    have := occ_bound h z
    split <;> omega
  have g : total 2 3 16 false = 108 := by decide +kernel
  have l : total 2 3 16 true = 12 := by decide +kernel
  omega

theorem gridBranches {Q : Fin 31 → Finset (Board 3 5 7)} (h : isCover Q) :
    (num Q 0 = 1 ∧ num Q 1 = 0 ∧ num Q 2 = 15 ∧ num Q 3 = 15) ∨
    (num Q 0 = 0 ∧ num Q 1 = 3 ∧ num Q 2 = 12 ∧ num Q 3 = 16) := by
  have ⟨u,v,w⟩ := branchCounts h (by decide)
  have g : total 3 5 7 false = 225 := by decide +kernel
  have l : total 3 5 7 true = 120 := by decide +kernel
  omega
end A39
