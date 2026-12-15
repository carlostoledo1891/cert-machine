import Arcs
open Finset Endgame
namespace A39.Prism

def triangle (f : Order) (S : Finset V) (k : ℕ) : Prop :=
  ∃ u v, arc u v = k ∧ u ≠ v ∧ f u ∈ S ∧ f v ∈ S

theorem triangle_bits {x y z : V} (hy : y < x) (hz : z < y) (f : Order) (k : ℕ) :
    (clique x y z).testBit k = true ↔ triangle f {f x,f y,f z} k := by
  simp only [clique,Nat.testBit_or,Bool.or_eq_true,Nat.testBit_two_pow,decide_eq_true_eq,
    triangle,mem_insert,mem_singleton,f.injective.eq_iff]
  constructor
  · have xy := hy.ne'
    have xz := (hz.trans hy).ne'
    have yz := hz.ne'
    rintro (((e|e)|(e|e))|(e|e))
    · exact ⟨x,y,e,xy,by simp⟩
    · exact ⟨y,x,e,Ne.symm xy,by simp⟩
    · exact ⟨x,z,e,xz,by simp⟩
    · exact ⟨z,x,e,Ne.symm xz,by simp⟩
    · exact ⟨y,z,e,yz,by simp⟩
    · exact ⟨z,y,e,Ne.symm yz,by simp⟩
  · rintro ⟨u,v,rfl,ne,(rfl|rfl|rfl),(rfl|rfl|rfl)⟩ <;> simp_all

theorem tri_vertices (x y z v : V) (f : Order) :
    (tri x y z).1.testBit v.val = true ↔ f v ∈ ({f x,f y,f z} : Finset V) := by
  simp only [tri,Nat.testBit_or,Bool.or_eq_true,bitPoint,mem_insert,mem_singleton,f.injective.eq_iff]
  simp [or_assoc,eq_comm]

abbrev T4 := Fin 4 → Finset V
variable {f : Order} {T : T4} {B : E → Finset V} {J : Finset E} {g : ℕ}
def active (f : Order) (T : T4) (I : Finset (Fin 4)) (x : V) :=
  ∃ i ∈ I, f x ∈ T i
def relation (f : Order) (T : T4) (I : Finset (Fin 4)) (k : ℕ) :=
  ∃ i ∈ I, triangle f (T i) k
def fits (f : Order) (T : T4) (g : ℕ) := ∀ x y : V, x ≠ y → common T (f x) (f y) →
  g.testBit (arc x y) = true

theorem allowed_triple (h : Row B J T) (fit : fits f T g)
    (x : V) (t : List V) (hi : ∀ v ∈ t, x > v)
    (i : Fin 4) (hx : f x ∈ T i) (inlist : ∀ v, f v ∈ T i → v ∈ x::t) :
    ∃ d ∈ options g x, (∀ v, d.1.testBit v.val = true ↔ f v ∈ T i) ∧
      ∀ k, d.2.testBit k = true ↔ triangle f (T i) k := by
  have aux (y z : V) (hz : z < y) (eq : T i = {f x,f y,f z}) (hy : y < x) :
      tri x y z ∈ options g x := by
    have ok (a b : V) (lt : b < a) (ma : f a ∈ T i) (mb : f b ∈ T i) :=
      fit a b lt.ne' ⟨i,ma,mb⟩
    have my : f y ∈ T i := by simp [eq]
    have mz : f z ∈ T i := by simp [eq]
    exact List.mem_flatMap.mpr ⟨y,List.mem_filter.mpr ⟨List.mem_finRange y,
      by simp [hy,ok _ _ hy hx my]⟩,List.mem_map.mpr ⟨z,List.mem_filter.mpr ⟨List.mem_finRange z,
      by simp [hz,ok _ _ (hz.trans hy) hx mz,ok _ _ hz my mz]⟩,rfl⟩⟩
  have card : #((T i).erase (f x)) = 2 := by rw [card_erase_of_mem hx,h.triples]
  obtain ⟨a,b,ne,e⟩ := card_eq_two.mp card
  obtain ⟨u,rfl⟩ := f.surjective a
  obtain ⟨v,rfl⟩ := f.surjective b
  have lt (w : V) (m : f w ∈ (T i).erase (f x)) : w < x := by
    obtain ⟨neq,mem⟩ := mem_erase.mp m
    exact hi w ((List.mem_cons.mp (inlist _ mem)).resolve_left (fun t => neq (congrArg f t)))
  have eq : T i = {f x,f u,f v} := by rw [← e,insert_erase hx]
  have good : ∃ y z, z < y ∧ y < x ∧ T i = {f x,f y,f z} := by
    rcases lt_or_gt_of_ne (fun t : u = v => ne (congrArg f t)) with l|l
    · exact ⟨v,u,l,lt _ (by simp [e]),by rw [pair_comm (f v) (f u)]; exact eq⟩
    · exact ⟨u,v,l,lt _ (by simp [e]),eq⟩
  obtain ⟨y,z,hz,hy,eq⟩ := good
  exact ⟨_,aux y z hz eq hy,fun w => by rw [eq]; exact tri_vertices _ _ _ _ _,
    fun k => by rw [eq]; exact triangle_bits hy hz _ _⟩
end A39.Prism
