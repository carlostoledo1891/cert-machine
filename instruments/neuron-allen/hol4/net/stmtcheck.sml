(* stmtcheck.sml: the statements of corpus/neuron-allen/PREREG-2.md items    *)
(* N1-N11, of red controls (1)-(4) and of the definitions they rest on,     *)
(* written here a second time from the PREREG and held to the theorems on   *)
(* disk (net, netexp, red/neg/netredneg) by term identity (aconv). Prints   *)
(* each definition and each item as HOL4 prints it, for a reader to hold     *)
(* against the PREREG. Exit status 0 when every statement is as written,    *)
(* 1 otherwise. Run from instruments/neuron-allen/hol4/net.                 *)
(* Its red control: with STMTCHECK_RED set, it checks only N5 with r <= 1/4 *)
(* in place of r < 1/4, which must read DIFFERS and exit 1.                 *)
(* Written 2026-12-10 by Claude (the AI model). MIT.                         *)
open HolKernel Parse boolLib bossLib;
val _ = loadPath := "red/neg" :: !loadPath;
val _ = List.app load ["netTheory", "netexpTheory", "netrednegTheory"];
val bad = ref 0;
fun check (thy, name, tm) =
  let val th = DB.fetch thy name
      val same = aconv (concl th) (Term tm)
  in print ("STATEMENT\t" ^ thy ^ "." ^ name ^ "\t" ^
            (if same then "as written" else "DIFFERS") ^ "\n");
     print (thm_to_string th ^ "\n\n");
     if same then () else bad := !bad + 1
  end handle HOL_ERR _ => (print ("STATEMENT\t" ^ thy ^ "." ^ name ^ "\tMISSING\n");
                           bad := !bad + 1);
val definitions =
  [("net", "ind_def", `!x. ind x = if x then (1:real) else 0`),
   ("net", "G_def", `!t. G t <=> 0 < t /\ t <= 1`),
   ("net", "D_def",
    `!b d z. D b d z = if z <= b then 0 else exp (-(z - b) / d)`),
   ("net", "H_def", `!b d g th z. H b d g th z <=> g * D b d z >= th`),
   ("net", "ball_def",
    `!r b1 b2 y. ball r b1 b2 y <=>
                 abs (FST y - ind b1) <= r /\ abs (SND y - ind b2) <= r`),
   ("net", "q_def", `!s. q s <=> G (s - 1 / 2)`),
   ("net", "dot_def", `!n v x. dot n v x = sum (0,n) (\i. v i * x i)`),
   ("net", "leaves_def",
    `(!i. leaves (Leaf i) = [i]) /\
     (!l r. leaves (Node l r) = leaves l ++ leaves r)`),
   ("net", "nodes_def",
    `(!i. nodes (Leaf i) = 0) /\
     (!l r. nodes (Node l r) = nodes l + nodes r + 1)`),
   ("net", "teval_def",
    `(!x i. teval x (Leaf i) = x i) /\
     (!x l r. teval x (Node l r) =
              G (ind (teval x l) + ind (teval x r) - 1 / 2))`),
   ("net", "xorl_def",
    `(!x. xorl x [] = F) /\ (!x i is. xorl x (i::is) = (x i <> xorl x is))`),
   ("net", "reval_def",
    `(!y i. reval y (Leaf i) = q (y i)) /\
     (!y l r. reval y (Node l r) =
              G (ind (reval y l) + ind (reval y r) - 1 / 2))`),
   ("net", "rgates_def",
    `(!i. rgates (Leaf i) = 1) /\
     (!l r. rgates (Node l r) = rgates l + rgates r + 1)`)];
val items =
  [("net", "N1a",
    `!b d g th z. 0 < d /\ 0 < g /\ 0 < th /\ th < g ==>
       (H b d g th z <=> b < z /\ z <= b + d * ln (g / th))`),
   ("net", "N1b", `!b d g th z. 0 < d /\ 0 < g /\ th >= g ==> ~H b d g th z`),
   ("net", "N1c", `!b d g th z. 0 < d /\ 0 < g /\ th <= 0 ==> H b d g th z`),
   ("net", "N2a",
    `!b d g th u. 0 < th /\ th < g /\ 0 < d /\ u = b + d * ln (g / th) ==>
       !z. H b d g th z <=> G ((z - b) / (u - b))`),
   ("net", "N2b",
    `!b d g th. 0 < th /\ th < g /\ 0 < d ==>
       (!n v c. ?v' c'. !x. H b d g th (dot n v x + c) <=> G (dot n v' x + c')) /\
       (!n v' c'. ?v c. !x. H b d g th (dot n v x + c) <=> G (dot n v' x + c'))`),
   ("net", "N3",
    `!b d g. 0 < b /\ 0 < d /\ 0 < g ==>
       !a1 a2 th.
         (!x1 x2. H b d g th (a1 * ind x1 + a2 * ind x2) <=> x1 <> x2) <=>
         a1 > b /\ a2 > b /\ g * exp (-(a1 + a2 - b) / d) < th /\
         th <= g * exp (-(max a1 a2 - b) / d)`),
   ("net", "N3n",
    `!b d g. 0 < b /\ 0 < d /\ g <= 0 ==>
       ~?a1 a2 th. !x1 x2. H b d g th (a1 * ind x1 + a2 * ind x2) <=> x1 <> x2`),
   ("netexp", "N4",
    `!a1 a2 b d g th e.
       159 / 4 <= a1 /\ a1 <= 161 / 4 /\ 159 / 4 <= a2 /\ a2 <= 161 / 4 /\
       77 / 2 <= b /\ b <= 79 / 2 /\ 11 <= d /\ d <= 25 / 2 /\
       9 / 10 <= g /\ g <= 11 / 10 /\ 9 / 20 <= th /\ th <= 11 / 20 /\
       (!x1 x2. abs (e x1 x2) <= 1 / 10) ==>
       !x1 x2. (g * D b d (a1 * ind x1 + a2 * ind x2) + e x1 x2 >= th <=>
                x1 <> x2)`),
   ("net", "N5",
    `!r. 0 <= r /\ r < 1 / 4 ==>
       !b1 b2 y. ball r b1 b2 y ==> (G (FST y + SND y - 1 / 2) <=> b1 <> b2)`),
   ("net", "N6",
    `~?w1 w2 c. !b1 b2 y. ball (1 / 4) b1 b2 y ==>
                          (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2)`),
   ("net", "N7",
    `!r. 0 <= r /\ r < 1 / 2 ==>
       !b1 b2 y. ball r b1 b2 y ==>
                 (G (ind (q (FST y)) + ind (q (SND y)) - 1 / 2) <=> b1 <> b2)`),
   ("net", "N8",
    `!r. r >= 1 / 2 ==>
       ~?f:real # real -> bool. !b1 b2 y. ball r b1 b2 y ==> (f y <=> b1 <> b2)`),
   ("net", "N9a", `!t x. teval x t <=> xorl x (leaves t)`),
   ("net", "N9b", `!t. nodes t = LENGTH (leaves t) - 1`),
   ("net", "N9c",
    `!r. 0 <= r /\ r < 1 / 2 ==>
       !t x y. (!i. abs (y i - ind (x i)) <= r) ==>
               (reval y t <=> xorl x (leaves t))`),
   ("net", "N9c_gates", `!t. rgates t = 2 * LENGTH (leaves t) - 1`),
   ("netexp", "N10",
    `!b1 b2 y. ball (9 / 200) b1 b2 y ==>
               (H 39 (117 / 10) 1 (1 / 2) (43 * (FST y + SND y)) <=> b1 <> b2)`),
   ("netexp", "N11",
    `47.10982201255012 < 39 + (117 / 10) * ln 2 /\
     39 + (117 / 10) * ln 2 < 47.10982201255138`),
   ("netredneg", "red1_N1a_strict_false",
    `~!b d g th z. 0 < d /\ 0 < g /\ 0 < th /\ th < g ==>
        (H b d g th z <=> b < z /\ z < b + d * ln (g / th))`),
   ("netredneg", "red2_N5_quarter_false",
    `~!b1 b2 y. ball (1 / 4) b1 b2 y ==> (G (FST y + SND y - 1 / 2) <=> b1 <> b2)`),
   ("netredneg", "red3_N7_half_false",
    `~!b1 b2 y. ball (1 / 2) b1 b2 y ==>
                (G (ind (q (FST y)) + ind (q (SND y)) - 1 / 2) <=> b1 <> b2)`),
   ("netredneg", "red4_N3_le_false",
    `~!b d g. 0 < b /\ 0 < d /\ 0 < g ==>
       !a1 a2 th.
         (!x1 x2. H b d g th (a1 * ind x1 + a2 * ind x2) <=> x1 <> x2) <=>
         a1 > b /\ a2 > b /\ g * exp (-(a1 + a2 - b) / d) <= th /\
         th <= g * exp (-(max a1 a2 - b) / d)`)];
(* the decimals of N11 are the exact rationals *)
val decimals =
  [(`47.10982201255012:real`, `4710982201255012 / 100000000000000:real`),
   (`47.10982201255138:real`, `4710982201255138 / 100000000000000:real`)];
fun check_decimal (a, b) =
  let val same = aconv (Term a) (Term b)
  in print ("DECIMAL\t" ^ term_to_string (Term a) ^ "\t" ^
            (if same then "exact" else "DIFFERS") ^ "\n");
     if same then () else bad := !bad + 1
  end;
val red = isSome (OS.Process.getEnv "STMTCHECK_RED");
val red_items =
  [("net", "N5",
    `!r. 0 <= r /\ r <= 1 / 4 ==>
       !b1 b2 y. ball r b1 b2 y ==> (G (FST y + SND y - 1 / 2) <=> b1 <> b2)`)];
val definitions : (string * string * term quotation) list =
  if red then [] else definitions;
val items : (string * string * term quotation) list =
  if red then red_items else items;
val decimals : (term quotation * term quotation) list =
  if red then [] else decimals;
val _ = List.app check definitions;
val _ = List.app check items;
val _ = List.app check_decimal decimals;
val _ = print ("stmtcheck: " ^ Int.toString (length definitions + length items) ^
               " statements, " ^ Int.toString (!bad) ^ " not as written\n");
val _ = print ("stmtcheck exit=" ^ (if !bad = 0 then "0" else "1") ^ "\n");
val _ = OS.Process.exit (if !bad = 0 then OS.Process.success else OS.Process.failure);
