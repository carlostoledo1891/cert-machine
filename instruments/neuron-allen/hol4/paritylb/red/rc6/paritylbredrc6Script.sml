(* Red control R6 of corpus/neuron-allen/PREREG-6.md, first half: the       *)
(* witness theorem at R2's circuit (P1's circuit as a TwoGate) and r = 1/4. *)
(* The proof is P1_TG's from paritylb/paritylbScript.sml, word for word,    *)
(* with the radius 1/4 named where P1_TG names r. It must not build:        *)
(* Holmake must exit non-zero at a tactic failure on R6_wit_quarter.        *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory paritylbredrc6
Ancestors
  arithmetic list rich_list real net twogate paritylb
Libs
  realLib RealField

Theorem R6_wit_quarter:
  !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= 1 / 4) ==>
        (TG (v3 1 1 0) (-(1 / 2)) (v3 0 0 1) 1 (-(1 / 2)) y <=> par b 3)
Proof
  rpt strip_tac >>
  `TG (v3 1 1 0) (-(1 / 2)) (v3 0 0 1) 1 (-(1 / 2)) y <=>
   G (ind (G (y 1 + y 2 - 1 / 2)) + y 3 - 1 / 2)` by
     (REWRITE_TAC[TG_def, dot3_def, v3_at] >>
      `!x:real. 0 * y 1 + 0 * y 2 + 1 * y 3 + 1 * x + -(1 / 2) = x + y 3 - 1 / 2 /\
                1 * y 1 + 1 * y 2 + 0 * y 3 + -(1 / 2) = y 1 + y 2 - 1 / 2` by REAL_ARITH_TAC >>
      ASM_REWRITE_TAC[]) >>
  ASM_REWRITE_TAC[] >> MATCH_MP_TAC (MP_CANON P1) >> qexists_tac `1 / 4` >> ASM_REWRITE_TAC[]
QED
