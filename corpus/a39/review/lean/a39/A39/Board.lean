import A39.Geometry
import Mathlib.Data.Fintype.Sum
import Mathlib.Data.Fintype.Prod

/-! Both residual graphs are complements of rook graphs plus outside points.
No reference to the code, the enumeration order or a solver in `Tiles`. -/
open Finset
namespace A39
abbrev Board (r c k : ℕ) := (Fin r × Fin c) ⊕ Fin k

variable {r c k m : ℕ}
def sameLine (x y : Board r c k) : Prop :=
  ∃ a b d e, x = Sum.inl (a,b) ∧ y = Sum.inl (d,e) ∧ (a = d ∨ b = e)

def Tiles (r c k m : ℕ) : Prop :=
  ∃ Q : Fin m → Finset (Board r c k), (∀ z, #(Q z) = 4) ∧
    ∀ x y, x ≠ y →
      (∀ a b, x ∈ Q a → y ∈ Q a → x ∈ Q b → y ∈ Q b → a = b) ∧
      ((∃ a, x ∈ Q a ∧ y ∈ Q a) ↔ ¬sameLine x y)

def together {t : ℕ} (R : Fin t → Finset P) (i j : P) :=
  ∃ z, i ∈ R z ∧ j ∈ R z

structure Frame (R : Fin r → Finset P) (C : Fin c → Finset P) : Prop where
  row : ∀ i, #(R i) = c
  col : ∀ j, #(C j) = r
  rows : ∀ a b i, i ∈ R a → i ∈ R b → a = b
  cols : ∀ a b i, i ∈ C a → i ∈ C b → a = b
  cross : ∀ a b, (R a ∩ C b).Nonempty

theorem extend {D : Type} [Fintype D] (f : D → P) (hf : Function.Injective f)
    (hk : Fintype.card D + k = 22) :
    ∃ e : (D ⊕ Fin k) ≃ P, ∀ d, e (Sum.inl d) = f d := by
  classical
  let h := Equiv.ofInjective f hf
  have hc : Fintype.card {x : P // x ∉ Set.range f} = k := by
    rw [Fintype.card_subtype_compl,Fintype.card_fin,← Fintype.card_congr h]
    omega
  let g := (Fintype.equivFinOfCardEq hc).symm
  refine ⟨(Equiv.sumCongr h g).trans (Equiv.sumCompl fun i => i ∈ Set.range f),?_⟩
  intro d
  rfl

theorem label {R : Fin r → Finset P} {C : Fin c → Finset P}
    (h : Frame R C) (n : r*c+k = 22) :
    ∃ e : Board r c k ≃ P, ∀ x y, sameLine x y ↔
      together R (e x) (e y) ∨ together C (e x) (e y) := by
  choose t ht using h.cross
  have mem (a : Fin r) (b : Fin c) := mem_inter.mp (ht a b)
  let f : Fin r × Fin c → P := fun p => t p.1 p.2
  have hf : Function.Injective f := by
    rintro ⟨a,b⟩ ⟨u,v⟩ eq
    change t a b = t u v at eq
    exact Prod.ext (h.rows a u _ (mem a b).1 (eq.symm ▸ (mem u v).1))
      (h.cols b v _ (mem a b).2 (eq.symm ▸ (mem u v).2))
  obtain ⟨e,he⟩ := extend (k := k) f hf (by simpa using n)
  have root (a : Fin r) : R a = univ.image fun b => t a b := by
    symm
    apply eq_of_subset_of_card_le
    · exact image_subset_iff.mpr fun b _ => (mem a b).1
    · have inj : Function.Injective (t a) := fun b d eq =>
        h.cols b d _ (mem a b).2 (eq.symm ▸ (mem a d).2)
      rw [card_image_of_injective _ inj, h.row,card_univ,Fintype.card_fin]
  have column (b : Fin c) : C b = univ.image fun a => t a b := by
    symm
    apply eq_of_subset_of_card_le
    · exact image_subset_iff.mpr fun a _ => (mem a b).2
    · have inj : Function.Injective (fun a => t a b) := fun a d eq =>
        h.rows a d _ (mem a b).1 ((show t d b = t a b from eq.symm) ▸ (mem d b).1)
      rw [card_image_of_injective _ inj, h.col,card_univ,Fintype.card_fin]
  have ea (a : Fin r) (b : Fin c) : e (Sum.inl (a,b)) = t a b := he _
  have back (a : Fin r) (b : Fin c) (x) (eq : t a b = e x) :
      x = Sum.inl (a,b) := e.injective (eq.symm.trans (ea a b).symm)
  refine ⟨e,fun x y => ⟨?_,?_⟩⟩
  · rintro ⟨a,b,d,l,rfl,rfl,heq⟩
    rw [ea,ea]
    rcases heq with rfl|rfl
    · exact .inl ⟨a,(mem a b).1,(mem a l).1⟩
    · exact .inr ⟨b,(mem a b).2,(mem d b).2⟩
  · rintro (⟨a,hx,hy⟩|⟨b,hx,hy⟩)
    · rw [root] at hx hy
      obtain ⟨b,_,hb⟩ := mem_image.mp hx
      obtain ⟨d,_,hd⟩ := mem_image.mp hy
      exact ⟨a,b,a,d,back a b x hb,back a d y hd,.inl rfl⟩
    · rw [column] at hx hy
      obtain ⟨a,_,ha⟩ := mem_image.mp hx
      obtain ⟨d,_,hd⟩ := mem_image.mp hy
      exact ⟨a,b,d,b,back a b x ha,back d b y hd,.inr rfl⟩

variable {X : Book 22}
def fours (X : Book 22) := univ.filter fun a => size X a = 4

theorem count4 (X : Book 22) : #(fours X) + (#(low X) + #(high X)) = 39 := by
  have eq : fours X = (low X ∪ high X)ᶜ := by
    ext a
    simp [fours]
    omega
  have dis : Disjoint (low X) (high X) := by
    apply disjoint_left.mpr
    intro a ha hb
    exact (low_iff.mp ha).asymm (high_iff.mp hb)
  rw [eq,← card_union_of_disjoint dis,card_compl,Fintype.card_fin]
  have b := card_le_univ (low X ∪ high X)
  rw [Fintype.card_fin] at b
  omega

def uses (X : Book 22) (S : Finset Coord) (i j : P) :=
  ∃ a ∈ S, X i a ∧ X j a

noncomputable def number {D : Type} {t : ℕ} {S : Finset D} (h : #S = t) :
    Fin t ≃ ↥S :=
  (Fintype.equivFinOfCardEq ((Fintype.card_coe S).trans h)).symm

theorem toTiles {R : Fin r → Finset P} {C : Fin c → Finset P}
    (h : Good X) (frame : Frame R C) (n : r*c+k=22) (four : #(fours X)=m)
    (edges : ∀ i j, i ≠ j → (uses X (fours X) i j ↔
      ¬(together R i j ∨ together C i j))) : Tiles r c k m := by
  obtain ⟨e,he⟩ := label frame n
  let z := number four
  let Q (s : Fin m) := (block X (z s).val).map e.symm.toEmbedding
  have mem (s : Fin m) (x) : x ∈ Q s ↔ X (e x) (z s).val := by
    simp [Q]
  refine ⟨Q,fun s => ?_,fun x y hxy => ?_⟩
  · rw [show Q s = _ from rfl,card_map,size_block]
    exact (mem_filter.mp (z s).property).2
  · have ne := e.injective.ne hxy
    constructor
    · intro a b i j u v
      exact z.injective (Subtype.ext (linear h ne ((mem a x).mp i) ((mem a y).mp j)
        ((mem b x).mp u) ((mem b y).mp v)))
    · rw [he,← edges _ _ ne]
      simp_rw [mem]
      constructor
      · rintro ⟨a,ha,hb⟩
        exact ⟨_,(z a).property,ha,hb⟩
      · rintro ⟨a,ha,hx,hy⟩
        obtain ⟨s,hs⟩ := z.surjective ⟨a,ha⟩
        exact ⟨s,by rw [hs]; exact hx,by rw [hs]; exact hy⟩
end A39
