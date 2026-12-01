import Mathlib

/-!
# cert-machine's challenge for Erdős #1038 (lane erdos1038-three-proofs, row K1N)

Written 2026-12-01 by cert-machine from Mathlib alone. It imports nothing of any claimant's package and defines
nothing: every constant it mentions is Mathlib's. NOT COMPILED when written (Phase A; this Mac lacks the disk for
Mathlib a3a10db0); it is compiled on the pod in step CHB, before any module of the release.

The subtype predicates are formal-conjectures' `erdos_1038` predicates word for word
(google-deepmind/formal-conjectures, FormalConjectures/ErdosProblems/1038.lean, last changed at 2c24ebe7eb2a,
file sha256 9f49a550734f63e1d4e012f36d885ed110b0c5e86a491ea49313431c7837d006):
* the infimum ranges over `f.Monic ∧ f ≠ 1 ∧ (f.roots.filter fun x => x ∈ Set.Icc (-1 : ℝ) 1).card = f.natDegree`
  (formal-conjectures' `erdos_1038.parts.i`);
* `sup_eq` is formal-conjectures' `erdos_1038.parts.ii` statement verbatim, whose predicate has no `f ≠ 1`.

formal-conjectures' `parts.i` asks for an `answer` that is `sorry` there, and D has no closed form in Mathlib, so the
infimum is stated as a window: it is `ENNReal.ofReal L` for a real `L` strictly between 1.834430475762661 and
1.834430475762662, and no admissible polynomial attains it. Which constant `L` is (the one-cut D) is NOT stated here;
that is rows K1W, FID and D3 of the pre-registration.
-/

open scoped Real ENNReal
open MeasureTheory Set

namespace CertMachine.Erdos1038Challenge

/-- The infimum lies strictly inside the 10⁻¹⁵ window and is not attained. -/
theorem inf_window : ∃ L : ℝ,
    (1834430475762661 / 10 ^ 15 : ℝ) < L ∧ L < (1834430475762662 / 10 ^ 15 : ℝ) ∧
    (⨅ f : {f : Polynomial ℝ // f.Monic ∧ f ≠ 1 ∧
      (f.roots.filter fun x => x ∈ Set.Icc (-1 : ℝ) 1).card = f.natDegree},
      volume {x | |f.1.eval x| < 1}) = ENNReal.ofReal L ∧
    ∀ f : {f : Polynomial ℝ // f.Monic ∧ f ≠ 1 ∧
      (f.roots.filter fun x => x ∈ Set.Icc (-1 : ℝ) 1).card = f.natDegree},
      ENNReal.ofReal L < volume {x | |f.1.eval x| < 1} := by
  sorry

/-- formal-conjectures' `erdos_1038.parts.ii`, the statement word for word. -/
theorem sup_eq : 2 * 2 ^ (1 / 2 : ℝ) =
    ⨆ f : {f : Polynomial ℝ // f.Monic ∧
    (f.roots.filter fun x => x ∈ Set.Icc (-1 : ℝ) 1).card = f.natDegree},
    volume {x | |f.1.eval x| < 1} := by
  sorry

/-- The equality case of the supremum: exactly the powers of `X² − 1`. -/
theorem sup_equality_case : ∀ f : {f : Polynomial ℝ // f.Monic ∧ f ≠ 1 ∧
      (f.roots.filter fun x => x ∈ Set.Icc (-1 : ℝ) 1).card = f.natDegree},
    (volume {x | |f.1.eval x| < 1} = ENNReal.ofReal (2 * Real.sqrt 2) ↔
      ∃ m : ℕ, 0 < m ∧ f.1 = (Polynomial.X ^ 2 - 1 : Polynomial ℝ) ^ m) := by
  sorry

end CertMachine.Erdos1038Challenge
