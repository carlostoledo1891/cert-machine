import Neuron.ParityLB.Core

/-!
# Can two gates compute noisy 3-bit parity? (PREREG-6, P0–P4), Lean side

corpus/neuron-allen/PREREG-6.md (sealed in commit 60fd74d8). The objects are in Neuron/ParityLB/Defs.lean (their
readings are listed there); P2−'s case analysis is Neuron/ParityLB/Core.lean. New file.

* P0 (a) `P0a`, P0 (b) `P0b`.
* P1 `P1` (and `P1_circuit`: the same circuit as a two-gate circuit under PREREG-5's convention).
* P2: `P2minus`, "there are no reals `a, c, u, v, d` such that `TwoGate(a, c, u, v, d)` computes 3-bit parity at
  radius `1/4`", written as the negation of P2+ word for word.
* P3: `P3minus`, proved as stated (for every `1/4 ≤ r < 1/2`, no circuit of at most two gates), from P0 and P2−.
* P4: `P4minus` (no circuit of at most two gates at any radius `r > 1/4`), from P0 and P2−.
* The shape of `R₂`: `R2_eq`, `R₂ = [0, 1/4)`.
-/

noncomputable section

namespace Neuron.ParityLB

open Neuron.Gate Neuron.TwoGate Neuron.TwoGate.Circuit

/-! ## P0 · normal form and monotonicity -/

/-- A one-gate circuit on three raw inputs outputs `G(w·y + c)`. -/
theorem eval_one (g : CGate 3) (y : Fin 3 → ℝ) : eval [g] y = G (dot g.w y + g.c) := by
  simp [eval, outs, gateOut, dot]

/-- A two-gate circuit on three raw inputs outputs `G(w₁·y + v₁₀·G(w₀·y + c₀) + c₁)`. -/
theorem eval_two (g₀ g₁ : CGate 3) (y : Fin 3 → ℝ) :
    eval [g₀, g₁] y = G (dot g₁.w y + g₁.v 0 * G (dot g₀.w y + g₀.c) + g₁.c) := by
  simp [eval, outs, gateOut, dot]

/-- The empty list (no gate, no output gate) outputs the constant 0. -/
theorem eval_nil (y : Fin 3 → ℝ) : eval ([] : Circuit 3) y = 0 := rfl

/-- **P0 (a).** Every circuit of one or two gates under the convention has, for some reals `a, c, u, v, d`, the same
output as `TwoGate(a, c, u, v, d)` on every `y ∈ ℝ^3` (one gate: `v = 0`). -/
theorem P0a (C : Circuit 3) (h1 : 1 ≤ C.length) (h2 : C.length ≤ 2) :
    ∃ (a : Fin 3 → ℝ) (c : ℝ) (u : Fin 3 → ℝ) (v d : ℝ),
      (C.length = 1 → v = 0) ∧ ∀ y : Fin 3 → ℝ, C.eval y = TwoGate a c u v d y := by
  match C, h1, h2 with
  | [g], _, _ => exact ⟨0, 0, g.w, 0, g.c, fun _ => rfl, fun y => by rw [eval_one]; simp [TwoGate]⟩
  | [g₀, g₁], _, _ =>
    exact ⟨g₀.w, g₀.c, g₁.w, g₁.v 0, g₁.c, fun h => by simp at h, fun y => by rw [eval_two]; rfl⟩

/-- Monotonicity for any output function: a smaller ball is inside a larger one. -/
theorem computesPar_mono {f : (Fin 3 → ℝ) → ℝ} {r r' : ℝ} (hle : r' ≤ r) (h : ComputesPar f r) :
    ComputesPar f r' :=
  fun b y hy => h b y fun i => le_trans (hy i) hle

/-- **P0 (b).** If a circuit computes 3-bit parity at radius `r` and `0 ≤ r' ≤ r`, it computes it at radius `r'`. -/
theorem P0b (C : Circuit 3) (r r' : ℝ) (_h0 : 0 ≤ r') (hle : r' ≤ r) (h : ComputesPar C.eval r) :
    ComputesPar C.eval r' :=
  computesPar_mono hle h

/-! ## P1 · below 1/4, two gates suffice -/

/-- **P1.** For every `0 ≤ r < 1/4`, `G(G(y₁ + y₂ − 1/2) + y₃ − 1/2)` computes 3-bit parity at radius `r`. -/
theorem P1 (r : ℝ) (hr0 : 0 ≤ r) (hr : r < 1 / 4) :
    ComputesPar (fun y => G (G (y 0 + y 1 - 1 / 2) + y 2 - 1 / 2)) r := by
  intro b y hy
  have h01 : G (y 0 + y 1 - 1 / 2) = ind (b 0 ^^ b 1) :=
    N5 r hr0 hr (b 0) (b 1) (y 0, y 1) ⟨hy 0, hy 1⟩
  simp only
  rw [h01, step_raw (by linarith) (b 0 ^^ b 1) (b 2) (hy 2)]
  rfl

/-- P1's circuit under PREREG-5's convention: gate 0 is `G(y₁ + y₂ − 1/2)`, gate 1 is `G(h₀ + y₃ − 1/2)`. -/
def p1Circuit : Circuit 3 :=
  [⟨![1, 1, 0], fun _ => 0, -(1 / 2)⟩, ⟨![0, 0, 1], fun j => if j = 0 then 1 else 0, -(1 / 2)⟩]

theorem p1Circuit_eval (y : Fin 3 → ℝ) : p1Circuit.eval y = G (G (y 0 + y 1 - 1 / 2) + y 2 - 1 / 2) := by
  rw [p1Circuit, eval_two]
  simp [dot, Fin.sum_univ_three]
  ring_nf

/-- P1 for the circuit under the convention (two gates). -/
theorem P1_circuit (r : ℝ) (hr0 : 0 ≤ r) (hr : r < 1 / 4) :
    p1Circuit.length = 2 ∧ ComputesPar p1Circuit.eval r := by
  refine ⟨rfl, fun b y hy => ?_⟩
  rw [p1Circuit_eval]
  exact P1 r hr0 hr b y hy

/-! ## P2 · the question at r = 1/4 -/

/-- **P2−.** There are no reals `a, c, u, v, d` such that `TwoGate(a, c, u, v, d)` computes 3-bit parity at radius
`1/4`. -/
theorem P2minus : ¬ ∃ (a : Fin 3 → ℝ) (c : ℝ) (u : Fin 3 → ℝ) (v d : ℝ),
    ComputesPar (TwoGate a c u v d) (1 / 4) := by
  rintro ⟨a, c, u, v, d, h⟩
  exact P2core h

/-! ## P3 and P4 -/

/-- The empty circuit computes parity at no radius `r ≥ 0` (its output is 0 on the centre of the ball of `(1,0,0)`). -/
theorem nil_not_computes (r : ℝ) (hr : 0 ≤ r) : ¬ ComputesPar (eval ([] : Circuit 3)) r := by
  intro h
  have := h ![true, false, false] ![1, 0, 0] (by intro i; fin_cases i <;> simpa using hr)
  rw [eval_nil] at this
  norm_num [par] at this

/-- No circuit of at most two gates computes 3-bit parity at radius `1/4` (P2− with P0 (a)). -/
theorem no_circuit_quarter : ¬ ∃ C : Circuit 3, C.length ≤ 2 ∧ ComputesPar C.eval (1 / 4) := by
  rintro ⟨C, hC, h⟩
  rcases Nat.eq_zero_or_pos C.length with h0 | h1
  · rw [List.length_eq_zero_iff.mp h0] at h
    exact nil_not_computes (1 / 4) (by norm_num) h
  · obtain ⟨a, c, u, v, d, -, he⟩ := P0a C h1 hC
    exact P2minus ⟨a, c, u, v, d, fun b y hy => (he y) ▸ h b y hy⟩

/-- **P3−.** For every `r` with `1/4 ≤ r < 1/2`, no circuit of at most two gates computes 3-bit parity at
radius `r`. -/
theorem P3minus (r : ℝ) (hr1 : 1 / 4 ≤ r) (_hr2 : r < 1 / 2) :
    ¬ ∃ C : Circuit 3, C.length ≤ 2 ∧ ComputesPar C.eval r := by
  rintro ⟨C, hC, h⟩
  exact no_circuit_quarter ⟨C, hC, P0b C r (1 / 4) (by norm_num) hr1 h⟩

/-- **P4−.** No circuit of at most two gates computes 3-bit parity at any radius `r > 1/4`. -/
theorem P4minus : ¬ ∃ (C : Circuit 3) (r : ℝ), 1 / 4 < r ∧ C.length ≤ 2 ∧ ComputesPar C.eval r := by
  rintro ⟨C, r, hr, hC, h⟩
  exact no_circuit_quarter ⟨C, hC, P0b C r (1 / 4) (by norm_num) hr.le h⟩

/-- The answer's shape: `R₂ = [0, 1/4)` (P1 below `1/4`, P2− with P0 from `1/4` on). -/
theorem R2_eq : R2 = Set.Ico 0 (1 / 4) := by
  ext r
  constructor
  · rintro ⟨hr0, C, hC, h⟩
    refine ⟨hr0, lt_of_not_ge fun hr => no_circuit_quarter ⟨C, hC, P0b C r (1 / 4) (by norm_num) hr h⟩⟩
  · rintro ⟨hr0, hr⟩
    exact ⟨hr0, p1Circuit, by simp [p1Circuit], (P1_circuit r hr0 hr).2⟩

end Neuron.ParityLB

end
