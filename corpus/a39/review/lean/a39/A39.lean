import A39.Witness
import A39.Reduce
import A39.Converse
import A39.Branches

/-! The two finite exclusions are explicit arguments, never global axioms. -/
namespace A39

theorem squeeze : Attains 21 ∧ ∀ n, Attains n → n ≤ 22 := ⟨lower, classicalBound⟩

theorem reduction : Attains 22 → Tiles 2 3 16 37 ∨ Tiles 3 5 7 31 := by
  rintro ⟨X,h⟩
  exact (profiles h).imp prismReduction gridReduction

theorem optimal_of_exclusions (prism : ¬ Tiles 2 3 16 37)
    (grid : ¬ Tiles 3 5 7 31) : Optimal 21 := by
  apply (boundary lower).mpr
  exact fun h => (reduction h).elim prism grid


theorem exactReduction : Attains 22 ↔ Tiles 2 3 16 37 ∨ Tiles 3 5 7 31 := by
  refine ⟨reduction, ?_⟩
  rintro (h|h)
  · exact recover h (by decide) (by decide) prismExtra prism_arithmetic
  · exact recover h (by decide) (by decide) gridExtra grid_arithmetic

theorem sharp : Optimal 21 ↔ (¬ Tiles 2 3 16 37) ∧ (¬ Tiles 3 5 7 31) := by
  rw [boundary lower, exactReduction, not_or]

/-- The exact residual obligations with the first branching conditions enforced.
No symmetry hypothesis on a tiling appears in any branch. -/
def Branch (r c k m a b d e : ℕ) : Prop :=
  ∃ Q : Fin m → Finset (Board r c k), isCover Q ∧
    num Q 0 = a ∧ num Q 1 = b ∧ num Q 2 = d ∧ num Q 3 = e

theorem three_cases : Optimal 21 ↔
    (¬ Branch 2 3 16 37 7 24 6 0) ∧
    (¬ Branch 3 5 7 31 1 0 15 15) ∧
    (¬ Branch 3 5 7 31 0 3 12 16) := by
  rw [sharp]
  constructor
  · rintro ⟨hp,hg⟩
    exact ⟨fun ⟨q,h,_⟩ => hp ⟨q,h⟩, fun ⟨q,h,_⟩ => hg ⟨q,h⟩,
      fun ⟨q,h,_⟩ => hg ⟨q,h⟩⟩
  · rintro ⟨hp,hg,hh⟩
    constructor
    · rintro ⟨q,h⟩
      exact hp ⟨q,h,prismBranches h⟩
    · rintro ⟨q,h⟩
      exact (gridBranches h).elim (fun k => hg ⟨q,h,k⟩) (fun k => hh ⟨q,h,k⟩)

end A39
