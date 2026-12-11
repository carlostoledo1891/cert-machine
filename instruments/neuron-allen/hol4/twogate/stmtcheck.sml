(* stmtcheck.sml: the statements of corpus/neuron-allen/PREREG-5.md items   *)
(* E1-E5, of the HOL4 red controls' witnesses and negations, and of the    *)
(* definitions they rest on, written here a second time from the PREREG's  *)
(* text before any item was proved, and held to the theorems on disk       *)
(* (twogate, red/neg/twogateredneg; PREREG-2's definitions in net) by term *)
(* identity (aconv). A definition is compared after its universally        *)
(* quantified variables are put in name order (the definition package     *)
(* chooses that order); an item is compared as it stands. Prints each      *)
(* statement as HOL4 prints it, for a reader to hold against the PREREG.   *)
(* Exit status 0 when every statement is as written, 1 otherwise.          *)
(* Run from instruments/neuron-allen/hol4/twogate.                          *)
(* Its red control (control 6, HOL4 half): with STMTCHECK_RED set, it      *)
(* checks only E1 with r <= 1/2 in place of r < 1/2, which must read       *)
(* DIFFERS and exit 1.                                                      *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
open HolKernel Parse boolLib bossLib;
val _ = loadPath := "red/neg" :: !loadPath;
val _ = List.app load ["netTheory", "twogateTheory", "twogaterednegTheory"];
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
(* PREREG-2's objects (imported from net, not edited) and the new ones     *)
val definitions =
  [("net", "ind_def", `!x. ind x = if x then (1:real) else 0`),
   ("net", "G_def", `!t. G t <=> 0 < t /\ t <= 1`),
   ("net", "q_def", `!s. q s <=> G (s - 1 / 2)`),
   ("net", "ball_def",
    `!r b1 b2 y. ball r b1 b2 y <=>
                 abs (FST y - ind b1) <= r /\ abs (SND y - ind b2) <= r`),
   ("net", "leaves_def",
    `(!i. leaves (Leaf i) = [i]) /\ (!l r. leaves (Node l r) = leaves l ++ leaves r)`),
   ("net", "rgates_def",
    `(!i. rgates (Leaf i) = 1) /\ (!l r. rgates (Node l r) = rgates l + rgates r + 1)`),
   (* E4: h1 = q(y1); h_k = G(h_{k-1} + y_k - 1/2) for k >= 2; h0 unread *)
   ("twogate", "hc_def",
    `(!y. hc y 0 <=> F) /\
     (!y. hc y (SUC 0) <=> q (y 1)) /\
     (!y k. hc y (SUC (SUC k)) <=> G (ind (hc y (SUC k)) + y (SUC (SUC k)) - 1 / 2))`),
   (* the parity of b1 .. bk *)
   ("twogate", "par_def",
    `(!b. par b 0 <=> F) /\ (!b k. par b (SUC k) <=> par b k <> b (SUC k))`),
   (* the circuit convention: a gate reads an affine combination of the raw *)
   (* inputs y1 .. yn and of the earlier gates' outputs                      *)
   ("twogate", "fire_def",
    `!n y hs a w c.
       fire n y hs (a,w,c) <=>
       G (sum (1,n) (\i. a i * y i) + sum (0,LENGTH hs) (\j. w j * ind (EL j hs)) + c)`),
   ("twogate", "outs_def",
    `(!n y hs. outs n y hs [] = hs) /\
     (!n y hs g gs. outs n y hs (g::gs) = outs n y (hs ++ [fire n y hs g]) gs)`),
   ("twogate", "cout_def", `!n y gs. cout n y gs <=> LAST (outs n y [] gs)`),
   ("twogate", "deps_def",
    `(!ds. deps ds [] = ds) /\
     (!ds a w c gs.
        deps ds ((a,w,c)::gs) =
        deps (ds ++ [1 + FOLDR MAX 0 (GENLIST (\j. if w j = 0 then 0 else EL j ds) (LENGTH ds))])
             gs)`),
   ("twogate", "cdepth_def", `!gs. cdepth gs = FOLDR MAX 0 (deps [] gs)`),
   ("twogate", "chain_gate_def",
    `(chain_gate 0 = ((\i. if i = 1 then 1 else 0), (\j. 0), -(1 / 2))) /\
     (!k. chain_gate (SUC k) =
          ((\i. if i = k + 2 then 1 else 0), (\j. if j = k then 1 else 0), -(1 / 2)))`),
   ("twogate", "chainc_def", `!L. chainc L = GENLIST chain_gate L`)];
val items =
  [(* E1: two gates, noise below 1/2 *)
   ("twogate", "E1",
    `!r. 0 <= r /\ r < 1 / 2 ==>
       !b1 b2 y. ball r b1 b2 y ==> (G (ind (q (FST y)) + SND y - 1 / 2) <=> b1 <> b2)`),
   (* E2: one gate cannot, at any radius from 1/4 *)
   ("twogate", "E2",
    `!r. r >= 1 / 4 ==>
       ~?w1 w2 c. !b1 b2 y. ball r b1 b2 y ==> (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2)`),
   (* E3: the conjunction of E2 and E1 for 1/4 <= r < 1/2 *)
   ("twogate", "E3",
    `!r. 1 / 4 <= r /\ r < 1 / 2 ==>
       (~?w1 w2 c. !b1 b2 y. ball r b1 b2 y ==> (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2)) /\
       !b1 b2 y. ball r b1 b2 y ==> (G (ind (q (FST y)) + SND y - 1 / 2) <=> b1 <> b2)`),
   (* E3 read through the circuit convention (beyond the item as stated):   *)
   (* no one-gate circuit, and the two-gate, depth-2 circuit of E1          *)
   ("twogate", "E3_circuit",
    `!r. 1 / 4 <= r /\ r < 1 / 2 ==>
       (!g. ~!b y. (!i. 1 <= i /\ i <= 2 ==> abs (y i - ind (b i)) <= r) ==>
                   (cout 2 y [g] <=> b 1 <> b 2)) /\
       LENGTH (chainc 2) = 2 /\ cdepth (chainc 2) = 2 /\
       (!y. cout 2 y (chainc 2) <=> G (ind (q (y 1)) + y 2 - 1 / 2)) /\
       !b y. (!i. 1 <= i /\ i <= 2 ==> abs (y i - ind (b i)) <= r) ==>
             (cout 2 y (chainc 2) <=> b 1 <> b 2)`),
   (* E4 (a) every h_k is the parity of b1 .. bk; (b) h_L is the parity of b *)
   ("twogate", "E4a",
    `!L. 1 <= L ==> !r. 0 <= r /\ r < 1 / 2 ==>
       !b y. (!i. 1 <= i /\ i <= L ==> abs (y i - ind (b i)) <= r) ==>
             !k. 1 <= k /\ k <= L ==> (hc y k <=> par b k)`),
   ("twogate", "E4b",
    `!L. 1 <= L ==> !r. 0 <= r /\ r < 1 / 2 ==>
       !b y. (!i. 1 <= i /\ i <= L ==> abs (y i - ind (b i)) <= r) ==>
             (hc y L <=> par b L)`),
   (* E5: the chain as a circuit has L gates and depth L, and its gates are *)
   (* h1 .. hL; the restored tree has 2L - 1 gates; L < 2L - 1 for L >= 2   *)
   ("twogate", "E5",
    `(!L. 1 <= L ==>
          LENGTH (chainc L) = L /\ cdepth (chainc L) = L /\
          (!y k. 1 <= k /\ k <= L ==> (EL (k - 1) (outs L y [] (chainc L)) <=> hc y k)) /\
          !y. cout L y (chainc L) <=> hc y L) /\
     (!t L. LENGTH (leaves t) = L ==> rgates t = 2 * L - 1) /\
     !L:num. 2 <= L ==> L < 2 * L - 1`)];
(* the red controls' witnesses and negations (controls 1-4)                *)
val red_defs =
  [("twogateredneg", "hc0_def",
    `(!y. hc0 y 0 <=> F) /\
     (!y. hc0 y (SUC 0) <=> q (y 1)) /\
     (!y k. hc0 y (SUC (SUC k)) <=> G (ind (hc0 y (SUC k)) + y (SUC (SUC k)) + 0))`)];
val red_items =
  [(* 1: E1 at r = 1/2, vertex (1,0), y = (1/2, 0) *)
   ("twogateredneg", "rc1_witness",
    `ball (1 / 2) T F (1 / 2, 0) /\ ~q (1 / 2) /\ ~G (ind (q (1 / 2)) + 0 - 1 / 2)`),
   ("twogateredneg", "rc1_neg",
    `~!b1 b2 y. ball (1 / 2) b1 b2 y ==> (G (ind (q (FST y)) + SND y - 1 / 2) <=> b1 <> b2)`),
   ("twogateredneg", "rc1_neg_le",
    `~!r. 0 <= r /\ r <= 1 / 2 ==>
        !b1 b2 y. ball r b1 b2 y ==> (G (ind (q (FST y)) + SND y - 1 / 2) <=> b1 <> b2)`),
   (* 2: no restoring gate, r = 1/4, vertex (1,0), y = (3/4, -1/4) *)
   ("twogateredneg", "rc2_witness",
    `ball (1 / 4) T F (3 / 4, -(1 / 4)) /\ ~G (3 / 4 + -(1 / 4) - 1 / 2)`),
   ("twogateredneg", "rc2_neg",
    `~!b1 b2 y. ball (1 / 4) b1 b2 y ==> (G (FST y + SND y - 1 / 2) <=> b1 <> b2)`),
   ("twogateredneg", "rc2_neg_item",
    `~!r. 0 <= r /\ r < 1 / 2 ==>
        !b1 b2 y. ball r b1 b2 y ==> (G (FST y + SND y - 1 / 2) <=> b1 <> b2)`),
   (* 3: the chain with bias 0, L = 2, r = 1/4, b = (0,0), y = (0, 1/4) *)
   ("twogateredneg", "rc3_witness",
    `(!i. 1 <= i /\ i <= 2 ==>
          abs ((\i:num. if i = 2 then 1 / 4 else 0) i - ind ((\i:num. F) i)) <= 1 / 4) /\
     hc0 (\i. if i = 2 then 1 / 4 else 0) 2 /\ ~par (\i. F) 2`),
   ("twogateredneg", "rc3_neg",
    `~!b y. (!i. 1 <= i /\ i <= 2 ==> abs (y i - ind (b i)) <= 1 / 4) ==>
            !k. 1 <= k /\ k <= 2 ==> (hc0 y k <=> par b k)`),
   ("twogateredneg", "rc3_neg_item_a",
    `~!L. 1 <= L ==> !r. 0 <= r /\ r < 1 / 2 ==>
        !b y. (!i. 1 <= i /\ i <= L ==> abs (y i - ind (b i)) <= r) ==>
              !k. 1 <= k /\ k <= L ==> (hc0 y k <=> par b k)`),
   ("twogateredneg", "rc3_neg_item_b",
    `~!L. 1 <= L ==> !r. 0 <= r /\ r < 1 / 2 ==>
        !b y. (!i. 1 <= i /\ i <= L ==> abs (y i - ind (b i)) <= r) ==>
              (hc0 y L <=> par b L)`),
   (* the PREREG's parenthesis: at r = 0 the variant is right at L = 2 *)
   ("twogateredneg", "rc3_r0",
    `!b y. (!i. 1 <= i /\ i <= 2 ==> abs (y i - ind (b i)) <= 0) ==>
           !k. 1 <= k /\ k <= 2 ==> (hc0 y k <=> par b k)`),
   (* 4: E2 at r = 1/5, with w1 = w2 = 1, c = -1/2 *)
   ("twogateredneg", "rc4_witness",
    `!b1 b2 y. ball (1 / 5) b1 b2 y ==> (G (1 * FST y + 1 * SND y + -(1 / 2)) <=> b1 <> b2)`),
   ("twogateredneg", "rc4_neg",
    `~(~?w1 w2 c. !b1 b2 y. ball (1 / 5) b1 b2 y ==>
                            (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2))`),
   ("twogateredneg", "rc4_neg_item",
    `~!r. r >= 1 / 5 ==>
        ~?w1 w2 c. !b1 b2 y. ball r b1 b2 y ==> (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2)`)];
val red = isSome (OS.Process.getEnv "STMTCHECK_RED");
val red_control =
  [("twogate", "E1",
    `!r. 0 <= r /\ r <= 1 / 2 ==>
       !b1 b2 y. ball r b1 b2 y ==> (G (ind (q (FST y)) + SND y - 1 / 2) <=> b1 <> b2)`)];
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
