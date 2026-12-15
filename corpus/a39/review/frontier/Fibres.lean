import A39

/-! A candidate outside point is specified by the seven blocks on it.
    Project a block to a bit mask of grid cells. Keep the empty mask as a
    possible seventh block. The order of the cells has no semantic meaning. -/
open Finset
namespace A39.Fibres
abbrev Masks := List ℕ

def scan (D : Masks) : List ℕ → ℕ → Masks → List Masks
  | [], _, p => if p.length == 7 then [p] else []
  | i :: rest, u, p =>
    if u.testBit i then scan D rest u p
    else (D.filter (fun b => b.testBit i && (u &&& b == 0))).flatMap
        fun b => scan D rest (u ||| b) (b :: p)

def options (D I : Masks) :=
  scan D I 0 [] ++ (if D.contains 0 then scan D I 0 [0] else [])

structure Part (D I : Masks) (S : Finset ℕ) : Prop where
  size : #S = 7
  valid : ∀ b ∈ S, b ∈ D
  total : ∀ i ∈ I, ∃ b ∈ S, b.testBit i = true
  unique : ∀ b ∈ S, ∀ c ∈ S, ∀ i, b.testBit i = true → c.testBit i = true → b = c
  visible : ∀ b ∈ S, b = 0 ∨ ∃ i ∈ I, b.testBit i = true

variable {S : Finset ℕ} {D I : Masks}

theorem path (h : Part D I S) (R : Masks) (u : ℕ) (p : Masks)
    (sub : ∀ i ∈ R, i ∈ I)
    (hp : ∀ b ∈ p, b ∈ S) (nd : p.Nodup)
    (used : ∀ j, u.testBit j = true ↔ ∃ b ∈ p, b.testBit j = true)
    (pending : ∀ b ∈ S, b ∈ p ∨ ∃ i ∈ R, b.testBit i = true) :
    ∃ q ∈ scan D R u p, q.toFinset = S := by
  induction R generalizing u p with
  | nil =>
    have eq : p.toFinset = S := by
      ext b
      simp only [List.mem_toFinset]
      exact ⟨hp b, fun e => (pending b e).resolve_right (by simp)⟩
    have len : p.length = 7 := by rw [← List.toFinset_card_of_nodup nd, eq, h.size]
    exact ⟨p, by simp [scan,len],eq⟩
  | cons i R ih =>
    have sr : ∀ j ∈ R, j ∈ I := fun j hj => sub j (List.mem_cons_of_mem _ hj)
    rw [scan]
    split
    next ei =>
      refine ih u p sr hp nd used ?_
      intro b hb
      rcases pending b hb with k|⟨j,hj,hb'⟩
      · exact .inl k
      rcases List.mem_cons.mp hj with rfl|k
      · obtain ⟨c,hc,ec⟩ := (used j).mp ei
        exact .inl ((h.unique b hb c (hp c hc) j hb' ec).symm ▸ hc)
      · exact .inr ⟨j,k,hb'⟩
    next ei =>
      obtain ⟨b,hb,bi⟩ := h.total i (sub i List.mem_cons_self)
      have fresh : b ∉ p := fun m => ei ((used i).mpr ⟨b,m,bi⟩)
      have clear : u &&& b = 0 := by
        apply Nat.eq_of_testBit_eq
        intro j
        rw [Nat.testBit_and,Nat.zero_testBit]
        by_cases hu : u.testBit j = true
        · obtain ⟨c,hc,ec⟩ := (used j).mp hu
          have no : b.testBit j ≠ true := fun eb =>
            fresh ((h.unique b hb c (hp c hc) j eb ec).symm ▸ hc)
          simp [no]
        · simp [hu]
      have step : ∀ c ∈ b :: p, c ∈ S := by
        intro c hc
        rcases List.mem_cons.mp hc with rfl|m
        · exact hb
        · exact hp c m
      obtain ⟨q,hq,e⟩ := ih (u ||| b) (b :: p) sr step (List.nodup_cons.mpr ⟨fresh,nd⟩)
        (by
          intro j
          simp only [Nat.testBit_or,Bool.or_eq_true,used,List.mem_cons]
          constructor
          · rintro (⟨c,hc,ec⟩|eb)
            · exact ⟨c,.inr hc,ec⟩
            · exact ⟨b,.inl rfl,eb⟩
          · rintro ⟨c,(rfl|hc),ec⟩
            · exact .inr ec
            · exact .inl ⟨c,hc,ec⟩)
        (by
          intro c hc
          rcases pending c hc with k|⟨j,hj,hc'⟩
          · exact .inl (List.mem_cons_of_mem _ k)
          rcases List.mem_cons.mp hj with rfl|k
          · exact .inl (List.mem_cons.mpr (.inl (h.unique c hc b hb j hc' bi)))
          · exact .inr ⟨j,k,hc'⟩)
      exact ⟨q,List.mem_flatMap.mpr ⟨b,List.mem_filter.mpr ⟨h.valid b hb,by simp [bi,clear]⟩,hq⟩,e⟩

theorem enumerate (h : Part D I S) : ∃ q ∈ options D I, q.toFinset = S := by
  by_cases hz : 0 ∈ S
  · obtain ⟨q,hq,e⟩ := path h I 0 [0] (fun _ e => e)
      (by simpa using hz) (by simp) (by simp) (by simpa using h.visible)
    have hd := h.valid 0 hz
    exact ⟨q, by simp [options,hd,hq],e⟩
  · obtain ⟨q,hq,e⟩ := path h I 0 [] (fun _ e => e) (by simp) (by simp) (by simp)
      (by
        intro b hb
        exact .inr ((h.visible b hb).resolve_left (fun e => hz (e ▸ hb))))
    exact ⟨q,List.mem_append.mpr (.inl hq),e⟩

end A39.Fibres
