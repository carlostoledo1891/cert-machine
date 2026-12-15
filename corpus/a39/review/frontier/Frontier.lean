import Catalog
import Core

namespace A39.Fibres
/-- Residual coverage statement. Does not assume a lift of the shape. -/
def Coverage := ∀ P, Shape P → ∃ d ∈ catalog.map Prod.fst, Names P d

/-- All supplied masks are obstructed, including arbitrary bijections of
    the grid and arbitrary block order. No coverage assumption here. -/
theorem excluded {Q : Table} (h : isCover Q) {d : Masks}
    (hd : d ∈ catalog.map Prod.fst) (hn : Names (project Q) d) : False := by
  obtain ⟨_,hl⟩ := lift h ((names_iff Q d).mp hn)
  exact noLift hd hl

theorem grid_of_coverage (hc : Coverage) : ¬ Tiles 3 5 7 31 := by
  rintro ⟨q,h⟩
  obtain ⟨d,hd,hn⟩ := hc (project q) (projected h)
  exact excluded h hd hn

/-- Both unproved statements are visible parameters. -/
theorem sufficient (hp : ¬ Branch 2 3 16 37 7 24 6 0) (hc : Coverage) : Optimal 21 := by
  apply optimal_of_exclusions _ (grid_of_coverage hc)
  rintro ⟨q,h⟩
  exact hp ⟨q,h,prismBranches h⟩

end A39.Fibres
