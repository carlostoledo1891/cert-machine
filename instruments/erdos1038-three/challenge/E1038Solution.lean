import Erdos1038.CompleteProof

/-!
# cert-machine's solution-side bridge for Erdős #1038 (lane erdos1038-three-proofs, rows BRB and K1N)

Written 2026-12-01 by cert-machine. NOT COMPILED when written (Phase A). It restates the three theorems of
`E1038Challenge.lean` with the same names and the same statements, character for character, and proves each from
Shouqiao Wang's `Erdos1038.mainTheorem` (ShouqiaoW/erdos at b43def81, 1038/lean). The proofs are cert-machine's;
nothing in them is trusted: Comparator and both kernels check them like every other proof in the closure, so a wrong
bridge can only make the row fail, never make it pass.

Repair rule (the pre-registration): if this file fails to elaborate, that is a fault of cert-machine's instrument, not
of the release. A repair may change the PROOFS freely and enters by a dated amendment showing its diff; the three
STATEMENTS may not change (they must stay equal to the challenge's, which is sealed).

`Erdos1038.MainTheorem` is a conjunction of 16 clauses (Statement.lean). The ones used here:
10, 11 the window on `L`; 12 `infimumLength = ofReal L`; 13 `supremumLength = ofReal (2√2)`;
14 strict non-attainment; 15 `(X² − 1)^m` admissible with volume `ofReal (2√2)`; 16 the equality case.
-/

open scoped Real ENNReal
open MeasureTheory Set

namespace CertMachine.Erdos1038Challenge

theorem inf_window : ∃ L : ℝ,
    (1834430475762661 / 10 ^ 15 : ℝ) < L ∧ L < (1834430475762662 / 10 ^ 15 : ℝ) ∧
    (⨅ f : {f : Polynomial ℝ // f.Monic ∧ f ≠ 1 ∧
      (f.roots.filter fun x => x ∈ Set.Icc (-1 : ℝ) 1).card = f.natDegree},
      volume {x | |f.1.eval x| < 1}) = ENNReal.ofReal L ∧
    ∀ f : {f : Polynomial ℝ // f.Monic ∧ f ≠ 1 ∧
      (f.roots.filter fun x => x ∈ Set.Icc (-1 : ℝ) 1).card = f.natDegree},
      ENNReal.ofReal L < volume {x | |f.1.eval x| < 1} := by
  obtain ⟨-, -, -, -, -, -, -, -, -, hL₁, hL₂, hinf, -, hlt, -, -⟩ := Erdos1038.mainTheorem
  -- `infimumLength`, `AdmissiblePolynomial`, `IsAdmissible`, `sublevelVolume` and `sublevelSet` unfold
  -- definitionally to the Mathlib-only expressions above
  exact ⟨Erdos1038.L, hL₁, hL₂, hinf, fun f => hlt f.1 f.2⟩

theorem sup_eq : 2 * 2 ^ (1 / 2 : ℝ) =
    ⨆ f : {f : Polynomial ℝ // f.Monic ∧
    (f.roots.filter fun x => x ∈ Set.Icc (-1 : ℝ) 1).card = f.natDegree},
    volume {x | |f.1.eval x| < 1} := by
  obtain ⟨-, -, -, -, -, -, -, -, -, -, -, -, hsup, -, hext, -⟩ := Erdos1038.mainTheorem
  have hc : (2 * 2 ^ (1 / 2 : ℝ) : ℝ≥0∞) = ENNReal.ofReal (2 * Real.sqrt 2) := by
    rw [ENNReal.ofReal_mul zero_le_two, Real.sqrt_eq_rpow,
      ← ENNReal.ofReal_rpow_of_nonneg zero_le_two (by norm_num)]
    norm_num
  rw [hc]
  apply le_antisymm
  · -- the witness (X² − 1)¹ attains ofReal (2√2)
    obtain ⟨hadm, hvol⟩ := hext 1 one_pos
    refine le_iSup_of_le ⟨(Polynomial.X ^ 2 - 1 : Polynomial ℝ) ^ 1, hadm.1, hadm.2.2⟩ ?_
    exact hvol.ge
  · -- every member of formal-conjectures' class is either the constant 1 (volume 0) or admissible for Wang
    refine iSup_le fun f => ?_
    by_cases h1 : f.1 = 1
    · have hempty : {x : ℝ | |f.1.eval x| < 1} = ∅ := by
        ext x
        simp [h1]
      rw [hempty, measure_empty]
      exact zero_le _
    · rw [← hsup]
      unfold Erdos1038.supremumLength
      exact le_iSup_of_le (⟨f.1, f.2.1, h1, f.2.2⟩ : Erdos1038.AdmissiblePolynomial) le_rfl

theorem sup_equality_case : ∀ f : {f : Polynomial ℝ // f.Monic ∧ f ≠ 1 ∧
      (f.roots.filter fun x => x ∈ Set.Icc (-1 : ℝ) 1).card = f.natDegree},
    (volume {x | |f.1.eval x| < 1} = ENNReal.ofReal (2 * Real.sqrt 2) ↔
      ∃ m : ℕ, 0 < m ∧ f.1 = (Polynomial.X ^ 2 - 1 : Polynomial ℝ) ^ m) := by
  obtain ⟨-, -, -, -, -, -, -, -, -, -, -, -, -, -, -, heq⟩ := Erdos1038.mainTheorem
  exact fun f => heq f.1 f.2

end CertMachine.Erdos1038Challenge
