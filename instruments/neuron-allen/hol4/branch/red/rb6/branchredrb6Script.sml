(* Red control RB6 of corpus/neuron-allen/PREREG-3.md Part B: B5(b) with D decreasing everywhere. *)
(* The true item's proof from branch/branchScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory branchredrb6
Ancestors
  arithmetic list real transc net netexp branch
Libs
  realLib RealField

Theorem B5b_naive:
  !b d zl zh z. 0 < d /\ zl <= zh /\ zl <= z /\ z <= zh ==>
    D b d zh <= D b d z /\ D b d z <= D b d zl
Proof
  rpt gen_tac >> strip_tac >> rewrite_tac[Denc_def] >> Cases_on `zh <= b` >>
  ASM_REWRITE_TAC[pairTheory.FST, pairTheory.SND]
  >- (`z <= b` by REAL_ASM_ARITH_TAC >> ASM_REWRITE_TAC[D_def] >> REAL_ARITH_TAC) >>
  Cases_on `b < zl` >> ASM_REWRITE_TAC[pairTheory.FST, pairTheory.SND]
  >- (conj_tac >> MATCH_MP_TAC D_anti >> REAL_ASM_ARITH_TAC) >>
  metis_tac[D_nonneg, D_le1]
QED
