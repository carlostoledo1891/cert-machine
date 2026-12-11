(* Red control RB2 of corpus/neuron-allen/PREREG-3.md Part B: B1(a) without convexity. *)
(* The true item's proof from branch/branchScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory branchredrb2
Ancestors
  arithmetic list real transc net netexp branch
Libs
  realLib RealField

Theorem B1a_noconv:
  !w c J.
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
