(* Red control RB1 of corpus/neuron-allen/PREREG-3.md Part B: B1(b) one size down (2-bit parity). *)
(* The true item's proof from branch/branchScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory branchredrb1
Ancestors
  arithmetic list real transc net netexp branch
Libs
  realLib RealField

Theorem B1b_2bit:
  !w c b g th d. 0 < d ==>
    ?x. ~(H b d g th (dot 2 w (\i. ind (x i)) + c) <=> par 2 x)
Proof
  rpt strip_tac >> Cases_on `0 <= g`
  >- (qspecl_then [`w`, `c`, `\z. H b d g th z`] mp_tac B1a >>
      impl_tac
      >- (rewrite_tac[IN_DEF] >> BETA_TAC >> rewrite_tac[H_def, real_ge] >>
          rpt strip_tac >> Cases_on `t <= b`
          >- (`y <= b` by REAL_ASM_ARITH_TAC >>
              `D b d t = D b d y` by ASM_REWRITE_TAC[D_def] >> ASM_REWRITE_TAC[])
          >- (`b < t` by REAL_ASM_ARITH_TAC >>
              `D b d z <= D b d t` by metis_tac[D_anti] >>
              `g * D b d z <= g * D b d t` by
                 (MATCH_MP_TAC REAL_LE_LMUL_IMP >> ASM_REWRITE_TAC[]) >>
              REAL_ASM_ARITH_TAC)) >>
      rewrite_tac[IN_DEF] >> BETA_TAC >> strip_tac >> metis_tac[])
  >- (qspecl_then [`w`, `c`, `\z. ~H b d g th z`] mp_tac B1a >>
      impl_tac
      >- (rewrite_tac[IN_DEF] >> BETA_TAC >> rewrite_tac[H_def, real_ge, REAL_NOT_LE] >>
          rpt strip_tac >> `g < 0` by REAL_ASM_ARITH_TAC >>
          Cases_on `0 < th`
          >- (`0 <= D b d t` by rewrite_tac[D_nonneg] >>
              `0 <= -g * D b d t` by (MATCH_MP_TAC REAL_LE_MUL >> REAL_ASM_ARITH_TAC) >>
              REAL_ASM_ARITH_TAC)
          >- (`~(y <= b)` by
                 (strip_tac >> `D b d y = 0` by ASM_REWRITE_TAC[D_def] >>
                  qpat_x_assum `g * D b d y < th` mp_tac >> ASM_REWRITE_TAC[] >>
                  REAL_ASM_ARITH_TAC) >>
              `b < t` by REAL_ASM_ARITH_TAC >>
              `D b d z <= D b d t` by metis_tac[D_anti] >>
              `0 <= -g * (D b d t - D b d z)` by
                 (MATCH_MP_TAC REAL_LE_MUL >> REAL_ASM_ARITH_TAC) >>
              qpat_x_assum `0 <= -g * _` mp_tac >> qpat_x_assum `g * D b d z < th` mp_tac >>
              REAL_ARITH_TAC)) >>
      rewrite_tac[IN_DEF] >> BETA_TAC >> strip_tac >> metis_tac[])
QED
