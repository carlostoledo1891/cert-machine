(* Red control 5 of corpus/neuron-allen/PREREG-5.md, HOL4 half: a false    *)
(* statement (E1 on r <= 1/2, control 1's variant) "proved" with cheat.    *)
(* Holmake builds it; the tag check must find the cheat oracle and exit 1. *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory twogateredcheat
Ancestors
  real net twogate
Libs
  realLib

Theorem E1_le_cheat:
  !r. 0 <= r /\ r <= 1 / 2 ==>
    !b1 b2 y. ball r b1 b2 y ==> (G (ind (q (FST y)) + SND y - 1 / 2) <=> b1 <> b2)
Proof
  cheat
QED
