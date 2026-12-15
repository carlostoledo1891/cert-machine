import Extract
open Finset
namespace A39.Prism
abbrev Family := Finset (Finset S)
variable {L : S → Finset V} {B : E → Finset V}
def membership (L : S → Finset V) (x : V) : Finset S :=
  univ.filter fun s => x ∈ L s
def repeated (L : S → Finset V) := univ.filter fun x => 2 ≤ #(membership L x)
def dual (L : S → Finset V) : Family := (repeated L).image (membership L)
def loadAt (F : Family) (i : S) := #(F.filter fun m => i ∈ m)
def excess (F : Family) := ∑ m ∈ F, (#m - 1)
structure Legal (F : Family) : Prop where
  small : ∀ m ∈ F, 2 ≤ #m ∧ #m ≤ 4
  linear : ∀ m ∈ F, ∀ n ∈ F, m ≠ n → #(m ∩ n) ≤ 1
  capacity : ∀ i, loadAt F i ≤ 4

@[simp] theorem inside {x : V} {i : S} : i ∈ membership L x ↔ x ∈ L i := by simp [membership]

theorem linear (h : Layout L B) {x y : V} (ne : x ≠ y) :
    #(membership L x ∩ membership L y) ≤ 1 := by
  refine card_le_one.mpr ?_
  intro i hi j hj
  simp only [mem_inter,inside] at hi hj
  exact h.linear x y ne i j hi.1 hi.2 hj.1 hj.2

theorem inject (h : Layout L B) : Set.InjOn (membership L) ↑(repeated L) := by
  intro x hx y _ eq
  by_contra ne
  have bound := linear h ne
  rw [← eq,inter_self] at bound
  exact (by have := (mem_filter.mp hx).2; omega)

theorem countSlots (h : Layout L B) (x : V) :
    1 ≤ #(membership L x) ∧ #(membership L x) ≤ 4 := by
  obtain ⟨l,b⟩ := h.degrees x
  change #(membership L x) = _ at l
  omega

theorem used (h : Layout L B) (i : S) :
    loadAt (dual L) i = #((L i).filter fun x => 2 ≤ #(membership L x)) := by
  rw [loadAt,dual,filter_image,card_image_of_injOn ((inject h).mono (filter_subset _ _))]
  congr 1
  ext x
  simp [repeated,and_comm]

theorem legal (h : Layout L B) : Legal (dual L) := by
  constructor
  · intro m hm
    obtain ⟨x,hx,rfl⟩ := mem_image.mp hm
    exact ⟨(mem_filter.mp hx).2,(countSlots h x).2⟩
  · intro m hm n hn ne
    obtain ⟨x,_,rfl⟩ := mem_image.mp hm
    obtain ⟨y,_,rfl⟩ := mem_image.mp hn
    exact linear h (fun e => ne (congrArg _ e))
  · intro i
    rw [used h]
    exact (card_filter_le _ _).trans (h.fours i).le

theorem twelve (h : Layout L B) : excess (dual L) = 12 := by
  rw [excess,dual,sum_image (inject h),repeated,sum_filter]
  have tot : ∑ x, #(membership L x) = 28 := by
    have eq (x : V) : #(membership L x) = ∑ i, if x ∈ L i then 1 else 0 := by simp [membership]
    simp_rw [eq]
    rw [sum_comm]
    simp [h.fours,S]
  calc
    _ = ∑ x, (#(membership L x) - 1) := by
      apply sum_congr rfl
      intro x _
      split <;> omega
    _ = 12 := by
      rw [sum_tsub_distrib _ (fun x _ => (countSlots h x).1),tot]
      simp [V]

theorem singles (h : Layout L B) (i : S) :
    count (fun x => membership L x = {i}) = 4 - loadAt (dual L) i := by
  have eq : (univ.filter fun x => membership L x = {i}) =
      ((L i).filter fun x => ¬ 2 ≤ #(membership L x)) := by
    ext x
    simp only [mem_filter,mem_univ,true_and,← inside]
    constructor
    · intro e; simp [e]
    · rintro ⟨hi,hn⟩
      exact eq_singleton_iff_unique_mem.mpr ⟨hi,fun j hj =>
        card_le_one.mp (by omega) j hj i hi⟩
  rw [count,eq,used h]
  have c := card_filter_add_card_filter_not (s := L i) (fun x => 2 ≤ #(membership L x))
  rw [h.fours] at c
  omega

theorem endpoints (h : Layout L B) {e : E} {x y : V}
    (xy : x ≠ y) (hx : x ∈ B e) (hy : y ∈ B e) :
    x ∈ repeated L ∧ y ∈ repeated L ∧ Disjoint (membership L x) (membership L y) := by
  have many (u : V) (hu : u ∈ B e) : u ∈ repeated L := by
    have d : #(membership L u) = 1 + count (fun i => u ∈ B i) := (h.degrees u).1
    have b : 0 < count (fun i => u ∈ B i) := card_pos.mpr ⟨e,mem_filter.mpr ⟨mem_univ _,hu⟩⟩
    exact mem_filter.mpr ⟨mem_univ _,by omega⟩
  exact ⟨many x hx,many y hy,disjoint_left.mpr fun i hi hj =>
    h.apart x y xy ⟨i,inside.mp hi,inside.mp hj⟩ ⟨e,hx,hy⟩⟩
end A39.Prism
