(* Red control RB5 of corpus/neuron-allen/PREREG-3.md Part B: B3 with the offset c2 = -43. *)
(* The true item's proof from branch/branchScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory branchredrb5
Ancestors
  arithmetic list real transc net netexp branch
Libs
  realLib RealField

Theorem B3_43:
  !n. n = 3 \/ n = 4 ==>
    !x. branched 2 n (\j i. 43) (\j. if j = 1 then 0 else -43) (\j. 39) (\j. 117 / 10)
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
