import Mathlib.Tactic.Inclusion.Extension.IntervalDyadicReal.Tactic
import Mathlib.Data.Nat.Prime.Basic

/-! Kernel replay test, before any neuron theorem: can nanoda and con-leche replay a Mathlib proof by
`dyadic_interval` (this Mathlib's version has +, *, abs, pow; no exp) and one by `decide +kernel`? -/

namespace KTest

/-- `dyadic_interval`: a rational enclosure of a polynomial at a rational point. -/
theorem dyadic_poly : ((117 / 107 : ℚ) : ℝ) ^ 7 * 3 - 2 ∈ Set.Ioo (3.60 : ℝ) 3.61 := by
  dyadic_interval [prec := 30]

/-- `dyadic_interval` with abs. -/
theorem dyadic_abs : |(2 : ℝ) - (1.5 : ℝ) ^ 3| < (1.4 : ℝ) := by
  dyadic_interval [prec := 20]

/-- `decide +kernel`: a small arithmetic fact on ℕ checked by kernel evaluation. -/
theorem decide_kernel : ((List.range 200).map (fun k => k ^ 3)).sum = 396010000 := by
  decide +kernel

/-- `decide +kernel` on a predicate. -/
theorem decide_prime : Nat.Prime 1009 := by
  decide +kernel

end KTest
