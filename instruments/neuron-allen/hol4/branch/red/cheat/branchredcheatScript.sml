(* Red control RB9 of corpus/neuron-allen/PREREG-3.md Part B: a false      *)
(* statement (B4 with n <= 2B + 1, RB4's variant) "proved" with cheat.      *)
(* Holmake builds it; the tag check must find the cheat oracle and exit 1.  *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory branchredcheat
Ancestors
  arithmetic real transc net branch
Libs
  realLib

Theorem B4_plus1_cheat:
  !nb n. 1 <= nb /\ n <= 2 * nb + 1 ==>
    !x. branched nb n (\j i. 43) (\j. -86 * (&j - 1)) (\j. 39) (\j. 117 / 10)
                 (\j. 1) (1 / 2) x <=> par n x
Proof
  cheat
QED
