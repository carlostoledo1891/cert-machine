(* Red control 2 of corpus/neuron-allen/PREREG-5.md, second half: E1       *)
(* without the restoring gate, G(y1 + y2 - 1/2), on r < 1/2. The true      *)
(* item's proof from twogate/twogateScript.sml, word for word, on the      *)
(* variant. It must not build: Holmake must exit non-zero at a tactic      *)
(* failure on E1_noq.                                                       *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory twogateredrc2
Ancestors
  arithmetic list rich_list real net twogate
Libs
  realLib RealField

Theorem E1_noq:
  !r. 0 <= r /\ r < 1 / 2 ==>
    !b1 b2 y. ball r b1 b2 y ==> (G (FST y + SND y - 1 / 2) <=> b1 <> b2)
Proof
  rpt gen_tac >> strip_tac >> rpt gen_tac >> REWRITE_TAC[ball_def] >> strip_tac >>
  `q (FST y) <=> b1` by
     (MATCH_MP_TAC q_restores >> qexists_tac `r` >> ASM_REWRITE_TAC[]) >>
  ASM_REWRITE_TAC[] >> MATCH_MP_TAC gate_step >> qexists_tac `r` >>
  ASM_REWRITE_TAC[]
QED
