# CALIB: hand computations of K1 to K9, written before the first calibration run

**Written** 2026-12-11T03:29:08Z (date -u read in the command that wrote this line, D9), by a Claude agent (model opus) building
verifier A for DEV-PROTOCOL-R2.md (sealed at commit 4eeb7f59). At this time no line of verifier A, of the LP engine or
of the calibration runner exists, and no calibration run has happened. Section 5 of the protocol asks for this file.

The expectations below are the pass criteria of A's side of the calibration. The machine-readable block at the end is
read by `calib/run_calib.py`; it says the same as the prose, query by query. A verdict that differs from it is a miss,
and a miss is a bug (protocol section 5).

## Conventions (the protocol's, restated)

- `G(t) = 1 iff 0 < t ≤ 1`; `q(s) = G(s − 1/2)`; `S(t) = 1 iff t > 0`; `relu(t) = max(0, t)`;
  `φ(t) = max(0, min(2t, 2 − 2t))` (HAT).
- K1 to K9 use the closed **unclipped** ball: `|y_i − x_i| ≤ r` for every i.
- A circuit's output is its last gate, read as the class (0 or 1); the label of a Boolean vertex b is the parity
  (XOR) of its bits.
- One logit: class 1 iff the logit is > 0, class 0 iff it is < 0; a logit of exactly 0 is wrong for both labels.
- Several logits: correct iff the label's logit is strictly larger than every other; a tie is wrong.
- `R1 = {0, 1/8, 1/4, 3/8, 7/16, 15/32, 1/2 − 2⁻³⁰}` (the radii of K1).
- `R7 = {0, 1/16, 1/8, 3/16, 7/32, 15/64, 1/4 − 2⁻³⁰}` (the same shape below 1/4, for K7 and K9).
- "Root-decided" below means: by the one-pass interval rule at the root, every unit has one case, so A answers with one
  node. Node counts are written as a hand expectation for reading the run, **not** as a pass criterion; the pass
  criterion is the verdict (and, where stated, the exact witness).

## K1 · E1 `G(q(y₁) + y₂ − 1/2)`, every vertex, every r in R1: CERTIFIED (28 queries)

Units: `u0 = G(y₁ − 1/2)` (that is q), `u1 = G(u0 + y₂ − 1/2)`, output u1.

For `0 ≤ r < 1/2` and vertex `(b₁, b₂)`:
- `t0 = y₁ − 1/2 ∈ [b₁ − 1/2 − r, b₁ − 1/2 + r]`. For b₁ = 0 that is inside `[−1, 0)`: case `t ≤ 0`, u0 = 0. For b₁ = 1
  it is inside `(0, 1)`: case `0 < t ≤ 1`, u0 = 1. So u0 = b₁ on the whole ball, decided at the root.
- `t1 = b₁ + y₂ − 1/2 ∈ [b₁ + b₂ − 1/2 − r, b₁ + b₂ − 1/2 + r]`. With s = b₁ + b₂: s = 0 gives a range inside `(−1, 0)`
  (u1 = 0); s = 1 inside `(0, 1)` (u1 = 1); s = 2 inside `(1, 2)` (u1 = 0). So u1 = b₁ xor b₂, decided at the root.
- At `r = 1/2 − 2⁻³⁰` the ranges keep a margin of 2⁻³⁰ from 0 and from 1; at r = 0 they are points.

Every query is CERTIFIED, root-decided (1 node).

## K2 · E1 at r = 1/2: (1,0) REFUTED; per vertex as below (4 queries)

- (0,0), label 0: `y₁ ∈ [−1/2, 1/2]`, `t0 ∈ [−1, 0]`, u0 = 0; `t1 = y₂ − 1/2 ∈ [−1, 0]`, u1 = 0. **CERTIFIED.**
- (0,1), label 1: u0 = 0 as above; `t1 = y₂ − 1/2 ∈ [0, 1]`, and `t1 = 0` at `y₂ = 1/2` gives u1 = 0. **REFUTED**;
  every point `(y₁, 1/2)` of the ball is a witness.
- (1,0), label 1: `t0 = y₁ − 1/2 ∈ [0, 1]`; at `y₁ = 1/2`, u0 = G(0) = 0 and `t1 = y₂ − 1/2 ∈ [−1, 0]`, u1 = 0.
  **REFUTED**; every `(1/2, y₂)` with `y₂ ∈ [−1/2, 1/2]` is a witness (PREREG-5 names `(1/2, 0)`).
- (1,1), label 0: at `y₁ = 1` (u0 = 1) and `y₂ = 1/2`, `t1 = 1`, u1 = G(1) = 1. **REFUTED**; (1, 1/2) is one witness
  of many.

## K3 · planted, no restoring gate, `G(y₁ + y₂ − 1/2)` (8 queries)

`t = y₁ + y₂ − 1/2 ∈ [b₁ + b₂ − 1/2 − 2r, b₁ + b₂ − 1/2 + 2r]`.

At r = 1/4:
- (0,0), label 0: `t ∈ [−1, 0]`, G = 0 everywhere. **CERTIFIED**, root-decided.
- (0,1), label 1: `t ∈ [0, 1]`; t = 0 only at `(−1/4, 3/4)`. **REFUTED, witness exactly (−1/4, 3/4)** (the only wrong
  point).
- (1,0), label 1: `t ∈ [0, 1]`; t = 0 only at `(3/4, −1/4)`. **REFUTED, witness exactly (3/4, −1/4)** (PREREG-5 red
  control 2, as amended in PREREG-2 Amendment 1).
- (1,1), label 0: `t ∈ [1, 2]`; G = 1 only at t = 1, that is at `(3/4, 3/4)`. **REFUTED, witness exactly (3/4, 3/4).**

At r = 1/5 (PREREG-2 N5): ranges `[−9/10, −1/10]`, `[1/10, 9/10]`, `[1/10, 9/10]`, `[11/10, 19/10]`: G = 0, 1, 1, 0,
the labels. All four **CERTIFIED**, root-decided.

## K4 · E4 chain, L = 2..8, every vertex, every r in R1: CERTIFIED (3,556 queries); bias-0 variant (4 queries)

Units: `u0 = G(y₁ − 1/2)`; for k = 2..L, `u_{k−1} = G(u_{k−2} + y_k − 1/2)`; output the last. Label: parity of b.

By induction on k, with r < 1/2: u0 = b₁ (as in K1). If `u_{k−2}` is decided with value p (the parity of `b₁..b_{k−1}`),
`t = p + y_k − 1/2 ∈ [p + b_k − 1/2 − r, p + b_k − 1/2 + r]`, and p + b_k ∈ {0, 1, 2} puts the range strictly inside
`(−1, 0)`, `(0, 1)` or `(1, 2)`, so the unit is decided with value `p xor b_k`. Every query is **CERTIFIED**,
root-decided. Count: (4 + 8 + 16 + 32 + 64 + 128 + 256) vertices × 7 radii = 3,556.

**Bias-0 variant** (PREREG-5 red control 3): L = 2, `u1 = G(u0 + y₂)` (the chain's −1/2 replaced by 0; q unchanged),
r = 1/4. u0 = b₁ as before.
- (0,0), label 0: `t1 = y₂ ∈ [−1/4, 1/4]`; every `y₂ ∈ (0, 1/4]` gives u1 = 1. **REFUTED** (PREREG-5 names
  `(0, 1/4)`).
- (0,1), label 1: `t1 = y₂ ∈ [3/4, 5/4]`; `y₂ > 1` gives 0. **REFUTED.**
- (1,0), label 1: `t1 = 1 + y₂ ∈ [3/4, 5/4]`; `y₂ > 0` gives 0. **REFUTED.**
- (1,1), label 0: `t1 = 1 + y₂ ∈ [7/4, 9/4]`, G = 0. **CERTIFIED**, root-decided.

## K5 · N7 and the restored trees N9(c) with 4 and 8 leaves, every vertex, every r in R1: CERTIFIED (1,932 queries)

- N7: `u0 = q(y₁)`, `u1 = q(y₂)`, `u2 = G(u0 + u1 − 1/2)`.
- Tree with 4 leaves: `q(y₁) .. q(y₄)` (units 0..3), then `G(u0 + u1 − 1/2)`, `G(u2 + u3 − 1/2)`, and the root
  `G(u4 + u5 − 1/2)`: 7 gates (2·4 − 1).
- Tree with 8 leaves: the eight q's, then the four pairs, the two pairs of pairs, the root: 15 gates (2·8 − 1).

For r < 1/2 every q is decided with value b_i (as in K1). An internal gate then reads two decided bits h, h' and no raw
input, so `t = h + h' − 1/2 ∈ {−1/2, 1/2, 3/2}` exactly: cases `t ≤ 0`, `0 < t ≤ 1`, `t > 1`, value h xor h'. Every query
is **CERTIFIED**, root-decided. Count: (4 + 16 + 256) × 7 = 1,932.

## K6 · ReLU, 1-D: logit `relu(y − 1/2) − relu(1/2 − y)`, x = 1, label 1 (10 queries)

For every real y the logit equals `y − 1/2` (for y ≥ 1/2: `(y − 1/2) − 0`; for y < 1/2: `0 − (1/2 − y)`). On
`[1 − ε, 1 + ε]` its minimum is `1/2 − ε`, at `y = 1 − ε`.
- ε in R1 (all < 1/2): minimum > 0. **CERTIFIED.** For ε < 1/2, `t0 = y − 1/2 ∈ [1/2 − ε, 1/2 + ε]` has L > 0 (active)
  and `t1 = 1/2 − y ∈ [−1/2 − ε, −1/2 + ε]` has U < 0 (inactive): root-decided, the LP is exact, its minimum is
  `1/2 − ε`.
- ε = 1/2: the minimum is 0, at y = 1/2 only (a tie, logit 0). **REFUTED, witness exactly 1/2.** (L = 0 makes the
  first ReLU active and U = 0 the second inactive: root-decided; the exact LP's minimum 0 is attained only at y = 1/2.)
- ε = 1/2 + 2⁻³⁰ and ε = 3/4: the minimum is < 0. **REFUTED.**

## K7 · ReLU, 2-D: logit `relu(y₁ − y₂) + relu(y₂ − y₁) − 1/2`, XOR labels (40 queries)

The logit is `|y₁ − y₂| − 1/2`.
- (0,0) and (1,1), label 0 (need logit < 0): `|y₁ − y₂| ≤ 2ε`, maximum `2ε`. Correct everywhere iff `2ε < 1/2`.
- (0,1) and (1,0), label 1 (need logit > 0): `|y₁ − y₂| ≥ 1 − 2ε`, minimum `1 − 2ε`. Correct everywhere iff
  `1 − 2ε > 1/2`.
- ε in R7 (all < 1/4): **CERTIFIED** at all four vertices.
- ε = 1/4: **REFUTED** at all four vertices. Wrong points: (0,0): `(1/4, −1/4)` and `(−1/4, 1/4)`; (1,1): `(5/4, 3/4)`
  and `(3/4, 5/4)`; **(0,1): exactly `(1/4, 3/4)`; (1,0): exactly `(3/4, 1/4)`** (the only wrong points there).
- ε = 1/4 + 2⁻³⁰ and ε = 3/8: **REFUTED** at all four vertices.

Hand expectation for the search (not a pass criterion): at (0,1) and (1,0) with ε < 1/4 both ReLUs are decided at the
root. At (0,0) and (1,1) with ε > 0 both are unstable; the triangle relaxation gives `h0 ≤ (t + 2ε)/2` and
`h1 ≤ (2ε − t)/2` with `t = y₁ − y₂ ∈ [−2ε, 2ε]`, so `h0 + h1 ≤ 2ε` and `−logit ≥ 1/2 − 2ε`: covered at the root for
ε < 1/4. At ε = 1/4 the relaxed minimum is 0; whether A refutes at the root or branches first depends on the LP vertex.

## K8 · 3 classes: logits `relu(y₁)`, `relu(y₂)`, `1/2`; x = (1, 0), label 0 (10 queries)

On the ball `y₁ ∈ [1 − ε, 1 + ε]`, `y₂ ∈ [−ε, ε]`, for ε < 1: `relu(y₁) ≥ 1 − ε` and `relu(y₂) ≤ ε`.
- Correct everywhere iff `1 − ε > 1/2` and `1 − ε > ε`, that is iff ε < 1/2.
- ε in R1: **CERTIFIED** (root-decided: `y₁` stays positive; `relu(y₂)` is unstable for ε > 0, but its triangle bound
  `h ≤ (t + ε)/2 ≤ ε` already gives both margins).
- ε = 1/2: at `y₁ = 1/2` logit 0 equals logit 2 (a tie). **REFUTED**; the wrong set is the segment `y₁ = 1/2`,
  `y₂ ∈ [−1/2, 1/2]`. This is red control 12 (a tie between two logits).
- ε = 1/2 + 2⁻³⁰ and ε = 3/4: **REFUTED.**

## K9 · HAT, 1-D: logit `φ(y) − 1/2`, x = 1/2, label 1 (10 queries)

`φ(y) > 1/2` iff `1/4 < y < 3/4`. The ball is `[1/2 − ε, 1/2 + ε]`.
- ε in R7 (all < 1/4): inside `(1/4, 3/4)`. **CERTIFIED.** For 0 < ε < 1/4 the HAT unit spans pieces 1 and 2, so it is
  undecided; `0 ≤ L` and `U ≤ 1` give the chord `h ≥ φ(L) + (φ(U) − φ(L))(t − L)/(U − L) = 1 − 2ε`, so the minimum of
  the relaxed logit is `1/2 − 2ε > 0`: covered at the root (hand expectation). At ε = 0, `t = 1/2` lies in piece 1
  (closed), decided.
- ε = 1/4: `φ(1/4) = φ(3/4) = 1/2`, logit 0 (a tie with 0). **REFUTED**; the wrong points are exactly 1/4 and 3/4.
- ε = 1/4 + 2⁻³⁰ and ε = 3/8: **REFUTED.**

## Red controls run by A (protocol section 10), hand computations

- **RC2 · G's strict lower end.** Circuit `G(y₁ + y₂)`, x = (1/4, 1/4), r = 1/4, label 1. `t ∈ [0, 1]`, and t = 0 only at
  the corner (0, 0); elsewhere `0 < t ≤ 1` and G = 1. A: **REFUTED, witness exactly (0, 0)**. A mutant of A that reads
  `0 ≤ t` as active (`G'(t) = 1 iff 0 ≤ t ≤ 1`, in its forward and in its case rule): the range `[0, 1]` is one case,
  **CERTIFIED** at the root. The disagreement is the firing.
- **RC3 · G's closed upper end.** Circuit `G(y₁ + y₂)`, x = (3/8, 3/8), r = 1/8, label 1. `t ∈ [1/2, 1]`, one case
  (`0 < t ≤ 1`): A **CERTIFIED** at the root. A mutant with `t < 1` (`G''(t) = 1 iff 0 < t < 1`): its case `t ≥ 1` is
  met at (1/2, 1/2) only: **REFUTED, witness (1/2, 1/2)**.
- **RC5 · forced straddle.** (WV) Units `u0 = S(y₁)`, `u1 = S(y₁)`, `u2 = G(u0 − u1 + 1/2)`, circuit, x = (0), r = 1/4,
  label 1. Truth: u0 = u1 everywhere, so u2 = G(1/2) = 1: CERTIFIED. At the root both S units straddle 0
  (`t ∈ [−1/4, 1/4]`) and the interval for u2 is `[−1/2, 3/2]`, three cases: not covered. A must branch: expected
  **CERTIFIED with 7 nodes** (root; u0's two cases; under each, u1's two cases, one covered and one infeasible by a
  Motzkin certificate with a strict row). Pass criterion: CERTIFIED and nodes ≥ 2.
  (RV) Units `u0 = relu(y₁)`, `u1 = relu(y₁)`, `u2 = u0 − u1 + 1/2` (linear), one logit, x = (0), r = 1, label 1.
  Truth: the logit is 1/2 everywhere: CERTIFIED. At the root both ReLUs are unstable on `[−1, 1]`; the triangle
  relaxation allows `h0 = 0`, `h1 = 1/2` at t = 0, so the relaxed minimum is exactly 0, not > 0: the root is not
  covered. Pass criterion: CERTIFIED and nodes ≥ 2.
- **RC10 · cap.** The WV straddle query of RC5 with a node cap of 1: **REFUSED (resources)**, charged C = 30 s.
- **RC12 · tie.** K8 at ε = 1/2 (and K6 at ε = 1/2): REFUTED at a tie point.
- **RC16 · no float.** The static check finds no float on A's decision path, and it catches one `float()` planted in a
  copy of A.

## The machine-readable expectations (read by calib/run_calib.py)

`expect` is CERTIFIED or REFUTED; `witness`, when present, is the exact witness required (the only wrong point).
`vertices: "all"` means every Boolean vertex of the network's dimension, label its parity.

```json
{
  "R1": ["0", "1/8", "1/4", "3/8", "7/16", "15/32", "536870911/1073741824"],
  "R7": ["0", "1/16", "1/8", "3/16", "7/32", "15/64", "268435455/1073741824"],
  "groups": [
    {"item": "K1", "net": "E1", "radii": "R1", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K2", "net": "E1", "radii": ["1/2"], "per_vertex": {
      "0,0": {"expect": "CERTIFIED"}, "0,1": {"expect": "REFUTED"},
      "1,0": {"expect": "REFUTED"}, "1,1": {"expect": "REFUTED"}}},
    {"item": "K3", "net": "PLANTED", "radii": ["1/4"], "per_vertex": {
      "0,0": {"expect": "CERTIFIED"},
      "0,1": {"expect": "REFUTED", "witness": ["-1/4", "3/4"]},
      "1,0": {"expect": "REFUTED", "witness": ["3/4", "-1/4"]},
      "1,1": {"expect": "REFUTED", "witness": ["3/4", "3/4"]}}},
    {"item": "K3", "net": "PLANTED", "radii": ["1/5"], "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K4", "net": "CHAIN2", "radii": "R1", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K4", "net": "CHAIN3", "radii": "R1", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K4", "net": "CHAIN4", "radii": "R1", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K4", "net": "CHAIN5", "radii": "R1", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K4", "net": "CHAIN6", "radii": "R1", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K4", "net": "CHAIN7", "radii": "R1", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K4", "net": "CHAIN8", "radii": "R1", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K4", "net": "CHAIN2_BIAS0", "radii": ["1/4"], "per_vertex": {
      "0,0": {"expect": "REFUTED"}, "0,1": {"expect": "REFUTED"},
      "1,0": {"expect": "REFUTED"}, "1,1": {"expect": "CERTIFIED"}}},
    {"item": "K5", "net": "N7", "radii": "R1", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K5", "net": "TREE4", "radii": "R1", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K5", "net": "TREE8", "radii": "R1", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K6", "net": "K6", "x": ["1"], "label": 1, "radii": "R1", "expect": "CERTIFIED"},
    {"item": "K6", "net": "K6", "x": ["1"], "label": 1, "radii": ["1/2"], "expect": "REFUTED", "witness": ["1/2"]},
    {"item": "K6", "net": "K6", "x": ["1"], "label": 1, "radii": ["536870913/1073741824", "3/4"], "expect": "REFUTED"},
    {"item": "K7", "net": "K7", "radii": "R7", "vertices": "all", "expect": "CERTIFIED"},
    {"item": "K7", "net": "K7", "radii": ["1/4"], "per_vertex": {
      "0,0": {"expect": "REFUTED"}, "0,1": {"expect": "REFUTED", "witness": ["1/4", "3/4"]},
      "1,0": {"expect": "REFUTED", "witness": ["3/4", "1/4"]}, "1,1": {"expect": "REFUTED"}}},
    {"item": "K7", "net": "K7", "radii": ["268435457/1073741824", "3/8"], "vertices": "all", "expect": "REFUTED"},
    {"item": "K8", "net": "K8", "x": ["1", "0"], "label": 0, "radii": "R1", "expect": "CERTIFIED"},
    {"item": "K8", "net": "K8", "x": ["1", "0"], "label": 0, "radii": ["1/2", "536870913/1073741824", "3/4"], "expect": "REFUTED"},
    {"item": "K9", "net": "K9", "x": ["1/2"], "label": 1, "radii": "R7", "expect": "CERTIFIED"},
    {"item": "K9", "net": "K9", "x": ["1/2"], "label": 1, "radii": ["1/4", "268435457/1073741824", "3/8"], "expect": "REFUTED"}
  ],
  "counts": {"K1": 28, "K2": 4, "K3": 8, "K4": 3560, "K5": 1932, "K6": 10, "K7": 40, "K8": 10, "K9": 10}
}
```

`536870911/1073741824` is `1/2 − 2⁻³⁰`, `536870913/1073741824` is `1/2 + 2⁻³⁰`, `268435455/1073741824` is
`1/4 − 2⁻³⁰` and `268435457/1073741824` is `1/4 + 2⁻³⁰`.
