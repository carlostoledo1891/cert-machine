(* Red control RC6 of corpus/neuron-allen/PREREG-3.md Part A: G6(a) for the *)
(* loop with t + n in place of t + n + 1 (q_sdk_bad, defined in red/neg).  *)
(* The true proofs from window/windowScript.sml, word for word: the loop    *)
(* invariant sdk_inv (its loop body changed to the variant's) and G6(a)    *)
(* (q_sdk_def and sdk_inv renamed to the variant's). It must not build:    *)
(* Holmake must exit non-zero.                                              *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory windowredrc6
Ancestors
  arithmetic list rich_list pred_set sorting real rat real_of_rat glif1 glif1rat windowreal window
  windowredneg
Libs
  realLib RealField

val qstate_distinct = DB.fetch "glif1rat" "qstate_distinct";
val qstate_11 = DB.fetch "glif1rat" "qstate_11";

Theorem sdk_inv_bad:
  !d p cur N t v acc. q_hyp p /\ N - t = d /\ q_run p cur (t + 1) = QLive (q_step p cur v) ==>
    SND (SND (WHILE (\(t,v,S). t < N)
                    (\(t,v,S). if p.qth < q_step p cur v
                               then (t + p.qncut, 0, S ++ [t])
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

Theorem G6a_bad:
  !p cur N. q_hyp p ==>
    q_sdk_bad p cur N =
    MAP (\k. k - 1) (FILTER (\k. q_spike p cur k) (GENLIST (\i. i + 1) N))
Proof
  rpt strip_tac >> rewrite_tac[q_sdk_bad_def] >>
  `~(p.qth < 0)` by (fs[q_hyp_def] >> metis_tac[RAT_LES_ANTISYM]) >>
  `q_run p cur (0 + 1) = QLive (q_step p cur 0)` by
     (rewrite_tac[ADD_CLAUSES, ONE, q_run_def] >> asm_rewrite_tac[q_next_def]) >>
  qspecl_then [`N - 0`, `p`, `cur`, `N`, `0`, `0`, `[]`] mp_tac sdk_inv_bad >>
  asm_rewrite_tac[] >> rewrite_tac[APPEND, SUB_0, ADD_CLAUSES]
QED
