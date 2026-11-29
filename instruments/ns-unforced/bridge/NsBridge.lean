import Breakdown.Defs

/-!
# cert-machine, the ns-unforced lane, row BR: Fefferman's (A) written from his text, and its failure from `BreakdownOnSpace`

Written by cert-machine on 2026-11-29 (corpus/ns-unforced-check/PREREG.md, row BR), for the release
tristanbuckmaster/navier-stokes at ad53419d (Lean v4.33.1, Mathlib 0df444a3). It was written WITHOUT being compiled:
this Mac does not hold Mathlib 0df444a3. It is compiled on the pod after B1, as the module `CertMachineBr.NsBridge`.
If it fails to elaborate, the instrument is at fault, not the release. A repair enters only by a dated amendment that
shows its diff (PREREG, row BR).

The statement side is written from C. L. Fefferman, "Existence and smoothness of the Navier–Stokes equation" (the Clay
Institute's official statement; corpus/navier-stokes/statements/clay-fefferman-navierstokes.pdf, sha256 c1b5f27b…),
equations (1)–(4), (6), (7) and statement (A), using Mathlib's own definitions and none of the release's. The derivative
in t is one-sided at t = 0 (`derivWithin` on `[0, ∞)`). The Laplacian is Mathlib's `Laplacian.laplacian`, the gradient
is Mathlib's `gradient`, the energy is a lower Lebesgue integral (no junk value), and the decay (4) uses the partial
derivatives ∂ˣᵅ along the coordinate vectors. The force is identically zero, as in (A). The release's definitions
enter only through the one hypothesis `Breakdown.BreakdownOnSpace` of the last theorem; that theorem shows its
conclusion is Fefferman's ¬(A), that is, (C) with f ≡ 0, for every ν > 0.

The import is the release's `Breakdown/Defs.lean`, whose first 100 lines are byte-identical to `Challenge.lean`'s
(sha256 9765dbbd… at the pin), so that `CertMachineBr.NsBridgeTop` can import this module beside `Solution`.
-/

open scoped ContDiff
open MeasureTheory

noncomputable section

namespace CertMachine.NsBridge

/-- ℝ³, Euclidean. -/
abbrev R3 := EuclideanSpace ℝ (Fin 3)

/-- eⱼ, the j-th unit vector of ℝ³. -/
def e (j : Fin 3) : R3 := EuclideanSpace.single j 1

/-- div w (x) = Σᵢ ∂wᵢ/∂xᵢ (x): the i-th component of the derivative of w at x in the direction eᵢ. -/
def divR3 (w : R3 → R3) (x : R3) : ℝ := ∑ i : Fin 3, (fderiv ℝ w x (e i)) i

/-- Fefferman (4): |∂ˣᵅ u°(x)| ≤ C_{αK} (1 + |x|)^{−K} on ℝ³, for every multi-index α (here a word α of length m in
the coordinates, ∂ˣᵅ the m-th derivative along e_{α 0}, …, e_{α (m−1)}) and every K. -/
def Decay4 (u₀ : R3 → R3) : Prop :=
  ∀ (m : ℕ) (α : Fin m → Fin 3) (K : ℕ), ∃ C : ℝ, ∀ x : R3,
    ‖iteratedFDeriv ℝ m u₀ x (fun k => e (α k))‖ ≤ C / (1 + ‖x‖) ^ K

/-- A solution (p, u) on ℝ³ × [0, ∞) of (1), (2), (3) with f ≡ 0 satisfying (6) and (7), written as Fefferman writes
it: u(x, t) and p(x, t), position first. -/
structure ClaySolution (ν : ℝ) (u₀ : R3 → R3) (p : R3 → ℝ → ℝ) (u : R3 → ℝ → R3) : Prop where
  /-- (1) with f ≡ 0: ∂u/∂t + Σⱼ uⱼ ∂u/∂xⱼ = νΔu − ∇p, for x ∈ ℝ³ and t ≥ 0 -/
  eq1 : ∀ x : R3, ∀ t : ℝ, 0 ≤ t →
    derivWithin (fun s => u x s) (Set.Ici 0) t + ∑ j : Fin 3, (u x t) j • fderiv ℝ (fun y => u y t) x (e j)
      = ν • Laplacian.laplacian (fun y => u y t) x - gradient (fun y => p y t) x
  /-- (2): div u = 0, for x ∈ ℝ³ and t ≥ 0 -/
  eq2 : ∀ x : R3, ∀ t : ℝ, 0 ≤ t → divR3 (fun y => u y t) x = 0
  /-- (3): u(x, 0) = u°(x) -/
  eq3 : ∀ x : R3, u x 0 = u₀ x
  /-- (6): u ∈ C^∞(ℝ³ × [0, ∞)) -/
  eq6u : ContDiffOn ℝ ∞ (fun z : R3 × ℝ => u z.1 z.2) (Set.univ ×ˢ Set.Ici 0)
  /-- (6): p ∈ C^∞(ℝ³ × [0, ∞)) -/
  eq6p : ContDiffOn ℝ ∞ (fun z : R3 × ℝ => p z.1 z.2) (Set.univ ×ˢ Set.Ici 0)
  /-- (7): ∫ |u(x, t)|² dx < C for all t ≥ 0 -/
  eq7 : ∃ C : ℝ, ∀ t : ℝ, 0 ≤ t → ∫⁻ x, ENNReal.ofReal (‖u x t‖ ^ 2) < ENNReal.ofReal C

/-- Fefferman (A) for the viscosity ν (n = 3, f ≡ 0): every smooth divergence-free u° satisfying (4) is the datum of
smooth p, u on ℝ³ × [0, ∞) satisfying (1), (2), (3), (6), (7). -/
def ClayA (ν : ℝ) : Prop :=
  ∀ u₀ : R3 → R3, ContDiff ℝ ∞ u₀ → (∀ x, divR3 u₀ x = 0) → Decay4 u₀ →
    ∃ (p : R3 → ℝ → ℝ) (u : R3 → ℝ → R3), ClaySolution ν u₀ p u

/-! ## Mathlib's operators against the release's coordinate formulas -/

theorem basisFun_eq (i : Fin 3) : EuclideanSpace.basisFun (Fin 3) ℝ i = e i := by
  first
  | simp [e]
  | rfl

theorem sum_smul_apply (L : R3 →L[ℝ] R3) (v : R3) : ∑ j : Fin 3, v j • L (e j) = L v := by
  have hv : ∑ j : Fin 3, v j • e j = v := by
    have h := (EuclideanSpace.basisFun (Fin 3) ℝ).sum_repr v
    simp only [EuclideanSpace.basisFun_repr, basisFun_eq] at h
    exact h
  calc ∑ j : Fin 3, v j • L (e j) = L (∑ j : Fin 3, v j • e j) := by
        first
        | simp only [map_sum, map_smul]
        | simp [map_sum, map_smul]
    _ = L v := by rw [hv]

theorem lap_eq (w : R3 → R3) (x : R3) : Laplacian.laplacian w x = Breakdown.sumSecondPartialsAt w x := by
  rw [InnerProductSpace.laplacian_eq_iteratedFDeriv_orthonormalBasis w (EuclideanSpace.basisFun (Fin 3) ℝ)]
  simp only [basisFun_eq]
  first
  | rfl
  | simp [Breakdown.sumSecondPartialsAt, Breakdown.unitVector, e]

theorem grad_apply (q : R3 → ℝ) (x : R3) (i : Fin 3) : (gradient q x) i = fderiv ℝ q x (e i) := by
  first
  | (rw [← toDual_gradient, InnerProductSpace.toDual_apply, e, EuclideanSpace.inner_single_right]; simp)
  | (rw [← toDual_gradient, InnerProductSpace.toDual_apply]; simp [e, EuclideanSpace.inner_single_right])

theorem grad_eq (q : R3 → ℝ) (x : R3) : gradient q x = Breakdown.gradientAt q x := by
  have h := (EuclideanSpace.basisFun (Fin 3) ℝ).sum_repr (gradient q x)
  simp only [EuclideanSpace.basisFun_repr, basisFun_eq, grad_apply] at h
  exact h.symm

/-! ## The data: a smooth compactly supported field satisfies (4) -/

theorem decay_of_compactSupport {u₀ : R3 → R3} (hsm : ContDiff ℝ ∞ u₀) (hcs : HasCompactSupport u₀) :
    Decay4 u₀ := by
  intro m α K
  have hm : ((m : ℕ) : WithTop ℕ∞) ≤ ∞ := by
    first
    | exact_mod_cast le_top
    | exact WithTop.coe_le_coe.mpr le_top
    | simp
  have hD : Continuous (iteratedFDeriv ℝ m u₀) := hsm.continuous_iteratedFDeriv hm
  have hc : Continuous (fun x : R3 => ‖iteratedFDeriv ℝ m u₀ x‖ * (1 + ‖x‖) ^ K) := by
    first
    | exact hD.norm.mul ((continuous_const.add continuous_norm).pow K)
    | fun_prop
  have hs : HasCompactSupport (fun x : R3 => ‖iteratedFDeriv ℝ m u₀ x‖ * (1 + ‖x‖) ^ K) := by
    first
    | exact (hcs.iteratedFDeriv (𝕜 := ℝ) m).norm.mul_right
    | exact HasCompactSupport.mul_right (f' := fun x : R3 => (1 + ‖x‖) ^ K) (hcs.iteratedFDeriv (𝕜 := ℝ) m).norm
  obtain ⟨C, hC⟩ := hc.bounded_above_of_compact_support hs
  refine ⟨C, fun x => ?_⟩
  have hpos : (0 : ℝ) < (1 + ‖x‖) ^ K := by positivity
  have hn : ∀ j : Fin 3, ‖e j‖ = 1 := fun j => by
    first
    | simp [e]
    | simp [e, PiLp.norm_single]
    | simp [e, EuclideanSpace.norm_single]
  have h1 : ‖iteratedFDeriv ℝ m u₀ x (fun k => e (α k))‖ ≤ ‖iteratedFDeriv ℝ m u₀ x‖ := by
    calc ‖iteratedFDeriv ℝ m u₀ x (fun k => e (α k))‖
        ≤ ‖iteratedFDeriv ℝ m u₀ x‖ * ∏ k, ‖(fun k => e (α k)) k‖ := ContinuousMultilinearMap.le_opNorm _ _
      _ = ‖iteratedFDeriv ℝ m u₀ x‖ := by simp [hn]
  have h2 : ‖iteratedFDeriv ℝ m u₀ x‖ * (1 + ‖x‖) ^ K ≤ C := (Real.le_norm_self _).trans (hC x)
  rw [le_div_iff₀ hpos]
  exact (mul_le_mul_of_nonneg_right h1 hpos.le).trans h2

/-! ## A Fefferman solution is a solution in the release's sense -/

theorem swap_contDiff : ContDiff ℝ ∞ (fun z : ℝ × R3 => (z.2, z.1)) := by
  first
  | fun_prop
  | exact contDiff_snd.prodMk contDiff_fst
  | exact contDiff_snd.prod contDiff_fst

theorem swap_mapsTo : Set.MapsTo (fun z : ℝ × R3 => (z.2, z.1)) (Set.Ici 0 ×ˢ Set.univ) (Set.univ ×ˢ Set.Ici 0) := by
  intro z hz
  first
  | (simp only [Set.mem_prod, Set.mem_univ, Set.mem_Ici, and_true, true_and] at hz ⊢; exact hz)
  | simp_all
  | exact ⟨trivial, hz.1⟩

theorem toIsSmoothSolution {ν : ℝ} {u₀ : R3 → R3} {p : R3 → ℝ → ℝ} {u : R3 → ℝ → R3}
    (h : ClaySolution ν u₀ p u) :
    Breakdown.IsSmoothSolution ν u₀ (fun t x => u x t) (fun t x => p x t) where
  smooth_velocity := by
    first
    | exact h.eq6u.comp swap_contDiff.contDiffOn swap_mapsTo
    | (convert h.eq6u.comp swap_contDiff.contDiffOn swap_mapsTo using 1)
  smooth_pressure := by
    first
    | exact h.eq6p.comp swap_contDiff.contDiffOn swap_mapsTo
    | (convert h.eq6p.comp swap_contDiff.contDiffOn swap_mapsTo using 1)
  initial := h.eq3
  momentum := by
    intro t ht x
    have h0 := h.eq1 x t ht.le
    have hd : derivWithin (fun s => u x s) (Set.Ici 0) t = deriv (fun s => u x s) t :=
      derivWithin_of_mem_nhds (Ici_mem_nhds ht)
    have ha : (∑ j : Fin 3, (u x t) j • fderiv ℝ (fun y => u y t) x (e j))
        = fderiv ℝ (fun y => u y t) x (u x t) := sum_smul_apply _ _
    have hl : Laplacian.laplacian (fun y => u y t) x = Breakdown.sumSecondPartialsAt (fun y => u y t) x :=
      lap_eq _ _
    have hg : gradient (fun y => p y t) x = Breakdown.gradientAt (fun y => p y t) x := grad_eq _ _
    rw [hd, ha, hl, hg] at h0
    exact h0
  incompressible := fun t ht x => h.eq2 x t ht.le

/-! ## The bridge -/

/-- The release's `BreakdownOnSpace` implies Fefferman's ¬(A) — that is, (C) with f ≡ 0 — for every ν > 0. -/
theorem not_clayA_of_breakdownOnSpace (h : Breakdown.BreakdownOnSpace) : ∀ ν : ℝ, 0 < ν → ¬ ClayA ν := by
  intro ν hν hA
  obtain ⟨u₀, hsm, hcs, hdiv, hno⟩ := h ν hν
  obtain ⟨p, u, hsol⟩ := hA u₀ hsm hdiv (decay_of_compactSupport hsm hcs)
  obtain ⟨C, hC⟩ := hsol.eq7
  exact hno ⟨fun t x => u x t, fun t x => p x t, toIsSmoothSolution hsol, C, fun t ht => (hC t ht).le⟩

end CertMachine.NsBridge
