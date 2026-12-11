import Neuron.Branch.Defs

/-!
# PREREG-3 Part B, items B1-B5: the branched dendritic unit

corpus/neuron-allen/PREREG-3.md (sealed in commit 398881ce), Part B, "The items". Reals throughout; definitions in
`Neuron/Branch/Defs.lean` and PREREG-2's `Neuron/Gate/Interval.lean`.
-/

noncomputable section

namespace Neuron.Branch

open Real Neuron.Gate

/-! ## B1 · one unit cannot compute 3-bit parity -/

/-- The separation lemma behind B1 (HAND-CALC-B §1, in the form used here): in an order-connected `J ⊆ ℝ`, two
points `x ≤ y` outside `J` whose sum is the sum of two points of `J` lie on opposite sides of `J`, so their distance
exceeds the distance of any two points of `J`; then `x − y = c − d` with `c, d ∈ J` is impossible. -/
theorem sep_le {J : Set ℝ} (hJ : J.OrdConnected) {a b c d x y : ℝ} (ha : a ∈ J) (hb : b ∈ J) (hc : c ∈ J)
    (hd : d ∈ J) (hx : x ∉ J) (hy : y ∉ J) (hs : x + y = a + b) (hdiff : x - y = c - d) (hxy : x ≤ y) :
    False := by
  have key : ∀ u v t, u ∈ J → v ∈ J → u ≤ t → t ≤ v → t ∈ J := fun u v t hu hv h1 h2 =>
    hJ.out hu hv ⟨h1, h2⟩
  have hxa : x < a := by
    by_contra h; replace h := not_lt.mp h; exact hx (key a b x ha hb h (by linarith))
  have hxb : x < b := by
    by_contra h; replace h := not_lt.mp h; exact hx (key b a x hb ha h (by linarith))
  have hya : a < y := by
    by_contra h; replace h := not_lt.mp h; exact hy (key b a y hb ha (by linarith) h)
  have hyb : b < y := by
    by_contra h; replace h := not_lt.mp h; exact hy (key a b y ha hb (by linarith) h)
  have hxc : x < c := by
    by_contra h; replace h := not_lt.mp h; exact hx (key c a x hc ha h hxa.le)
  have hyd : d < y := by
    by_contra h; replace h := not_lt.mp h; exact hy (key a d y ha hd hya.le h)
  linarith

theorem sep {J : Set ℝ} (hJ : J.OrdConnected) {a b c d x y : ℝ} (ha : a ∈ J) (hb : b ∈ J) (hc : c ∈ J)
    (hd : d ∈ J) (hx : x ∉ J) (hy : y ∉ J) (hs : x + y = a + b) (hdiff : x - y = c - d) : False := by
  rcases le_total x y with hxy | hyx
  · exact sep_le hJ ha hb hc hd hx hy hs hdiff hxy
  · exact sep_le hJ ha hb hd hc hy hx (by linarith) (by linarith) hyx

theorem sum3 (w : Fin 3 → ℝ) (c : ℝ) (a0 a1 a2 : Bool) :
    ∑ i, w i * ind (![a0, a1, a2] i) + c = w 0 * ind a0 + w 1 * ind a1 + w 2 * ind a2 + c := by
  simp [Fin.sum_univ_three]

/-- **B1 (a).** For every `w : Fin 3 → ℝ`, `c` and convex `J ⊆ ℝ`, some `x` has `¬ (Σᵢ wᵢ·ind(xᵢ) + c ∈ J ⇔ par x)`;
and the same with `¬ par x` in place of `par x`. -/
theorem B1a (w : Fin 3 → ℝ) (c : ℝ) (J : Set ℝ) (hJ : Convex ℝ J) :
    (∃ x : Fin 3 → Bool, ¬ ((∑ i, w i * ind (x i) + c ∈ J) ↔ par x = true)) ∧
    (∃ x : Fin 3 → Bool, ¬ ((∑ i, w i * ind (x i) + c ∈ J) ↔ ¬ par x = true)) := by
  have hO : J.OrdConnected := hJ.ordConnected
  constructor
  · by_contra hcon
    replace hcon : ∀ x : Fin 3 → Bool, _ := fun x => by_contra fun hx => hcon ⟨x, hx⟩
    have v := fun a0 a1 a2 => hcon ![a0, a1, a2]
    simp only [sum3] at v
    have o1 := (v true false false).mpr (by decide)
    have o2 := (v false true false).mpr (by decide)
    have o3 := (v false false true).mpr (by decide)
    have o4 := (v true true true).mpr (by decide)
    have e13 := mt (v true false true).mp (by decide)
    have e23 := mt (v false true true).mp (by decide)
    exact sep hO o3 o4 o1 o2 e13 e23 (by ring) (by ring)
  · by_contra hcon
    replace hcon : ∀ x : Fin 3 → Bool, _ := fun x => by_contra fun hx => hcon ⟨x, hx⟩
    have v := fun a0 a1 a2 => hcon ![a0, a1, a2]
    simp only [sum3] at v
    have e0 := (v false false false).mpr (by decide)
    have e12 := (v true true false).mpr (by decide)
    have e13 := (v true false true).mpr (by decide)
    have e23 := (v false true true).mpr (by decide)
    have o1 := mt (v true false false).mp (by decide)
    have o2 := mt (v false true false).mp (by decide)
    exact sep hO e0 e12 e13 e23 o1 o2 (by ring) (by ring)

/-- The firing set of one unit is order-connected when `g ≥ 0` ... -/
theorem fire_ordConnected {b d g θ : ℝ} (hd : 0 < d) (hg : 0 ≤ g) :
    {z : ℝ | g * D b d z ≥ θ}.OrdConnected := by
  refine ⟨fun z1 hz1 z2 hz2 t ht => ?_⟩
  simp only [Set.mem_ofPred_eq] at hz1 hz2 ⊢
  by_cases htb : t ≤ b
  · rw [D_of_le htb]; rw [D_of_le (le_trans ht.1 htb)] at hz1; exact hz1
  · have := D_anti hd (lt_of_not_ge htb) ht.2
    have := mul_le_mul_of_nonneg_left this hg
    linarith

/-- ... and its complement is order-connected when `g < 0`. -/
theorem nofire_ordConnected {b d g θ : ℝ} (hd : 0 < d) (hg : g < 0) :
    {z : ℝ | g * D b d z ≥ θ}ᶜ.OrdConnected := by
  refine ⟨fun z1 hz1 z2 hz2 t ht => ?_⟩
  simp only [Set.mem_compl_iff, Set.mem_ofPred_eq, not_le] at hz1 hz2 ⊢
  by_cases htb : t ≤ b
  · rw [D_of_le htb]; rw [D_of_le (le_trans ht.1 htb)] at hz1; exact hz1
  · have := D_anti hd (lt_of_not_ge htb) ht.2
    have := mul_le_mul_of_nonpos_left this hg.le
    linarith

theorem H_eq_ind_iff {b d g θ z : ℝ} {v : Bool} :
    H b d g θ z = ind v ↔ (g * D b d z ≥ θ ↔ v = true) := by
  cases v
  · rw [ind_false, H_eq_zero_iff]; simp
  · rw [ind_true, H_eq_one_iff]; simp

/-- **B1 (b).** For every `w : Fin 3 → ℝ`, `c, b, g, θ` and `d > 0`, some `x` has
`H_{b,d,g,θ}(Σᵢ wᵢ·ind(xᵢ) + c) ≠ ind(par x)`. -/
theorem B1b (w : Fin 3 → ℝ) (c b g θ d : ℝ) (hd : 0 < d) :
    ∃ x : Fin 3 → Bool, H b d g θ (∑ i, w i * ind (x i) + c) ≠ ind (par x) := by
  rcases le_or_gt 0 g with hg | hg
  · obtain ⟨x, hx⟩ := (B1a w c _ (fire_ordConnected (b := b) (θ := θ) hd hg).convex).1
    refine ⟨x, fun heq => hx ?_⟩
    exact H_eq_ind_iff.mp heq
  · obtain ⟨x, hx⟩ := (B1a w c _ (nofire_ordConnected (b := b) (θ := θ) hd hg).convex).2
    refine ⟨x, fun heq => hx ?_⟩
    rw [Set.mem_compl_iff, Set.mem_ofPred_eq]
    exact not_congr (H_eq_ind_iff.mp heq)

/-! ## B2 · one unit computes every function of one or two inputs, at the nominal point -/

/-- The B2(a) table, indexed by the truth table `(f(F,F), f(F,T), f(T,F), f(T,T))`; values `(w₁, w₂, c)`. -/
def B2table : Bool → Bool → Bool → Bool → ℝ × ℝ × ℝ
  | false, false, false, false => (0, 0, 0)
  | true, true, true, true => (0, 0, 43)
  | false, false, true, true => (43, 0, 0)
  | false, true, false, true => (0, 43, 0)
  | true, true, false, false => (-43, 0, 43)
  | true, false, true, false => (0, -43, 43)
  | false, false, false, true => (43, 43, -43)
  | false, true, true, false => (43, 43, 0)
  | true, false, false, true => (-43, 43, 43)
  | true, false, false, false => (-43, -43, 43)
  | false, false, true, false => (43, -43, 0)
  | false, true, false, false => (-43, 43, 0)
  | false, true, true, true => (3, 3, 38)
  | true, true, true, false => (-3, -3, 44)
  | true, false, true, true => (3, -3, 41)
  | true, true, false, true => (-3, 3, 41)

/-- **B2 (a).** For each of the 16 functions `f : Bool → Bool → Bool`, the unit
`x ↦ H_{39, 117/10, 1, 1/2}(w₁·ind x₁ + w₂·ind x₂ + c)` with `(w₁, w₂, c)` from the table computes `f`. -/
theorem B2a (f : Bool → Bool → Bool) (x₁ x₂ : Bool) :
    H 39 (117 / 10) 1 (1 / 2)
      ((B2table (f false false) (f false true) (f true false) (f true true)).1 * ind x₁ +
        (B2table (f false false) (f false true) (f true false) (f true true)).2.1 * ind x₂ +
        (B2table (f false false) (f false true) (f true false) (f true true)).2.2) = ind (f x₁ x₂) := by
  cases x₁ <;> cases x₂ <;>
  · cases h00 : f false false <;> cases h01 : f false true <;> cases h10 : f true false <;>
      cases h11 : f true true <;>
      · apply H_nom_eval
        norm_num [B2table, ind]

/-- The B2(b) table, indexed by `(f(F), f(T))`; values `(w, c)`. -/
def B2table1 : Bool → Bool → ℝ × ℝ
  | false, false => (0, 0)
  | true, true => (0, 43)
  | false, true => (43, 0)
  | true, false => (-43, 43)

/-- **B2 (b).** For each of the 4 functions `f : Bool → Bool`, `x ↦ H_{39, 117/10, 1, 1/2}(w·ind x + c)` with `(w, c)`
= `(0, 0)` (false), `(0, 43)` (true), `(43, 0)` (identity), `(−43, 43)` (negation) computes `f`. -/
theorem B2b (f : Bool → Bool) (x : Bool) :
    H 39 (117 / 10) 1 (1 / 2)
      ((B2table1 (f false) (f true)).1 * ind x + (B2table1 (f false) (f true)).2) = ind (f x) := by
  cases x <;>
  · cases h0 : f false <;> cases h1 : f true <;>
    · apply H_nom_eval
      norm_num [B2table1, ind]

/-! ## B3, B4 · branches compute parity -/

/-- The term of branch `k` (as a natural number) of the parity design when `s` inputs are true. -/
def term (s : ℕ) (k : ℕ) : ℝ := D 39 (117 / 10) (43 * (s : ℝ) + -86 * (k : ℝ))

theorem term_nonneg (s k : ℕ) : 0 ≤ term s k := D_nonneg _ _ _

/-- Odd `s = 2m + 1` with `m < B`: the branch sum is at least `1/2`. -/
theorem sum_odd (B m : ℕ) (hm : m < B) : ∑ k ∈ Finset.range B, term (2 * m + 1) k ≥ 1 / 2 := by
  have h1 : term (2 * m + 1) m ≥ 1 / 2 := by
    unfold term
    apply D_nom_ge <;> push_cast <;> linarith
  have := Finset.single_le_sum (f := term (2 * m + 1)) (fun k _ => term_nonneg _ k)
    (Finset.mem_range.mpr hm)
  linarith

/-- Even `s = 2m`: the branch sum is below `1/2`, for every number of branches. -/
theorem sum_even (B m : ℕ) : ∑ k ∈ Finset.range B, term (2 * m) k < 1 / 2 := by
  set a := exp (-(47 / (117 / 10)) : ℝ) with ha
  set r := exp (-(86 / (117 / 10)) : ℝ) with hr
  have ha4 : a < 1 / 4 := by
    rw [ha, exp_neg, inv_lt_comm₀ (exp_pos _) (by norm_num)]
    have := add_one_le_exp (47 / (117 / 10) : ℝ)
    norm_num at this ⊢; linarith
  have hr0 : 0 ≤ r := (exp_pos _).le
  have hr2 : r ≤ 1 / 2 := by
    rw [hr, exp_neg, inv_le_comm₀ (exp_pos _) (by norm_num)]
    have := add_one_le_exp (86 / (117 / 10) : ℝ)
    norm_num at this ⊢; linarith
  have hzero : ∀ k, m ≤ k → term (2 * m) k = 0 := by
    intro k hk
    unfold term
    apply D_of_le
    have : (m : ℝ) ≤ k := by exact_mod_cast hk
    push_cast; linarith
  have hterm : ∀ k, k < m → term (2 * m) k = a * r ^ (m - 1 - k) := by
    intro k hk
    unfold term
    rw [D_of_gt (by
      have : (k : ℝ) + 1 ≤ m := by exact_mod_cast hk
      push_cast; linarith)]
    rw [ha, hr, ← exp_nat_mul, ← exp_add]
    congr 1
    have : ((m - 1 - k : ℕ) : ℝ) = (m : ℝ) - 1 - k := by
      rw [Nat.cast_sub (by omega), Nat.cast_sub (by omega)]; push_cast; ring
    rw [this]; push_cast; ring
  have hsplit : ∑ k ∈ Finset.range B, term (2 * m) k ≤ ∑ k ∈ Finset.range m, term (2 * m) k := by
    rcases le_total B m with hBm | hmB
    · exact Finset.sum_le_sum_of_subset_of_nonneg (Finset.range_subset_range.mpr hBm)
        (fun k _ _ => term_nonneg _ k)
    · rw [← Finset.sum_range_add_sum_Ico _ hmB]
      have : ∑ k ∈ Finset.Ico m B, term (2 * m) k = 0 :=
        Finset.sum_eq_zero (fun k hk => hzero k (Finset.mem_Ico.mp hk).1)
      linarith
  have hgeom : ∑ k ∈ Finset.range m, term (2 * m) k = a * ∑ k ∈ Finset.range m, r ^ k := by
    rw [Finset.mul_sum, ← Finset.sum_range_reflect (fun k => a * r ^ k) m]
    apply Finset.sum_congr rfl
    intro k hk
    have hk' := Finset.mem_range.mp hk
    rw [hterm k hk']
  have hg2 : ∑ k ∈ Finset.range m, r ^ k ≤ 2 := by
    have := geom_sum_Ico_le_of_lt_one (m := 0) (n := m) hr0 (by linarith)
    rw [← Finset.range_eq_Ico] at this
    have h2 : r ^ 0 / (1 - r) ≤ 2 := by
      rw [pow_zero, div_le_iff₀ (by linarith)]; linarith
    linarith
  have ha0 : 0 ≤ a := (exp_pos _).le
  have : a * ∑ k ∈ Finset.range m, r ^ k ≤ a * 2 := mul_le_mul_of_nonneg_left hg2 ha0
  linarith

/-- The parity design with `B` branches, offsets `c_j = −86·j` (`j : Fin B` from 0), computes parity on
`n ≤ 2B` inputs. -/
theorem parity_core (B n : ℕ) (hn : n ≤ 2 * B) (c : Fin B → ℝ) (hc : ∀ j : Fin B, c j = -86 * ((j : ℕ) : ℝ))
    (x : Fin n → Bool) :
    branched (fun _ _ => (43 : ℝ)) c (fun _ => 39) (fun _ => 117 / 10) (fun _ => 1) (1 / 2) x = ind (par x) := by
  set s := (Finset.univ.filter (fun i => x i = true)).card with hs
  have hsn : s ≤ n := by
    rw [hs]; exact le_trans (Finset.card_filter_le _ _) (by simp)
  have hsum : ∀ j : Fin B, (∑ i, (fun (_ : Fin B) (_ : Fin n) => (43 : ℝ)) j i * ind (x i) + c j) =
      43 * (s : ℝ) + -86 * ((j : ℕ) : ℝ) := by
    intro j
    rw [hc j, ← Finset.mul_sum, sum_ind]
  have hS : (∑ j : Fin B, (fun _ => (1 : ℝ)) j * D ((fun _ => (39 : ℝ)) j) ((fun _ => (117 / 10 : ℝ)) j)
      (∑ i, (fun (_ : Fin B) (_ : Fin n) => (43 : ℝ)) j i * ind (x i) + c j)) =
      ∑ k ∈ Finset.range B, term s k := by
    rw [← Fin.sum_univ_eq_sum_range (term s) B]
    apply Finset.sum_congr rfl
    intro j _
    rw [hsum j, one_mul]
    rfl
  unfold branched par
  rw [hS, ← hs]
  rcases Nat.even_or_odd s with ⟨m, hm⟩ | ⟨m, hm⟩
  · have hev : ¬ Odd s := Nat.not_odd_iff_even.mpr ⟨m, hm⟩
    have h2 : s = 2 * m := by omega
    rw [h2] at hev ⊢
    have := sum_even B m
    have h' : ¬ (∑ k ∈ Finset.range B, term (2 * m) k ≥ 1 / 2) := not_le.mpr this
    simp only [h', ↓reduceIte]
    simp [hev]
  · have hod : Odd s := ⟨m, hm⟩
    rw [hm] at hod ⊢
    have := sum_odd B m (by omega)
    simp only [this, ↓reduceIte]
    simp [hod]

/-- **B3.** For `n ∈ {3, 4}`, the branched unit with `B = 2`, `w₁ = w₂ = (43, …, 43)`, `c₁ = 0`, `c₂ = −86`,
`b₁ = b₂ = 39`, `d₁ = d₂ = 117/10`, `g₁ = g₂ = 1`, `θ = 1/2` computes `par` on `{0,1}^n`. -/
theorem B3 (n : ℕ) (hn : n = 3 ∨ n = 4) (x : Fin n → Bool) :
    branched (B := 2) (fun _ _ => (43 : ℝ)) ![0, -86] (fun _ => 39) (fun _ => 117 / 10) (fun _ => 1) (1 / 2) x =
      ind (par x) := by
  apply parity_core 2 n (by omega)
  intro j
  fin_cases j <;> simp

/-- **B4.** For every `B ≥ 1` and every `n ≤ 2B`, the branched unit with `B` branches, branch `j ∈ {1, …, B}`
(`Fin` index `j − 1`) having `w_j = (43, …, 43)`, `c_j = −86·(j − 1)`, `b_j = 39`, `d_j = 117/10`, `g_j = 1`, and
`θ = 1/2`, computes `par` on `{0,1}^n`. -/
theorem B4 (B : ℕ) (_hB : 1 ≤ B) (n : ℕ) (hn : n ≤ 2 * B) (x : Fin n → Bool) :
    branched (B := B) (fun _ _ => (43 : ℝ)) (fun j => -86 * ((((j : ℕ) + 1 : ℕ) : ℝ) - 1)) (fun _ => 39)
      (fun _ => 117 / 10) (fun _ => 1) (1 / 2) x = ind (par x) := by
  apply parity_core B n hn
  intro j
  push_cast; ring

/-! ## B5 · the interval enclosure of a branch sum is sound; where it is not decisive -/

/-- **B5 (a).** For every branch and every real `x` with `lo ≤ x ≤ hi`: `zlo ≤ Σᵢ wᵢxᵢ + c ≤ zhi`. -/
theorem B5a {n : ℕ} (w : Fin n → ℝ) (c : ℝ) (lo hi x : Fin n → ℝ) (hlo : ∀ i, lo i ≤ x i)
    (hhi : ∀ i, x i ≤ hi i) :
    zlo w c lo hi ≤ ∑ i, w i * x i + c ∧ ∑ i, w i * x i + c ≤ zhi w c lo hi := by
  unfold zlo zhi
  constructor
  · have : ∑ i, (if 0 ≤ w i then w i * lo i else w i * hi i) ≤ ∑ i, w i * x i := by
      apply Finset.sum_le_sum
      intro i _
      split_ifs with hw
      · exact mul_le_mul_of_nonneg_left (hlo i) hw
      · exact mul_le_mul_of_nonpos_left (hhi i) (le_of_lt (not_le.mp hw))
    linarith
  · have : ∑ i, w i * x i ≤ ∑ i, (if 0 ≤ w i then w i * hi i else w i * lo i) := by
      apply Finset.sum_le_sum
      intro i _
      split_ifs with hw
      · exact mul_le_mul_of_nonneg_left (hhi i) hw
      · exact mul_le_mul_of_nonpos_left (hlo i) (le_of_lt (not_le.mp hw))
    linarith

/-- **B5 (b).** For every `b`, `d > 0`, `zlo ≤ zhi` and `z ∈ [zlo, zhi]`: `Dlo ≤ D_{b,d}(z) ≤ Dhi`. -/
theorem B5b (b d : ℝ) (hd : 0 < d) (zl zh : ℝ) (_hz : zl ≤ zh) (z : ℝ) (h1 : zl ≤ z) (h2 : z ≤ zh) :
    (Denc b d zl zh).1 ≤ D b d z ∧ D b d z ≤ (Denc b d zl zh).2 := by
  unfold Denc
  split_ifs with hzh hzl
  · rw [D_of_le (le_trans h2 hzh)]; simp
  · exact ⟨D_anti hd (lt_of_lt_of_le hzl h1) h2, D_anti hd hzl h1⟩
  · exact ⟨D_nonneg b d z, D_le_one hd⟩

theorem benc_sound {g Dv : ℝ} {e : ℝ × ℝ} (h : e.1 ≤ Dv ∧ Dv ≤ e.2) :
    (benc g e).1 ≤ g * Dv ∧ g * Dv ≤ (benc g e).2 := by
  unfold benc
  split_ifs with hg
  · exact ⟨mul_le_mul_of_nonneg_left h.1 hg, mul_le_mul_of_nonneg_left h.2 hg⟩
  · have hg' : g ≤ 0 := le_of_lt (not_le.mp hg)
    exact ⟨mul_le_mul_of_nonpos_left h.2 hg', mul_le_mul_of_nonpos_left h.1 hg'⟩

/-- **B5 (c).** For every real `x` in the box: `SLO ≤ Σ_j g_j·D_{b_j,d_j}(w_j·x + c_j) ≤ SHI`. -/
theorem B5c {n B : ℕ} (w : Fin B → Fin n → ℝ) (c b d g : Fin B → ℝ) (hd : ∀ j, 0 < d j)
    (lo hi : Fin n → ℝ) (_hbox : ∀ i, lo i ≤ hi i) (x : Fin n → ℝ) (hlo : ∀ i, lo i ≤ x i)
    (hhi : ∀ i, x i ≤ hi i) :
    SLO w c b d g lo hi ≤ soma w c b d g x ∧ soma w c b d g x ≤ SHI w c b d g lo hi := by
  have hj : ∀ j, (bencj w c b d g lo hi j).1 ≤ g j * D (b j) (d j) (∑ i, w j i * x i + c j) ∧
      g j * D (b j) (d j) (∑ i, w j i * x i + c j) ≤ (bencj w c b d g lo hi j).2 := by
    intro j
    obtain ⟨h1, h2⟩ := B5a (w j) (c j) lo hi x hlo hhi
    exact benc_sound (B5b (b j) (d j) (hd j) _ _ (le_trans h1 h2) _ h1 h2)
  unfold SLO SHI soma
  exact ⟨Finset.sum_le_sum (fun j _ => (hj j).1), Finset.sum_le_sum (fun j _ => (hj j).2)⟩

/-- **B5 (d).** If `θ ≤ SLO` the soma fires at every real `x` in the box; if `SHI < θ` it fires at none; and (c)
and (d) hold with `SLO`, `SHI` replaced by any `L ≤ SLO`, `U ≥ SHI`. -/
theorem B5d {n B : ℕ} (w : Fin B → Fin n → ℝ) (c b d g : Fin B → ℝ) (θ : ℝ) (hd : ∀ j, 0 < d j)
    (lo hi : Fin n → ℝ) (hbox : ∀ i, lo i ≤ hi i) :
    (θ ≤ SLO w c b d g lo hi →
        ∀ x : Fin n → ℝ, (∀ i, lo i ≤ x i) → (∀ i, x i ≤ hi i) → soma w c b d g x ≥ θ) ∧
    (SHI w c b d g lo hi < θ →
        ∀ x : Fin n → ℝ, (∀ i, lo i ≤ x i) → (∀ i, x i ≤ hi i) → ¬ soma w c b d g x ≥ θ) ∧
    (∀ L U : ℝ, L ≤ SLO w c b d g lo hi → SHI w c b d g lo hi ≤ U →
      (∀ x : Fin n → ℝ, (∀ i, lo i ≤ x i) → (∀ i, x i ≤ hi i) →
          L ≤ soma w c b d g x ∧ soma w c b d g x ≤ U) ∧
      (θ ≤ L → ∀ x : Fin n → ℝ, (∀ i, lo i ≤ x i) → (∀ i, x i ≤ hi i) → soma w c b d g x ≥ θ) ∧
      (U < θ → ∀ x : Fin n → ℝ, (∀ i, lo i ≤ x i) → (∀ i, x i ≤ hi i) → ¬ soma w c b d g x ≥ θ)) := by
  have hc := fun x hlo hhi => B5c w c b d g hd lo hi hbox x hlo hhi
  refine ⟨fun hθ x hlo hhi => ?_, fun hθ x hlo hhi => ?_, fun L U hL hU => ⟨fun x hlo hhi => ?_,
    fun hθ x hlo hhi => ?_, fun hθ x hlo hhi => ?_⟩⟩
  · have := (hc x hlo hhi).1; rw [ge_iff_le]; linarith
  · have := (hc x hlo hhi).2; rw [ge_iff_le, not_le]; linarith
  · have := hc x hlo hhi; exact ⟨by linarith, by linarith⟩
  · have := (hc x hlo hhi).1; rw [ge_iff_le]; linarith
  · have := (hc x hlo hhi).2; rw [ge_iff_le, not_le]; linarith

/-- The B5(e) example's parameters: `n = 1`, `B = 2`; branch 1 `w = 1`, `c = 0`, `b = −1`; branch 2 `w = −1`,
`c = 0`, `b = −2`; `d = 1` and `g = 1` on both. -/
def ew : Fin 2 → Fin 1 → ℝ := ![fun _ => 1, fun _ => -1]
def ec : Fin 2 → ℝ := ![0, 0]
def eb : Fin 2 → ℝ := ![-1, -2]
def ed : Fin 2 → ℝ := fun _ => 1
def eg : Fin 2 → ℝ := fun _ => 1

/-- **B5 (e).** The enclosure is not complete: for the example above, the box `[0, 1]` and `θ = 2/5`, the soma fires
at every `x ∈ [0, 1]`, yet `SLO < θ ≤ SHI`; here `SLO = 2e^{−2}` and `SHI = 2e^{−1}`. -/
theorem B5e :
    (∀ x : Fin 1 → ℝ, (∀ i, (fun _ => (0 : ℝ)) i ≤ x i) → (∀ i, x i ≤ (fun _ => (1 : ℝ)) i) →
      soma ew ec eb ed eg x ≥ 2 / 5) ∧
    SLO ew ec eb ed eg (fun _ => 0) (fun _ => 1) < 2 / 5 ∧
    2 / 5 ≤ SHI ew ec eb ed eg (fun _ => 0) (fun _ => 1) ∧
    SLO ew ec eb ed eg (fun _ => 0) (fun _ => 1) = 2 * exp (-2) ∧
    SHI ew ec eb ed eg (fun _ => 0) (fun _ => 1) = 2 * exp (-1) := by
  have he1 := exp_one_gt_d9
  have he2 := exp_one_lt_d9
  have hSLO : SLO ew ec eb ed eg (fun _ => 0) (fun _ => 1) = 2 * exp (-2) := by
    simp only [SLO, bencj, benc, Denc, zlo, zhi, ew, ec, eb, ed, eg, Fin.sum_univ_two, Fin.sum_univ_one]
    norm_num [D]
    ring_nf
  have hSHI : SHI ew ec eb ed eg (fun _ => 0) (fun _ => 1) = 2 * exp (-1) := by
    simp only [SHI, bencj, benc, Denc, zlo, zhi, ew, ec, eb, ed, eg, Fin.sum_univ_two, Fin.sum_univ_one]
    norm_num [D]
    ring_nf
  have hexp2 : exp (-2 : ℝ) < 1 / 5 := by
    rw [exp_neg, inv_lt_comm₀ (exp_pos _) (by norm_num)]
    have : exp (2 : ℝ) = exp 1 * exp 1 := by rw [← exp_add]; norm_num
    rw [this]; nlinarith
  have hexp1 : 1 / 5 ≤ exp (-1 : ℝ) := by
    rw [exp_neg, le_inv_comm₀ (by norm_num) (exp_pos _)]
    linarith
  refine ⟨fun x hlo hhi => ?_, by rw [hSLO]; linarith, by rw [hSHI]; linarith, hSLO, hSHI⟩
  have h0 : 0 ≤ x 0 := hlo 0
  have h1 : x 0 ≤ 1 := hhi 0
  simp only [soma, ew, ec, eb, ed, eg, Fin.sum_univ_two, Fin.sum_univ_one]
  norm_num
  rw [D_of_gt (by linarith), D_of_gt (by linarith)]
  set A := exp (-(x 0 - -1) / 1) with hA
  set B' := exp (-(-x 0 - -2) / 1)
  have hAB : A * B' = exp (-3) := by rw [hA, ← exp_add]; congr 1; ring
  have hexp3 : exp (-3 : ℝ) > 1 / 25 := by
    rw [exp_neg, gt_iff_lt, lt_inv_comm₀ (by norm_num) (exp_pos _)]
    have : exp (3 : ℝ) = exp 1 * exp 1 * exp 1 := by rw [← exp_add, ← exp_add]; norm_num
    rw [this]; nlinarith
  have hA0 : 0 < A := exp_pos _
  have hB0 : 0 < B' := exp_pos _
  nlinarith [sq_nonneg (A - B')]

end Neuron.Branch
