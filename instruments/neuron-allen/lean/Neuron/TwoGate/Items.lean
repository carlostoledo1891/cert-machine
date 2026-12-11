import Neuron.Gate.Circuits

/-!
# Two gates for robust XOR, and a serial parity chain (PREREG-5, E1–E5), Lean side

corpus/neuron-allen/PREREG-5.md (sealed in commit 4b97f16c). PREREG-2's objects are imported from
Neuron/Gate/{Interval,Robust,Circuits}.lean and not edited: `G` (0 or 1 in `ℝ`), `ind`, `q s = G (s − 1/2)`,
`InBall r b₁ b₂ y` (the closed unclipped infinity-norm ball around the vertex `(b₁, b₂)`, `y : ℝ × ℝ`), `N5`, `N6`,
`q_restore`, `xorList` (the XOR of a list of bits) and the parity trees `PTree` of N9 with their gate count `gatesR`.
New file.

Readings (each recorded in the report; none changes an item):
* "`= b₁ xor b₂`" is `= ind (b₁ ^^ b₂)` (PREREG-2 Amendment 1).
* `ℝ^L` is `Fin L → ℝ` and `{0,1}^L` is `Fin L → Bool`; the PREREG's 1-indexed `y_k`, `b_k` (`1 ≤ k ≤ L`) are
  `y ⟨k − 1, _⟩`, `b ⟨k − 1, _⟩`; `coord y k` reads `y_k` (0 outside `1 ≤ k ≤ L`, never read by an item).
* The ball of E4 is `InBallL r b y : ∀ i, |y i − ind (b i)| ≤ r` (the PREREG's definition at length `L`).
* "The parity of `b₁ … b_k`" is `xorList` of the first `k` bits, `(List.ofFn b).take k`; `xorList_eq_count`
  shows it is `true` iff the number of `true` bits is odd.
* The circuit convention: `CGate n` reads `∑ᵢ w i · y i + ∑_{j < k} v j · h j + c` (raw inputs `y`, the outputs `h j`
  of the earlier gates, the gate being the `k`-th of the list from 0); a circuit is a `List (CGate n)`, its output the
  last gate's output (`eval`), its gate count the list's length. Gate `k` *reads* gate `j` when `j < k` and its
  weight `v j` is not 0; a chain of gates is a nonempty list of gates each read by the next; "depth `d`" is
  `HasDepth C d`: some chain has `d` gates and none has more.
-/

noncomputable section

namespace Neuron.TwoGate

open Neuron.Gate

/-! ## The step shared by E1 and E4: a restored bit and one raw input -/

/-- `G(ind a + s − 1/2) = a xor β` when `s` is within `r < 1/2` of `ind β`. -/
theorem step_raw {r s : ℝ} (hr : r < 1 / 2) (a β : Bool) (h : |s - ind β| ≤ r) :
    G (ind a + s - 1 / 2) = ind (a ^^ β) := by
  rw [abs_le] at h
  cases a <;> cases β <;>
    simp only [ind_true, ind_false, Bool.true_xor, Bool.false_xor, Bool.not_true, Bool.not_false] at h ⊢
  · rw [G_eq_zero_iff]; rintro ⟨h1, -⟩; linarith
  · rw [G_eq_one_iff]; constructor <;> linarith
  · rw [G_eq_one_iff]; constructor <;> linarith
  · rw [G_eq_zero_iff]; rintro ⟨-, h2⟩; linarith

/-! ## E1 · two gates, noise below 1/2 -/

/-- **E1.** For every `0 ≤ r < 1/2`, every vertex `(b₁, b₂)` and every `y` in its closed ball of radius `r`:
`G(q(y₁) + y₂ − 1/2) = b₁ xor b₂`. -/
theorem E1 (r : ℝ) (_hr0 : 0 ≤ r) (hr : r < 1 / 2) (b₁ b₂ : Bool) (y : ℝ × ℝ)
    (hy : InBall r b₁ b₂ y) : G (q y.1 + y.2 - 1 / 2) = ind (b₁ ^^ b₂) := by
  rw [q_restore hr hy.1]
  exact step_raw hr b₁ b₂ hy.2

/-! ## E2 · one gate cannot, at any radius from 1/4 -/

/-- **E2.** For every `r ≥ 1/4` there are no `w₁, w₂, c` such that for every vertex and every `y` in its closed
ball of radius `r`: `G(w₁·y₁ + w₂·y₂ + c) = b₁ xor b₂`. (From N6: the ball of radius `1/4` lies in the ball of
radius `r`.) -/
theorem E2 (r : ℝ) (hr : r ≥ 1 / 4) : ¬ ∃ w₁ w₂ c : ℝ, ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ),
    InBall r b₁ b₂ y → G (w₁ * y.1 + w₂ * y.2 + c) = ind (b₁ ^^ b₂) := by
  rintro ⟨w₁, w₂, c, h⟩
  exact N6 ⟨w₁, w₂, c, fun b₁ b₂ y hy => h b₁ b₂ y ⟨le_trans hy.1 hr, le_trans hy.2 hr⟩⟩

/-! ## E3 · two is the least -/

/-- **E3**, as the PREREG states it: the conjunction of E2 and E1 restricted to `1/4 ≤ r < 1/2`. -/
theorem E3 (r : ℝ) (hr1 : 1 / 4 ≤ r) (hr2 : r < 1 / 2) :
    (¬ ∃ w₁ w₂ c : ℝ, ∀ (b₁ b₂ : Bool) (y : ℝ × ℝ),
        InBall r b₁ b₂ y → G (w₁ * y.1 + w₂ * y.2 + c) = ind (b₁ ^^ b₂)) ∧
    (∀ (b₁ b₂ : Bool) (y : ℝ × ℝ), InBall r b₁ b₂ y → G (q y.1 + y.2 - 1 / 2) = ind (b₁ ^^ b₂)) :=
  ⟨E2 r hr1, fun b₁ b₂ y hy => E1 r (le_trans (by norm_num) hr1) hr2 b₁ b₂ y hy⟩

/-! ## The circuit convention -/

/-- One canonical gate of a circuit on `n` raw inputs. Placed `k`-th in the list (from 0), it outputs
`G(∑ᵢ w i · y i + ∑_{j < k} v j · h j + c)`, where `h j` is the output of gate `j`; a weight `v j` with `j ≥ k`
is never read. -/
structure CGate (n : ℕ) where
  /-- the weights on the raw inputs -/
  w : Fin n → ℝ
  /-- `v j`: the weight on the output of gate `j` (read only for `j` before this gate) -/
  v : ℕ → ℝ
  /-- the bias -/
  c : ℝ

/-- A circuit: a finite list of canonical gates; the last gate is the output. -/
abbrev Circuit (n : ℕ) := List (CGate n)

namespace Circuit

variable {n : ℕ}

/-- The output of the gate `g`, given the raw inputs `y` and the outputs `hs` of the gates before it. -/
def gateOut (g : CGate n) (y : Fin n → ℝ) (hs : List ℝ) : ℝ :=
  G (∑ i, g.w i * y i + ∑ j : Fin hs.length, g.v j * hs[j] + g.c)

/-- The outputs of all gates, in order (exact reals, no internal noise). -/
def outs (C : Circuit n) (y : Fin n → ℝ) : List ℝ :=
  C.foldl (fun hs g => hs ++ [gateOut g y hs]) []

/-- The circuit's output: the last gate's output. -/
def eval (C : Circuit n) (y : Fin n → ℝ) : ℝ := (outs C y).getLastD 0

/-- Gate `k` reads gate `j`: `j` comes before `k` and gate `k`'s weight on it is not 0. -/
def Reads (C : Circuit n) (k j : ℕ) : Prop := ∃ hk : k < C.length, j < k ∧ (C[k]'hk).v j ≠ 0

/-- A chain of gates: a nonempty list of gate indices, each gate read by the next. -/
def IsGateChain (C : Circuit n) (l : List ℕ) : Prop :=
  l ≠ [] ∧ (∀ k ∈ l, k < C.length) ∧ l.IsChain (fun a b => Reads C b a)

/-- Depth `d`: the longest chain of gates has `d` gates. -/
def HasDepth (C : Circuit n) (d : ℕ) : Prop :=
  (∃ l, IsGateChain C l ∧ l.length = d) ∧ ∀ l, IsGateChain C l → l.length ≤ d

theorem foldl_length (C : Circuit n) (y : Fin n → ℝ) (hs : List ℝ) :
    (C.foldl (fun hs g => hs ++ [gateOut g y hs]) hs).length = hs.length + C.length := by
  induction C generalizing hs with
  | nil => simp
  | cons g C ih => rw [List.foldl_cons, ih]; simp; omega

theorem outs_length (C : Circuit n) (y : Fin n → ℝ) : (outs C y).length = C.length := by
  rw [outs, foldl_length]; simp

theorem outs_append (C : Circuit n) (g : CGate n) (y : Fin n → ℝ) :
    outs (C ++ [g]) y = outs C y ++ [gateOut g y (outs C y)] := by
  simp [outs, List.foldl_append]

/-- Every chain of gates is no longer than the circuit. -/
theorem chain_length_le (C : Circuit n) (l : List ℕ) (hl : IsGateChain C l) : l.length ≤ C.length := by
  obtain ⟨-, hlt, hc⟩ := hl
  have hc' : l.IsChain (· < ·) := hc.imp fun a b h => h.2.1
  have hnd : l.Nodup := (List.isChain_iff_pairwise.mp hc').imp (fun h => ne_of_lt h)
  rw [← List.toFinset_card_of_nodup hnd]
  calc l.toFinset.card ≤ (Finset.range C.length).card :=
        Finset.card_le_card fun k hk => Finset.mem_range.mpr (hlt k (List.mem_toFinset.mp hk))
    _ = C.length := Finset.card_range _

/-- A circuit of one gate on two raw inputs outputs `G(w₁·y₁ + w₂·y₂ + c)`. -/
theorem eval_single (g : CGate 2) (y : Fin 2 → ℝ) :
    eval [g] y = G (g.w 0 * y 0 + g.w 1 * y 1 + g.c) := by
  simp [eval, outs, gateOut, Fin.sum_univ_two]

end Circuit

open Circuit

/-- A circuit on two raw inputs computes XOR on the closed balls of radius `r` (the vertex `(b₁, b₂)`, the point
`(y 0, y 1)`). -/
def ComputesXorOn (C : Circuit 2) (r : ℝ) : Prop :=
  ∀ (b₁ b₂ : Bool) (y : Fin 2 → ℝ), InBall r b₁ b₂ (y 0, y 1) → C.eval y = ind (b₁ ^^ b₂)

/-- The circuit of E1: gate 0 is `q(y₁) = G(y₁ − 1/2)`, gate 1 is `G(h₀ + y₂ − 1/2)`. -/
def e1Circuit : Circuit 2 :=
  [⟨![1, 0], fun _ => 0, -(1 / 2)⟩, ⟨![0, 1], fun j => if j = 0 then 1 else 0, -(1 / 2)⟩]

theorem e1Circuit_eval (y : Fin 2 → ℝ) : e1Circuit.eval y = G (q (y 0) + y 1 - 1 / 2) := by
  simp only [e1Circuit, eval, outs, List.foldl_cons, List.foldl_nil, List.nil_append, gateOut,
    Fin.sum_univ_two, List.getLastD_concat]
  simp [q]
  ring_nf

theorem e1Circuit_gates : e1Circuit.length = 2 := rfl

theorem e1Circuit_depth : HasDepth e1Circuit 2 := by
  refine ⟨⟨[0, 1], ⟨by simp, by simp [e1Circuit], ?_⟩, rfl⟩, fun l hl => chain_length_le _ l hl⟩
  simp only [List.isChain_cons_cons, List.IsChain.singleton, and_true]
  exact ⟨by simp [e1Circuit], by norm_num, by simp [e1Circuit]⟩

/-- **E3 under the circuit convention** (a companion of `E3`, not a change of it): for `1/4 ≤ r < 1/2` no circuit
of one gate computes XOR on the balls of radius `r`, and the circuit of E1 has two gates, depth 2, and does. -/
theorem E3_circuits (r : ℝ) (hr1 : 1 / 4 ≤ r) (hr2 : r < 1 / 2) :
    (∀ C : Circuit 2, C.length = 1 → ¬ ComputesXorOn C r) ∧
    (e1Circuit.length = 2 ∧ HasDepth e1Circuit 2 ∧ ComputesXorOn e1Circuit r) := by
  refine ⟨fun C hC hX => ?_, e1Circuit_gates, e1Circuit_depth, fun b₁ b₂ y hy => ?_⟩
  · obtain ⟨g, rfl⟩ : ∃ g, C = [g] := List.length_eq_one_iff.mp hC
    refine (E3 r hr1 hr2).1 ⟨g.w 0, g.w 1, g.c, fun b₁ b₂ y hy => ?_⟩
    have := hX b₁ b₂ ![y.1, y.2] (by simpa using hy)
    simpa [eval_single] using this
  · rw [e1Circuit_eval]
    exact (E3 r hr1 hr2).2 b₁ b₂ (y 0, y 1) hy

/-! ## E4 · the serial parity chain -/

/-- `y_k` for `1 ≤ k ≤ L` (1-indexed, as the PREREG writes it); 0 outside, never read by an item. -/
def coord {L : ℕ} (y : Fin L → ℝ) (k : ℕ) : ℝ :=
  if hk : 1 ≤ k ∧ k ≤ L then y ⟨k - 1, by omega⟩ else 0

theorem coord_eq {L : ℕ} (y : Fin L → ℝ) (k : ℕ) (hk : k < L) : coord y (k + 1) = y ⟨k, hk⟩ := by
  simp [coord, show k + 1 ≤ L by omega]

/-- The serial chain: `h 1 = q(y₁)`, `h k = G(h (k−1) + y_k − 1/2)` for `k ≥ 2` (`h 0 = 0` is not read). -/
def chain {L : ℕ} (y : Fin L → ℝ) : ℕ → ℝ
  | 0 => 0
  | 1 => q (coord y 1)
  | k + 2 => G (chain y (k + 1) + coord y (k + 2) - 1 / 2)

/-- The closed unclipped infinity-norm ball of radius `r` around `b ∈ {0,1}^L`. -/
def InBallL {L : ℕ} (r : ℝ) (b : Fin L → Bool) (y : Fin L → ℝ) : Prop := ∀ i, |y i - ind (b i)| ≤ r

/-- `xorList` is the parity: `true` iff an odd number of the bits are `true`. -/
theorem xorList_eq_count (l : List Bool) : xorList l = decide (l.count true % 2 = 1) := by
  induction l with
  | nil => simp [xorList]
  | cons a l ih =>
    simp only [xorList, List.foldr_cons] at ih ⊢
    rw [ih]
    cases a
    · simp
    · simp only [Bool.true_xor, List.count_cons_self]
      rcases Nat.mod_two_eq_zero_or_one (List.count true l) with h | h
      · simp [h, Nat.add_mod]
      · simp [h, Nat.add_mod]

theorem xorList_concat (l : List Bool) (a : Bool) : xorList (l ++ [a]) = (xorList l ^^ a) := by
  rw [xorList_append]; simp [xorList]

/-- **E4 (a).** For `L ≥ 1`, every `0 ≤ r < 1/2`, every `b ∈ {0,1}^L` and every `y` in its closed ball of radius
`r`: every `h_k` (`1 ≤ k ≤ L`) equals the parity of `b₁ … b_k`. -/
theorem E4a (L : ℕ) (_hL : 1 ≤ L) (r : ℝ) (_hr0 : 0 ≤ r) (hr : r < 1 / 2) (b : Fin L → Bool)
    (y : Fin L → ℝ) (hy : InBallL r b y) :
    ∀ k, 1 ≤ k → k ≤ L → chain y k = ind (xorList ((List.ofFn b).take k)) := by
  intro k hk1 hkL
  induction k with
  | zero => omega
  | succ k ih =>
    rcases Nat.eq_zero_or_pos k with rfl | hk
    · have h0 : 0 < L := by omega
      rw [chain, coord_eq y 0 h0, q_restore hr (hy ⟨0, h0⟩), List.take_add_one, List.take_zero,
        List.getElem?_ofFn]
      simp [xorList, h0]
    · obtain ⟨m, rfl⟩ : ∃ m, k = m + 1 := ⟨k - 1, by omega⟩
      have hm : m + 1 < L := by omega
      rw [chain, ih (by omega) (by omega), coord_eq y (m + 1) hm, step_raw hr _ _ (hy ⟨m + 1, hm⟩),
        List.take_add_one (i := m + 1), List.getElem?_ofFn]
      simp [hm, xorList_concat]

/-- **E4 (b).** Under the same hypotheses, `h_L` equals the parity of `b`. -/
theorem E4b (L : ℕ) (hL : 1 ≤ L) (r : ℝ) (hr0 : 0 ≤ r) (hr : r < 1 / 2) (b : Fin L → Bool)
    (y : Fin L → ℝ) (hy : InBallL r b y) : chain y L = ind (xorList (List.ofFn b)) := by
  rw [E4a L hL r hr0 hr b y hy L hL le_rfl, List.take_of_length_le (by simp)]

/-! ## E5 · its size -/

/-- Gate `k` (from 0) of the chain as a circuit on `L` raw inputs: weight 1 on raw input `k`, weight 1 on gate
`k − 1` (none for `k = 0`), bias `−1/2`. -/
def chainGate (L k : ℕ) : CGate L where
  w := fun i => if (i : ℕ) = k then 1 else 0
  v := fun j => if j + 1 = k then 1 else 0
  c := -(1 / 2)

/-- The first `k` gates of the chain. -/
def chainCirc (L : ℕ) : ℕ → Circuit L
  | 0 => []
  | k + 1 => chainCirc L k ++ [chainGate L k]

/-- The chain of E4 as a circuit under the convention: its `L` gates. -/
def chainCircuit (L : ℕ) : Circuit L := chainCirc L L

theorem chainCirc_length (L k : ℕ) : (chainCirc L k).length = k := by
  induction k with
  | zero => rfl
  | succ k ih => simp [chainCirc, ih]

theorem chainCirc_getElem (L k j : ℕ) (hj : j < k) :
    (chainCirc L k)[j]'(by rw [chainCirc_length]; exact hj) = chainGate L j := by
  induction k with
  | zero => omega
  | succ k ih =>
    simp only [chainCirc]
    rcases Nat.lt_succ_iff_lt_or_eq.mp hj with h | rfl
    · rw [List.getElem_append_left (by rw [chainCirc_length]; exact h)]; exact ih h
    · rw [List.getElem_append_right (by rw [chainCirc_length])]; simp [chainCirc_length]

theorem sum_raw (L k : ℕ) (hk : k < L) (y : Fin L → ℝ) :
    ∑ i : Fin L, (if (i : ℕ) = k then (1 : ℝ) else 0) * y i = y ⟨k, hk⟩ := by
  have : ∀ i : Fin L, (if (i : ℕ) = k then (1 : ℝ) else 0) * y i = if i = ⟨k, hk⟩ then y ⟨k, hk⟩ else 0 := by
    intro i
    by_cases h : (i : ℕ) = k
    · have : i = ⟨k, hk⟩ := Fin.ext h
      subst this; simp
    · have : i ≠ ⟨k, hk⟩ := fun e => h (by rw [e])
      simp [h, this]
  rw [Finset.sum_congr rfl fun i _ => this i, Finset.sum_ite_eq']
  simp

theorem sum_prev (hs : List ℝ) (m : ℕ) (hm : m < hs.length) :
    ∑ j : Fin hs.length, (if (j : ℕ) + 1 = m + 1 then (1 : ℝ) else 0) * hs[j] = hs[m] := by
  have : ∀ j : Fin hs.length, (if (j : ℕ) + 1 = m + 1 then (1 : ℝ) else 0) * hs[j] =
      if j = ⟨m, hm⟩ then hs[m] else 0 := by
    intro j
    by_cases h : (j : ℕ) = m
    · have : j = ⟨m, hm⟩ := Fin.ext h
      subst this; simp
    · have : j ≠ ⟨m, hm⟩ := fun e => h (by rw [e])
      simp [h, this]
  rw [Finset.sum_congr rfl fun j _ => this j, Finset.sum_ite_eq']
  simp

/-- Every gate of the chain circuit outputs the matching `h`: gate `j` (from 0) outputs `h_{j+1}`. -/
theorem chainCirc_outs (L : ℕ) (y : Fin L → ℝ) (k : ℕ) (hkL : k ≤ L) (j : ℕ)
    (hj : j < (outs (chainCirc L k) y).length) : (outs (chainCirc L k) y)[j] = chain y (j + 1) := by
  induction k generalizing j with
  | zero => simp [chainCirc, outs] at hj
  | succ k ih =>
    have hlen : (outs (chainCirc L k) y).length = k := by rw [outs_length, chainCirc_length]
    have hj' : j < k + 1 := by
      rw [chainCirc, outs_append, List.length_append, hlen] at hj; simpa using hj
    simp only [chainCirc, outs_append]
    rcases Nat.lt_succ_iff_lt_or_eq.mp hj' with h | rfl
    · rw [List.getElem_append_left (by rw [hlen]; exact h)]
      exact ih (by omega) j (by rw [hlen]; exact h)
    · rw [List.getElem_append_right (by rw [hlen])]
      simp only [hlen, Nat.sub_self, List.getElem_singleton]
      have hjL : j < L := by omega
      unfold gateOut chainGate
      simp only
      rw [sum_raw L j hjL y]
      rcases Nat.eq_zero_or_pos j with rfl | hpos
      · have hz : ∀ x : Fin (outs (chainCirc L 0) y).length,
            (if (x : ℕ) + 1 = 0 then (1 : ℝ) else 0) * (outs (chainCirc L 0) y)[x] = 0 := by
          intro x; simp
        rw [Finset.sum_congr rfl fun x _ => hz x, Finset.sum_const_zero, chain, coord_eq y 0 hjL, q]
        ring_nf
      · obtain ⟨m, rfl⟩ : ∃ m, j = m + 1 := ⟨j - 1, by omega⟩
        rw [sum_prev _ m (by rw [hlen]; omega), ih (by omega) m (by rw [hlen]; omega), chain,
          coord_eq y (m + 1) hjL]
        ring_nf

/-- **E5 (a).** The chain of E4 is a circuit under the convention whose gates output `h₁, …, h_L` and whose output
is `h_L`; it has exactly `L` gates and depth `L` (for `L ≥ 1`). -/
theorem E5a (L : ℕ) (hL : 1 ≤ L) :
    (∀ y : Fin L → ℝ, (∀ j (hj : j < L), (outs (chainCircuit L) y)[j]'(by
        rw [outs_length, chainCircuit, chainCirc_length]; exact hj) = chain y (j + 1)) ∧
      (chainCircuit L).eval y = chain y L) ∧
    (chainCircuit L).length = L ∧ HasDepth (chainCircuit L) L := by
  have hlenC : (chainCircuit L).length = L := chainCirc_length L L
  refine ⟨fun y => ⟨fun j hj => chainCirc_outs L y L le_rfl j _, ?_⟩, hlenC, ?_, ?_⟩
  · have hlen : (outs (chainCircuit L) y).length = L := by rw [outs_length, hlenC]
    obtain ⟨m, rfl⟩ : ∃ m, L = m + 1 := ⟨L - 1, by omega⟩
    rw [eval, List.getLastD_eq_getLast?, List.getLast?_eq_getElem?, hlen]
    simp only [Nat.add_sub_cancel]
    rw [List.getElem?_eq_getElem (by rw [hlen]; omega), Option.getD_some]
    exact chainCirc_outs (m + 1) y (m + 1) le_rfl m _
  · refine ⟨List.range L, ⟨by simp; omega, by simp [hlenC], ?_⟩, by simp⟩
    rw [List.isChain_range]
    intro m hm
    refine ⟨by rw [hlenC]; omega, Nat.lt_succ_self m, ?_⟩
    show ((chainCirc L L)[m + 1]'(by rw [chainCirc_length]; omega)).v m ≠ 0
    rw [chainCirc_getElem L L (m + 1) (by omega)]
    simp [chainGate]
  · intro l hl
    have := chain_length_le _ l hl
    rwa [hlenC] at this

/-- A tree whose leaves are `a :: l`, left to right (a left-leaf comb). -/
def comb {ι : Type} : ι → List ι → PTree ι
  | a, [] => PTree.leaf a
  | a, b :: l => PTree.node (PTree.leaf a) (comb b l)

theorem comb_leaves {ι : Type} (a : ι) (l : List ι) : (comb a l).leaves = a :: l := by
  induction l generalizing a with
  | nil => rfl
  | cons b l ih => simp [comb, PTree.leaves, ih]

/-- **E5 (b).** PREREG-2's restored tree (N9c) has `2L − 1` gates: every parity tree on `L` leaves does, and for
`L ≥ 1` there is one whose leaves are the `L` positions in order, which computes the parity of `b` on every `y`
within `r < 1/2` of `b`. -/
theorem E5b (L : ℕ) (hL : 1 ≤ L) :
    (∀ t : PTree (Fin L), t.numLeaves = L → t.gatesR = 2 * L - 1) ∧
    ∃ t : PTree (Fin L), t.leaves = List.finRange L ∧ t.gatesR = 2 * L - 1 ∧
      ∀ r : ℝ, 0 ≤ r → r < 1 / 2 → ∀ (b : Fin L → Bool) (y : Fin L → ℝ), InBallL r b y →
        t.evalR y = ind (xorList (List.ofFn b)) := by
  have hcount : ∀ t : PTree (Fin L), t.numLeaves = L → t.gatesR = 2 * L - 1 := by
    intro t ht; rw [(N9c (ι := Fin L)).2 t, ht]
  refine ⟨hcount, ?_⟩
  obtain ⟨m, rfl⟩ : ∃ m, L = m + 1 := ⟨L - 1, by omega⟩
  refine ⟨comb 0 ((List.finRange m).map Fin.succ), ?_, ?_, ?_⟩
  · rw [comb_leaves, List.finRange_succ]
  · apply hcount
    simp [PTree.numLeaves, comb_leaves]
  · intro r hr0 hr b y hy
    rw [(N9c (ι := Fin (m + 1))).1 r hr0 hr _ b y hy, comb_leaves, ← List.finRange_succ,
      ← List.ofFn_eq_map]

/-- **E5 (c).** For `L ≥ 2`, `L < 2L − 1`. -/
theorem E5c (L : ℕ) (hL : 2 ≤ L) : L < 2 * L - 1 := by omega

end Neuron.TwoGate

end
