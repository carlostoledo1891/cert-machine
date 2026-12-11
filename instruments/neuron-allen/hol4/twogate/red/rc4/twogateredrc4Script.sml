(* Red control 4 of corpus/neuron-allen/PREREG-5.md, second half: E2 on    *)
(* r >= 1/5 in place of r >= 1/4. The true item's proof from              *)
(* twogate/twogateScript.sml, word for word, on the variant. It must not   *)
(* build: Holmake must exit non-zero at a tactic failure on E2_fifth.       *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory twogateredrc4
Ancestors
  arithmetic list rich_list real net twogate
Libs
  realLib RealField

Theorem E2_fifth:
  !r. r >= 1 / 5 ==>
    ~?w1 w2 c. !b1 b2 y. ball r b1 b2 y ==> (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2)
Proof
  rpt strip_tac >>
  `?w1 w2 c. !b1 b2 y. ball (1 / 4) b1 b2 y ==>
                       (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2)`
     suffices_by REWRITE_TAC[N6] >>
  qexistsl_tac [`w1`, `w2`, `c`] >> rpt strip_tac >>
  first_x_assum MATCH_MP_TAC >> fs[ball_def, real_ge] >> REAL_ASM_ARITH_TAC
QED
