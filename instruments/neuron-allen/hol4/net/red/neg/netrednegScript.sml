(* ========================================================================= *)
(* Red controls (1)-(4) of corpus/neuron-allen/PREREG-2.md, HOL4 kernel:     *)
(* the negations of four false variants, each proved at a witness. Each    *)
(* control fires when its theorem builds and passes the tag check.         *)
(* Written 2026-12-10 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory netredneg
Ancestors
  real transc net
Libs
  realLib

(* (1) N1(a) with the strict upper bound z < b + d ln(g/th) is false:      *)
(*     at b = 0, d = 1, g = 2, th = 1, z = ln 2 the unit fires (z = u).    *)
Theorem red1_N1a_strict_false:
  ~!b d g th z. 0 < d /\ 0 < g /\ 0 < th /\ th < g ==>
     (H b d g th z <=> b < z /\ z < b + d * ln (g / th))
Proof
  strip_tac >>
  `0 < ln 2` by (MATCH_MP_TAC LN_POS_LT >> REAL_ARITH_TAC) >>
  `H 0 1 2 1 (ln 2)` by
     (qspecl_then [`0`, `1`, `2`, `1`, `ln 2`] mp_tac N1a >>
      REWRITE_TAC[REAL_OVER1] >> impl_tac >- REAL_ARITH_TAC >>
      disch_then SUBST1_TAC >> REAL_ASM_ARITH_TAC) >>
  first_x_assum (qspecl_then [`0`, `1`, `2`, `1`, `ln 2`] mp_tac) >>
  REWRITE_TAC[REAL_OVER1] >> impl_tac >- REAL_ARITH_TAC >>
  ASM_REWRITE_TAC[] >> REAL_ARITH_TAC
QED

(* (2) N5 at r = 1/4 is false: the vertex (1,0) ball holds y = (3/4, -1/4), *)
(*     where G(3/4 - 1/4 - 1/2) = G(0) = 0 but 1 xor 0 = 1.                 *)
Theorem red2_N5_quarter_false:
  ~!b1 b2 y. ball (1 / 4) b1 b2 y ==> (G (FST y + SND y - 1 / 2) <=> b1 <> b2)
Proof
  strip_tac >>
  first_x_assum (qspecl_then [`T`, `F`, `(3 / 4, -(1 / 4))`] mp_tac) >>
  REWRITE_TAC[ball_def, ind_def, G_def, pairTheory.FST, pairTheory.SND] >>
  REAL_ARITH_TAC
QED

(* The point the PREREG names for control (2), y = (3/4, 1/4), is not a    *)
(* counterexample: there y1 + y2 - 1/2 = 1/2 and the gate answers 1 = 1 xor 0. *)
Theorem red2_prereg_point_not_a_witness:
  ball (1 / 4) T F (3 / 4, 1 / 4) /\ (G (3 / 4 + 1 / 4 - 1 / 2) <=> T <> F)
Proof
  REWRITE_TAC[ball_def, ind_def, G_def, pairTheory.FST, pairTheory.SND] >>
  REAL_ARITH_TAC
QED

(* (3) N7 at r = 1/2 is false: the vertex (1,0) ball holds y = (1/2, 0),    *)
(*     where q(1/2) = G(0) = 0, q(0) = 0 and the output G(-1/2) = 0.        *)
Theorem red3_N7_half_false:
  ~!b1 b2 y. ball (1 / 2) b1 b2 y ==>
             (G (ind (q (FST y)) + ind (q (SND y)) - 1 / 2) <=> b1 <> b2)
Proof
  strip_tac >>
  `~q (1 / 2) /\ ~q 0` by (REWRITE_TAC[q_def, G_def] >> REAL_ARITH_TAC) >>
  first_x_assum (qspecl_then [`T`, `F`, `(1 / 2, 0)`] mp_tac) >>
  ASM_REWRITE_TAC[ball_def, ind_def, G_def, pairTheory.FST, pairTheory.SND] >>
  REAL_ARITH_TAC
QED

(* (4) N3 with <= for < on the left side of its condition is false: at     *)
(*     b = d = g = 1, a1 = a2 = 2, th = exp(-3) the condition holds with   *)
(*     equality on the left, and the unit fires on (1,1).                  *)
Theorem red4_N3_le_false:
  ~!b d g. 0 < b /\ 0 < d /\ 0 < g ==>
    !a1 a2 th.
      (!x1 x2. H b d g th (a1 * ind x1 + a2 * ind x2) <=> x1 <> x2) <=>
      a1 > b /\ a2 > b /\ g * exp (-(a1 + a2 - b) / d) <= th /\
      th <= g * exp (-(max a1 a2 - b) / d)
Proof
  strip_tac >>
  first_x_assum (qspecl_then [`1`, `1`, `1`] mp_tac) >>
  impl_tac >- REAL_ARITH_TAC >>
  disch_then (qspecl_then [`2`, `2`, `exp (-3)`] mp_tac) >>
  `exp (-(2 + 2 - 1) / 1) = exp (-3)` by
     (AP_TERM_TAC >> REWRITE_TAC[REAL_OVER1] >> REAL_ARITH_TAC) >>
  `exp (-(max 2 2 - 1) / 1) = exp (-1)` by
     (AP_TERM_TAC >> REWRITE_TAC[REAL_OVER1, REAL_MAX_REFL] >> REAL_ARITH_TAC) >>
  `exp (-3) <= exp (-1)` by (REWRITE_TAC[EXP_MONO_LE] >> REAL_ARITH_TAC) >>
  `2 > 1:real /\ ~(2 + 2 <= 1:real)` by REAL_ARITH_TAC >>
  `H 1 1 1 (exp (-3)) (2 * ind T + 2 * ind T)` by
     ASM_REWRITE_TAC[H_def, D_def, lin_ind, real_ge, REAL_MUL_LID, REAL_LE_REFL] >>
  ASM_REWRITE_TAC[REAL_MUL_LID, REAL_LE_REFL] >>
  disch_then (qspecl_then [`T`, `T`] mp_tac) >> ASM_REWRITE_TAC[]
QED
