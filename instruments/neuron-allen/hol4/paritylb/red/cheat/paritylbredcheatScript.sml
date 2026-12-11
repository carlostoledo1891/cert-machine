(* Red control R7 of corpus/neuron-allen/PREREG-6.md, HOL4 half: P2+, the  *)
(* statement P2- denies, "proved" with cheat. Holmake builds it; the tag    *)
(* check must find the cheat oracle and exit 1.                             *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory paritylbredcheat
Ancestors
  real net twogate paritylb
Libs
  realLib

Theorem P2plus_cheat:
  ?a c u v d. !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= 1 / 4) ==>
                    (TG a c u v d y <=> par b 3)
Proof
  cheat
QED
