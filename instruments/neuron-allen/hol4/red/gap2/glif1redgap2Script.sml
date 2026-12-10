(* Red control: claim (c) with gap n + 2 in place of n + 1, false: the gap n + 1 is attained (glif1calibTheory.glif_spike_gap_plus2_false). Its proof is the proof of glif_spike_gap in glif1Script.sml,
   unchanged; the build must fail. Written 2026-12-10 by Claude (the AI model). MIT. *)
Theory glif1redgap2
Ancestors
  arithmetic real glif1
Libs
  realLib RealField

val gstate_11 = DB.fetch "glif1" "gstate_11";

Theorem glif_spike_gap_plus2:
  !p cur j k. glif_spike p cur j /\ glif_spike p cur k /\ j < k ==>
              j + p.ncut + 2 <= k
Proof
  rpt strip_tac >> spose_not_then assume_tac >>
  `glif_run p cur (j + (k - j)) = Held (p.ncut + 1 - (k - j))` by
     (irule glif_held_after_spike >> simp[]) >>
  `j + (k - j) = k` by simp[] >>
  qpat_x_assum `glif_spike p cur k` mp_tac >> rewrite_tac[glif_spike_def] >>
  pop_assum SUBST_ALL_TAC >> asm_rewrite_tac[] >> simp[]
QED
