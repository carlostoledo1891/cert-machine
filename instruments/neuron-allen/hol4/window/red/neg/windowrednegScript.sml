(* ========================================================================= *)
(* Red controls of corpus/neuron-allen/PREREG-3.md Part A, HOL4's share:    *)
(* RC1, RC3, RC4, RC5(i), RC5(ii), RC6 and RC10, each as the negation of     *)
(* the false variant the PREREG names, proved at the witness it names (the  *)
(* toy neuron Cm = 1, Gm = 1/2, dt = 1, theta = 1, n = 2, I = 3/4 or 2/3).    *)
(* The witnesses' spike facts are read off the proved items (G2b, G4b, G5a,  *)
(* filter_eq_sched); rational literals are decided through real_of_rat.      *)
(* Must build, and pass the tag check (no cheat, no axiom, no hypothesis).   *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory windowredneg
Ancestors
  arithmetic list rich_list pred_set real rat real_of_rat While glif1 glif1rat windowreal window
Libs
  realLib

(* the toy neuron of the PREREG's red controls, with refractory count n *)
Definition toy_def:
  toy n = <| qCm := 1; qGm := 1 / 2; qdt := 1; qth := 1; qncut := n |>
End

(* RC6's variant of the SDK loop: t + n in place of t + n + 1 *)
Definition q_sdk_bad_def:
  q_sdk_bad p cur N =
    SND (SND (WHILE (\(t,v,S). t < N)
                    (\(t,v,S). if p.qth < q_step p cur v
                               then (t + p.qncut, 0, S ++ [t])
                               else (t + 1, q_step p cur v, S))
                    (0, 0, [])))
End

Theorem toy_fields:
  !n. (toy n).qCm = 1 /\ (toy n).qGm = 1 / 2 /\ (toy n).qdt = 1 /\ (toy n).qth = 1 /\
      (toy n).qncut = n
Proof
  rw[toy_def]
QED

(* rational literal arithmetic, decided through real_of_rat *)
fun RQ_TAC g =
  (rewrite_tac[GSYM REAL_OF_RAT_LT, GSYM REAL_OF_RAT_LE, GSYM REAL_OF_RAT_INJ] >>
   simp[GSYM REAL_OF_RAT_ADD, GSYM REAL_OF_RAT_SUB, GSYM REAL_OF_RAT_MUL,
        GSYM REAL_OF_RAT_NEG, rat_div_real, REAL_OF_RAT_OF_NUM]) g;

Theorem toy_hyp:
  !n. q_hyp (toy n)
Proof
  rewrite_tac[q_hyp_def, toy_fields] >> RQ_TAC
QED

Theorem expn12:
  !r. rat_expn r 2 = r * r /\ rat_expn r 1 = r
Proof
  gen_tac >>
  `rat_expn r 2 = rat_expn r (SUC (SUC 0)) /\ rat_expn r 1 = rat_expn r (SUC 0)` by
     (conj_tac >> AP_TERM_TAC >> decide_tac) >>
  ASM_REWRITE_TAC[rat_expn_def, RAT_MUL_RID]
QED

Theorem toy_expn2:
  !n. rat_expn (qdecay (toy n)) 2 = 1 / 4 /\ rat_expn (qdecay (toy n)) 1 = 1 / 2
Proof
  rewrite_tac[expn12, qdecay_def, toy_fields] >> RQ_TAC
QED

(* at I = 3/4 the toy neuron's first spike is at step 2 *)
Theorem toy_first:
  !n. q_spike (toy n) (3 / 4) 2 /\ !i. i < 2 ==> ~q_spike (toy n) (3 / 4) i
Proof
  gen_tac >>
  `(?k. k <= 2 /\ q_spike (toy n) (3 / 4) k) <=>
   (toy n).qth * (toy n).qGm < 3 / 4 * (1 - rat_expn (qdecay (toy n)) 2)` by
     metis_tac[G2b, toy_hyp] >>
  `(?k. k <= 1 /\ q_spike (toy n) (3 / 4) k) <=>
   (toy n).qth * (toy n).qGm < 3 / 4 * (1 - rat_expn (qdecay (toy n)) 1)` by
     metis_tac[G2b, toy_hyp] >>
  `(toy n).qth * (toy n).qGm < 3 / 4 * (1 - rat_expn (qdecay (toy n)) 2)` by
     (rewrite_tac[toy_expn2, toy_fields] >> RQ_TAC) >>
  `~((toy n).qth * (toy n).qGm < 3 / 4 * (1 - rat_expn (qdecay (toy n)) 1))` by
     (rewrite_tac[toy_expn2, toy_fields] >> RQ_TAC) >>
  `!i. i < 2 ==> ~q_spike (toy n) (3 / 4) i` by
     (rpt strip_tac >> `i <= 1` by decide_tac >> metis_tac[]) >>
  ASM_REWRITE_TAC[] >>
  `?k. k <= 2 /\ q_spike (toy n) (3 / 4) k` by metis_tac[] >>
  `k = 2` by (CCONTR_TAC >> `k < 2` by decide_tac >> metis_tac[]) >>
  metis_tac[]
QED

Theorem toy_sched:
  !n k. q_spike (toy n) (3 / 4) k <=> ?m. k = 2 + m * (n + 2)
Proof
  rpt gen_tac >> mp_tac (Q.SPECL [`toy n`, `3 / 4`, `2`] G4b) >>
  rewrite_tac[toy_hyp, toy_first, toy_fields] >> metis_tac[]
QED

(* ------------------------------------------------------------------------- *)
(* RC1: G2(a) with <= in place of <, at I = R_2 = 2/3 (the boundary, G2e).   *)
(* ------------------------------------------------------------------------- *)

Theorem rc1_witness:
  q_hyp (toy 2) /\
  (toy 2).qth * (toy 2).qGm / (1 - rat_expn (qdecay (toy 2)) 2) <= 2 / 3 /\
  ~?k. k <= 2 /\ q_spike (toy 2) (2 / 3) k
Proof
  rewrite_tac[toy_hyp] >> conj_tac
  >- (rewrite_tac[toy_expn2, toy_fields] >>
      `(1:rat) - 1 / 4 = 3 / 4` by RQ_TAC >> ASM_REWRITE_TAC[] >> RQ_TAC) >>
  mp_tac (Q.SPECL [`toy 2`, `2 / 3`, `2`] G2b) >> rewrite_tac[toy_hyp] >>
  disch_then SUBST1_TAC >> rewrite_tac[toy_expn2, toy_fields] >> RQ_TAC
QED

Theorem rc1_neg:
  ~!p cur N. q_hyp p /\ 1 <= N ==>
     ((?k. k <= N /\ q_spike p cur k) <=>
      p.qth * p.qGm / (1 - rat_expn (qdecay p) N) <= cur)
Proof
  strip_tac >> first_x_assum (qspecl_then [`toy 2`, `2 / 3`, `2`] mp_tac) >>
  rewrite_tac[rc1_witness] >> `(1:num) <= 2` by decide_tac >> ASM_REWRITE_TAC[]
QED

(* ------------------------------------------------------------------------- *)
(* RC3, RC4: the period n + K + 1 and n + K - 1 in place of n + K.           *)
(* ------------------------------------------------------------------------- *)

Theorem rc3_witness:
  q_hyp (toy 2) /\ q_spike (toy 2) (3 / 4) 2 /\
  (!i. i < 2 ==> ~q_spike (toy 2) (3 / 4) i) /\
  q_spike (toy 2) (3 / 4) 6 /\ ~?m:num. 6 = 2 + m * (2 + 2 + 1)
Proof
  rewrite_tac[toy_hyp, toy_first, toy_sched] >> conj_tac
  >- (qexists_tac `1` >> decide_tac) >>
  rpt strip_tac >> `(m:num) = 0 \/ 1 <= m` by decide_tac >> fs[] >>
  `(5:num) <= m * 5` by simp[] >> decide_tac
QED

Theorem rc3_neg:
  ~!p cur K. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) ==>
     !k. q_spike p cur k <=> ?m. k = K + m * (p.qncut + K + 1)
Proof
  strip_tac >> first_x_assum (qspecl_then [`toy 2`, `3 / 4`, `2`] mp_tac) >>
  rewrite_tac[rc3_witness, toy_fields] >> disch_then (qspec_then `6` mp_tac) >>
  rewrite_tac[rc3_witness]
QED

Theorem rc4_witness:
  q_hyp (toy 2) /\ q_spike (toy 2) (3 / 4) 2 /\
  (!i. i < 2 ==> ~q_spike (toy 2) (3 / 4) i) /\
  (?m:num. 5 = 2 + m * (2 + 2 - 1)) /\ ~q_spike (toy 2) (3 / 4) 5
Proof
  rewrite_tac[toy_hyp, toy_first, toy_sched] >> conj_tac
  >- (qexists_tac `1` >> decide_tac) >>
  rpt strip_tac >> `(m:num) = 0 \/ 1 <= m` by decide_tac >> fs[] >>
  `(4:num) <= m * 4` by simp[] >> decide_tac
QED

Theorem rc4_neg:
  ~!p cur K. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) ==>
     !k. q_spike p cur k <=> ?m. k = K + m * (p.qncut + K - 1)
Proof
  strip_tac >> first_x_assum (qspecl_then [`toy 2`, `3 / 4`, `2`] mp_tac) >>
  rewrite_tac[rc4_witness, toy_fields] >> disch_then (qspec_then `5` mp_tac) >>
  rewrite_tac[rc4_witness]
QED

(* ------------------------------------------------------------------------- *)
(* RC5: the count with n + K + 1 (i), and with N - 1 (ii).                   *)
(* ------------------------------------------------------------------------- *)

Theorem toy_count:
  !N. qcount (toy 2) (3 / 4) N = if N < 2 then 0 else 1 + (N - 2) DIV (2 + 2)
Proof
  gen_tac >> mp_tac (Q.SPECL [`toy 2`, `3 / 4`, `2`, `N`] G5a) >>
  rewrite_tac[toy_hyp, toy_first, toy_fields]
QED

Theorem rc5i_witness:
  qcount (toy 2) (3 / 4) 6 = 2 /\
  (if (6:num) < 2 then 0 else 1 + (6 - 2) DIV (2 + 2 + 1)) = 1
Proof
  rewrite_tac[toy_count] >> EVAL_TAC
QED

Theorem rc5i_neg:
  ~!p cur K N. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) ==>
     qcount p cur N = if N < K then 0 else 1 + (N - K) DIV (p.qncut + K + 1)
Proof
  strip_tac >> first_x_assum (qspecl_then [`toy 2`, `3 / 4`, `2`, `6`] mp_tac) >>
  rewrite_tac[toy_hyp, toy_first, toy_fields, rc5i_witness] >> EVAL_TAC
QED

Theorem rc5ii_witness:
  qcount (toy 2) (3 / 4) 2 = 1 /\
  (if (2:num) - 1 < 2 then 0 else 1 + (2 - 1 - 2) DIV (2 + 2)) = 0
Proof
  rewrite_tac[toy_count] >> EVAL_TAC
QED

Theorem rc5ii_neg:
  ~!p cur K N. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) ==>
     qcount p cur N = if N - 1 < K then 0 else 1 + (N - 1 - K) DIV (p.qncut + K)
Proof
  strip_tac >> first_x_assum (qspecl_then [`toy 2`, `3 / 4`, `2`, `2`] mp_tac) >>
  rewrite_tac[toy_hyp, toy_first, toy_fields, rc5ii_witness] >> EVAL_TAC
QED

(* ------------------------------------------------------------------------- *)
(* RC6: the SDK loop with t + n in place of t + n + 1.                       *)
(* ------------------------------------------------------------------------- *)

Theorem toy_steps:
  q_step (toy 2) (3 / 4) 0 = 3 / 4 /\ q_step (toy 2) (3 / 4) (3 / 4) = 9 / 8 /\
  ~((1:rat) < 3 / 4) /\ (1:rat) < 9 / 8
Proof
  rewrite_tac[q_step_def, toy_fields] >> RQ_TAC
QED

Theorem rc6_witness:
  q_sdk_bad (toy 2) (3 / 4) 6 = [1; 4] /\
  MAP (\k. k - 1) (FILTER (\k. q_spike (toy 2) (3 / 4) k) (GENLIST (\i. i + 1) 6)) = [1; 5]
Proof
  conj_tac
  >- (rewrite_tac[q_sdk_bad_def, toy_fields] >>
      rpt (ONCE_REWRITE_TAC[WhileTheory.WHILE] >> simp[toy_steps])) >>
  mp_tac (Q.SPECL [`toy 2`, `3 / 4`, `2`, `6`] filter_eq_sched) >>
  rewrite_tac[toy_hyp, toy_first, toy_fields] >> disch_then SUBST1_TAC >> EVAL_TAC
QED

Theorem rc6_neg:
  ~!p cur N. q_hyp p ==>
     q_sdk_bad p cur N =
     MAP (\k. k - 1) (FILTER (\k. q_spike p cur k) (GENLIST (\i. i + 1) N))
Proof
  strip_tac >> first_x_assum (qspecl_then [`toy 2`, `3 / 4`, `6`] mp_tac) >>
  rewrite_tac[toy_hyp, rc6_witness] >> EVAL_TAC
QED

(* ------------------------------------------------------------------------- *)
(* RC10: G7(a) with the old conclusion L < R <= U.                           *)
(* ------------------------------------------------------------------------- *)

Theorem rc10_witness:
  (!x:rat. (\x. 0 < x) x <=> 0 < x) /\ ~(\x:rat. 0 < x) 0 /\ (\x:rat. 0 < x) 1 /\
  ~((0:rat) < 0 /\ (0:rat) <= 1)
Proof
  BETA_TAC >> rewrite_tac[RAT_LES_REF] >> RQ_TAC
QED

Theorem rc10_neg:
  ~!Sp (R:rat) L U. (!x. Sp x <=> R < x) /\ ~Sp L /\ Sp U ==> L < R /\ R <= U
Proof
  strip_tac >> first_x_assum (qspecl_then [`\x. 0 < x`, `0`, `0`, `1`] mp_tac) >>
  rewrite_tac[rc10_witness]
QED
