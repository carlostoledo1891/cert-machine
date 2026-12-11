(* Red control RB4 of corpus/neuron-allen/PREREG-3.md Part B: B4 with n <= 2B + 1. *)
(* The true item's proof from branch/branchScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory branchredrb4
Ancestors
  arithmetic list real transc net netexp branch
Libs
  realLib RealField

Theorem B4_plus1:
  !nb n. 1 <= nb /\ n <= 2 * nb + 1 ==>
    !x. branched nb n (\j i. 43) (\j. -86 * (&j - 1)) (\j. 39) (\j. 117 / 10)
                 (\j. 1) (1 / 2) x <=> par n x
Proof
  rpt strip_tac >> rewrite_tac[branched_def, bsum_def] >> BETA_TAC >>
  rewrite_tac[dot43, par_cnt] >>
  `cnt n x <= n` by rewrite_tac[cnt_le] >> `cnt n x <= 2 * nb` by decide_tac >>
  qabbrev_tac `s = cnt n x` >>
  `EVEN s \/ ODD s` by rewrite_tac[EVEN_OR_ODD]
  >- (`?m. s = 2 * m` by metis_tac[EVEN_EXISTS] >>
      `~ODD s` by metis_tac[EVEN_ODD] >> ASM_REWRITE_TAC[real_ge, REAL_NOT_LE] >>
      `43 * &(2 * m) = 86 * &m:real` by
         (rewrite_tac[GSYM REAL_OF_NUM_MUL] >> REAL_ARITH_TAC) >>
      ASM_REWRITE_TAC[] >>
      `0 < (1 / 2:real) pow (m + 1)` by (MATCH_MP_TAC REAL_POW_LT >> REAL_ARITH_TAC) >>
      `sum (1,nb) (\j. 1 * D 39 (117 / 10) (86 * &m + -86 * (&j - 1))) <=
       1 / 2 - (1 / 2) pow (m + 1)` by rewrite_tac[even_sum] >>
      REAL_ASM_ARITH_TAC)
  >- (`?m. s = SUC (2 * m)` by metis_tac[ODD_EXISTS] >>
      ASM_REWRITE_TAC[real_ge] >>
      `m < nb` by (qpat_x_assum `s <= 2 * nb` mp_tac >> ASM_REWRITE_TAC[] >> decide_tac) >>
      qabbrev_tac `f = \j. 1 * D 39 (117 / 10) (43 * &(SUC (2 * m)) + -86 * (&j - 1))` >>
      `f (m + 1) <= sum (1,nb) f` by
         (MATCH_MP_TAC term_le_sum >> qunabbrev_tac `f` >> BETA_TAC >>
          rewrite_tac[REAL_MUL_LID, D_nonneg] >> decide_tac) >>
      `f (m + 1) = D 39 (117 / 10) 43` by
         (qunabbrev_tac `f` >> BETA_TAC >> rewrite_tac[REAL_MUL_LID] >> AP_TERM_TAC >>
          rewrite_tac[GSYM REAL_OF_NUM_ADD, GSYM REAL_OF_NUM_SUC, GSYM REAL_OF_NUM_MUL] >>
          REAL_ARITH_TAC) >>
      assume_tac D43 >> REAL_ASM_ARITH_TAC)
QED
