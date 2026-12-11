(* Red control R5 of corpus/neuron-allen/PREREG-6.md, last part: the P2-  *)
(* proof does not close with 1/5 for 1/4. The engine and the proof are     *)
(* paritylb/paritylbScript.sml's, word for word (run.sh checks the engine  *)
(* text is identical), on P2- with 1/5 in place of 1/4. It must not build: *)
(* Holmake must exit non-zero at a tactic failure on P2minus_fifth.         *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
Theory paritylbredrc5
Ancestors
  arithmetic list rich_list real net twogate paritylb
Libs
  realLib RealField

(* the engine: from the assumption hth = [P2+'s body] |- P2+'s body (a c u *)
(* v d free), derive [P2+'s body] |- F                                      *)
local
  open paritylbTree
  fun coord b dd = if b then (if dd then ``5 / 4 : real`` else ``3 / 4 : real``)
                   else (if dd then ``1 / 4 : real`` else ``-(1 / 4) : real``)
  fun bit k j = (k div j) mod 2 = 1
  fun bterm x = if x then T else F
  (* corner k = 8 * (4 b1 + 2 b2 + b3) + (4 d1 + 2 d2 + d3), d = 1 for +1/4 *)
  fun corner k =
    let val bi = k div 8 and di = k mod 8
        val bs = [bit bi 4, bit bi 2, bit bi 1] and ds = [bit di 4, bit di 2, bit di 1]
    in (bs, ListPair.map (fn (b, dd) => coord b dd) (bs, ds)) end
  val v3c = ``v3 : real -> real -> real -> num -> real``
  val v3b = ``v3 : bool -> bool -> bool -> num -> bool``
  fun fact hth k =
    let val (bs, xs) = corner k
        val bt = list_mk_comb (v3b, map bterm bs) and yt = list_mk_comb (v3c, xs)
        val th1 = SPECL [bt, yt] hth
        val bl = fst (dest_imp (concl th1))
        val bth = EQ_MP (SYM (REWRITE_CONV [corner_ball, ind_def] bl))
                        (REAL_ARITH (rhs (concl (REWRITE_CONV [corner_ball, ind_def] bl))))
    in REWRITE_RULE [TG_def, dot3_def, v3_at, par3] (MP th1 bth) end
  fun parts th =
    let val t = concl th
        val t = if is_neg t then dest_neg t else t
        val (x, d) = realSyntax.dest_plus (rand t)
        val (s, vi) = realSyntax.dest_plus x
        val (v, ig) = realSyntax.dest_mult vi
    in (s, v, rand (rand ig), d) end
  val cache = ref (Redblackmap.mkDict (list_compare Int.compare) : (int list, thm) Redblackmap.dict)
  fun close ctx core =
    let val ths = map (fn i => Redblackmap.find (ctx, i)) core
        val cth = case Redblackmap.peek (!cache, core) of
                      SOME c => c
                    | NONE => let val c = REAL_ARITH (mk_imp (list_mk_conj (map concl ths), F))
                              in cache := Redblackmap.insert (!cache, core, c); c end
    in MP cth (LIST_CONJ ths) end
  fun add ctx (i, th) = Redblackmap.insert (ctx, i, th)
  fun refute facts ctx (Close core) = close ctx core
    | refute facts ctx (Node (k, [z0, z1, z2])) =
      let val fk = Vector.sub (facts, k)
          val odd = not (is_neg (concl fk))
          val (s, v, g, d) = parts fk
          val b = 12 * k
          val zl = SPEC g zone_cases
          val (h0, rest) = dest_disj (concl zl)
          val (h1, h2) = dest_disj rest
          fun outs lem zth = MP (SPECL [s, v, g, d] lem |> C MP fk) zth
          fun branch ctx' zth lem (oa, ob) (sa, sb) zb =
            if odd then
              let val ot = outs lem zth
              in refute facts (add (add ctx' (b + oa, CONJUNCT1 ot)) (b + ob, CONJUNCT2 ot))
                   (case zb of Sub t => t | Side _ => raise Fail "odd side")
              end
            else
              case zb of
                  Sub t => refute facts ctx' t
                | Side [tlo, thi] =>
                  let val ot = outs lem zth
                      val (lo, hi) = dest_disj (concl ot)
                      val rlo = refute facts (add ctx' (b + sa, ASSUME lo)) tlo
                      val rhi = refute facts (add ctx' (b + sb, ASSUME hi)) thi
                  in DISJ_CASES ot rlo rhi end
                | Side _ => raise Fail "side arity"
          val a0 = ASSUME h0
          val r0 = branch (add ctx (b + 0, a0)) a0 (if odd then odd_z0 else even_z0) (4, 5) (6, 7) z0
          val a1 = ASSUME h1
          val r1 = branch (add (add ctx (b + 1, CONJUNCT1 a1)) (b + 2, CONJUNCT2 a1)) a1
                     (if odd then odd_z1 else even_z1) (8, 9) (10, 11) z1
          val a2 = ASSUME h2
          val r2 = branch (add ctx (b + 3, a2)) a2 (if odd then odd_z2 else even_z2) (4, 5) (6, 7) z2
      in DISJ_CASES zl r0 (DISJ_CASES (ASSUME rest) r1 r2) end
    | refute facts ctx (Node _) = raise Fail "zone arity"
in
  fun corners_refute hth =
    let val facts = Vector.tabulate (64, fact hth)
    in refute facts (Redblackmap.mkDict Int.compare) tree end
end

Theorem P2minus_fifth:
  ~?a c u v d. !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= 1 / 5) ==>
                     (TG a c u v d y <=> par b 3)
Proof
  rpt strip_tac >> first_assum (ACCEPT_TAC o corners_refute)
QED
