import Projection
import Degrees
open Finset
namespace A39.Fibres
abbrev Cell := Fin 3 × Fin 5
abbrev Core := Fin 31 → Finset Cell

def project (Q : Table) : Core := fun z => univ.filter fun j => Sum.inl j ∈ Q z

def frequency (P : Core) (j : Cell) (i : ℕ) :=
  ∑ z, if j ∈ P z ∧ #(P z) = i then 1 else 0

def howMany (P : Core) (i : ℕ) := ∑ z, if #(P z) = i then 1 else 0

/-- A finite classification problem solely on the fifteen cells.
    It makes no reference to an assignment of the seven outside points. -/
structure Shape (P : Core) : Prop where
  small : ∀ z, #(P z) ≤ 3
  pairs : ∀ a b : Cell, a ≠ b →
    (∀ i j, a ∈ P i → b ∈ P i → a ∈ P j → b ∈ P j → i = j) ∧
      ((∃ i, a ∈ P i ∧ b ∈ P i) ↔ a.1 ≠ b.1 ∧ a.2 ≠ b.2)
  types : (howMany P 0 = 1 ∧ howMany P 1 = 0 ∧ howMany P 2 = 15 ∧ howMany P 3 = 15) ∨
          (howMany P 0 = 0 ∧ howMany P 1 = 3 ∧ howMany P 2 = 12 ∧ howMany P 3 = 16)
  cells : ∀ i, (frequency P i 1 = 0 ∧ frequency P i 2 = 2 ∧ frequency P i 3 = 3) ∨
               (frequency P i 1 = 1 ∧ frequency P i 2 = 0 ∧ frequency P i 3 = 4)

def Names (P : Core) (D : Masks) :=
  ∃ (e : Fin 15 ≃ Cell) (M : Fin 31 → ℕ),
    Function.Injective M ∧ (∀ b, b ∈ D ↔ ∃ z, M z = b) ∧
    ∀ z i, (M z).testBit i = true ↔ ∃ j : Fin 15, j.val = i ∧ e j ∈ P z

theorem projected {Q : Table} (h : isCover Q) : Shape (project Q) := by
  have eq (z : Fin 31) : #(project Q z) = occ (Q z) := by
    apply card_bij (fun j _ => Sum.inl j)
    · intro j hj
      exact mem_filter.mpr ⟨(mem_filter.mp hj).2,rfl⟩
    · intro a _ b _ e
      exact Sum.inl.inj e
    · intro b hb
      rcases b with b|x
      · exact ⟨b,mem_filter.mpr ⟨mem_univ _,(mem_filter.mp hb).1⟩,rfl⟩
      · have := (mem_filter.mp hb).2
        contradiction
  constructor
  · intro z
    rw [eq]
    exact occ_bound h z
  · intro a b ne
    obtain ⟨u,v⟩ := h.2 (Sum.inl a) (Sum.inl b) (by simp [ne])
    rw [← rook_iff] at v
    simpa [project,rook,not_or] using And.intro u v
  · unfold howMany
    simp_rw [eq]
    exact gridBranches h
  · intro j
    have e (i : ℕ) : frequency (project Q) j i = mult Q (Sum.inl j) i := by
      unfold frequency mult
      simp_rw [eq]
      simp [project]
    simp_rw [e]
    exact cell h j

theorem names_iff (Q : Table) (D : Masks) : Names (project Q) D ↔ Projects Q D := by
  simp [Names,Projects,project]
end A39.Fibres
