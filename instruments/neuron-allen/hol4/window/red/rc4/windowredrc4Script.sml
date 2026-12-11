(* Red control RC4 of corpus/neuron-allen/PREREG-3.md Part A: G4(b) with the period n + K - 1.             *)
(* The true item's proof from window/windowScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory windowredrc4
Ancestors
  arithmetic list rich_list pred_set sorting real rat real_of_rat glif1 glif1rat windowreal window
Libs
  realLib RealField

Theorem G4b_minus1:
  !p cur k0. q_hyp p /\ q_spike p cur k0 /\ (!i. i < k0 ==> ~q_spike p cur i) ==>
    !k. q_spike p cur k <=> ?m. k = k0 + m * (p.qncut + k0 - 1)
Proof
  rpt gen_tac >> strip_tac >> imp_res_tac q_hyp_facts >>
  `!k. q_spike p cur k <=> glif_spike (q_real p) (real_of_rat cur) k` by
     metis_tac[q_spike_real] >>
  `!k. glif_spike (q_real p) (real_of_rat cur) k <=>
       ?m. k = k0 + m * ((q_real p).ncut + k0)` by
     (irule wr_schedule >> metis_tac[]) >>
  asm_rewrite_tac[q_real_fields]
QED
