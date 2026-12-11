(* ========================================================================= *)
(* Red controls R5 and R6 of corpus/neuron-allen/PREREG-6.md, HOL4 kernel:  *)
(* the witnesses the PREREG names, and the negations proved at them. Each   *)
(* control's negation fires when its theorem builds and passes the tag      *)
(* check.                                                                    *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory paritylbredneg
Ancestors
  arithmetic real net twogate paritylb
Libs
  realLib

(* the ball at the three indices, for points written with v3 *)
Theorem ball_v3:
  !r x1 x2 x3 b1 b2 b3.
    (!i. 1 <= i /\ i <= 3 ==> abs (v3 x1 x2 x3 i - ind (v3 b1 b2 b3 i)) <= r) <=>
    abs (x1 - ind b1) <= r /\ abs (x2 - ind b2) <= r /\ abs (x3 - ind b3) <= r
Proof
  rpt gen_tac >> REWRITE_TAC[ball3_iff, v3_at]
QED

(* ------------------------------------------------------------------------- *)
(* R5 . P2- at r = 1/5 is false, with P1's circuit.                          *)
(* ------------------------------------------------------------------------- *)

Theorem R5_fifth_witness:
  !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= 1 / 5) ==>
        (TG (v3 1 1 0) (-(1 / 2)) (v3 0 0 1) 1 (-(1 / 2)) y <=> par b 3)
Proof
  rpt strip_tac >> MATCH_MP_TAC (MP_CANON P1_TG) >> qexists_tac `1 / 5` >>
  ASM_REWRITE_TAC[] >> REAL_ARITH_TAC
QED

Theorem R5_neg_fifth:
  ~~?a c u v d. !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= 1 / 5) ==>
                      (TG a c u v d y <=> par b 3)
Proof
  REWRITE_TAC[] >> qexistsl_tac [`v3 1 1 0`, `-(1 / 2)`, `v3 0 0 1`, `1`, `-(1 / 2)`] >>
  ACCEPT_TAC R5_fifth_witness
QED

(* ------------------------------------------------------------------------- *)
(* R5 . P2- at r = 0 is false, with C2's no-noise circuit:                   *)
(* h = G((y1 + y2 + y3 - 1)/2), out = G(y1 + y2 + y3 - 2h).                  *)
(* ------------------------------------------------------------------------- *)

Theorem R5_zero_witness:
  !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= 0) ==>
        (TG (v3 (1 / 2) (1 / 2) (1 / 2)) (-(1 / 2)) (v3 1 1 1) (-2) 0 y <=> par b 3)
Proof
  rpt gen_tac >> REWRITE_TAC[ball3_iff, par3, TG_def, dot3_def, v3_at] >> strip_tac >>
  `y 1 = ind (b 1) /\ y 2 = ind (b 2) /\ y 3 = ind (b 3)` by
     (rpt conj_tac >> REAL_ASM_ARITH_TAC) >>
  ASM_REWRITE_TAC[] >> Cases_on `b 1` >> Cases_on `b 2` >> Cases_on `b 3` >>
  simp[ind_def, G_def]
QED

Theorem R5_neg_zero:
  ~~?a c u v d. !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= 0) ==>
                      (TG a c u v d y <=> par b 3)
Proof
  REWRITE_TAC[] >>
  qexistsl_tac [`v3 (1 / 2) (1 / 2) (1 / 2)`, `-(1 / 2)`, `v3 1 1 1`, `-2`, `0`] >>
  ACCEPT_TAC R5_zero_witness
QED

(* ------------------------------------------------------------------------- *)
(* R6 . R2's point: the ball of (1,0,0) holds y = (3/4, -1/4, 0), where      *)
(* h = G(0) = 0 and the output is G(-1/2) = 0, not 1.                        *)
(* ------------------------------------------------------------------------- *)

Theorem R6_witness:
  (!i. 1 <= i /\ i <= 3 ==> abs (v3 (3 / 4) (-(1 / 4)) 0 i - ind (v3 T F F i)) <= 1 / 4) /\
  ~G (3 / 4 + -(1 / 4) - 1 / 2) /\ ~G (ind F + 0 - 1 / 2) /\
  ~TG (v3 1 1 0) (-(1 / 2)) (v3 0 0 1) 1 (-(1 / 2)) (v3 (3 / 4) (-(1 / 4)) 0) /\
  par (v3 T F F) 3
Proof
  simp[ball_v3, par3, v3_at, TG_def, dot3_def, ind_def, G_def]
QED

Theorem R6_neg:
  ~!b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= 1 / 4) ==>
         (TG (v3 1 1 0) (-(1 / 2)) (v3 0 0 1) 1 (-(1 / 2)) y <=> par b 3)
Proof
  strip_tac >>
  first_x_assum (qspecl_then [`v3 T F F`, `v3 (3 / 4) (-(1 / 4)) 0`] mp_tac) >>
  REWRITE_TAC[R6_witness]
QED

Theorem R6_neg_item:
  ~!r. 0 <= r /\ r <= 1 / 4 ==>
       !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r) ==>
             (G (ind (G (y 1 + y 2 - 1 / 2)) + y 3 - 1 / 2) <=> par b 3)
Proof
  strip_tac >> first_x_assum (qspec_then `1 / 4` mp_tac) >>
  impl_tac >- REAL_ARITH_TAC >>
  disch_then (qspecl_then [`v3 T F F`, `v3 (3 / 4) (-(1 / 4)) 0`] mp_tac) >>
  `~G (3 / 4 + -(1 / 4) - 1 / 2) /\ ~G (ind F + 0 - 1 / 2) /\ par (v3 T F F) 3` by
     REWRITE_TAC[R6_witness] >>
  `(!i. 1 <= i /\ i <= 3 ==> abs (v3 (3 / 4) (-(1 / 4)) 0 i - ind (v3 T F F i)) <= 1 / 4)` by
     REWRITE_TAC[R6_witness] >>
  ASM_REWRITE_TAC[v3_at] >> fs[]
QED
