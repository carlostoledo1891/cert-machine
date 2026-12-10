(* ========================================================================= *)
(* glif1Theory: the discrete GLIF1 neuron of corpus/neuron-allen/PREREG.md,  *)
(* Step 1, claims (b) and (c), proved in HOL4 as the second prover.          *)
(*                                                                           *)
(* Written apart from the Lean proof (instruments/neuron-allen/lean): the    *)
(* statements follow the PREREG text and the meaning of the Lean statements; *)
(* the definitions and every proof here are HOL4's own (rule D3).            *)
(* Written 2026-12-10 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory glif1
Ancestors
  arithmetic real
Libs
  realLib RealField

(* ------------------------------------------------------------------------- *)
(* The model.                                                                *)
(*   Cm = C (capacitance), Gm = G (conductance), dt, th = theta (threshold), *)
(*   ncut = n = spike_cut_length.  (C and I are HOL4 constants, so the       *)
(*   capacitance is Cm and the current is cur.)                              *)
(* ------------------------------------------------------------------------- *)
Datatype:
  params = <| Cm : real; Gm : real; dt : real; th : real; ncut : num |>
End

(* the state of one clock step: a live step with voltage v, or a held       *)
(* (skipped) step with r >= 1 held steps still to come, voltage reset to 0  *)
Datatype:
  gstate = Live real | Held num
End

val gstate_11 = DB.fetch "-" "gstate_11";
val gstate_distinct = DB.fetch "-" "gstate_distinct";

(* one forward-Euler step  V |-> V + (dt/C) (I - G V) *)
Definition glif_step_def:
  glif_step (p:params) (cur:real) (v:real) = v + p.dt / p.Cm * (cur - p.Gm * v)
End

(* a live step with V > theta (strict) is a spike: V is reset to 0 and the  *)
(* next ncut steps are held; the first step after them updates from 0       *)
Definition glif_next_def:
  (glif_next p cur (Live v) =
     if p.th < v then (if p.ncut = 0 then Live (glif_step p cur 0) else Held p.ncut)
     else Live (glif_step p cur v)) /\
  (glif_next p cur (Held r) =
     if r <= 1 then Live (glif_step p cur 0) else Held (r - 1))
End

(* the run from V_0 = 0 under a constant current cur *)
Definition glif_run_def:
  (glif_run p cur 0 = Live 0) /\
  (glif_run p cur (SUC k) = glif_next p cur (glif_run p cur k))
End

Definition glif_spike_def:
  glif_spike p cur k <=> ?v. glif_run p cur k = Live v /\ p.th < v
End

(* the hypotheses: C, G, dt, theta > 0 and claim (a), 0 < dt G / C < 1 *)
Definition glif_hyp_def:
  glif_hyp p <=> 0 < p.Cm /\ 0 < p.Gm /\ 0 < p.dt /\ 0 < p.th /\
                 0 < p.dt * p.Gm / p.Cm /\ p.dt * p.Gm / p.Cm < 1
End

(* the run with no threshold *)
Definition glif_free_def:
  (glif_free p cur 0 = 0) /\
  (glif_free p cur (SUC k) = glif_step p cur (glif_free p cur k))
End

(* ------------------------------------------------------------------------- *)
(* The free run: closed form, the upper bound under I <= theta G, and        *)
(* crossing under I > theta G.                                               *)
(* ------------------------------------------------------------------------- *)
Theorem glif_free_closed:
  !p cur k. p.Cm <> 0 /\ p.Gm <> 0 ==>
    glif_free p cur k = cur / p.Gm * (1 - (1 - p.dt * p.Gm / p.Cm) pow k)
Proof
  ntac 2 gen_tac >> Induct >- simp[glif_free_def] >>
  rpt strip_tac >> rewrite_tac[glif_free_def, glif_step_def, pow] >>
  `glif_free p cur k = cur / p.Gm * (1 - (1 - p.dt * p.Gm / p.Cm) pow k)` by metis_tac[] >>
  pop_assum SUBST1_TAC >>
  qabbrev_tac `b = (1 - p.dt * p.Gm / p.Cm) pow k` >>
  qabbrev_tac `c = p.Cm` >> qabbrev_tac `g = p.Gm` >> qabbrev_tac `d = p.dt` >>
  rpt (qpat_x_assum `Abbrev _` kall_tac) >> qpat_x_assum `_ ==> _` kall_tac >>
  REAL_ASM_FIELD_TAC
QED

(* facts of ordered-field arithmetic, over plain variables *)
Theorem glif_le_lemma:
  !u b h:real. 0 <= b /\ b <= 1 /\ u <= h /\ 0 < h ==> u * (1 - b) <= h
Proof
  rpt strip_tac >> Cases_on `u <= 0`
  >- (`0 <= -u * (1 - b)` by (irule REAL_LE_MUL >> REAL_ASM_ARITH_TAC) >>
      fs[REAL_MUL_LNEG] >> REAL_ASM_ARITH_TAC)
  >- (`0 <= u * b` by (irule REAL_LE_MUL >> REAL_ASM_ARITH_TAC) >>
      rewrite_tac[REAL_SUB_LDISTRIB, REAL_MUL_RID] >> REAL_ASM_ARITH_TAC)
QED

Theorem glif_lt_lemma:
  !u t b h:real. 0 < u /\ u * t = h /\ b < 1 - t ==> h < u * (1 - b)
Proof
  rpt strip_tac >> qpat_x_assum `_ = h` (SUBST1_TAC o SYM) >>
  `t < 1 - b` by REAL_ASM_ARITH_TAC >> metis_tac[REAL_LT_LMUL]
QED

Theorem glif_div_cancel:
  !x g h:real. g <> 0 /\ x <> 0 ==> x / g * (h * g / x) = h
Proof
  REAL_FIELD_TAC
QED

Theorem glif_free_le:
  !p cur k. glif_hyp p /\ cur <= p.th * p.Gm ==> glif_free p cur k <= p.th
Proof
  rpt gen_tac >> rewrite_tac[glif_hyp_def] >> strip_tac >>
  `p.Cm <> 0 /\ p.Gm <> 0` by metis_tac[REAL_POS_NZ] >>
  `glif_free p cur k = cur / p.Gm * (1 - (1 - p.dt * p.Gm / p.Cm) pow k)` by
     metis_tac[glif_free_closed] >>
  pop_assum SUBST1_TAC >>
  `0 <= 1 - p.dt * p.Gm / p.Cm /\ 1 - p.dt * p.Gm / p.Cm <= 1` by REAL_ASM_ARITH_TAC >>
  `0 <= (1 - p.dt * p.Gm / p.Cm) pow k` by metis_tac[POW_POS] >>
  `(1 - p.dt * p.Gm / p.Cm) pow k <= 1` by metis_tac[REAL_POW_1_LE] >>
  `cur / p.Gm <= p.th` by metis_tac[REAL_LE_LDIV_EQ] >>
  metis_tac[glif_le_lemma]
QED

Theorem glif_free_crosses:
  !p cur. glif_hyp p /\ p.th * p.Gm < cur ==> ?k. p.th < glif_free p cur k
Proof
  rpt gen_tac >> rewrite_tac[glif_hyp_def] >> strip_tac >>
  `p.Cm <> 0 /\ p.Gm <> 0` by metis_tac[REAL_POS_NZ] >>
  `0 < p.th * p.Gm` by metis_tac[REAL_LT_MUL] >>
  `0 < cur` by REAL_ASM_ARITH_TAC >>
  `cur <> 0` by metis_tac[REAL_POS_NZ] >>
  `p.th * p.Gm / cur < 1` by metis_tac[REAL_LT_LDIV_EQ, REAL_MUL_LID] >>
  `?k. (1 - p.dt * p.Gm / p.Cm) pow k < 1 - p.th * p.Gm / cur` by
     (irule REAL_ARCH_POW_INV >> REAL_ASM_ARITH_TAC) >>
  qexists_tac `k` >>
  `glif_free p cur k = cur / p.Gm * (1 - (1 - p.dt * p.Gm / p.Cm) pow k)` by
     metis_tac[glif_free_closed] >>
  pop_assum SUBST1_TAC >>
  `0 < cur / p.Gm` by metis_tac[REAL_LT_DIV] >>
  `cur / p.Gm * (p.th * p.Gm / cur) = p.th` by metis_tac[glif_div_cancel] >>
  metis_tac[glif_lt_lemma]
QED

(* ------------------------------------------------------------------------- *)
(* The run equals the free run until the first spike.                        *)
(* ------------------------------------------------------------------------- *)
Theorem glif_run_free_upto:
  !p cur k. (!i. i < k ==> glif_free p cur i <= p.th) ==>
            glif_run p cur k = Live (glif_free p cur k)
Proof
  ntac 2 gen_tac >> Induct >> rw[glif_run_def, glif_free_def] >>
  `glif_run p cur k = Live (glif_free p cur k)` by (first_x_assum irule >> rw[]) >>
  `glif_free p cur k <= p.th` by simp[] >>
  simp[glif_next_def, real_lt] >> fs[REAL_NOT_LT] >> metis_tac[REAL_NOT_LT]
QED

Theorem glif_run_free_nospike:
  !p cur k. (!i. i < k ==> ~glif_spike p cur i) ==>
            glif_run p cur k = Live (glif_free p cur k)
Proof
  ntac 2 gen_tac >> Induct >> rw[glif_run_def, glif_free_def] >>
  `glif_run p cur k = Live (glif_free p cur k)` by (first_x_assum irule >> rw[]) >>
  `~glif_spike p cur k` by simp[] >>
  fs[glif_spike_def, glif_next_def]
QED

(* ------------------------------------------------------------------------- *)
(* Claim (b), rheobase.                                                      *)
(* ------------------------------------------------------------------------- *)
Theorem glif_rheobase:
  !p cur. glif_hyp p ==> ((?k. glif_spike p cur k) <=> p.th * p.Gm < cur)
Proof
  rpt strip_tac >> eq_tac
  >- (strip_tac >> spose_not_then assume_tac >>
      full_simp_tac bool_ss [REAL_NOT_LT] >>
      `?m. glif_spike p cur m /\ !i. i < m ==> ~glif_spike p cur i` by
         (irule (BETA_RULE (Q.SPEC `\m. glif_spike p cur m` WOP)) >> metis_tac[]) >>
      `glif_run p cur m = Live (glif_free p cur m)` by metis_tac[glif_run_free_nospike] >>
      `glif_free p cur m <= p.th` by metis_tac[glif_free_le] >>
      `p.th < glif_free p cur m` by metis_tac[glif_spike_def, gstate_11] >>
      metis_tac[REAL_NOT_LT])
  >- (strip_tac >>
      `?k. p.th < glif_free p cur k` by metis_tac[glif_free_crosses] >>
      `?m. p.th < glif_free p cur m /\ !i. i < m ==> ~(p.th < glif_free p cur i)` by
         (irule (BETA_RULE (Q.SPEC `\m. p.th < glif_free p cur m` WOP)) >> metis_tac[]) >>
      qexists_tac `m` >>
      `glif_run p cur m = Live (glif_free p cur m)` by
         (irule glif_run_free_upto >> metis_tac[REAL_NOT_LT]) >>
      metis_tac[glif_spike_def])
QED

(* ------------------------------------------------------------------------- *)
(* Claim (c), refractory bound.                                              *)
(* ------------------------------------------------------------------------- *)
Theorem glif_held_after_spike:
  !p cur j i. glif_spike p cur j /\ 1 <= i /\ i <= p.ncut ==>
              glif_run p cur (j + i) = Held (p.ncut + 1 - i)
Proof
  ntac 3 gen_tac >> Induct >> rw[] >>
  simp[ADD_CLAUSES, glif_run_def] >>
  Cases_on `i = 0`
  >- (fs[glif_spike_def] >> simp[glif_next_def])
  >- (`glif_run p cur (i + j) = Held (p.ncut + 1 - i)` by
        (`1 <= i /\ i <= p.ncut` by decide_tac >> metis_tac[ADD_COMM]) >>
      simp[glif_next_def])
QED

Theorem glif_spike_gap:
  !p cur j k. glif_spike p cur j /\ glif_spike p cur k /\ j < k ==>
              j + p.ncut + 1 <= k
Proof
  rpt strip_tac >> spose_not_then assume_tac >>
  `glif_run p cur (j + (k - j)) = Held (p.ncut + 1 - (k - j))` by
     (irule glif_held_after_spike >> simp[]) >>
  `j + (k - j) = k` by simp[] >>
  qpat_x_assum `glif_spike p cur k` mp_tac >> rewrite_tac[glif_spike_def] >>
  pop_assum SUBST_ALL_TAC >> asm_rewrite_tac[] >> simp[]
QED

Theorem glif_spike_gap_time:
  !p cur j k. glif_hyp p /\ glif_spike p cur j /\ glif_spike p cur k /\ j < k ==>
              (&p.ncut + 1) * p.dt <= (&k - &j) * p.dt
Proof
  rpt strip_tac >>
  `j + p.ncut + 1 <= k` by metis_tac[glif_spike_gap] >>
  `0 <= p.dt` by fs[glif_hyp_def, REAL_LT_IMP_LE] >>
  `&(j + p.ncut + 1) <= (&k:real)` by asm_rewrite_tac[REAL_OF_NUM_LE] >>
  `(&j:real) + &p.ncut + 1 <= &k` by
     (qpat_x_assum `&(_) <= _` mp_tac >> rewrite_tac[GSYM REAL_OF_NUM_ADD]) >>
  `(&p.ncut:real) + 1 <= &k - &j` by
     metis_tac[REAL_ARITH ``(&j:real) + &(n:num) + 1 <= &k ==> &n + 1 <= &k - &j``] >>
  metis_tac[REAL_LE_RMUL_IMP]
QED

(* ------------------------------------------------------------------------- *)
(* The gap is attained: after any spike the run starts again from rest, so   *)
(* the next spike comes exactly ncut + k1 steps later, k1 the first spike    *)
(* step (k1 >= 1); with k1 = 1 the gap is ncut + 1.                          *)
(* ------------------------------------------------------------------------- *)
Theorem glif_restart:
  !p cur j. glif_spike p cur j ==>
            glif_run p cur (j + p.ncut + 1) = Live (glif_step p cur 0)
Proof
  rpt strip_tac >> Cases_on `p.ncut = 0`
  >- (fs[glif_spike_def] >> asm_rewrite_tac[GSYM ADD1, glif_run_def, ADD_CLAUSES] >>
      asm_rewrite_tac[glif_next_def])
  >- (`glif_run p cur (j + p.ncut) = Held (p.ncut + 1 - p.ncut)` by
        (irule glif_held_after_spike >> simp[]) >>
      asm_rewrite_tac[GSYM ADD1, glif_run_def] >> simp[glif_next_def])
QED

Theorem glif_renewal:
  !p cur j m. glif_hyp p /\ glif_spike p cur j ==>
              glif_run p cur (j + p.ncut + 1 + m) = glif_run p cur (1 + m)
Proof
  ntac 3 gen_tac >> Induct
  >- (rpt strip_tac >> asm_rewrite_tac[ADD_CLAUSES] >>
      `glif_run p cur (j + p.ncut + 1) = Live (glif_step p cur 0)` by metis_tac[glif_restart] >>
      `~(p.th < 0)` by fs[glif_hyp_def, REAL_NOT_LT, REAL_LT_IMP_LE] >>
      asm_rewrite_tac[ONE, glif_run_def, glif_next_def])
  >- (rpt strip_tac >>
      `j + p.ncut + 1 + SUC m = SUC (j + p.ncut + 1 + m)` by decide_tac >>
      `1 + SUC m = SUC (1 + m)` by decide_tac >>
      `glif_run p cur (j + p.ncut + 1 + m) = glif_run p cur (1 + m)` by metis_tac[] >>
      asm_rewrite_tac[glif_run_def])
QED

Theorem glif_no_spike_zero:
  !p cur. glif_hyp p ==> ~glif_spike p cur 0
Proof
  rpt strip_tac >> fs[glif_spike_def, glif_run_def, glif_hyp_def] >> rw[] >>
  fs[] >> metis_tac[REAL_LT_ANTISYM]
QED

Theorem glif_isi_exact:
  !p cur j k1. glif_hyp p /\ glif_spike p cur j /\
               glif_spike p cur k1 /\ (!i. i < k1 ==> ~glif_spike p cur i) ==>
               glif_spike p cur (j + p.ncut + k1) /\
               !i. j < i /\ i < j + p.ncut + k1 ==> ~glif_spike p cur i
Proof
  rpt gen_tac >> strip_tac >>
  `k1 <> 0` by metis_tac[glif_no_spike_zero] >>
  `?m. k1 = 1 + m` by (qexists_tac `k1 - 1` >> decide_tac) >>
  `!m. glif_spike p cur (j + p.ncut + 1 + m) <=> glif_spike p cur (1 + m)` by
     metis_tac[glif_spike_def, glif_renewal] >>
  conj_tac
  >- (`j + p.ncut + k1 = j + p.ncut + 1 + m` by decide_tac >> metis_tac[])
  >- (rpt strip_tac >> Cases_on `i <= j + p.ncut`
      >- (`j + p.ncut + 1 <= i` by metis_tac[glif_spike_gap] >> decide_tac)
      >- (`i = j + p.ncut + 1 + (i - (j + p.ncut + 1))` by decide_tac >>
          `glif_spike p cur (1 + (i - (j + p.ncut + 1)))` by metis_tac[] >>
          `1 + (i - (j + p.ncut + 1)) < k1` by decide_tac >>
          metis_tac[]))
QED
