import Neuron.Gate.Robust

/-!
# Small circuits of the canonical hard neuron (PREREG-2, N5–N9)

corpus/neuron-allen/PREREG-2.md. `G` is the canonical hard neuron (0 or 1 in `ℝ`), `InBall r b₁ b₂ y` the closed
unclipped infinity-norm ball of radius `r` around the vertex `(ind b₁, ind b₂)`, "`= b₁ xor b₂`" is
`= ind (b₁ ^^ b₂)` (Booleans read as 0 and 1). The restoration gate is `q(s) = G(s − 1/2)`.
-/

noncomputable section

namespace Neuron.Gate

open Real

/-- The XOR gate on Boolean interfaces: `G(ind a + ind b − 1/2) = ind (a xor b)`. -/
theorem G_xor (a b : Bool) : G (ind a + ind b - 1 / 2) = ind (a ^^ b) := by
  cases a <;> cases b <;> norm_num [G]

/-- **N5.** For every `0 ≤ r < 1/4`, every vertex and every `y` in its closed ball of radius `r`:
`G(y₁ + y₂ − 1/2) = b₁ xor b₂`. -/
theorem N5 (r : ℝ) (_hr0 : 0 ≤ r) (hr : r < 1 / 4) (b₁ b₂ : Bool) (y : ℝ × ℝ)
    (hy : InBall r b₁ b₂ y) : G (y.1 + y.2 - 1 / 2) = ind (b₁ ^^ b₂) := by
  obtain ⟨h1, h2⟩ := hy
  rw [abs_le] at h1 h2
  cases b₁ <;> cases b₂ <;> simp only [ind_true, ind_false] at h1 h2 <;>
    simp only [Bool.xor_false, Bool.xor_true, Bool.not_false, Bool.xor_self, ind_true, ind_false]
  · rw [G_eq_zero_iff]; rintro ⟨h, -⟩; linarith
  · rw [G_eq_one_iff]; constructor <;> linarith
  · rw [G_eq_one_iff]; constructor <;> linarith
  · rw [G_eq_zero_iff]; rintro ⟨-, h⟩; linarith

/-- **N6.** There are no `w₁, w₂, c` such that for every vertex and every `y` in its closed ball of radius `1/4`:
`G(w₁·y₁ + w₂·y₂ + c) = b₁ xor b₂`. (`(3/4, −1/4)` is in the ball of `(1, 0)`, `(−1/4, 3/4)` in the ball of
`(0, 1)`, and their midpoint `(1/4, 1/4)` in the ball of `(0, 0)`; an affine form in `(0, 1]` at two points is in
`(0, 1]` at their midpoint.) -/
theorem N6 : ¬ ∃ w₁ w₂ c : ℝ, ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ), InBall (1 / 4) b₁ b₂ y →
    G (w₁ * y.1 + w₂ * y.2 + c) = ind (b₁ ^^ b₂) := by
  rintro ⟨w₁, w₂, c, h⟩
  have hP := h true false (3 / 4, -1 / 4) (by constructor <;> norm_num [abs_le])
  have hQ := h false true (-1 / 4, 3 / 4) (by constructor <;> norm_num [abs_le])
  have hM := h false false (1 / 4, 1 / 4) (by constructor <;> norm_num [abs_le])
  simp only [Bool.xor_false, Bool.xor_true, Bool.not_false, ind_true, ind_false] at hP hQ hM
  rw [G_eq_one_iff] at hP hQ
  rw [G_eq_zero_iff] at hM
  apply hM
  constructor <;> linarith [hP.1, hP.2, hQ.1, hQ.2]

/-- The restoration gate `q(s) = G(s − 1/2)`. -/
def q (s : ℝ) : ℝ := G (s - 1 / 2)

/-- Restoration: within `r < 1/2` of a Boolean value, `q` returns that value. -/
theorem q_restore {r s : ℝ} (hr : r < 1 / 2) {β : Bool} (h : |s - ind β| ≤ r) : q s = ind β := by
  rw [abs_le] at h
  unfold q
  cases β <;> simp only [ind_true, ind_false] at h ⊢
  · rw [G_eq_zero_iff]; rintro ⟨h', -⟩; linarith
  · rw [G_eq_one_iff]; constructor <;> linarith

/-- **N7.** With `q(s) = G(s − 1/2)`: for every `0 ≤ r < 1/2`, every vertex and every `y` in its closed ball of
radius `r`: `G(q(y₁) + q(y₂) − 1/2) = b₁ xor b₂`. -/
theorem N7 (r : ℝ) (_hr0 : 0 ≤ r) (hr : r < 1 / 2) (b₁ b₂ : Bool) (y : ℝ × ℝ)
    (hy : InBall r b₁ b₂ y) : G (q y.1 + q y.2 - 1 / 2) = ind (b₁ ^^ b₂) := by
  rw [q_restore hr hy.1, q_restore hr hy.2, G_xor]

/-- **N8.** For every `r ≥ 1/2` there is no `f : ℝ × ℝ → Bool` such that for every vertex and every `y` in its
closed ball of radius `r`, `f y = b₁ xor b₂`. (`(1/2, 0)` is in the balls of `(0, 0)` and `(1, 0)`.) -/
theorem N8 (r : ℝ) (hr : r ≥ 1 / 2) : ¬ ∃ f : ℝ × ℝ → Bool, ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ),
    InBall r b₁ b₂ y → f y = (b₁ ^^ b₂) := by
  rintro ⟨f, h⟩
  have h0 := h false false (1 / 2, 0) (by constructor <;> norm_num [abs_le] <;> linarith)
  have h1 := h true false (1 / 2, 0) (by constructor <;> norm_num [abs_le] <;> linarith)
  rw [h0] at h1
  simp at h1

/-! ## N9 · parity trees -/

/-- Binary trees whose leaves name input positions (of any index type `ι`). -/
inductive PTree (ι : Type) where
  | leaf : ι → PTree ι
  | node : PTree ι → PTree ι → PTree ι

namespace PTree

variable {ι : Type}

/-- The input positions at the leaves, left to right (a position may occur more than once). -/
def leaves : PTree ι → List ι
  | leaf i => [i]
  | node l r => leaves l ++ leaves r

/-- The number of leaves. -/
def numLeaves (t : PTree ι) : ℕ := (leaves t).length

/-- The number of internal nodes (gates). -/
def internal : PTree ι → ℕ
  | leaf _ => 0
  | node l r => internal l + internal r + 1

/-- The tree as a circuit on real inputs: each internal node is the gate `(h₁, h₂) ↦ G(h₁ + h₂ − 1/2)`. -/
def eval : PTree ι → (ι → ℝ) → ℝ
  | leaf i, x => x i
  | node l r, x => G (eval l x + eval r x - 1 / 2)

/-- The restored tree: each leaf `i` is read through `q(y_i)`. -/
def evalR : PTree ι → (ι → ℝ) → ℝ
  | leaf i, y => q (y i)
  | node l r, y => G (evalR l y + evalR r y - 1 / 2)

/-- The gate count of the restored tree: one restoration gate per leaf, one XOR gate per internal node. -/
def gatesR : PTree ι → ℕ
  | leaf _ => 1
  | node l r => gatesR l + gatesR r + 1

end PTree

/-- The XOR of a list of bits. -/
def xorList (l : List Bool) : Bool := l.foldr (fun a acc => a ^^ acc) false

theorem xorList_append (l₁ l₂ : List Bool) : xorList (l₁ ++ l₂) = (xorList l₁ ^^ xorList l₂) := by
  induction l₁ with
  | nil => simp [xorList]
  | cons a l ih =>
    simp only [xorList, List.cons_append, List.foldr_cons] at ih ⊢
    rw [ih, Bool.xor_assoc]

open PTree in
/-- **N9 (a).** Every tree computes, on every Boolean input, the XOR of the bits at its leaves. -/
theorem N9a {ι : Type} (t : PTree ι) (x : ι → Bool) :
    t.eval (fun i => ind (x i)) = ind (xorList ((t.leaves).map x)) := by
  induction t with
  | leaf i => simp [eval, leaves, xorList]
  | node l r ihl ihr =>
    rw [eval, ihl, ihr, G_xor, leaves, List.map_append, xorList_append]

open PTree in
/-- **N9 (b).** The number of internal nodes is the number of leaves minus one. -/
theorem N9b {ι : Type} (t : PTree ι) : t.internal = t.numLeaves - 1 := by
  have h : ∀ t : PTree ι, t.internal + 1 = t.numLeaves := by
    intro t
    induction t with
    | leaf i => simp [internal, numLeaves, leaves]
    | node l r ihl ihr =>
      simp only [internal, numLeaves, leaves, List.length_append] at ihl ihr ⊢
      omega
  have := h t
  omega

open PTree in
/-- **N9 (c).** The restored tree computes that XOR on every `y` whose coordinates each lie within `r` of a
Boolean value (`x i` is the Boolean value `y i` lies within `r` of), for every `0 ≤ r < 1/2`; its gate count is
`2·leaves − 1`. -/
theorem N9c {ι : Type} :
    (∀ r : ℝ, 0 ≤ r → r < 1 / 2 → ∀ (t : PTree ι) (x : ι → Bool) (y : ι → ℝ),
      (∀ i, |y i - ind (x i)| ≤ r) → t.evalR y = ind (xorList ((t.leaves).map x))) ∧
    (∀ t : PTree ι, t.gatesR = 2 * t.numLeaves - 1) := by
  constructor
  · intro r _ hr t x y hy
    induction t with
    | leaf i => simp [evalR, leaves, xorList, q_restore hr (hy i)]
    | node l r' ihl ihr =>
      rw [evalR, ihl, ihr, G_xor, leaves, List.map_append, xorList_append]
  · have h : ∀ t : PTree ι, t.gatesR + 1 = 2 * t.numLeaves := by
      intro t
      induction t with
      | leaf i => simp [gatesR, numLeaves, leaves]
      | node l r ihl ihr =>
        simp only [gatesR, numLeaves, leaves, List.length_append] at ihl ihr ⊢
        omega
    intro t
    have := h t
    omega

end Neuron.Gate

end
