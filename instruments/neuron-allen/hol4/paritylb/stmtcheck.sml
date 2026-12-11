(* stmtcheck.sml: the statements of corpus/neuron-allen/PREREG-6.md items   *)
(* P0-P5, of the HOL4 red controls' witnesses and negations (R5, R6), and  *)
(* of the definitions they rest on, written here a second time from the    *)
(* PREREG's text before any item was proved, and held to the theorems on   *)
(* disk (paritylb, red/neg/paritylbredneg; PREREG-2's and PREREG-5's       *)
(* definitions in net and twogate) by term identity (aconv). A definition  *)
(* is compared after its universally quantified variables are put in name *)
(* order (the definition package chooses that order); an item is compared *)
(* as it stands. Prints each statement as HOL4 prints it, for a reader to *)
(* hold against the PREREG.                                                 *)
(*                                                                          *)
(* Kinds. A REQUIRED statement must be on disk and as written. Of each     *)
(* PAIR (P2+/P2-, P3+/P3-, P4+/P4-) at most one may be on disk, as        *)
(* written; a pair with neither is OPEN. A CONDITIONAL statement (P5,      *)
(* decided only if P4+ is CERTIFIED; R2_shape, beyond the items) is held   *)
(* to its writing when on disk and reported ABSENT otherwise.              *)
(* Exit status: 0 when every statement on disk is as written, every        *)
(* required one is there and no pair is open; 1 when a statement DIFFERS, *)
(* a required one is MISSING or both halves of a pair are on disk; 2 when *)
(* the only shortfall is an open pair.                                      *)
(* Run from instruments/neuron-allen/hol4/paritylb.                         *)
(* Its red control (R7, HOL4 half): with STMTCHECK_RED set, it checks only *)
(* P1 with r <= 1/4 in place of r < 1/4 and P2- and P2+ with 1/5 in place *)
(* of 1/4; each statement on disk must read DIFFERS, and the exit is 1.    *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
open HolKernel Parse boolLib bossLib;
val _ = loadPath := "red/neg" :: !loadPath;
val _ = List.app load ["netTheory", "twogateTheory", "paritylbTheory", "paritylbrednegTheory"];
val bad = ref 0;
val opens = ref 0;
val differs = ref 0;
fun sort_forall t =
  let val (vs, b) = strip_forall t
      val vs' = Listsort.sort (fn (a, c) => String.compare (fst (dest_var a), fst (dest_var c))) vs
  in list_mk_forall (vs', b) end;
fun norm_def t = list_mk_conj (List.map sort_forall (strip_conj t));
(* returns true when the theorem is on disk *)
fun check required normalise (thy, name, s) =
  let val tm = Parse.Term [QUOTE s]
  in case (SOME (DB.fetch thy name) handle HOL_ERR _ => NONE) of
         NONE => (print ("STATEMENT\t" ^ thy ^ "." ^ name ^ "\t" ^
                         (if required then "MISSING" else "ABSENT") ^ "\n\n");
                  if required then bad := !bad + 1 else (); false)
       | SOME th =>
         let val same = aconv (normalise (concl th)) (normalise tm)
         in print ("STATEMENT\t" ^ thy ^ "." ^ name ^ "\t" ^
                   (if same then "as written" else "DIFFERS") ^ "\n");
            print (thm_to_string th ^ "\n\n");
            if same then () else (bad := !bad + 1; differs := !differs + 1);
            true
         end
  end;
fun pair (plus, minus) =
  let val p = check false I plus
      val m = check false I minus
  in if p andalso m then (print ("PAIR\t" ^ #2 plus ^ " / " ^ #2 minus ^ "\tBOTH ON DISK\n\n");
                          bad := !bad + 1)
     else if not p andalso not m then (print ("PAIR\t" ^ #2 plus ^ " / " ^ #2 minus ^ "\tOPEN\n\n");
                                       opens := !opens + 1)
     else print ("PAIR\t" ^ #2 plus ^ " / " ^ #2 minus ^ "\tdecided: " ^
                 (if p then #2 plus else #2 minus) ^ "\n\n")
  end;
(* the closed unclipped ball of radius r around b, and the circuit forms   *)
fun ball r = "(!i. 1 <= i /\\ i <= 3 ==> abs (y i - ind (b i)) <= " ^ r ^ ")";
fun tgok r = "!b y. " ^ ball r ^ " ==> (TG a c u v d y <=> par b 3)";
fun cok r = "!b y. " ^ ball r ^ " ==> (cout 3 y gs <=> par b 3)";
val atmost2 = "1 <= LENGTH gs /\\ LENGTH gs <= 2";
(* P1's circuit as a TwoGate: a = (1,1,0), c = -1/2, u = (0,0,1), v = 1, d = -1/2 *)
val p1tg = "TG (v3 1 1 0) (-(1 / 2)) (v3 0 0 1) 1 (-(1 / 2))";
(* C2's no-noise circuit as a TwoGate: h = G((y1+y2+y3-1)/2), out = G(y1+y2+y3-2h) *)
val c2tg = "TG (v3 (1 / 2) (1 / 2) (1 / 2)) (-(1 / 2)) (v3 1 1 1) (-2) 0";
val definitions =
  [("net", "ind_def", "!x. ind x = if x then (1:real) else 0"),
   ("net", "G_def", "!t. G t <=> 0 < t /\\ t <= 1"),
   ("twogate", "par_def",
    "(!b. par b 0 <=> F) /\\ (!b k. par b (SUC k) <=> par b k <> b (SUC k))"),
   ("twogate", "fire_def",
    "!n y hs a w c. fire n y hs (a,w,c) <=> \
    \  G (sum (1,n) (\\i. a i * y i) + sum (0,LENGTH hs) (\\j. w j * ind (EL j hs)) + c)"),
   ("twogate", "outs_def",
    "(!n y hs. outs n y hs [] = hs) /\\ \
    \(!n y hs g gs. outs n y hs (g::gs) = outs n y (hs ++ [fire n y hs g]) gs)"),
   ("twogate", "cout_def", "!n y gs. cout n y gs <=> LAST (outs n y [] gs)"),
   (* the dot product on R^3, read at 1, 2, 3 *)
   ("paritylb", "dot3_def", "!a y. dot3 a y = a 1 * y 1 + a 2 * y 2 + a 3 * y 3"),
   (* TwoGate(a, c, u, v, d)(y) = G(u.y + v G(a.y + c) + d) *)
   ("paritylb", "TG_def",
    "!a c u v d y. TG a c u v d y <=> G (dot3 u y + v * ind (G (dot3 a y + c)) + d)"),
   ("paritylb", "v3_def",
    "!x1 x2 x3 i. v3 x1 x2 x3 i = if i = 1 then x1 else if i = 2 then x2 else x3")];
val required =
  [(* P0(a): one gate is a TwoGate with v = 0; two gates are a TwoGate *)
   ("paritylb", "P0a",
    "(!g. ?a c u d. !y. cout 3 y [g] <=> TG a c u 0 d y) /\\ \
    \(!g1 g2. ?a c u v d. !y. cout 3 y [g1; g2] <=> TG a c u v d y)"),
   (* P0(b): monotone in r, for every circuit under the convention *)
   ("paritylb", "P0b",
    "!gs r r'. 0 <= r' /\\ r' <= r /\\ (" ^ cok "r" ^ ") ==> " ^ cok "r'"),
   (* P1: below 1/4, G(G(y1 + y2 - 1/2) + y3 - 1/2) computes 3-bit parity *)
   ("paritylb", "P1",
    "!r. 0 <= r /\\ r < 1 / 4 ==> !b y. " ^ ball "r" ^
    " ==> (G (ind (G (y 1 + y 2 - 1 / 2)) + y 3 - 1 / 2) <=> par b 3)"),
   (* P1's circuit as a TwoGate (beyond the item; used by R5 and R6) *)
   ("paritylb", "P1_TG",
    "!r. 0 <= r /\\ r < 1 / 4 ==> !b y. " ^ ball "r" ^ " ==> (" ^ p1tg ^ " y <=> par b 3)")];
val pairs =
  [(("paritylb", "P2plus", "?a c u v d. " ^ tgok "1 / 4"),
    ("paritylb", "P2minus", "~?a c u v d. " ^ tgok "1 / 4")),
   (("paritylb", "P3plus",
     "?r. 1 / 4 <= r /\\ r < 1 / 2 /\\ ?gs. " ^ atmost2 ^ " /\\ " ^ cok "r"),
    ("paritylb", "P3minus",
     "!r. 1 / 4 <= r /\\ r < 1 / 2 ==> ~?gs. " ^ atmost2 ^ " /\\ " ^ cok "r")),
   (("paritylb", "P4plus", "?r. r > 1 / 4 /\\ ?gs. " ^ atmost2 ^ " /\\ " ^ cok "r"),
    ("paritylb", "P4minus", "!r. r > 1 / 4 ==> ~?gs. " ^ atmost2 ^ " /\\ " ^ cok "r"))];
(* P5, only if P4+ is CERTIFIED: rho in {3/10, 1/3, 3/8, 2/5, 9/20, 49/100}  *)
val rhos = [("3_10", "3 / 10"), ("1_3", "1 / 3"), ("3_8", "3 / 8"), ("2_5", "2 / 5"),
            ("9_20", "9 / 20"), ("49_100", "49 / 100")];
val p5pairs =
  List.map (fn (n, rho) =>
              (("paritylb", "P5plus_" ^ n, "?gs. " ^ atmost2 ^ " /\\ " ^ cok rho),
               ("paritylb", "P5minus_" ^ n, "~?gs. " ^ atmost2 ^ " /\\ " ^ cok rho))) rhos;
(* beyond the items: the shape of R2 that P1 and P2- would fix, [0, 1/4) *)
val conditional =
  [("paritylb", "R2_shape",
    "!r. 0 <= r ==> ((?gs. " ^ atmost2 ^ " /\\ " ^ cok "r" ^ ") <=> r < 1 / 4)")];
(* the red controls' witnesses and negations (R5, R6) *)
val red_items =
  [(* R5: P2- at r = 1/5 is false, with P1's circuit *)
   ("paritylbredneg", "R5_fifth_witness",
    "!b y. " ^ ball "1 / 5" ^ " ==> (" ^ p1tg ^ " y <=> par b 3)"),
   ("paritylbredneg", "R5_neg_fifth", "~~?a c u v d. " ^ tgok "1 / 5"),
   (* R5: P2- at r = 0 is false, with C2's no-noise circuit *)
   ("paritylbredneg", "R5_zero_witness",
    "!b y. " ^ ball "0" ^ " ==> (" ^ c2tg ^ " y <=> par b 3)"),
   ("paritylbredneg", "R5_neg_zero", "~~?a c u v d. " ^ tgok "0"),
   (* R6: R2's point, ball of (1,0,0), y = (3/4, -1/4, 0), h = G(0) = 0, *)
   (* output G(-1/2) = 0, not 1                                           *)
   ("paritylbredneg", "R6_witness",
    "(!i. 1 <= i /\\ i <= 3 ==> abs (v3 (3 / 4) (-(1 / 4)) 0 i - ind (v3 T F F i)) <= 1 / 4) /\\ \
    \~G (3 / 4 + -(1 / 4) - 1 / 2) /\\ ~G (ind F + 0 - 1 / 2) /\\ \
    \~" ^ p1tg ^ " (v3 (3 / 4) (-(1 / 4)) 0) /\\ par (v3 T F F) 3"),
   ("paritylbredneg", "R6_neg",
    "~!b y. " ^ ball "1 / 4" ^ " ==> (" ^ p1tg ^ " y <=> par b 3)"),
   ("paritylbredneg", "R6_neg_item",
    "~!r. 0 <= r /\\ r <= 1 / 4 ==> !b y. " ^ ball "r" ^
    " ==> (G (ind (G (y 1 + y 2 - 1 / 2)) + y 3 - 1 / 2) <=> par b 3)")];
val red = isSome (OS.Process.getEnv "STMTCHECK_RED");
val red_control =
  [("paritylb", "P1",
    "!r. 0 <= r /\\ r <= 1 / 4 ==> !b y. " ^ ball "r" ^
    " ==> (G (ind (G (y 1 + y 2 - 1 / 2)) + y 3 - 1 / 2) <=> par b 3)"),
   ("paritylb", "P2minus", "~?a c u v d. " ^ tgok "1 / 5"),
   ("paritylb", "P2plus", "?a c u v d. " ^ tgok "1 / 5")];
val n =
  if red then
    (List.app (fn x => ignore (check false I x)) red_control; length red_control)
  else
    (List.app (fn x => ignore (check true norm_def x)) definitions;
     List.app (fn x => ignore (check true I x)) required;
     List.app pair pairs;
     List.app (fn (p, m) => let val a = check false I p val c = check false I m
                            in if a andalso c then (print "PAIR\tP5 BOTH ON DISK\n\n"; bad := !bad + 1) else () end)
              p5pairs;
     List.app (fn x => ignore (check false I x)) conditional;
     List.app (fn x => ignore (check true I x)) red_items;
     length definitions + length required + 2 * length pairs + 2 * length p5pairs +
     length conditional + length red_items);
val _ = print ("stmtcheck: " ^ Int.toString n ^ " statements written, " ^ Int.toString (!differs) ^
               " DIFFER, " ^ Int.toString (!bad) ^ " faults, " ^ Int.toString (!opens) ^
               " open pairs\n");
val code = if !bad > 0 then 1 else if !opens > 0 then 2 else 0;
val _ = print ("stmtcheck exit=" ^ Int.toString code ^ "\n");
val _ = Posix.Process.exit (Word8.fromInt code);
