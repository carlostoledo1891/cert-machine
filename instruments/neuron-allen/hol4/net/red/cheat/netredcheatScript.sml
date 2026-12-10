(* Red control (5): a false statement (N5 at r = 1/2) "proved" with cheat.  *)
(* Holmake builds it; the tag check must find the cheat oracle and exit 1.  *)
(* Written 2026-12-10 by Claude (the AI model). MIT.                         *)
Theory netredcheat
Ancestors
  real transc net
Libs
  realLib

Theorem N5_half_cheat:
  !b1 b2 y. ball (1 / 2) b1 b2 y ==> (G (FST y + SND y - 1 / 2) <=> b1 <> b2)
Proof
  cheat
QED
