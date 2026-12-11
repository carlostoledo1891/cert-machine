import Neuron.Branch.Items

/-!
# Red controls of PREREG-3 Part B (rule I9), Lean side: RB1-RB8

corpus/neuron-allen/PREREG-3.md, "Red controls of Part B". "Fires": the false variant fails to build with the true
item's proof (the item's script, run on the variant inside `fail_if_success`, fails, so this file builds only if it
fails), and its negation is proved at the stated witness. Numeric witnesses at the nominal point
(`b = 39`, `d = 117/10`, `g = 1`, `θ = 1/2`) unless stated.

RB9 (a `sorry` is refused by the axiom checker) is `Neuron/Branch/Red/Sorry.lean` with check3/run3.sh; RB10 (a
tampered export is refused by nanoda and con-leche) is check3/tamper3.py with run3.sh.
-/

-- Inside `fail_if_success` the item's script stops at its first failing step; the steps after it are never run,
-- which this linter would report (and the library's warningAsError would turn into a build error).
set_option linter.unreachableTactic false

noncomputable section

namespace Neuron.Branch.Red

open Real Neuron.Gate Neuron.Branch

theorem par2 : ∀ a b : Bool, par ![a, b] = xor a b := by decide
theorem par3 : ∀ a b c : Bool, par ![a, b, c] = xor (xor a b) c := by decide

theorem fun2 (x : Fin 2 → Bool) : x = ![x 0, x 1] := by
  ext i; fin_cases i <;> rfl
theorem fun3 (x : Fin 3 → Bool) : x = ![x 0, x 1, x 2] := by
  ext i; fin_cases i <;> rfl

/-! ## RB1 · B1 one size down is false -/

/-- RB1: "no unit computes 2-bit parity" (B1(b) at `Fin 2`). -/
def RB1Variant : Prop :=
  ∀ (w : Fin 2 → ℝ) (c b g θ d : ℝ), 0 < d →
    ∃ x : Fin 2 → Bool, H b d g θ (∑ i, w i * ind (x i) + c) ≠ ind (par x)

theorem RB1_script_fails : True := by
  fail_if_success
    have _h : RB1Variant := by
      intro w c b g θ d hd
      rcases le_or_gt 0 g with hg | hg
      · obtain ⟨x, hx⟩ := (B1a w c _ (fire_ordConnected (b := b) (θ := θ) hd hg).convex).1
        refine ⟨x, fun heq => hx ?_⟩
        exact H_eq_ind_iff.mp heq
      · obtain ⟨x, hx⟩ := (B1a w c _ (nofire_ordConnected (b := b) (θ := θ) hd hg).convex).2
        refine ⟨x, fun heq => hx ?_⟩
        rw [Set.mem_compl_iff, Set.mem_ofPred_eq]
        exact not_congr (H_eq_ind_iff.mp heq)
  trivial

/-- RB1 fired: `w = (43, 43)`, `c = 0` computes XOR at the nominal point (`z = 0, 43, 43, 86`). -/
theorem RB1_false : ¬ RB1Variant := by
  intro hv
  obtain ⟨x, hx⟩ := hv ![43, 43] 0 39 1 (1 / 2) (117 / 10) (by norm_num)
  apply hx
  rw [fun2 x]
  generalize x 0 = a, x 1 = b
  cases a <;> cases b <;>
  · rw [par2]
    apply H_nom_eval
    norm_num [Fin.sum_univ_two]

/-! ## RB2 · B1(a) without convexity is false -/

/-- RB2: B1(a) (its first half) without the convexity hypothesis. -/
def RB2Variant : Prop :=
  ∀ (w : Fin 3 → ℝ) (c : ℝ) (J : Set ℝ),
    ∃ x : Fin 3 → Bool, ¬ ((∑ i, w i * ind (x i) + c ∈ J) ↔ par x = true)

theorem RB2_script_fails : True := by
  fail_if_success
    have _h : RB2Variant := by
      intro w c J
      have hO : J.OrdConnected := hJ.ordConnected
      by_contra hcon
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
  trivial

/-- RB2 fired: with `J = {1, 3}`, `w = (1, 1, 1)`, `c = 0`: `ℓ(x) ∈ J ⇔ par x` for all `x`. -/
theorem RB2_false : ¬ RB2Variant := by
  intro hv
  obtain ⟨x, hx⟩ := hv ![1, 1, 1] 0 {1, 3}
  apply hx
  rw [fun3 x]
  generalize x 0 = a, x 1 = b, x 2 = c
  cases a <;> cases b <;> cases c <;>
  · rw [par3]
    norm_num [Fin.sum_univ_three]

/-! ## RB3 · a wrong table entry -/

/-- The B2(a) table with OR (`0111`) given `(3, 3, 44)` in place of `(3, 3, 38)`. -/
def B2tableRB3 : Bool → Bool → Bool → Bool → ℝ × ℝ × ℝ
  | false, true, true, true => (3, 3, 44)
  | a, b, c, d => B2table a b c d

def RB3Variant : Prop :=
  ∀ (f : Bool → Bool → Bool) (x₁ x₂ : Bool),
    H 39 (117 / 10) 1 (1 / 2)
      ((B2tableRB3 (f false false) (f false true) (f true false) (f true true)).1 * ind x₁ +
        (B2tableRB3 (f false false) (f false true) (f true false) (f true true)).2.1 * ind x₂ +
        (B2tableRB3 (f false false) (f false true) (f true false) (f true true)).2.2) = ind (f x₁ x₂)

theorem RB3_script_fails : True := by
  fail_if_success
    have _h : RB3Variant := by
      intro f x₁ x₂
      cases x₁ <;> cases x₂ <;>
      · cases h00 : f false false <;> cases h01 : f false true <;> cases h10 : f true false <;>
          cases h11 : f true true <;>
          · apply H_nom_eval
            norm_num [B2tableRB3, B2table, ind]
  trivial

/-- RB3 fired: OR at `(T, T)` gives `z = 50`, `D(50) = e^{−11/11.7} < 1/2`, but OR is true. -/
theorem RB3_false : ¬ RB3Variant := by
  intro hv
  have key : ∀ z : ℝ, H 39 (117 / 10) 1 (1 / 2) z = 1 → 50 ≤ z → False := fun z h hz => by
    rw [H_nom_eval z false (Or.inr hz)] at h; simp [ind] at h
  have := hv (fun a b => a || b) true true
  exact key _ (this.trans (by simp [ind])) (by norm_num [B2tableRB3, ind])

/-! ## RB4 · B4 one bit further is false -/

def RB4Variant : Prop :=
  ∀ (B : ℕ), 1 ≤ B → ∀ (n : ℕ), n ≤ 2 * B + 1 → ∀ (x : Fin n → Bool),
    branched (B := B) (fun _ _ => (43 : ℝ)) (fun j => -86 * ((((j : ℕ) + 1 : ℕ) : ℝ) - 1)) (fun _ => 39)
      (fun _ => 117 / 10) (fun _ => 1) (1 / 2) x = ind (par x)

theorem RB4_script_fails : True := by
  fail_if_success
    have _h : RB4Variant := by
      intro B _hB n hn x
      apply parity_core B n hn
      intro j
      push_cast; ring
  trivial

/-- RB4 fired: `B = 1`, `n = 3`, `x = (T, T, T)`: `z = 129`, `D = e^{−90/11.7} < 1/2`, parity true. -/
theorem RB4_false : ¬ RB4Variant := by
  intro hv
  have h := hv 1 le_rfl 3 (by norm_num) ![true, true, true]
  have hp : par ![true, true, true] = true := by decide
  rw [hp, ind_true] at h
  unfold branched at h
  have hlt := D_nom_lt (z := 129) (by norm_num)
  have hs : (∑ j : Fin 1, (fun _ => (1 : ℝ)) j * D ((fun _ => (39 : ℝ)) j) ((fun _ => (117 / 10 : ℝ)) j)
      (∑ i, (fun (_ : Fin 1) (_ : Fin 3) => (43 : ℝ)) j i * ind (![true, true, true] i) +
        -86 * ((((j : ℕ) + 1 : ℕ) : ℝ) - 1))) = D 39 (117 / 10) 129 := by
    simp [Fin.sum_univ_three]; norm_num
  rw [hs] at h
  have : ¬ (D 39 (117 / 10) 129 ≥ 1 / 2) := not_le.mpr hlt
  simp only [this, ↓reduceIte] at h
  norm_num at h

/-! ## RB5 · the offset 43 instead of 86 -/

def RB5Variant : Prop :=
  ∀ (n : ℕ), (n = 3 ∨ n = 4) → ∀ (x : Fin n → Bool),
    branched (B := 2) (fun _ _ => (43 : ℝ)) ![0, -43] (fun _ => 39) (fun _ => 117 / 10) (fun _ => 1) (1 / 2) x =
      ind (par x)

theorem RB5_script_fails : True := by
  fail_if_success
    have _h : RB5Variant := by
      intro n hn x
      apply parity_core 2 n (by omega)
      intro j
      fin_cases j <;> simp
  trivial

/-- RB5 fired: `n = 3`, `x = (T, T, F)`: branch 2 sees `z = 43`, the soma fires, parity false. -/
theorem RB5_false : ¬ RB5Variant := by
  intro hv
  have h := hv 3 (Or.inl rfl) ![true, true, false]
  have hp : par ![true, true, false] = false := by decide
  rw [hp, ind_false] at h
  unfold branched at h
  have hs : (∑ j : Fin 2, (fun _ => (1 : ℝ)) j * D ((fun _ => (39 : ℝ)) j) ((fun _ => (117 / 10 : ℝ)) j)
      (∑ i, (fun (_ : Fin 2) (_ : Fin 3) => (43 : ℝ)) j i * ind (![true, true, false] i) +
        (![0, -43] : Fin 2 → ℝ) j)) = D 39 (117 / 10) 86 + D 39 (117 / 10) 43 := by
    simp [Fin.sum_univ_two, Fin.sum_univ_three]; norm_num
  rw [hs] at h
  have h43 := D_nom_ge (z := 43) (by norm_num) (by norm_num)
  have h86 := D_nonneg 39 (117 / 10) 86
  have : D 39 (117 / 10) 86 + D 39 (117 / 10) 43 ≥ 1 / 2 := by linarith
  simp only [this, ↓reduceIte] at h
  norm_num at h

/-! ## RB6 · `D` treated as decreasing everywhere -/

/-- The naive D enclosure: `(D(zhi), D(zlo))` in every case. -/
def DencBad (b d zl zh : ℝ) : ℝ × ℝ := (D b d zh, D b d zl)

def RB6Variant : Prop :=
  ∀ (b d : ℝ), 0 < d → ∀ (zl zh : ℝ), zl ≤ zh → ∀ (z : ℝ), zl ≤ z → z ≤ zh →
    (DencBad b d zl zh).1 ≤ D b d z ∧ D b d z ≤ (DencBad b d zl zh).2

theorem RB6_script_fails : True := by
  fail_if_success
    have _h : RB6Variant := by
      intro b d hd zl zh _hz z h1 h2
      unfold Denc
      split_ifs with hzh hzl
      · rw [D_of_le (le_trans h2 hzh)]; simp
      · exact ⟨D_anti hd (lt_of_lt_of_le hzl h1) h2, D_anti hd hzl h1⟩
      · exact ⟨D_nonneg b d z, D_le_one hd⟩
  trivial

/-- RB6 fired: `b = 0`, `d = 1`, `[zlo, zhi] = [−1, 1]`, `z = 1/2`: the upper bound is `D(−1) = 0 < e^{−1/2}`. -/
theorem RB6_false : ¬ RB6Variant := by
  intro hv
  have h := (hv 0 1 one_pos (-1) 1 (by norm_num) (1 / 2) (by norm_num) (by norm_num)).2
  unfold DencBad at h
  rw [D_of_le (by norm_num : (-1 : ℝ) ≤ 0), D_of_gt (by norm_num : (0 : ℝ) < 1 / 2)] at h
  linarith [exp_pos (-(1 / 2 - 0) / 1 : ℝ)]

/-! ## RB7 · no sign split -/

def RB7Variant : Prop :=
  ∀ (n : ℕ) (w : Fin n → ℝ) (c : ℝ) (lo hi x : Fin n → ℝ), (∀ i, lo i ≤ x i) → (∀ i, x i ≤ hi i) →
    (∑ i, w i * lo i + c ≤ ∑ i, w i * x i + c ∧ ∑ i, w i * x i + c ≤ ∑ i, w i * hi i + c)

theorem RB7_script_fails : True := by
  fail_if_success
    have _h : RB7Variant := by
      intro n w c lo hi x hlo hhi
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
  trivial

/-- RB7 fired: `n = 1`, `w = −1`, `c = 0`, box `[0, 1]`, `x = 0`: `0 > −1`. -/
theorem RB7_false : ¬ RB7Variant := by
  intro hv
  have h := (hv 1 (fun _ => -1) 0 (fun _ => 0) (fun _ => 1) (fun _ => 0) (fun _ => le_rfl)
    (fun _ => by norm_num)).2
  norm_num at h

/-! ## RB8 · the wrong strictness in the decision -/

/-- B5(d) with "`SHI ≤ θ` decides 0" in place of "`SHI < θ`". -/
def RB8Variant : Prop :=
  ∀ (n B : ℕ) (w : Fin B → Fin n → ℝ) (c b d g : Fin B → ℝ) (θ : ℝ), (∀ j, 0 < d j) →
    ∀ (lo hi : Fin n → ℝ), (∀ i, lo i ≤ hi i) →
    (θ ≤ SLO w c b d g lo hi →
        ∀ x : Fin n → ℝ, (∀ i, lo i ≤ x i) → (∀ i, x i ≤ hi i) → soma w c b d g x ≥ θ) ∧
    (SHI w c b d g lo hi ≤ θ →
        ∀ x : Fin n → ℝ, (∀ i, lo i ≤ x i) → (∀ i, x i ≤ hi i) → ¬ soma w c b d g x ≥ θ) ∧
    (∀ L U : ℝ, L ≤ SLO w c b d g lo hi → SHI w c b d g lo hi ≤ U →
      (∀ x : Fin n → ℝ, (∀ i, lo i ≤ x i) → (∀ i, x i ≤ hi i) →
          L ≤ soma w c b d g x ∧ soma w c b d g x ≤ U) ∧
      (θ ≤ L → ∀ x : Fin n → ℝ, (∀ i, lo i ≤ x i) → (∀ i, x i ≤ hi i) → soma w c b d g x ≥ θ) ∧
      (U < θ → ∀ x : Fin n → ℝ, (∀ i, lo i ≤ x i) → (∀ i, x i ≤ hi i) → ¬ soma w c b d g x ≥ θ))

theorem RB8_script_fails : True := by
  fail_if_success
    have _h : RB8Variant := by
      intro n B w c b d g θ hd lo hi hbox
      have hc := fun x hlo hhi => B5c w c b d g hd lo hi hbox x hlo hhi
      refine ⟨fun hθ x hlo hhi => ?_, fun hθ x hlo hhi => ?_, fun L U hL hU => ⟨fun x hlo hhi => ?_,
        fun hθ x hlo hhi => ?_, fun hθ x hlo hhi => ?_⟩⟩
      · have := (hc x hlo hhi).1; rw [ge_iff_le]; linarith
      · have := (hc x hlo hhi).2; rw [ge_iff_le, not_le]; linarith
      · have := hc x hlo hhi; exact ⟨by linarith, by linarith⟩
      · have := (hc x hlo hhi).1; rw [ge_iff_le]; linarith
      · have := (hc x hlo hhi).2; rw [ge_iff_le, not_le]; linarith
  trivial

/-- RB8 fired: one branch, `w = 0`, `c = 0`, `b = 0`, `d = 1`, `g = 1`, `θ = 0`, box `[0, 1]`: `SHI = 0 ≤ 0`, but the
soma fires (`0 ≥ 0`). -/
theorem RB8_false : ¬ RB8Variant := by
  intro hv
  have h := (hv 1 1 (fun _ _ => 0) (fun _ => 0) (fun _ => 0) (fun _ => 1) (fun _ => 1) 0 (fun _ => one_pos)
    (fun _ => 0) (fun _ => 1) (fun _ => by norm_num)).2.1
  have hSHI : SHI (fun (_ : Fin 1) (_ : Fin 1) => (0 : ℝ)) (fun _ => 0) (fun _ => 0) (fun _ => 1) (fun _ => 1)
      (fun _ => 0) (fun _ => 1) = 0 := by
    simp [SHI, bencj, benc, Denc, zhi]
  have hsoma : soma (fun (_ : Fin 1) (_ : Fin 1) => (0 : ℝ)) (fun _ => 0) (fun _ => 0) (fun _ => 1) (fun _ => 1)
      (fun _ => 0) = 0 := by
    simp [soma, D]
  exact h (le_of_eq hSHI) (fun _ => 0) (fun _ => le_rfl) (fun _ => by norm_num) (by rw [hsoma])

end Neuron.Branch.Red
