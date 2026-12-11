(* Red control RB8 of corpus/neuron-allen/PREREG-3.md Part B: B5(d) with "SHI <= theta decides 0". *)
(* The true item's proof from branch/branchScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory branchredrb8
Ancestors
  arithmetic list real transc net netexp branch
Libs
  realLib RealField

Theorem B5d_le:
  !nb n ws cs bs ds gs th lo hi.
    (!j. 1 <= j /\ j <= nb ==> 0 < ds j) /\ (!i. i < n ==> lo i <= hi i) ==>
    (th <= SLO nb n ws cs bs ds gs lo hi ==>
     !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> bsum nb n ws cs bs ds gs x >= th) /\
    (SHI nb n ws cs bs ds gs lo hi <= th ==>
     !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> ~(bsum nb n ws cs bs ds gs x >= th)) /\
    !L U. L <= SLO nb n ws cs bs ds gs lo hi /\ SHI nb n ws cs bs ds gs lo hi <= U ==>
      (!x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
           L <= bsum nb n ws cs bs ds gs x /\ bsum nb n ws cs bs ds gs x <= U) /\
      (th <= L ==>
       !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> bsum nb n ws cs bs ds gs x >= th) /\
      (U <= th ==>
       !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> ~(bsum nb n ws cs bs ds gs x >= th))
Proof
  rpt gen_tac >> strip_tac >>
  `!x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
       SLO nb n ws cs bs ds gs lo hi <= bsum nb n ws cs bs ds gs x /\
       bsum nb n ws cs bs ds gs x <= SHI nb n ws cs bs ds gs lo hi` by
     (gen_tac >> strip_tac >> MATCH_MP_TAC B5c >> ASM_REWRITE_TAC[]) >>
  rewrite_tac[real_ge] >> rpt strip_tac >> res_tac >> REAL_ASM_ARITH_TAC
QED
