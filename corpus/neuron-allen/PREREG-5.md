# PREREG-5 — two gates for robust XOR, and a serial parity chain

**Status.** Sealed by the commit that adds this file as `corpus/neuron-allen/PREREG-5.md`, before any proof of the
items is attempted (rule I8). Drafted 2026-12-11 by Claude (the AI model), which wrote no proof.
**Credit.** The constructions of E1 and E4 were proposed in a review by ChatGPT (OpenAI), received by the operator on
11 December 2026, with a hand derivation and exact boundary checks; credited by name on the operator's word of that
day. Seen before the seal (disclosed): that derivation, and the lane lead's own hand derivation and exact check of E1
and E4 on a grid of radii and offsets for L = 2 to 5 (scratch, not kept as evidence; no kernel has run). The red
control witnesses below were computed by hand.

## The objects (PREREG-2's, imported, not edited)

- Reals; Booleans read as 0 and 1 (`ind`); the canonical gate `G(t) = 1 iff 0 < t ≤ 1`; `q(s) = G(s − 1/2)`.
- The closed unclipped infinity-norm ball of radius `r` around a Boolean point `b ∈ {0,1}^L`: every `y ∈ ℝ^L` with
  `|y_i − ind b_i| ≤ r` for every `i`.
- The circuit convention (stated so it is not read in): a circuit is a finite list of canonical gates; each gate reads
  an affine combination of the raw inputs and of earlier gates' outputs, and the last gate is the output. A raw input may
  feed any gate directly. Internal values are exact reals (no internal noise). Gate count = the length of the list;
  depth = the longest chain of gates.

## The items

**E1 · two gates, noise below 1/2.** For every `0 ≤ r < 1/2`, every vertex `(b₁, b₂)` and every `y` in its closed
ball of radius `r`: `G(q(y₁) + y₂ − 1/2) = b₁ xor b₂`.

**E2 · one gate cannot, at any radius from 1/4.** For every `r ≥ 1/4` there are no `w₁, w₂, c` such that for every
vertex and every `y` in its closed ball of radius `r`: `G(w₁·y₁ + w₂·y₂ + c) = b₁ xor b₂`. (Follows from PREREG-2's
N6, the balls growing with `r`; proved here as stated, N6 may be imported.)

**E3 · two is the least.** Under the circuit convention above, for every `1/4 ≤ r < 1/2`: a circuit of one gate does
not compute XOR on the balls of radius `r` (E2) and the circuit of E1, two gates of depth 2, does (E1). Stated as the
conjunction of E1 and E2 restricted to that range; no claim about circuits outside the convention.

**E4 · the serial parity chain.** For `L ≥ 1` and `y ∈ ℝ^L`, let `h₁ = q(y₁)` and `h_k = G(h_{k−1} + y_k − 1/2)`
for `2 ≤ k ≤ L`. For every `0 ≤ r < 1/2`, every `b ∈ {0,1}^L` and every `y` in its closed ball of radius `r`:
(a) every `h_k` equals the parity of `b₁ … b_k`; (b) `h_L` equals the parity of `b`.

**E5 · its size.** The chain of E4 has exactly `L` gates and depth `L` (as a circuit under the convention);
PREREG-2's restored tree (N9c) has `2L − 1` gates. For `L ≥ 2`, `L < 2L − 1`.

## Out of scope, stated so it is not read in

Whether fewer than `L` gates suffice for `L`-bit parity at `1/4 ≤ r < 1/2` (open here; no claim of minimality for
`L ≥ 3`); latency, energy or any hardware measure (the chain is deeper than the tree: depth `L` against
`⌈log₂ L⌉ + 1`); internal noise; learning; anything about a living cell.

## The deciders (two kernels, rule D3)

Lean 4 (Mathlib), exported and accepted by nanoda and con-leche, axioms `propext`, `Classical.choice`, `Quot.sound`
only; HOL4 (trindemossen-2-v10), tag check (oracle DISK_THM only, no axiom, no hypothesis) and a statement check by a
second writing. Two Claude agents (model opus), apart, new files only; PREREG-2's definitions imported, not edited.
The Lean writer gets this file, PREREG-2.md and the Lean sources under instruments/neuron-allen/lean/Neuron/Gate/;
the HOL4 writer gets this file, PREREG-2.md and instruments/neuron-allen/hol4/net/. Neither sees the other's new
files until both have reported.

## Verdicts

CERTIFIED: both kernels accept the item as written and every control fired. REFUTED: a kernel accepts its negation.
REFUSED: statement (an item cannot be written as worded), resources, or control (a required control does not fire, or
the kernels disagree).

## Red controls (rule I9), each must fire

1. E1 at `r = 1/2` is false: its negation is proved at the vertex `(1, 0)`, `y = (1/2, 0)` (q(1/2) = G(0) = 0, so the
   output is G(−1/2) = 0, not 1), and E1's proof does not close on `r ≤ 1/2`.
2. E1 without the restoring gate, `G(y₁ + y₂ − 1/2)`, is false at `r = 1/4`: its negation is proved at the vertex
   `(1, 0)`, `y = (3/4, −1/4)` (the output is G(0) = 0, not 1), and E1's proof does not close on it.
3. E4 with the chain's bias `− 1/2` replaced by `0` is false at `L = 2`, `r = 1/4`: negation proved at `b = (0, 0)`,
   `y = (0, 1/4)` (h₂ = G(1/4) = 1, not 0). (At `r = 0` that variant is right on every vertex, so `r = 0` is no witness.)
4. E2 at `r = 1/5` is false: its negation is proved with `w₁ = w₂ = 1`, `c = −1/2` (PREREG-2's N5), and E2's proof does
   not close on it.
5. A theorem closed by `sorry` (Lean) or `cheat` (HOL4) is refused by the axiom and tag checks.
6. A tampered export (E1's statement changed) is refused by both external kernels; a changed HOL4 statement reads
   DIFFERS in the statement check.

## Record (proposed)

`certs/neuron-allen-6.json` by tools/record-lane-v3.js; readers apart (Python reads the Lean side, Node the HOL4 side).
Budget: the Mac only, no pod.
