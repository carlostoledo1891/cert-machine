import Advance
open Finset
namespace A39.Prism

def copy (i : S) := make {i}
def frequency (l : Entry) (i : S) := (l.filter (fun m => m.val.testBit i.val)).length
def padding (l : Entry) := (List.finRange 7).flatMap fun i => List.replicate (4 - frequency l i) (copy i)
def expand (l : Entry) := l ++ padding l
def lab (l : Entry) (i : V) := (expand l).getD i.val 0

theorem times {n : ℕ} (f : Fin n → Mask) (y : Mask) :
    (List.ofFn f).count y = count (fun i => f i = y) := by
  rw [List.ofFn_eq_map,List.count_eq_length_filter,List.filter_map,List.length_map,
      ← List.toFinset_card_of_nodup ((List.nodup_finRange _).filter _),List.toFinset_filter,count]
  congr 1
  ext i
  simp

theorem freq_eq {l : Entry} (nd : l.Nodup) (i : S) : frequency l i = cLoad l i := by
  rw [frequency,← List.toFinset_card_of_nodup (nd.filter _),List.toFinset_filter]
  simp [cLoad,unpack]

@[simp] theorem decode_copy (i : S) : unpack (copy i) = {i} := unpack_make _
theorem copies : Function.Injective copy := by
  intro i j h
  simpa using congrArg unpack h

theorem pad_count (l : Entry) (i : S) : (padding l).count (copy i) = 4 - frequency l i := by
  have aux (r : List S) : (r.flatMap (fun j => List.replicate (4 - frequency l j) (copy j))).count (copy i)
      = r.count i * (4 - frequency l i) := by
    induction r with
    | nil => simp
    | cons a r ih =>
      by_cases e : a = i
      · subst a
        rw [List.flatMap_cons,List.count_append,ih,List.count_replicate,List.count_cons_self,add_mul]
        simp [add_comm]
      · rw [List.flatMap_cons,List.count_append,ih,List.count_replicate,List.count_cons_of_ne e]
        simp [copies.ne e]
  rw [padding,aux,List.count_eq_one_of_mem (List.nodup_finRange _) (List.mem_finRange _),one_mul]

variable {L : S → Finset V} {B : E → Finset V} {p : Perm} {l : Entry}

def labels (p : Perm) (L : S → Finset V) (x : V) := asMask p (membership L x)

theorem labelled (h : Layout L B) (n : Names (dual L) p l) (nd : l.Nodup) :
    (expand l).Perm (List.ofFn (labels p L)) := by
  have size (x : V) : #(unpack (labels p L x)) = #(membership L x) := size_mask _ _
  have occurs (y : Mask) :
      y ∈ l ↔ ∃ x ∈ repeated L, labels p L x = y := by
    rw [← List.mem_toFinset,n,dual,image_image,mem_image]
    rfl
  apply List.perm_iff_count.mpr
  intro y
  rw [times,expand,List.count_append]
  by_cases one : #(unpack y) = 1
  · obtain ⟨i,hi⟩ := card_eq_one.mp one
    have ey : y = copy i := by rw [← make_unpack y,hi]; rfl
    have small : y ∉ l := by
      intro m
      obtain ⟨x,hx,rfl⟩ := (occurs y).mp m
      rw [size] at one
      have := (mem_filter.mp hx).2
      omega
    rw [List.count_eq_zero.mpr small,zero_add,ey,pad_count,freq_eq nd,load_invariant n,← singles h]
    unfold count
    congr 1
    ext x
    have eq : copy i = asMask p {p.symm i} := by simp [copy,asMask]
    rw [eq]; unfold labels
    simp [asMask_inj p |>.eq_iff]
  · have no : y ∉ padding l := by
      intro m
      obtain ⟨i,_,hm⟩ := List.mem_flatMap.mp m
      rw [(List.mem_replicate.mp hm).2,decode_copy,card_singleton] at one
      contradiction
    rw [List.count_eq_zero.mpr no,add_zero]
    have rep (x : V) (e : labels p L x = y) : x ∈ repeated L := by
      have a := size x
      rw [e] at a
      have := (countSlots h x).1
      exact mem_filter.mpr ⟨mem_univ _,by omega⟩
    by_cases m : y ∈ l
    · obtain ⟨x,hx,ex⟩ := (occurs y).mp m
      rw [List.count_eq_one_of_mem nd m,count,eq_comm]
      apply card_eq_one.mpr
      refine ⟨x,eq_singleton_iff_unique_mem.mpr ⟨mem_filter.mpr ⟨mem_univ _,ex⟩,?_⟩⟩
      intro z hz
      have ez := (mem_filter.mp hz).2
      exact inject h (rep z ez) hx (asMask_inj p (ez.trans ex.symm))
    · rw [List.count_eq_zero.mpr m,count,eq_comm,card_eq_zero]
      exact eq_empty_iff_forall_notMem.mpr fun x hx =>
        let t := (mem_filter.mp hx).2
        m ((occurs y).mpr ⟨x,rep x t,t⟩)

theorem ordering (h : Layout L B) (n : Names (dual L) p l) (nd : l.Nodup) :
    ∃ f : Equiv.Perm V, ∀ i, labels p L (f i) = lab l i := by
  have prm := labelled h n nd
  have len : (expand l).length = 16 := by rw [prm.length_eq,List.length_ofFn]
  have eq : List.ofFn (lab l) = expand l := by
    apply List.ext_getElem
    · rw [List.length_ofFn,len]
    intro i hi hj
    rw [List.getElem_ofFn,lab]
    simp [List.getD,hj]
  have c (y : Mask) : Fintype.card {i // lab l i = y} = Fintype.card {x // labels p L x = y} := by
    rw [Fintype.card_subtype,Fintype.card_subtype]
    have aux := (List.perm_iff_count.mp (eq ▸ prm : (List.ofFn (lab l)).Perm (List.ofFn (labels p L)))) y
    rw [times,times] at aux
    exact aux
  let u := fun y => Fintype.equivOfCardEq (c y)
  exact ⟨Equiv.ofFiberEquiv u,Equiv.ofFiberEquiv_map u⟩
end A39.Prism
