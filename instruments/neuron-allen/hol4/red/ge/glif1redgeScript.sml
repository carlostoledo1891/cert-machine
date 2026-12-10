(* Red control: claim (b) with >= in place of > (I >= theta*G for a spike), false: at I = theta*G there is no spike (glif1calibTheory.glif_rheobase_ge_false). Its proof is the proof of glif_rheobase in glif1Script.sml,
   unchanged; the build must fail. Written 2026-12-10 by Claude (the AI model). MIT. *)
Theory glif1redge
Ancestors
  arithmetic real glif1
Libs
  realLib RealField

val gstate_11 = DB.fetch "glif1" "gstate_11";

Theorem glif_rheobase_ge:
  !p cur. glif_hyp p ==> ((?k. glif_spike p cur k) <=> p.th * p.Gm <= cur)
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
