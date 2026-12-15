import Kill
open Finset
namespace A39.Fibres
abbrev Grid := Board 3 5 7
abbrev Table := Fin 31 → Finset Grid

/-- Number the 15 cells in any order. Numbering the blocks is immaterial.
    The mask of each block describes exactly its intersection with the grid. -/
def Projects (Q : Table) (D : Masks) : Prop :=
  ∃ (e : Fin 15 ≃ Fin 3 × Fin 5) (M : Fin 31 → ℕ),
    Function.Injective M ∧ (∀ b, b ∈ D ↔ ∃ z, M z = b) ∧
    ∀ z i, (M z).testBit i = true ↔ ∃ j : Fin 15, j.val = i ∧ Sum.inl (e j) ∈ Q z

def star (Q : Table) (x : Fin 7) : Finset (Fin 31) :=
  univ.filter fun z => Sum.inr x ∈ Q z

variable {Q : Table}
theorem star_size (h : isCover Q) (x : Fin 7) : #(star Q x) = 7 := by
  let v : Grid := Sum.inr x
  let f := fun (z : Fin 31) (y : Grid) =>
    if v ∈ Q z ∧ y ∈ Q z ∧ y ≠ v then 1 else 0
  have row (z : Fin 31) : (∑ y, f z y) = if v ∈ Q z then 3 else 0 := by
    by_cases hv : v ∈ Q z
    · have er : univ.filter (fun y => v ∈ Q z ∧ y ∈ Q z ∧ y ≠ v) = (Q z).erase v := by
        ext y
        simp [hv,and_comm]
      unfold f
      rw [sum_boole,er,card_erase_of_mem hv,h.1 z,ite_eq_left hv]
      rfl
    · simp [f,hv]
  have col (y : Grid) : (∑ z, f z y) = if y ≠ v then 1 else 0 := by
    by_cases ne : y = v
    · simp [f,ne]
    obtain ⟨unq,hits⟩ := h.2 v y (Ne.symm ne)
    obtain ⟨a,ha,hb⟩ := hits.mpr (by simp [sameLine,v])
    have u : univ.filter (fun z => v ∈ Q z ∧ y ∈ Q z ∧ y ≠ v) = {a} := by
      ext b
      simp only [mem_filter,mem_univ,true_and,mem_singleton]
      exact ⟨fun m => unq b a m.1 m.2.1 ha hb,fun e => e.symm ▸ And.intro ha ⟨hb,ne⟩⟩
    unfold f
    rw [sum_boole,u,card_singleton,ite_eq_left ne]
    rfl
  have tot : (∑ z, ∑ y, f z y) = 21 := by
    rw [sum_comm]
    simp_rw [col]
    rw [sum_boole,show (univ.filter fun y => y ≠ v) = univ.erase v from by ext; simp,
        card_erase_of_mem (mem_univ v)]
    simp [Grid,Board]
  simp_rw [row] at tot
  rw [← sum_filter,sum_const] at tot
  change #(star Q x) * 3 = 21 at tot
  omega

theorem external (h : isCover Q) (z : Fin 31) : ∃ x, Sum.inr x ∈ Q z := by
  by_contra! bad
  have eq : (Q z).filter (fun v => inside v) = Q z := by
    ext v
    rcases v with p|x
    · rw [mem_filter]; simp [inside]
    · simp [bad x]
  have k := occ_bound h z
  rw [occ,eq,h.1 z] at k
  omega

theorem lift {D : Masks} (h : isCover Q) (pr : Projects Q D) :
    ∃ f, Lift D (List.range 15) f := by
  obtain ⟨e,M,inj,mem,bits⟩ := pr
  let f := fun x => (star Q x).image M
  have hit (x : Fin 7) (b : ℕ) :
      b ∈ f x ↔ ∃ z, Sum.inr x ∈ Q z ∧ M z = b := by simp [f,star]
  refine ⟨f,?_,?_,?_⟩
  · intro x
    have unique (j : Fin 15) (a b : Fin 31) (xa : Sum.inr x ∈ Q a)
        (xb : Sum.inr x ∈ Q b) (ja : Sum.inl (e j) ∈ Q a) (jb : Sum.inl (e j) ∈ Q b) :
        a = b := (h.2 (Sum.inr x) (Sum.inl (e j)) (by simp)).1 a b xa ja xb jb
    constructor
    · exact (card_image_of_injective _ inj).trans (star_size h x)
    · intro b hb
      obtain ⟨z,_,mz⟩ := (hit x b).mp hb
      exact (mem b).mpr ⟨z,mz⟩
    · intro i hi
      let j : Fin 15 := ⟨i,List.mem_range.mp hi⟩
      obtain ⟨a,xa,ja⟩ := (h.2 (Sum.inr x) (Sum.inl (e j)) (by simp)).2.mpr
        (by simp [sameLine])
      exact ⟨M a,(hit x _).mpr ⟨a,xa,rfl⟩,(bits a i).mpr ⟨j,rfl,ja⟩⟩
    · intro a ha b hb i ia ib
      obtain ⟨z,xz,rfl⟩ := (hit x a).mp ha
      obtain ⟨w,xw,rfl⟩ := (hit x b).mp hb
      obtain ⟨j,ej,jz⟩ := (bits z i).mp ia
      obtain ⟨k,ek,kw⟩ := (bits w i).mp ib
      have jk : k = j := Fin.ext (ek.trans ej.symm)
      subst k
      exact congrArg M (unique j z w xz xw jz kw)
    · intro a ha
      obtain ⟨z,_,rfl⟩ := (hit x a).mp ha
      by_cases zero : M z = 0
      · exact .inl zero
      right
      by_contra! bad
      apply zero
      apply Nat.eq_of_testBit_eq
      intro i
      rw [Nat.zero_testBit]
      by_contra! pos
      have bt : (M z).testBit i = true := by simpa using pos
      obtain ⟨j,rfl,_⟩ := (bits z i).mp bt
      exact bad _ (List.mem_range.mpr j.isLt) bt
  · intro b hb
    obtain ⟨z,rfl⟩ := (mem b).mp hb
    obtain ⟨x,hx⟩ := external h z
    exact ⟨x,(hit x _).mpr ⟨z,hx,rfl⟩⟩
  · intro x y ne
    obtain ⟨unq,hits⟩ := h.2 (Sum.inr x) (Sum.inr y) (by simp [ne])
    obtain ⟨a,xa,ya⟩ := hits.mpr (by simp [sameLine])
    refine ⟨M a,(hit x _).mpr ⟨a,xa,rfl⟩,(hit y _).mpr ⟨a,ya,rfl⟩,?_⟩
    intro b xb yb
    obtain ⟨c,xc,rfl⟩ := (hit x b).mp xb
    obtain ⟨d,yd,dc⟩ := (hit y _).mp yb
    have u := inj dc
    subst d
    exact congrArg M (unq c a xc yd xa ya)
end A39.Fibres
