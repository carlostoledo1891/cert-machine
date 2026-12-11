(* ========================================================================= *)
(* Red controls 1-4 of corpus/neuron-allen/PREREG-5.md, HOL4 kernel: the   *)
(* witnesses the PREREG names, and the negations of the four false         *)
(* variants proved at them. Each control's negation fires when its theorem *)
(* builds and passes the tag check.                                         *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory twogateredneg
Ancestors
  arithmetic real net twogate
Libs
  realLib

(* control 3's variant: E4's chain with the bias -1/2 of h_k (k >= 2)      *)
(* replaced by 0; h1 = q(y1) unchanged                                     *)
Definition hc0_def:
  (hc0 (y:num -> real) 0 <=> F) /\
  (hc0 y (SUC 0) <=> q (y 1)) /\
  (hc0 y (SUC (SUC k)) <=> G (ind (hc0 y (SUC k)) + y (SUC (SUC k)) + 0))
End

(* the numerals 1 and 2 against the SUC patterns of the definitions        *)
Theorem hc0_2:
  !y. hc0 y 2 <=> G (ind (q (y 1)) + y 2 + 0)
Proof
  REWRITE_TAC[TWO, ONE, hc0_def]
QED

Theorem hc0_1:
  !y. hc0 y 1 <=> q (y 1)
Proof
  REWRITE_TAC[ONE, hc0_def]
QED

Theorem par_1:
  !b. par b 1 <=> b 1
Proof
  REWRITE_TAC[ONE, par_def]
QED

Theorem par_2:
  !b. par b 2 <=> (b 1 <> b 2)
Proof
  REWRITE_TAC[TWO, ONE, par_def]
QED

(* 1. E1 at r = 1/2 is false: at the vertex (1,0), y = (1/2, 0),            *)
(*    q(1/2) = G(0) = 0 and the output is G(-1/2) = 0, not 1.               *)
Theorem rc1_witness:
  ball (1 / 2) T F (1 / 2, 0) /\ ~q (1 / 2) /\ ~G (ind (q (1 / 2)) + 0 - 1 / 2)
Proof
  `~q (1 / 2)` by (REWRITE_TAC[q_def, G_def] >> REAL_ARITH_TAC) >>
  ASM_REWRITE_TAC[ball_def, ind_def, G_def, pairTheory.FST, pairTheory.SND] >>
  REAL_ARITH_TAC
QED

Theorem rc1_neg:
  ~!b1 b2 y. ball (1 / 2) b1 b2 y ==> (G (ind (q (FST y)) + SND y - 1 / 2) <=> b1 <> b2)
Proof
  strip_tac >> mp_tac rc1_witness >> strip_tac >>
  first_x_assum (qspecl_then [`T`, `F`, `(1 / 2, 0)`] mp_tac) >>
  ASM_REWRITE_TAC[pairTheory.FST, pairTheory.SND] >>
  REWRITE_TAC[ind_def, G_def] >> REAL_ARITH_TAC
QED

Theorem rc1_neg_le:
  ~!r. 0 <= r /\ r <= 1 / 2 ==>
       !b1 b2 y. ball r b1 b2 y ==> (G (ind (q (FST y)) + SND y - 1 / 2) <=> b1 <> b2)
Proof
  strip_tac >> mp_tac rc1_neg >> REWRITE_TAC[] >>
  first_x_assum (qspec_then `1 / 2` mp_tac) >> impl_tac >- REAL_ARITH_TAC >>
  REWRITE_TAC[]
QED

(* 2. E1 without the restoring gate is false at r = 1/4: at the vertex      *)
(*    (1,0), y = (3/4, -1/4), the output is G(0) = 0, not 1.                *)
Theorem rc2_witness:
  ball (1 / 4) T F (3 / 4, -(1 / 4)) /\ ~G (3 / 4 + -(1 / 4) - 1 / 2)
Proof
  REWRITE_TAC[ball_def, ind_def, G_def, pairTheory.FST, pairTheory.SND] >>
  REAL_ARITH_TAC
QED

Theorem rc2_neg:
  ~!b1 b2 y. ball (1 / 4) b1 b2 y ==> (G (FST y + SND y - 1 / 2) <=> b1 <> b2)
Proof
  strip_tac >> mp_tac rc2_witness >> strip_tac >>
  first_x_assum (qspecl_then [`T`, `F`, `(3 / 4, -(1 / 4))`] mp_tac) >>
  ASM_REWRITE_TAC[pairTheory.FST, pairTheory.SND]
QED

Theorem rc2_neg_item:
  ~!r. 0 <= r /\ r < 1 / 2 ==>
       !b1 b2 y. ball r b1 b2 y ==> (G (FST y + SND y - 1 / 2) <=> b1 <> b2)
Proof
  strip_tac >> mp_tac rc2_neg >> REWRITE_TAC[] >>
  first_x_assum (qspec_then `1 / 4` mp_tac) >> impl_tac >- REAL_ARITH_TAC >>
  REWRITE_TAC[]
QED

(* 3. E4 with the chain's bias replaced by 0 is false at L = 2, r = 1/4:    *)
(*    at b = (0,0), y = (0, 1/4): h2 = G(0 + 1/4 + 0) = 1, not 0.           *)
Theorem rc3_witness:
  (!i. 1 <= i /\ i <= 2 ==>
       abs ((\i:num. if i = 2 then 1 / 4 else 0) i - ind ((\i:num. F) i)) <= 1 / 4) /\
  hc0 (\i. if i = 2 then 1 / 4 else 0) 2 /\ ~par (\i. F) 2
Proof
  rpt conj_tac
  >- (rw[ind_def] >> REAL_ARITH_TAC)
  >- (REWRITE_TAC[hc0_2] >> BETA_TAC >>
      `~((1:num) = 2)` by simp[] >> ASM_REWRITE_TAC[q_def, G_def, ind_def] >>
      REAL_ARITH_TAC)
  >- REWRITE_TAC[par_2]
QED

Theorem rc3_neg:
  ~!b y. (!i. 1 <= i /\ i <= 2 ==> abs (y i - ind (b i)) <= 1 / 4) ==>
         !k. 1 <= k /\ k <= 2 ==> (hc0 y k <=> par b k)
Proof
  strip_tac >> mp_tac rc3_witness >> strip_tac >>
  qpat_x_assum `!b y. _`
    (qspecl_then [`\i. F`, `\i. if i = 2 then 1 / 4 else 0`] mp_tac) >>
  impl_tac >- ASM_REWRITE_TAC[] >>
  disch_then (qspec_then `2` mp_tac) >> ASM_REWRITE_TAC[] >> simp[]
QED

Theorem rc3_neg_item_a:
  ~!L. 1 <= L ==> !r. 0 <= r /\ r < 1 / 2 ==>
       !b y. (!i. 1 <= i /\ i <= L ==> abs (y i - ind (b i)) <= r) ==>
             !k. 1 <= k /\ k <= L ==> (hc0 y k <=> par b k)
Proof
  strip_tac >> mp_tac rc3_neg >> REWRITE_TAC[] >>
  qpat_x_assum `!L. 1 <= L ==> _` (qspec_then `2` mp_tac) >> impl_tac >- simp[] >>
  disch_then (qspec_then `1 / 4` mp_tac) >> impl_tac >- REAL_ARITH_TAC >>
  REWRITE_TAC[]
QED

Theorem rc3_neg_item_b:
  ~!L. 1 <= L ==> !r. 0 <= r /\ r < 1 / 2 ==>
       !b y. (!i. 1 <= i /\ i <= L ==> abs (y i - ind (b i)) <= r) ==>
             (hc0 y L <=> par b L)
Proof
  strip_tac >> mp_tac rc3_witness >> strip_tac >>
  qpat_x_assum `!L. 1 <= L ==> _` (qspec_then `2` mp_tac) >> impl_tac >- simp[] >>
  disch_then (qspec_then `1 / 4` mp_tac) >> impl_tac >- REAL_ARITH_TAC >>
  disch_then (qspecl_then [`\i. F`, `\i. if i = 2 then 1 / 4 else 0`] mp_tac) >>
  impl_tac >- ASM_REWRITE_TAC[] >> ASM_REWRITE_TAC[]
QED

(* the PREREG's parenthesis: at r = 0 the variant is right at L = 2, so    *)
(* r = 0 is no witness                                                      *)
Theorem rc3_r0:
  !b y. (!i. 1 <= i /\ i <= 2 ==> abs (y i - ind (b i)) <= 0) ==>
        !k. 1 <= k /\ k <= 2 ==> (hc0 y k <=> par b k)
Proof
  rpt gen_tac >> strip_tac >>
  `abs (y 1 - ind (b 1)) <= 0 /\ abs (y 2 - ind (b 2)) <= 0` by
     (conj_tac >> first_x_assum irule >> simp[]) >>
  `y 1 = ind (b 1) /\ y 2 = ind (b 2)` by (conj_tac >> REAL_ASM_ARITH_TAC) >>
  rpt strip_tac >> `k = 1 \/ k = 2` by simp[] >>
  ASM_REWRITE_TAC[hc0_1, hc0_2, par_1, par_2] >>
  Cases_on `b 1` >> Cases_on `b 2` >>
  ASM_REWRITE_TAC[q_def, G_def, ind_def] >> REAL_ARITH_TAC
QED

(* 4. E2 at r = 1/5 is false: w1 = w2 = 1, c = -1/2 compute XOR there (N5). *)
Theorem rc4_witness:
  !b1 b2 y. ball (1 / 5) b1 b2 y ==> (G (1 * FST y + 1 * SND y + -(1 / 2)) <=> b1 <> b2)
Proof
  rpt strip_tac >>
  `1 * FST y + 1 * SND y + -(1 / 2) = FST y + SND y - 1 / 2` by REAL_ARITH_TAC >>
  ASM_REWRITE_TAC[] >>
  qspec_then `1 / 5` mp_tac N5 >> impl_tac >- REAL_ARITH_TAC >>
  disch_then MATCH_MP_TAC >> ASM_REWRITE_TAC[]
QED

Theorem rc4_neg:
  ~(~?w1 w2 c. !b1 b2 y. ball (1 / 5) b1 b2 y ==>
                         (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2))
Proof
  REWRITE_TAC[] >> qexistsl_tac [`1`, `1`, `-(1 / 2)`] >> ACCEPT_TAC rc4_witness
QED

Theorem rc4_neg_item:
  ~!r. r >= 1 / 5 ==>
       ~?w1 w2 c. !b1 b2 y. ball r b1 b2 y ==> (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2)
Proof
  strip_tac >> first_x_assum (qspec_then `1 / 5` mp_tac) >>
  impl_tac >- REWRITE_TAC[real_ge, REAL_LE_REFL] >>
  REWRITE_TAC[] >> qexistsl_tac [`1`, `1`, `-(1 / 2)`] >> ACCEPT_TAC rc4_witness
QED
