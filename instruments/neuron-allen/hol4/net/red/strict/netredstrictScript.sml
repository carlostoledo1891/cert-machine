(* Red control (1), first half: the N1(a) proof of net/netScript.sml, run   *)
(* word for word on N1(a) with the strict upper bound z < b + d ln(g/th).  *)
(* It must not build: Holmake must exit non-zero.                          *)
(* Written 2026-12-10 by Claude (the AI model). MIT.                         *)
Theory netredstrict
Ancestors
  real transc net
Libs
  realLib RealField

Theorem N1a_strict:
  !b d g th z. 0 < d /\ 0 < g /\ 0 < th /\ th < g ==>
    (H b d g th z <=> b < z /\ z < b + d * ln (g / th))
Proof
  rpt strip_tac >> simp[H_def, D_def] >> Cases_on `z <= b` >> simp[]
  >- (simp[real_ge] >> REAL_ASM_ARITH_TAC) >>
  `b < z` by REAL_ASM_ARITH_TAC >>
  `g * exp (-(z - b) / d) >= th <=> -(-(z - b) / d) <= ln (g / th)` by
     (irule gexp_ge_iff >> simp[]) >>
  `-(-(z - b) / d) = (z - b) / d` by simp[neg_div] >>
  `(z - b) / d <= ln (g / th) <=> z - b <= ln (g / th) * d` by
     simp[REAL_LE_LDIV_EQ] >>
  ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC
QED
