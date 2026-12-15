import Roots
open Finset
namespace A39.Fibres.G
variable {P : Core}

theorem normal (h : Shape P) : ∃ p : Perm,
    full P p &&& inc 0 ∈ roots ∧
    ((full P p).testBit 0 = true ↔ (full P p &&& inc 0).testBit 1 ≠ true) ∧
    (∀ i : Fin 15, 0 < i.val → i.val < 5 → (full P p &&& inc i.val).testBit (2^i.val) ≠ true) := by
  have choose : ∃ p : Perm, howMany P 3 = 16 → frequency P (lab p 0) 1 = 1 := by
    by_cases hh : howMany P 3 = 16
    · let f : Fin 5 → ℕ := fun i => frequency P (lab (Equiv.refl _) ⟨i.val,by omega⟩) 1
      have pos : ∃ i, f i ≠ 0 := by
        by_contra! no
        have b : (∑ i, f i) = 0 := sum_eq_zero (fun i _ => no i)
        have a := one_row h (Equiv.refl _)
        change (∑ i, f i) + 15 = _ at a
        omega
      obtain ⟨i,hi⟩ := pos
      refine ⟨Equiv.swap 0 i,fun _ => ?_⟩
      have eq : lab (Equiv.swap 0 i) 0 = lab (Equiv.refl _) ⟨i.val,by omega⟩ := by
        simp [lab,idx,Nat.div_eq_of_lt i.isLt,Nat.mod_eq_of_lt i.isLt]
      rw [eq]
      unfold f at hi
      rcases h.cells (lab (Equiv.refl _) ⟨i.val,by omega⟩) with ⟨a,_⟩|⟨a,_⟩ <;> omega
    · exact ⟨Equiv.refl _,fun e => False.elim (hh e)⟩
  obtain ⟨p,f⟩ := choose
  obtain ⟨r,_,e⟩ := List.any_eq_true.mp (List.all_eq_true.mp normalize _ (localStar h p 0))
  let q := swapCols r.1 r.2.1 r.2.2
  obtain ⟨e0,et⟩ := (Bool.and_eq_true _ _).mp e
  have fix : q 0 = 0 := beq_iff_eq.mp e0
  let u := q.symm.trans p
  have a : lab u 0 = lab p 0 := by
    have e : q.symm 0 = 0 := q.symm_apply_eq.mpr fix.symm
    change ((0:Fin 3),p (q.symm 0)) = ((0:Fin 3),p 0)
    rw [e]
  let g := fun i : Fin 5 => frequency P (lab u ⟨i.val,by omega⟩) 1
  have row : (∑ i, g i) + 15 = howMany P 3 := one_row h u
  have lim (i : Fin 5) : g i ≤ ∑ k, g k := single_le_sum (f := g) (fun _ _ => Nat.zero_le _) (mem_univ i)
  have fst : g 0 + 15 = howMany P 3 := by
    rcases h.types with ⟨_,_,_,t⟩|⟨_,_,_,t⟩
    · have := lim 0; omega
    · have a0 : g 0 = 1 := by change frequency P (lab u 0) 1 = _; rw [a,f t]
      omega
  refine ⟨u,?_,?_,?_⟩
  · unfold u; rw [← trans_eq h p q fix]; exact List.contains_iff_mem.mp et
  · change (full P u).testBit 0 = true ↔ (full P u &&& inc (0:Fin 15).val).testBit (2^(0:Fin 15).val) ≠ true
    rw [zero_iff h,ne_eq,lone h]
    change howMany P 3 = 15 ↔ ¬ g 0 = 1
    rcases h.types with ⟨_,_,_,t⟩|⟨_,_,_,t⟩ <;> omega
  · intro i pos lt
    rw [ne_eq,lone h]
    let j : Fin 5 := ⟨i.val,lt⟩
    have ne : (0 : Fin 5) ≠ j := fun e => by have : 0 = i.val := congrArg Fin.val e; omega
    have le : g 0 + g j ≤ ∑ k, g k := by
      rw [← sum_pair ne]
      exact sum_le_sum_of_subset (subset_univ _)
    change g j ≠ 1
    omega
end A39.Fibres.G
