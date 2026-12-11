(* ========================================================================= *)
(* windowTheory: corpus/neuron-allen/PREREG-3.md Part A, items G1-G8, over   *)
(* HOL4's rat (the PREREG's required type), on the same run the first lane  *)
(* proved things about: glif1rat's q_step, q_next, q_run, q_spike, q_hyp,   *)
(* imported and not edited. The proofs go through the real model of glif1   *)
(* (windowrealTheory) and come back through real_of_rat, as glif1rat does.  *)
(*                                                                           *)
(* Written apart from the Lean proofs (rule D3), from the PREREG text, its  *)
(* HAND-CALC.md and the HOL4 theories glif1, glif1rat. G9 is dropped by the *)
(* PREREG; G10 is not a kernel item.                                        *)
(* Written 2026-12-10/11 by Claude (the AI model). MIT.                     *)
(* ========================================================================= *)
Theory window
Ancestors
  arithmetic list rich_list pred_set sorting real rat real_of_rat glif1 glif1rat windowreal
Libs
  realLib RealField

(* ------------------------------------------------------------------------- *)
(* The objects of the PREREG that glif1rat does not define.                  *)
(* ------------------------------------------------------------------------- *)

(* q = 1 - dt G / C  (Lean: decay p) *)
Definition qdecay_def:
  qdecay (p:qparams) = 1 - p.qdt * p.qGm / p.qCm
End

(* the free run over rat, as glif1's glif_free over real *)
Definition qfree_def:
  (qfree p cur 0 = (0:rat)) /\
  (qfree p cur (SUC k) = q_step p cur (qfree p cur k))
End

(* the window threshold R_N = theta G / (1 - q^N); rat_expn is rat's power *)
Definition qR_def:
  qR p N = p.qth * p.qGm / (1 - rat_expn (qdecay p) N)
End

(* the count of spikes at steps 1 .. N *)
Definition qcount_def:
  qcount p cur N = CARD {k | 1 <= k /\ k <= N /\ q_spike p cur k}
End

(* the AllenSDK loop, transcribed as the PREREG states it: state (t, v, S), *)
(* start (0, 0, []); while t < N: v1 = step v; if theta < v1 then           *)
(* (t + n + 1, 0, S ++ [t]) else (t + 1, v1, S); at t >= N return S.        *)
(* HOL4's WHILE is the "while"; G6 proves what it returns.                  *)
Definition q_sdk_def:
  q_sdk p cur N =
    SND (SND (WHILE (\(t,v,S). t < N)
                    (\(t,v,S). if p.qth < q_step p cur v
                               then (t + p.qncut + 1, 0, S ++ [t])
                               else (t + 1, q_step p cur v, S))
                    (0, 0, [])))
End

val gstate_11 = DB.fetch "glif1" "gstate_11";
val gstate_distinct = DB.fetch "glif1" "gstate_distinct";
val qstate_11 = DB.fetch "glif1rat" "qstate_11";
val qstate_distinct = DB.fetch "glif1rat" "qstate_distinct";

(* ------------------------------------------------------------------------- *)
(* The bridge to the real model: real_of_rat keeps +, -, *, / (by a nonzero),*)
(* powers, < and <=, and is injective.                                       *)
(* ------------------------------------------------------------------------- *)

Theorem rat_expn_real:
  !r n. real_of_rat (rat_expn r n) = real_of_rat r pow n
Proof
  gen_tac >> Induct >>
  asm_rewrite_tac[rat_expn_def, pow, REAL_OF_RAT_1, GSYM REAL_OF_RAT_MUL]
QED

Theorem rat_div_real:
  !a b. b <> 0 ==> real_of_rat (a / b) = real_of_rat a / real_of_rat b
Proof
  metis_tac[REAL_OF_RAT_DIV]
QED

Theorem rat_nz_real:
  !a. a <> 0 <=> real_of_rat a <> 0
Proof
  metis_tac[REAL_OF_RAT_INJ, REAL_OF_RAT_0]
QED

Theorem q_hyp_facts:
  !p. q_hyp p ==> p.qCm <> 0 /\ glif_hyp (q_real p)
Proof
  metis_tac[q_hyp_nz, q_hyp_real]
QED

Theorem qdecay_real:
  !p. p.qCm <> 0 ==>
    real_of_rat (qdecay p) = 1 - (q_real p).dt * (q_real p).Gm / (q_real p).Cm
Proof
  rpt strip_tac >>
  ASM_SIMP_TAC bool_ss [qdecay_def, q_real_fields, GSYM REAL_OF_RAT_SUB,
                        GSYM REAL_OF_RAT_MUL, rat_div_real, REAL_OF_RAT_1]
QED

Theorem qfree_real:
  !p cur k. p.qCm <> 0 ==>
    real_of_rat (qfree p cur k) = glif_free (q_real p) (real_of_rat cur) k
Proof
  ntac 2 gen_tac >> Induct >> rpt strip_tac
  >- rewrite_tac[qfree_def, glif_free_def, REAL_OF_RAT_0]
  >- (rewrite_tac[qfree_def, glif_free_def] >> metis_tac[q_step_real])
QED

(* the denominator of R_N, and R_N itself, through real_of_rat *)
Theorem qden_real:
  !p N. q_hyp p /\ 1 <= N ==>
    real_of_rat (1 - rat_expn (qdecay p) N) =
      1 - (1 - (q_real p).dt * (q_real p).Gm / (q_real p).Cm) pow N /\
    0 < 1 - (1 - (q_real p).dt * (q_real p).Gm / (q_real p).Cm) pow N /\
    1 - rat_expn (qdecay p) N <> 0
Proof
  rpt gen_tac >> strip_tac >> imp_res_tac q_hyp_facts >> imp_res_tac wr_hyp_facts >>
  `real_of_rat (1 - rat_expn (qdecay p) N) =
   1 - (1 - (q_real p).dt * (q_real p).Gm / (q_real p).Cm) pow N` by
     (rewrite_tac[GSYM REAL_OF_RAT_SUB, REAL_OF_RAT_1, rat_expn_real] >>
      metis_tac[qdecay_real]) >>
  `(1 - (q_real p).dt * (q_real p).Gm / (q_real p).Cm) pow N < 1` by
     metis_tac[wr_pow_lt1] >>
  `0 < 1 - (1 - (q_real p).dt * (q_real p).Gm / (q_real p).Cm) pow N` by
     (irule (REAL_ARITH ``!a:real. a < 1 ==> 0 < 1 - a``) >> asm_rewrite_tac[]) >>
  asm_rewrite_tac[] >> rewrite_tac[rat_nz_real] >> asm_rewrite_tac[] >>
  metis_tac[REAL_LT_IMP_NE]
QED

Theorem qR_real:
  !p N. q_hyp p /\ 1 <= N ==>
    real_of_rat (qR p N) =
      (q_real p).th * (q_real p).Gm /
      (1 - (1 - (q_real p).dt * (q_real p).Gm / (q_real p).Cm) pow N)
Proof
  rpt strip_tac >> imp_res_tac qden_real >>
  rewrite_tac[qR_def] >> ASM_SIMP_TAC bool_ss [rat_div_real] >>
  rewrite_tac[GSYM REAL_OF_RAT_MUL, q_real_fields]
QED

Theorem qthG_real:
  !p. real_of_rat (p.qth * p.qGm) = (q_real p).th * (q_real p).Gm
Proof
  rewrite_tac[GSYM REAL_OF_RAT_MUL, q_real_fields]
QED

Theorem q_spike_zero:
  !p cur. q_hyp p ==> ~q_spike p cur 0
Proof
  rpt strip_tac >> fs[q_spike_def, q_run_def, q_hyp_def, qstate_11] >>
  metis_tac[RAT_LES_ANTISYM]
QED

(* a live state of the real run at a rational voltage is the rat run's *)
Theorem q_live_of_real:
  !p cur k x. p.qCm <> 0 /\
              glif_run (q_real p) (real_of_rat cur) k = Live (real_of_rat x) ==>
              q_run p cur k = QLive x
Proof
  rpt strip_tac >>
  `q_state (q_run p cur k) = Live (real_of_rat x)` by metis_tac[q_run_real] >>
  Cases_on `q_run p cur k` >> fs[q_state_def, gstate_11, gstate_distinct, REAL_OF_RAT_INJ]
QED

(* ------------------------------------------------------------------------- *)
(* G1.                                                                       *)
(* ------------------------------------------------------------------------- *)

Theorem G1a_real:
  !p cur k. p.Cm <> 0 /\ p.Gm <> 0 /\ (!i. i < k ==> ~glif_spike p cur i) ==>
    glif_run p cur k = Live (cur / p.Gm * (1 - (1 - p.dt * p.Gm / p.Cm) pow k))
Proof
  ACCEPT_TAC wr_run_closed
QED

Theorem G1a:
  !p cur k. p.qCm <> 0 /\ p.qGm <> 0 /\ (!i. i < k ==> ~q_spike p cur i) ==>
    q_run p cur k = QLive (cur / p.qGm * (1 - rat_expn (qdecay p) k))
Proof
  rpt strip_tac >> irule q_live_of_real >> asm_rewrite_tac[] >>
  `(q_real p).Cm <> 0 /\ (q_real p).Gm <> 0` by
     (rewrite_tac[q_real_fields] >> metis_tac[rat_nz_real]) >>
  `!i. i < k ==> ~glif_spike (q_real p) (real_of_rat cur) i` by metis_tac[q_spike_real] >>
  `real_of_rat (cur / p.qGm * (1 - rat_expn (qdecay p) k)) =
   real_of_rat cur / (q_real p).Gm *
   (1 - (1 - (q_real p).dt * (q_real p).Gm / (q_real p).Cm) pow k)` by
     (ASM_SIMP_TAC bool_ss [GSYM REAL_OF_RAT_MUL, GSYM REAL_OF_RAT_SUB, rat_div_real,
                            REAL_OF_RAT_1, rat_expn_real, qdecay_real] >>
      rewrite_tac[q_real_fields]) >>
  asm_rewrite_tac[] >> metis_tac[wr_run_closed]
QED

Theorem G1b:
  (!p cur k. q_hyp p /\ 0 <= cur ==> qfree p cur k <= qfree p cur (k + 1)) /\
  (!p cur k. q_hyp p /\ 0 < cur ==> qfree p cur k < qfree p cur (k + 1))
Proof
  conj_tac >> rpt strip_tac >> imp_res_tac q_hyp_facts >>
  rewrite_tac[GSYM REAL_OF_RAT_LE, GSYM REAL_OF_RAT_LT, GSYM ADD1] >>
  ASM_SIMP_TAC bool_ss [qfree_real]
  >- (irule wr_free_step_le >> asm_rewrite_tac[] >>
      metis_tac[REAL_OF_RAT_LE, REAL_OF_RAT_0])
  >- (irule wr_free_step_lt >> asm_rewrite_tac[] >>
      metis_tac[REAL_OF_RAT_LT, REAL_OF_RAT_0])
QED

(* ------------------------------------------------------------------------- *)
(* G2.                                                                       *)
(* ------------------------------------------------------------------------- *)

Theorem q_window_real:
  !p cur N. q_hyp p ==>
    ((?k. k <= N /\ q_spike p cur k) <=>
     (q_real p).th * (q_real p).Gm <
     real_of_rat cur * (1 - (1 - (q_real p).dt * (q_real p).Gm / (q_real p).Cm) pow N))
Proof
  rpt strip_tac >> imp_res_tac q_hyp_facts >>
  `!k. q_spike p cur k <=> glif_spike (q_real p) (real_of_rat cur) k` by
     metis_tac[q_spike_real] >>
  asm_rewrite_tac[] >> metis_tac[wr_window_mul]
QED

Theorem G2b:
  !p cur N. q_hyp p ==>
    ((?k. k <= N /\ q_spike p cur k) <=>
     p.qth * p.qGm < cur * (1 - rat_expn (qdecay p) N))
Proof
  rpt strip_tac >> imp_res_tac q_hyp_facts >>
  ASM_SIMP_TAC bool_ss [q_window_real] >>
  rewrite_tac[GSYM REAL_OF_RAT_LT, qthG_real, GSYM REAL_OF_RAT_MUL, GSYM REAL_OF_RAT_SUB,
              REAL_OF_RAT_1, rat_expn_real] >>
  ASM_SIMP_TAC bool_ss [qdecay_real]
QED

Theorem G2a:
  !p cur N. q_hyp p /\ 1 <= N ==>
    ((?k. k <= N /\ q_spike p cur k) <=>
     p.qth * p.qGm / (1 - rat_expn (qdecay p) N) < cur)
Proof
  rpt strip_tac >> imp_res_tac qden_real >>
  ASM_SIMP_TAC bool_ss [q_window_real] >>
  rewrite_tac[GSYM REAL_OF_RAT_LT] >>
  ASM_SIMP_TAC bool_ss [rat_div_real, qthG_real] >>
  metis_tac[REAL_LT_LDIV_EQ]
QED

Theorem G2c:
  !p cur. q_hyp p ==> ~?k. k <= 0 /\ q_spike p cur k
Proof
  rpt strip_tac >> `k = 0` by decide_tac >> metis_tac[q_spike_zero]
QED

Theorem G2d:
  !p cur. q_hyp p /\ cur <= p.qth * p.qGm ==> !N. ~?k. k <= N /\ q_spike p cur k
Proof
  rpt strip_tac >>
  `p.qth * p.qGm < cur` by metis_tac[glif_rheobase_rat] >>
  metis_tac[RAT_LEQ_LES]
QED

Theorem G2e:
  !p cur N. q_hyp p /\ 1 <= N /\ cur = p.qth * p.qGm / (1 - rat_expn (qdecay p) N) ==>
    ~(?k. k <= N /\ q_spike p cur k) /\ q_spike p cur (N + 1)
Proof
  rpt gen_tac >> strip_tac >> imp_res_tac q_hyp_facts >> imp_res_tac qden_real >>
  `!k. q_spike p cur k <=> glif_spike (q_real p) (real_of_rat cur) k` by
     metis_tac[q_spike_real] >>
  asm_rewrite_tac[] >>
  irule wr_boundary >> asm_rewrite_tac[] >>
  qpat_x_assum `cur = _` SUBST1_TAC >>
  ASM_SIMP_TAC bool_ss [rat_div_real, qthG_real]
QED

(* ------------------------------------------------------------------------- *)
(* G3.                                                                       *)
(* ------------------------------------------------------------------------- *)

Theorem G3a:
  !p N. q_hyp p /\ 1 <= N ==> p.qth * p.qGm < qR p N
Proof
  rpt strip_tac >> imp_res_tac q_hyp_facts >>
  rewrite_tac[GSYM REAL_OF_RAT_LT, qthG_real] >>
  ASM_SIMP_TAC bool_ss [qR_real] >> metis_tac[wr_R_gt]
QED

Theorem G3b:
  !p. q_hyp p ==> qR p 1 = p.qth * p.qCm / p.qdt
Proof
  rpt strip_tac >> imp_res_tac q_hyp_facts >>
  `p.qdt <> 0` by (fs[q_hyp_def] >> metis_tac[RAT_LES_IMP_NEQ]) >>
  rewrite_tac[GSYM REAL_OF_RAT_INJ] >>
  `(1:num) <= 1` by decide_tac >>
  ASM_SIMP_TAC bool_ss [qR_real, rat_div_real] >>
  rewrite_tac[GSYM REAL_OF_RAT_MUL] >>
  `real_of_rat p.qth * real_of_rat p.qCm / real_of_rat p.qdt =
   (q_real p).th * (q_real p).Cm / (q_real p).dt` by rewrite_tac[q_real_fields] >>
  pop_assum SUBST1_TAC >> metis_tac[wr_R_one]
QED

Theorem G3c:
  !p N. q_hyp p /\ 1 <= N ==> qR p (N + 1) < qR p N
Proof
  rpt strip_tac >> imp_res_tac q_hyp_facts >>
  `1 <= N + 1` by decide_tac >>
  rewrite_tac[GSYM REAL_OF_RAT_LT] >>
  ASM_SIMP_TAC bool_ss [qR_real] >> metis_tac[wr_R_dec]
QED

Theorem G3d:
  !p e. q_hyp p /\ 0 < e ==> ?N0. !N. N0 <= N ==> qR p N < p.qth * p.qGm + e
Proof
  rpt strip_tac >> imp_res_tac q_hyp_facts >>
  `0 < real_of_rat e` by metis_tac[REAL_OF_RAT_LT, REAL_OF_RAT_0] >>
  `?N0. !N. N0 <= N ==>
      (q_real p).th * (q_real p).Gm /
      (1 - (1 - (q_real p).dt * (q_real p).Gm / (q_real p).Cm) pow N) <
      (q_real p).th * (q_real p).Gm + real_of_rat e` by metis_tac[wr_R_lim] >>
  qexists_tac `MAX N0 1` >> rpt strip_tac >>
  `N0 <= N /\ 1 <= N` by fs[MAX_LE] >>
  rewrite_tac[GSYM REAL_OF_RAT_LT, GSYM REAL_OF_RAT_ADD, qthG_real] >>
  ASM_SIMP_TAC bool_ss [qR_real]
QED

(* ------------------------------------------------------------------------- *)
(* G4.                                                                       *)
(* ------------------------------------------------------------------------- *)

Theorem G4a:
  !p cur k0. q_hyp p /\ q_spike p cur k0 /\ (!i. i < k0 ==> ~q_spike p cur i) ==> 1 <= k0
Proof
  rpt strip_tac >> spose_not_then assume_tac >>
  `k0 = 0` by decide_tac >> metis_tac[q_spike_zero]
QED

Theorem G4b:
  !p cur k0. q_hyp p /\ q_spike p cur k0 /\ (!i. i < k0 ==> ~q_spike p cur i) ==>
    !k. q_spike p cur k <=> ?m. k = k0 + m * (p.qncut + k0)
Proof
  rpt gen_tac >> strip_tac >> imp_res_tac q_hyp_facts >>
  `!k. q_spike p cur k <=> glif_spike (q_real p) (real_of_rat cur) k` by
     metis_tac[q_spike_real] >>
  `!k. glif_spike (q_real p) (real_of_rat cur) k <=>
       ?m. k = k0 + m * ((q_real p).ncut + k0)` by
     (irule wr_schedule >> metis_tac[]) >>
  asm_rewrite_tac[q_real_fields]
QED

(* ------------------------------------------------------------------------- *)
(* G5. The schedule in a window, as arithmetic, then the count.              *)
(* ------------------------------------------------------------------------- *)

Theorem sched_window:
  !P k0 n N. (!k. P k <=> ?m. k = k0 + m * (n + k0)) /\ 1 <= k0 ==>
    !k. (1 <= k /\ k <= N /\ P k) <=>
        ?m. m < (if N < k0 then 0 else 1 + (N - k0) DIV (n + k0)) /\ k = k0 + m * (n + k0)
Proof
  rpt strip_tac >> asm_rewrite_tac[] >>
  `0 < n + k0` by decide_tac >>
  eq_tac >> strip_tac
  >- (qexists_tac `m` >> asm_rewrite_tac[] >>
      `~(N < k0)` by decide_tac >> asm_rewrite_tac[] >>
      `m * (n + k0) <= N - k0` by decide_tac >>
      `m <= (N - k0) DIV (n + k0)` by metis_tac[X_LE_DIV] >>
      decide_tac)
  >- (`~(N < k0)` by
         (spose_not_then assume_tac >> qpat_x_assum `m < _` mp_tac >>
          asm_rewrite_tac[] >> decide_tac) >>
      qpat_x_assum `m < _` mp_tac >> asm_rewrite_tac[] >> strip_tac >>
      `m <= (N - k0) DIV (n + k0)` by decide_tac >>
      `m * (n + k0) <= N - k0` by metis_tac[X_LE_DIV] >>
      rpt conj_tac >- decide_tac >- decide_tac >>
      qexists_tac `m` >> asm_rewrite_tac[])
QED

Theorem sched_card:
  !P k0 n N. (!k. P k <=> ?m. k = k0 + m * (n + k0)) /\ 1 <= k0 ==>
    CARD {k | 1 <= k /\ k <= N /\ P k} =
      if N < k0 then 0 else 1 + (N - k0) DIV (n + k0)
Proof
  rpt strip_tac >>
  qabbrev_tac `M = if N < k0 then 0 else 1 + (N - k0) DIV (n + k0)` >>
  `!k. (1 <= k /\ k <= N /\ P k) <=> ?m. m < M /\ k = k0 + m * (n + k0)` by
     (qunabbrev_tac `M` >> irule sched_window >> asm_rewrite_tac[]) >>
  qpat_x_assum `!k. P k <=> _` kall_tac >>
  `{k | 1 <= k /\ k <= N /\ P k} = IMAGE (\m. k0 + m * (n + k0)) (count M)` by
     (simp[EXTENSION] >> gen_tac >> eq_tac >> strip_tac >> qexists_tac `m` >>
      asm_rewrite_tac[]) >>
  pop_assum SUBST1_TAC >>
  `0 < n + k0` by decide_tac >>
  `CARD (IMAGE (\m. k0 + m * (n + k0)) (count M)) = CARD (count M)` by
     (irule CARD_IMAGE_INJ >> rewrite_tac[FINITE_COUNT] >> BETA_TAC >>
      rewrite_tac[EQ_ADD_LCANCEL, EQ_MULT_RCANCEL] >> rpt strip_tac >> decide_tac) >>
  asm_rewrite_tac[CARD_COUNT]
QED

Theorem G5a:
  !p cur k0 N. q_hyp p /\ q_spike p cur k0 /\ (!i. i < k0 ==> ~q_spike p cur i) ==>
    qcount p cur N = if N < k0 then 0 else 1 + (N - k0) DIV (p.qncut + k0)
Proof
  rpt strip_tac >> rewrite_tac[qcount_def] >> irule sched_card >>
  metis_tac[G4a, G4b]
QED

Theorem G5b:
  !p cur N. q_hyp p /\ cur <= p.qth * p.qGm ==> qcount p cur N = 0
Proof
  rpt strip_tac >>
  `!k. ~q_spike p cur k` by metis_tac[glif_rheobase_rat, RAT_LEQ_LES] >>
  rewrite_tac[qcount_def] >>
  `{k | 1 <= k /\ k <= N /\ q_spike p cur k} = {}` by (simp[EXTENSION] >> metis_tac[]) >>
  asm_rewrite_tac[CARD_EMPTY]
QED

Theorem G5c:
  !p cur N. q_hyp p /\ 1 <= N ==> (1 <= qcount p cur N <=> qR p N < cur)
Proof
  rpt strip_tac >>
  `(?k. k <= N /\ q_spike p cur k) <=> qR p N < cur` by
     (rewrite_tac[qR_def] >> metis_tac[G2a]) >>
  pop_assum (SUBST1_TAC o SYM) >> rewrite_tac[qcount_def] >>
  qabbrev_tac `Sk = {k | 1 <= k /\ k <= N /\ q_spike p cur k}` >>
  `Sk SUBSET count (N + 1)` by (qunabbrev_tac `Sk` >> simp[SUBSET_DEF]) >>
  `FINITE Sk` by metis_tac[SUBSET_FINITE, FINITE_COUNT] >>
  `1 <= CARD Sk <=> CARD Sk <> 0` by decide_tac >> pop_assum SUBST1_TAC >>
  ASM_SIMP_TAC bool_ss [CARD_EQ_0] >>
  qunabbrev_tac `Sk` >> simp[EXTENSION] >> eq_tac >> strip_tac
  >- (qexists_tac `x` >> asm_rewrite_tac[])
  >- (`k <> 0` by metis_tac[q_spike_zero] >> qexists_tac `k` >> asm_rewrite_tac[] >>
      decide_tac)
QED

Theorem G5d:
  !p cur N. q_hyp p ==> CARD {k | k <= N /\ q_spike p cur k} = qcount p cur N
Proof
  rpt strip_tac >> rewrite_tac[qcount_def] >> AP_TERM_TAC >>
  simp[EXTENSION] >> gen_tac >> eq_tac >> rpt strip_tac >> asm_rewrite_tac[] >>
  `x <> 0` by metis_tac[q_spike_zero] >> decide_tac
QED

(* ------------------------------------------------------------------------- *)
(* G6. The AllenSDK loop against the run.                                    *)
(* ------------------------------------------------------------------------- *)

Theorem q_restart:
  !p cur j. q_spike p cur j ==> q_run p cur (j + p.qncut + 1) = QLive (q_step p cur 0)
Proof
  rpt strip_tac >> Cases_on `p.qncut = 0`
  >- (fs[q_spike_def] >> asm_rewrite_tac[GSYM ADD1, q_run_def, ADD_CLAUSES] >>
      asm_rewrite_tac[q_next_def])
  >- (`q_run p cur (j + p.qncut) = QHeld (p.qncut + 1 - p.qncut)` by
        (irule q_held_after_spike >> simp[]) >>
      asm_rewrite_tac[GSYM ADD1, q_run_def] >> simp[q_next_def])
QED

Theorem genlist_shift:
  !a m. GENLIST (\i. i + a) (SUC m) = a :: GENLIST (\i. i + (a + 1)) m
Proof
  rpt gen_tac >>
  `(\i. i + a) o SUC = (\i. i + (a + 1))` by
     (rewrite_tac[FUN_EQ_THM, combinTheory.o_DEF] >> BETA_TAC >> decide_tac) >>
  rewrite_tac[GENLIST_CONS] >> pop_assum SUBST1_TAC >> BETA_TAC >>
  rewrite_tac[ADD_CLAUSES]
QED

Theorem filter_genlist_cons:
  !P a m. FILTER P (GENLIST (\i. i + a) (SUC m)) =
          if P a then a :: FILTER P (GENLIST (\i. i + (a + 1)) m)
          else FILTER P (GENLIST (\i. i + (a + 1)) m)
Proof
  rewrite_tac[genlist_shift, FILTER]
QED

Theorem filter_genlist_skip:
  !j P a m. (!i. i < j ==> ~P (i + a)) ==>
    FILTER P (GENLIST (\i. i + a) m) = FILTER P (GENLIST (\i. i + (a + j)) (m - j))
Proof
  Induct >- rewrite_tac[ADD_CLAUSES, SUB_0] >>
  rpt strip_tac >> Cases_on `m`
  >- (`0 - SUC j = 0` by decide_tac >> asm_rewrite_tac[GENLIST, FILTER]) >>
  rewrite_tac[filter_genlist_cons] >>
  `~P a` by (first_x_assum (qspec_then `0` mp_tac) >> rewrite_tac[ADD_CLAUSES] >>
             decide_tac) >>
  asm_rewrite_tac[] >>
  `SUC n - SUC j = n - j` by decide_tac >> pop_assum SUBST1_TAC >>
  `a + SUC j = (a + 1) + j` by decide_tac >> pop_assum SUBST1_TAC >>
  first_x_assum irule >> rpt strip_tac >>
  `SUC i < SUC j` by decide_tac >>
  `~P (SUC i + a)` by metis_tac[] >>
  `SUC i + a = i + (a + 1)` by decide_tac >> metis_tac[]
QED

Theorem sdk_inv:
  !d p cur N t v acc. q_hyp p /\ N - t = d /\ q_run p cur (t + 1) = QLive (q_step p cur v) ==>
    SND (SND (WHILE (\(t,v,S). t < N)
                    (\(t,v,S). if p.qth < q_step p cur v
                               then (t + p.qncut + 1, 0, S ++ [t])
                               else (t + 1, q_step p cur v, S))
                    (t, v, acc))) =
    acc ++ MAP (\k. k - 1) (FILTER (\k. q_spike p cur k) (GENLIST (\i. i + (t + 1)) (N - t)))
Proof
  completeInduct_on `d` >> rpt strip_tac >>
  qpat_x_assum `N - t = d` (SUBST_ALL_TAC o SYM) >>
  ONCE_REWRITE_TAC[WhileTheory.WHILE] >>
  SIMP_TAC bool_ss [pairTheory.UNCURRY_DEF] >>
  Cases_on `t < N` >> asm_rewrite_tac[]
  >- (Cases_on `p.qth < q_step p cur v` >> asm_rewrite_tac[]
      >- ((* a spike at step t + 1, recorded as t *)
          `q_spike p cur (t + 1)` by
             (rewrite_tac[q_spike_def] >> qexists_tac `q_step p cur v` >> asm_rewrite_tac[]) >>
          first_x_assum (qspec_then `N - (t + p.qncut + 1)` mp_tac) >>
          impl_tac >- decide_tac >>
          disch_then (qspecl_then [`p`, `cur`, `N`, `t + p.qncut + 1`, `0`, `acc ++ [t]`] mp_tac) >>
          impl_tac
          >- (asm_rewrite_tac[] >>
              `t + p.qncut + 1 + 1 = (t + 1) + p.qncut + 1` by decide_tac >>
              pop_assum SUBST1_TAC >> metis_tac[q_restart]) >>
          disch_then SUBST1_TAC >>
          `N - t = SUC (N - (t + 1))` by decide_tac >> pop_assum SUBST1_TAC >>
          rewrite_tac[filter_genlist_cons] >> BETA_TAC >> asm_rewrite_tac[MAP] >> BETA_TAC >>
          `FILTER (\k. q_spike p cur k) (GENLIST (\i. i + (t + 1 + 1)) (N - (t + 1))) =
           FILTER (\k. q_spike p cur k)
             (GENLIST (\i. i + (t + p.qncut + 1 + 1)) (N - (t + p.qncut + 1)))` by
             (qspecl_then [`p.qncut`, `\k. q_spike p cur k`, `t + 1 + 1`, `N - (t + 1)`]
                 mp_tac filter_genlist_skip >>
              impl_tac
              >- (BETA_TAC >> rpt strip_tac >>
                  `q_run p cur ((t + 1) + (i + 1)) = QHeld (p.qncut + 1 - (i + 1))` by
                     (irule q_held_after_spike >> asm_rewrite_tac[] >> decide_tac) >>
                  `(t + 1) + (i + 1) = i + (t + 1 + 1)` by decide_tac >>
                  fs[q_spike_def, qstate_distinct]) >>
              `t + 1 + 1 + p.qncut = t + p.qncut + 1 + 1` by decide_tac >>
              `N - (t + 1) - p.qncut = N - (t + p.qncut + 1)` by decide_tac >>
              asm_rewrite_tac[]) >>
          asm_rewrite_tac[] >>
          `t + 1 - 1 = t` by decide_tac >>
          asm_rewrite_tac[GSYM APPEND_ASSOC, APPEND])
      >- ((* no spike at step t + 1 *)
          `~q_spike p cur (t + 1)` by
             (rewrite_tac[q_spike_def] >> asm_rewrite_tac[qstate_11] >>
              rpt strip_tac >> fs[]) >>
          first_x_assum (qspec_then `N - (t + 1)` mp_tac) >>
          impl_tac >- decide_tac >>
          disch_then (qspecl_then [`p`, `cur`, `N`, `t + 1`, `q_step p cur v`, `acc`] mp_tac) >>
          impl_tac
          >- (asm_rewrite_tac[] >>
              `t + 1 + 1 = SUC (t + 1)` by decide_tac >> pop_assum SUBST1_TAC >>
              rewrite_tac[q_run_def] >> asm_rewrite_tac[q_next_def]) >>
          disch_then SUBST1_TAC >>
          `N - t = SUC (N - (t + 1))` by decide_tac >> pop_assum SUBST1_TAC >>
          rewrite_tac[filter_genlist_cons] >> BETA_TAC >> asm_rewrite_tac[]))
  >- (`N - t = 0` by decide_tac >>
      asm_rewrite_tac[GENLIST, FILTER, MAP, APPEND_NIL])
QED

Theorem G6a:
  !p cur N. q_hyp p ==>
    q_sdk p cur N =
    MAP (\k. k - 1) (FILTER (\k. q_spike p cur k) (GENLIST (\i. i + 1) N))
Proof
  rpt strip_tac >> rewrite_tac[q_sdk_def] >>
  `~(p.qth < 0)` by (fs[q_hyp_def] >> metis_tac[RAT_LES_ANTISYM]) >>
  `q_run p cur (0 + 1) = QLive (q_step p cur 0)` by
     (rewrite_tac[ADD_CLAUSES, ONE, q_run_def] >> asm_rewrite_tac[q_next_def]) >>
  qspecl_then [`N - 0`, `p`, `cur`, `N`, `0`, `0`, `[]`] mp_tac sdk_inv >>
  asm_rewrite_tac[] >> rewrite_tac[APPEND, SUB_0, ADD_CLAUSES]
QED

Theorem filter_range_set:
  !P N. set (FILTER P (GENLIST (\i. i + 1) N)) = {k | 1 <= k /\ k <= N /\ P k} /\
        ALL_DISTINCT (FILTER P (GENLIST (\i. i + 1) N))
Proof
  rpt gen_tac >> conj_tac
  >- (simp[EXTENSION, MEM_FILTER, MEM_GENLIST] >> gen_tac >> eq_tac >> strip_tac
      >- (qpat_x_assum `x = _` SUBST_ALL_TAC >> asm_rewrite_tac[] >> decide_tac)
      >- (asm_rewrite_tac[] >> qexists_tac `x - 1` >> decide_tac))
  >- (irule FILTER_ALL_DISTINCT >> rewrite_tac[ALL_DISTINCT_GENLIST] >> BETA_TAC >>
      rpt strip_tac >> decide_tac)
QED

Theorem G6b:
  !p cur N. q_hyp p ==> LENGTH (q_sdk p cur N) = qcount p cur N
Proof
  rpt strip_tac >> ASM_SIMP_TAC bool_ss [G6a] >>
  rewrite_tac[LENGTH_MAP, qcount_def] >>
  qspecl_then [`\k. q_spike p cur k`, `N`] strip_assume_tac filter_range_set >>
  `{k | 1 <= k /\ k <= N /\ (\k. q_spike p cur k) k} =
   {k | 1 <= k /\ k <= N /\ q_spike p cur k}` by (BETA_TAC >> rewrite_tac[]) >>
  metis_tac[ALL_DISTINCT_CARD_LIST_TO_SET]
QED

Theorem filter_eq_sched:
  !p cur k0 N. q_hyp p /\ q_spike p cur k0 /\ (!i. i < k0 ==> ~q_spike p cur i) ==>
    FILTER (\k. q_spike p cur k) (GENLIST (\i. i + 1) N) =
    GENLIST (\m. k0 + m * (p.qncut + k0))
            (if N < k0 then 0 else 1 + (N - k0) DIV (p.qncut + k0))
Proof
  rpt strip_tac >>
  qabbrev_tac `M = if N < k0 then 0 else 1 + (N - k0) DIV (p.qncut + k0)` >>
  `1 <= k0` by metis_tac[G4a] >>
  `!k. q_spike p cur k <=> ?m. k = k0 + m * (p.qncut + k0)` by metis_tac[G4b] >>
  `!k. (1 <= k /\ k <= N /\ q_spike p cur k) <=>
       ?m. m < M /\ k = k0 + m * (p.qncut + k0)` by
     (qunabbrev_tac `M` >> irule sched_window >> metis_tac[]) >>
  `transitive ($< :num -> num -> bool) /\ antisymmetric ($< :num -> num -> bool)` by
     (rewrite_tac[relationTheory.transitive_def, relationTheory.antisymmetric_def] >>
      rpt strip_tac >> decide_tac) >>
  qspecl_then [`\k. q_spike p cur k`, `N`] strip_assume_tac filter_range_set >>
  `SORTED $< (GENLIST (\i. i + 1) N)` by
     (`(\i:num. i + 1) = $+ (1:num)` by (rewrite_tac[FUN_EQ_THM] >> BETA_TAC >> decide_tac) >>
      pop_assum SUBST1_TAC >> rewrite_tac[SORTED_GENLIST_PLUS]) >>
  `SORTED $< (FILTER (\k. q_spike p cur k) (GENLIST (\i. i + 1) N))` by
     metis_tac[SORTED_FILTER] >>
  `SORTED $< (GENLIST (\m. k0 + m * (p.qncut + k0)) M)` by
     (rewrite_tac[SORTED_EL_SUC, LENGTH_GENLIST] >> rpt strip_tac >>
      `n < M` by decide_tac >> ASM_SIMP_TAC bool_ss [EL_GENLIST] >> BETA_TAC >>
      rewrite_tac[MULT_CLAUSES] >> decide_tac) >>
  `ALL_DISTINCT (GENLIST (\m. k0 + m * (p.qncut + k0)) M)` by
     (rewrite_tac[ALL_DISTINCT_GENLIST] >> BETA_TAC >> rpt strip_tac >>
      `0 < p.qncut + k0` by decide_tac >> fs[EQ_MULT_RCANCEL]) >>
  `!x. MEM x (FILTER (\k. q_spike p cur k) (GENLIST (\i. i + 1) N)) <=>
       MEM x (GENLIST (\m. k0 + m * (p.qncut + k0)) M)` by
     (gen_tac >> qpat_x_assum `set (FILTER _ _) = _` (fn th => rewrite_tac[th]) >>
      rewrite_tac[pred_setTheory.IN_GSPEC_IFF] >> BETA_TAC >>
      qpat_x_assum `!k. 1 <= k /\ _ <=> _` (fn th => rewrite_tac[th]) >>
      rewrite_tac[MEM_GENLIST] >> BETA_TAC >>
      simp_tac bool_ss [pred_setTheory.IN_GSPEC_IFF, pred_setTheory.GSPECIFICATION]) >>
  `PERM (FILTER (\k. q_spike p cur k) (GENLIST (\i. i + 1) N))
        (GENLIST (\m. k0 + m * (p.qncut + k0)) M)` by
     (irule PERM_ALL_DISTINCT >> asm_rewrite_tac[]) >>
  mp_tac (Q.ISPEC `($< :num -> num -> bool)` SORTED_PERM_EQ) >>
  impl_tac >- (conj_tac >> first_assum ACCEPT_TAC) >>
  disch_then irule >> rpt conj_tac >> first_assum ACCEPT_TAC
QED

Theorem G6c:
  !p cur k0 N m. q_hyp p /\ q_spike p cur k0 /\ (!i. i < k0 ==> ~q_spike p cur i) /\
                 k0 + m * (p.qncut + k0) <= N ==>
    EL m (q_sdk p cur N) = k0 - 1 + m * (p.qncut + k0)
Proof
  rpt strip_tac >> ASM_SIMP_TAC bool_ss [G6a] >>
  `FILTER (\k. q_spike p cur k) (GENLIST (\i. i + 1) N) =
   GENLIST (\m. k0 + m * (p.qncut + k0))
           (if N < k0 then 0 else 1 + (N - k0) DIV (p.qncut + k0))` by
     metis_tac[filter_eq_sched] >>
  pop_assum SUBST1_TAC >>
  `1 <= k0` by metis_tac[G4a] >>
  `~(N < k0)` by decide_tac >> asm_rewrite_tac[] >>
  `0 < p.qncut + k0` by decide_tac >>
  `m * (p.qncut + k0) <= N - k0` by decide_tac >>
  `m <= (N - k0) DIV (p.qncut + k0)` by metis_tac[X_LE_DIV] >>
  `m < 1 + (N - k0) DIV (p.qncut + k0)` by decide_tac >>
  ASM_SIMP_TAC bool_ss [EL_MAP, LENGTH_GENLIST, EL_GENLIST] >> BETA_TAC >> decide_tac
QED

(* ------------------------------------------------------------------------- *)
(* G7. Bracket semantics.                                                    *)
(* ------------------------------------------------------------------------- *)

Theorem G7a:
  !Sp (R:rat) L U. (!x. Sp x <=> R < x) /\ ~Sp L /\ Sp U ==> L <= R /\ R < U
Proof
  metis_tac[RAT_LEQ_LES]
QED

Theorem G7b:
  !p N L U. q_hyp p /\ 1 <= N ==>
    (~(?k. k <= N /\ q_spike p L k) /\ (?k. k <= N /\ q_spike p U k) <=>
     L <= qR p N /\ qR p N < U)
Proof
  rpt strip_tac >>
  `!x. (?k. k <= N /\ q_spike p x k) <=> qR p N < x` by
     (rewrite_tac[qR_def] >> metis_tac[G2a]) >>
  asm_rewrite_tac[RAT_LEQ_LES]
QED

Theorem G7c:
  !p L U. q_hyp p ==>
    (~(?k. q_spike p L k) /\ (?k. q_spike p U k) <=>
     L <= p.qth * p.qGm /\ p.qth * p.qGm < U)
Proof
  rpt strip_tac >>
  `!x. (?k. q_spike p x k) <=> p.qth * p.qGm < x` by metis_tac[glif_rheobase_rat] >>
  asm_rewrite_tac[RAT_LEQ_LES]
QED

(* ------------------------------------------------------------------------- *)
(* G8. What the existing bracket means.                                      *)
(* ------------------------------------------------------------------------- *)

Theorem G8a:
  !(L:rat) R U. L < R /\ R <= U /\ R <> U <=> L <= R /\ R < U /\ R <> L
Proof
  rewrite_tac[GSYM REAL_OF_RAT_LT, GSYM REAL_OF_RAT_LE, GSYM REAL_OF_RAT_INJ] >>
  REAL_ARITH_TAC
QED

Theorem G8b:
  !p U. q_hyp p /\ p.qth * p.qGm = U ==> !N. ~?k. k <= N /\ q_spike p U k
Proof
  rpt strip_tac >> `~(p.qth * p.qGm < U)` by metis_tac[RAT_LES_REF] >>
  metis_tac[glif_rheobase_rat]
QED

Theorem G8c:
  !p L. q_hyp p /\ p.qth * p.qGm = L ==> ~?k. q_spike p L k
Proof
  rpt strip_tac >> `~(p.qth * p.qGm < L)` by metis_tac[RAT_LES_REF] >>
  metis_tac[glif_rheobase_rat]
QED

Theorem G8d:
  ~!Sp (R:rat) L U. (!x. Sp x <=> R < x) /\ ~Sp L /\ Sp U ==> L < R /\ R <= U
Proof
  strip_tac >> first_x_assum (qspecl_then [`\x. 0 < x`, `0`, `0`, `1`] mp_tac) >>
  BETA_TAC >> simp[RAT_LES_REF]
QED
