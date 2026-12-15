import Stars
open Finset
namespace A39.Fibres.G
variable {P : Core}

theorem across (h : Shape P) (p : Perm) :
    (∑ i : Fin 5, frequency P (lab p ⟨i.val,by omega⟩) 3) = howMany P 3 := by
  unfold frequency howMany
  rw [sum_comm]
  apply sum_congr rfl
  intro z _
  by_cases c : #(P z) = 3
  · have ri : Set.InjOn Prod.fst (P z : Set Cell) := by
      intro a ha b hb e
      by_contra ne
      exact ((h.pairs a b ne).2.mp ⟨z,ha,hb⟩).1 e
    have allrows : (P z).image Prod.fst = univ :=
      eq_of_subset_of_card_le (subset_univ _) (by rw [card_image_of_injOn ri,c]; simp)
    have zy : (0 : Fin 3) ∈ (P z).image Prod.fst := allrows.symm ▸ mem_univ _
    obtain ⟨⟨r,a⟩,ha,hr⟩ := mem_image.mp zy
    change r = 0 at hr
    subst r
    have ee (i : Fin 5) : lab p ⟨i.val,by omega⟩ = (0,p i) := by
      simp [lab,idx,Nat.div_eq_of_lt i.isLt,Nat.mod_eq_of_lt i.isLt]
    have he : univ.filter (fun i : Fin 5 => lab p ⟨i.val,by omega⟩ ∈ P z ∧ #(P z) = 3)
        = {p.symm a} := by
      ext i
      simp only [mem_filter,mem_univ,true_and,mem_singleton,c,and_true,ee]
      constructor
      · intro hi
        apply p.injective
        rw [Equiv.apply_symm_apply]
        exact congrArg Prod.snd (ri (show (0,p i) ∈ P z from hi) (show (0,a) ∈ P z from ha) rfl)
      · rintro rfl; simpa using ha
    rw [sum_boole,Nat.cast_id,he,card_singleton,ite_eq_left c]
  · simp [c]

theorem one_row (h : Shape P) (p : Perm) :
    (∑ i : Fin 5, frequency P (lab p ⟨i.val,by omega⟩) 1) + 15 = howMany P 3 := by
  have b : (∑ _ : Fin 5, (3 : ℕ)) = 15 := by simp
  conv => lhs; rhs; rw [← b]
  rw [← across h p,← sum_add_distrib]
  apply sum_congr rfl
  intro i _
  rcases h.cells (lab p ⟨i.val,by omega⟩) with ⟨a,b,c⟩|⟨a,b,c⟩ <;> omega

theorem lone (h : Shape P) (p : Perm) (i : Fin 15) :
    (full P p &&& inc i.val).testBit (2^i.val) = true ↔ frequency P (lab p i) 1 = 1 := by
  have e := h.cells (lab p i)
  have f : frequency P (lab p i) 1 ≠ 0 ↔ ∃ z, lab p i ∈ P z ∧ #(P z) = 1 := by
    simp [frequency,sum_boole]
  rw [incident h]
  have l (z : Fin 31) (hz : lab p i ∈ P z) :
      label p P z = 2^i.val ↔ #(P z) = 1 := by
    constructor
    · intro he
      apply card_eq_one.mpr
      refine ⟨lab p i,?_⟩
      ext a
      obtain ⟨j,rfl⟩ := (lab p).surjective a
      rw [← lb p z j,he,mem_singleton,Nat.testBit_two_pow,decide_eq_true_eq]
      exact ⟨fun t => congrArg _ (Fin.ext t.symm), fun t => congrArg Fin.val ((lab p).injective t.symm)⟩
    · intro c
      obtain ⟨a,ha⟩ := card_eq_one.mp c
      rw [ha,mem_singleton] at hz
      subst a
      apply Nat.eq_of_testBit_eq
      intro j
      apply Bool.eq_iff_iff.mpr
      simp only [label_bit,ha,mem_singleton,Equiv.apply_eq_iff_eq,Nat.testBit_two_pow,decide_eq_true_eq]
      simp
  rw [show frequency P (lab p i) 1 = 1 ↔ frequency P (lab p i) 1 ≠ 0 by
    rcases e with ⟨a,_⟩|⟨a,_⟩ <;> omega,f]
  exact exists_congr fun z => and_congr_right (l z)

theorem zero_iff (h : Shape P) (p : Perm) :
    (full P p).testBit 0 = true ↔ howMany P 3 = 15 := by
  rw [present]
  have a : (∃ z, label p P z = 0) ↔ 0 < howMany P 0 := by
    simp [empty_iff,howMany,Finset.card_pos,Finset.Nonempty]
  rw [a]
  rcases h.types with ⟨a,_,_,b⟩|⟨a,_,_,b⟩ <;> omega

def swapCols (a b c : Fin 5) : Perm :=
  ((Equiv.swap 1 a).trans (Equiv.swap 2 b)).trans (Equiv.swap 3 c)
def permute (r : Equiv.Perm (Fin 3)) (q : Perm) : Equiv.Perm (Fin 15) :=
  ((lab (Equiv.refl _)).trans (Equiv.prodCongr r q)).trans (lab (Equiv.refl _)).symm

def move (e : Equiv.Perm (Fin 15)) (m : ℕ) : ℕ :=
  pack (((List.finRange 15).filter (fun i => m.testBit i.val)).map (fun i => (e i).val))
theorem moved (e : Equiv.Perm (Fin 15)) (m i : ℕ) :
    (move e m).testBit i = true ↔ ∃ j : Fin 15, (e j).val = i ∧ m.testBit j.val = true := by
  simp only [move,bit,List.mem_map,List.mem_filter,List.mem_finRange,true_and]
  exact exists_congr fun j => and_comm

theorem move_lab (p q : Perm) (z : Fin 31) :
    move (permute (Equiv.refl _) q) (label p P z) = label (q.symm.trans p) P z := by
  let e := permute (Equiv.refl _) q
  have key (j : Fin 15) : lab (q.symm.trans p) (e j) = lab p j := by
    have he : lab (Equiv.refl _) (e j) = ((idx j).1,q (idx j).2) := by
      simp [e,permute]; rfl
    have id (k : Fin 15) : lab (Equiv.refl _) k = idx k := rfl
    rw [id] at he
    simp [lab,he]
  apply Nat.eq_of_testBit_eq
  intro i
  apply Bool.eq_iff_iff.mpr
  rw [moved,label_bit]
  constructor
  · rintro ⟨j,rfl,hj⟩
    exact ⟨e j,rfl,by rw [key];exact (lb p z j).mp hj⟩
  · rintro ⟨j,rfl,hj⟩
    obtain ⟨k,rfl⟩ := e.surjective j
    exact ⟨k,rfl,(lb p z k).mpr (by rwa [key] at hj)⟩

def transport (s : ℕ) (q : Perm) :=
  pack (((atCell 0).filter (fun b => s.testBit b)).map (move (permute (Equiv.refl _) q)))

theorem trans_eq (h : Shape P) (p q : Perm) (e : q 0 = 0) :
    transport (full P p &&& inc 0) q = full P (q.symm.trans p) &&& inc 0 := by
  have a : lab (q.symm.trans p) 0 = lab p 0 := by
    have b : q.symm 0 = 0 := q.symm_apply_eq.mpr e.symm
    change (⟨0,by decide⟩,p (q.symm 0)) = ((0:Fin 3),p 0)
    rw [b]; rfl
  apply Nat.eq_of_testBit_eq
  intro j
  apply Bool.eq_iff_iff.mpr
  rw [transport,bit,List.mem_map,show (0 : ℕ) = (0:Fin 15).val from rfl,incident h]
  constructor
  · rintro ⟨b,m,rfl⟩
    obtain ⟨z,hz,rfl⟩ := (incident h p 0 b).mp (List.mem_filter.mp m).2
    exact ⟨z,by rwa [a],(move_lab p q z).symm⟩
  · rintro ⟨z,hz,rfl⟩
    rw [a] at hz
    exact ⟨_,List.mem_filter.mpr ⟨List.mem_filter.mpr ⟨labelU h p z,(lb p z 0).mpr hz⟩,
      (incident h p 0 _).mpr ⟨z,hz,rfl⟩⟩,move_lab p q z⟩
end A39.Fibres.G
