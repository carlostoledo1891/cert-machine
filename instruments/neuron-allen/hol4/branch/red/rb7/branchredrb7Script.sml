(* Red control RB7 of corpus/neuron-allen/PREREG-3.md Part B: B5(a) without the sign split. *)
(* The true item's proof from branch/branchScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory branchredrb7
Ancestors
  arithmetic list real transc net netexp branch
Libs
  realLib RealField

Theorem B5a_nosign:
  !n w c lo hi x. (!i. i < n ==> lo i <= hi i) /\
                  (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
    dot n w lo + c <= dot n w x + c /\ dot n w x + c <= dot n w hi + c
Proof
  rpt gen_tac >> strip_tac >> rewrite_tac[zlo_def, zhi_def, dot_def] >> conj_tac
  >- (`sum (0,n) (\i. if 0 <= w i then w i * lo i else w i * hi i) <=
       sum (0,n) (\i. w i * x i)` by
        (MATCH_MP_TAC SUM_LE >> BETA_TAC >> rpt strip_tac >>
         `r < n` by decide_tac >> Cases_on `0 <= w r` >> ASM_REWRITE_TAC[]
         >- (MATCH_MP_TAC REAL_LE_LMUL_IMP >> metis_tac[])
         >- (MATCH_MP_TAC mul_neg_le >> metis_tac[])) >>
      REAL_ASM_ARITH_TAC)
  >- (`sum (0,n) (\i. w i * x i) <=
       sum (0,n) (\i. if 0 <= w i then w i * hi i else w i * lo i)` by
        (MATCH_MP_TAC SUM_LE >> BETA_TAC >> rpt strip_tac >>
         `r < n` by decide_tac >> Cases_on `0 <= w r` >> ASM_REWRITE_TAC[]
         >- (MATCH_MP_TAC REAL_LE_LMUL_IMP >> metis_tac[])
         >- (MATCH_MP_TAC mul_neg_le >> metis_tac[])) >>
      REAL_ASM_ARITH_TAC)
QED
