(* ========================================================================= *)
(* windowrealTheory: the real-valued route for PREREG-3 Part A (items G1-G8):*)
(* lemmas about glif1's run over real, used by windowTheory, which states  *)
(* the items over rat. Written 2026-12-10/11 by Claude (the AI model). MIT. *)
(* ========================================================================= *)
Theory windowreal
Ancestors
  arithmetic real glif1
Libs
  realLib RealField

val gstate_11 = DB.fetch "glif1" "gstate_11";

(* ------------------------------------------------------------------------- *)
(* Facts of the hypotheses and of powers of q in (0, 1).                     *)
(* ------------------------------------------------------------------------- *)

Theorem wr_hyp_facts:
  !p. glif_hyp p ==>
      p.Cm <> 0 /\ p.Gm <> 0 /\ 0 < p.Cm /\ 0 < p.Gm /\ 0 < p.th /\ 0 < p.dt /\
      0 < p.dt / p.Cm /\ 0 < p.th * p.Gm /\
      0 < 1 - p.dt * p.Gm / p.Cm /\ 1 - p.dt * p.Gm / p.Cm < 1
Proof
  gen_tac >> rewrite_tac[glif_hyp_def] >> strip_tac >>
  `p.Cm <> 0 /\ p.Gm <> 0` by metis_tac[REAL_POS_NZ] >>
  `0 < p.dt / p.Cm` by metis_tac[REAL_LT_DIV] >>
  `0 < p.th * p.Gm` by metis_tac[REAL_LT_MUL] >>
  asm_rewrite_tac[] >> REAL_ASM_ARITH_TAC
QED

Theorem wr_pow_lt1:
  !q N. 0 < q /\ q < 1 /\ 1 <= N ==> q pow N < 1
Proof
  rpt strip_tac >> `?M. N = SUC M` by (qexists_tac `N - 1` >> decide_tac) >>
  pop_assum SUBST1_TAC >> rewrite_tac[pow] >>
  `q pow M <= 1` by (irule REAL_POW_1_LE >> REAL_ASM_ARITH_TAC) >>
  `0 <= q pow M` by (irule POW_POS >> REAL_ASM_ARITH_TAC) >>
  `q * q pow M <= q * 1` by (irule REAL_LE_LMUL_IMP >> REAL_ASM_ARITH_TAC) >>
  RULE_ASSUM_TAC (REWRITE_RULE [REAL_MUL_RID]) >> metis_tac[REAL_LET_TRANS]
QED

Theorem wr_pow_anti:
  !q m n. 0 < q /\ q < 1 /\ m <= n ==> q pow n <= q pow m
Proof
  rpt strip_tac >>
  `q pow n = q pow m * q pow (n - m)` by
     (rewrite_tac[GSYM POW_ADD] >> AP_TERM_TAC >> decide_tac) >>
  pop_assum SUBST1_TAC >>
  `q pow (n - m) <= 1` by (irule REAL_POW_1_LE >> REAL_ASM_ARITH_TAC) >>
  `0 < q pow m` by (irule REAL_POW_LT >> REAL_ASM_ARITH_TAC) >>
  `q pow m * q pow (n - m) <= q pow m * 1` by
     (irule REAL_LE_LMUL_IMP >> REAL_ASM_ARITH_TAC) >>
  RULE_ASSUM_TAC (REWRITE_RULE [REAL_MUL_RID]) >> asm_rewrite_tac[]
QED

Theorem wr_pow_suc_lt:
  !q N. 0 < q /\ q < 1 ==> q pow (N + 1) < q pow N
Proof
  rpt strip_tac >> rewrite_tac[GSYM ADD1, pow] >>
  `0 < q pow N` by (irule REAL_POW_LT >> REAL_ASM_ARITH_TAC) >>
  `q * q pow N < 1 * q pow N` by (irule REAL_LT_RMUL_IMP >> asm_rewrite_tac[]) >>
  RULE_ASSUM_TAC (REWRITE_RULE [REAL_MUL_LID]) >> asm_rewrite_tac[]
QED

(* ------------------------------------------------------------------------- *)
(* G1 over real: the closed form before the first spike; the free run's      *)
(* increments.                                                               *)
(* ------------------------------------------------------------------------- *)

Theorem wr_run_closed:
  !p cur k. p.Cm <> 0 /\ p.Gm <> 0 /\ (!i. i < k ==> ~glif_spike p cur i) ==>
    glif_run p cur k = Live (cur / p.Gm * (1 - (1 - p.dt * p.Gm / p.Cm) pow k))
Proof
  metis_tac[glif_run_free_nospike, glif_free_closed]
QED

Theorem wr_free_diff:
  !p cur k. p.Cm <> 0 /\ p.Gm <> 0 ==>
    glif_free p cur (SUC k) =
    glif_free p cur k + p.dt / p.Cm * cur * (1 - p.dt * p.Gm / p.Cm) pow k
Proof
  rpt strip_tac >>
  `!j. glif_free p cur j = cur / p.Gm * (1 - (1 - p.dt * p.Gm / p.Cm) pow j)` by
     metis_tac[glif_free_closed] >>
  asm_rewrite_tac[pow] >>
  qabbrev_tac `b = (1 - p.dt * p.Gm / p.Cm) pow k` >>
  qabbrev_tac `c = p.Cm` >> qabbrev_tac `g = p.Gm` >> qabbrev_tac `d = p.dt` >>
  rpt (qpat_x_assum `Abbrev _` kall_tac) >> qpat_x_assum `!j. _` kall_tac >>
  REAL_ASM_FIELD_TAC
QED

Theorem wr_free_step_le:
  !p cur k. glif_hyp p /\ 0 <= cur ==> glif_free p cur k <= glif_free p cur (SUC k)
Proof
  rpt strip_tac >> imp_res_tac wr_hyp_facts >>
  `glif_free p cur (SUC k) =
   glif_free p cur k + p.dt / p.Cm * cur * (1 - p.dt * p.Gm / p.Cm) pow k` by
     metis_tac[wr_free_diff] >>
  pop_assum SUBST1_TAC >> rewrite_tac[REAL_LE_ADDR] >>
  `0 < (1 - p.dt * p.Gm / p.Cm) pow k` by (irule REAL_POW_LT >> asm_rewrite_tac[]) >>
  `0 <= p.dt / p.Cm * cur` by metis_tac[REAL_LE_MUL, REAL_LT_IMP_LE] >>
  metis_tac[REAL_LE_MUL, REAL_LT_IMP_LE]
QED

Theorem wr_free_step_lt:
  !p cur k. glif_hyp p /\ 0 < cur ==> glif_free p cur k < glif_free p cur (SUC k)
Proof
  rpt strip_tac >> imp_res_tac wr_hyp_facts >>
  `glif_free p cur (SUC k) =
   glif_free p cur k + p.dt / p.Cm * cur * (1 - p.dt * p.Gm / p.Cm) pow k` by
     metis_tac[wr_free_diff] >>
  pop_assum SUBST1_TAC >> rewrite_tac[REAL_LT_ADDR] >>
  `0 < (1 - p.dt * p.Gm / p.Cm) pow k` by (irule REAL_POW_LT >> asm_rewrite_tac[]) >>
  `0 < p.dt / p.Cm * cur` by metis_tac[REAL_LT_MUL] >>
  metis_tac[REAL_LT_MUL]
QED

Theorem wr_free_mono:
  !p cur m n. glif_hyp p /\ 0 <= cur /\ m <= n ==> glif_free p cur m <= glif_free p cur n
Proof
  ntac 3 gen_tac >> Induct >> rpt strip_tac
  >- (`m = 0` by decide_tac >> rw[REAL_LE_REFL])
  >- (Cases_on `m = SUC n` >- rw[REAL_LE_REFL] >>
      `m <= n` by decide_tac >>
      `glif_free p cur m <= glif_free p cur n` by metis_tac[] >>
      `glif_free p cur n <= glif_free p cur (SUC n)` by metis_tac[wr_free_step_le] >>
      metis_tac[REAL_LE_TRANS])
QED

(* ------------------------------------------------------------------------- *)
(* G2 over real: the window iff.                                             *)
(* ------------------------------------------------------------------------- *)

Theorem wr_free_gt:
  !p cur N. glif_hyp p ==>
    (p.th < glif_free p cur N <=>
     p.th * p.Gm < cur * (1 - (1 - p.dt * p.Gm / p.Cm) pow N))
Proof
  rpt strip_tac >> imp_res_tac wr_hyp_facts >>
  `glif_free p cur N = cur / p.Gm * (1 - (1 - p.dt * p.Gm / p.Cm) pow N)` by
     metis_tac[glif_free_closed] >>
  pop_assum SUBST1_TAC >>
  qabbrev_tac `X = 1 - (1 - p.dt * p.Gm / p.Cm) pow N` >>
  `cur / p.Gm * X = (cur * X) / p.Gm` by
     (rewrite_tac[real_div] >> REAL_ARITH_TAC) >>
  pop_assum SUBST1_TAC >> metis_tac[REAL_LT_RDIV_EQ]
QED

Theorem wr_window:
  !p cur N. glif_hyp p ==>
    ((?k. k <= N /\ glif_spike p cur k) <=> p.th < glif_free p cur N)
Proof
  rpt strip_tac >> eq_tac
  >- (strip_tac >>
      `?m. glif_spike p cur m /\ !i. i < m ==> ~glif_spike p cur i` by
         (irule (BETA_RULE (Q.SPEC `\m. glif_spike p cur m` WOP)) >> metis_tac[]) >>
      `m <= k` by (spose_not_then assume_tac >> `k < m` by decide_tac >> metis_tac[]) >>
      `glif_run p cur m = Live (glif_free p cur m)` by metis_tac[glif_run_free_nospike] >>
      `p.th < glif_free p cur m` by metis_tac[glif_spike_def, gstate_11] >>
      `p.th * p.Gm < cur` by metis_tac[glif_rheobase] >>
      imp_res_tac wr_hyp_facts >>
      `0 <= cur` by REAL_ASM_ARITH_TAC >>
      `m <= N` by decide_tac >>
      `glif_free p cur m <= glif_free p cur N` by metis_tac[wr_free_mono] >>
      REAL_ASM_ARITH_TAC)
  >- (strip_tac >>
      `?m. p.th < glif_free p cur m /\ !i. i < m ==> ~(p.th < glif_free p cur i)` by
         (irule (BETA_RULE (Q.SPEC `\m. p.th < glif_free p cur m` WOP)) >> metis_tac[]) >>
      `m <= N` by (spose_not_then assume_tac >> `N < m` by decide_tac >> metis_tac[]) >>
      qexists_tac `m` >> asm_rewrite_tac[] >>
      `glif_run p cur m = Live (glif_free p cur m)` by
         (irule glif_run_free_upto >> metis_tac[REAL_NOT_LT]) >>
      metis_tac[glif_spike_def])
QED

Theorem wr_window_mul:
  !p cur N. glif_hyp p ==>
    ((?k. k <= N /\ glif_spike p cur k) <=>
     p.th * p.Gm < cur * (1 - (1 - p.dt * p.Gm / p.Cm) pow N))
Proof
  metis_tac[wr_window, wr_free_gt]
QED

Theorem wr_boundary:
  !p cur N. glif_hyp p /\ 1 <= N /\
            cur = p.th * p.Gm / (1 - (1 - p.dt * p.Gm / p.Cm) pow N) ==>
     ~(?k. k <= N /\ glif_spike p cur k) /\ glif_spike p cur (N + 1)
Proof
  rpt gen_tac >> strip_tac >> imp_res_tac wr_hyp_facts >>
  qabbrev_tac `q = 1 - p.dt * p.Gm / p.Cm` >>
  `q pow N < 1` by metis_tac[wr_pow_lt1] >>
  `q pow (N + 1) < q pow N` by metis_tac[wr_pow_suc_lt] >>
  `0 < 1 - q pow N` by REAL_ASM_ARITH_TAC >>
  `cur * (1 - q pow N) = p.th * p.Gm` by
     (asm_rewrite_tac[] >> irule REAL_DIV_RMUL >> REAL_ASM_ARITH_TAC) >>
  `0 < cur` by (asm_rewrite_tac[] >> irule REAL_LT_DIV >> asm_rewrite_tac[]) >>
  `cur * (1 - q pow N) < cur * (1 - q pow (N + 1))` by
     (irule REAL_LT_LMUL_IMP >> asm_rewrite_tac[] >>
      irule (REAL_ARITH ``!a b:real. b < a ==> 1 - a < 1 - b``) >> asm_rewrite_tac[]) >>
  `~(?k. k <= N /\ glif_spike p cur k)` by
     (`(?k. k <= N /\ glif_spike p cur k) <=> p.th * p.Gm < cur * (1 - q pow N)` by
         metis_tac[wr_window_mul] >>
      pop_assum SUBST1_TAC >> asm_rewrite_tac[REAL_LT_REFL]) >>
  asm_rewrite_tac[] >>
  `?k. k <= N + 1 /\ glif_spike p cur k` by
     (`(?k. k <= N + 1 /\ glif_spike p cur k) <=> p.th * p.Gm < cur * (1 - q pow (N + 1))` by
         metis_tac[wr_window_mul] >>
      pop_assum SUBST1_TAC >> metis_tac[]) >>
  `k = N + 1` by (spose_not_then assume_tac >> `k <= N` by decide_tac >> metis_tac[]) >>
  metis_tac[]
QED

(* ------------------------------------------------------------------------- *)
(* G3 over real: the window threshold.                                       *)
(* ------------------------------------------------------------------------- *)

Theorem wr_R_gt:
  !p N. glif_hyp p /\ 1 <= N ==>
    p.th * p.Gm < p.th * p.Gm / (1 - (1 - p.dt * p.Gm / p.Cm) pow N)
Proof
  rpt strip_tac >> imp_res_tac wr_hyp_facts >>
  qabbrev_tac `q = 1 - p.dt * p.Gm / p.Cm` >>
  `q pow N < 1` by metis_tac[wr_pow_lt1] >>
  `0 < q pow N` by (irule REAL_POW_LT >> asm_rewrite_tac[]) >>
  `0 < 1 - q pow N` by REAL_ASM_ARITH_TAC >>
  `p.th * p.Gm * (1 - q pow N) < p.th * p.Gm` by
     (`p.th * p.Gm * (1 - q pow N) = p.th * p.Gm - p.th * p.Gm * q pow N` by REAL_ARITH_TAC >>
      pop_assum SUBST1_TAC >>
      `0 < p.th * p.Gm * q pow N` by (irule REAL_LT_MUL >> asm_rewrite_tac[]) >>
      REAL_ASM_ARITH_TAC) >>
  metis_tac[REAL_LT_RDIV_EQ]
QED

Theorem wr_R_one:
  !p. glif_hyp p ==>
    p.th * p.Gm / (1 - (1 - p.dt * p.Gm / p.Cm) pow 1) = p.th * p.Cm / p.dt
Proof
  rpt strip_tac >> imp_res_tac wr_hyp_facts >> rewrite_tac[POW_1] >>
  `p.dt <> 0` by REAL_ASM_ARITH_TAC >>
  qabbrev_tac `c = p.Cm` >> qabbrev_tac `g = p.Gm` >> qabbrev_tac `d = p.dt` >>
  qabbrev_tac `t = p.th` >>
  rpt (qpat_x_assum `Abbrev _` kall_tac) >>
  REAL_ASM_FIELD_TAC
QED

Theorem wr_R_dec:
  !p N. glif_hyp p /\ 1 <= N ==>
    p.th * p.Gm / (1 - (1 - p.dt * p.Gm / p.Cm) pow (N + 1)) <
    p.th * p.Gm / (1 - (1 - p.dt * p.Gm / p.Cm) pow N)
Proof
  rpt strip_tac >> imp_res_tac wr_hyp_facts >>
  qabbrev_tac `q = 1 - p.dt * p.Gm / p.Cm` >>
  `q pow N < 1` by metis_tac[wr_pow_lt1] >>
  `q pow (N + 1) < q pow N` by metis_tac[wr_pow_suc_lt] >>
  `0 < 1 - q pow N` by REAL_ASM_ARITH_TAC >>
  `1 - q pow N < 1 - q pow (N + 1)` by
     (irule (REAL_ARITH ``!a b:real. b < a ==> 1 - a < 1 - b``) >> asm_rewrite_tac[]) >>
  `inv (1 - q pow (N + 1)) < inv (1 - q pow N)` by
     (irule REAL_LT_INV >> asm_rewrite_tac[]) >>
  rewrite_tac[real_div] >> irule REAL_LT_LMUL_IMP >> asm_rewrite_tac[]
QED

Theorem wr_R_lim:
  !p e. glif_hyp p /\ 0 < e ==>
    ?N0. !N. N0 <= N ==>
      p.th * p.Gm / (1 - (1 - p.dt * p.Gm / p.Cm) pow N) < p.th * p.Gm + e
Proof
  rpt strip_tac >> imp_res_tac wr_hyp_facts >>
  qabbrev_tac `q = 1 - p.dt * p.Gm / p.Cm` >>
  qabbrev_tac `a = p.th * p.Gm` >>
  `0 < a + e` by REAL_ASM_ARITH_TAC >>
  `0 < e / (a + e)` by (irule REAL_LT_DIV >> asm_rewrite_tac[]) >>
  `?n. q pow n < e / (a + e)` by (irule REAL_ARCH_POW_INV >> asm_rewrite_tac[]) >>
  qexists_tac `n` >> rpt strip_tac >>
  `q pow N <= q pow n` by metis_tac[wr_pow_anti] >>
  `q pow N < e / (a + e)` by metis_tac[REAL_LET_TRANS] >>
  `q pow N * (a + e) < e` by metis_tac[REAL_LT_RDIV_EQ] >>
  `e < 1 * (a + e)` by REAL_ASM_ARITH_TAC >>
  `e / (a + e) < 1` by metis_tac[REAL_LT_LDIV_EQ] >>
  `0 < 1 - q pow N` by REAL_ASM_ARITH_TAC >>
  `a < (a + e) * (1 - q pow N)` by
     (`(a + e) * (1 - q pow N) = a + e - q pow N * (a + e)` by REAL_ARITH_TAC >>
      pop_assum SUBST1_TAC >> REAL_ASM_ARITH_TAC) >>
  metis_tac[REAL_LT_LDIV_EQ]
QED

(* ------------------------------------------------------------------------- *)
(* G4 over real: the event schedule.                                         *)
(* ------------------------------------------------------------------------- *)

Theorem wr_first_pos:
  !p cur k0. glif_hyp p /\ glif_spike p cur k0 ==> 1 <= k0
Proof
  rpt strip_tac >> `k0 <> 0` by metis_tac[glif_no_spike_zero] >> decide_tac
QED

Theorem wr_schedule:
  !p cur k0. glif_hyp p /\ glif_spike p cur k0 /\ (!i. i < k0 ==> ~glif_spike p cur i) ==>
    !k. glif_spike p cur k <=> ?m. k = k0 + m * (p.ncut + k0)
Proof
  rpt gen_tac >> strip_tac >>
  `k0 <> 0` by metis_tac[glif_no_spike_zero] >>
  `!m. glif_spike p cur (k0 + m * (p.ncut + k0))` by
     (Induct >- asm_rewrite_tac[MULT_CLAUSES, ADD_CLAUSES] >>
      `k0 + SUC m * (p.ncut + k0) = (k0 + m * (p.ncut + k0)) + p.ncut + k0` by
         rewrite_tac[MULT_CLAUSES, ADD_ASSOC] >>
      pop_assum SUBST1_TAC >> metis_tac[glif_isi_exact]) >>
  completeInduct_on `k` >> eq_tac
  >- (strip_tac >>
      `k0 <= k` by (spose_not_then assume_tac >> `k < k0` by decide_tac >> metis_tac[]) >>
      Cases_on `k = k0` >- (qexists_tac `0` >> simp[]) >>
      Cases_on `k < k0 + p.ncut + k0`
      >- (`k0 < k` by decide_tac >> metis_tac[glif_isi_exact])
      >- (qabbrev_tac `k1 = k - (p.ncut + k0)` >>
          `k = k0 + p.ncut + 1 + (k1 - 1)` by (qunabbrev_tac `k1` >> decide_tac) >>
          `1 + (k1 - 1) = k1` by (qunabbrev_tac `k1` >> decide_tac) >>
          `glif_run p cur k = glif_run p cur k1` by metis_tac[glif_renewal] >>
          `glif_spike p cur k1` by metis_tac[glif_spike_def] >>
          `k1 < k` by (qunabbrev_tac `k1` >> decide_tac) >>
          `?m. k1 = k0 + m * (p.ncut + k0)` by metis_tac[] >>
          qexists_tac `SUC m` >> qunabbrev_tac `k1` >>
          fs[MULT_CLAUSES] >> decide_tac))
  >- (strip_tac >> asm_rewrite_tac[])
QED
