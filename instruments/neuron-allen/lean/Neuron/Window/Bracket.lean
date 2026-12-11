import Neuron.Window.Threshold

set_option linter.unusedSectionVars false

/-!
# PREREG-3 Part A, items G7-G8: what a bracket means

corpus/neuron-allen/PREREG-3.md (sealed in commit 398881ce), PROGRAM 12.3. `Spike_x` is `Spike p x`, the run at
current `x`. G8 decides the existing `(L, U]` convention as written; nothing here relabels an old verdict.
-/

namespace Neuron.Window

open Neuron.GLIF1

/-! ## G7 · bracket semantics -/

/-- **G7 (a).** In any linear order, for every predicate `S` and every `R`, `L`, `U`: if `S x ↔ R < x` for all `x`,
`¬ S L` and `S U`, then `L ≤ R ∧ R < U`, i.e. `R ∈ [L, U)`. -/
theorem G7a {α : Type*} [LinearOrder α] (S : α → Prop) (R L U : α) (hS : ∀ x, S x ↔ R < x)
    (hL : ¬ S L) (hU : S U) : L ≤ R ∧ R < U :=
  ⟨not_lt.mp (fun h => hL ((hS L).mpr h)), (hS U).mp hU⟩

variable {K : Type*} [Field K] [LinearOrder K] [IsStrictOrderedRing K] {p : Params K}

/-- **G7 (b).** The finite window: under Hyp, for `N ≥ 1` and every `L`, `U`: no spike by step `N` at `L` and a
spike by step `N` at `U` iff `L ≤ R_N ∧ R_N < U`. -/
theorem G7b (h : Hyp p) (N : ℕ) (hN : 1 ≤ N) (L U : K) :
    ((¬ ∃ k, k ≤ N ∧ Spike p L k) ∧ (∃ k, k ≤ N ∧ Spike p U k)) ↔ (L ≤ R p N ∧ R p N < U) := by
  unfold R
  rw [G2a h L N hN, G2a h U N hN, not_lt]

/-- **G7 (c).** The infinite horizon: under Hyp (`[Archimedean K]`): no spike ever at `L` and some spike at `U`
iff `L ≤ θ·G ∧ θ·G < U`. -/
theorem G7c [Archimedean K] (h : Hyp p) (L U : K) :
    ((¬ ∃ k, Spike p L k) ∧ (∃ k, Spike p U k)) ↔ (L ≤ p.θ * p.G ∧ p.θ * p.G < U) := by
  rw [rheobase h L, rheobase h U, gt_iff_lt, gt_iff_lt, not_lt]

/-! ## G8 · what the existing bracket means, decided as written -/

/-- **G8 (a).** In a linear order: `(L < R ∧ R ≤ U ∧ R ≠ U) ↔ (L ≤ R ∧ R < U ∧ R ≠ L)`; the two conventions differ
only when `R` is an endpoint. -/
theorem G8a {α : Type*} [LinearOrder α] (L R U : α) :
    (L < R ∧ R ≤ U ∧ R ≠ U) ↔ (L ≤ R ∧ R < U ∧ R ≠ L) := by
  constructor
  · rintro ⟨h1, h2, h3⟩
    exact ⟨h1.le, lt_of_le_of_ne h2 h3, ne_of_gt h1⟩
  · rintro ⟨h1, h2, h3⟩
    exact ⟨lt_of_le_of_ne h1 (Ne.symm h3), h2.le, ne_of_lt h2⟩

/-- **G8 (b).** The upper end: under Hyp, if `θ·G = U` then for every `N` there is no spike by step `N` at `U`. -/
theorem G8b (h : Hyp p) (U : K) (hU : p.θ * p.G = U) (N : ℕ) : ¬ ∃ k, k ≤ N ∧ Spike p U k :=
  G2d h U hU.ge N

/-- **G8 (c).** The lower end: under Hyp, if `θ·G = L` then there is no spike at `L`, at any step. -/
theorem G8c (h : Hyp p) (L : K) (hL : p.θ * p.G = L) : ¬ ∃ k, Spike p L k := by
  rintro ⟨k, hk⟩
  exact G2d h L hL.ge k ⟨k, le_rfl, hk⟩

/-- The old reading of a bracket, `(L, U]`, as a general statement (it is false: G8 (d)). -/
def OldReading (α : Type*) [LinearOrder α] : Prop :=
  ∀ (S : α → Prop) (R L U : α), (∀ x, S x ↔ R < x) → ¬ S L → S U → L < R ∧ R ≤ U

/-- **G8 (d).** The old reading is not the theorem: "if `S x ↔ R < x` for all `x`, `¬ S L` and `S U` then
`L < R ∧ R ≤ U`" is false, at the witness `S x :⇔ 0 < x`, `R = L = 0`, `U = 1` (this is also red control RC10). -/
theorem G8d : ¬ OldReading K := by
  intro h
  have := h (fun x => (0 : K) < x) 0 0 1 (fun x => Iff.rfl) (lt_irrefl 0) one_pos
  exact lt_irrefl 0 this.1

end Neuron.Window
