import Neuron.ParityLB.Points

/-!
# PREREG-6, Lean side: no `TwoGate` computes 3-bit parity at radius 1/4 (the case analysis behind P2−)

The argument reads a `TwoGate` that would compute 3-bit parity at radius `1/4` at 18 points with rational
coordinates, all of them corners or edge midpoints of the balls (so it uses the radius `1/4` exactly). Write
`g = a·y + c` for the first gate's input and `U = u·y`, so that the second gate reads `U + v·h + d`.

* **Triangles.** Each even ball `E` has three odd points, one in each odd ball next to it, whose three pairwise
  midpoints lie in `E`. For `E = B(000)` they are `(3/4, −1/4, −1/4)`, `(−1/4, 3/4, −1/4)`, `(−1/4, −1/4, 3/4)`
  (midpoints `(1/4, 1/4, −1/4)`, `(1/4, −1/4, 1/4)`, `(−1/4, 1/4, 1/4)`); the triangles of `B(110)` and `B(101)` are
  their images under `y ↦ (1 − y₁, 1 − y₂, y₃)` and `y ↦ (1 − y₁, y₂, 1 − y₃)`, maps that keep parity.
* **`pair_on`.** Two odd points with the first gate on, and their midpoint even: impossible (on that segment `g`
  and `U + v + d` are averages, so both stay in `(0, 1]` at the midpoint, and the output there is 1).
* **`pair_off`.** Two odd points with the first gate off, and their midpoint even: they are on opposite sides of
  the first gate's window (one has `g ≤ 0`, the other `g > 1`); otherwise the midpoint is off too and `U + d` there,
  an average of two values in `(0, 1]`, makes the output 1.
* **`tri_lemma`.** So in each triangle exactly one vertex has the first gate on, one has `g ≤ 0` and one `g > 1`
  (three points cannot be pairwise on opposite sides of one window).
* **`P2core`.** The six cases for each of the three triangles of `B(000)`, `B(110)`, `B(101)` (216 cases): in each
  one, the linear inequalities on `a, c, u, v, d` that the nine vertices give have no solution (`linarith`).

This is the proof itself, checked by the kernel; how it was found (an exact search for a small set of points on
which no `TwoGate` fits, then a case split on the triangles) is recorded in check6/attempts/explore/, and is not
part of it. New file.
-/

noncomputable section

namespace Neuron.ParityLB

/-- The first gate on at an odd point: `0 < g ≤ 1` and `0 < U + v + d ≤ 1`. -/
def On (g U v d : ℝ) : Prop := 0 < g ∧ g ≤ 1 ∧ 0 < U + v + d ∧ U + v + d ≤ 1

/-- The first gate off below its window at an odd point: `g ≤ 0` and `0 < U + d ≤ 1`. -/
def Lo (g U d : ℝ) : Prop := g ≤ 0 ∧ 0 < U + d ∧ U + d ≤ 1

/-- The first gate off above its window at an odd point: `g > 1` and `0 < U + d ≤ 1`. -/
def Hi (g U d : ℝ) : Prop := 1 < g ∧ 0 < U + d ∧ U + d ≤ 1

/-- The disjunction `pt_odd` gives at an odd point. -/
def OddF (g U v d : ℝ) : Prop :=
  (0 < g ∧ g ≤ 1 ∧ 0 < U + v + d ∧ U + v + d ≤ 1) ∨ ((g ≤ 0 ∨ 1 < g) ∧ 0 < U + d ∧ U + d ≤ 1)

/-- The disjunction `pt_even` gives at an even point. -/
def EvenF (g U v d : ℝ) : Prop :=
  (0 < g ∧ g ≤ 1 ∧ (U + v + d ≤ 0 ∨ 1 < U + v + d)) ∨ ((g ≤ 0 ∨ 1 < g) ∧ (U + d ≤ 0 ∨ 1 < U + d))

/-- Two odd points with the first gate on cannot have an even midpoint. -/
theorem pair_on {gx gy Ux Uy gm Um v d : ℝ} (hx : On gx Ux v d) (hy : On gy Uy v d) (hm : EvenF gm Um v d)
    (eg : gm = (gx + gy) / 2) (eU : Um = (Ux + Uy) / 2) : False := by
  obtain ⟨x1, x2, x3, x4⟩ := hx
  obtain ⟨y1, y2, y3, y4⟩ := hy
  subst eg eU
  rcases hm with ⟨-, -, h | h⟩ | ⟨h | h, -⟩ <;> linarith

/-- Two odd points with the first gate off and an even midpoint lie on opposite sides of the first gate's window. -/
theorem pair_off {gx gy Ux Uy gm Um v d : ℝ} (hx : (gx ≤ 0 ∨ 1 < gx) ∧ 0 < Ux + d ∧ Ux + d ≤ 1)
    (hy : (gy ≤ 0 ∨ 1 < gy) ∧ 0 < Uy + d ∧ Uy + d ≤ 1) (hm : EvenF gm Um v d)
    (eg : gm = (gx + gy) / 2) (eU : Um = (Ux + Uy) / 2) :
    (gx ≤ 0 ∧ 1 < gy) ∨ (1 < gx ∧ gy ≤ 0) := by
  obtain ⟨sx, x2, x3⟩ := hx
  obtain ⟨sy, y2, y3⟩ := hy
  subst eg eU
  rcases hm with ⟨m1, m2, -⟩ | ⟨-, h | h⟩
  · rcases sx with sx | sx <;> rcases sy with sy | sy
    · exfalso; linarith
    · exact Or.inl ⟨sx, sy⟩
    · exact Or.inr ⟨sx, sy⟩
    · exfalso; linarith
  · exfalso; linarith
  · exfalso; linarith

/-- The six cases of `tri_lemma`: one vertex on, one below the first gate's window, one above. -/
def TriCases (gx gy gz Ux Uy Uz v d : ℝ) : Prop :=
    (On gx Ux v d ∧ Lo gy Uy d ∧ Hi gz Uz d) ∨ (On gx Ux v d ∧ Hi gy Uy d ∧ Lo gz Uz d) ∨
    (Lo gx Ux d ∧ On gy Uy v d ∧ Hi gz Uz d) ∨ (Hi gx Ux d ∧ On gy Uy v d ∧ Lo gz Uz d) ∨
    (Lo gx Ux d ∧ Hi gy Uy d ∧ On gz Uz v d) ∨ (Hi gx Ux d ∧ Lo gy Uy d ∧ On gz Uz v d)

/-- In a triangle of three odd points whose pairwise midpoints are even, exactly one vertex has the first gate on,
one has `g ≤ 0` and one has `g > 1` (six cases). -/
theorem tri_lemma {gx gy gz Ux Uy Uz gxy gxz gyz Uxy Uxz Uyz v d : ℝ}
    (hx : OddF gx Ux v d) (hy : OddF gy Uy v d) (hz : OddF gz Uz v d)
    (mxy : EvenF gxy Uxy v d) (mxz : EvenF gxz Uxz v d) (myz : EvenF gyz Uyz v d)
    (gxy_eq : gxy = (gx + gy) / 2) (Uxy_eq : Uxy = (Ux + Uy) / 2)
    (gxz_eq : gxz = (gx + gz) / 2) (Uxz_eq : Uxz = (Ux + Uz) / 2)
    (gyz_eq : gyz = (gy + gz) / 2) (Uyz_eq : Uyz = (Uy + Uz) / 2) :
    TriCases gx gy gz Ux Uy Uz v d := by
  unfold TriCases
  rcases hx with ox | fx <;> rcases hy with oy | fy <;> rcases hz with oz | fz
  · exact (pair_on ox oy mxy gxy_eq Uxy_eq).elim
  · exact (pair_on ox oy mxy gxy_eq Uxy_eq).elim
  · exact (pair_on ox oz mxz gxz_eq Uxz_eq).elim
  · rcases pair_off fy fz myz gyz_eq Uyz_eq with ⟨l, h⟩ | ⟨h, l⟩
    · exact Or.inl ⟨ox, ⟨l, fy.2⟩, ⟨h, fz.2⟩⟩
    · exact Or.inr (Or.inl ⟨ox, ⟨h, fy.2⟩, ⟨l, fz.2⟩⟩)
  · exact (pair_on oy oz myz gyz_eq Uyz_eq).elim
  · rcases pair_off fx fz mxz gxz_eq Uxz_eq with ⟨l, h⟩ | ⟨h, l⟩
    · exact Or.inr (Or.inr (Or.inl ⟨⟨l, fx.2⟩, oy, ⟨h, fz.2⟩⟩))
    · exact Or.inr (Or.inr (Or.inr (Or.inl ⟨⟨h, fx.2⟩, oy, ⟨l, fz.2⟩⟩)))
  · rcases pair_off fx fy mxy gxy_eq Uxy_eq with ⟨l, h⟩ | ⟨h, l⟩
    · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inl ⟨⟨l, fx.2⟩, ⟨h, fy.2⟩, oz⟩))))
    · exact Or.inr (Or.inr (Or.inr (Or.inr (Or.inr ⟨⟨h, fx.2⟩, ⟨l, fy.2⟩, oz⟩))))
  · exfalso
    have p1 := pair_off fx fy mxy gxy_eq Uxy_eq
    have p2 := pair_off fx fz mxz gxz_eq Uxz_eq
    have p3 := pair_off fy fz myz gyz_eq Uyz_eq
    rcases p1 with ⟨a1, a2⟩ | ⟨a1, a2⟩ <;> rcases p2 with ⟨b1, b2⟩ | ⟨b1, b2⟩ <;>
      rcases p3 with ⟨c1, c2⟩ | ⟨c1, c2⟩ <;> linarith

set_option maxHeartbeats 20000000 in
/-- The linear step: the nine vertices of the triangles of `B(000)`, `B(110)`, `B(101)`, each triangle in one of
its six cases, give inequalities on `a, c, u, v, d` with no solution (216 cases, each closed by `linarith`). -/
theorem nine (a0 a1 a2 c u0 u1 u2 v d : ℝ)
    (t0 : TriCases (a0 * (3/4) + a1 * (-1/4) + a2 * (-1/4) + c) (a0 * (-1/4) + a1 * (3/4) + a2 * (-1/4) + c) (a0 * (-1/4) + a1 * (-1/4) + a2 * (3/4) + c)
        (u0 * (3/4) + u1 * (-1/4) + u2 * (-1/4)) (u0 * (-1/4) + u1 * (3/4) + u2 * (-1/4)) (u0 * (-1/4) + u1 * (-1/4) + u2 * (3/4)) v d)
    (t1 : TriCases (a0 * (1/4) + a1 * (5/4) + a2 * (-1/4) + c) (a0 * (5/4) + a1 * (1/4) + a2 * (-1/4) + c) (a0 * (5/4) + a1 * (5/4) + a2 * (3/4) + c)
        (u0 * (1/4) + u1 * (5/4) + u2 * (-1/4)) (u0 * (5/4) + u1 * (1/4) + u2 * (-1/4)) (u0 * (5/4) + u1 * (5/4) + u2 * (3/4)) v d)
    (t2 : TriCases (a0 * (1/4) + a1 * (-1/4) + a2 * (5/4) + c) (a0 * (5/4) + a1 * (3/4) + a2 * (5/4) + c) (a0 * (5/4) + a1 * (-1/4) + a2 * (1/4) + c)
        (u0 * (1/4) + u1 * (-1/4) + u2 * (5/4)) (u0 * (5/4) + u1 * (3/4) + u2 * (5/4)) (u0 * (5/4) + u1 * (-1/4) + u2 * (1/4)) v d) : False := by
  simp only [TriCases, On, Lo, Hi] at t0 t1 t2
  rcases t0 with t0 | t0 | t0 | t0 | t0 | t0 <;> rcases t1 with t1 | t1 | t1 | t1 | t1 | t1 <;>
    rcases t2 with t2 | t2 | t2 | t2 | t2 | t2 <;> casesm* _ ∧ _ <;> linarith

open Neuron.Gate Neuron.TwoGate

/-- No `TwoGate` computes 3-bit parity at radius `1/4` (the content of P2−). -/
theorem P2core {a : Fin 3 → ℝ} {c : ℝ} {u : Fin 3 → ℝ} {v d : ℝ}
    (h : ComputesPar (TwoGate a c u v d) (1 / 4)) : False := by
  -- the triangle of B(000): vertices in B(100), B(010), B(001); midpoints in B(000)
  have ix1 : InBallL (1 / 4) ![true, false, false] ![3/4, -1/4, -1/4] := by ball_tac
  have x1 := pt_odd h ![true, false, false] (3/4) (-1/4) (-1/4) (by simp [par]) ix1
  have ix2 : InBallL (1 / 4) ![false, true, false] ![-1/4, 3/4, -1/4] := by ball_tac
  have x2 := pt_odd h ![false, true, false] (-1/4) (3/4) (-1/4) (by simp [par]) ix2
  have ix3 : InBallL (1 / 4) ![false, false, true] ![-1/4, -1/4, 3/4] := by ball_tac
  have x3 := pt_odd h ![false, false, true] (-1/4) (-1/4) (3/4) (by simp [par]) ix3
  have im12 : InBallL (1 / 4) ![false, false, false] ![1/4, 1/4, -1/4] := by ball_tac
  have m12 := pt_even h ![false, false, false] (1/4) (1/4) (-1/4) (by simp [par]) im12
  have im13 : InBallL (1 / 4) ![false, false, false] ![1/4, -1/4, 1/4] := by ball_tac
  have m13 := pt_even h ![false, false, false] (1/4) (-1/4) (1/4) (by simp [par]) im13
  have im23 : InBallL (1 / 4) ![false, false, false] ![-1/4, 1/4, 1/4] := by ball_tac
  have m23 := pt_even h ![false, false, false] (-1/4) (1/4) (1/4) (by simp [par]) im23
  -- the triangle of B(110): vertices in B(010), B(100), B(111); midpoints in B(110)
  have iy1 : InBallL (1 / 4) ![false, true, false] ![1/4, 5/4, -1/4] := by ball_tac
  have y1 := pt_odd h ![false, true, false] (1/4) (5/4) (-1/4) (by simp [par]) iy1
  have iy2 : InBallL (1 / 4) ![true, false, false] ![5/4, 1/4, -1/4] := by ball_tac
  have y2 := pt_odd h ![true, false, false] (5/4) (1/4) (-1/4) (by simp [par]) iy2
  have iy3 : InBallL (1 / 4) ![true, true, true] ![5/4, 5/4, 3/4] := by ball_tac
  have y3 := pt_odd h ![true, true, true] (5/4) (5/4) (3/4) (by simp [par]) iy3
  have in12 : InBallL (1 / 4) ![true, true, false] ![3/4, 3/4, -1/4] := by ball_tac
  have n12 := pt_even h ![true, true, false] (3/4) (3/4) (-1/4) (by simp [par]) in12
  have in13 : InBallL (1 / 4) ![true, true, false] ![3/4, 5/4, 1/4] := by ball_tac
  have n13 := pt_even h ![true, true, false] (3/4) (5/4) (1/4) (by simp [par]) in13
  have in23 : InBallL (1 / 4) ![true, true, false] ![5/4, 3/4, 1/4] := by ball_tac
  have n23 := pt_even h ![true, true, false] (5/4) (3/4) (1/4) (by simp [par]) in23
  -- the triangle of B(101): vertices in B(001), B(111), B(100); midpoints in B(101)
  have iz1 : InBallL (1 / 4) ![false, false, true] ![1/4, -1/4, 5/4] := by ball_tac
  have z1 := pt_odd h ![false, false, true] (1/4) (-1/4) (5/4) (by simp [par]) iz1
  have iz2 : InBallL (1 / 4) ![true, true, true] ![5/4, 3/4, 5/4] := by ball_tac
  have z2 := pt_odd h ![true, true, true] (5/4) (3/4) (5/4) (by simp [par]) iz2
  have iz3 : InBallL (1 / 4) ![true, false, false] ![5/4, -1/4, 1/4] := by ball_tac
  have z3 := pt_odd h ![true, false, false] (5/4) (-1/4) (1/4) (by simp [par]) iz3
  have io12 : InBallL (1 / 4) ![true, false, true] ![3/4, 1/4, 5/4] := by ball_tac
  have o12 := pt_even h ![true, false, true] (3/4) (1/4) (5/4) (by simp [par]) io12
  have io13 : InBallL (1 / 4) ![true, false, true] ![3/4, -1/4, 3/4] := by ball_tac
  have o13 := pt_even h ![true, false, true] (3/4) (-1/4) (3/4) (by simp [par]) io13
  have io23 : InBallL (1 / 4) ![true, false, true] ![5/4, 1/4, 3/4] := by ball_tac
  have o23 := pt_even h ![true, false, true] (5/4) (1/4) (3/4) (by simp [par]) io23
  have t0 := tri_lemma x1 x2 x3 m12 m13 m23 (by ring) (by ring) (by ring) (by ring) (by ring) (by ring)
  have t1 := tri_lemma y1 y2 y3 n12 n13 n23 (by ring) (by ring) (by ring) (by ring) (by ring) (by ring)
  have t2 := tri_lemma z1 z2 z3 o12 o13 o23 (by ring) (by ring) (by ring) (by ring) (by ring) (by ring)
  exact nine (a 0) (a 1) (a 2) c (u 0) (u 1) (u 2) v d t0 t1 t2

end Neuron.ParityLB

end
