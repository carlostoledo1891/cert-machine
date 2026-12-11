(* Red control RC1 of corpus/neuron-allen/PREREG-3.md Part A: G2(a) with <= in place of <.                 *)
(* The true item's proof from window/windowScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory windowredrc1
Ancestors
  arithmetic list rich_list pred_set sorting real rat real_of_rat glif1 glif1rat windowreal window
Libs
  realLib RealField

Theorem G2a_le:
  !p cur N. q_hyp p /\ 1 <= N ==>
    ((?k. k <= N /\ q_spike p cur k) <=>
     p.qth * p.qGm / (1 - rat_expn (qdecay p) N) <= cur)
Proof
  rpt strip_tac >> imp_res_tac qden_real >>
  ASM_SIMP_TAC bool_ss [q_window_real] >>
  rewrite_tac[GSYM REAL_OF_RAT_LT] >>
  ASM_SIMP_TAC bool_ss [rat_div_real, qthG_real] >>
  metis_tac[REAL_LT_LDIV_EQ]
QED
