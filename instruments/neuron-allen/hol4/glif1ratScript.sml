(* ========================================================================= *)
(* glif1ratTheory: the same GLIF1 model with every quantity a rational       *)
(* (HOL4's type rat), as the PREREG states claims (b) and (c): "for every    *)
(* rational parameter set satisfying (a)". The run over rat is defined on    *)
(* its own; it is carried into the run over real by real_of_rat, which keeps *)
(* +, -, *, / (by a nonzero) and <, and the claims follow from glif1Theory.  *)
(* Written 2026-12-10 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory glif1rat
Ancestors
  arithmetic real rat real_of_rat glif1
Libs
  realLib ratLib

val gstate_11 = DB.fetch "glif1" "gstate_11";

Datatype:
  qparams = <| qCm : rat; qGm : rat; qdt : rat; qth : rat; qncut : num |>
End

Datatype:
  qstate = QLive rat | QHeld num
End

Definition q_step_def:
  q_step (p:qparams) (cur:rat) (v:rat) = v + p.qdt / p.qCm * (cur - p.qGm * v)
End

Definition q_next_def:
  (q_next p cur (QLive v) =
     if p.qth < v then (if p.qncut = 0 then QLive (q_step p cur 0) else QHeld p.qncut)
     else QLive (q_step p cur v)) /\
  (q_next p cur (QHeld r) =
     if r <= 1 then QLive (q_step p cur 0) else QHeld (r - 1))
End

Definition q_run_def:
  (q_run p cur 0 = QLive 0) /\
  (q_run p cur (SUC k) = q_next p cur (q_run p cur k))
End

Definition q_spike_def:
  q_spike p cur k <=> ?v. q_run p cur k = QLive v /\ p.qth < v
End

Definition q_hyp_def:
  q_hyp p <=> 0 < p.qCm /\ 0 < p.qGm /\ 0 < p.qdt /\ 0 < p.qth /\
              0 < p.qdt * p.qGm / p.qCm /\ p.qdt * p.qGm / p.qCm < 1
End

(* the embedding into the real model *)
Definition q_real_def:
  q_real (p:qparams) = <| Cm := real_of_rat p.qCm; Gm := real_of_rat p.qGm;
                          dt := real_of_rat p.qdt; th := real_of_rat p.qth;
                          ncut := p.qncut |>
End

Definition q_state_def:
  (q_state (QLive v) = Live (real_of_rat v)) /\
  (q_state (QHeld r) = Held r)
End

Theorem q_real_fields:
  !p. (q_real p).Cm = real_of_rat p.qCm /\ (q_real p).Gm = real_of_rat p.qGm /\
      (q_real p).dt = real_of_rat p.qdt /\ (q_real p).th = real_of_rat p.qth /\
      (q_real p).ncut = p.qncut
Proof
  rw[q_real_def]
QED

Theorem q_step_real:
  !p cur v. p.qCm <> 0 ==>
    real_of_rat (q_step p cur v) = glif_step (q_real p) (real_of_rat cur) (real_of_rat v)
Proof
  rpt strip_tac >>
  `real_of_rat (p.qdt / p.qCm) = real_of_rat p.qdt / real_of_rat p.qCm` by
     metis_tac[REAL_OF_RAT_DIV] >>
  rewrite_tac[q_step_def, glif_step_def, q_real_fields,
              GSYM REAL_OF_RAT_ADD, GSYM REAL_OF_RAT_MUL, GSYM REAL_OF_RAT_SUB] >>
  asm_rewrite_tac[]
QED

Theorem q_run_real:
  !p cur k. p.qCm <> 0 ==>
    q_state (q_run p cur k) = glif_run (q_real p) (real_of_rat cur) k
Proof
  ntac 2 gen_tac >> Induct >> rpt strip_tac
  >- rewrite_tac[q_run_def, glif_run_def, q_state_def, REAL_OF_RAT_0]
  >- (`q_state (q_run p cur k) = glif_run (q_real p) (real_of_rat cur) k` by metis_tac[] >>
      rewrite_tac[q_run_def, glif_run_def] >>
      pop_assum (SUBST1_TAC o SYM) >>
      Cases_on `q_run p cur k` >>
      rewrite_tac[q_next_def, glif_next_def, q_state_def, q_real_fields, REAL_OF_RAT_LT] >>
      rpt COND_CASES_TAC >> rewrite_tac[q_state_def, gstate_11] >>
      metis_tac[q_step_real, REAL_OF_RAT_0])
QED

Theorem q_spike_real:
  !p cur k. p.qCm <> 0 ==>
    (q_spike p cur k <=> glif_spike (q_real p) (real_of_rat cur) k)
Proof
  rw[q_spike_def, glif_spike_def] >>
  `q_state (q_run p cur k) = glif_run (q_real p) (real_of_rat cur) k` by metis_tac[q_run_real] >>
  pop_assum (SUBST1_TAC o SYM) >>
  Cases_on `q_run p cur k` >> rw[q_state_def, q_real_def, REAL_OF_RAT_LT]
QED

Theorem q_hyp_real:
  !p. q_hyp p <=> glif_hyp (q_real p)
Proof
  gen_tac >> rewrite_tac[q_hyp_def, glif_hyp_def, q_real_fields] >>
  Cases_on `p.qCm = 0`
  >- asm_rewrite_tac[REAL_OF_RAT_0, REAL_LT_REFL, RAT_LES_REF]
  >- (`real_of_rat p.qdt * real_of_rat p.qGm / real_of_rat p.qCm =
       real_of_rat (p.qdt * p.qGm / p.qCm)` by metis_tac[REAL_OF_RAT_MUL, REAL_OF_RAT_DIV] >>
      asm_rewrite_tac[REAL_OF_RAT_NUM_CLAUSES])
QED

Theorem q_hyp_nz:
  !p. q_hyp p ==> p.qCm <> 0
Proof
  rewrite_tac[q_hyp_def] >> metis_tac[RAT_LES_IMP_NEQ]
QED

(* Claim (b) over the rationals *)
Theorem glif_rheobase_rat:
  !p cur. q_hyp p ==> ((?k. q_spike p cur k) <=> p.qth * p.qGm < cur)
Proof
  rpt strip_tac >>
  `p.qCm <> 0` by metis_tac[q_hyp_nz] >>
  `glif_hyp (q_real p)` by metis_tac[q_hyp_real] >>
  `!k. q_spike p cur k <=> glif_spike (q_real p) (real_of_rat cur) k` by metis_tac[q_spike_real] >>
  asm_rewrite_tac[] >>
  `(q_real p).th * (q_real p).Gm = real_of_rat (p.qth * p.qGm)` by
     rewrite_tac[q_real_fields, REAL_OF_RAT_MUL] >>
  metis_tac[glif_rheobase, REAL_OF_RAT_LT]
QED

(* Claim (c) over the rationals, in steps: no hypothesis, as in the real   *)
(* model; proved on the run over rat directly                              *)
Theorem q_held_after_spike:
  !p cur j i. q_spike p cur j /\ 1 <= i /\ i <= p.qncut ==>
              q_run p cur (j + i) = QHeld (p.qncut + 1 - i)
Proof
  ntac 3 gen_tac >> Induct >> rw[] >>
  simp[ADD_CLAUSES, q_run_def] >>
  Cases_on `i = 0`
  >- (fs[q_spike_def] >> simp[q_next_def])
  >- (`q_run p cur (i + j) = QHeld (p.qncut + 1 - i)` by
        (`1 <= i /\ i <= p.qncut` by decide_tac >> metis_tac[ADD_COMM]) >>
      simp[q_next_def])
QED

Theorem glif_spike_gap_rat:
  !p cur j k. q_spike p cur j /\ q_spike p cur k /\ j < k ==>
              j + p.qncut + 1 <= k
Proof
  rpt strip_tac >> spose_not_then assume_tac >>
  `q_run p cur (j + (k - j)) = QHeld (p.qncut + 1 - (k - j))` by
     (irule q_held_after_spike >> simp[]) >>
  `j + (k - j) = k` by simp[] >>
  qpat_x_assum `q_spike p cur k` mp_tac >> rewrite_tac[q_spike_def] >>
  pop_assum SUBST_ALL_TAC >> asm_rewrite_tac[] >> simp[]
QED

Theorem glif_spike_gap_time_rat:
  !p cur j k. q_hyp p /\ q_spike p cur j /\ q_spike p cur k /\ j < k ==>
              (&p.qncut + 1) * p.qdt <= (&k - &j) * p.qdt
Proof
  rpt strip_tac >>
  `p.qCm <> 0` by metis_tac[q_hyp_nz] >>
  `glif_hyp (q_real p)` by metis_tac[q_hyp_real] >>
  `glif_spike (q_real p) (real_of_rat cur) j /\ glif_spike (q_real p) (real_of_rat cur) k`
     by metis_tac[q_spike_real] >>
  `(&(q_real p).ncut + 1) * (q_real p).dt <= (&k - &j) * (q_real p).dt`
     by metis_tac[glif_spike_gap_time] >>
  pop_assum mp_tac >> rewrite_tac[q_real_fields] >>
  `(&p.qncut:real) = real_of_rat (&p.qncut) /\ (&k:real) = real_of_rat (&k) /\
   (&j:real) = real_of_rat (&j) /\ (1:real) = real_of_rat 1` by
     rewrite_tac[REAL_OF_RAT_OF_NUM, REAL_OF_RAT_1] >>
  rpt (qpat_x_assum `_ = real_of_rat _` (fn th => ONCE_REWRITE_TAC[th])) >>
  rewrite_tac[REAL_OF_RAT_ADD, REAL_OF_RAT_SUB, REAL_OF_RAT_MUL, REAL_OF_RAT_LE]
QED
