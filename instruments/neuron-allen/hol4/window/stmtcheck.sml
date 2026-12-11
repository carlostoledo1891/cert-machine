(* stmtcheck.sml: the statements of corpus/neuron-allen/PREREG-3.md Part A,  *)
(* items G1-G8, of the HOL4 red controls' witnesses and negations, and of   *)
(* the definitions they rest on, written here a second time from the        *)
(* PREREG's text before any item was proved, and held to the theorems on   *)
(* disk (window, red/neg/windowredneg) by term identity (aconv). A          *)
(* definition is compared after its universally quantified variables are   *)
(* put in name order (the definition package chooses that order); an item  *)
(* is compared as it stands. Prints each statement as HOL4 prints it, for  *)
(* a reader to hold against the PREREG. Exit status 0 when every statement  *)
(* is as written, 1 otherwise. Run from instruments/neuron-allen/hol4/window.*)
(* Its red control (RC8): with STMTCHECK_RED set, it checks only G2(a) with *)
(* <= in place of <, which must read DIFFERS and exit 1.                    *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
(* Amendment 1 (2026-12-11, after the items G1-G8 were proved and while the *)
(* red witnesses were proved; the copy as sealed is check/attempts/001-...  *)
(* .sml, and its run, 4 DIFFERS, is check/attempts/026-...): in four red    *)
(* witnesses (RC3, RC4, RC5(i), RC5(ii)) a free numeral or bound m had no   *)
(* type constraint and HOL4 read it as rat (the preferred numeral type in   *)
(* this context): RC3's "no m with 6 = 2 + 5m" is then false (m = 4/5).     *)
(* The PREREG means step counts (num); the four lines now say :num. No item *)
(* G1-G8, no definition and no negation changed.                            *)
open HolKernel Parse boolLib bossLib;
val _ = loadPath := "red/neg" :: !loadPath;
val _ = List.app load ["windowTheory", "windowrednegTheory"];
val bad = ref 0;
fun sort_forall t =
  let val (vs, b) = strip_forall t
      val vs' = Listsort.sort (fn (a, c) => String.compare (fst (dest_var a), fst (dest_var c))) vs
  in list_mk_forall (vs', b) end;
fun norm_def t = list_mk_conj (List.map sort_forall (strip_conj t));
fun check normalise (thy, name, tm) =
  let val th = DB.fetch thy name
      val same = aconv (normalise (concl th)) (normalise (Term tm))
  in print ("STATEMENT\t" ^ thy ^ "." ^ name ^ "\t" ^
            (if same then "as written" else "DIFFERS") ^ "\n");
     print (thm_to_string th ^ "\n\n");
     if same then () else bad := !bad + 1
  end handle HOL_ERR _ => (print ("STATEMENT\t" ^ thy ^ "." ^ name ^ "\tMISSING\n");
                           bad := !bad + 1);
(* the run of glif1rat (imported, not edited) and the new objects *)
val definitions =
  [("glif1rat", "q_step_def",
    `!p cur v. q_step p cur v = v + p.qdt / p.qCm * (cur - p.qGm * v)`),
   ("glif1rat", "q_next_def",
    `(!p cur v. q_next p cur (QLive v) =
        if p.qth < v then (if p.qncut = 0 then QLive (q_step p cur 0) else QHeld p.qncut)
        else QLive (q_step p cur v)) /\
     (!p cur r. q_next p cur (QHeld r) =
        if r <= 1 then QLive (q_step p cur 0) else QHeld (r - 1))`),
   ("glif1rat", "q_run_def",
    `(!p cur. q_run p cur 0 = QLive 0) /\
     (!p cur k. q_run p cur (SUC k) = q_next p cur (q_run p cur k))`),
   ("glif1rat", "q_spike_def",
    `!p cur k. q_spike p cur k <=> ?v. q_run p cur k = QLive v /\ p.qth < v`),
   ("glif1rat", "q_hyp_def",
    `!p. q_hyp p <=> 0 < p.qCm /\ 0 < p.qGm /\ 0 < p.qdt /\ 0 < p.qth /\
                     0 < p.qdt * p.qGm / p.qCm /\ p.qdt * p.qGm / p.qCm < 1`),
   ("window", "qdecay_def", `!p. qdecay p = 1 - p.qdt * p.qGm / p.qCm`),
   ("window", "qfree_def",
    `(!p cur. qfree p cur 0 = 0) /\
     (!p cur k. qfree p cur (SUC k) = q_step p cur (qfree p cur k))`),
   ("window", "qR_def",
    `!p N. qR p N = p.qth * p.qGm / (1 - rat_expn (qdecay p) N)`),
   ("window", "qcount_def",
    `!p cur N. qcount p cur N = CARD {k | 1 <= k /\ k <= N /\ q_spike p cur k}`),
   ("window", "q_sdk_def",
    `!p cur N. q_sdk p cur N =
       SND (SND (WHILE (\(t,v,S). t < N)
                       (\(t,v,S). if p.qth < q_step p cur v
                                  then (t + p.qncut + 1, 0, S ++ [t])
                                  else (t + 1, q_step p cur v, S))
                       (0, 0, [])))`)];
val items =
  [(* G1 *)
   ("window", "G1a",
    `!p cur k. p.qCm <> 0 /\ p.qGm <> 0 /\ (!i. i < k ==> ~q_spike p cur i) ==>
       q_run p cur k = QLive (cur / p.qGm * (1 - rat_expn (qdecay p) k))`),
   ("window", "G1a_real",
    `!p cur k. p.Cm <> 0 /\ p.Gm <> 0 /\ (!i. i < k ==> ~glif_spike p cur i) ==>
       glif_run p cur k = Live (cur / p.Gm * (1 - (1 - p.dt * p.Gm / p.Cm) pow k))`),
   ("window", "G1b",
    `(!p cur k. q_hyp p /\ 0 <= cur ==> qfree p cur k <= qfree p cur (k + 1)) /\
     (!p cur k. q_hyp p /\ 0 < cur ==> qfree p cur k < qfree p cur (k + 1))`),
   (* G2 *)
   ("window", "G2a",
    `!p cur N. q_hyp p /\ 1 <= N ==>
       ((?k. k <= N /\ q_spike p cur k) <=>
        p.qth * p.qGm / (1 - rat_expn (qdecay p) N) < cur)`),
   ("window", "G2b",
    `!p cur N. q_hyp p ==>
       ((?k. k <= N /\ q_spike p cur k) <=>
        p.qth * p.qGm < cur * (1 - rat_expn (qdecay p) N))`),
   ("window", "G2c", `!p cur. q_hyp p ==> ~?k. k <= 0 /\ q_spike p cur k`),
   ("window", "G2d",
    `!p cur. q_hyp p /\ cur <= p.qth * p.qGm ==> !N. ~?k. k <= N /\ q_spike p cur k`),
   ("window", "G2e",
    `!p cur N. q_hyp p /\ 1 <= N /\ cur = p.qth * p.qGm / (1 - rat_expn (qdecay p) N) ==>
       ~(?k. k <= N /\ q_spike p cur k) /\ q_spike p cur (N + 1)`),
   (* G3 *)
   ("window", "G3a", `!p N. q_hyp p /\ 1 <= N ==> p.qth * p.qGm < qR p N`),
   ("window", "G3b", `!p. q_hyp p ==> qR p 1 = p.qth * p.qCm / p.qdt`),
   ("window", "G3c", `!p N. q_hyp p /\ 1 <= N ==> qR p (N + 1) < qR p N`),
   ("window", "G3d",
    `!p e. q_hyp p /\ 0 < e ==> ?N0. !N. N0 <= N ==> qR p N < p.qth * p.qGm + e`),
   (* G4 *)
   ("window", "G4a",
    `!p cur K. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) ==> 1 <= K`),
   ("window", "G4b",
    `!p cur K. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) ==>
       !k. q_spike p cur k <=> ?m. k = K + m * (p.qncut + K)`),
   (* G5 *)
   ("window", "G5a",
    `!p cur K N. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) ==>
       qcount p cur N = if N < K then 0 else 1 + (N - K) DIV (p.qncut + K)`),
   ("window", "G5b",
    `!p cur N. q_hyp p /\ cur <= p.qth * p.qGm ==> qcount p cur N = 0`),
   ("window", "G5c",
    `!p cur N. q_hyp p /\ 1 <= N ==> (1 <= qcount p cur N <=> qR p N < cur)`),
   ("window", "G5d",
    `!p cur N. q_hyp p ==> CARD {k | k <= N /\ q_spike p cur k} = qcount p cur N`),
   (* G6 *)
   ("window", "G6a",
    `!p cur N. q_hyp p ==>
       q_sdk p cur N =
       MAP (\k. k - 1) (FILTER (\k. q_spike p cur k) (GENLIST (\i. i + 1) N))`),
   ("window", "G6b",
    `!p cur N. q_hyp p ==> LENGTH (q_sdk p cur N) = qcount p cur N`),
   ("window", "G6c",
    `!p cur K N m. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) /\
                   K + m * (p.qncut + K) <= N ==>
       EL m (q_sdk p cur N) = K - 1 + m * (p.qncut + K)`),
   (* G7 *)
   ("window", "G7a",
    `!Sp (R:rat) L U. (!x. Sp x <=> R < x) /\ ~Sp L /\ Sp U ==> L <= R /\ R < U`),
   ("window", "G7b",
    `!p N L U. q_hyp p /\ 1 <= N ==>
       (~(?k. k <= N /\ q_spike p L k) /\ (?k. k <= N /\ q_spike p U k) <=>
        L <= qR p N /\ qR p N < U)`),
   ("window", "G7c",
    `!p L U. q_hyp p ==>
       (~(?k. q_spike p L k) /\ (?k. q_spike p U k) <=>
        L <= p.qth * p.qGm /\ p.qth * p.qGm < U)`),
   (* G8 *)
   ("window", "G8a",
    `!(L:rat) R U. L < R /\ R <= U /\ R <> U <=> L <= R /\ R < U /\ R <> L`),
   ("window", "G8b",
    `!p U. q_hyp p /\ p.qth * p.qGm = U ==> !N. ~?k. k <= N /\ q_spike p U k`),
   ("window", "G8c",
    `!p L. q_hyp p /\ p.qth * p.qGm = L ==> ~?k. q_spike p L k`),
   ("window", "G8d",
    `~!Sp (R:rat) L U. (!x. Sp x <=> R < x) /\ ~Sp L /\ Sp U ==> L < R /\ R <= U`)];
(* the HOL4 red controls of Part A: the witnesses at the toy parameters    *)
(* of HAND-CALC.md (C = 1, G = 1/2, dt = 1, theta = 1, n given) and the   *)
(* negations of the false variants                                         *)
val red_defs =
  [("windowredneg", "toy_def",
    `!n. toy n = <| qCm := 1; qGm := 1 / 2; qdt := 1; qth := 1; qncut := n |>`),
   ("windowredneg", "q_sdk_bad_def",
    `!p cur N. q_sdk_bad p cur N =
       SND (SND (WHILE (\(t,v,S). t < N)
                       (\(t,v,S). if p.qth < q_step p cur v
                                  then (t + p.qncut, 0, S ++ [t])
                                  else (t + 1, q_step p cur v, S))
                       (0, 0, [])))`)];
val red_items =
  [("windowredneg", "rc1_witness",
    `q_hyp (toy 2) /\
     (toy 2).qth * (toy 2).qGm / (1 - rat_expn (qdecay (toy 2)) 2) <= 2 / 3 /\
     ~?k. k <= 2 /\ q_spike (toy 2) (2 / 3) k`),
   ("windowredneg", "rc1_neg",
    `~!p cur N. q_hyp p /\ 1 <= N ==>
        ((?k. k <= N /\ q_spike p cur k) <=>
         p.qth * p.qGm / (1 - rat_expn (qdecay p) N) <= cur)`),
   ("windowredneg", "rc3_witness",
    `q_hyp (toy 2) /\ q_spike (toy 2) (3 / 4) 2 /\
     (!i. i < 2 ==> ~q_spike (toy 2) (3 / 4) i) /\
     q_spike (toy 2) (3 / 4) 6 /\ ~?m:num. 6 = 2 + m * (2 + 2 + 1)`),
   ("windowredneg", "rc3_neg",
    `~!p cur K. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) ==>
        !k. q_spike p cur k <=> ?m. k = K + m * (p.qncut + K + 1)`),
   ("windowredneg", "rc4_witness",
    `q_hyp (toy 2) /\ q_spike (toy 2) (3 / 4) 2 /\
     (!i. i < 2 ==> ~q_spike (toy 2) (3 / 4) i) /\
     (?m:num. 5 = 2 + m * (2 + 2 - 1)) /\ ~q_spike (toy 2) (3 / 4) 5`),
   ("windowredneg", "rc4_neg",
    `~!p cur K. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) ==>
        !k. q_spike p cur k <=> ?m. k = K + m * (p.qncut + K - 1)`),
   ("windowredneg", "rc5i_witness",
    `qcount (toy 2) (3 / 4) 6 = 2 /\
     (if (6:num) < 2 then 0 else 1 + (6 - 2) DIV (2 + 2 + 1)) = 1`),
   ("windowredneg", "rc5i_neg",
    `~!p cur K N. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) ==>
        qcount p cur N = if N < K then 0 else 1 + (N - K) DIV (p.qncut + K + 1)`),
   ("windowredneg", "rc5ii_witness",
    `qcount (toy 2) (3 / 4) 2 = 1 /\
     (if (2:num) - 1 < 2 then 0 else 1 + (2 - 1 - 2) DIV (2 + 2)) = 0`),
   ("windowredneg", "rc5ii_neg",
    `~!p cur K N. q_hyp p /\ q_spike p cur K /\ (!i. i < K ==> ~q_spike p cur i) ==>
        qcount p cur N = if N - 1 < K then 0 else 1 + (N - 1 - K) DIV (p.qncut + K)`),
   ("windowredneg", "rc6_witness",
    `q_sdk_bad (toy 2) (3 / 4) 6 = [1; 4] /\
     MAP (\k. k - 1) (FILTER (\k. q_spike (toy 2) (3 / 4) k) (GENLIST (\i. i + 1) 6)) = [1; 5]`),
   ("windowredneg", "rc6_neg",
    `~!p cur N. q_hyp p ==>
        q_sdk_bad p cur N =
        MAP (\k. k - 1) (FILTER (\k. q_spike p cur k) (GENLIST (\i. i + 1) N))`),
   ("windowredneg", "rc10_witness",
    `(!x:rat. (\x. 0 < x) x <=> 0 < x) /\ ~(\x:rat. 0 < x) 0 /\ (\x:rat. 0 < x) 1 /\
     ~((0:rat) < 0 /\ (0:rat) <= 1)`),
   ("windowredneg", "rc10_neg",
    `~!Sp (R:rat) L U. (!x. Sp x <=> R < x) /\ ~Sp L /\ Sp U ==> L < R /\ R <= U`)];
val red = isSome (OS.Process.getEnv "STMTCHECK_RED");
val red_control =
  [("window", "G2a",
    `!p cur N. q_hyp p /\ 1 <= N ==>
       ((?k. k <= N /\ q_spike p cur k) <=>
        p.qth * p.qGm / (1 - rat_expn (qdecay p) N) <= cur)`)];
val definitions : (string * string * term quotation) list =
  if red then [] else definitions @ red_defs;
val items : (string * string * term quotation) list =
  if red then red_control else items @ red_items;
val _ = List.app (check norm_def) definitions;
val _ = List.app (check I) items;
val _ = print ("stmtcheck: " ^ Int.toString (length definitions + length items) ^
               " statements, " ^ Int.toString (!bad) ^ " not as written\n");
val _ = print ("stmtcheck exit=" ^ (if !bad = 0 then "0" else "1") ^ "\n");
val _ = OS.Process.exit (if !bad = 0 then OS.Process.success else OS.Process.failure);
