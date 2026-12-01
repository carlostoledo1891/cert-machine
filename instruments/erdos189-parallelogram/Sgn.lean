import FormalConjectures.ErdosProblems.«189»

/-!
# cert-machine, lane erdos189-parallelogram, row SGN (corpus/erdos189-parallelogram/PREREG.md)

Which way round formal-conjectures' `IsCcwConvexPolygon` turns, and that the area term of the parallelogram variant is
positive on every quadrilateral it admits, decided by the kernel instead of by a review.

Written by cert-machine on 2026-12-01, before any run, from Mathlib and formal-conjectures at 9097e2f9 alone: it
imports no line of the claimant's file. Its first lemma, `area_eq`, goes through the same Mathlib definitions any proof
of that identity must use (the oriented angle as the argument of the Kähler form, whose imaginary part is the area
form, which is a 2×2 determinant in the standard basis); the claimant's file proves the same identity
(`E189.area_coordinates`), which this file neither imports nor copies.

Not compiled when sealed (the Mac had no v4.33.1 toolchain). A failure to elaborate is a fault of this instrument:
REFUSED (instrument), repaired only by a dated amendment that may change proofs freely and statements only toward the
three registered in PREREG.md.

The square used: p00 = (0,0), p01 = (0,1), p11 = (1,1), p10 = (1,0), coordinates (x, y) with x to the right and y up.
Listed p00, p01, p11, p10 it goes up, right, down: clockwise in that picture.
-/

open Affine EuclideanGeometry

namespace CertMachine.E189Sgn

/-- The point with coordinates `x`, `y`. -/
noncomputable def pt (x y : ℝ) : ℝ² := WithLp.toLp 2 ![x, y]

@[simp] theorem pt_zero (x y : ℝ) : pt x y 0 = x := by simp [pt]
@[simp] theorem pt_one (x y : ℝ) : pt x y 1 = y := by simp [pt]

/-- The two lengths times the sine of the oriented angle at `b` is the determinant of `a - b` and `c - b` in the
standard basis, whose orientation is formal-conjectures' instance (2d.lean:38–39). -/
theorem area_eq (a b c : ℝ²) :
    dist a b * dist b c * (∡ a b c).sin =
      (a 0 - b 0) * (c 1 - b 1) - (a 1 - b 1) * (c 0 - b 0) := by
  set o : Orientation ℝ ℝ² (Fin 2) := Module.Oriented.positiveOrientation with ho
  have hab : dist a b = ‖a - b‖ := dist_eq_norm a b
  have hbc : dist b c = ‖c - b‖ := by rw [dist_comm]; exact dist_eq_norm c b
  have hang : (∡ a b c) = o.oangle (a - b) (c - b) := rfl
  rw [hab, hbc, hang]
  -- ‖x‖ ‖y‖ sin (arg (kahler x y)) = ‖kahler x y‖ sin (arg …) = im (kahler x y) = areaForm x y
  have hk : ‖a - b‖ * ‖c - b‖ = ‖o.kahler (a - b) (c - b)‖ := (o.norm_kahler _ _).symm
  rw [hk, Orientation.oangle, Real.Angle.sin_coe, Complex.norm_mul_sin_arg, o.kahler_apply_apply]
  simp only [Complex.add_im, Complex.ofReal_im, Complex.real_smul, Complex.mul_im, Complex.ofReal_re,
    Complex.I_im, Complex.I_re, mul_one, mul_zero, zero_add, add_zero]
  rw [o.areaForm_to_volumeForm, o.volumeForm_robust (EuclideanSpace.basisFun (Fin 2) ℝ) rfl,
    Module.Basis.det_apply, Matrix.det_fin_two]
  simp [Module.Basis.toMatrix_apply, EuclideanSpace.basisFun_toBasis, PiLp.basisFun_repr] <;> ring

/-- A positive determinant gives the sign `1`. -/
theorem sign_eq_one_of_det_pos {a b c : ℝ²}
    (h : 0 < (a 0 - b 0) * (c 1 - b 1) - (a 1 - b 1) * (c 0 - b 0)) : (∡ a b c).sign = 1 := by
  rw [← area_eq] at h
  rw [Real.Angle.sign, sign_eq_one_iff]
  by_contra hs
  push_neg at hs
  exact absurd h (not_lt.2 (mul_nonpos_of_nonneg_of_nonpos (mul_nonneg dist_nonneg dist_nonneg) hs))

/-- A negative determinant rules out the sign `1`. -/
theorem sign_ne_one_of_det_neg {a b c : ℝ²}
    (h : (a 0 - b 0) * (c 1 - b 1) - (a 1 - b 1) * (c 0 - b 0) < 0) : (∡ a b c).sign ≠ 1 := by
  rw [← area_eq] at h
  intro hs
  rw [Real.Angle.sign, sign_eq_one_iff] at hs
  exact absurd h (not_lt.2 (mul_nonneg (mul_nonneg dist_nonneg dist_nonneg) hs.le))

/-- `line[ℝ, a, b] ∥ line[ℝ, c, d]` when `a - b = c - d`. -/
theorem parallel_of_eq {a b c d : ℝ²} (h : a -ᵥ b = c -ᵥ d) : line[ℝ, a, b] ∥ line[ℝ, c, d] := by
  rw [AffineSubspace.affineSpan_pair_parallel_iff_vectorSpan_eq, vectorSpan_pair, vectorSpan_pair, h]

/-- `line[ℝ, a, b] ∥ line[ℝ, c, d]` when `a - b = -(c - d)`. -/
theorem parallel_of_eq_neg {a b c d : ℝ²} (h : a -ᵥ b = -(c -ᵥ d)) : line[ℝ, a, b] ∥ line[ℝ, c, d] := by
  rw [AffineSubspace.affineSpan_pair_parallel_iff_vectorSpan_eq, vectorSpan_pair, vectorSpan_pair, h]
  first
  | exact Submodule.span_singleton_neg (c -ᵥ d)
  | simpa using (Submodule.span_neg (R := ℝ) ({c -ᵥ d} : Set ℝ²))

/-- (i) The unit square listed p00, p01, p11, p10 (clockwise in the usual picture) is admitted by
`IsCcwConvexPolygon`, its area term is 1, and both pairs of opposite sides are parallel. -/
theorem sgn_i :
    IsCcwConvexPolygon ![pt 0 0, pt 0 1, pt 1 1, pt 1 0] ∧
      dist (pt 0 0) (pt 0 1) * dist (pt 0 1) (pt 1 1) * (∡ (pt 0 0) (pt 0 1) (pt 1 1)).sin = 1 ∧
      (line[ℝ, pt 0 0, pt 0 1] ∥ line[ℝ, pt 1 1, pt 1 0] ∧
        line[ℝ, pt 0 0, pt 1 0] ∥ line[ℝ, pt 0 1, pt 1 1]) := by
  refine ⟨?_, ?_, ?_, ?_⟩
  · rw [isCcwConvexPolygon_four]
    refine ⟨?_, ?_, ?_, ?_⟩ <;> apply sign_eq_one_of_det_pos <;> norm_num
  · rw [area_eq]; norm_num
  · -- p00 - p01 = (0, -1) = -(p11 - p10)
    apply parallel_of_eq_neg
    ext i; fin_cases i <;> simp [pt]
  · -- p00 - p10 = (-1, 0) = p01 - p11
    apply parallel_of_eq
    ext i; fin_cases i <;> simp [pt]

/-- (ii) The same square listed p00, p10, p11, p01 (counterclockwise in the usual picture) is NOT admitted. -/
theorem sgn_ii : ¬ IsCcwConvexPolygon ![pt 0 0, pt 1 0, pt 1 1, pt 0 1] := by
  rw [isCcwConvexPolygon_four]
  rintro ⟨h1, -, -, -⟩
  exact sign_ne_one_of_det_neg (by norm_num) h1

/-- (iii) On every quadrilateral `IsCcwConvexPolygon` admits, the variant's area term is positive. -/
theorem sgn_iii (a b c d : ℝ²) (h : IsCcwConvexPolygon ![a, b, c, d]) :
    0 < dist a b * dist b c * (∡ a b c).sin := by
  have hs : (∡ a b c).sign = 1 := ((isCcwConvexPolygon_four a b c d).1 h).1
  have hne : (∡ a b c).sign ≠ 0 := by rw [hs]; decide
  have hsin : 0 < (∡ a b c).sin := by
    have := hs
    rw [Real.Angle.sign, sign_eq_one_iff] at this
    exact this
  have hab : a ≠ b := by
    first
    | exact EuclideanGeometry.left_ne_of_oangle_sign_ne_zero hne
    | (rintro rfl; simp at hne)
  have hcb : c ≠ b := by
    first
    | exact EuclideanGeometry.right_ne_of_oangle_sign_ne_zero hne
    | (rintro rfl; simp at hne)
  exact mul_pos (mul_pos (dist_pos.2 hab) (dist_pos.2 hcb.symm)) hsin

end CertMachine.E189Sgn

#print axioms CertMachine.E189Sgn.sgn_i
#print axioms CertMachine.E189Sgn.sgn_ii
#print axioms CertMachine.E189Sgn.sgn_iii
