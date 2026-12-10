(* ========================================================================= *)
(* netTheory: the hard dendritic neuron of corpus/neuron-allen/PREREG-2.md   *)
(* as an interval gate, and small circuits of it; items N1, N2, N3, N3n,     *)
(* N5, N6, N7, N8, N9, proved in HOL4 as the second kernel (rule D3).        *)
(*                                                                           *)
(* Written apart from the Lean proofs: the statements follow the PREREG      *)
(* text (sealed in commit c63be561); the definitions and every proof here   *)
(* are HOL4's own. Reals throughout; Booleans read as 0 and 1 (ind); log is *)
(* transc's ln; the PREREG's theta is th; Fin n -> R is num -> real read on *)
(* the indices below n (dot).                                                *)
(* Written 2026-12-10 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory net
Ancestors
  arithmetic list real transc
Libs
  realLib RealField

(* ------------------------------------------------------------------------- *)
(* The objects.                                                              *)
(* ------------------------------------------------------------------------- *)

(* a Boolean read as 0 or 1 *)
Definition ind_def:
  ind (x:bool) = if x then (1:real) else 0
End

(* the canonical hard neuron: G(t) = 1 iff 0 < t <= 1 *)
Definition G_def:
  G (t:real) <=> 0 < t /\ t <= 1
End

(* the source-linked dendritic rule D_{b,d} *)
Definition D_def:
  D (b:real) (d:real) (z:real) = if z <= b then 0 else exp (-(z - b) / d)
End

(* the hard neuron H_{b,d,g,th}(z) = 1 iff g * D_{b,d}(z) >= th *)
Definition H_def:
  H b d g th z <=> g * D b d z >= th
End

(* the closed unclipped infinity-norm ball of radius r around (ind b1, ind b2) *)
Definition ball_def:
  ball r b1 b2 (y:real # real) <=>
    abs (FST y - ind b1) <= r /\ abs (SND y - ind b2) <= r
End

(* the restoration unit q(s) = G(s - 1/2) *)
Definition q_def:
  q s <=> G (s - 1 / 2)
End

(* the affine input v . x for v, x : Fin n -> R (indices 0 .. n-1) *)
Definition dot_def:
  dot n (v:num -> real) (x:num -> real) = sum (0,n) (\i. v i * x i)
End

(* ------------------------------------------------------------------------- *)
(* Lemmas.                                                                   *)
(* ------------------------------------------------------------------------- *)

Theorem neg_div:
  !x d:real. -x / d = -(x / d)
Proof
  simp[real_div, REAL_MUL_LNEG]
QED

Theorem D_nonneg:
  !b d z. 0 <= D b d z
Proof
  rw[D_def, EXP_POS_LE]
QED

(* g e^x >= th  <=>  -x <= ln (g/th), for g, th > 0 *)
Theorem gexp_ge_iff:
  !g th x. 0 < g /\ 0 < th ==> (g * exp x >= th <=> -x <= ln (g / th))
Proof
  rpt strip_tac >>
  `0 < th / g /\ 0 < g / th` by simp[REAL_LT_DIV] >>
  `ln (th / g) = -ln (g / th)` by (simp[LN_DIV] >> REAL_ARITH_TAC) >>
  `g * exp x >= th <=> th / g <= exp x` by
     (simp[real_ge, REAL_LE_LDIV_EQ] >> REAL_ARITH_TAC) >>
  `exp (ln (th / g)) = th / g` by simp[EXP_LN] >>
  `th / g <= exp x <=> ln (th / g) <= x` by metis_tac[EXP_MONO_LE] >>
  simp[] >> REAL_ARITH_TAC
QED

(* exp of a negative argument is below 1 *)
Theorem exp_neg_lt1:
  !x. x < 0 ==> exp x < 1
Proof
  rpt strip_tac >> `exp x < exp 0` by simp[EXP_MONO_LT] >> fs[EXP_0]
QED

Theorem negdiv_le:
  !d x y. 0 < d ==> (-x / d <= -y / d <=> y <= x)
Proof
  rpt strip_tac >> simp[real_div, REAL_LE_RMUL, REAL_INV_POS] >>
  REAL_ARITH_TAC
QED

(* ------------------------------------------------------------------------- *)
(* N1 . interval equivalence.                                                *)
(* ------------------------------------------------------------------------- *)

Theorem N1a:
  !b d g th z. 0 < d /\ 0 < g /\ 0 < th /\ th < g ==>
    (H b d g th z <=> b < z /\ z <= b + d * ln (g / th))
Proof
  rpt strip_tac >> simp[H_def, D_def] >> Cases_on `z <= b` >> simp[]
  >- (simp[real_ge] >> REAL_ASM_ARITH_TAC) >>
  `b < z` by REAL_ASM_ARITH_TAC >>
  `g * exp (-(z - b) / d) >= th <=> -(-(z - b) / d) <= ln (g / th)` by
     (irule gexp_ge_iff >> simp[]) >>
  `-(-(z - b) / d) = (z - b) / d` by simp[neg_div] >>
  `(z - b) / d <= ln (g / th) <=> z - b <= ln (g / th) * d` by
     simp[REAL_LE_LDIV_EQ] >>
  ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC
QED

Theorem N1b:
  !b d g th z. 0 < d /\ 0 < g /\ th >= g ==> ~H b d g th z
Proof
  rpt strip_tac >> fs[H_def, D_def] >> Cases_on `z <= b` >> fs[real_ge]
  >- REAL_ASM_ARITH_TAC >>
  `0 < z - b` by REAL_ASM_ARITH_TAC >>
  `0 < (z - b) / d` by (MATCH_MP_TAC REAL_LT_DIV >> ASM_REWRITE_TAC[]) >>
  `-(z - b) / d < 0` by (REWRITE_TAC[neg_div] >> REAL_ASM_ARITH_TAC) >>
  `exp (-(z - b) / d) < 1` by (MATCH_MP_TAC exp_neg_lt1 >> ASM_REWRITE_TAC[]) >>
  `g * exp (-(z - b) / d) < g * 1` by
     (MATCH_MP_TAC REAL_LT_LMUL_IMP >> ASM_REWRITE_TAC[]) >>
  REAL_ASM_ARITH_TAC
QED

Theorem N1c:
  !b d g th z. 0 < d /\ 0 < g /\ th <= 0 ==> H b d g th z
Proof
  rpt strip_tac >> simp[H_def, real_ge] >>
  `0 <= g * D b d z` by simp[REAL_LE_MUL, D_nonneg, REAL_LT_IMP_LE] >>
  REAL_ASM_ARITH_TAC
QED

(* ------------------------------------------------------------------------- *)
(* N2 . canonical normalization.                                             *)
(* ------------------------------------------------------------------------- *)

Theorem ln_ratio_pos:
  !g th. 0 < th /\ th < g ==> 0 < ln (g / th)
Proof
  rpt strip_tac >>
  `1 < g / th <=> 1 * th < g` by
     (MATCH_MP_TAC REAL_LT_RDIV_EQ >> ASM_REWRITE_TAC[]) >>
  `1 < g / th` by (ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC) >>
  MATCH_MP_TAC LN_POS_LT >> ASM_REWRITE_TAC[]
QED

Theorem N2a:
  !b d g th u. 0 < th /\ th < g /\ 0 < d /\ u = b + d * ln (g / th) ==>
    !z. H b d g th z <=> G ((z - b) / (u - b))
Proof
  rpt strip_tac >>
  `0 < g` by REAL_ASM_ARITH_TAC >>
  `0 < ln (g / th)` by (MATCH_MP_TAC ln_ratio_pos >> ASM_REWRITE_TAC[]) >>
  `u - b = d * ln (g / th)` by REAL_ASM_ARITH_TAC >>
  `0 < u - b` by (ASM_REWRITE_TAC[] >> MATCH_MP_TAC REAL_LT_MUL >>
                  ASM_REWRITE_TAC[]) >>
  `H b d g th z <=> b < z /\ z <= b + d * ln (g / th)` by
     (MATCH_MP_TAC N1a >> ASM_REWRITE_TAC[]) >>
  `0 < (z - b) / (u - b) <=> 0 * (u - b) < z - b` by
     (MATCH_MP_TAC REAL_LT_RDIV_EQ >> ASM_REWRITE_TAC[]) >>
  `(z - b) / (u - b) <= 1 <=> z - b <= 1 * (u - b)` by
     (MATCH_MP_TAC REAL_LE_LDIV_EQ >> ASM_REWRITE_TAC[]) >>
  ASM_REWRITE_TAC[G_def] >> REAL_ASM_ARITH_TAC
QED

Theorem sum_cmul_fn:
  !n k (v:num -> real) x.
    sum (0,n) (\i. (k * v i) * x i) = k * sum (0,n) (\i. v i * x i)
Proof
  rpt gen_tac >> simp[GSYM SUM_CMUL, REAL_MUL_ASSOC]
QED

Theorem cancel_left:
  !k y:real. k <> 0 ==> (k * y) / k = y
Proof
  rpt strip_tac >>
  `(k * y) / k = y * (k / k)` by (REWRITE_TAC[real_div] >> REAL_ARITH_TAC) >>
  ASM_REWRITE_TAC[] >> simp[REAL_DIV_REFL]
QED

Theorem N2b:
  !b d g th. 0 < th /\ th < g /\ 0 < d ==>
    (!n v c. ?v' c'. !x. H b d g th (dot n v x + c) <=> G (dot n v' x + c')) /\
    (!n v' c'. ?v c. !x. H b d g th (dot n v x + c) <=> G (dot n v' x + c'))
Proof
  rpt gen_tac >> strip_tac >>
  `0 < ln (g / th)` by (MATCH_MP_TAC ln_ratio_pos >> ASM_REWRITE_TAC[]) >>
  `0 < d * ln (g / th)` by (MATCH_MP_TAC REAL_LT_MUL >> ASM_REWRITE_TAC[]) >>
  qspecl_then [`b`,`d`,`g`,`th`,`b + d * ln (g / th)`] mp_tac N2a >>
  impl_tac >- ASM_REWRITE_TAC[] >>
  `b + d * ln (g / th) - b = d * ln (g / th)` by REAL_ARITH_TAC >>
  ASM_REWRITE_TAC[] >> strip_tac >>
  qabbrev_tac `k = d * ln (g / th)` >>
  `k <> 0` by REAL_ASM_ARITH_TAC >>
  ASM_REWRITE_TAC[] >> conj_tac >> rpt gen_tac
  >- (qexistsl_tac [`\i. inv k * v i`, `inv k * (c - b)`] >> gen_tac >>
      REWRITE_TAC[dot_def] >> BETA_TAC >> REWRITE_TAC[sum_cmul_fn] >>
      AP_TERM_TAC >> REWRITE_TAC[real_div] >> REAL_ARITH_TAC)
  >- (qexistsl_tac [`\i. k * v' i`, `k * c' + b`] >> gen_tac >>
      REWRITE_TAC[dot_def] >> BETA_TAC >> REWRITE_TAC[sum_cmul_fn] >>
      AP_TERM_TAC >>
      `k * sum (0,n) (\i. v' i * x i) + (k * c' + b) - b =
       k * (sum (0,n) (\i. v' i * x i) + c')` by REAL_ARITH_TAC >>
      ASM_REWRITE_TAC[] >> MATCH_MP_TAC cancel_left >> ASM_REWRITE_TAC[])
QED

(* ------------------------------------------------------------------------- *)
(* N3 . unequal-input XOR, exact condition; N3n . nonpositive gain.          *)
(* ------------------------------------------------------------------------- *)

Theorem H_zero:
  !b d g th. 0 < b ==> (H b d g th 0 <=> 0 >= th)
Proof
  rw[H_def, D_def] >> REAL_ASM_ARITH_TAC
QED

Theorem H_pos:
  !b d g th z. b < z ==> (H b d g th z <=> g * exp (-(z - b) / d) >= th)
Proof
  rw[H_def, D_def] >> REAL_ASM_ARITH_TAC
QED

Theorem H_below:
  !b d g th z. z <= b ==> (H b d g th z <=> 0 >= th)
Proof
  rw[H_def, D_def]
QED

Theorem gexp_mono:
  !g d x y. 0 < g /\ 0 < d /\ x <= y ==>
            g * exp (-y / d) <= g * exp (-x / d)
Proof
  rpt strip_tac >> simp[REAL_LE_LMUL, EXP_MONO_LE, negdiv_le]
QED

Theorem H_iff_pos:
  !th. 0 < th ==>
       !b d g z. H b d g th z <=> b < z /\ th <= g * exp (-(z - b) / d)
Proof
  rpt strip_tac >> REWRITE_TAC[H_def, D_def, real_ge] >>
  Cases_on `z <= b` >> ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC
QED

Theorem lin_ind:
  (!a1 a2:real. a1 * ind T + a2 * ind F = a1) /\
  (!a1 a2:real. a1 * ind F + a2 * ind T = a2) /\
  (!a1 a2:real. a1 * ind T + a2 * ind T = a1 + a2) /\
  (!a1 a2:real. a1 * ind F + a2 * ind F = 0)
Proof
  REWRITE_TAC[ind_def] >> REAL_ARITH_TAC
QED

Theorem N3:
  !b d g. 0 < b /\ 0 < d /\ 0 < g ==>
    !a1 a2 th.
      (!x1 x2. H b d g th (a1 * ind x1 + a2 * ind x2) <=> x1 <> x2) <=>
      a1 > b /\ a2 > b /\ g * exp (-(a1 + a2 - b) / d) < th /\
      th <= g * exp (-(max a1 a2 - b) / d)
Proof
  rpt gen_tac >> strip_tac >> rpt gen_tac >> REWRITE_TAC[real_gt] >> eq_tac
  >- (strip_tac >>
      `~H b d g th 0` by
         (first_x_assum (qspecl_then [`F`, `F`] mp_tac) >>
          REWRITE_TAC[lin_ind]) >>
      `0 < th` by
         (qpat_x_assum `~H _ _ _ _ 0` mp_tac >>
          ASM_SIMP_TAC bool_ss [H_zero, real_ge, REAL_NOT_LE]) >>
      `H b d g th a1` by
         (first_x_assum (qspecl_then [`T`, `F`] mp_tac) >>
          REWRITE_TAC[lin_ind]) >>
      `H b d g th a2` by
         (first_x_assum (qspecl_then [`F`, `T`] mp_tac) >>
          REWRITE_TAC[lin_ind]) >>
      `~H b d g th (a1 + a2)` by
         (first_x_assum (qspecl_then [`T`, `T`] mp_tac) >>
          REWRITE_TAC[lin_ind]) >>
      qpat_x_assum `!x1 x2. _` kall_tac >>
      qpat_assum `0 < th` (fn t =>
         RULE_ASSUM_TAC (REWRITE_RULE [MATCH_MP H_iff_pos t])) >>
      `b < a1 + a2` by REAL_ASM_ARITH_TAC >>
      `g * exp (-(a1 + a2 - b) / d) < th` by REAL_ASM_ARITH_TAC >>
      ASM_REWRITE_TAC[max_def] >> Cases_on `a1 <= a2` >> ASM_REWRITE_TAC[])
  >- (strip_tac >>
      `0 < g * exp (-(a1 + a2 - b) / d)` by
         (MATCH_MP_TAC REAL_LT_MUL >> ASM_REWRITE_TAC[EXP_POS_LT]) >>
      `0 < th` by REAL_ASM_ARITH_TAC >>
      `a1 <= max a1 a2 /\ a2 <= max a1 a2` by
         (REWRITE_TAC[max_def] >> Cases_on `a1 <= a2` >>
          ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC) >>
      `g * exp (-(max a1 a2 - b) / d) <= g * exp (-(a1 - b) / d)` by
         (MATCH_MP_TAC gexp_mono >> ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC) >>
      `g * exp (-(max a1 a2 - b) / d) <= g * exp (-(a2 - b) / d)` by
         (MATCH_MP_TAC gexp_mono >> ASM_REWRITE_TAC[] >> REAL_ASM_ARITH_TAC) >>
      `b < a1 + a2` by REAL_ASM_ARITH_TAC >>
      qpat_assum `0 < th` (fn t => REWRITE_TAC [MATCH_MP H_iff_pos t]) >>
      Cases >> Cases >> REWRITE_TAC[lin_ind] >> REAL_ASM_ARITH_TAC)
QED

Theorem N3n:
  !b d g. 0 < b /\ 0 < d /\ g <= 0 ==>
    ~?a1 a2 th. !x1 x2. H b d g th (a1 * ind x1 + a2 * ind x2) <=> x1 <> x2
Proof
  rpt strip_tac >>
  `~H b d g th 0` by
     (first_x_assum (qspecl_then [`F`, `F`] mp_tac) >> REWRITE_TAC[lin_ind]) >>
  `0 < th` by
     (qpat_x_assum `~H _ _ _ _ 0` mp_tac >>
      ASM_SIMP_TAC bool_ss [H_zero, real_ge, REAL_NOT_LE]) >>
  `H b d g th a1` by
     (first_x_assum (qspecl_then [`T`, `F`] mp_tac) >> REWRITE_TAC[lin_ind]) >>
  `0 <= -g * D b d a1` by
     (MATCH_MP_TAC REAL_LE_MUL >> REWRITE_TAC[D_nonneg] >> REAL_ASM_ARITH_TAC) >>
  qpat_x_assum `H _ _ _ _ a1` mp_tac >>
  REWRITE_TAC[H_def, real_ge] >>
  qpat_x_assum `0 <= -g * _` mp_tac >> REWRITE_TAC[REAL_MUL_LNEG] >>
  REAL_ASM_ARITH_TAC
QED

(* ------------------------------------------------------------------------- *)
(* N5, N6 . one gate: noise below 1/4, and not at 1/4.                       *)
(* ------------------------------------------------------------------------- *)

Theorem N5:
  !r. 0 <= r /\ r < 1 / 4 ==>
    !b1 b2 y. ball r b1 b2 y ==> (G (FST y + SND y - 1 / 2) <=> b1 <> b2)
Proof
  rpt strip_tac >> Cases_on `b1` >> Cases_on `b2` >>
  fs[ball_def, ind_def, G_def] >> REAL_ASM_ARITH_TAC
QED

Theorem N6:
  ~?w1 w2 c. !b1 b2 y. ball (1 / 4) b1 b2 y ==>
                       (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2)
Proof
  rpt strip_tac >>
  `!b1 b2 y1 y2. abs (y1 - ind b1) <= 1 / 4 /\ abs (y2 - ind b2) <= 1 / 4 ==>
                 (G (w1 * y1 + w2 * y2 + c) <=> b1 <> b2)` by
     (rpt strip_tac >>
      first_x_assum (qspecl_then [`b1`, `b2`, `(y1,y2)`] mp_tac) >>
      ASM_REWRITE_TAC[ball_def, pairTheory.FST, pairTheory.SND]) >>
  (* for the signs (s1, s2) of w1, w2: the two corners v + (s1, s2) and    *)
  (* v - (s1, s2) of each of the four balls, where w . y + c is largest    *)
  (* and smallest                                                          *)
  let fun inst (b1, b2, y1, y2) =
        first_assum (fn th =>
          let val t = SPECL [b1, b2, y1, y2] th
              val pre = prove (fst (dest_imp (concl t)),
                               REWRITE_TAC[ind_def] >> REAL_ARITH_TAC)
          in assume_tac (REWRITE_RULE [G_def] (MP t pre)) end)
      fun corners s1 s2 =
        List.concat (List.map (fn (b1, b2, v1, v2) =>
          [(b1, b2, mk_comb (mk_comb (``$+ :real -> real -> real``, v1), s1),
                    mk_comb (mk_comb (``$+ :real -> real -> real``, v2), s2)),
           (b1, b2, mk_comb (mk_comb (``$- :real -> real -> real``, v1), s1),
                    mk_comb (mk_comb (``$- :real -> real -> real``, v2), s2))])
          [(F, F, ``0:real``, ``0:real``), (T, F, ``1:real``, ``0:real``),
           (F, T, ``0:real``, ``1:real``), (T, T, ``1:real``, ``1:real``)])
      fun case_tac s1 s2 = MAP_EVERY inst (corners s1 s2)
      val p = ``1 / 4 : real`` and m = ``-(1 / 4) : real``
  in
    Cases_on `0 <= w1` >> Cases_on `0 <= w2` >| [
      case_tac p p, case_tac p m, case_tac m p, case_tac m m] >>
    qpat_x_assum `!b1 b2 y1 y2. _` kall_tac >>
    qpat_x_assum `!b1 b2 y. _` kall_tac >>
    REAL_ASM_ARITH_TAC
  end
QED

(* ------------------------------------------------------------------------- *)
(* N7 . three gates with restoration; N8 . 1/2 is the limit.                 *)
(* ------------------------------------------------------------------------- *)

Theorem q_restores:
  !r s x. 0 <= r /\ r < 1 / 2 /\ abs (s - ind x) <= r ==> (q s <=> x)
Proof
  rpt strip_tac >> Cases_on `x` >> fs[q_def, G_def, ind_def] >>
  REAL_ASM_ARITH_TAC
QED

Theorem G_xor:
  !x1 x2. G (ind x1 + ind x2 - 1 / 2) <=> x1 <> x2
Proof
  Cases >> Cases >> simp[G_def, ind_def]
QED

Theorem N7:
  !r. 0 <= r /\ r < 1 / 2 ==>
    !b1 b2 y. ball r b1 b2 y ==>
              (G (ind (q (FST y)) + ind (q (SND y)) - 1 / 2) <=> b1 <> b2)
Proof
  rpt gen_tac >> strip_tac >> rpt gen_tac >> REWRITE_TAC[ball_def] >>
  strip_tac >>
  `q (FST y) <=> b1` by
     (MATCH_MP_TAC q_restores >> qexists_tac `r` >> ASM_REWRITE_TAC[]) >>
  `q (SND y) <=> b2` by
     (MATCH_MP_TAC q_restores >> qexists_tac `r` >> ASM_REWRITE_TAC[]) >>
  ASM_REWRITE_TAC[G_xor]
QED

Theorem N8:
  !r. r >= 1 / 2 ==>
    ~?f:real # real -> bool. !b1 b2 y. ball r b1 b2 y ==> (f y <=> b1 <> b2)
Proof
  rpt strip_tac >>
  first_assum (qspecl_then [`F`, `F`, `(1 / 2, 0)`] mp_tac) >>
  first_x_assum (qspecl_then [`T`, `F`, `(1 / 2, 0)`] mp_tac) >>
  REWRITE_TAC[ball_def, ind_def, pairTheory.FST, pairTheory.SND] >>
  `abs (1 / 2 - 1) <= r /\ abs (1 / 2 - 0) <= r /\ abs (0 - 0) <= r` by
     (qpat_x_assum `r >= _` mp_tac >> REAL_ARITH_TAC) >>
  ASM_REWRITE_TAC[] >> metis_tac[]
QED

(* ------------------------------------------------------------------------- *)
(* N9 . parity trees.                                                        *)
(* ------------------------------------------------------------------------- *)

(* binary trees whose leaves name input positions *)
Datatype:
  ptree = Leaf num | Node ptree ptree
End

Definition leaves_def:
  (leaves (Leaf i) = [i]) /\
  (leaves (Node l r) = leaves l ++ leaves r)
End

(* internal nodes: the gates (h1, h2) |-> G(h1 + h2 - 1/2) *)
Definition nodes_def:
  (nodes (Leaf i) = 0n) /\
  (nodes (Node l r) = nodes l + nodes r + 1)
End

(* the tree on a Boolean input x *)
Definition teval_def:
  (teval (x:num -> bool) (Leaf i) = x i) /\
  (teval x (Node l r) = G (ind (teval x l) + ind (teval x r) - 1 / 2))
End

(* the XOR of the bits of x at a list of positions *)
Definition xorl_def:
  (xorl (x:num -> bool) [] = F) /\
  (xorl x (i::is) = (x i <> xorl x is))
End

(* the restored tree on a real input y: each leaf i read through q(y i) *)
Definition reval_def:
  (reval (y:num -> real) (Leaf i) = q (y i)) /\
  (reval y (Node l r) = G (ind (reval y l) + ind (reval y r) - 1 / 2))
End

(* gates of the restored tree: one restoration gate per leaf, one per node *)
Definition rgates_def:
  (rgates (Leaf i) = 1n) /\
  (rgates (Node l r) = rgates l + rgates r + 1)
End

Theorem xorl_append:
  !x l1 l2. xorl x (l1 ++ l2) <=> (xorl x l1 <> xorl x l2)
Proof
  gen_tac >> Induct >> simp[xorl_def] >> metis_tac[]
QED

Theorem leaves_nonempty:
  !t. 1 <= LENGTH (leaves t)
Proof
  Induct >> simp[leaves_def]
QED

Theorem N9a:
  !t x. teval x t <=> xorl x (leaves t)
Proof
  Induct >> simp[teval_def, leaves_def, xorl_def, xorl_append, G_xor]
QED

Theorem N9b:
  !t. nodes t = LENGTH (leaves t) - 1
Proof
  Induct >> simp[nodes_def, leaves_def] >>
  rpt strip_tac >> assume_tac (Q.SPEC `t` leaves_nonempty) >>
  assume_tac (Q.SPEC `t'` leaves_nonempty) >> simp[]
QED

Theorem N9c:
  !r. 0 <= r /\ r < 1 / 2 ==>
    !t x y. (!i. abs (y i - ind (x i)) <= r) ==>
            (reval y t <=> xorl x (leaves t))
Proof
  ntac 2 strip_tac >> Induct >>
  simp[reval_def, leaves_def, xorl_def, xorl_append, G_xor]
  >- metis_tac[q_restores] >>
  rpt strip_tac >> res_tac >> simp[G_xor]
QED

Theorem N9c_gates:
  !t. rgates t = 2 * LENGTH (leaves t) - 1
Proof
  Induct >> simp[rgates_def, leaves_def] >>
  rpt strip_tac >> assume_tac (Q.SPEC `t` leaves_nonempty) >>
  assume_tac (Q.SPEC `t'` leaves_nonempty) >> simp[]
QED
