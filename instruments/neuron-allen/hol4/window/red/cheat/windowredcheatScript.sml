(* Red control RC7 of corpus/neuron-allen/PREREG-3.md Part A: a false      *)
(* statement (G2(a) with <=, RC1's variant) "proved" with cheat. Holmake    *)
(* builds it; the tag check must find the cheat oracle and exit 1.          *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory windowredcheat
Ancestors
  arithmetic real rat real_of_rat glif1 glif1rat windowreal window
Libs
  realLib

Theorem G2a_le_cheat:
  !p cur N. q_hyp p /\ 1 <= N ==>
    ((?k. k <= N /\ q_spike p cur k) <=>
     p.qth * p.qGm / (1 - rat_expn (qdecay p) N) <= cur)
Proof
  cheat
QED
