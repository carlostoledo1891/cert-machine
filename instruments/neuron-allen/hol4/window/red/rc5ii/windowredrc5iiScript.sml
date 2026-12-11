(* Red control RC5(ii) of corpus/neuron-allen/PREREG-3.md Part A: G5(a) with the window shifted by one (N - 1).     *)
(* The true item's proof from window/windowScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory windowredrc5ii
Ancestors
  arithmetic list rich_list pred_set sorting real rat real_of_rat glif1 glif1rat windowreal window
Libs
  realLib RealField

Theorem G5a_shift:
  !p cur k0 N. q_hyp p /\ q_spike p cur k0 /\ (!i. i < k0 ==> ~q_spike p cur i) ==>
    qcount p cur N = if N - 1 < k0 then 0 else 1 + (N - 1 - k0) DIV (p.qncut + k0)
Proof
  rpt strip_tac >> rewrite_tac[qcount_def] >> irule sched_card >>
  metis_tac[G4a, G4b]
QED
