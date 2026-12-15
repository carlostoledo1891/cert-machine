import Cases
open Finset
namespace A39.Fibres.G
set_option maxRecDepth 8192
set_option maxHeartbeats 50000000
theorem intro_head {s : ℕ} {l : List ℕ}
    (a : Covered (walk tabs (start s))) (b : ∀ k ∈ l, Covered (walk tabs (start k))) :
    ∀ k ∈ s::l, Covered (walk tabs (start k)) := by
  intro k hk
  rcases List.mem_cons.mp hk with rfl|m
  · exact a
  · exact b k m

theorem intro_nil : ∀ k ∈ ([] : List ℕ), Covered (walk tabs (start k)) := by simp

theorem coverage : Coverage := by
  apply proof_of_walk
  · intro j hj
    rw [beq_iff_eq.mp (List.all_eq_true.mp preOK j hj)]
    exact of_decide_eq_true (List.all_eq_true.mp ndOK j hj)
  · rw [tab_ok]
    exact intro_head root0 (intro_head root1 (intro_head root2 (intro_head root3 (intro_head root4 intro_nil))))
theorem noGrid : ¬ Tiles 3 5 7 31 := grid_of_coverage coverage

theorem remaining : Optimal 21 ↔ ¬ Tiles 2 3 16 37 := by
  rw [sharp]
  exact ⟨And.left, fun h => ⟨h,noGrid⟩⟩

#print axioms coverage
#print axioms noGrid
#print axioms remaining
end A39.Fibres.G
