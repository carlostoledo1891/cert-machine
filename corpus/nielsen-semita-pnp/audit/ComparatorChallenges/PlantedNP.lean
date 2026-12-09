import NielsenSemita_P_eq_NP

/-! Red control R1: the challenge of lane K with ClassNP in place of ClassP on the right-hand side, which the solution
does not prove; Comparator must refuse it. The challenge of lane K (corpus/nielsen-semita-pnp/preregistration.json). Every hypothesis of the claimant's
`NielsenSemitaLogic.StandardTM_P_eq_NP_conditional` except `h_cl` (Cook–Levin), written with the claimant's own
definitions, holds for some choice of the parameters `G, L, E, C, H, S, conn` if and only if the claimant's
`SAT3Language` is in the claimant's `ClassP StandardTMModel`. -/

namespace Audit
open NielsenSemitaLogic

theorem hypotheses_iff_sat3_in_P :
    (∃ (G : Type) (_ : Group G), HasPropertyT G ∧
      ∃ (L : LevinCover {φ : Formula3CNF // IsSatisfiable φ}) (E : SATEncoding L) (C : CompactClosure E)
        (H : HopfCharge E) (S : ContractionSpectrum E H)
        (conn : @SpectralConnection {φ : Formula3CNF // IsSatisfiable φ} L E C H S G _),
        (UniformCollapse L → SAT3Language ∈ ClassP StandardTMModel) ∧
        (∀ x (hxF : x ∈ C.F) (hne : ∀ φ : {φ : Formula3CNF // IsSatisfiable φ}, E.encode φ ≠ x),
          ∀ w : conn.HilbertSpace, IsInvariant (conn.boundary_rep x hxF hne) w → w = 0)) ↔
    SAT3Language ∈ ClassNP StandardTMModel := by
  sorry

end Audit
