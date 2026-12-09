import NielsenSemita_P_eq_NP

/-! The solution of lane K (corpus/nielsen-semita-pnp/preregistration.json), written here, attempt 1.

Forward: the claimant's own chain (`propertyT_forces_contraction`, `contraction_discharges_boundary`,
`charged_boundary_gives_no_escape`, `no_boundary_escape_gives_collapse`) turns the hypotheses into a uniform
collapse of `L`, and the bridge `h_br` turns that into `SAT3Language ∈ ClassP StandardTMModel`.

Backward: from `SAT3Language ∈ ClassP StandardTMModel`, one choice of the parameters meets every hypothesis: the
cover whose every stage is everything, a one-point space `Unit` whose every open stage is everything, `F` that
point, every point charged, `eigMod` zero, `G` the trivial group (Property (T) by the claimant's own
`finite_group_has_propertyT`), and a connection on `ℝ` that is never consulted, because the one point is the image
of the claimant's `trivialSatFormula`, so no point of `F` lies outside the encoded image. The bridge holds because
its conclusion is assumed. -/

namespace Audit
open NielsenSemitaLogic

/-- The cover whose every stage is every satisfiable formula. -/
abbrev trivL : LevinCover {φ : Formula3CNF // IsSatisfiable φ} where
  stage _ := Set.univ
  nested _ _ h := h
  exhaustive _ := ⟨0, Set.mem_univ _⟩

/-- The one-point encoding, with the discrete topology: every open stage is the whole of `Unit`. -/
abbrev trivE : SATEncoding trivL where
  Space := Unit
  top := ⊥
  encode _ := ()
  openStage _ := Set.univ
  openStage_isOpen _ := @isOpen_univ Unit ⊥
  openStage_nested _ _ h := h
  encode_respects _ _ := ⟨fun _ => Set.mem_univ _, fun _ => Set.mem_univ _⟩

abbrev trivC : CompactClosure trivE where
  F := Set.univ
  isCompact := @isCompact_univ Unit ⊥ _
  contains_image _ := Set.mem_univ _

abbrev trivH : HopfCharge trivE where
  hasCharge _ _ := True
  charge_in_stage _ _ _ := Set.mem_univ _

abbrev trivS : ContractionSpectrum trivE trivH where
  eigMod _ := 0
  contraction_gives_charge _ _ _ := trivial

/-- No point of the one-point space lies outside the encoded image. -/
theorem trivE_no_boundary (x : trivE.Space)
    (hne : ∀ φ : {φ : Formula3CNF // IsSatisfiable φ}, trivE.encode φ ≠ x) : False :=
  hne ⟨trivialSatFormula, trivialSatFormula_sat⟩ (by cases x; rfl)

noncomputable abbrev trivConn : @SpectralConnection {φ : Formula3CNF // IsSatisfiable φ} trivL trivE trivC trivH trivS Unit _ where
  HilbertSpace := ℝ
  nacg := inferInstance
  ns := inferInstance
  boundary_rep x _ hne := (trivE_no_boundary x hne).elim
  unit_eigenvalue_gives_almost_invariant x _ hne _ _ _ := (trivE_no_boundary x hne).elim

theorem hypotheses_iff_sat3_in_P :
    (∃ (G : Type) (_ : Group G), HasPropertyT G ∧
      ∃ (L : LevinCover {φ : Formula3CNF // IsSatisfiable φ}) (E : SATEncoding L) (C : CompactClosure E)
        (H : HopfCharge E) (S : ContractionSpectrum E H)
        (conn : @SpectralConnection {φ : Formula3CNF // IsSatisfiable φ} L E C H S G _),
        (UniformCollapse L → SAT3Language ∈ ClassP StandardTMModel) ∧
        (∀ x (hxF : x ∈ C.F) (hne : ∀ φ : {φ : Formula3CNF // IsSatisfiable φ}, E.encode φ ≠ x),
          ∀ w : conn.HilbertSpace, IsInvariant (conn.boundary_rep x hxF hne) w → w = 0)) ↔
    SAT3Language ∈ ClassP StandardTMModel := by
  constructor
  · rintro ⟨G, instG, hT, L, E, C, H, S, conn, h_br, h_no_inv⟩
    exact h_br (no_boundary_escape_gives_collapse E C
      (charged_boundary_gives_no_escape E C H
        (contraction_discharges_boundary S (propertyT_forces_contraction hT conn h_no_inv))))
  · intro h
    exact ⟨Unit, inferInstance, finite_group_has_propertyT Unit, trivL, trivE, trivC, trivH, trivS, trivConn,
      fun _ => h, fun x _ hne => (trivE_no_boundary x hne).elim⟩

end Audit
