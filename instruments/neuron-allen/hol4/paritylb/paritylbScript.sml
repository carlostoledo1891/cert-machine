(* ========================================================================= *)
(* paritylbTheory: corpus/neuron-allen/PREREG-6.md (sealed in commit         *)
(* 60fd74d8), in HOL4 as one of the two kernels (rule D3): can two gates     *)
(* compute noisy 3-bit parity?                                               *)
(*                                                                           *)
(* Written apart from the Lean proofs, from PREREG-6, PREREG-5 and PREREG-2 *)
(* alone. PREREG-2's objects come from ../net (netTheory) and PREREG-5's    *)
(* from ../twogate (twogateTheory), imported, not edited: ind, the gate G    *)
(* (a predicate on the reals; its value 0 or 1 is ind (G t)), the parity    *)
(* par b k of b1 .. bk, and the circuit convention (fire, outs, cout).      *)
(*                                                                           *)
(* Readings (stated, not read in):                                          *)
(* - y in R^3 is y : num -> real read at the indices 1, 2, 3; b in {0,1}^3  *)
(*   is b : num -> bool read at 1, 2, 3; a and u in R^3 likewise. Nothing   *)
(*   reads the other indices, so quantifying over the functions is          *)
(*   quantifying over R^3 and {0,1}^3 (PREREG-5's reading in twogate).      *)
(* - The closed unclipped ball of radius r around b is                     *)
(*   !i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r.                    *)
(* - par(b) = b1 xor b2 xor b3 is twogate's par b 3, which unfolds to       *)
(*   ((F <> b 1) <> b 2) <> b 3.                                            *)
(* - "its output is ind(par b)" is (output <=> par b 3), the gate's value   *)
(*   being ind of the predicate (PREREG-2, amendment 1).                    *)
(* - A circuit "of at most two gates" is a list gs of gates with            *)
(*   1 <= LENGTH gs <= 2: under PREREG-5's convention the last gate is the  *)
(*   output, so a circuit has at least one gate (cout of the empty list is  *)
(*   LAST [], which no statement can speak of).                             *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory paritylb
Ancestors
  arithmetic list rich_list real net twogate
Libs
  realLib RealField

(* ------------------------------------------------------------------------- *)
(* The objects.                                                              *)
(* ------------------------------------------------------------------------- *)

(* the dot product a . y on R^3 *)
Definition dot3_def:
  dot3 (a:num -> real) (y:num -> real) = a 1 * y 1 + a 2 * y 2 + a 3 * y 3
End

(* TwoGate(a, c, u, v, d)(y) = G(u . y + v * G(a . y + c) + d) *)
Definition TG_def:
  TG a c u v d y <=> G (dot3 u y + v * ind (G (dot3 a y + c)) + d)
End

(* a vector of R^3 or {0,1}^3 written by its three entries *)
Definition v3_def:
  v3 (x1:'a) x2 x3 (i:num) = if i = 1 then x1 else if i = 2 then x2 else x3
End

(* ------------------------------------------------------------------------- *)
(* Lemmas on the objects.                                                    *)
(* ------------------------------------------------------------------------- *)

Theorem sum_1_3:
  !f. sum (1,3) f = f 1 + f 2 + f 3
Proof
  gen_tac >> REWRITE_TAC[DECIDE ``3 = SUC 2``, sum, SUM_2] >> simp[]
QED

Theorem v3_at:
  (!x1 x2 x3:'a. v3 x1 x2 x3 1 = x1) /\ (!x1 x2 x3:'a. v3 x1 x2 x3 2 = x2) /\
  (!x1 x2 x3:'a. v3 x1 x2 x3 3 = x3)
Proof
  simp[v3_def]
QED

(* the ball around b at the three indices, spelled out *)
Theorem ball3_iff:
  !r (b:num -> bool) (y:num -> real).
    (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r) <=>
          abs (y 1 - ind (b 1)) <= r /\ abs (y 2 - ind (b 2)) <= r /\
          abs (y 3 - ind (b 3)) <= r
Proof
  rpt gen_tac >> eq_tac
  >- (strip_tac >> rpt conj_tac >> first_x_assum MATCH_MP_TAC >> simp[])
  >- (rpt strip_tac >> `i = 1 \/ i = 2 \/ i = 3` by simp[] >> fs[])
QED

Theorem par3:
  !b. par b 3 <=> ((b 1 <> b 2) <> b 3)
Proof
  gen_tac >> REWRITE_TAC[DECIDE ``3 = SUC 2``, DECIDE ``2 = SUC 1``, ONE, par_def] >>
  metis_tac[]
QED

(* ------------------------------------------------------------------------- *)
(* P0 . normal form and monotonicity.                                        *)
(* ------------------------------------------------------------------------- *)

Theorem cout_one:
  !y a w c. cout 3 y [(a,w,c)] <=> G (a 1 * y 1 + a 2 * y 2 + a 3 * y 3 + c)
Proof
  simp[cout_def, outs_def, fire_def, sum_1_3, sum]
QED

Theorem cout_two:
  !y a w c a' w' c'.
    cout 3 y [(a,w,c); (a',w',c')] <=>
    G (a' 1 * y 1 + a' 2 * y 2 + a' 3 * y 3 +
       w' 0 * ind (G (a 1 * y 1 + a 2 * y 2 + a 3 * y 3 + c)) + c')
Proof
  simp[cout_def, outs_def, fire_def, sum_1_3, sum, SUM_1]
QED

Theorem P0a:
  (!g. ?a c u d. !y. cout 3 y [g] <=> TG a c u 0 d y) /\
  (!g1 g2. ?a c u v d. !y. cout 3 y [g1; g2] <=> TG a c u v d y)
Proof
  conj_tac
  >- (gen_tac >> PairCases_on `g` >> qexistsl_tac [`g0`, `0`, `g0`, `g2`] >>
      simp[cout_one, TG_def, dot3_def])
  >- (rpt gen_tac >> PairCases_on `g1` >> PairCases_on `g2` >>
      qexistsl_tac [`g10`, `g12`, `g20`, `g21 0`, `g22`] >>
      simp[cout_two, TG_def, dot3_def])
QED

Theorem P0b:
  !gs r r'. 0 <= r' /\ r' <= r /\
    (!b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r) ==> (cout 3 y gs <=> par b 3)) ==>
    !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r') ==> (cout 3 y gs <=> par b 3)
Proof
  rpt strip_tac >> first_x_assum MATCH_MP_TAC >> rpt strip_tac >>
  `abs (y i - ind (b i)) <= r'` by simp[] >> REAL_ASM_ARITH_TAC
QED

(* the same for a TwoGate (beyond the item) *)
Theorem P0b_TG:
  !a c u v d r r'. 0 <= r' /\ r' <= r /\
    (!b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r) ==> (TG a c u v d y <=> par b 3)) ==>
    !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r') ==> (TG a c u v d y <=> par b 3)
Proof
  rpt strip_tac >> first_x_assum MATCH_MP_TAC >> rpt strip_tac >>
  `abs (y i - ind (b i)) <= r'` by simp[] >> REAL_ASM_ARITH_TAC
QED

(* ------------------------------------------------------------------------- *)
(* P1 . below 1/4, two gates suffice.                                        *)
(* ------------------------------------------------------------------------- *)

Theorem P1:
  !r. 0 <= r /\ r < 1 / 4 ==>
    !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r) ==>
          (G (ind (G (y 1 + y 2 - 1 / 2)) + y 3 - 1 / 2) <=> par b 3)
Proof
  rpt gen_tac >> strip_tac >> rpt gen_tac >> REWRITE_TAC[ball3_iff, par3] >> strip_tac >>
  `G (FST (y 1, y 2) + SND (y 1, y 2) - 1 / 2) <=> b 1 <> b 2` by
     (MATCH_MP_TAC (MP_CANON N5) >> qexists_tac `r` >> ASM_REWRITE_TAC[ball_def]) >>
  fs[] >> MATCH_MP_TAC gate_step >> qexists_tac `r` >> ASM_REWRITE_TAC[] >>
  REAL_ASM_ARITH_TAC
QED

Theorem P1_TG:
  !r. 0 <= r /\ r < 1 / 4 ==>
    !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r) ==>
          (TG (v3 1 1 0) (-(1 / 2)) (v3 0 0 1) 1 (-(1 / 2)) y <=> par b 3)
Proof
  rpt strip_tac >>
  `TG (v3 1 1 0) (-(1 / 2)) (v3 0 0 1) 1 (-(1 / 2)) y <=>
   G (ind (G (y 1 + y 2 - 1 / 2)) + y 3 - 1 / 2)` by
     (REWRITE_TAC[TG_def, dot3_def, v3_at] >>
      `!x:real. 0 * y 1 + 0 * y 2 + 1 * y 3 + 1 * x + -(1 / 2) = x + y 3 - 1 / 2 /\
                1 * y 1 + 1 * y 2 + 0 * y 3 + -(1 / 2) = y 1 + y 2 - 1 / 2` by REAL_ARITH_TAC >>
      ASM_REWRITE_TAC[]) >>
  ASM_REWRITE_TAC[] >> MATCH_MP_TAC (MP_CANON P1) >> qexists_tac `r` >> ASM_REWRITE_TAC[]
QED

(* ------------------------------------------------------------------------- *)
(* P2 . the question at r = 1/4.                                             *)
(*                                                                           *)
(* The proof of P2-. Every TwoGate is ruled out on the 64 corners of the     *)
(* eight balls of radius 1/4 (each coordinate within 1/4 of its bit, with    *)
(* equality): no reals a, c, u, v, d make the circuit right at all of them.  *)
(* At a corner y of the ball of b, write g = a.y + c (the first gate's input)*)
(* and s = u.y, so that the output is G(s + v * ind (G g) + d). The proof   *)
(* splits, corner by corner, on the zone of g (g <= 0, 0 < g <= 1, 1 < g)    *)
(* and, at an even corner, on the side of the output gate's window that its *)
(* input falls on; every branch ends in a small set of the linear facts on  *)
(* it with no real solution, closed by REAL_ARITH. The order of the splits *)
(* and the set closing each branch are read from paritylbTree.tree, written *)
(* by explore/tree3.py and explore/mktree.py (a search with the z3 solver,  *)
(* outside the kernel); they only steer the proof: every step is checked   *)
(* by the kernel, and a wrong hint makes the build fail, never a wrong      *)
(* theorem.                                                                 *)
(* ------------------------------------------------------------------------- *)

Theorem zone_cases:
  !g:real. g <= 0 \/ (0 < g /\ g <= 1) \/ 1 < g
Proof
  REAL_ARITH_TAC
QED

Theorem odd_z0:
  !s v g d. G (s + v * ind (G g) + d) ==> g <= 0 ==> 0 < s + d /\ s + d <= 1
Proof
  rpt gen_tac >> Cases_on `G g` >> fs[G_def, ind_def] >> REAL_ASM_ARITH_TAC
QED

Theorem odd_z1:
  !s v g d. G (s + v * ind (G g) + d) ==> 0 < g /\ g <= 1 ==>
            0 < s + v + d /\ s + v + d <= 1
Proof
  rpt gen_tac >> Cases_on `G g` >> fs[G_def, ind_def] >> REAL_ASM_ARITH_TAC
QED

Theorem odd_z2:
  !s v g d. G (s + v * ind (G g) + d) ==> 1 < g ==> 0 < s + d /\ s + d <= 1
Proof
  rpt gen_tac >> Cases_on `G g` >> fs[G_def, ind_def] >> REAL_ASM_ARITH_TAC
QED

Theorem even_z0:
  !s v g d. ~G (s + v * ind (G g) + d) ==> g <= 0 ==> s + d <= 0 \/ 1 < s + d
Proof
  rpt gen_tac >> Cases_on `G g` >> fs[G_def, ind_def] >> REAL_ASM_ARITH_TAC
QED

Theorem even_z1:
  !s v g d. ~G (s + v * ind (G g) + d) ==> 0 < g /\ g <= 1 ==>
            s + v + d <= 0 \/ 1 < s + v + d
Proof
  rpt gen_tac >> Cases_on `G g` >> fs[G_def, ind_def] >> REAL_ASM_ARITH_TAC
QED

Theorem even_z2:
  !s v g d. ~G (s + v * ind (G g) + d) ==> 1 < g ==> s + d <= 0 \/ 1 < s + d
Proof
  rpt gen_tac >> Cases_on `G g` >> fs[G_def, ind_def] >> REAL_ASM_ARITH_TAC
QED

Theorem corner_ball:
  !r x1 x2 x3 b1 b2 b3.
    (!i. 1 <= i /\ i <= 3 ==> abs (v3 x1 x2 x3 i - ind (v3 b1 b2 b3 i)) <= r) <=>
    abs (x1 - ind b1) <= r /\ abs (x2 - ind b2) <= r /\ abs (x3 - ind b3) <= r
Proof
  rpt gen_tac >> REWRITE_TAC[ball3_iff, v3_at]
QED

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

Theorem P2minus:
  ~?a c u v d. !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= 1 / 4) ==>
                     (TG a c u v d y <=> par b 3)
Proof
  rpt strip_tac >> first_assum (ACCEPT_TAC o corners_refute)
QED

(* ------------------------------------------------------------------------- *)
(* P3 and P4, from P0 and P2-.                                               *)
(* ------------------------------------------------------------------------- *)

(* a circuit of one or two gates is a TwoGate (P0(a)) *)
Theorem circ_TG:
  !gs. 1 <= LENGTH gs /\ LENGTH gs <= 2 ==> ?a c u v d. !y. cout 3 y gs <=> TG a c u v d y
Proof
  Cases >> simp[] >> Cases_on `t` >> simp[]
  >- (qspec_then `h` strip_assume_tac (CONJUNCT1 P0a) >>
      qexistsl_tac [`a`, `c`, `u`, `0`, `d`] >> ASM_REWRITE_TAC[])
  >- (strip_tac >> `t' = []` by (Cases_on `t'` >> fs[]) >>
      qspecl_then [`h`, `h'`] strip_assume_tac (CONJUNCT2 P0a) >>
      qexistsl_tac [`a`, `c`, `u`, `v`, `d`] >> fs[])
QED

(* from radius 1/4 up, no circuit of at most two gates *)
Theorem P2minus_circuits:
  !r. 1 / 4 <= r ==>
    ~?gs. 1 <= LENGTH gs /\ LENGTH gs <= 2 /\
          !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r) ==> (cout 3 y gs <=> par b 3)
Proof
  rpt strip_tac >>
  qspecl_then [`gs`, `r`, `1 / 4`] mp_tac P0b >> impl_tac
  >- (ASM_REWRITE_TAC[] >> REAL_ARITH_TAC) >>
  strip_tac >>
  `?a c u v d. !y. cout 3 y gs <=> TG a c u v d y` by (MATCH_MP_TAC circ_TG >> ASM_REWRITE_TAC[]) >>
  MP_TAC P2minus >> REWRITE_TAC[] >> qexistsl_tac [`a`, `c`, `u`, `v`, `d`] >> fs[]
QED

Theorem P3minus:
  !r. 1 / 4 <= r /\ r < 1 / 2 ==>
    ~?gs. 1 <= LENGTH gs /\ LENGTH gs <= 2 /\
          !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r) ==> (cout 3 y gs <=> par b 3)
Proof
  rpt strip_tac >> MP_TAC (Q.SPEC `r` P2minus_circuits) >> ASM_REWRITE_TAC[] >>
  qexists_tac `gs` >> ASM_REWRITE_TAC[]
QED

Theorem P4minus:
  !r. r > 1 / 4 ==>
    ~?gs. 1 <= LENGTH gs /\ LENGTH gs <= 2 /\
          !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r) ==> (cout 3 y gs <=> par b 3)
Proof
  rpt strip_tac >> MP_TAC (Q.SPEC `r` P2minus_circuits) >>
  `1 / 4 <= r` by (fs[real_gt] >> REAL_ASM_ARITH_TAC) >> ASM_REWRITE_TAC[] >>
  qexists_tac `gs` >> ASM_REWRITE_TAC[]
QED

(* beyond the items: P1's circuit under the convention, and the shape of R2 *)
Theorem P1_circuit:
  !y. cout 3 y [(v3 1 1 0, (\j. 0), -(1 / 2)); (v3 0 0 1, (\j. 1), -(1 / 2))] <=>
      G (ind (G (y 1 + y 2 - 1 / 2)) + y 3 - 1 / 2)
Proof
  gen_tac >> REWRITE_TAC[cout_two, v3_at] >> BETA_TAC >>
  `!x:real. 0 * y 1 + 0 * y 2 + 1 * y 3 + 1 * x + -(1 / 2) = x + y 3 - 1 / 2 /\
            1 * y 1 + 1 * y 2 + 0 * y 3 + -(1 / 2) = y 1 + y 2 - 1 / 2` by REAL_ARITH_TAC >>
  ASM_REWRITE_TAC[]
QED

Theorem R2_shape:
  !r. 0 <= r ==>
    ((?gs. 1 <= LENGTH gs /\ LENGTH gs <= 2 /\
           !b y. (!i. 1 <= i /\ i <= 3 ==> abs (y i - ind (b i)) <= r) ==> (cout 3 y gs <=> par b 3)) <=>
     r < 1 / 4)
Proof
  rpt strip_tac >> eq_tac
  >- (CONV_TAC CONTRAPOS_CONV >> strip_tac >> MATCH_MP_TAC P2minus_circuits >>
      REAL_ASM_ARITH_TAC)
  >- (strip_tac >>
      qexists_tac `[(v3 1 1 0, (\j. 0), -(1 / 2)); (v3 0 0 1, (\j. 1), -(1 / 2))]` >>
      simp[P1_circuit] >> rpt strip_tac >> MATCH_MP_TAC (MP_CANON P1) >> qexists_tac `r` >>
      ASM_REWRITE_TAC[])
QED
