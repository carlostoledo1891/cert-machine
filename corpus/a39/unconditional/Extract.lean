import Prism
open Finset
namespace A39.Prism
open Fibres
variable {Q : Table}

structure Index (Q : Table) where
  s : S → Z
  b : E → Z
  t : C → Fin 4 → Z
  si : Function.Injective s
  bi : Function.Injective b
  ti : ∀ c, Function.Injective (t c)
  slots : ∀ z, occ (Q z) = 0 ↔ ∃ i, s i = z
  bonds : ∀ z, occ (Q z) = 2 ↔ ∃ i, b i = z
  tris : ∀ c z, (Sum.inl c ∈ Q z ∧ occ (Q z) = 1) ↔ ∃ i, t c i = z

theorem indexing (h : isCover Q) : Nonempty (Index Q) := by
  obtain ⟨p,_,q,_⟩ := prismBranches h
  obtain ⟨s,si,sl⟩ := number _ ((order Q 0).trans p)
  obtain ⟨b,bi,bo⟩ := number _ ((order Q 2).trans q)
  have aux (c : C) := number _ ((many Q (Sum.inl c) 1).trans (junction h c).1)
  choose t ht using aux
  exact ⟨⟨s,b,t,si,bi,fun c => (ht c).1,sl,bo,fun c => (ht c).2⟩⟩

namespace Index
variable (a : Index Q)
def L (i : S) := points Q (a.s i)
def B (i : E) := points Q (a.b i)
def T (c : C) (i : Fin 4) := points Q (a.t c i)
def J (c : C) := univ.filter fun i => Sum.inl c ∈ Q (a.b i)
@[simp] theorem s0 (i : S) : occ (Q (a.s i)) = 0 := (a.slots _).mpr ⟨i,rfl⟩
@[simp] theorem b2 (i : E) : occ (Q (a.b i)) = 2 := (a.bonds _).mpr ⟨i,rfl⟩
theorem t1 (c : C) (i : Fin 4) : Sum.inl c ∈ Q (a.t c i) ∧ occ (Q (a.t c i)) = 1 :=
  (a.tris c _).mpr ⟨i,rfl⟩
@[simp] theorem memJ {i : E} {c : C} : i ∈ a.J c ↔ Sum.inl c ∈ Q (a.b i) := by simp [J]

theorem ordinary (h : isCover Q) {x y : V} (ne : x ≠ y) {i j : Z}
    (xi : x ∈ points Q i) (yi : y ∈ points Q i)
    (xj : x ∈ points Q j) (yj : y ∈ points Q j) : i = j :=
  (h.2 (Sum.inr x) (Sum.inr y) (by simp [ne])).1 i j
    (mem_points.mp xi) (mem_points.mp yi) (mem_points.mp xj) (mem_points.mp yj)

theorem cross (h : isCover Q) {x : V} {c : C} {i j : Z}
    (ci : Sum.inl c ∈ Q i) (xi : x ∈ points Q i)
    (cj : Sum.inl c ∈ Q j) (xj : x ∈ points Q j) : i = j :=
  (h.2 (Sum.inl c) (Sum.inr x) (by simp)).1 i j ci (mem_points.mp xi) cj (mem_points.mp xj)

theorem layout (h : isCover Q) : Layout a.L a.B := by
  constructor
  · intro i
    simpa [L] using size h (a.s i)
  · intro i
    have := size h (a.b i)
    rw [b2] at this
    unfold B
    omega
  · exact fun _ _ ne _ _ xi yi xj yj => a.si (ordinary h ne xi yi xj yj)
  · exact fun _ _ ne _ _ xi yi xj yj => a.bi (ordinary h ne xi yi xj yj)
  · rintro x y ne ⟨i,xi,yi⟩ ⟨j,xj,yj⟩
    have eq := ordinary h ne xi yi xj yj
    have := a.s0 i
    rw [eq,b2] at this
    contradiction
  · intro x
    simp only [L,B,mem_points]
    rw [recount (fun z => Sum.inr x ∈ Q z) a.si a.slots,
        recount (fun z => Sum.inr x ∈ Q z) a.bi a.bonds,many,many]
    obtain ⟨u,v⟩ := slot h x
    exact ⟨u, by omega⟩

theorem rows (h : isCover Q) (c : C) : Row a.B (a.J c) (a.T c) := by
  constructor
  · exact (recount (fun z => Sum.inl c ∈ Q z) a.bi a.bonds).trans
      ((many Q (Sum.inl c) 2).trans (junction h c).2)
  · intro i
    have := size h (a.t c i)
    rw [(a.t1 c i).2] at this
    unfold T
    omega
  · exact fun _ hi _ hj _ xi xj => a.bi (cross h (a.memJ.mp hi) xi (a.memJ.mp hj) xj)
  · intro x
    constructor
    · rintro ⟨i,xi⟩ ⟨j,hj,xj⟩
      have eq := cross h (a.t1 c i).1 xi (a.memJ.mp hj) xj
      have := (a.t1 c i).2
      rw [eq,b2] at this
      contradiction
    · intro no
      obtain ⟨z,cz,xz⟩ := (h.2 (Sum.inl c) (Sum.inr x) (by simp)).2.mpr (by simp [sameLine])
      have lb : 0 < occ (Q z) := card_pos.mpr ⟨Sum.inl c,mem_filter.mpr ⟨cz,rfl⟩⟩
      have ub := occ_bound h z
      by_cases two : occ (Q z) = 2
      · obtain ⟨i,rfl⟩ := (a.bonds _).mp two
        exact False.elim (no ⟨i,a.memJ.mpr cz,mem_points.mpr xz⟩)
      obtain ⟨i,rfl⟩ := (a.tris c _).mp ⟨cz,by omega⟩
      exact ⟨i,mem_points.mpr xz⟩
  · exact fun _ i j xi xj => a.ti c (cross h (a.t1 c i).1 xi (a.t1 c j).1 xj)

/-- Two special points sharing a junction would share two different blocks. -/
theorem different (h : isCover Q) : Function.Injective a.J := by
  intro c d eq
  by_contra ne
  obtain ⟨i,j,ij,ji⟩ := card_eq_two.mp (a.rows h c).size
  have hit (k : E) (hk : k ∈ a.J c) : Sum.inl c ∈ Q (a.b k) ∧ Sum.inl d ∈ Q (a.b k) :=
    ⟨a.memJ.mp hk,a.memJ.mp (eq ▸ hk)⟩
  obtain ⟨ic,id⟩ := hit i (by simp [ji])
  obtain ⟨jc,jd⟩ := hit j (by simp [ji])
  exact ij (a.bi ((h.2 (Sum.inl c) (Sum.inl d) (by simp [ne])).1 _ _ ic id jc jd))

theorem done (h : isCover Q) : Completion a.L a.B a.J a.T := by
  refine ⟨a.rows h,a.different h,?_,?_⟩
  · intro x y
    constructor
    · rintro ⟨ne,noS,noB⟩
      obtain ⟨z,xz,yz⟩ := (h.2 (Sum.inr x) (Sum.inr y) (by simp [ne])).2.mpr (by simp [sameLine])
      have xz' := mem_points.mpr xz
      have yz' := mem_points.mpr yz
      have oz : occ (Q z) = 1 := by
        by_cases c : occ (Q z) = 0
        · obtain ⟨i,rfl⟩ := (a.slots _).mp c
          exact False.elim (noS ⟨i,xz',yz'⟩)
        by_cases d : occ (Q z) = 2
        · obtain ⟨i,rfl⟩ := (a.bonds _).mp d
          exact False.elim (noB ⟨i,xz',yz'⟩)
        have := occ_bound h z
        omega
      obtain ⟨b,hb⟩ := card_pos.mp (show 0 < occ (Q z) by omega)
      rcases b with c|v
      · obtain ⟨i,rfl⟩ := (a.tris c _).mp ⟨(mem_filter.mp hb).1,oz⟩
        exact ⟨ne,c,i,xz',yz'⟩
      · have := (mem_filter.mp hb).2
        contradiction
    · rintro ⟨ne,c,i,xi,yi⟩
      have m := (a.t1 c i).2
      refine ⟨ne,?_,?_⟩
      · rintro ⟨j,xj,yj⟩
        rw [ordinary h ne xi yi xj yj,s0] at m
        contradiction
      · rintro ⟨j,xj,yj⟩
        rw [ordinary h ne xi yi xj yj,b2] at m
        contradiction
  · rintro x y ne c d ⟨i,xi,yi⟩ ⟨j,xj,yj⟩
    have eq := ordinary h ne xi yi xj yj
    obtain ⟨hc,k⟩ := a.t1 c i
    have hd := (a.t1 d j).1
    rw [← eq] at hd
    exact Sum.inl.inj (card_le_one.mp k.le _ (mem_filter.mpr ⟨hc,rfl⟩) _ (mem_filter.mpr ⟨hd,rfl⟩))
end Index

def Relaxed := ∃ L B J T, Layout L B ∧ Completion L B J T

theorem extract : Tiles 2 3 16 37 → Relaxed := by
  rintro ⟨Q,h⟩
  obtain ⟨a⟩ := indexing h
  exact ⟨_,_,_,_,a.layout h,a.done h⟩

theorem sufficient (no : ¬ Relaxed) : Optimal 21 :=
  Fibres.G.remaining.mpr (fun q => no (extract q))

#print axioms extract
#print axioms sufficient
end A39.Prism
