(* tagcheck.sml: read every theorem of the theories named in the environment *)
(* variable TAGCHECK_THEORIES (default: glif1 glif1rat glif1calib) from     *)
(* disk and print its tag: the oracles (a theorem loaded from disk carries  *)
(* DISK_THM, the only one allowed here), the axioms, the hypotheses. A      *)
(* cheat (oracle "cheat"), any other oracle, any axiom or any hypothesis    *)
(* fails the check. The twelve theorems the record rests on are held to    *)
(* their statements, written here a second time, by term identity (aconv); *)
(* a statement is read only when its theory is among those checked.        *)
(* Exit status 0 when all of this holds, 1 otherwise.                       *)
(* Written 2026-12-10 by Claude (the AI model). MIT.                        *)
open HolKernel Parse boolLib bossLib;
val names =
  case OS.Process.getEnv "TAGCHECK_THEORIES" of
      SOME s => String.tokens Char.isSpace s
    | NONE => ["glif1", "glif1rat", "glif1calib"];
val _ = List.app (fn n => load (n ^ "Theory")) names;
val bad = ref 0;
fun report thy (name, th) =
  let val (oracles, axioms) = Tag.dest_tag (Thm.tag th)
      val ok = List.all (fn s => s = "DISK_THM") oracles andalso null axioms andalso null (hyp th)
  in print ("THM\t" ^ thy ^ "." ^ name ^ "\toracles=" ^ String.concatWith "," oracles ^
            "\taxioms=" ^ Int.toString (length axioms) ^ "\thyps=" ^ Int.toString (length (hyp th)) ^
            "\t" ^ (if ok then "ok" else "BAD") ^ "\n");
     if ok then () else bad := !bad + 1
  end;
val _ = List.app (fn thy => List.app (report thy) (DB.theorems thy)) names;
val _ = print ("theorems checked: " ^ Int.toString (List.length (List.concat (List.map DB.theorems names))) ^
               " in " ^ String.concatWith " " names ^ "\n");
(* the statements the record rests on, written again *)
val expected =
  [("glif1", "glif_rheobase",
    `!p cur. glif_hyp p ==> ((?k. glif_spike p cur k) <=> p.th * p.Gm < cur)`),
   ("glif1", "glif_spike_gap",
    `!p cur j k. glif_spike p cur j /\ glif_spike p cur k /\ j < k ==> j + p.ncut + 1 <= k`),
   ("glif1", "glif_spike_gap_time",
    `!p cur j k. glif_hyp p /\ glif_spike p cur j /\ glif_spike p cur k /\ j < k ==>
                  (&p.ncut + 1) * p.dt <= (&k - &j) * p.dt`),
   ("glif1", "glif_isi_exact",
    `!p cur j k1. glif_hyp p /\ glif_spike p cur j /\ glif_spike p cur k1 /\
                   (!i. i < k1 ==> ~glif_spike p cur i) ==>
                   glif_spike p cur (j + p.ncut + k1) /\
                   !i. j < i /\ i < j + p.ncut + k1 ==> ~glif_spike p cur i`),
   ("glif1rat", "glif_rheobase_rat",
    `!p cur. q_hyp p ==> ((?k. q_spike p cur k) <=> p.qth * p.qGm < cur)`),
   ("glif1rat", "glif_spike_gap_rat",
    `!p cur j k. q_spike p cur j /\ q_spike p cur k /\ j < k ==> j + p.qncut + 1 <= k`),
   ("glif1rat", "glif_spike_gap_time_rat",
    `!p cur j k. q_hyp p /\ q_spike p cur j /\ q_spike p cur k /\ j < k ==>
                  (&p.qncut + 1) * p.qdt <= (&k - &j) * p.qdt`),
   ("glif1calib", "m573430216_rheobase",
    `!cur. (?k. glif_spike m573430216 cur k) <=>
            15014701545069145944039826138263 / 188737719989600000000000000000000000000000 < cur`),
   ("glif1calib", "m573430216_hyp", `glif_hyp m573430216`),
   ("glif1calib", "m573430216_isi_100nA",
    `glif_spike m573430216 (1 / 10000000) 1 /\ glif_spike m573430216 (1 / 10000000) 57 /\
     !i. 1 < i /\ i < 57 ==> ~glif_spike m573430216 (1 / 10000000) i`),
   ("glif1calib", "glif_rheobase_ge_false",
    `~!p cur. glif_hyp p ==> ((?k. glif_spike p cur k) <=> p.th * p.Gm <= cur)`),
   ("glif1calib", "glif_spike_gap_plus2_false",
    `~!p cur j k. glif_spike p cur j /\ glif_spike p cur k /\ j < k ==> j + p.ncut + 2 <= k`)];
fun stmt (thy, name, tm) =
  if not (List.exists (fn n => n = thy) names) then ()
  else
    let val th = DB.fetch thy name
        val same = aconv (concl th) (Term tm)
    in print ("STATEMENT\t" ^ thy ^ "." ^ name ^ "\t" ^ (if same then "as written" else "DIFFERS") ^ "\n");
       if same then () else bad := !bad + 1
    end handle HOL_ERR _ => (print ("STATEMENT\t" ^ thy ^ "." ^ name ^ "\tMISSING\n"); bad := !bad + 1);
val _ = List.app stmt expected;
val _ = print ("tagcheck exit=" ^ (if !bad = 0 then "0" else "1") ^ "\n");
val _ = OS.Process.exit (if !bad = 0 then OS.Process.success else OS.Process.failure);
