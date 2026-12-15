import Pairs
open Finset
namespace A39.Prism
variable {L : S → Finset V} {B : E → Finset V} {p : Perm} {l : Entry} {f : Order}

theorem generated (h : Layout L B) (ord : ∀ i, labels p L (f i) = lab l i)
    (n : ℕ) (r : Finset E) (nr : #r = n)
    (a : V) (b : ℕ) (t : List V)
    (base : ∀ z, t.count z = need B f r z)
    (floor : ∀ e ∈ r, ∀ y, isEdge B f e a y → b ≤ y.val) :
    ∃ ls ∈ gen l n a b t, describes B f r ls := by
  classical
  induction n generalizing r a b t with
  | zero =>
    rw [card_eq_zero] at nr
    subst r
    exact ⟨[], by simp [gen], by simp [describes]⟩
  | succ n ih =>
    cases t with
    | nil =>
      obtain ⟨e,he⟩ := card_pos.mp (show 0 < #r by omega)
      obtain ⟨u,hu⟩ := card_pos.mp (show 0 < #(B e) by rw [h.twos]; decide)
      obtain ⟨x,rfl⟩ := f.surjective u
      have k : 0 < need B f r x := card_pos.mpr ⟨e,mem_filter.mpr ⟨he,hu⟩⟩
      rw [← base] at k
      simp at k
    | cons x t =>
      let Y := univ.filter fun y => ∃ e ∈ r, isEdge B f e x y
      have pos : 0 < need B f r x := by rw [← base,List.count_cons_self]; omega
      obtain ⟨e,he⟩ := card_pos.mp pos
      obtain ⟨m,hx⟩ := mem_filter.mp he
      obtain ⟨v,hv⟩ := edge_has h f hx
      obtain ⟨y,hy,minimum⟩ := exists_min_image Y Fin.val
          ⟨v,mem_filter.mpr ⟨mem_univ _,e,m,hv⟩⟩
      obtain ⟨i,mi,pair⟩ := (mem_filter.mp hy).2
      have ty : y ∈ t := by
        have p1 : 0 < need B f r y :=
          card_pos.mpr ⟨i,mem_filter.mpr ⟨mi,by simp [pair.2]⟩⟩
        rw [← base,List.count_cons_of_ne pair.1] at p1
        exact List.count_pos_iff.mp p1
      have c : candid l a b x y = true := by
        have dis : disj l x y = true := (disjoint_iff ord x y).mpr
          (fun bad => h.apart _ _ (f.injective.ne pair.1) bad ⟨i,by simp [pair.2],by simp [pair.2]⟩)
        by_cases e : x = a
        · subst a
          simp [candid,pair.1,dis,floor i mi y pair]
        · simp [candid,pair.1,dis,e]
      have bound (j : E) (mj : j ∈ r.erase i) (u : V) (g : isEdge B f j x u) : y.val+1 ≤ u.val := by
        have le := minimum u (mem_filter.mpr ⟨mem_univ _,j,(mem_erase.mp mj).2,g⟩)
        have ne : y.val ≠ u.val := by
          intro eq
          have : u = y := Fin.ext eq.symm
          subst u
          exact (mem_erase.mp mj).1 (h.simple _ _ (f.injective.ne pair.1) j i
            (by simp [g.2]) (by simp [g.2]) (by simp [pair.2]) (by simp [pair.2]))
        omega
      obtain ⟨ls,ml,dl⟩ := ih (r.erase i) (by rw [card_erase_of_mem mi,nr];omega)
          x (y.val+1) (t.erase y) (updated mi pair base) bound
      refine ⟨pairMask x y :: ls,List.mem_flatMap.mpr ⟨y,List.mem_filter.mpr
        ⟨List.mem_dedup.mpr ty,c⟩,List.mem_map.mpr ⟨ls,ml,rfl⟩⟩,?_⟩
      intro w
      rw [List.mem_cons,dl]
      constructor
      · rintro (rfl|⟨j,mj,u,v,t,z⟩)
        · exact ⟨i,mi,x,y,pair,rfl⟩
        · exact ⟨j,(mem_erase.mp mj).2,u,v,t,z⟩
      · rintro ⟨j,mj,u,v,g,rfl⟩
        by_cases e : j = i
        · subst j
          left
          rcases eq_pair pair g with ⟨rfl,rfl⟩|⟨rfl,rfl⟩
          · rfl
          · exact Nat.or_comm _ _
        · exact .inr ⟨j,mem_erase.mpr ⟨e,mj⟩,u,v,g,rfl⟩

theorem pair_coverage (h : Layout L B) (n : Names (dual L) p l) (nd : l.Nodup) :
    ∃ f : Order, (∀ i, labels p L (f i) = lab l i) ∧ ∃ ls ∈ bonds l, describes B f univ ls := by
  obtain ⟨f,hf⟩ := ordering h n nd
  exact ⟨f,hf,generated h hf 6 univ (by simp [E]) _ _ _ (initial_need h hf) (by intros; omega)⟩
end A39.Prism
