(* ========================================================================= *)
(* netexpTheory: the items of corpus/neuron-allen/PREREG-2.md that need      *)
(* bounds on exp and ln: N4 (a rational robustness box), N11 (u at the      *)
(* nominal point, an enclosure of 39 + (117/10) ln 2) and N10 (the nominal  *)
(* point with input noise), proved in HOL4 as the second kernel (rule D3).  *)
(*                                                                           *)
(* Written apart from the Lean proofs. The ln 2 enclosure rests on transc's *)
(* MCLAURIN_EXP_LE (Taylor with Lagrange remainder) and on an exact        *)
(* evaluation of the 16-term partial sums by EVAL in the kernel.           *)
(* Written 2026-12-10 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory netexp
Ancestors
  arithmetic real transc net
Libs
  realLib RealField

(* ------------------------------------------------------------------------- *)
(* Taylor bounds for exp on x >= 0.                                          *)
(* ------------------------------------------------------------------------- *)

Theorem exp_ge_sum:
  !x n. 0 <= x ==> sum (0,n) (\m. x pow m / &FACT m) <= exp x
Proof
  rpt strip_tac >>
  qspecl_then [`x`, `n`] strip_assume_tac MCLAURIN_EXP_LE >>
  `0 <= exp t / &FACT n * x pow n` by
     (MATCH_MP_TAC REAL_LE_MUL >> conj_tac
      >- (MATCH_MP_TAC REAL_LE_DIV >> REWRITE_TAC[EXP_POS_LE, REAL_POS])
      >- (MATCH_MP_TAC POW_POS >> ASM_REWRITE_TAC[])) >>
  REAL_ASM_ARITH_TAC
QED

Theorem exp_le_sum:
  !x n. 0 <= x ==>
        exp x * (1 - x pow n / &FACT n) <= sum (0,n) (\m. x pow m / &FACT m)
Proof
  rpt strip_tac >>
  qspecl_then [`x`, `n`] strip_assume_tac MCLAURIN_EXP_LE >>
  `t <= x` by (qpat_x_assum `abs t <= abs x` mp_tac >>
               qpat_x_assum `0 <= x` mp_tac >> REAL_ARITH_TAC) >>
  `exp t <= exp x` by ASM_REWRITE_TAC[EXP_MONO_LE] >>
  `0 <= x pow n / &FACT n` by
     (MATCH_MP_TAC REAL_LE_DIV >> REWRITE_TAC[REAL_POS] >>
      MATCH_MP_TAC POW_POS >> ASM_REWRITE_TAC[]) >>
  `exp t * (x pow n / &FACT n) <= exp x * (x pow n / &FACT n)` by
     (MATCH_MP_TAC REAL_LE_RMUL_IMP >> ASM_REWRITE_TAC[]) >>
  `exp t / &FACT n * x pow n = exp t * (x pow n / &FACT n)` by
     (REWRITE_TAC[real_div] >> REAL_ARITH_TAC) >>
  `exp x * (1 - x pow n / &FACT n) = exp x - exp x * (x pow n / &FACT n)` by
     REAL_ARITH_TAC >>
  REAL_ASM_ARITH_TAC
QED

(* ------------------------------------------------------------------------- *)
(* ln 2 to fifteen digits, from exp at two rationals.                        *)
(* ------------------------------------------------------------------------- *)

Theorem ln2_lower:
  6931471805599 / 10000000000000 < ln 2
Proof
  qabbrev_tac `p:real = 6931471805599 / 10000000000000` >>
  qabbrev_tac `k:real = 1 - p pow 16 / &FACT 16` >>
  qabbrev_tac `sp = sum (0,16) (\m. p pow m / &FACT m)` >>
  `0 <= p` by (qunabbrev_tac `p` >> REAL_ARITH_TAC) >>
  `exp p * k <= sp` by
     (qunabbrevl_tac [`k`, `sp`] >> MATCH_MP_TAC exp_le_sum >>
      ASM_REWRITE_TAC[]) >>
  (* the exact evaluation of the 16-term partial sum, in the kernel *)
  `sp < 2 * k` by (qunabbrevl_tac [`sp`, `k`, `p`] >> EVAL_TAC) >>
  `0 < k` by (qunabbrevl_tac [`k`, `p`] >> EVAL_TAC) >>
  `exp p * k < 2 * k` by REAL_ASM_ARITH_TAC >>
  `exp p < 2` by metis_tac[REAL_LT_RMUL] >>
  `ln (exp p) < ln 2` by
     (qspecl_then [`exp p`, `2`] mp_tac LN_MONO_LT >>
      impl_tac >- (REWRITE_TAC[EXP_POS_LT] >> REAL_ARITH_TAC) >>
      disch_then SUBST1_TAC >> ASM_REWRITE_TAC[]) >>
  qpat_x_assum `ln (exp p) < ln 2` mp_tac >> REWRITE_TAC[LN_EXP] >>
  qunabbrev_tac `p` >> REWRITE_TAC[]
QED

Theorem ln2_upper:
  ln 2 < 693147180559946 / 1000000000000000
Proof
  qabbrev_tac `p:real = 693147180559946 / 1000000000000000` >>
  qabbrev_tac `sp = sum (0,16) (\m. p pow m / &FACT m)` >>
  `0 <= p` by (qunabbrev_tac `p` >> REAL_ARITH_TAC) >>
  `sp <= exp p` by
     (qunabbrev_tac `sp` >> MATCH_MP_TAC exp_ge_sum >> ASM_REWRITE_TAC[]) >>
  (* the exact evaluation of the 16-term partial sum, in the kernel *)
  `2 < sp` by (qunabbrevl_tac [`sp`, `p`] >> EVAL_TAC) >>
  `2 < exp p` by REAL_ASM_ARITH_TAC >>
  `ln 2 < ln (exp p)` by
     (qspecl_then [`2`, `exp p`] mp_tac LN_MONO_LT >>
      impl_tac >- (REWRITE_TAC[EXP_POS_LT] >> REAL_ARITH_TAC) >>
      disch_then SUBST1_TAC >> ASM_REWRITE_TAC[]) >>
  qpat_x_assum `ln 2 < ln (exp p)` mp_tac >> REWRITE_TAC[LN_EXP] >>
  qunabbrev_tac `p` >> REWRITE_TAC[]
QED

(* ------------------------------------------------------------------------- *)
(* N11 . u at the nominal point.                                             *)
(* ------------------------------------------------------------------------- *)

Theorem N11:
  47.10982201255012 < 39 + (117 / 10) * ln 2 /\
  39 + (117 / 10) * ln 2 < 47.10982201255138
Proof
  assume_tac ln2_lower >> assume_tac ln2_upper >> REAL_ASM_ARITH_TAC
QED

(* ------------------------------------------------------------------------- *)
(* N10 . the nominal point with input noise.                                 *)
(* ------------------------------------------------------------------------- *)

Theorem N10:
  !b1 b2 y. ball (9 / 200) b1 b2 y ==>
            (H 39 (117 / 10) 1 (1 / 2) (43 * (FST y + SND y)) <=> b1 <> b2)
Proof
  rpt strip_tac >>
  `!z. H 39 (117 / 10) 1 (1 / 2) z <=>
       39 < z /\ z <= 39 + 117 / 10 * ln (1 / (1 / 2))` by
     (gen_tac >> MATCH_MP_TAC N1a >> REAL_ARITH_TAC) >>
  `1 / (1 / 2) = 2:real` by REAL_ARITH_TAC >>
  fs[] >> assume_tac N11 >> fs[ball_def] >>
  Cases_on `b1` >> Cases_on `b2` >> fs[ind_def] >> REAL_ASM_ARITH_TAC
QED

(* ------------------------------------------------------------------------- *)
(* N4 . a rational robustness box.                                           *)
(* ------------------------------------------------------------------------- *)

(* one active input: the response is at least 37/44 *)
Theorem box_single:
  !a b d. 159 / 4 <= a /\ a <= 161 / 4 /\ 77 / 2 <= b /\ b <= 79 / 2 /\
          11 <= d /\ d <= 25 / 2 ==>
          b < a /\ 37 / 44 <= exp (-(a - b) / d)
Proof
  rpt gen_tac >> strip_tac >> conj_tac >- REAL_ASM_ARITH_TAC >>
  `0 < d` by REAL_ASM_ARITH_TAC >>
  `(a - b) / d <= 7 / 44 <=> a - b <= 7 / 44 * d` by
     (MATCH_MP_TAC REAL_LE_LDIV_EQ >> ASM_REWRITE_TAC[]) >>
  `(a - b) / d <= 7 / 44` by (ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC) >>
  `1 + -((a - b) / d) <= exp (-((a - b) / d))` by REWRITE_TAC[EXP_LE_X_FULL] >>
  REWRITE_TAC[neg_div] >> REAL_ASM_ARITH_TAC
QED

(* two active inputs: the response is at most 5/21 *)
Theorem box_double:
  !a1 a2 b d. 159 / 4 <= a1 /\ a1 <= 161 / 4 /\ 159 / 4 <= a2 /\ a2 <= 161 / 4 /\
              77 / 2 <= b /\ b <= 79 / 2 /\ 11 <= d /\ d <= 25 / 2 ==>
              b < a1 + a2 /\ exp (-(a1 + a2 - b) / d) <= 5 / 21
Proof
  rpt gen_tac >> strip_tac >> conj_tac >- REAL_ASM_ARITH_TAC >>
  `0 < d` by REAL_ASM_ARITH_TAC >>
  `16 / 5 <= (a1 + a2 - b) / d <=> 16 / 5 * d <= a1 + a2 - b` by
     (MATCH_MP_TAC REAL_LE_RDIV_EQ >> ASM_REWRITE_TAC[]) >>
  `16 / 5 <= (a1 + a2 - b) / d` by (ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC) >>
  `1 + (a1 + a2 - b) / d <= exp ((a1 + a2 - b) / d)` by
     REWRITE_TAC[EXP_LE_X_FULL] >>
  `21 / 5 <= exp ((a1 + a2 - b) / d)` by REAL_ASM_ARITH_TAC >>
  `inv (exp ((a1 + a2 - b) / d)) <= inv (21 / 5)` by
     (MATCH_MP_TAC REAL_LE_INV2 >> ASM_REWRITE_TAC[] >> REAL_ARITH_TAC) >>
  `inv (21 / 5) = 5 / 21:real` by
     (CONV_TAC SYM_CONV >> MATCH_MP_TAC REAL_RINV_UNIQ >> REAL_ARITH_TAC) >>
  REWRITE_TAC[neg_div, EXP_NEG] >> REAL_ASM_ARITH_TAC
QED

Theorem N4:
  !a1 a2 b d g th e.
    159 / 4 <= a1 /\ a1 <= 161 / 4 /\ 159 / 4 <= a2 /\ a2 <= 161 / 4 /\
    77 / 2 <= b /\ b <= 79 / 2 /\ 11 <= d /\ d <= 25 / 2 /\
    9 / 10 <= g /\ g <= 11 / 10 /\ 9 / 20 <= th /\ th <= 11 / 20 /\
    (!x1 x2. abs (e x1 x2) <= 1 / 10) ==>
    !x1 x2. (g * D b d (a1 * ind x1 + a2 * ind x2) + e x1 x2 >= th <=>
             x1 <> x2)
Proof
  rpt gen_tac >> strip_tac >> rpt gen_tac >>
  `abs (e x1 x2) <= 1 / 10` by ASM_REWRITE_TAC[] >>
  Cases_on `x1` >> Cases_on `x2` >> REWRITE_TAC[lin_ind, real_ge, D_def]
  >- ((* both inputs on: at most 11/42 + 1/10 < 9/20 *)
      `b < a1 + a2 /\ exp (-(a1 + a2 - b) / d) <= 5 / 21` by
         (MATCH_MP_TAC box_double >> ASM_REWRITE_TAC[]) >>
      `~(a1 + a2 <= b)` by REAL_ASM_ARITH_TAC >>
      ASM_REWRITE_TAC[] >>
      `g * exp (-(a1 + a2 - b) / d) <= 11 / 10 * (5 / 21)` by
         (MATCH_MP_TAC REAL_LE_MUL2 >> ASM_REWRITE_TAC[EXP_POS_LE] >>
          REAL_ASM_ARITH_TAC) >>
      REAL_ASM_ARITH_TAC)
  >- ((* only the first on: at least 333/440 - 1/10 > 11/20 *)
      `b < a1 /\ 37 / 44 <= exp (-(a1 - b) / d)` by
         (MATCH_MP_TAC box_single >> ASM_REWRITE_TAC[]) >>
      `~(a1 <= b)` by REAL_ASM_ARITH_TAC >>
      ASM_REWRITE_TAC[] >>
      `9 / 10 * (37 / 44) <= g * exp (-(a1 - b) / d)` by
         (MATCH_MP_TAC REAL_LE_MUL2 >> ASM_REWRITE_TAC[] >> REAL_ARITH_TAC) >>
      REAL_ASM_ARITH_TAC)
  >- ((* only the second on *)
      `b < a2 /\ 37 / 44 <= exp (-(a2 - b) / d)` by
         (MATCH_MP_TAC box_single >> ASM_REWRITE_TAC[]) >>
      `~(a2 <= b)` by REAL_ASM_ARITH_TAC >>
      ASM_REWRITE_TAC[] >>
      `9 / 10 * (37 / 44) <= g * exp (-(a2 - b) / d)` by
         (MATCH_MP_TAC REAL_LE_MUL2 >> ASM_REWRITE_TAC[] >> REAL_ARITH_TAC) >>
      REAL_ASM_ARITH_TAC)
  >- ((* no input on: the response is 0 *)
      `0 <= b` by REAL_ASM_ARITH_TAC >>
      ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC)
QED
