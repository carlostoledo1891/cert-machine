import Neuron.ParityLB.Items

-- Inside `fail_if_success` a copied script stops at its first failing step; the steps after it are never run,
-- which this linter would report (and the library's warningAsError would turn into a build error).
set_option linter.unreachableTactic false
set_option linter.unusedTactic false

/-!
# Red controls of PREREG-6 (rule I9), Lean side: R5 and R6

corpus/neuron-allen/PREREG-6.md, "Red controls". Where the PREREG says that a proof "does not close" on a variant,
the proof script, copied unchanged but for the variant, runs inside `fail_if_success` (this file builds only if the
script fails); its green twin is the item itself, proved by the same script in Neuron/ParityLB/Core.lean and
Items.lean. Each variant's negation, or the false statement's negation, is proved at the PREREG's witness.

R7 (a `sorry` is refused by the axiom check) is `Neuron/ParityLB/Red/Sorry.lean` with check6/run6.sh; a tampered
export (P2−'s statement changed) refused by nanoda and con-leche is check6/tamper6.py with run6.sh.
-/

noncomputable section

namespace Neuron.ParityLB.Red

open Neuron.Gate Neuron.TwoGate Neuron.ParityLB

/-- P2−'s statement at the radius `r`. -/
def P2minusAt (r : ℝ) : Prop :=
  ¬ ∃ (a : Fin 3 → ℝ) (c : ℝ) (u : Fin 3 → ℝ) (v d : ℝ), ComputesPar (TwoGate a c u v d) r

/-- P1's circuit is the `TwoGate` with `a = (1, 1, 0)`, `c = −1/2`, `u = (0, 0, 1)`, `v = 1`, `d = −1/2`. -/
theorem twoGate_p1 (y : Fin 3 → ℝ) :
    TwoGate ![1, 1, 0] (-(1 / 2)) ![0, 0, 1] 1 (-(1 / 2)) y = G (G (y 0 + y 1 - 1 / 2) + y 2 - 1 / 2) := by
  simp only [TwoGate, dot, Fin.sum_univ_three]
  norm_num
  ring_nf

/-! ## R5 · P2− uses the noise and the radius -/

/-- R5 fired, `r = 1/5`: P2− at `1/5` is false; P1's circuit computes 3-bit parity there. -/
theorem red5_fifth_false : ¬ P2minusAt (1 / 5) := by
  intro h
  refine h ⟨![1, 1, 0], -(1 / 2), ![0, 0, 1], 1, -(1 / 2), fun b y hy => ?_⟩
  rw [twoGate_p1]
  have hr0 : (0 : ℝ) ≤ 1 / 5 := by norm_num
  have hr : (1 / 5 : ℝ) < 1 / 4 := by norm_num
  exact P1 (1 / 5) hr0 hr b y hy

/-- C2's no-noise circuit `h = G((y₁+y₂+y₃ − 1)/2)`, `out = G(y₁+y₂+y₃ − 2h)` as a `TwoGate`. -/
theorem twoGate_c2 (y : Fin 3 → ℝ) :
    TwoGate ![1 / 2, 1 / 2, 1 / 2] (-(1 / 2)) ![1, 1, 1] (-2) 0 y =
      G (y 0 + y 1 + y 2 - 2 * G ((y 0 + y 1 + y 2 - 1) / 2)) := by
  simp only [TwoGate, dot, Fin.sum_univ_three]
  norm_num
  ring_nf

/-- R5 fired, `r = 0`: P2− at `0` is false; C2's no-noise circuit computes 3-bit parity there. -/
theorem red5_zero_false : ¬ P2minusAt 0 := by
  intro h
  refine h ⟨![1 / 2, 1 / 2, 1 / 2], -(1 / 2), ![1, 1, 1], -2, 0, fun b y hy => ?_⟩
  rw [twoGate_c2]
  have e : ∀ i, y i = ind (b i) := fun i => by
    have := hy i; rw [abs_nonpos_iff, sub_eq_zero] at this; exact this
  rw [e 0, e 1, e 2]
  cases h0 : b 0 <;> cases h1 : b 1 <;> cases h2 : b 2 <;> norm_num [par, G, h0, h1, h2]

/-- R5 fired, the script: P2−'s proof script (Neuron/ParityLB/Core.lean, `P2core`, after `P2minus`'s first step),
copied with `1/5` for `1/4`, does not close: its first ball membership fails at `1/5`. -/
theorem red5_script_fails : True := by
  fail_if_success
    have _h : P2minusAt (1 / 5) := by
      rintro ⟨a, c, u, v, d, h⟩
      -- the triangle of B(000): vertices in B(100), B(010), B(001); midpoints in B(000)
      have ix1 : InBallL (1 / 5) ![true, false, false] ![3/4, -1/4, -1/4] := by ball_tac
      have x1 := pt_odd h ![true, false, false] (3/4) (-1/4) (-1/4) (by simp [par]) ix1
      have ix2 : InBallL (1 / 5) ![false, true, false] ![-1/4, 3/4, -1/4] := by ball_tac
      have x2 := pt_odd h ![false, true, false] (-1/4) (3/4) (-1/4) (by simp [par]) ix2
      have ix3 : InBallL (1 / 5) ![false, false, true] ![-1/4, -1/4, 3/4] := by ball_tac
      have x3 := pt_odd h ![false, false, true] (-1/4) (-1/4) (3/4) (by simp [par]) ix3
      have im12 : InBallL (1 / 5) ![false, false, false] ![1/4, 1/4, -1/4] := by ball_tac
      have m12 := pt_even h ![false, false, false] (1/4) (1/4) (-1/4) (by simp [par]) im12
      have im13 : InBallL (1 / 5) ![false, false, false] ![1/4, -1/4, 1/4] := by ball_tac
      have m13 := pt_even h ![false, false, false] (1/4) (-1/4) (1/4) (by simp [par]) im13
      have im23 : InBallL (1 / 5) ![false, false, false] ![-1/4, 1/4, 1/4] := by ball_tac
      have m23 := pt_even h ![false, false, false] (-1/4) (1/4) (1/4) (by simp [par]) im23
      -- the triangle of B(110): vertices in B(010), B(100), B(111); midpoints in B(110)
      have iy1 : InBallL (1 / 5) ![false, true, false] ![1/4, 5/4, -1/4] := by ball_tac
      have y1 := pt_odd h ![false, true, false] (1/4) (5/4) (-1/4) (by simp [par]) iy1
      have iy2 : InBallL (1 / 5) ![true, false, false] ![5/4, 1/4, -1/4] := by ball_tac
      have y2 := pt_odd h ![true, false, false] (5/4) (1/4) (-1/4) (by simp [par]) iy2
      have iy3 : InBallL (1 / 5) ![true, true, true] ![5/4, 5/4, 3/4] := by ball_tac
      have y3 := pt_odd h ![true, true, true] (5/4) (5/4) (3/4) (by simp [par]) iy3
      have in12 : InBallL (1 / 5) ![true, true, false] ![3/4, 3/4, -1/4] := by ball_tac
      have n12 := pt_even h ![true, true, false] (3/4) (3/4) (-1/4) (by simp [par]) in12
      have in13 : InBallL (1 / 5) ![true, true, false] ![3/4, 5/4, 1/4] := by ball_tac
      have n13 := pt_even h ![true, true, false] (3/4) (5/4) (1/4) (by simp [par]) in13
      have in23 : InBallL (1 / 5) ![true, true, false] ![5/4, 3/4, 1/4] := by ball_tac
      have n23 := pt_even h ![true, true, false] (5/4) (3/4) (1/4) (by simp [par]) in23
      -- the triangle of B(101): vertices in B(001), B(111), B(100); midpoints in B(101)
      have iz1 : InBallL (1 / 5) ![false, false, true] ![1/4, -1/4, 5/4] := by ball_tac
      have z1 := pt_odd h ![false, false, true] (1/4) (-1/4) (5/4) (by simp [par]) iz1
      have iz2 : InBallL (1 / 5) ![true, true, true] ![5/4, 3/4, 5/4] := by ball_tac
      have z2 := pt_odd h ![true, true, true] (5/4) (3/4) (5/4) (by simp [par]) iz2
      have iz3 : InBallL (1 / 5) ![true, false, false] ![5/4, -1/4, 1/4] := by ball_tac
      have z3 := pt_odd h ![true, false, false] (5/4) (-1/4) (1/4) (by simp [par]) iz3
      have io12 : InBallL (1 / 5) ![true, false, true] ![3/4, 1/4, 5/4] := by ball_tac
      have o12 := pt_even h ![true, false, true] (3/4) (1/4) (5/4) (by simp [par]) io12
      have io13 : InBallL (1 / 5) ![true, false, true] ![3/4, -1/4, 3/4] := by ball_tac
      have o13 := pt_even h ![true, false, true] (3/4) (-1/4) (3/4) (by simp [par]) io13
      have io23 : InBallL (1 / 5) ![true, false, true] ![5/4, 1/4, 3/4] := by ball_tac
      have o23 := pt_even h ![true, false, true] (5/4) (1/4) (3/4) (by simp [par]) io23
      have t0 := tri_lemma x1 x2 x3 m12 m13 m23 (by ring) (by ring) (by ring) (by ring) (by ring) (by ring)
      have t1 := tri_lemma y1 y2 y3 n12 n13 n23 (by ring) (by ring) (by ring) (by ring) (by ring) (by ring)
      have t2 := tri_lemma z1 z2 z3 o12 o13 o23 (by ring) (by ring) (by ring) (by ring) (by ring) (by ring)
      exact nine (a 0) (a 1) (a 2) c (u 0) (u 1) (u 2) v d t0 t1 t2
  trivial

/-! ## R6 · R2's circuit at `r = 1/4` -/

/-- The witness statement at R2's circuit (P1's circuit) and `r = 1/4`. -/
def R6Witness : Prop := ComputesPar (TwoGate ![1, 1, 0] (-(1 / 2)) ![0, 0, 1] 1 (-(1 / 2))) (1 / 4)

/-- R6, the script: the witness theorem's script (the one that proves `red5_fifth_false`'s witness at `1/5`, from
P1), run at `r = 1/4`, does not close (P1 needs `r < 1/4`). -/
theorem red6_script_fails : True := by
  fail_if_success
    have _h : R6Witness := by
      intro b y hy
      rw [twoGate_p1]
      have hr0 : (0 : ℝ) ≤ 1 / 4 := by norm_num
      have hr : (1 / 4 : ℝ) < 1 / 4 := by norm_num
      exact P1 (1 / 4) hr0 hr b y hy
  trivial

/-- R6 fired: the witness statement at R2's circuit and `r = 1/4` is false at R2's point, the ball of `(1, 0, 0)`,
`y = (3/4, −1/4, 0)`: the first gate reads `G(0) = 0`, the output is `G(−1/2) = 0`, not 1. -/
theorem red6_false : ¬ R6Witness := by
  intro h
  have := h ![true, false, false] ![3 / 4, -1 / 4, 0] (by ball_tac)
  rw [twoGate_p1] at this
  norm_num [par, G] at this

end Neuron.ParityLB.Red

end
