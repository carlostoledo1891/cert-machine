(* Red control RC10 of corpus/neuron-allen/PREREG-3.md Part A: G7(a) with the old conclusion L < R <= U.     *)
(* The true item's proof from window/windowScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory windowredrc10
Ancestors
  arithmetic list rich_list pred_set sorting real rat real_of_rat glif1 glif1rat windowreal window
Libs
  realLib RealField

Theorem G7a_old:
  !Sp (R:rat) L U. (!x. Sp x <=> R < x) /\ ~Sp L /\ Sp U ==> L < R /\ R <= U
Proof
  metis_tac[RAT_LEQ_LES]
QED
