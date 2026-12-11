(* Red control RB3 of corpus/neuron-allen/PREREG-3.md Part B: B2(a) with OR as (3, 3, 44). *)
(* The true item's proof from branch/branchScript.sml, word for word, on   *)
(* the variant. It must not build: Holmake must exit non-zero.              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory branchredrb3
Ancestors
  arithmetic list real transc net netexp branch
Libs
  realLib RealField

Theorem B2a_or44:
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 0 * ind x2 + 0) <=> tt4 F F F F x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 0 * ind x2 + 43) <=> tt4 T T T T x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 0 * ind x2 + 0) <=> tt4 F F T T x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T F T x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 0 * ind x2 + 43) <=> tt4 T T F F x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + -43 * ind x2 + 43) <=> tt4 T F T F x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 43 * ind x2 + -43) <=> tt4 F F F T x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T T F x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 43 * ind x2 + 43) <=> tt4 T F F T x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + -43 * ind x2 + 43) <=> tt4 T F F F x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + -43 * ind x2 + 0) <=> tt4 F F T F x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T F F x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (3 * ind x1 + 3 * ind x2 + 44) <=> tt4 F T T T x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-3 * ind x1 + -3 * ind x2 + 44) <=> tt4 T T T F x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (3 * ind x1 + -3 * ind x2 + 41) <=> tt4 T F T T x1 x2) /\
  (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-3 * ind x1 + 3 * ind x2 + 41) <=> tt4 T T F T x1 x2)
Proof
  assume_tac N11 >> rewrite_tac[Hnom, tt4_def] >> rpt conj_tac >>
  Cases >> Cases >> rewrite_tac[ind_def] >> REAL_ASM_ARITH_TAC
QED
