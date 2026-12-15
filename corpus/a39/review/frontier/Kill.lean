import Fibres
open Finset
namespace A39.Fibres

/-- A peer must share exactly one block. -/
def peer (p q : Masks) : Bool :=
  p.any fun x => q.contains x && p.all (fun y => (y == x) || !(q.contains y))

/-- Anchor a must occur. For each possible partition at a the producer
    can point to a block that no compatible partition can cover. -/
def dead (D I : Masks) (a : ℕ) (targets : Masks) : Bool :=
  let rows := options D I
  D.contains a && targets.all (fun b => D.contains b) &&
    rows.all fun p => !(p.contains a) || targets.any fun b =>
      !(p.contains b) && rows.all fun q => !(q.contains b && peer p q)

structure Lift (D I : Masks) (f : Fin 7 → Finset ℕ) : Prop where
  parts : ∀ x, Part D I (f x)
  demand : ∀ b ∈ D, ∃ x, b ∈ f x
  common : ∀ x y, x ≠ y → ∃ i, i ∈ f x ∧ i ∈ f y ∧ ∀ j, j ∈ f x → j ∈ f y → j = i

theorem sound {D I : Masks} {a : ℕ} {targets : Masks}
    (kill : dead D I a targets = true) {f : Fin 7 → Finset ℕ} (h : Lift D I f) : False := by
  unfold dead at kill
  dsimp only at kill
  obtain ⟨hab,hp⟩ := (Bool.and_eq_true _ _).mp kill
  obtain ⟨ha,hb⟩ := (Bool.and_eq_true _ _).mp hab
  obtain ⟨x,hx⟩ := h.demand a (List.contains_iff_mem.mp ha)
  obtain ⟨p,op,ep⟩ := enumerate (h.parts x)
  rw [← ep,List.mem_toFinset] at hx
  have branch := List.all_eq_true.mp hp p op
  rw [List.contains_iff_mem.mpr hx] at branch
  obtain ⟨b,tb,block⟩ := List.any_eq_true.mp (show _ from branch)
  obtain ⟨miss,bad⟩ := (Bool.and_eq_true _ _).mp block
  obtain ⟨y,hy⟩ := h.demand b (List.contains_iff_mem.mp (List.all_eq_true.mp hb b tb))
  have diff : x ≠ y := by
    rintro rfl
    rw [← ep,List.mem_toFinset] at hy
    simp [hy] at miss
  obtain ⟨q,oq,eq⟩ := enumerate (h.parts y)
  obtain ⟨i,ip,iq,unique⟩ := h.common x y diff
  rw [← ep,List.mem_toFinset] at ip
  rw [← eq,List.mem_toFinset] at iq hy
  have ok : peer p q = true := by
    refine List.any_eq_true.mpr ⟨i,ip,(Bool.and_eq_true _ _).mpr ⟨List.contains_iff_mem.mpr iq,
      List.all_eq_true.mpr ?_⟩⟩
    intro j hj
    by_cases k : j ∈ q
    · have e := unique j (by rw [← ep]; exact List.mem_toFinset.mpr hj)
          (by rw [← eq]; exact List.mem_toFinset.mpr k)
      simp [e]
    · simp [k]
  have contra := List.all_eq_true.mp bad q oq
  simp [ok,hy] at contra
end A39.Fibres
