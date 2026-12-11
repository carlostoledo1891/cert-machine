import Neuron.TwoGate.Items
import Mathlib.Tactic.IntervalCases
import Mathlib.Tactic.FinCases

-- Inside `fail_if_success` the item's script stops at its first failing step; the steps after it are never run,
-- which this linter would report (and the library's warningAsError would turn into a build error).
set_option linter.unreachableTactic false
set_option linter.unusedTactic false

/-!
# Red controls of PREREG-5 (rule I9), Lean side: controls 1–4

corpus/neuron-allen/PREREG-5.md, "Red controls". Where the PREREG says that an item's proof "does not close" on a
variant, the item's proof script, copied unchanged, is run on the variant inside `fail_if_success` (this file builds
only if the script fails), and a green twin runs the same script on the item as written, so that the failure is the
variant's and not the script's. Each variant's negation is proved at the PREREG's witness.

Control 5 (a `sorry` is refused by the axiom check) is `Neuron/TwoGate/Red/Sorry.lean` with check5/run5.sh;
control 6 (a tampered export is refused by nanoda and con-leche) is check5/tamper5.py with run5.sh.
-/

noncomputable section

namespace Neuron.TwoGate.Red

open Neuron.Gate Neuron.TwoGate

/-! ## Control 1 · E1 at `r = 1/2` -/

/-- E1's conclusion at radius `r`. -/
def E1At (r : ℝ) : Prop :=
  ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ), InBall r b₁ b₂ y → G (q y.1 + y.2 - 1 / 2) = ind (b₁ ^^ b₂)

/-- E1 on `0 ≤ r ≤ 1/2` (closed at `1/2`). -/
def E1Le : Prop :=
  ∀ r : ℝ, 0 ≤ r → r ≤ 1 / 2 → ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ), InBall r b₁ b₂ y →
    G (q y.1 + y.2 - 1 / 2) = ind (b₁ ^^ b₂)

/-- (1) E1's proof script, run on `r ≤ 1/2`, does not close. -/
theorem red1_script_fails : True := by
  fail_if_success
    have _h : E1Le := by
      intro r _hr0 hr b₁ b₂ y hy
      rw [q_restore hr hy.1]
      exact step_raw hr b₁ b₂ hy.2
  trivial

/-- (1) Its green twin: the same script on E1 as written (`r < 1/2`) closes. (Stated through `E1At`, which unfolds to
E1's statement, so that the export does not share E1's statement node with this twin; control 6 tampers that node.) -/
theorem red1_script_green : ∀ r : ℝ, 0 ≤ r → r < 1 / 2 → E1At r := by
  intro r _hr0 hr b₁ b₂ y hy
  rw [q_restore hr hy.1]
  exact step_raw hr b₁ b₂ hy.2

/-- (1) fired: E1 at `r = 1/2` is false at the vertex `(1, 0)`, `y = (1/2, 0)`: `q(1/2) = G(0) = 0`, so the output
is `G(−1/2) = 0`, not 1. -/
theorem red1_false : ¬ E1At (1 / 2) := by
  intro h
  have := h true false (1 / 2, 0) (by constructor <;> norm_num [abs_le])
  norm_num [q, G] at this

/-- (1) fired, on the closed range: `E1Le` is false. -/
theorem red1_le_false : ¬ E1Le := fun h => red1_false (h (1 / 2) (by norm_num) le_rfl)

/-! ## Control 2 · E1 without the restoring gate -/

/-- E1 without the restoring gate: `G(y₁ + y₂ − 1/2)` for every `0 ≤ r < 1/2`. -/
def E1NoRestore : Prop :=
  ∀ r : ℝ, 0 ≤ r → r < 1 / 2 → ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ), InBall r b₁ b₂ y →
    G (y.1 + y.2 - 1 / 2) = ind (b₁ ^^ b₂)

/-- The variant's conclusion at radius `r`. -/
def E1NoRestoreAt (r : ℝ) : Prop :=
  ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ), InBall r b₁ b₂ y → G (y.1 + y.2 - 1 / 2) = ind (b₁ ^^ b₂)

/-- (2) E1's proof script, run on the variant without the restoring gate, does not close. -/
theorem red2_script_fails : True := by
  fail_if_success
    have _h : E1NoRestore := by
      intro r _hr0 hr b₁ b₂ y hy
      rw [q_restore hr hy.1]
      exact step_raw hr b₁ b₂ hy.2
  trivial

/-- (2) fired: at `r = 1/4` the variant is false at the vertex `(1, 0)`, `y = (3/4, −1/4)`: the output is
`G(0) = 0`, not 1. -/
theorem red2_false : ¬ E1NoRestoreAt (1 / 4) := by
  intro h
  have := h true false (3 / 4, -1 / 4) (by constructor <;> norm_num [abs_le])
  norm_num [G] at this

/-- (2) fired, on the variant as an item: `E1NoRestore` is false. -/
theorem red2_item_false : ¬ E1NoRestore :=
  fun h => red2_false (h (1 / 4) (by norm_num) (by norm_num))

/-! ## Control 3 · E4 with the chain's bias `−1/2` replaced by 0 -/

/-- The chain with bias 0: `h 1 = q(y₁)` (unchanged), `h k = G(h (k−1) + y_k)` for `k ≥ 2`. -/
def chain0 {L : ℕ} (y : Fin L → ℝ) : ℕ → ℝ
  | 0 => 0
  | 1 => q (coord y 1)
  | k + 2 => G (chain0 y (k + 1) + coord y (k + 2))

/-- E4 (a) for the bias-0 chain, at length `L` and radius `r`. -/
def E4aBias0At (L : ℕ) (r : ℝ) : Prop :=
  ∀ (b : Fin L → Bool) (y : Fin L → ℝ), InBallL r b y →
    ∀ k, 1 ≤ k → k ≤ L → chain0 y k = ind (xorList ((List.ofFn b).take k))

/-- E4 (b) for the bias-0 chain, at length `L` and radius `r`. -/
def E4bBias0At (L : ℕ) (r : ℝ) : Prop :=
  ∀ (b : Fin L → Bool) (y : Fin L → ℝ), InBallL r b y → chain0 y L = ind (xorList (List.ofFn b))

/-- The witness of control 3: `b = (0, 0)`, `y = (0, 1/4)` lies in the ball of radius `1/4`, and `h₂ = G(1/4) = 1`. -/
theorem red3_witness :
    InBallL (1 / 4) ![false, false] ![0, 1 / 4] ∧ chain0 (![0, 1 / 4] : Fin 2 → ℝ) 2 = 1 ∧
      xorList (List.ofFn ![false, false]) = false := by
  refine ⟨fun i => ?_, ?_, by simp [xorList]⟩
  · fin_cases i <;> norm_num [abs_le]
  · norm_num [chain0, coord, q, G]

/-- (3) fired: E4 (a) with bias 0 is false at `L = 2`, `r = 1/4` (`b = (0, 0)`, `y = (0, 1/4)`, `k = 2`). -/
theorem red3_false : ¬ E4aBias0At 2 (1 / 4) := by
  intro h
  have := h ![false, false] ![0, 1 / 4] red3_witness.1 2 (by norm_num) le_rfl
  rw [red3_witness.2.1] at this
  simp [xorList] at this

/-- (3) fired for E4 (b) too, at the same witness. -/
theorem red3b_false : ¬ E4bBias0At 2 (1 / 4) := by
  intro h
  have := h ![false, false] ![0, 1 / 4] red3_witness.1
  rw [red3_witness.2.1, red3_witness.2.2] at this
  simp at this

/-- (3) The PREREG's parenthesis, checked: at `r = 0` the bias-0 variant is right on every vertex (`L = 2`), so
`r = 0` is no witness. -/
theorem red3_r0_no_witness : E4aBias0At 2 0 := by
  intro b y hy k hk1 hk2
  have h0 : y 0 = ind (b 0) := by have := hy 0; rw [abs_nonpos_iff, sub_eq_zero] at this; exact this
  have h1 : y 1 = ind (b 1) := by have := hy 1; rw [abs_nonpos_iff, sub_eq_zero] at this; exact this
  have c1 : coord y 1 = y 0 := coord_eq y 0 (by norm_num)
  have c2 : coord y 2 = y 1 := coord_eq y 1 (by norm_num)
  interval_cases k
  · rw [chain0, c1, h0]
    cases hb0 : b 0 <;> norm_num [q, G, xorList, List.ofFn_succ, hb0]
  · rw [chain0, chain0, c1, c2, h0, h1]
    cases hb0 : b 0 <;> cases hb1 : b 1 <;> norm_num [q, G, xorList, List.ofFn_succ, hb0, hb1]

/-- (3, an extra check) E4 (a)'s proof script, run on the bias-0 variant at `L = 2`, `r = 1/4`, does not close. -/
theorem red3_script_fails : True := by
  fail_if_success
    have _h : ∀ (L : ℕ) (_hL : 1 ≤ L) (r : ℝ) (_hr0 : 0 ≤ r) (hr : r < 1 / 2) (b : Fin L → Bool)
        (y : Fin L → ℝ) (hy : InBallL r b y),
        ∀ k, 1 ≤ k → k ≤ L → chain0 y k = ind (xorList ((List.ofFn b).take k)) := by
      intro L _hL r _hr0 hr b y hy k hk1 hkL
      induction k with
      | zero => omega
      | succ k ih =>
        rcases Nat.eq_zero_or_pos k with rfl | hk
        · have h0 : 0 < L := by omega
          rw [chain0, coord_eq y 0 h0, q_restore hr (hy ⟨0, h0⟩), List.take_add_one, List.take_zero,
            List.getElem?_ofFn]
          simp [xorList, h0]
        · obtain ⟨m, rfl⟩ : ∃ m, k = m + 1 := ⟨k - 1, by omega⟩
          have hm : m + 1 < L := by omega
          rw [chain0, ih (by omega) (by omega), coord_eq y (m + 1) hm, step_raw hr _ _ (hy ⟨m + 1, hm⟩),
            List.take_add_one (i := m + 1), List.getElem?_ofFn]
          simp [hm, xorList_concat]
  trivial

/-! ## Control 4 · E2 at `r = 1/5` -/

/-- E2 from the radius `r₀` on. -/
def E2From (r₀ : ℝ) : Prop :=
  ∀ r : ℝ, r ≥ r₀ → ¬ ∃ w₁ w₂ c : ℝ, ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ),
    InBall r b₁ b₂ y → G (w₁ * y.1 + w₂ * y.2 + c) = ind (b₁ ^^ b₂)

/-- E2's conclusion at the radius `r`. -/
def E2At (r : ℝ) : Prop :=
  ¬ ∃ w₁ w₂ c : ℝ, ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ),
    InBall r b₁ b₂ y → G (w₁ * y.1 + w₂ * y.2 + c) = ind (b₁ ^^ b₂)

/-- (4) E2's proof script, run from `r = 1/5`, does not close. -/
theorem red4_script_fails : True := by
  fail_if_success
    have _h : E2From (1 / 5) := by
      intro r hr
      rintro ⟨w₁, w₂, c, h⟩
      exact N6 ⟨w₁, w₂, c, fun b₁ b₂ y hy => h b₁ b₂ y ⟨le_trans hy.1 hr, le_trans hy.2 hr⟩⟩
  trivial

/-- (4) Its green twin: the same script from `r = 1/4` (E2 as written) closes. -/
theorem red4_script_green : E2From (1 / 4) := by
  intro r hr
  rintro ⟨w₁, w₂, c, h⟩
  exact N6 ⟨w₁, w₂, c, fun b₁ b₂ y hy => h b₁ b₂ y ⟨le_trans hy.1 hr, le_trans hy.2 hr⟩⟩

/-- (4) fired: E2 at `r = 1/5` is false: `w₁ = w₂ = 1`, `c = −1/2` computes XOR there (PREREG-2's N5). -/
theorem red4_false : ¬ E2At (1 / 5) := by
  apply not_not_intro
  refine ⟨1, 1, -(1 / 2), fun b₁ b₂ y hy => ?_⟩
  rw [show 1 * y.1 + 1 * y.2 + -(1 / 2) = y.1 + y.2 - 1 / 2 by ring]
  exact N5 (1 / 5) (by norm_num) (by norm_num) b₁ b₂ y hy

/-- (4) fired, on the range: `E2From (1/5)` is false. -/
theorem red4_from_false : ¬ E2From (1 / 5) := fun h => red4_false (h (1 / 5) le_rfl)

end Neuron.TwoGate.Red

end
