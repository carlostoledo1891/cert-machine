# PREREG-2 — the hard dendritic neuron as an interval gate, and small circuits of it

Sealed before any proof of the items below is attempted. The source of the statements is a research plan received on
2026-12-10 (notes/neuron-network-2026-12-10/PROGRAM.md, sections 4, 5 and 13); its new statements are proposals,
written there as "candidate proof targets", and they are decided here. The first lane (PREREG.md, Step 3) proved
that the declared two-compartment abstraction computes XOR; nothing here edits it or its record.

What had been seen before this seal: the plan's text, its exact-rational planning numbers (I recomputed u's float
value, the 12515929/6371820 bound and the box margins 333/440, 11/42, 91/440, 79/420 in Python fractions on
2026-12-10; they agree with the plan), and the first lane's Lean file Xor.lean. No proof of any item below has been
written or attempted.

## The objects

- Reals throughout; Booleans read as 0 and 1 (`ind`).
- The canonical hard neuron `G(t) = 1 iff 0 < t ≤ 1`.
- The source-linked rule, for `b : ℝ`, `d > 0`: `D_{b,d}(z) = 0` if `z ≤ b`, `exp(−(z − b)/d)` if `z > b`;
  the hard neuron `H_{b,d,g,θ}(z) = 1 iff g·D_{b,d}(z) ≥ θ`.
- The nominal point `b = 39`, `d = 117/10`, `g = 1`, `θ = 1/2`; `u = b + d·log(g/θ)`.
- The closed unclipped infinity-norm ball of radius `r` around a Boolean vertex `(b₁, b₂)`: every `y ∈ ℝ²` with
  `|y₁ − ind b₁| ≤ r` and `|y₂ − ind b₂| ≤ r`.

## The items

**N1 · interval equivalence.** For every `b`, `d > 0`, `g > 0`, `θ`, `z`:
(a) if `0 < θ < g`: `H(z) ↔ b < z ∧ z ≤ b + d·log(g/θ)`;
(b) if `θ ≥ g`: `¬ H(z)`;
(c) if `θ ≤ 0`: `H(z)`.

**N2 · canonical normalization.** For `0 < θ < g`, `d > 0`, with `u = b + d·log(g/θ)`:
(a) `H(z) ↔ G((z − b)/(u − b))` for every `z`;
(b) for every `n`, `v : Fin n → ℝ`, `c : ℝ` there are `v'`, `c'` with `H(v·x + c) ↔ G(v'·x + c')` for every
`x : Fin n → ℝ`, and conversely for every `v'`, `c'` there are `v`, `c` with the same equivalence for every `x`
(the two affine-input families are the same set of functions).

**N3 · unequal-input XOR, exact condition.** For `b > 0`, `d > 0`, `g > 0` and every `a₁, a₂, θ`: the unit
`x ↦ H(a₁·ind x₁ + a₂·ind x₂)` computes XOR on `{0,1}²` iff
`a₁ > b ∧ a₂ > b ∧ g·exp(−(a₁ + a₂ − b)/d) < θ ∧ θ ≤ g·exp(−(max a₁ a₂ − b)/d)`.
**N3n.** For `b > 0`, `d > 0`, `g ≤ 0`: no `a₁, a₂, θ` make that unit compute XOR.

**N4 · a rational robustness box.** For every `a₁, a₂ ∈ [159/4, 161/4]`, `b ∈ [77/2, 79/2]`, `d ∈ [11, 25/2]`,
`g ∈ [9/10, 11/10]`, `θ ∈ [9/20, 11/20]` and every `e : Bool → Bool → ℝ` with `|e x₁ x₂| ≤ 1/10`:
`g·D_{b,d}(a₁·ind x₁ + a₂·ind x₂) + e x₁ x₂ ≥ θ ↔ (x₁ xor x₂)` for all four inputs.

**N5 · one gate, noise below 1/4.** For every `0 ≤ r < 1/4`, every vertex and every `y` in its closed ball of
radius `r`: `G(y₁ + y₂ − 1/2) = b₁ xor b₂`.

**N6 · one gate cannot reach 1/4.** There are no `w₁, w₂, c` such that for every vertex and every `y` in its closed
ball of radius `1/4`: `G(w₁·y₁ + w₂·y₂ + c) = b₁ xor b₂`.

**N7 · three gates with restoration, noise below 1/2.** With `q(s) = G(s − 1/2)`: for every `0 ≤ r < 1/2`, every
vertex and every `y` in its closed ball of radius `r`: `G(q(y₁) + q(y₂) − 1/2) = b₁ xor b₂`.

**N8 · 1/2 is the limit for any classifier.** For every `r ≥ 1/2` there is no `f : ℝ × ℝ → Bool` such that for
every vertex and every `y` in its closed ball of radius `r`, `f y = b₁ xor b₂`.

**N9 · parity trees.** For binary trees whose leaves name input positions and whose internal nodes are the gate
`(h₁, h₂) ↦ G(h₁ + h₂ − 1/2)`:
(a) every tree computes, on every Boolean input, the XOR of the bits at its leaves;
(b) the number of internal nodes is the number of leaves minus one;
(c) the restored tree (each leaf `i` read through `q(y_i)`) computes that XOR on every `y` whose coordinates each
lie within `r` of a Boolean value, for every `0 ≤ r < 1/2`; its gate count is `2·leaves − 1`.

**N10 · the nominal point with input noise.** With `b = 39`, `d = 117/10`, `g = 1`, `θ = 1/2`, the unit
`y ↦ H(43·(y₁ + y₂))` computes `b₁ xor b₂` on the closed ball of radius `9/200` around every vertex.

**N11 · u at the nominal point.** `47.10982201255012 < 39 + (117/10)·log 2 < 47.10982201255138`.

## The deciders (two kernels, rule D3)

- **Lean 4** (the first lane's toolchain, leanprover/lean4:v4.35.0, its Mathlib pin), new files beside the first
  lane's under instruments/neuron-allen/lean/Neuron/ (Xor.lean and the other pinned files are not edited). The
  kernel's check, and the external kernel check the first lane used on its export.
- **HOL4** (the first lane's build, trindemossen-2-v10), new theories under instruments/neuron-allen/hol4/, written
  apart from the Lean proofs: the HOL4 writer gets this file and HOL4's own libraries, not the Lean files.
- The axiom and tag checks of the first lane: Lean's `#print axioms` lists only `propext`, `Classical.choice`,
  `Quot.sound`; HOL4's tag check reads every theorem from disk, oracle DISK_THM only.

## Verdicts

- **CERTIFIED**: both kernels accept the item as written (each sub-item counted).
- **REFUTED**: a kernel accepts the negation of the item as written (one kernel suffices; the second is asked to
  confirm it, and its outcome is reported).
- **REFUSED**: anything else, with its kind (resources when a writer runs out; statement when an item turns out to
  be ill-posed as written, with the reason, and the item is not rewritten into a provable one here: a corrected
  statement is a numbered amendment and a new item).

## Red controls (rule I9), each must fire

For each kernel: (1) N1(a) with `z < b + d·log(g/θ)` (strict) is not proved by the N1 proof, and its negation is
proved at a witness; (2) N5 at `r = 1/4` is false (the vertex (1,0) ball holds `y = (3/4, 1/4)`, where `G(0) = 0`);
(3) N7 at `r = 1/2` is false; (4) N3 with `≤` for `<` on its left side is false; (5) a theorem closed by `sorry`
(Lean) or `cheat` (HOL4) is caught by the axiom or tag check. A control that does not fire makes every item of
that kernel REFUSED for control.

## Out of scope, stated so it is not read in

Trained networks, Fashion-MNIST, the Allen raw-data bridge, any temporal or compartmental model: other steps of the
plan, each with its own pre-registration. Nothing here is a statement about a living cell; N4's box and N10's radius
are synthetic numbers in model coordinates, not measured biological noise.

Budget: no pod; local Mac only. Writers: two Claude agents (model opus), one per kernel, written apart.

## Amendment 1 (2026-12-10T19:52:00Z, after the Lean writer's report, before the HOL4 writer's)

**What had been seen.** The Lean side's results (every item proved as written, the five red controls fired, nanoda
and con-leche accept the export and refuse a tampered one); the HOL4 side had not reported.

**Changes.**
1. **Red control (2) named the wrong point.** At `y = (3/4, 1/4)` the input is `1/2` and `G(1/2) = 1`, the right
   answer for the vertex (1,0); it is not a counterexample (the Lean side proved that too). The control's statement is
   unchanged, "N5 at r = 1/4 is false"; its witness is `y = (3/4, −1/4)` in the ball of (1,0), where the input is 0
   and `G(0) = 0`. The parenthesis above was the lane lead's error, not the writers'.
2. **Readings the writers had to fix, recorded so they are not read as changes:** `G` and `H` take the values 0 and 1
   in ℝ, so one gate's output can feed the next (N7, N9); "`H(z)`" as a statement is `H(z) = 1`; "= b₁ xor b₂" is
   `= ind(b₁ xor b₂)`; in N4 the bound `|e x₁ x₂| ≤ 1/10` holds on all four inputs; in N2(b) `v·x` is `∑ᵢ vᵢxᵢ`;
   in N9 leaves name positions of any type, a position named by several leaves counts each time, "within r of a
   Boolean value" means there is a Boolean input `x` with `|y_i − ind x_i| ≤ r` for every `i`, and the restored
   tree's gate count is one per leaf plus one per internal node.
