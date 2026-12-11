(* ========================================================================= *)
(* twogateTheory: corpus/neuron-allen/PREREG-5.md (sealed in commit         *)
(* 4b97f16c), items E1-E5, in HOL4 as the second kernel (rule D3): two     *)
(* gates for robust XOR, and a serial parity chain.                         *)
(*                                                                           *)
(* Written apart from the Lean proofs, from PREREG-5 and PREREG-2 alone.    *)
(* PREREG-2's objects are imported from ../net (netTheory), not edited:    *)
(* ind, the gate G (a predicate on the reals; its value 0 or 1 is ind (G t)),*)
(* q s = G (s - 1/2), the ball of radius r around a vertex of {0,1}^2, N6,  *)
(* and the restored tree's gate count rgates (N9c).                         *)
(*                                                                           *)
(* Readings (stated, not read in):                                          *)
(* - "= b1 xor b2" is (G (...) <=> b1 <> b2), as in PREREG-2's N5 and N7;   *)
(*   a gate's output feeds the next gate as ind (0 or 1).                   *)
(* - y in R^L is y : num -> real read at the indices 1 .. L (y1 .. yL);     *)
(*   b in {0,1}^L is b : num -> bool read at 1 .. L; nothing reads the      *)
(*   other indices, so quantifying over the functions is quantifying over  *)
(*   R^L and {0,1}^L. The closed ball of radius r around b is              *)
(*   !i. 1 <= i /\ i <= L ==> abs (y i - ind (b i)) <= r.                   *)
(* - The chain h_k is hc y k for 1 <= k <= L; hc y 0 = F is a value no item *)
(*   reads. The parity of b1 .. bk is par b k (F for k = 0).                *)
(* - The circuit convention: a gate is (a, w, c), raw-input weights a read *)
(*   at 1 .. n, earlier-gate weights w read at 0 .. (gates so far) - 1, and *)
(*   a bias c; it fires G (sum_i a i * y i + sum_j w j * ind h_j + c). A    *)
(*   circuit is a list of gates; its output is the last gate's. Gate count *)
(*   = LENGTH. Depth: a gate reads an earlier gate j when w j <> 0; a gate's *)
(*   depth is 1 + the largest depth among the gates it reads (0 if none);  *)
(*   the circuit's depth is the largest depth of its gates (the longest   *)
(*   chain of gates).                                                       *)
(* Written 2026-12-11 by Claude (the AI model). MIT.                         *)
(* ========================================================================= *)
Theory twogate
Ancestors
  arithmetic list rich_list real net
Libs
  realLib RealField

(* ------------------------------------------------------------------------- *)
(* The objects.                                                              *)
(* ------------------------------------------------------------------------- *)

(* the serial chain of E4: h1 = q(y1), h_k = G(h_{k-1} + y_k - 1/2) *)
Definition hc_def:
  (hc (y:num -> real) 0 <=> F) /\
  (hc y (SUC 0) <=> q (y 1)) /\
  (hc y (SUC (SUC k)) <=> G (ind (hc y (SUC k)) + y (SUC (SUC k)) - 1 / 2))
End

(* the parity of b1 .. bk *)
Definition par_def:
  (par (b:num -> bool) 0 <=> F) /\
  (par b (SUC k) <=> (par b k <> b (SUC k)))
End

(* the circuit convention: one gate (a, w, c) on raw inputs y (1 .. n) and *)
(* the earlier gates' outputs hs (0 .. LENGTH hs - 1)                       *)
Definition fire_def:
  fire n (y:num -> real) (hs:bool list) ((a:num -> real), (w:num -> real), (c:real)) <=>
    G (sum (1,n) (\i. a i * y i) + sum (0,LENGTH hs) (\j. w j * ind (EL j hs)) + c)
End

(* the outputs of every gate, in order *)
Definition outs_def:
  (outs n y hs [] = hs) /\
  (outs n y hs (g::gs) = outs n y (hs ++ [fire n y hs g]) gs)
End

(* the circuit's output: the last gate's *)
Definition cout_def:
  cout n y gs <=> LAST (outs n y [] gs)
End

(* the depth of every gate, in order *)
Definition deps_def:
  (deps (ds:num list) [] = ds) /\
  (deps ds (((a:num -> real), (w:num -> real), (c:real))::gs) =
     deps (ds ++ [1 + FOLDR MAX 0 (GENLIST (\j. if w j = 0 then 0 else EL j ds) (LENGTH ds))]) gs)
End

(* the circuit's depth: the longest chain of gates *)
Definition cdepth_def:
  cdepth gs = FOLDR MAX 0 (deps [] gs)
End

(* the chain of E4 as a circuit: gate 0 is h1 = G(y1 - 1/2); gate k + 1 is *)
(* h_{k+2} = G(y_{k+2} + h_{k+1} - 1/2), reading gate k                     *)
Definition chain_gate_def:
  (chain_gate 0 = ((\i:num. if i = 1 then (1:real) else 0), (\j:num. (0:real)), -(1 / 2):real)) /\
  (chain_gate (SUC k) = ((\i:num. if i = k + 2 then (1:real) else 0),
                         (\j:num. if j = k then (1:real) else 0), -(1 / 2):real))
End

Definition chainc_def:
  chainc L = GENLIST chain_gate L
End

(* ------------------------------------------------------------------------- *)
(* A gate after a restored bit: G(h + s - 1/2) is h xor x when s is within  *)
(* r < 1/2 of x.                                                            *)
(* ------------------------------------------------------------------------- *)

Theorem gate_step:
  !r h x s. 0 <= r /\ r < 1 / 2 /\ abs (s - ind x) <= r ==>
            (G (ind h + s - 1 / 2) <=> h <> x)
Proof
  rpt strip_tac >> Cases_on `h` >> Cases_on `x` >> fs[ind_def, G_def] >>
  REAL_ASM_ARITH_TAC
QED

(* ------------------------------------------------------------------------- *)
(* E1 . two gates, noise below 1/2.                                          *)
(* ------------------------------------------------------------------------- *)

Theorem E1:
  !r. 0 <= r /\ r < 1 / 2 ==>
    !b1 b2 y. ball r b1 b2 y ==> (G (ind (q (FST y)) + SND y - 1 / 2) <=> b1 <> b2)
Proof
  rpt gen_tac >> strip_tac >> rpt gen_tac >> REWRITE_TAC[ball_def] >> strip_tac >>
  `q (FST y) <=> b1` by
     (MATCH_MP_TAC q_restores >> qexists_tac `r` >> ASM_REWRITE_TAC[]) >>
  ASM_REWRITE_TAC[] >> MATCH_MP_TAC gate_step >> qexists_tac `r` >>
  ASM_REWRITE_TAC[]
QED

(* ------------------------------------------------------------------------- *)
(* E2 . one gate cannot, at any radius from 1/4 (from N6: the balls grow).  *)
(* ------------------------------------------------------------------------- *)

Theorem E2:
  !r. r >= 1 / 4 ==>
    ~?w1 w2 c. !b1 b2 y. ball r b1 b2 y ==> (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2)
Proof
  rpt strip_tac >>
  `?w1 w2 c. !b1 b2 y. ball (1 / 4) b1 b2 y ==>
                       (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2)`
     suffices_by REWRITE_TAC[N6] >>
  qexistsl_tac [`w1`, `w2`, `c`] >> rpt strip_tac >>
  first_x_assum MATCH_MP_TAC >> fs[ball_def, real_ge] >> REAL_ASM_ARITH_TAC
QED

(* ------------------------------------------------------------------------- *)
(* E3 . two is the least: E2 and E1 for 1/4 <= r < 1/2.                      *)
(* ------------------------------------------------------------------------- *)

Theorem E3:
  !r. 1 / 4 <= r /\ r < 1 / 2 ==>
    (~?w1 w2 c. !b1 b2 y. ball r b1 b2 y ==> (G (w1 * FST y + w2 * SND y + c) <=> b1 <> b2)) /\
    !b1 b2 y. ball r b1 b2 y ==> (G (ind (q (FST y)) + SND y - 1 / 2) <=> b1 <> b2)
Proof
  rpt gen_tac >> strip_tac >> conj_tac
  >- (qspec_then `r` mp_tac E2 >> impl_tac >- ASM_REWRITE_TAC[real_ge] >>
      REWRITE_TAC[])
  >- (qspec_then `r` mp_tac E1 >> impl_tac >- REAL_ASM_ARITH_TAC >>
      REWRITE_TAC[])
QED

(* ------------------------------------------------------------------------- *)
(* E4 . the serial parity chain.                                             *)
(* ------------------------------------------------------------------------- *)

Theorem E4a:
  !L. 1 <= L ==> !r. 0 <= r /\ r < 1 / 2 ==>
    !b y. (!i. 1 <= i /\ i <= L ==> abs (y i - ind (b i)) <= r) ==>
          !k. 1 <= k /\ k <= L ==> (hc y k <=> par b k)
Proof
  rpt gen_tac >> strip_tac >> rpt gen_tac >> strip_tac >> rpt gen_tac >>
  strip_tac >> Induct >- simp[] >> Cases_on `k`
  >- (ONCE_REWRITE_TAC[hc_def, par_def] >> REWRITE_TAC[par_def, GSYM ONE] >>
      strip_tac >>
      `abs (y 1 - ind (b 1)) <= r` by (qpat_x_assum `!i. _` irule >> fs[]) >>
      MATCH_MP_TAC q_restores >> qexists_tac `r` >> ASM_REWRITE_TAC[])
  >- (ONCE_REWRITE_TAC[hc_def, par_def] >> strip_tac >>
      `hc y (SUC n) <=> par b (SUC n)` by (first_x_assum MATCH_MP_TAC >> fs[]) >>
      ASM_REWRITE_TAC[] >> MATCH_MP_TAC gate_step >> qexists_tac `r` >>
      ASM_REWRITE_TAC[] >> qpat_x_assum `!i. _` irule >> fs[])
QED

Theorem E4b:
  !L. 1 <= L ==> !r. 0 <= r /\ r < 1 / 2 ==>
    !b y. (!i. 1 <= i /\ i <= L ==> abs (y i - ind (b i)) <= r) ==>
          (hc y L <=> par b L)
Proof
  rpt gen_tac >> strip_tac >> rpt gen_tac >> strip_tac >> rpt gen_tac >>
  strip_tac >>
  qspec_then `L` mp_tac E4a >> impl_tac >- ASM_REWRITE_TAC[] >>
  disch_then (qspec_then `r` mp_tac) >> impl_tac >- ASM_REWRITE_TAC[] >>
  disch_then (qspecl_then [`b`, `y`] mp_tac) >> impl_tac >- ASM_REWRITE_TAC[] >>
  disch_then (qspec_then `L` mp_tac) >> ASM_REWRITE_TAC[LESS_EQ_REFL]
QED

(* ------------------------------------------------------------------------- *)
(* The circuit convention: lemmas.                                           *)
(* ------------------------------------------------------------------------- *)

Theorem outs_append:
  !n y gs hs gs'. outs n y hs (gs ++ gs') = outs n y (outs n y hs gs) gs'
Proof
  ntac 2 gen_tac >> Induct >> simp[outs_def]
QED

Theorem deps_append:
  !gs ds gs'. deps ds (gs ++ gs') = deps (deps ds gs) gs'
Proof
  Induct >- simp[deps_def] >> rpt gen_tac >> PairCases_on `h` >>
  simp[deps_def]
QED

Theorem sum_pick:
  !n p m (f:num -> real).
    sum (p,n) (\i. (if i = m then 1 else 0) * f i) =
    if p <= m /\ m < p + n then f m else 0
Proof
  Induct >> rw[sum] >> fs[] >> rw[] >> fs[]
QED

Theorem chainc_SUC:
  !L. chainc (SUC L) = chainc L ++ [chain_gate L]
Proof
  simp[chainc_def, GENLIST, SNOC_APPEND]
QED

Theorem outs_chain:
  !n y L. L <= n ==> outs n y [] (chainc L) = GENLIST (\k. hc y (SUC k)) L
Proof
  ntac 2 gen_tac >> Induct >- simp[chainc_def, outs_def] >>
  strip_tac >> `L <= n` by simp[] >> res_tac >>
  ASM_REWRITE_TAC[chainc_SUC, outs_append, outs_def, GENLIST, SNOC_APPEND] >>
  AP_TERM_TAC >> REWRITE_TAC[CONS_11] >> BETA_TAC >> Cases_on `L`
  >- (REWRITE_TAC[chain_gate_def, fire_def, hc_def, q_def, LENGTH_GENLIST, sum] >>
      BETA_TAC >> REWRITE_TAC[sum_pick] >>
      `(1:num) <= 1 /\ 1 < 1 + n` by simp[] >> ASM_REWRITE_TAC[] >>
      AP_TERM_TAC >> REAL_ARITH_TAC)
  >- (REWRITE_TAC[chain_gate_def, fire_def, LENGTH_GENLIST] >>
      ONCE_REWRITE_TAC[hc_def] >> BETA_TAC >>
      Ho_Rewrite.REWRITE_TAC[sum_pick] >> BETA_TAC >>
      `1 <= n' + 2 /\ n' + 2 < 1 + n /\ 0 <= n' /\ n' < 0 + SUC n' /\
       n' + 2 = SUC (SUC n')` by simp[] >>
      ASM_REWRITE_TAC[] >> simp[EL_GENLIST] >> AP_TERM_TAC >> REAL_ARITH_TAC)
QED

Theorem foldr_max_le:
  !l m. EVERY (\x. x <= m) l ==> FOLDR MAX 0 l <= m
Proof
  Induct >> simp[MAX_DEF] >> rw[]
QED

Theorem foldr_max:
  !l m. MEM m l /\ EVERY (\x. x <= m) l ==> FOLDR MAX 0 l = m
Proof
  Induct >> simp[] >> rpt strip_tac >> fs[]
  >- (qpat_x_assum `m = h` SUBST_ALL_TAC >>
      `FOLDR MAX 0 l <= h` by (MATCH_MP_TAC foldr_max_le >> ASM_REWRITE_TAC[]) >>
      simp[MAX_DEF])
  >- (res_tac >> simp[MAX_DEF])
QED

Theorem deps_chain:
  !L. deps [] (chainc L) = GENLIST SUC L
Proof
  Induct >- simp[chainc_def, deps_def] >>
  ASM_REWRITE_TAC[chainc_SUC, deps_append] >>
  REWRITE_TAC[GENLIST, SNOC_APPEND] >> Cases_on `L`
  >- simp[chain_gate_def, deps_def]
  >- (simp[chain_gate_def, deps_def] >>
      `!j. ((if j = n then (1:real) else 0) = 0) <=> j <> n` by rw[] >>
      ASM_REWRITE_TAC[] >>
      `FOLDR MAX 0 (GENLIST (\j. if j <> n then 0 else EL j (GENLIST SUC (SUC n)))
                            (SUC n)) = SUC n` suffices_by simp[] >>
      irule foldr_max >> simp[MEM_GENLIST, EVERY_GENLIST] >> rw[EL_GENLIST] >>
      qexists_tac `n` >> simp[])
QED

Theorem cdepth_chain:
  !L. 1 <= L ==> cdepth (chainc L) = L
Proof
  rpt strip_tac >> REWRITE_TAC[cdepth_def, deps_chain] >> irule foldr_max >>
  simp[MEM_GENLIST, EVERY_GENLIST] >> qexists_tac `L - 1` >> simp[]
QED

Theorem cout_chain:
  !L y. 1 <= L ==> (cout L y (chainc L) <=> hc y L)
Proof
  rpt strip_tac >> REWRITE_TAC[cout_def] >> simp[outs_chain] >>
  Cases_on `L` >- fs[] >> REWRITE_TAC[GENLIST, LAST_SNOC] >> BETA_TAC >>
  REWRITE_TAC[]
QED

(* ------------------------------------------------------------------------- *)
(* E5 . its size.                                                            *)
(* ------------------------------------------------------------------------- *)

Theorem E5:
  (!L. 1 <= L ==>
       LENGTH (chainc L) = L /\ cdepth (chainc L) = L /\
       (!y k. 1 <= k /\ k <= L ==> (EL (k - 1) (outs L y [] (chainc L)) <=> hc y k)) /\
       !y. cout L y (chainc L) <=> hc y L) /\
  (!t L. LENGTH (leaves t) = L ==> rgates t = 2 * L - 1) /\
  !L:num. 2 <= L ==> L < 2 * L - 1
Proof
  rpt conj_tac
  >- (rpt strip_tac
      >- simp[chainc_def]
      >- simp[cdepth_chain]
      >- (simp[outs_chain, EL_GENLIST] >> `SUC (k - 1) = k` by simp[] >> simp[])
      >- simp[cout_chain])
  >- (rpt strip_tac >> rw[N9c_gates])
  >- simp[]
QED

(* ------------------------------------------------------------------------- *)
(* E3 read through the circuit convention (beyond the item as stated): no  *)
(* circuit of one gate computes XOR on the balls of radius r, and the       *)
(* circuit of E1 (the chain at L = 2) has two gates, depth 2, and does.     *)
(* ------------------------------------------------------------------------- *)

Theorem cout_one_gate:
  !a w c y. cout 2 y [(a,w,c)] <=> G (a 1 * y 1 + a 2 * y 2 + c)
Proof
  simp[cout_def, outs_def, fire_def, SUM_2, sum]
QED

Theorem E3_circuit:
  !r. 1 / 4 <= r /\ r < 1 / 2 ==>
    (!g. ~!b y. (!i. 1 <= i /\ i <= 2 ==> abs (y i - ind (b i)) <= r) ==>
                (cout 2 y [g] <=> b 1 <> b 2)) /\
    LENGTH (chainc 2) = 2 /\ cdepth (chainc 2) = 2 /\
    (!y. cout 2 y (chainc 2) <=> G (ind (q (y 1)) + y 2 - 1 / 2)) /\
    !b y. (!i. 1 <= i /\ i <= 2 ==> abs (y i - ind (b i)) <= r) ==>
          (cout 2 y (chainc 2) <=> b 1 <> b 2)
Proof
  rpt gen_tac >> strip_tac >> rpt conj_tac
  >- (gen_tac >> PairCases_on `g` >> strip_tac >>
      qspec_then `r` mp_tac E2 >> impl_tac >- ASM_REWRITE_TAC[real_ge] >>
      REWRITE_TAC[] >> qexistsl_tac [`g0 1`, `g0 2`, `g2`] >> rpt strip_tac >>
      qpat_x_assum `!b y. _`
        (qspecl_then [`\i. if i = 1 then b1 else b2`,
                      `\i. if i = 1 then FST y else SND y`] mp_tac) >>
      impl_tac >- (rw[] >> fs[ball_def]) >>
      simp[cout_one_gate])
  >- simp[chainc_def]
  >- simp[cdepth_chain]
  >- (gen_tac >> simp[cout_chain] >> REWRITE_TAC[TWO, ONE, hc_def])
  >- (rpt strip_tac >> simp[cout_chain] >>
      qspec_then `2` mp_tac E4b >> impl_tac >- simp[] >>
      disch_then (qspec_then `r` mp_tac) >> impl_tac >- REAL_ASM_ARITH_TAC >>
      disch_then (qspecl_then [`b`, `y`] mp_tac) >> impl_tac >- ASM_REWRITE_TAC[] >>
      disch_then SUBST1_TAC >> REWRITE_TAC[TWO, ONE, par_def] >> simp[])
QED
