(* ========================================================================= *)
(* glif1calibTheory: calibration (rule D2) on one real model, and the two    *)
(* false variants refuted.                                                   *)
(*                                                                           *)
(* Allen GLIF1 model 573430216 (specimen 571427524), the cell the scout      *)
(* computed. Its neuron_config.json (sha256 85ad28b2576cc542e1a1641b084d6e07 *)
(* c9450bb999827f602b4129c40c747bb3, not in this repository) gives, as       *)
(* decimal strings, in SI units:                                             *)
(*   C = 9.526774395363432e-11, coeffs.C = 1                                 *)
(*   R_input = 188737719.9896, coeffs.G = 1   (G = coeffs.G / R_input)       *)
(*   th_inf = 0.017774745019418295, coeffs.th_inf = 0.8447210651216714       *)
(*   dt = 5e-05, spike_cut_length = 55                                       *)
(* Each string is written below as the exact rational it denotes; HOL4       *)
(* computes theta, G, C, the hypotheses and theta*G from them.               *)
(* Written 2026-12-10 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory glif1calib
Ancestors
  arithmetic real glif1
Libs
  realLib RealField

Definition m573430216_def:
  m573430216 =
    <| Cm := 1 * (9526774395363432 / 100000000000000000000000000);
       Gm := 1 / (1887377199896 / 10000);
       dt := 5 / 100000;
       th := (8447210651216714 / 10000000000000000) *
             (17774745019418295 / 1000000000000000000);
       ncut := 55 |>
End

val red = SIMP_CONV (srw_ss()) [m573430216_def] THENC REAL_RAT_REDUCE_CONV;

(* the five hypotheses, (a) among them, decided by exact rational arithmetic *)
Theorem m573430216_hyp:
  glif_hyp m573430216
Proof
  CONV_TAC (SIMP_CONV (srw_ss()) [glif_hyp_def, m573430216_def] THENC REAL_RAT_REDUCE_CONV)
QED

(* theta * G, the model rheobase in amperes (79.553263... pA) *)
Theorem m573430216_thetaG:
  m573430216.th * m573430216.Gm =
    15014701545069145944039826138263 / 188737719989600000000000000000000000000000
Proof
  CONV_TAC red
QED

(* claim (b) for this model *)
Theorem m573430216_rheobase:
  !cur. (?k. glif_spike m573430216 cur k) <=>
        15014701545069145944039826138263 / 188737719989600000000000000000000000000000 < cur
Proof
  rewrite_tac[GSYM m573430216_thetaG] >> metis_tac[glif_rheobase, m573430216_hyp]
QED

(* claim (c) for this model: (n + 1) dt = 7/2500 s *)
Theorem m573430216_refractory:
  (&m573430216.ncut + 1) * m573430216.dt = 7 / 2500
Proof
  CONV_TAC red
QED

(* the run itself, evaluated exactly at 100 nA: a spike at step 1, the next *)
(* at step 57 = 1 + 55 + 1, none between: the gap n + 1 is attained         *)
Theorem m573430216_run_100nA:
  glif_run m573430216 (1 / 10000000) 1 = Live (62500000000000 / 1190846799420429) /\
  glif_run m573430216 (1 / 10000000) 57 = Live (62500000000000 / 1190846799420429)
Proof
  CONV_TAC (SIMP_CONV (srw_ss()) [m573430216_def, glif_run_compute, glif_next_def, glif_step_def])
QED

Theorem m573430216_isi_100nA:
  glif_spike m573430216 (1 / 10000000) 1 /\
  glif_spike m573430216 (1 / 10000000) 57 /\
  !i. 1 < i /\ i < 57 ==> ~glif_spike m573430216 (1 / 10000000) i
Proof
  `glif_spike m573430216 (1 / 10000000) 1` by
     (rewrite_tac[glif_spike_def, m573430216_run_100nA] >>
      qexists_tac `62500000000000 / 1190846799420429` >> rewrite_tac[] >>
      CONV_TAC red) >>
  `!i. i < 1 ==> ~glif_spike m573430216 (1 / 10000000) i` by
     (rewrite_tac[DECIDE ``(i:num) < 1 <=> (i = 0)``] >> rpt strip_tac >>
      qpat_x_assum `i = 0` SUBST_ALL_TAC >>
      metis_tac[glif_no_spike_zero, m573430216_hyp]) >>
  `m573430216.ncut = 55` by simp[m573430216_def] >>
  mp_tac (Q.SPECL [`m573430216`, `1 / 10000000`, `1`, `1`] glif_isi_exact) >>
  asm_rewrite_tac[m573430216_hyp, DECIDE ``1 + 55 + 1 = (57:num)``]
QED

(* ------------------------------------------------------------------------- *)
(* The false variants, refuted (their red twins fail to build in red/).      *)
(* ------------------------------------------------------------------------- *)

(* (b) with >= in place of >: false, since at I = theta*G there is no spike *)
Theorem glif_rheobase_ge_false:
  ~!p cur. glif_hyp p ==> ((?k. glif_spike p cur k) <=> p.th * p.Gm <= cur)
Proof
  strip_tac >>
  first_x_assum (qspecl_then [`m573430216`, `m573430216.th * m573430216.Gm`] mp_tac) >>
  rewrite_tac[m573430216_hyp, REAL_LE_REFL] >>
  metis_tac[glif_rheobase, m573430216_hyp, REAL_LT_REFL]
QED

(* (c) with gap n + 2 in place of n + 1: false, by the run above *)
Theorem glif_spike_gap_plus2_false:
  ~!p cur j k. glif_spike p cur j /\ glif_spike p cur k /\ j < k ==> j + p.ncut + 2 <= k
Proof
  strip_tac >>
  first_x_assum (qspecl_then [`m573430216`, `1 / 10000000`, `1`, `57`] mp_tac) >>
  `m573430216.ncut = 55` by simp[m573430216_def] >>
  asm_rewrite_tac[m573430216_isi_100nA] >> decide_tac
QED
