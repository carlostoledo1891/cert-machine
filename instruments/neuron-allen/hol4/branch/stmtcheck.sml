(* stmtcheck.sml: the statements of corpus/neuron-allen/PREREG-3.md Part B,  *)
(* items B1-B5, of the HOL4 red controls' witnesses and negations (RB1-RB8)*)
(* and of the definitions they rest on, written here a second time from    *)
(* the PREREG's text before any item was proved, and held to the theorems  *)
(* on disk (branch, red/neg/branchredneg) by term identity (aconv). A       *)
(* definition is compared after its universally quantified variables are   *)
(* put in name order (the definition package chooses that order); an item  *)
(* is compared as it stands. Prints each statement as HOL4 prints it.       *)
(* Exit status 0 when every statement is as written, 1 otherwise. Run from  *)
(* instruments/neuron-allen/hol4/branch.                                     *)
(* Its red control (RB10): with STMTCHECK_RED set, it checks only B4 with    *)
(* n <= 2 * nb + 1 in place of n <= 2 * nb, which must read DIFFERS, exit 1. *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
open HolKernel Parse boolLib bossLib;
val _ = loadPath := "red/neg" :: !loadPath;
val _ = List.app load ["branchTheory", "branchrednegTheory"];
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
(* PREREG-2's objects as net defines them (imported, not edited), and the new ones *)
val definitions =
  [("net", "ind_def", `!x. ind x = if x then (1:real) else 0`),
   ("net", "D_def", `!b d z. D b d z = if z <= b then 0 else exp (-(z - b) / d)`),
   ("net", "H_def", `!b d g th z. H b d g th z <=> g * D b d z >= th`),
   ("net", "dot_def", `!n v x. dot n v x = sum (0,n) (\i. v i * x i)`),
   ("branch", "par_def",
    `(!x. par 0 x <=> F) /\ (!n x. par (SUC n) x <=> (x n <> par n x))`),
   ("branch", "tt4_def",
    `!a b c d x1 x2. tt4 a b c d x1 x2 <=>
        if x1 then (if x2 then d else c) else (if x2 then b else a)`),
   ("branch", "bsum_def",
    `!nb n ws cs bs ds gs x. bsum nb n ws cs bs ds gs x =
        sum (1,nb) (\j. gs j * D (bs j) (ds j) (dot n (ws j) x + cs j))`),
   ("branch", "branched_def",
    `!nb n ws cs bs ds gs th x. branched nb n ws cs bs ds gs th x <=>
        bsum nb n ws cs bs ds gs (\i. ind (x i)) >= th`),
   ("branch", "zlo_def",
    `!n w c lo hi. zlo n w c lo hi =
        c + sum (0,n) (\i. if 0 <= w i then w i * lo i else w i * hi i)`),
   ("branch", "zhi_def",
    `!n w c lo hi. zhi n w c lo hi =
        c + sum (0,n) (\i. if 0 <= w i then w i * hi i else w i * lo i)`),
   ("branch", "Denc_def",
    `!b d zl zh. Denc b d zl zh =
        if zh <= b then (0, 0) else if b < zl then (D b d zh, D b d zl) else (0, 1)`),
   ("branch", "Benc_def",
    `!g e. Benc g e = if 0 <= g then (g * FST e, g * SND e) else (g * SND e, g * FST e)`),
   ("branch", "SLO_def",
    `!nb n ws cs bs ds gs lo hi. SLO nb n ws cs bs ds gs lo hi =
        sum (1,nb) (\j. FST (Benc (gs j) (Denc (bs j) (ds j) (zlo n (ws j) (cs j) lo hi)
                                                          (zhi n (ws j) (cs j) lo hi))))`),
   ("branch", "SHI_def",
    `!nb n ws cs bs ds gs lo hi. SHI nb n ws cs bs ds gs lo hi =
        sum (1,nb) (\j. SND (Benc (gs j) (Denc (bs j) (ds j) (zlo n (ws j) (cs j) lo hi)
                                                          (zhi n (ws j) (cs j) lo hi))))`)];
val items =
  [(* B1 *)
   ("branch", "B1a",
    `!w c J. (!y z t. y IN J /\ z IN J /\ y <= t /\ t <= z ==> t IN J) ==>
       (?x. ~(dot 3 w (\i. ind (x i)) + c IN J <=> par 3 x)) /\
       (?x. ~(dot 3 w (\i. ind (x i)) + c IN J <=> ~par 3 x))`),
   ("branch", "B1b",
    `!w c b g th d. 0 < d ==>
       ?x. ~(H b d g th (dot 3 w (\i. ind (x i)) + c) <=> par 3 x)`),
   (* B2: the table, row by row as the PREREG prints it *)
   ("branch", "B2a",
    `(!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 0 * ind x2 + 0) <=> tt4 F F F F x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 0 * ind x2 + 43) <=> tt4 T T T T x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 0 * ind x2 + 0) <=> tt4 F F T T x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T F T x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 0 * ind x2 + 43) <=> tt4 T T F F x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + -43 * ind x2 + 43) <=> tt4 T F T F x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 43 * ind x2 + -43) <=> tt4 F F F T x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T T F x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 43 * ind x2 + 43) <=> tt4 T F F T x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + -43 * ind x2 + 43) <=> tt4 T F F F x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + -43 * ind x2 + 0) <=> tt4 F F T F x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T F F x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (3 * ind x1 + 3 * ind x2 + 38) <=> tt4 F T T T x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-3 * ind x1 + -3 * ind x2 + 44) <=> tt4 T T T F x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (3 * ind x1 + -3 * ind x2 + 41) <=> tt4 T F T T x1 x2) /\
     (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-3 * ind x1 + 3 * ind x2 + 41) <=> tt4 T T F T x1 x2)`),
   ("branch", "B2b",
    `(!x. H 39 (117 / 10) 1 (1 / 2) (0 * ind x + 0) <=> F) /\
     (!x. H 39 (117 / 10) 1 (1 / 2) (0 * ind x + 43) <=> T) /\
     (!x. H 39 (117 / 10) 1 (1 / 2) (43 * ind x + 0) <=> x) /\
     (!x. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x + 43) <=> ~x)`),
   (* B3, B4 *)
   ("branch", "B3",
    `!n. n = 3 \/ n = 4 ==>
       !x. branched 2 n (\j i. 43) (\j. if j = 1 then 0 else -86) (\j. 39) (\j. 117 / 10)
                    (\j. 1) (1 / 2) x <=> par n x`),
   ("branch", "B4",
    `!nb n. 1 <= nb /\ n <= 2 * nb ==>
       !x. branched nb n (\j i. 43) (\j. -86 * (&j - 1)) (\j. 39) (\j. 117 / 10)
                    (\j. 1) (1 / 2) x <=> par n x`),
   (* B5 *)
   ("branch", "B5a",
    `!n w c lo hi x. (!i. i < n ==> lo i <= hi i) /\
                     (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
       zlo n w c lo hi <= dot n w x + c /\ dot n w x + c <= zhi n w c lo hi`),
   ("branch", "B5b",
    `!b d zl zh z. 0 < d /\ zl <= zh /\ zl <= z /\ z <= zh ==>
       FST (Denc b d zl zh) <= D b d z /\ D b d z <= SND (Denc b d zl zh)`),
   ("branch", "B5c",
    `!nb n ws cs bs ds gs lo hi x.
       (!j. 1 <= j /\ j <= nb ==> 0 < ds j) /\ (!i. i < n ==> lo i <= hi i) /\
       (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
       SLO nb n ws cs bs ds gs lo hi <= bsum nb n ws cs bs ds gs x /\
       bsum nb n ws cs bs ds gs x <= SHI nb n ws cs bs ds gs lo hi`),
   ("branch", "B5d",
    `!nb n ws cs bs ds gs th lo hi.
       (!j. 1 <= j /\ j <= nb ==> 0 < ds j) /\ (!i. i < n ==> lo i <= hi i) ==>
       (th <= SLO nb n ws cs bs ds gs lo hi ==>
        !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> bsum nb n ws cs bs ds gs x >= th) /\
       (SHI nb n ws cs bs ds gs lo hi < th ==>
        !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> ~(bsum nb n ws cs bs ds gs x >= th)) /\
       !L U. L <= SLO nb n ws cs bs ds gs lo hi /\ SHI nb n ws cs bs ds gs lo hi <= U ==>
         (!x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
              L <= bsum nb n ws cs bs ds gs x /\ bsum nb n ws cs bs ds gs x <= U) /\
         (th <= L ==>
          !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> bsum nb n ws cs bs ds gs x >= th) /\
         (U < th ==>
          !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> ~(bsum nb n ws cs bs ds gs x >= th))`),
   ("branch", "B5e",
    `(!x. (!i. i < 1 ==> 0 <= x i /\ x i <= 1) ==>
          bsum 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
               (\j. 1) (\j. 1) x >= 2 / 5) /\
     SLO 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
         (\j. 1) (\j. 1) (\i. 0) (\i. 1) < 2 / 5 /\
     2 / 5 <= SHI 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
                  (\j. 1) (\j. 1) (\i. 0) (\i. 1) /\
     SLO 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
         (\j. 1) (\j. 1) (\i. 0) (\i. 1) = 2 * exp (-2) /\
     SHI 2 1 (\j i. if j = 1 then 1 else -1) (\j. 0) (\j. if j = 1 then -1 else -2)
         (\j. 1) (\j. 1) (\i. 0) (\i. 1) = 2 * exp (-1)`)];
(* the red controls RB1-RB8: each false variant's negation, and the witness *)
(* the PREREG names                                                         *)
val red_items =
  [("branchredneg", "rb1_witness",
    `!x. H 39 (117 / 10) 1 (1 / 2) (dot 2 (\i. 43) (\i. ind (x i)) + 0) <=> par 2 x`),
   ("branchredneg", "rb1_neg",
    `~!w c b g th d. 0 < d ==>
        ?x. ~(H b d g th (dot 2 w (\i. ind (x i)) + c) <=> par 2 x)`),
   ("branchredneg", "rb2_witness",
    `!x. dot 3 (\i. 1) (\i. ind (x i)) + 0 IN {1; 3} <=> par 3 x`),
   ("branchredneg", "rb2_neg",
    `~!w c J. (?x. ~(dot 3 w (\i. ind (x i)) + c IN J <=> par 3 x)) /\
              (?x. ~(dot 3 w (\i. ind (x i)) + c IN J <=> ~par 3 x))`),
   ("branchredneg", "rb3_witness",
    `~(H 39 (117 / 10) 1 (1 / 2) (3 * ind T + 3 * ind T + 44) <=> tt4 F T T T T T)`),
   ("branchredneg", "rb3_neg",
    `~((!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 0 * ind x2 + 0) <=> tt4 F F F F x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 0 * ind x2 + 43) <=> tt4 T T T T x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 0 * ind x2 + 0) <=> tt4 F F T T x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T F T x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 0 * ind x2 + 43) <=> tt4 T T F F x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (0 * ind x1 + -43 * ind x2 + 43) <=> tt4 T F T F x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 43 * ind x2 + -43) <=> tt4 F F F T x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T T F x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 43 * ind x2 + 43) <=> tt4 T F F T x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + -43 * ind x2 + 43) <=> tt4 T F F F x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (43 * ind x1 + -43 * ind x2 + 0) <=> tt4 F F T F x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-43 * ind x1 + 43 * ind x2 + 0) <=> tt4 F T F F x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (3 * ind x1 + 3 * ind x2 + 44) <=> tt4 F T T T x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-3 * ind x1 + -3 * ind x2 + 44) <=> tt4 T T T F x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (3 * ind x1 + -3 * ind x2 + 41) <=> tt4 T F T T x1 x2) /\
       (!x1 x2. H 39 (117 / 10) 1 (1 / 2) (-3 * ind x1 + 3 * ind x2 + 41) <=> tt4 T T F T x1 x2))`),
   ("branchredneg", "rb4_witness",
    `~(branched 1 3 (\j i. 43) (\j. -86 * (&j - 1)) (\j. 39) (\j. 117 / 10) (\j. 1) (1 / 2)
                (\i. T) <=> par 3 (\i. T))`),
   ("branchredneg", "rb4_neg",
    `~!nb n. 1 <= nb /\ n <= 2 * nb + 1 ==>
        !x. branched nb n (\j i. 43) (\j. -86 * (&j - 1)) (\j. 39) (\j. 117 / 10)
                     (\j. 1) (1 / 2) x <=> par n x`),
   ("branchredneg", "rb5_witness",
    `~(branched 2 3 (\j i. 43) (\j. if j = 1 then 0 else -43) (\j. 39) (\j. 117 / 10)
                (\j. 1) (1 / 2) (\i. i < 2) <=> par 3 (\i. i < 2))`),
   ("branchredneg", "rb5_neg",
    `~!n. n = 3 \/ n = 4 ==>
        !x. branched 2 n (\j i. 43) (\j. if j = 1 then 0 else -43) (\j. 39) (\j. 117 / 10)
                     (\j. 1) (1 / 2) x <=> par n x`),
   ("branchredneg", "rb6_witness", `~(D 0 1 (1 / 2) <= D 0 1 (-1))`),
   ("branchredneg", "rb6_neg",
    `~!b d zl zh z. 0 < d /\ zl <= zh /\ zl <= z /\ z <= zh ==>
        D b d zh <= D b d z /\ D b d z <= D b d zl`),
   ("branchredneg", "rb7_witness",
    `~(dot 1 (\i. -1) (\i. 0) + 0 <= dot 1 (\i. -1) (\i. 1) + 0)`),
   ("branchredneg", "rb7_neg",
    `~!n w c lo hi x. (!i. i < n ==> lo i <= hi i) /\
                      (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
        dot n w lo + c <= dot n w x + c /\ dot n w x + c <= dot n w hi + c`),
   ("branchredneg", "rb8_witness",
    `SHI 1 1 (\j i. 0) (\j. 0) (\j. 0) (\j. 1) (\j. 1) (\i. 0) (\i. 0) <= 0 /\
     bsum 1 1 (\j i. 0) (\j. 0) (\j. 0) (\j. 1) (\j. 1) (\i. 0) >= 0`),
   ("branchredneg", "rb8_neg",
    `~!nb n ws cs bs ds gs th lo hi.
       (!j. 1 <= j /\ j <= nb ==> 0 < ds j) /\ (!i. i < n ==> lo i <= hi i) ==>
       (th <= SLO nb n ws cs bs ds gs lo hi ==>
        !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> bsum nb n ws cs bs ds gs x >= th) /\
       (SHI nb n ws cs bs ds gs lo hi <= th ==>
        !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> ~(bsum nb n ws cs bs ds gs x >= th)) /\
       !L U. L <= SLO nb n ws cs bs ds gs lo hi /\ SHI nb n ws cs bs ds gs lo hi <= U ==>
         (!x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==>
              L <= bsum nb n ws cs bs ds gs x /\ bsum nb n ws cs bs ds gs x <= U) /\
         (th <= L ==>
          !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> bsum nb n ws cs bs ds gs x >= th) /\
         (U <= th ==>
          !x. (!i. i < n ==> lo i <= x i /\ x i <= hi i) ==> ~(bsum nb n ws cs bs ds gs x >= th))`)];
val red = isSome (OS.Process.getEnv "STMTCHECK_RED");
val red_control =
  [("branch", "B4",
    `!nb n. 1 <= nb /\ n <= 2 * nb + 1 ==>
       !x. branched nb n (\j i. 43) (\j. -86 * (&j - 1)) (\j. 39) (\j. 117 / 10)
                    (\j. 1) (1 / 2) x <=> par n x`)];
val definitions : (string * string * term quotation) list =
  if red then [] else definitions;
val items : (string * string * term quotation) list =
  if red then red_control else items @ red_items;
val _ = List.app (check norm_def) definitions;
val _ = List.app (check I) items;
val _ = print ("stmtcheck: " ^ Int.toString (length definitions + length items) ^
               " statements, " ^ Int.toString (!bad) ^ " not as written\n");
val _ = print ("stmtcheck exit=" ^ (if !bad = 0 then "0" else "1") ^ "\n");
val _ = OS.Process.exit (if !bad = 0 then OS.Process.success else OS.Process.failure);
