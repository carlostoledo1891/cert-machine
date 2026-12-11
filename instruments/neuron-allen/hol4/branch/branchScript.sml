(* ========================================================================= *)
(* branchTheory: corpus/neuron-allen/PREREG-3.md Part B, items B1-B5, the   *)
(* branched dendritic unit (PROGRAM N08), over HOL4's reals, on PREREG-2's  *)
(* objects as netTheory defines them (ind, D, H, dot), imported and not     *)
(* edited; netexp's exp bounds and N11 are used.                            *)
(*                                                                           *)
(* Written apart from the Lean proofs (rule D3), from the PREREG text, its  *)
(* HAND-CALC-B.md and the HOL4 theories net and netexp.                     *)
(* Readings: an input x : Fin n -> Bool is a num -> bool read on the        *)
(* indices below n (as net's dot); branches are indexed j = 1 .. nb as the  *)
(* PREREG writes them (sum (1,nb)); H is net's predicate, so "U(x) =        *)
(* ind(f x)" is U x <=> f x. The PREREG's B (number of branches) is nb, and *)
(* its w_j, c_j, b_j, d_j, g_j, theta are ws j, cs j, bs j, ds j, gs j, th  *)
(* (C and W are HOL4 combinators).                                          *)
(* Written 2026-12-10/11 by Claude (the AI model). MIT.                     *)
(* ========================================================================= *)
Theory branch
Ancestors
  arithmetic list real transc net netexp
Libs
  realLib RealField

(* ------------------------------------------------------------------------- *)
(* The objects.                                                              *)
(* ------------------------------------------------------------------------- *)

(* parity of the bits x 0 .. x (n-1): a fold of xor *)
Definition par_def:
  (par 0 (x:num -> bool) <=> F) /\
  (par (SUC n) x <=> (x n <> par n x))
End

(* a two-input function given by its column f(F,F), f(F,T), f(T,F), f(T,T) *)
Definition tt4_def:
  tt4 (a:bool) (b:bool) (c:bool) (d:bool) (x1:bool) (x2:bool) <=>
    if x1 then (if x2 then d else c) else (if x2 then b else a)
End

(* the soma's sum over branches j = 1 .. nb at a real input x *)
Definition bsum_def:
  bsum nb n (ws:num -> num -> real) (cs:num -> real) (bs:num -> real)
       (ds:num -> real) (gs:num -> real) (x:num -> real) =
    sum (1,nb) (\j. gs j * D (bs j) (ds j) (dot n (ws j) x + cs j))
End

(* the branched unit on a Boolean input: h(x) = 1 iff the sum >= theta *)
Definition branched_def:
  branched nb n ws cs bs ds gs th (x:num -> bool) <=>
    bsum nb n ws cs bs ds gs (\i. ind (x i)) >= th
End

(* the affine enclosure of one branch over the box lo <= x <= hi *)
Definition zlo_def:
  zlo n (w:num -> real) (c:real) (lo:num -> real) (hi:num -> real) =
    c + sum (0,n) (\i. if 0 <= w i then w i * lo i else w i * hi i)
End

Definition zhi_def:
  zhi n (w:num -> real) (c:real) (lo:num -> real) (hi:num -> real) =
    c + sum (0,n) (\i. if 0 <= w i then w i * hi i else w i * lo i)
End

(* the D enclosure: (0,0) if zhi <= b, (D zhi, D zlo) if b < zlo, (0,1)    *)
(* otherwise                                                               *)
Definition Denc_def:
  Denc b d zl zh =
    if zh <= b then ((0:real), (0:real))
    else if b < zl then (D b d zh, D b d zl)
    else (0, 1)
End

(* the branch enclosure: (g Dlo, g Dhi) if 0 <= g, (g Dhi, g Dlo) if g < 0 *)
Definition Benc_def:
  Benc (g:real) (e:real # real) =
    if 0 <= g then (g * FST e, g * SND e) else (g * SND e, g * FST e)
End

(* (SLO, SHI): the sum of the branch enclosures *)
Definition SLO_def:
  SLO nb n ws cs bs ds gs lo hi =
    sum (1,nb) (\j. FST (Benc (gs j)
                   (Denc (bs j) (ds j) (zlo n (ws j) (cs j) lo hi)
                                       (zhi n (ws j) (cs j) lo hi))))
End

Definition SHI_def:
  SHI nb n ws cs bs ds gs lo hi =
    sum (1,nb) (\j. SND (Benc (gs j)
                   (Denc (bs j) (ds j) (zlo n (ws j) (cs j) lo hi)
                                       (zhi n (ws j) (cs j) lo hi))))
End

(* ------------------------------------------------------------------------- *)
(* Lemmas on the objects.                                                    *)
(* ------------------------------------------------------------------------- *)

Theorem sum3:
  !f. sum (0,3) f = f 0 + f 1 + f 2
Proof
  gen_tac >> `(3:num) = SUC (SUC (SUC 0)) /\ (2:num) = SUC (SUC 0) /\ (1:num) = SUC 0`
    by decide_tac >> ASM_REWRITE_TAC[realTheory.sum, ADD_CLAUSES] >> REAL_ARITH_TAC
QED

Theorem dot3:
  !w x. dot 3 w x = w 0 * x 0 + w 1 * x 1 + w 2 * x 2
Proof
  rewrite_tac[dot_def, sum3] >> BETA_TAC >> rewrite_tac[]
QED

Theorem par3:
  !x. par 3 x <=> (x 2 <> (x 1 <> x 0))
Proof
  gen_tac >> `(3:num) = SUC 2 /\ (2:num) = SUC 1 /\ (1:num) = SUC 0` by decide_tac >>
  ASM_REWRITE_TAC[par_def] >> rewrite_tac[]
QED

(* D is nonincreasing on (b, inf) *)
Theorem D_anti:
  !b d t z. 0 < d /\ b < t /\ t <= z ==> D b d z <= D b d t
Proof
  rpt strip_tac >> `~(t <= b) /\ ~(z <= b)` by REAL_ASM_ARITH_TAC >>
  ASM_REWRITE_TAC[D_def] >> simp[EXP_MONO_LE, negdiv_le] >> REAL_ASM_ARITH_TAC
QED

Theorem D_le1:
  !b d z. 0 < d ==> D b d z <= 1
Proof
  rpt strip_tac >> rewrite_tac[D_def] >> Cases_on `z <= b` >> ASM_REWRITE_TAC[]
  >- REAL_ARITH_TAC >>
  `0 < z - b` by REAL_ASM_ARITH_TAC >>
  `0 < (z - b) / d` by (MATCH_MP_TAC REAL_LT_DIV >> ASM_REWRITE_TAC[]) >>
  `-(z - b) / d < 0` by (REWRITE_TAC[neg_div] >> REAL_ASM_ARITH_TAC) >>
  `exp (-(z - b) / d) < 1` by (MATCH_MP_TAC exp_neg_lt1 >> ASM_REWRITE_TAC[]) >>
  REAL_ASM_ARITH_TAC
QED

(* the core lemma of B1, with the two outside points in order *)
Theorem core0:
  !J p1 p2 q1 q2 e1 e2.
    (!y z t. y IN J /\ z IN J /\ y <= t /\ t <= z ==> t IN J) /\
    p1 IN J /\ p2 IN J /\ q1 IN J /\ q2 IN J /\ ~(e1 IN J) /\ ~(e2 IN J) /\
    e1 + e2 = p1 + p2 /\ e2 - e1 = q2 - q1 /\ p1 <= p2 /\ e1 <= e2 ==> F
Proof
  rpt strip_tac >>
  `~(p1 <= e1 /\ e1 <= p2)` by metis_tac[] >>
  `~(p1 <= e2 /\ e2 <= p2)` by metis_tac[] >>
  `~(q1 <= e1 /\ e1 <= p1)` by metis_tac[] >>
  `~(p2 <= e2 /\ e2 <= q2)` by metis_tac[] >>
  REAL_ASM_ARITH_TAC
QED

Theorem core:
  !J p1 p2 q1 q2 e1 e2.
    (!y z t. y IN J /\ z IN J /\ y <= t /\ t <= z ==> t IN J) /\
    p1 IN J /\ p2 IN J /\ q1 IN J /\ q2 IN J /\ ~(e1 IN J) /\ ~(e2 IN J) /\
    e1 + e2 = p1 + p2 /\ e2 - e1 = q2 - q1 ==> F
Proof
  rpt strip_tac >> Cases_on `p1 <= p2` >> Cases_on `e1 <= e2`
  >- (qspecl_then [`J`,`p1`,`p2`,`q1`,`q2`,`e1`,`e2`] mp_tac core0 >>
      ASM_REWRITE_TAC[])
  >- (qspecl_then [`J`,`p1`,`p2`,`q2`,`q1`,`e2`,`e1`] mp_tac core0 >>
      ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC)
  >- (qspecl_then [`J`,`p2`,`p1`,`q1`,`q2`,`e1`,`e2`] mp_tac core0 >>
      ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC)
  >- (qspecl_then [`J`,`p2`,`p1`,`q2`,`q1`,`e2`,`e1`] mp_tac core0 >>
      ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC)
QED

(* ------------------------------------------------------------------------- *)
(* B1. One unit cannot compute 3-bit parity.                                 *)
(* ------------------------------------------------------------------------- *)

Theorem B1a:
  !w c J. (!y z t. y IN J /\ z IN J /\ y <= t /\ t <= z ==> t IN J) ==>
    (?x. ~(dot 3 w (\i. ind (x i)) + c IN J <=> par 3 x)) /\
    (?x. ~(dot 3 w (\i. ind (x i)) + c IN J <=> ~par 3 x))
Proof
  rpt gen_tac >> strip_tac >> rewrite_tac[dot3, par3] >> BETA_TAC >> conj_tac >>
  CCONTR_TAC >> pop_assum (assume_tac o REWRITE_RULE [] o CONV_RULE NOT_EXISTS_CONV) >>
  qpat_x_assum `!x. _` (fn th =>
     let fun at f = BETA_RULE (SPEC f th) |> CONV_RULE (DEPTH_CONV reduceLib.NEQ_CONV
                       THENC DEPTH_CONV reduceLib.LT_CONV) |> REWRITE_RULE [ind_def]
     in MAP_EVERY (assume_tac o at)
          [``\i:num. F``, ``\i:num. i = 0``, ``\i:num. i = 1``, ``\i:num. i = 2``,
           ``\i:num. i < 2``, ``\i:num. ~(i = 1)``, ``\i:num. 0 < i``, ``\i:num. T``]
     end) >>
  RULE_ASSUM_TAC (REWRITE_RULE [REAL_MUL_RID, REAL_MUL_RZERO, REAL_ADD_LID, REAL_ADD_RID])
  >- (qspecl_then [`J`, `w 0 + c`, `w 1 + c`, `w 2 + c`, `w 0 + w 1 + w 2 + c`,
                   `c`, `w 0 + w 1 + c`] mp_tac core >>
      ASM_REWRITE_TAC[] >> REAL_ARITH_TAC)
  >- (qspecl_then [`J`, `c`, `w 0 + w 1 + c`, `w 0 + w 2 + c`, `w 1 + w 2 + c`,
                   `w 0 + c`, `w 1 + c`] mp_tac core >>
      ASM_REWRITE_TAC[] >> REAL_ARITH_TAC)
QED

Theorem B1b:
  !w c b g th d. 0 < d ==>
    ?x. ~(H b d g th (dot 3 w (\i. ind (x i)) + c) <=> par 3 x)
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

(* ------------------------------------------------------------------------- *)
(* B2. One nominal unit computes every function of one or two inputs.       *)
(* ------------------------------------------------------------------------- *)

(* the nominal unit fires exactly on (39, 39 + 11.7 ln 2] (PREREG-2 N1) *)
Theorem Hnom:
  !z. H 39 (117 / 10) 1 (1 / 2) z <=> 39 < z /\ z <= 39 + 117 / 10 * ln 2
Proof
  gen_tac >>
  `H 39 (117 / 10) 1 (1 / 2) z <=> 39 < z /\ z <= 39 + 117 / 10 * ln (1 / (1 / 2))` by
     (MATCH_MP_TAC N1a >> REAL_ARITH_TAC) >>
  `1 / (1 / 2) = 2:real` by REAL_ARITH_TAC >>
  fs[]
QED

Theorem B2a:
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 0 * ind x2 + 0) <=> tt4 F F F F x1 x2) /\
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
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (3 * ind x1 + 3 * ind x2 + 38) <=> tt4 F T T T x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-3 * ind x1 + -3 * ind x2 + 44) <=> tt4 T T T F x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (3 * ind x1 + -3 * ind x2 + 41) <=> tt4 T F T T x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-3 * ind x1 + 3 * ind x2 + 41) <=> tt4 T T F T x1 x2)
Proof
  assume_tac N11 >> rewrite_tac[Hnom, tt4_def] >> rpt conj_tac >>
  Cases >> Cases >> rewrite_tac[ind_def] >> REAL_ASM_ARITH_TAC
QED

Theorem B2b:
  (!x. H 39 (117 / 10) 1 (1 / 2) (0 * ind x + 0) <=> F) /\
  (!x. H 39 (117 / 10) 1 (1 / 2) (0 * ind x + 43) <=> T) /\
  (!x. H 39 (117 / 10) 1 (1 / 2) (43 * ind x + 0) <=> x) /\
  (!x. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x + 43) <=> ~x)
Proof
  assume_tac N11 >> rewrite_tac[Hnom] >> rpt conj_tac >>
  Cases >> rewrite_tac[ind_def] >> REAL_ASM_ARITH_TAC
QED

(* ------------------------------------------------------------------------- *)
(* B4 and B3. B branches compute parity of up to 2B bits.                    *)
(* ------------------------------------------------------------------------- *)

(* the number of true bits among x 0 .. x (n-1) *)
Definition cnt_def:
  (cnt 0 (x:num -> bool) = (0:num)) /\
  (cnt (SUC n) x = cnt n x + (if x n then 1 else 0))
End

Theorem dot43:
  !n x. dot n (\i. 43) (\i. ind (x i)) = 43 * &(cnt n x)
Proof
  rewrite_tac[dot_def] >> Induct >> rewrite_tac[realTheory.sum, cnt_def]
  >- REAL_ARITH_TAC >>
  ASM_REWRITE_TAC[ADD_CLAUSES, GSYM REAL_OF_NUM_ADD] >> BETA_TAC >>
  gen_tac >> Cases_on `x n` >> ASM_REWRITE_TAC[ind_def] >> REAL_ARITH_TAC
QED

Theorem par_cnt:
  !n x. par n x <=> ODD (cnt n x)
Proof
  Induct >> ASM_REWRITE_TAC[par_def, cnt_def, ODD] >> gen_tac >>
  Cases_on `x n` >> ASM_REWRITE_TAC[ADD_CLAUSES, GSYM ADD1, ODD]
QED

Theorem cnt_le:
  !n x. cnt n x <= n
Proof
  Induct >> rw[cnt_def] >> first_x_assum (qspec_then `x` assume_tac) >> decide_tac
QED

Theorem term_le_sum:
  !f m n k. (!i. 0 <= f i) /\ m <= k /\ k < m + n ==> f k <= sum (m,n) f
Proof
  gen_tac >> gen_tac >> Induct >> rewrite_tac[realTheory.sum] >> rpt strip_tac
  >- (`F` by decide_tac) >>
  Cases_on `k < m + n`
  >- (`f k <= sum (m,n) f` by metis_tac[] >>
      `0 <= f (m + n)` by metis_tac[] >> REAL_ASM_ARITH_TAC) >>
  `k = m + n` by decide_tac >>
  `0 <= sum (m,n) f` by metis_tac[SUM_POS] >> ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC
QED

(* one active branch at z = 43 makes the soma fire *)
Theorem D43:
  1 / 2 <= D 39 (117 / 10) 43
Proof
  assume_tac N11 >>
  `H 39 (117 / 10) 1 (1 / 2) 43` by (rewrite_tac[Hnom] >> REAL_ASM_ARITH_TAC) >>
  fs[H_def, real_ge]
QED

(* a branch at z = 86 (k + 1) contributes at most (1/2)^(k+2) *)
Theorem Dk:
  !k. D 39 (117 / 10) (86 * &(SUC k)) <= (1 / 2) pow (k + 2)
Proof
  gen_tac >> rewrite_tac[D_def, GSYM REAL_OF_NUM_SUC] >>
  `~(86 * (&k + 1) <= 39:real)` by
     (`0 <= &k:real` by rewrite_tac[REAL_POS] >> REAL_ASM_ARITH_TAC) >>
  ASM_REWRITE_TAC[] >>
  `-(86 * (&k + 1) - 39) / (117 / 10) = -(470 / 117) + &k * -(860 / 117)` by REAL_ARITH_TAC >>
  ASM_REWRITE_TAC[EXP_ADD, EXP_N] >>
  `exp (-(470 / 117)) <= 1 / 4` by
     (rewrite_tac[EXP_NEG] >>
      `4 <= exp (470 / 117)` by
         (`1 + 470 / 117 <= exp (470 / 117)` by (MATCH_MP_TAC EXP_LE_X >> REAL_ARITH_TAC) >>
          REAL_ASM_ARITH_TAC) >>
      `inv (exp (470 / 117)) <= inv 4` by (MATCH_MP_TAC REAL_LE_INV2 >> REAL_ASM_ARITH_TAC) >>
      `inv 4 = 1 / 4:real` by REAL_ARITH_TAC >> REAL_ASM_ARITH_TAC) >>
  `exp (-(860 / 117)) <= 1 / 2` by
     (rewrite_tac[EXP_NEG] >>
      `2 <= exp (860 / 117)` by
         (`1 + 860 / 117 <= exp (860 / 117)` by (MATCH_MP_TAC EXP_LE_X >> REAL_ARITH_TAC) >>
          REAL_ASM_ARITH_TAC) >>
      `inv (exp (860 / 117)) <= inv 2` by (MATCH_MP_TAC REAL_LE_INV2 >> REAL_ASM_ARITH_TAC) >>
      `inv 2 = 1 / 2:real` by REAL_ARITH_TAC >> REAL_ASM_ARITH_TAC) >>
  `exp (-(860 / 117)) pow k <= (1 / 2) pow k` by
     (MATCH_MP_TAC POW_LE >> ASM_REWRITE_TAC[EXP_POS_LE]) >>
  `exp (-(470 / 117)) * exp (-(860 / 117)) pow k <= 1 / 4 * (1 / 2) pow k` by
     (MATCH_MP_TAC REAL_LE_MUL2 >> ASM_REWRITE_TAC[EXP_POS_LE] >>
      MATCH_MP_TAC POW_POS >> rewrite_tac[EXP_POS_LE]) >>
  `(1 / 2:real) pow (k + 2) = (1 / 2) pow k * (1 / 4)` by
     (rewrite_tac[REAL_POW_ADD, POW_2] >> REAL_ARITH_TAC) >>
  ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC
QED

Theorem half_pow_le:
  !m. (1 / 2:real) pow (m + 1) <= 1 / 2
Proof
  gen_tac >> rewrite_tac[REAL_POW_ADD, POW_1] >>
  `(1 / 2:real) pow m <= 1 pow m` by (MATCH_MP_TAC POW_LE >> REAL_ARITH_TAC) >>
  fs[POW_ONE] >> `0 <= (1 / 2:real) pow m` by (MATCH_MP_TAC POW_POS >> REAL_ARITH_TAC) >>
  REAL_ASM_ARITH_TAC
QED

(* an even count s = 2m: the branches sum to at most 1/2 - (1/2)^(m+1) *)
Theorem even_sum:
  !nb m. sum (1,nb) (\j. 1 * D 39 (117 / 10) (86 * &m + -86 * (&j - 1))) <=
         1 / 2 - (1 / 2) pow (m + 1)
Proof
  Induct >- (rewrite_tac[realTheory.sum] >> gen_tac >>
             assume_tac (SPEC ``m:num`` half_pow_le) >> REAL_ASM_ARITH_TAC) >>
  gen_tac >>
  qabbrev_tac `f = \j. 1 * D 39 (117 / 10) (86 * &m + -86 * (&j - 1))` >>
  `sum (1,SUC nb) f = f 1 + sum (1,nb) (\r. f (r + 1))` by
     (`SUC nb = 1 + nb` by decide_tac >> ASM_REWRITE_TAC[] >>
      rewrite_tac[GSYM SUM_SPLIT, SUM_1, GSYM SUM_REINDEX] >> rewrite_tac[ADD_CLAUSES]) >>
  ASM_REWRITE_TAC[] >> Cases_on `m`
  >- (`!r. f (r + 1) = 0` by
         (gen_tac >> qunabbrev_tac `f` >> BETA_TAC >>
          `86 * &0 + -86 * (&(r + 1) - 1) <= 39:real` by
             (rewrite_tac[GSYM REAL_OF_NUM_ADD] >>
              `0 <= &r:real` by rewrite_tac[REAL_POS] >> REAL_ASM_ARITH_TAC) >>
          ASM_REWRITE_TAC[D_def] >> REAL_ARITH_TAC) >>
      `f 1 = 0` by metis_tac[ONE, ADD_CLAUSES] >>
      ASM_REWRITE_TAC[SUM_0, ADD_CLAUSES, POW_1] >> REAL_ARITH_TAC) >>
  rename1 `SUC m` >>
  `(\r. f (r + 1)) = \j. 1 * D 39 (117 / 10) (86 * &m + -86 * (&j - 1))` by
     (rewrite_tac[FUN_EQ_THM] >> gen_tac >> qunabbrev_tac `f` >> BETA_TAC >>
      AP_TERM_TAC >> AP_TERM_TAC >>
      rewrite_tac[GSYM REAL_OF_NUM_ADD, GSYM REAL_OF_NUM_SUC] >> REAL_ARITH_TAC) >>
  ASM_REWRITE_TAC[] >>
  `f 1 = D 39 (117 / 10) (86 * &(SUC m))` by
     (qunabbrev_tac `f` >> BETA_TAC >> REAL_ARITH_TAC) >>
  ASM_REWRITE_TAC[] >>
  `D 39 (117 / 10) (86 * &(SUC m)) <= (1 / 2) pow (m + 2)` by rewrite_tac[Dk] >>
  first_x_assum (qspec_then `m` assume_tac) >>
  `(1 / 2:real) pow (m + 2) = 1 / 2 * (1 / 2) pow (m + 1)` by
     (`m + 2 = SUC (m + 1)` by decide_tac >> ASM_REWRITE_TAC[pow]) >>
  `SUC m + 1 = m + 2` by decide_tac >>
  ASM_REWRITE_TAC[] >>
  qabbrev_tac `P = (1 / 2:real) pow (m + 1)` >> qabbrev_tac `Q = (1 / 2:real) pow (m + 2)` >>
  qabbrev_tac `Sm = sum (1,nb) (\j. 1 * D 39 (117 / 10) (86 * &m + -86 * (&j - 1)))` >>
  qabbrev_tac `DD = D 39 (117 / 10) (86 * &(SUC m))` >> REAL_ASM_ARITH_TAC
QED

Theorem B4:
  !nb n. 1 <= nb /\ n <= 2 * nb ==>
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

Theorem B3:
  !n. n = 3 \/ n = 4 ==>
    !x. branched 2 n (\j i. 43) (\j. if j = 1 then 0 else -86) (\j. 39) (\j. 117 / 10)
                 (\j. 1) (1 / 2) x <=> par n x
Proof
  rpt strip_tac >>
  `branched 2 n (\j i. 43) (\j. if j = 1 then 0 else -86) (\j. 39) (\j. 117 / 10)
            (\j. 1) (1 / 2) x <=>
   branched 2 n (\j i. 43) (\j. -86 * (&j - 1)) (\j. 39) (\j. 117 / 10)
            (\j. 1) (1 / 2) x` by
     (rewrite_tac[branched_def, bsum_def, SUM_2] >> BETA_TAC >>
      `((1:num) + 1 = 2) /\ ~((2:num) = 1)` by decide_tac >> ASM_REWRITE_TAC[] >>
      `-86 * (1 - 1) = 0:real /\ -86 * (2 - 1) = -86:real` by REAL_ARITH_TAC >>
      ASM_REWRITE_TAC[]) >>
  ASM_REWRITE_TAC[] >> MATCH_MP_TAC B4 >> fs[]
QED

(* ------------------------------------------------------------------------- *)
(* B5. The interval enclosure of a branch sum.                               *)
(* ------------------------------------------------------------------------- *)

Theorem mul_neg_le:
  !w a b. ~(0 <= w) /\ a <= b ==> w * b <= w * a
Proof
  rpt strip_tac >> `0 <= -w * (b - a)` by (MATCH_MP_TAC REAL_LE_MUL >> REAL_ASM_ARITH_TAC) >>
  pop_assum mp_tac >> REAL_ARITH_TAC
QED

Theorem B5a:
  !n w c lo hi x. (!i. i < n ==> lo i <= hi i) /\
                  (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
    zlo n w c lo hi <= dot n w x + c /\ dot n w x + c <= zhi n w c lo hi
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

Theorem B5b:
  !b d zl zh z. 0 < d /\ zl <= zh /\ zl <= z /\ z <= zh ==>
    FST (Denc b d zl zh) <= D b d z /\ D b d z <= SND (Denc b d zl zh)
Proof
  rpt gen_tac >> strip_tac >> rewrite_tac[Denc_def] >> Cases_on `zh <= b` >>
  ASM_REWRITE_TAC[pairTheory.FST, pairTheory.SND]
  >- (`z <= b` by REAL_ASM_ARITH_TAC >> ASM_REWRITE_TAC[D_def] >> REAL_ARITH_TAC) >>
  Cases_on `b < zl` >> ASM_REWRITE_TAC[pairTheory.FST, pairTheory.SND]
  >- (conj_tac >> MATCH_MP_TAC D_anti >> REAL_ASM_ARITH_TAC) >>
  metis_tac[D_nonneg, D_le1]
QED

Theorem bterm:
  !g b d zl zh z. 0 < d /\ zl <= z /\ z <= zh ==>
    FST (Benc g (Denc b d zl zh)) <= g * D b d z /\
    g * D b d z <= SND (Benc g (Denc b d zl zh))
Proof
  rpt gen_tac >> strip_tac >>
  `FST (Denc b d zl zh) <= D b d z /\ D b d z <= SND (Denc b d zl zh)` by
     (MATCH_MP_TAC B5b >> REAL_ASM_ARITH_TAC) >>
  rewrite_tac[Benc_def] >> Cases_on `0 <= g` >>
  ASM_REWRITE_TAC[pairTheory.FST, pairTheory.SND] >> conj_tac
  >- (MATCH_MP_TAC REAL_LE_LMUL_IMP >> ASM_REWRITE_TAC[])
  >- (MATCH_MP_TAC REAL_LE_LMUL_IMP >> ASM_REWRITE_TAC[])
  >- (MATCH_MP_TAC mul_neg_le >> ASM_REWRITE_TAC[])
  >- (MATCH_MP_TAC mul_neg_le >> ASM_REWRITE_TAC[])
QED

Theorem B5c:
  !nb n ws cs bs ds gs lo hi x.
    (!j. 1 <= j /\ j <= nb ==> 0 < ds j) /\ (!i. i < n ==> lo i <= hi i) /\
    (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
    SLO nb n ws cs bs ds gs lo hi <= bsum nb n ws cs bs ds gs x /\
    bsum nb n ws cs bs ds gs x <= SHI nb n ws cs bs ds gs lo hi
Proof
  rpt gen_tac >> strip_tac >> rewrite_tac[SLO_def, SHI_def, bsum_def] >>
  conj_tac >> MATCH_MP_TAC SUM_LE >> BETA_TAC >> rpt strip_tac >>
  `1 <= r /\ r <= nb` by decide_tac >> `0 < ds r` by metis_tac[] >>
  qspecl_then [`n`, `ws r`, `cs r`, `lo`, `hi`, `x`] mp_tac B5a >>
  (impl_tac >- ASM_REWRITE_TAC[]) >> strip_tac >>
  qspecl_then [`gs r`, `bs r`, `ds r`, `zlo n (ws r) (cs r) lo hi`,
               `zhi n (ws r) (cs r) lo hi`, `dot n (ws r) x + cs r`] mp_tac bterm >>
  (impl_tac >- ASM_REWRITE_TAC[]) >> strip_tac >> ASM_REWRITE_TAC[]
QED

Theorem B5d:
  !nb n ws cs bs ds gs th lo hi.
    (!j. 1 <= j /\ j <= nb ==> 0 < ds j) /\ (!i. i < n ==> lo i <= hi i) ==>
    (th <= SLO nb n ws cs bs ds gs lo hi ==>
     !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> bsum nb n ws cs bs ds gs x >= th) /\
    (SHI nb n ws cs bs ds gs lo hi < th ==>
     !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> ~(bsum nb n ws cs bs ds gs x >= th)) /\
    !L U. L <= SLO nb n ws cs bs ds gs lo hi /\ SHI nb n ws cs bs ds gs lo hi <= U ==>
      (!x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
           L <= bsum nb n ws cs bs ds gs x /\ bsum nb n ws cs bs ds gs x <= U) /\
      (th <= L ==>
       !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> bsum nb n ws cs bs ds gs x >= th) /\
      (U < th ==>
       !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> ~(bsum nb n ws cs bs ds gs x >= th))
Proof
  rpt gen_tac >> strip_tac >>
  `!x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
       SLO nb n ws cs bs ds gs lo hi <= bsum nb n ws cs bs ds gs x /\
       bsum nb n ws cs bs ds gs x <= SHI nb n ws cs bs ds gs lo hi` by
     (gen_tac >> strip_tac >> MATCH_MP_TAC B5c >> ASM_REWRITE_TAC[]) >>
  rewrite_tac[real_ge] >> rpt strip_tac >> res_tac >> REAL_ASM_ARITH_TAC
QED

(* exp bounds for B5(e), from netexp's Taylor bounds, evaluated in the kernel *)
Theorem exp3_le:
  exp 3 <= 25
Proof
  qabbrev_tac `k:real = 1 - 3 pow 8 / &FACT 8` >>
  qabbrev_tac `sp = sum (0,8) (\m. 3 pow m / &FACT m)` >>
  `exp 3 * k <= sp` by
     (qunabbrevl_tac [`k`, `sp`] >> MATCH_MP_TAC exp_le_sum >> REAL_ARITH_TAC) >>
  `sp <= 25 * k` by (qunabbrevl_tac [`sp`, `k`] >> EVAL_TAC) >>
  `0 < k` by (qunabbrev_tac `k` >> EVAL_TAC) >>
  `exp 3 * k <= 25 * k` by REAL_ASM_ARITH_TAC >>
  metis_tac[REAL_LE_RMUL]
QED

Theorem exp2_gt:
  5 < exp 2
Proof
  `sum (0,4) (\m. 2 pow m / &FACT m) <= exp 2` by
     (MATCH_MP_TAC exp_ge_sum >> REAL_ARITH_TAC) >>
  `5 < sum (0,4) (\m. 2 pow m / &FACT m)` by EVAL_TAC >>
  REAL_ASM_ARITH_TAC
QED

Theorem exp1_le:
  exp 1 <= 5
Proof
  qabbrev_tac `k:real = 1 - 1 pow 4 / &FACT 4` >>
  qabbrev_tac `sp = sum (0,4) (\m. 1 pow m / &FACT m)` >>
  `exp 1 * k <= sp` by
     (qunabbrevl_tac [`k`, `sp`] >> MATCH_MP_TAC exp_le_sum >> REAL_ARITH_TAC) >>
  `sp <= 5 * k` by (qunabbrevl_tac [`sp`, `k`] >> EVAL_TAC) >>
  `0 < k` by (qunabbrev_tac `k` >> EVAL_TAC) >>
  `exp 1 * k <= 5 * k` by REAL_ASM_ARITH_TAC >>
  metis_tac[REAL_LE_RMUL]
QED

Theorem slo_e:
  SLO 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
      (\j. 1) (\j. 1) (\i. 0) (\i. 1) = 2 * exp (-2)
Proof
  rewrite_tac[SLO_def, SUM_2, zlo_def, zhi_def, SUM_1] >> BETA_TAC >>
  simp[Denc_def, Benc_def, D_def] >> REAL_ARITH_TAC
QED

Theorem shi_e:
  SHI 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
      (\j. 1) (\j. 1) (\i. 0) (\i. 1) = 2 * exp (-1)
Proof
  rewrite_tac[SHI_def, SUM_2, zlo_def, zhi_def, SUM_1] >> BETA_TAC >>
  simp[Denc_def, Benc_def, D_def] >> REAL_ARITH_TAC
QED

Theorem B5e:
  (!x. (!i. i < 1 ==> 0 <= x i /\ x i <= 1) ==>
       bsum 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
            (\j. 1) (\j. 1) x >= 2 / 5) /\
  SLO 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
      (\j. 1) (\j. 1) (\i. 0) (\i. 1) < 2 / 5 /\
  2 / 5 <= SHI 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
               (\j. 1) (\j. 1) (\i. 0) (\i. 1) /\
  SLO 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
      (\j. 1) (\j. 1) (\i. 0) (\i. 1) = 2 * exp (-2) /\
  SHI 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
      (\j. 1) (\j. 1) (\i. 0) (\i. 1) = 2 * exp (-1)
Proof
  rewrite_tac[slo_e, shi_e] >> rpt conj_tac
  >- (rpt strip_tac >> `0 <= x 0 /\ x 0 <= 1` by (first_x_assum MATCH_MP_TAC >> decide_tac) >>
      rewrite_tac[bsum_def, SUM_2, dot_def, SUM_1] >> BETA_TAC >> simp[D_def] >>
      `~(x 0 <= -1) /\ ~(2 <= x 0)` by REAL_ASM_ARITH_TAC >> ASM_REWRITE_TAC[] >>
      qabbrev_tac `a = exp (-(x 0 - -1))` >> qabbrev_tac `b = exp (-(-x 0 - -2))` >>
      `0 < a /\ 0 < b` by (qunabbrevl_tac [`a`, `b`] >> rewrite_tac[EXP_POS_LT]) >>
      `a * b = exp (-3)` by
         (qunabbrevl_tac [`a`, `b`] >> rewrite_tac[GSYM EXP_ADD] >> AP_TERM_TAC >>
          REAL_ARITH_TAC) >>
      `1 / 25 <= exp (-3)` by
         (rewrite_tac[EXP_NEG] >>
          `inv 25 <= inv (exp 3)` by
             (MATCH_MP_TAC REAL_LE_INV2 >> rewrite_tac[exp3_le, EXP_POS_LT]) >>
          `inv 25 = 1 / 25:real` by REAL_ARITH_TAC >> REAL_ASM_ARITH_TAC) >>
      `0 <= (a - b) * (a - b)` by rewrite_tac[REAL_LE_SQUARE] >>
      `4 / 25 <= (a + b) * (a + b)` by
         (qpat_x_assum `0 <= (a - b) * (a - b)` mp_tac >> qpat_x_assum `a * b = _` mp_tac >>
          qpat_x_assum `1 / 25 <= _` mp_tac >> REAL_ARITH_TAC) >>
      rewrite_tac[real_ge] >> CCONTR_TAC >>
      `a + b < 2 / 5` by REAL_ASM_ARITH_TAC >>
      `(a + b) * (a + b) < 2 / 5 * (2 / 5)` by
         (MATCH_MP_TAC REAL_LT_MUL2 >> REAL_ASM_ARITH_TAC) >>
      qpat_x_assum `(a + b) * (a + b) < _` mp_tac >> qpat_x_assum `4 / 25 <= _` mp_tac >>
      REAL_ARITH_TAC)
  >- (rewrite_tac[EXP_NEG] >> assume_tac exp2_gt >>
      `inv (exp 2) < inv 5` by (MATCH_MP_TAC REAL_LT_INV >> REAL_ASM_ARITH_TAC) >>
      `inv 5 = 1 / 5:real` by REAL_ARITH_TAC >> REAL_ASM_ARITH_TAC)
  >- (rewrite_tac[EXP_NEG] >>
      `inv 5 <= inv (exp 1)` by
         (MATCH_MP_TAC REAL_LE_INV2 >> rewrite_tac[exp1_le, EXP_POS_LT]) >>
      `inv 5 = 1 / 5:real` by REAL_ARITH_TAC >> REAL_ASM_ARITH_TAC)
QED
