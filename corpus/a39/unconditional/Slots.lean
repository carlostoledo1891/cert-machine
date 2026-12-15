import Level0
import Level8
import Level10
import Level11
open Finset
namespace A39.Prism
set_option maxRecDepth 8192
set_option maxHeartbeats 50000000
theorem allSteps (k : ℕ) (hk : k < 12) : ∀ l ∈ flatten atlas k, Advance (flatten atlas) k l := by
  by_cases e0 : k = 0
  · subst k; exact all0
  by_cases e1 : k = 1
  · subst k; exact all1
  by_cases e2 : k = 2
  · subst k; exact all2
  by_cases e3 : k = 3
  · subst k; exact all3
  by_cases e4 : k = 4
  · subst k; exact all4
  by_cases e5 : k = 5
  · subst k; exact all5
  by_cases e6 : k = 6
  · subst k; exact all6
  by_cases e7 : k = 7
  · subst k; exact all7
  by_cases e8 : k = 8
  · subst k; exact all8
  by_cases e9 : k = 9
  · subst k; exact all9
  by_cases e10 : k = 10
  · subst k; exact all10
  by_cases e11 : k = 11
  · subst k; exact all11
  omega
theorem slot_coverage (F : Family) (h : Legal F) (e : excess F = 12) :
    ∃ l ∈ flatten atlas 12, ∃ p, Names F p l := by
  simpa only [e] using covers (D := flatten atlas) (by decide +kernel) allSteps F h e.le

theorem final_count : (flatten atlas 12).length = 1134 := by decide +kernel
theorem restricted (no : ∀ l ∈ flatten atlas 12, ∀ L B J T, Layout L B →
    (∃ p, Names (dual L) p l) → ¬Completion L B J T) : Optimal 21 := by
  apply sufficient
  rintro ⟨L,B,J,T,h,c⟩
  obtain ⟨l,m,n⟩ := slot_coverage _ (legal h) (twelve h)
  exact no l m L B J T h n c
#print axioms slot_coverage
#print axioms restricted
end A39.Prism
