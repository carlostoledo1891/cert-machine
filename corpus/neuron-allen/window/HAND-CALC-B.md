# HAND-CALC-B — the branched unit (PREREG-3 Part B): which candidate statements are true, checked before they were written

Companion to PREREG-3.draft.md, Part B. Written 2026-12-10 (UTC). Outcome-blind preflight: no proof in a kernel, no
data. The arithmetic below was done by hand and re-run by `toy_check_b.py` in this folder (`python3 -I
toy_check_b.py`, standard library `fractions` only; `exp` is enclosed by a Taylor sum with an explicit remainder, so
every "≥ 1/2" printed is a proved inequality about the rational enclosure, not a float comparison). These checks are
tests and hand arguments, not kernel proofs; they are disclosed in the draft as seen before the seal.

## 0. The objects (from PREREG-2, quoted)

`corpus/neuron-allen/PREREG-2.md` 16-18 (Lean: `instruments/neuron-allen/lean/Neuron/Gate/Interval.lean` 21, 27, 30,
33; HOL4: `instruments/neuron-allen/hol4/net/netScript.sml` 24-41):

- `D_{b,d}(z) = 0` if `z ≤ b`, `exp(−(z − b)/d)` if `z > b`;
- `H_{b,d,g,θ}(z) = 1` iff `g·D_{b,d}(z) ≥ θ`;
- `G(t) = 1` iff `0 < t ≤ 1`; `ind true = 1`, `ind false = 0`.
- The nominal point `b = 39`, `d = 117/10`, `g = 1`, `θ = 1/2`, `u = b + d·log 2 ∈ (47.1098220118, 47.1098220131)`
  (the script certifies `log 2 ∈ (0.6931471805, 0.6931471806)` by exp enclosures; PREREG-2 N11 is tighter).

Under the nominal point, by PREREG-2 N1(a): `H(z) = 1 ⇔ 39 < z ≤ u`. So integer `z` fires iff `40 ≤ z ≤ 47`.

## 1. One unit cannot compute 3-bit parity (B1) — TRUE

**Core lemma.** Let `ℓ(x) = c + w₁x₁ + w₂x₂ + w₃x₃` on `{0,1}³` and `J ⊆ ℝ` convex. It is not the case that
`ℓ(x) ∈ J ⇔ x₁ ⊕ x₂ ⊕ x₃` for all `x`.

*Proof by hand.* Suppose it is. Let `s = w₁ + w₂`. Slice `x₃ = 0`: `c + w₁ ∈ J` and `c + w₂ ∈ J` (odd);
`c ∉ J` and `c + s ∉ J` (even). A point outside a convex `J ⊆ ℝ` lies below all of `J` or above all of `J`. The
midpoint of `c` and `c + s` equals the midpoint of `c + w₁` and `c + w₂`, which is in `J`; so `c` and `c + s` are not
on the same side: one is below `J`, the other above, and `J` lies inside the open interval between them, of length
`|s|`. Slice `x₃ = 1`: `c + w₃` (one bit) and `c + w₃ + s` (three bits) are both odd, so both in `J`; they are `|s|`
apart. Two points of an open interval of length `|s|` are less than `|s|` apart. Contradiction. ∎

*Even parity.* Flipping `x₁` (`x₁ ↦ 1 − x₁`) keeps `ℓ` affine (`c' = c + w₁`, `w₁' = −w₁`) and swaps odd and even,
so even parity is not the preimage of a convex set either.

*The unit.* The firing set `Z = {z : g·D(z) ≥ θ}` (with `d > 0`, any `b`, `g`, `θ`):
- `g > 0`: `Z` is `∅`, `ℝ` or `(b, u]` (PREREG-2 N1): convex.
- `g = 0`: `Z = ℝ` (`θ ≤ 0`) or `∅`: convex.
- `g < 0`: the complement `{z : D(z) > θ/g}` is `ℝ` (`θ/g < 0`), `(b, ∞)` (`θ = 0`), `(b, b + d·log(g/θ))`
  (`0 < θ/g < 1`) or `∅` (`θ/g ≥ 1`), because `D` is 0 on `(−∞, b]` and strictly decreasing from 1 on `(b, ∞)`:
  convex.
So either the 1-set or the 0-set of `x ↦ H(w·x + c)` is the preimage of a convex set under an affine map, and
the core lemma (odd, or even) excludes parity. ∎

*Exact check (`toy_check_b.py`).* Fourier–Motzkin elimination in exact fractions over the six unknowns
`(w₁, w₂, w₃, c, α, β)` with `J = [α, β]` (no loss: a convex `J` can be shrunk to the hull of the four odd values)
and a margin of 1 for the four even points (no loss: scale everything by a positive factor), one system for each of
the 2⁴ choices of side (below or above) for the even points: **0 of 16 feasible** for odd parity, **0 of 16** for
even parity. Sanity of the same code: all **16 of 16** two-input functions are feasible. A random search of 20,000
single units with integer/rational parameters (any sign of `g` and `θ`), decided exactly: **0** compute 3-bit parity.

## 2. One unit computes every function of 1 or 2 inputs (B2) — TRUE, with a pinned table

At the nominal point; `x = (x₁, x₂)`; columns `f(00), f(01), f(10), f(11)` where `01` is `x₁ = 0, x₂ = 1`;
`z = w₁x₁ + w₂x₂ + c`.

| f(00,01,10,11) | function | w₁ | w₂ | c | z on 00, 01, 10, 11 |
|---|---|---|---|---|---|
| 0000 | false | 0 | 0 | 0 | 0, 0, 0, 0 |
| 1111 | true | 0 | 0 | 43 | 43, 43, 43, 43 |
| 0011 | x₁ | 43 | 0 | 0 | 0, 0, 43, 43 |
| 0101 | x₂ | 0 | 43 | 0 | 0, 43, 0, 43 |
| 1100 | ¬x₁ | −43 | 0 | 43 | 43, 43, 0, 0 |
| 1010 | ¬x₂ | 0 | −43 | 43 | 43, 0, 43, 0 |
| 0001 | x₁ ∧ x₂ | 43 | 43 | −43 | −43, 0, 0, 43 |
| 0110 | x₁ ⊕ x₂ | 43 | 43 | 0 | 0, 43, 43, 86 |
| 1001 | ¬(x₁ ⊕ x₂) | −43 | 43 | 43 | 43, 86, 0, 43 |
| 1000 | ¬(x₁ ∨ x₂) | −43 | −43 | 43 | 43, 0, 0, −43 |
| 0010 | x₁ ∧ ¬x₂ | 43 | −43 | 0 | 0, −43, 43, 0 |
| 0100 | ¬x₁ ∧ x₂ | −43 | 43 | 0 | 0, 43, −43, 0 |
| 0111 | x₁ ∨ x₂ | 3 | 3 | 38 | 38, 41, 41, 44 |
| 1110 | ¬(x₁ ∧ x₂) | −3 | −3 | 44 | 44, 41, 41, 38 |
| 1011 | x₁ ∨ ¬x₂ | 3 | −3 | 41 | 41, 38, 44, 41 |
| 1101 | ¬x₁ ∨ x₂ | −3 | 3 | 41 | 41, 44, 38, 41 |

Values used: `−43, 0, 38` (≤ 39: `D = 0`, does not fire), `41, 43, 44` (fire: `D(44) = e^{−5/11.7} ≈ 0.652 ≥ 1/2`,
and `D` is decreasing on `(39, ∞)`), `86` (`D(86) = e^{−47/11.7} ≈ 0.0180 < 1/2`). The one-input functions: false
`(w, c) = (0, 0)`, true `(0, 43)`, `x` `(43, 0)`, `¬x` `(−43, 43)`.

Why OR needs the narrow weights: with `z ∈ {0, 43, 86}` levels only, three equal "true" values force `w = 0`; OR is
realized instead with all three true values inside `(39, u]`. (A first automatic search gave a valid table with
values 47 and 48, within 0.11 of `u`; it was replaced by this one, whose closest value to an end is 38 or 44.)

*Exact check.* Every entry decided by the exact enclosure: all 16 and all 4 correct. Together with §1: **3 is the
least number of inputs at which some Boolean function is out of reach of one unit**, and 3-bit parity is a witness.

## 3. Two branches compute 3-bit and 4-bit parity; B branches compute parity of every n ≤ 2B (B3, B4) — TRUE

Design: every branch reads every input with weight 43 (so it sees `z = 43·s − 86·(j − 1)`, `s` = number of ones),
branch `j = 1 … B` has offset `c_j = −86·(j − 1)`, and `b = 39`, `d = 117/10`, `g = 1` on every branch; soma `θ = 1/2`.

- `s = 0`: every `z ≤ 0 ≤ 39`, sum `0 < 1/2`.
- `s = 2m + 1` odd (`m + 1 ≤ B`, i.e. `s ≤ 2B − 1`): branch `m + 1` sees `z = 43`, `D = e^{−4/11.7} ≈ 0.7104 ≥ 1/2`;
  every other term is `≥ 0`. Sum `≥ 1/2`: fires.
- `s = 2m` even (`m ≥ 1`): branch `j ≤ m` sees `z = 86k` with `k = m − j + 1 ∈ {1 … m}`, `D = e^{−(86k − 39)/11.7}`;
  branches `j > m` see `z ≤ 0`, `D = 0`. Sum `= e^{−47/11.7} · Σ_{i=0}^{m−1} (e^{−86/11.7})^i <
  e^{−47/11.7} / (1 − e^{−86/11.7}) ≤ (1/4)·2 = 1/2`, using `e^{−47/11.7} < 1/4` and `e^{−86/11.7} ≤ 1/2`.
  Does not fire.

Bounds the kernels need, all from `1 + x ≤ eˣ` and `eˣ ≤ 1/(1 − x)` (`x < 1`): `e^{4/11.7} ≤ 1/(1 − 4/11.7) < 2`;
`e^{5/11.7} ≤ 1/(1 − 5/11.7) < 2` (B2); `e^{47/11.7} ≥ 1 + 47/11.7 > 4`; `e^{86/11.7} ≥ 1 + 86/11.7 > 2`.

*Exact check.* `B = 1 … 6`, every `n ≤ 2B`, every `s ≤ n` (the unit depends on `x` only through `s`): odd sums
`≥ 0.7104`, even sums `≤ 0.01802`. Full enumeration of all inputs for `B = 2`, `n = 3` and `n = 4`: parity computed.
For `B = 1` this is XOR (PREREG-2 N3 territory), and B1 shows `2B` cannot be raised to `2B + 1` when `B = 1`.
**Not settled:** whether `2B` is the limit for `B ≥ 2` (e.g. whether any two-branch unit computes 5-bit parity). The
design above stops at `2B` (at `B = 2`, `s = 5`: sum `≤ 0.00046`), which says nothing about other designs. Dropped.

## 4. The interval enclosure of a branch sum (B5) — the sound version is TRUE, the naive one is FALSE

For a box `lo ≤ x ≤ hi` (coordinatewise): the affine enclosure `zlo = c + Σᵢ (wᵢ ≥ 0 ? wᵢloᵢ : wᵢhiᵢ)`, `zhi = c +
Σᵢ (wᵢ ≥ 0 ? wᵢhiᵢ : wᵢloᵢ)`; the D enclosure `[0, 0]` if `zhi ≤ b`; `[D(zhi), D(zlo)]` if `b < zlo`; `[0, 1]`
otherwise (`D < 1` everywhere, and `D(z) → 1` as `z ↓ b`, so 1 is the least upper bound when `b` is inside); the branch
`[g·Dlo, g·Dhi]` for `g ≥ 0` and `[g·Dhi, g·Dlo]` for `g < 0`; the sum of the branch enclosures.

- *Sound:* by monotonicity of affine maps per coordinate, `D = 0` on `(−∞, b]`, `D` decreasing on `(b, ∞)` with
  values in `(0, 1)`. Random exact test: 4,000 random boxes with 1-3 inputs and 1-3 branches (any sign of `g`),
  10 points each: **0 of 40,000** outside the enclosure.
- *Unsound (red control):* treating `D` as decreasing everywhere (`[D(zhi), D(zlo)]` always): **8,178 of 40,000**
  points outside. Witness: `b = 0`, `d = 1`, `z ∈ [−1, 1]`: the naive upper bound is `D(−1) = 0`, but `D(1/2) =
  e^{−1/2} ≈ 0.607`.
- *Unsound (red control):* the affine enclosure without the sign split, `[w·lo + c, w·hi + c]`: at `w = −1`, `c = 0`,
  box `[0, 1]`, it gives `[0, −1]`, and `x = 0` gives `z = 0 > −1`.
- *Strictness (red control):* "upper bound `≤ θ` decides 0" is false: one branch, `w = 0`, `c = 0`, `b = 0`, `d = 1`,
  `g = 1`, `θ = 0`: the enclosure is `[0, 0]`, `0 ≤ θ`, but the unit fires (`0 ≥ 0`).
- *Dependency overestimation (an item, not a failure):* one input `x ∈ [0, 1]`; branch 1 `z = x`, `b = −1`; branch 2
  `z = −x`, `b = −2`; `d = 1`, `g = 1` on both; soma `θ = 2/5`. Both branches are active on the whole box, so the sum is
  `e^{−(x+1)} + e^{−(2−x)} ≥ 2·e^{−3/2} ≈ 0.446 > 2/5` (AM-GM; equality at `x = 1/2`): the unit is 1 on the whole box.
  The enclosure is `[2e^{−2}, 2e^{−1}] ≈ [0.271, 0.736]`, which straddles `2/5`: unresolved. Bounds: `e^{3/2} < 5`
  (from `e^{1/8} ≤ 8/7` and `(8/7)^12 = 68719476736/13841287201 < 5`), `e² > 5` (`e ≥ 1 + 1 + 1/2 = 5/2`, so `e² ≥ 25/4`),
  `e > 1`. Checked: the enclosure straddles `2/5` exactly; the sum `≥ 2/5` at 101 grid
  points.

## 5. Candidates dropped (not settled here)

- **The exact region** of two-branch parameters computing 3-bit parity (14 or more real parameters; not attempted).
- **"B branches compute parity of at most 2B bits"** for `B ≥ 2` (only `B = 1` is settled, by B1).
- **"Along any line the firing set is a union of at most B intervals."** For `B = 2` and `g₁, g₂ > 0` a hand argument
  suggests it (on each piece between the branches' breakpoints the sum is a positive sum of exponentials, convex, so
  its superlevel set is the complement of an interval there, and the pieces join at most twice), but it was not checked
  exactly, not argued for `B ≥ 3`, and is false-prone with negative gains. Dropped.
