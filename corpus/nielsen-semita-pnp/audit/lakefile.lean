import Lake
open Lake DSL

/- The audit project of corpus/nielsen-semita-pnp/preregistration.json. The claimant's file
   NielsenSemita_P_eq_NP.lean is NOT in this repository (its repository carries no licence): the pod fetches it at the
   pinned commit and checks its sha256 (corpus/nielsen-semita-pnp/PROVENANCE.json) before anything builds. The
   claimant pins no Lean or Mathlib version; these are CHOSEN: the pins of the smooth-poincare lane. -/
package audit

require mathlib from git "https://github.com/leanprover-community/mathlib4.git" @ "d13f23b723b8a846827a245b89c10fc7d3f11612"

lean_lib NielsenSemita_P_eq_NP
lean_lib AuditHypothesesIff
lean_lib AuditAxioms
lean_lib ComparatorChallenges where
  globs := #[.submodules `ComparatorChallenges]
