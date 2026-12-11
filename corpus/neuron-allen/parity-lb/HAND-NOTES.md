# HAND-NOTES — what the drafter saw by hand before the seal of PREREG-6

Written 2026-12-11 (date -u read at 02:41:50Z before drafting) by Claude (the AI model), the drafter of
PREREG-6.draft.md. Pencil only: no search, no solver, no proof assistant and no script was run on any L = 3
question. Nothing here is evidence; it is disclosed so that the seal can say what had been seen (rule I8). Each
point is marked SEEN (the drafter believes it and wrote the argument) or PARTIAL (an argument that covers a case only).

Notation as in the draft: `G(t) = 1 iff 0 < t ≤ 1`; `C_b = b + [−r, r]^3` the closed unclipped ∞-norm ball around
`b ∈ {0,1}^3`; a two-gate circuit is `h = G(a·y + c)`, `out = G(u·y + v·h + d)` with `a, u ∈ ℝ^3`, `c, v, d ∈ ℝ`.

## 1. Monotone in r (SEEN)

`C_b` at radius `r'` is inside `C_b` at radius `r` when `r' ≤ r`. So a circuit that computes parity at `r` computes
it at every `r' ≤ r`, and the set of radii at which some two-gate circuit works is a down-set of `[0, ∞)`. Consequence
for the draft: "none at r = 1/4" and "none at every r in [1/4, 1/2)" are the same fact; and "some at r = 1/4" leaves
open only where the threshold lies in `[1/4, 1/2]`.

## 2. Below 1/4, two gates suffice (SEEN)

`h = G(y1 + y2 − 1/2)`, `out = G(h + y3 − 1/2)`. On `C_b`, `y1 + y2 − 1/2` lies in `b1 + b2 − 1/2 ± 2r`; for
`r < 1/4` that is below 0 when `b1 + b2 = 0`, inside `(0, 1)` when it is 1, above 1 when it is 2, so `h = b1 xor b2`
exactly (this is PREREG-2's N5 with `y3` ignored). Then `h + y3 − 1/2` lies in `h + b3 − 1/2 ± r`, inside `(0, 1]`
exactly when `h + b3 = 1`, for every `r < 1/2` (this is E1's second gate with `h` clean). So the threshold of item 1 is
at least 1/4. This is why the operator's question starts at 1/4, and it is the draft's item P1 and calibration C1.

At `r = 1/4` the same circuit fails only on edges of balls: in the ball of `(1,0,0)` at `y = (3/4, −1/4, 0)`,
`y1 + y2 − 1/2 = 0`, `h = G(0) = 0`, `out = G(−1/2) = 0`, not 1 (likewise `(0,1,·)`); in the balls of `(1,1,·)` where
`y1 = y2 = 3/4`, `h = G(1) = 1` though `b1 xor b2 = 0`. Each failure sits on an end of the half-open window; a sampling
check would not find it. Used as red control R2.

## 3. The no-noise circuit is fragile at every r > 0 (SEEN)

The operator's brief names `h = [s ≥ 2]` with `s = y1 + y2 + y3` and `out = G(s − 2h)`. Written with the canonical gate:
`h = G((s − 1)/2)` (1 iff `1 < s ≤ 3`), `out = G(s − 2h)`. At `r = 0` it is right on all eight vertices. At every
`0 < r ≤ 1/3` it fails at the vertex `000`, `y = (r, r, r)`: `h = G((3r − 1)/2) = 0`, `out = G(3r) = 1`, not 0; at
larger `r` it fails by point 1.
Centred: `h = G((s − 3/2)/2)`, `out = G(s − 2h − 1/2)` works exactly for `r < 1/6` (the sum carries noise `3r`). Used as
calibration C2 and red control R1.

## 4. One case of the lower bound at r ≥ 1/4 (PARTIAL; the answer is NOT seen)

Let `f = u·y + d`. On `C_b` the image of `f` is the closed interval `u·b + d ± r‖u‖₁`. Two cubes that differ in
coordinate `j` have disjoint images exactly when `|u_j| > 2r‖u‖₁`; at `r ≥ 1/4` that asks `|u_j| > ‖u‖₁/2`, which at
most one coordinate can satisfy. Call the other two coordinates non-dominant for `u` (all three, if none dominates).

Two cubes of opposite parity whose parts on the same side of the first gate (both in `A = {h = 1}`, or both in its
complement) have overlapping `f`-images cannot be told apart by the output gate, which applies the same window to both.
If every cube lies wholly inside `A` or wholly outside it, then across each non-dominant coordinate `j` neighbouring
cubes must lie on opposite sides of `A`. With two non-dominant coordinates `j, k`, on the slice `y_i = b_i` of the
remaining coordinate the first gate alone computes XOR (or its complement, which a reflection `y_j ↦ 1 − y_j` turns
into XOR) of `(b_j, b_k)` on squares of radius `r ≥ 1/4`; PREREG-2's N6 (certified) says one gate cannot. So that case
is impossible.

Not covered: circuits whose first gate cuts some cube (part of a cube in `A`, part outside). The drafter stopped here,
on purpose, before trying that case: the remaining case is the substance of item P2, and working it out by hand is a
proof attempt that belongs after the seal. The drafter's expectation, written down so it can be compared with the
outcome: P2− (no two-gate circuit at r = 1/4) more likely than not; not seen, not proved.

## 5. Other L (SEEN, recorded for the operator's later question; not an item of PREREG-6)

The chain of point 2 extends: `h1 = G(y1 + y2 − 1/2)`, `h_k = G(h_{k−1} + y_{k+1} − 1/2)` computes L-bit parity with
`L − 1` gates for every `r < 1/4` and `L ≥ 2`. So "L gates is the least" can only hold, if at all, from `r = 1/4`.

## Sources read

- R. Impagliazzo, R. Paturi, M. E. Saks, "Size–depth tradeoffs for threshold circuits", SIAM J. Comput. 26(3),
  693–707, 1997, <https://cseweb.ucsd.edu/~paturi/myPapers/pubs/ImpagliazzoPaturiSaks_1997_siamjc.pdf> (fetched
  2026-12-11, sha256 45adc5bac49ec04dd4ee12c194dca0eab8b7ef7730f04c0714aaa034761036fd; abstract and introduction read).
  Its gate bound for parity, at least `(n/2)^{1/(2(d−1))}` gates at depth `d`, is asymptotic and for linear threshold
  (half-space) gates on Boolean inputs; it does not speak to window gates, to input noise, or to `n = 3` exactly.
- Two web searches (threshold-circuit gate bounds for parity; interval or multithreshold gates with noisy inputs)
  found nothing on window gates under ∞-norm input noise. That is "nothing found by two searches", not "none exists".
