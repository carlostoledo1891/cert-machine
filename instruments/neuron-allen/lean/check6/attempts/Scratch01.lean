import Neuron.ParityLB.Defs

noncomputable section

namespace Neuron.ParityLB

open Neuron.Gate Neuron.TwoGate Neuron.TwoGate.Circuit

theorem eval_one (g : CGate 3) (y : Fin 3 → ℝ) : eval [g] y = G (dot g.w y + g.c) := by
  simp [eval, outs, gateOut, dot]

theorem eval_two (g₀ g₁ : CGate 3) (y : Fin 3 → ℝ) :
    eval [g₀, g₁] y = G (dot g₁.w y + g₁.v 0 * G (dot g₀.w y + g₀.c) + g₁.c) := by
  simp [eval, outs, gateOut, dot]

theorem P0a (C : Circuit 3) (h1 : 1 ≤ C.length) (h2 : C.length ≤ 2) :
    ∃ (a : Fin 3 → ℝ) (c : ℝ) (u : Fin 3 → ℝ) (v d : ℝ),
      (C.length = 1 → v = 0) ∧ ∀ y : Fin 3 → ℝ, C.eval y = TwoGate a c u v d y := by
  match C, h1, h2 with
  | [g], _, _ => exact ⟨0, 0, g.w, 0, g.c, fun _ => rfl, fun y => by rw [eval_one]; simp [TwoGate]⟩
  | [g₀, g₁], _, _ =>
    exact ⟨g₀.w, g₀.c, g₁.w, g₁.v 0, g₁.c, fun h => by simp at h, fun y => by rw [eval_two]; rfl⟩

theorem P1 (r : ℝ) (hr0 : 0 ≤ r) (hr : r < 1 / 4) :
    ComputesPar (fun y => G (G (y 0 + y 1 - 1 / 2) + y 2 - 1 / 2)) r := by
  intro b y hy
  have h01 : G (y 0 + y 1 - 1 / 2) = ind (b 0 ^^ b 1) :=
    N5 r hr0 hr (b 0) (b 1) (y 0, y 1) ⟨hy 0, hy 1⟩
  simp only
  rw [h01, step_raw (by linarith) (b 0 ^^ b 1) (b 2) (hy 2)]
  rfl

end Neuron.ParityLB
