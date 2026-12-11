(* ========================================================================= *)
(* Red controls of corpus/neuron-allen/PREREG-3.md Part B, HOL4's share:    *)
(* RB1-RB8, each as the negation of the false variant the PREREG names,     *)
(* proved at the witness it names (at the nominal point b = 39, d = 11.7,    *)
(* g = 1, theta = 1/2 unless stated). Must build, and pass the tag check    *)
(* (no cheat, no axiom, no hypothesis).                                     *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory branchredneg
Ancestors
  arithmetic list pred_set real transc net netexp branch
Libs
  realLib

Theorem dot2:
  !w x. dot 2 w x = w 0 * x 0 + w 1 * x 1
Proof
  rewrite_tac[dot_def, SUM_2] >> BETA_TAC >> rewrite_tac[ADD_CLAUSES]
QED

Theorem par2:
  !x. par 2 x <=> (x 1 <> x 0)
Proof
  gen_tac >> `(2:num) = SUC 1 /\ (1:num) = SUC 0` by decide_tac >>
  ASM_REWRITE_TAC[par_def] >> rewrite_tac[]
QED

(* RB1: one size down, a single unit computes 2-bit parity (w = (43, 43)) *)
Theorem rb1_witness:
  !x. H 39 (117 / 10) 1 (1 / 2) (dot 2 (\i. 43) (\i. ind (x i)) + 0) <=> par 2 x
Proof
  gen_tac >> rewrite_tac[dot2, par2, Hnom] >> BETA_TAC >> assume_tac N11 >>
  Cases_on `x 0` >> Cases_on `x 1` >> rewrite_tac[ind_def] >> REAL_ASM_ARITH_TAC
QED

Theorem rb1_neg:
  ~!w c b g th d. 0 < d ==>
     ?x. ~(H b d g th (dot 2 w (\i. ind (x i)) + c) <=> par 2 x)
Proof
  strip_tac >>
  first_x_assum (qspecl_then [`\i. 43`, `0`, `39`, `1`, `1 / 2`, `117 / 10`] mp_tac) >>
  rewrite_tac[rb1_witness] >> REAL_ARITH_TAC
QED

(* RB2: without convexity, J = {1, 3} and w = (1, 1, 1) give 3-bit parity *)
Theorem rb2_witness:
  !x. dot 3 (\i. 1) (\i. ind (x i)) + 0 IN {1; 3} <=> par 3 x
Proof
  gen_tac >> rewrite_tac[dot3, par3, IN_INSERT, NOT_IN_EMPTY] >> BETA_TAC >>
  Cases_on `x 0` >> Cases_on `x 1` >> Cases_on `x 2` >> rewrite_tac[ind_def] >>
  REAL_ARITH_TAC
QED

Theorem rb2_neg:
  ~!w c J. (?x. ~(dot 3 w (\i. ind (x i)) + c IN J <=> par 3 x)) /\
           (?x. ~(dot 3 w (\i. ind (x i)) + c IN J <=> ~par 3 x))
Proof
  strip_tac >> first_x_assum (qspecl_then [`\i. 1`, `0`, `{1; 3}`] mp_tac) >>
  rewrite_tac[rb2_witness]
QED

(* RB3: OR with (3, 3, 44) is false at (T, T): z = 50 > u *)
Theorem rb3_witness:
  ~(H 39 (117 / 10) 1 (1 / 2) (3 * ind T + 3 * ind T + 44) <=> tt4 F T T T T T)
Proof
  rewrite_tac[Hnom, tt4_def, ind_def] >> assume_tac N11 >> REAL_ASM_ARITH_TAC
QED

Theorem rb3_neg:
  ~((!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 0 * ind x2 + 0) <=> tt4 F F F F x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 0 * ind x2 + 43) <=> tt4 T T T T x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 0 * ind x2 + 0) <=> tt4 F F T T x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T F T x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 0 * ind x2 + 43) <=> tt4 T T F F x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + -43 * ind x2 + 43) <=> tt4 T F T F x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 43 * ind x2 + -43) <=> tt4 F F F T x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T T F x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 43 * ind x2 + 43) <=> tt4 T F F T x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + -43 * ind x2 + 43) <=> tt4 T F F F x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + -43 * ind x2 + 0) <=> tt4 F F T F x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T F F x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (3 * ind x1 + 3 * ind x2 + 44) <=> tt4 F T T T x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-3 * ind x1 + -3 * ind x2 + 44) <=> tt4 T T T F x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (3 * ind x1 + -3 * ind x2 + 41) <=> tt4 T F T T x1 x2) /\
    (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-3 * ind x1 + 3 * ind x2 + 41) <=> tt4 T T F T x1 x2))
Proof
  strip_tac >> mp_tac rb3_witness >> asm_rewrite_tac[]
QED

(* RB4: B = 1, n = 3, x = (T, T, T): z = 129 > u, parity true *)
Theorem rb4_witness:
  ~(branched 1 3 (\j i. 43) (\j. -86 * (&j - 1)) (\j. 39) (\j. 117 / 10) (\j. 1) (1 / 2)
             (\i. T) <=> par 3 (\i. T))
Proof
  rewrite_tac[branched_def, bsum_def, SUM_1] >> BETA_TAC >> rewrite_tac[dot3, par3] >>
  BETA_TAC >> rewrite_tac[ind_def] >>
  `43 * 1 + 43 * 1 + 43 * 1 + -86 * (1 - 1) = 129:real` by REAL_ARITH_TAC >>
  ASM_REWRITE_TAC[] >>
  `~H 39 (117 / 10) 1 (1 / 2) 129` by
     (rewrite_tac[Hnom] >> assume_tac N11 >> REAL_ASM_ARITH_TAC) >>
  fs[H_def]
QED

Theorem rb4_neg:
  ~!nb n. 1 <= nb /\ n <= 2 * nb + 1 ==>
     !x. branched nb n (\j i. 43) (\j. -86 * (&j - 1)) (\j. 39) (\j. 117 / 10)
                  (\j. 1) (1 / 2) x <=> par n x
Proof
  strip_tac >> first_x_assum (qspecl_then [`1`, `3`] mp_tac) >>
  (impl_tac >- decide_tac) >> disch_then (qspec_then `\i. T` mp_tac) >>
  rewrite_tac[rb4_witness]
QED

(* RB5: c2 = -43, n = 3, x = (T, T, F): branch 2 sees z = 43, parity false *)
Theorem rb5_witness:
  ~(branched 2 3 (\j i. 43) (\j. if j = 1 then 0 else -43) (\j. 39) (\j. 117 / 10)
             (\j. 1) (1 / 2) (\i. i < 2) <=> par 3 (\i. i < 2))
Proof
  rewrite_tac[branched_def, bsum_def, SUM_2] >> BETA_TAC >> rewrite_tac[dot3, par3] >>
  BETA_TAC >> CONV_TAC (DEPTH_CONV reduceLib.LT_CONV THENC DEPTH_CONV reduceLib.ADD_CONV) >>
  `~((2:num) = 1)` by decide_tac >> ASM_REWRITE_TAC[ind_def] >>
  `43 * 1 + 43 * 1 + 43 * 0 + -43 = 43:real` by REAL_ARITH_TAC >>
  ASM_REWRITE_TAC[] >>
  `0 <= D 39 (117 / 10) (43 * 1 + 43 * 1 + 43 * 0 + 0)` by rewrite_tac[D_nonneg] >>
  assume_tac D43 >> rewrite_tac[real_ge] >> REAL_ASM_ARITH_TAC
QED

Theorem rb5_neg:
  ~!n. n = 3 \/ n = 4 ==>
     !x. branched 2 n (\j i. 43) (\j. if j = 1 then 0 else -43) (\j. 39) (\j. 117 / 10)
                  (\j. 1) (1 / 2) x <=> par n x
Proof
  strip_tac >> first_x_assum (qspec_then `3` mp_tac) >> rewrite_tac[] >>
  disch_then (qspec_then `\i. i < 2` mp_tac) >> rewrite_tac[rb5_witness]
QED

(* RB6: D taken as decreasing everywhere: b = 0, d = 1, [-1, 1], z = 1/2 *)
Theorem rb6_witness:
  ~(D 0 1 (1 / 2) <= D 0 1 (-1))
Proof
  rewrite_tac[D_def] >>
  `~(1 / 2 <= 0:real) /\ -1 <= 0:real` by REAL_ARITH_TAC >> ASM_REWRITE_TAC[] >>
  rewrite_tac[REAL_NOT_LE, EXP_POS_LT]
QED

Theorem rb6_neg:
  ~!b d zl zh z. 0 < d /\ zl <= zh /\ zl <= z /\ z <= zh ==>
     D b d zh <= D b d z /\ D b d z <= D b d zl
Proof
  strip_tac >> first_x_assum (qspecl_then [`0`, `1`, `-1`, `1`, `1 / 2`] mp_tac) >>
  rewrite_tac[rb6_witness] >> REAL_ARITH_TAC
QED

(* RB7: no sign split: n = 1, w = -1, c = 0, box [0, 1], x = 0 *)
Theorem rb7_witness:
  ~(dot 1 (\i. -1) (\i. 0) + 0 <= dot 1 (\i. -1) (\i. 1) + 0)
Proof
  rewrite_tac[dot_def, SUM_1] >> BETA_TAC >> REAL_ARITH_TAC
QED

Theorem rb7_neg:
  ~!n w c lo hi x. (!i. i < n ==> lo i <= hi i) /\
                   (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
     dot n w lo + c <= dot n w x + c /\ dot n w x + c <= dot n w hi + c
Proof
  strip_tac >>
  first_x_assum (qspecl_then [`1`, `\i. -1`, `0`, `\i. 0`, `\i. 1`, `\i. 0`] mp_tac) >>
  BETA_TAC >> rewrite_tac[rb7_witness] >> REAL_ARITH_TAC
QED

(* RB8: "SHI <= theta decides 0": one branch, w = 0, c = 0, b = 0, d = 1,   *)
(* g = 1, theta = 0, box [0, 0]                                             *)
Theorem rb8_witness:
  SHI 1 1 (\j i. 0) (\j. 0) (\j. 0) (\j. 1) (\j. 1) (\i. 0) (\i. 0) <= 0 /\
  bsum 1 1 (\j i. 0) (\j. 0) (\j. 0) (\j. 1) (\j. 1) (\i. 0) >= 0
Proof
  rewrite_tac[SHI_def, bsum_def, SUM_1, zlo_def, zhi_def, dot_def] >> BETA_TAC >>
  simp[Denc_def, Benc_def, D_def]
QED

Theorem rb8_neg:
  ~!nb n ws cs bs ds gs th lo hi.
     (!j. 1 <= j /\ j <= nb ==> 0 < ds j) /\ (!i. i < n ==> lo i <= hi i) ==>
     (th <= SLO nb n ws cs bs ds gs lo hi ==>
      !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> bsum nb n ws cs bs ds gs x >= th) /\
     (SHI nb n ws cs bs ds gs lo hi <= th ==>
      !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> ~(bsum nb n ws cs bs ds gs x >= th)) /\
     !L U. L <= SLO nb n ws cs bs ds gs lo hi /\ SHI nb n ws cs bs ds gs lo hi <= U ==>
       (!x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
            L <= bsum nb n ws cs bs ds gs x /\ bsum nb n ws cs bs ds gs x <= U) /\
       (th <= L ==>
        !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> bsum nb n ws cs bs ds gs x >= th) /\
       (U <= th ==>
        !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> ~(bsum nb n ws cs bs ds gs x >= th))
Proof
  strip_tac >>
  first_x_assum (qspecl_then [`1`, `1`, `\j i. 0`, `\j. 0`, `\j. 0`, `\j. 1`, `\j. 1`, `0`,
                              `\i. 0`, `\i. 0`] mp_tac) >>
  impl_tac >- (BETA_TAC >> rpt strip_tac >> REAL_ARITH_TAC) >>
  strip_tac >> qpat_x_assum `SHI _ _ _ _ _ _ _ _ _ <= _ ==> _` mp_tac >>
  rewrite_tac[rb8_witness] >> disch_then (qspec_then `\i. 0` mp_tac) >> BETA_TAC >>
  rewrite_tac[rb8_witness, REAL_LE_REFL]
QED
