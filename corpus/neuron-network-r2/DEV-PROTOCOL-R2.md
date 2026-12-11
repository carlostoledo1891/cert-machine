# DEV-PROTOCOL-R2: network round 2, the cost of proving robust (development protocol)

**Status.** Sealed by the commit that adds this file as corpus/neuron-network-r2/DEV-PROTOCOL-R2.md, before any
network of round 2 or of the circuits experiment is trained (I8). Written 2026-12-11 by Claude (the AI model) from a
draft by a Claude agent (model opus); the operator did not read the draft, he picked the choices put to him. His picks and the lane lead's settings of 11 December 2026 are written in as fixed
choices (section 12). A later change is a numbered amendment at the end of this file that says what had been seen.

**Order of the seals and runs (fixed).**
1. This protocol is sealed first, before any network is trained.
2. The verifier calibration (section 5) runs on hand-built networks only. When it passes, the verifier files are frozen
   by a commit recording their sha256 in `code/rv/FROZEN.json`.
3. PREREG-CIRC (goal 2) is sealed after the calibration and before any circuit is trained.
4. The pilot of section 7 runs. PREREG-R2 (this protocol's confirmation) is sealed after the pilot fills its marked
   blanks and before the first confirmation fit.

**The operator's goal, in his words (11 December 2026).** "Network round 2: verification cost. Window-unit nets vs ReLU
at matched accuracy; primary = the cost of proving each robust." This protocol fixes the primary claim before any pilot
(section 3). The pilot may set engineering only (section 7). The exact window-net verifier of section 4 is shared with
goal 2 (PREREG-CIRC.md). It is planned here once and calibrated on known answers before it decides anything (rule D2,
section 5).

## What this protocol does not check (gaps first, D11)

- **The cost measured is the cost of these two verifiers, not of verification in general.** Both are exact
  branch-and-bound searches over one shared exact LP engine (section 4). A faster exact algorithm for either class
  could change the ratio. Float-sound tools (α,β-CROWN and others) are faster and are not exact. The claim is: with
  these verifiers, as frozen after calibration, at this ε, on these inputs.
- **CPU time is a measurement, not a derivation.** The record re-derives the verdict from the recorded times; it does
  not re-time. A second timing pass (check T2) guards against one noisy pass. It is not a proof that the times hold on
  another machine.
- **Matched accuracy is matched on this data, at this width ladder, by a rule read from the pilot.** It may pair
  networks of very different widths (section 6), so unit type and width are confounded, as "at matched accuracy"
  implies. An equal-width comparison is reported apart, without a verdict.
- **Robustness is the L∞ ball around each verified test image, clipped to the pixel domain [0,1].** That ball is a
  mathematical set, not a statement about what a person would see (PROGRAM.md 8.4).
- **GELU and ADA are not in the cost comparison.** GELU is not piecewise linear, so this instrument class has no exact
  LP verifier for it. ADA's formula is still not pinned from its source (PREREG-NET, "Later"). HAT (section 2), a
  continuous, piecewise-linear, non-monotone analogue of the band, is the non-monotone baseline here, as a secondary
  arm with no verdict.
- **One writer for verifier A.** The lane's agent writes verifier A. Checker B is written apart by a fresh agent, in
  another language, from this protocol and the certificate format alone (section 4.4). That closes round 1's stated
  gap for the decisions but not for the search, which has one implementation. B checks the search's verdicts; it does
  not re-measure its cost.
- Nothing here bears on a living cell.

## 1. What had been seen before this seal (I8)

- **Round 1 in full.** PREREG-NET.md (sha256 1a7ca73a…02b4, sealed 2026-12-10T23:50:09Z, commit d5d85ab9) and its
  record certs/neuron-network.json (8ac891f2…c9ae): E+ REFUTED (d_s ≥ 4 on 4 of 10 seeds), E− REFUTED (d_s ≤ −4 on
  3 of 10), reading inconclusive. Every secondary cell in confirm-out/attempt-1/described.json was read while drafting,
  including the RELU, H-BAND and H-STEP test counts on every Boolean task and width.
- **The kernel results.** PREREG-2 (6942d8ea…1cc6) and PREREG-5 (0393a671…94cf) with their records: N1 to N11
  CERTIFIED (certs/neuron-allen-3.json); E1 to E5 CERTIFIED, 8 of 8 (certs/neuron-allen-6.json, d93b30d2…64e7).
- **The program.** notes/neuron-network-2026-12-10/PROGRAM.md (5a944bb8…61cd3), sections 5.4, 5.5, 7, 8, 9 (N03,
  N05) and 10.
- **An outside review's suggestions for round 2**, as relayed by the lane lead: a primary on verification cost at
  comparable predictive performance; a task beyond parity; matched training and search budgets; ordinary neural
  baselines; a non-monotone activation baseline. They were weighed in the draft; the choices are in section 12.
- **Outcome-blind preflight, 2026-12-11** (corpus/neuron-network-r2/preflight/, out.txt written 2026-12-11T02:48:53Z).
  No Fashion-MNIST byte was fetched and no network was trained on any task.
  - python-flint 0.9.0 installs from a wheel on Homebrew Python 3.12.13, macOS arm64
    (python_flint-0.9.0-cp310-abi3-macosx_11_0_arm64.whl, sha256 025fd4e7…21a0).
  - On random float32-valued matrices, exact rational products of an m × 784 matrix with a vector take 0.2 to 1.4 ms,
    and exact m × m solves take 0.5 to 2.5 ms, for m = 10, 30 and 60. Solution denominators reach 270 to 1,868 bits.
    The same product in Python's `fractions` takes 8 to 53 ms. This sizes one simplex step; it does not measure an LP.
  - pycddlib 3.0.2 does not build without the cddlib C library, which is not installed and was not installed.
  - highspy 1.16.1 and pyscipopt 6.3.0 have macOS arm64 wheels. They were not installed and are not used (section 4.6).
  - Training-step time, on random tensors in round 1's environment (torch 2.15.0, one thread), for 784 → w → w → 10
    at batch 128: 0.44 to 0.97 ms per step for H-BAND and 0.25 to 0.38 ms for RELU, at w = 32, 64 and 128. That is 2 to
    9 s for 20 epochs of 60,000 images. The data were random, not a task.
  - RunPod catalog, read 2026-12-11: CPU3 compute-optimized at US$0.03 per vCPU-hour (secure).

## 2. The objects (D5)

**The units.**
- **The window unit** `G(t) = 1 iff 0 < t ≤ 1` (PREREG-2.md:16; Lean Interval.lean:33), with an explicit affine input,
  as in round 1.
- **The step unit** `S(t) = 1 iff t > 0` (round 1's H-STEP).
- **ReLU** `max(0, t)`.
- **HAT** `φ(t) = max(0, min(2t, 2 − 2t))`: continuous, piecewise linear, non-monotone, with the band's support (0, 1)
  and its peak at t = 1/2.

**The models.** H-BAND (G hidden units), H-STEP (S), RELU and HAT.

**The network.** `784 → w → w → 10`, biases on, a linear readout giving 10 logits. An input is classified correctly
iff the logit of its label is strictly larger than every other logit; a tie counts wrong (round 1's rule, extended to
10 classes). Pixels are read as `p/255` exactly, with no normalization layer. Trainable values:
`P = w² + 796w + 10`, the same for every model at a width, with no activation parameters.

**The frozen object.** The exported float32 parameters read as exact dyadic rationals (PROGRAM.md 10.1). Every accuracy,
robustness verdict and cost is about this exact network. The framework's rounded execution is compared with it on
validation rows and never substituted (round 1's fidelity rule).

**The query.** `ROB(N, x, ε, c)`: for every `y` in `B(x, ε) = {y : |y_j − x_j| ≤ ε} ∩ [0,1]^784`, network `N`
classifies `y` as `c`, the label of `x`. The ball is clipped because pixels live in [0,1]. Goal 2 keeps PREREG-2 and
PREREG-5's unclipped balls.

**Per-query verdict** (I1's words):
- **CERTIFIED:** robust, with a certificate.
- **REFUTED:** a witness `y*` in the ball, exact rational, classified other than `c` by an exact forward.
- **REFUSED (resources):** the cap was reached first.

## 3. The primary claim, fixed before the pilot

| | Fixed |
|---|---|
| Kind | the cost of deciding robustness at matched accuracy (PROGRAM.md 8.3, "lower cost within an accuracy noninferiority margin") |
| Task | Fashion-MNIST: the official 60,000 training and 10,000 test images; validation is 5,000 training images, fixed by an index file |
| Arms | **H-BAND** against **RELU**, each at its matched width (section 6) |
| ε | `1/255`, one gray level in every pixel; ball clipped to [0,1] |
| Verified inputs | per seed `s`, the test images in a sealed random order (drawn from that seed), filtered to those **both** arms of seed `s` classify correctly (exact forward, both evaluators); the first `K = 50` |
| Cost of one query | `τ(N, x)`: process CPU seconds of verifier A's `verify` call, one thread, certificate construction included, file writing excluded; a REFUSED query is charged the cap `C = 30` s |
| Cost of a seed | `T_s(M)`: the sum of `τ(N_{M,s}, x)` over the seed's K images |
| Ratio | `ρ_s = T_s(H-BAND) / T_s(RELU)`, an exact rational of the recorded times |
| Accuracy | `a_s(M)`: exact test accuracy of `N_{M,s}` on all 10,000 test images, by both forward evaluators |
| Δ | a factor of 2 in cost; a non-inferiority margin `δ = 1/100` (one percentage point, 100 test images) in accuracy |
| Seeds | 10 confirmation seeds from a sealed master seed, none a development seed |

**The statements decided.**
- **V+ (window cheaper):** for at least 9 of the 10 seeds, `ρ_s ≤ 1/2` and `a_s(H-BAND) ≥ a_s(RELU) − 1/100`.
- **V− (ReLU cheaper):** for at least 9 of the 10 seeds, `ρ_s ≥ 2` and `a_s(RELU) ≥ a_s(H-BAND) − 1/100`.

Each statement gets its own verdict (D6). When neither holds, the reading is inconclusive, with all ten `ρ_s` and both
accuracies shown. If, for each seed independently, the condition has probability at most 1/2, either statement holds
with probability at most 11/1024 (round 1's level). The rule is applied by two implementations, a count and the 9th
order statistic, which must agree.

**Checks that make the primary stand (blocking).**
- **T1:** checker B (section 4.4) accepts every primary query's verdict, CERTIFIED or REFUTED. A rejection makes that
  query REFUSED (control). Any REFUSED (control) query makes V+ and V− REFUSED (control).
- **T2, timing reproduced:** the 20 primary networks' K queries are timed a second time, in a second process, after
  pass 1, in the same order. Pass 2's reading (V+, V− or inconclusive) must equal pass 1's, or V+ and V− are REFUSED
  (control). Pass 1 is the measurement; pass 2 is the check.
- **T3:** if the test set holds fewer than K images that both arms of a seed classify correctly, that seed is REFUSED
  (data), and so are V+ and V−.

**Reasons.**
1. *The arms* are the operator's: window units against ReLU. H-STEP (round 1's comparator) and HAT (the non-monotone
   continuous baseline) are secondary arms, so the band's cost can be read beside a plain step and beside a continuous
   band.
2. *Fashion-MNIST* is the operator's pick (11 December 2026). It is the task beyond parity that round 1 deferred. It
   fits this Mac: training took 2 to 9 s per 20 epochs in the preflight. Its test labels have never been read in this
   repository.
3. *The cost is the cost to decide, not to certify only.* Restricting to inputs proved robust would condition on the
   outcome, and the robust sets differ between arms. Filtering to images both arms classify correctly removes the
   trivial case (REFUTED at the centre) without reading any robustness outcome.
4. *CPU time* is what "cost" means to a user. Node, LP and simplex-pivot counts are recorded beside it, as secondary
   and descriptive (section 9).
5. *A factor of 2 and δ = 1 point* are judgments, recorded as such and set before any outcome. Below a factor of 2,
   either verifier's engineering could plausibly swing the ratio. One point of accuracy on 10,000 images is a
   difference a practitioner would notice.
6. *K = 50 and C = 30 s* bound the worst case: 2 arms × 10 seeds × 50 × 30 s = 8.3 h per pass, 16.7 h with T2, on this
   Mac. Nothing the pilot measures can change K, C, ε or the thresholds.

## 4. The exact verifiers (shared with PREREG-CIRC)

One module family, `corpus/neuron-network-r2/code/rv/`, written once and used by both experiments (D4: one rule, one
module). Verifier A searches and emits a certificate. Checker B, written apart, accepts or rejects each certificate.
Decision code is not shared between A and B.

### 4.1 The network form both read

A **gate network** has inputs `y ∈ ℝ^n` and units `1..m` in topological order. Unit `k` has the preactivation
`t_k = a_k·y + Σ_{j<k} v_kj h_j + c_k`, an activation in {G, S, RELU, HAT, LINEAR}, and the output `h_k`.

The network's output is one of:
- the last unit, for a circuit (goal 2);
- one logit: class 1 iff the logit is > 0, and a logit of exactly 0 is wrong;
- 10 logits (section 2).

Round 1's layered networks are the special case `a_k = 0` beyond layer 1. PREREG-5's E1 circuit, whose last gate reads
the raw `y₂`, is a gate network too, which is why the form lets raw inputs feed any unit. The export is JSON with every
number as an exact rational string, plus its sha256.

### 4.2 Verifier A for piecewise-constant units (G, S): WV-A

Exact rational arithmetic only (python-flint `fmpq`). No float lies on any decision path, which a static check
enforces, as in round 1.

1. **Centre.** Evaluate `N(x)` exactly. If the class is not `c`, return REFUTED with `y* = x`.
2. **Root bounds.** For every unit, in topological order, compute the exact range of its preactivation: the range of
   `a_k·y` over the box (a sum of per-coordinate minima and maxima), plus `v_kj` times the set of values `h_j` can take,
   plus `c_k`.
   - The unit's **state set** is the set of cases its range meets: for G, `t ≤ 0`, `0 < t ≤ 1` and `t > 1`; for S,
     `t ≤ 0` and `t > 0`. This is PROGRAM.md 10.3's sound one-pass rule.
   - A unit with one case is decided.
3. **Node.** A node is a list of `(unit, case)` splits. Its region is the box intersected with each split's linear
   constraint.
   - A unit may be split only when it is a **frontier** unit: undecided, and every unit it reads is already decided at
     the node, so that its preactivation is affine in `y` on the region.
   - At each node, state sets are recomputed by step 2's rule, with split units fixed.
4. **Output.** If every reachable output value (by interval over the free bits) gives class `c`, the node is
   **covered**. If every reachable value gives a wrong class, the node's region holds a counterexample.
5. **Branching rule:** split the frontier unit of smallest index. The children are the cases its range meets.
   - Each child's feasibility is an exact LP: maximize a slack `δ ≤ 1`, with each strict constraint written as
     `a·y + δ ≤ b`.
   - The child is feasible iff the optimum `δ` is > 0, or ≥ 0 when the child has no strict row.
   - An infeasible child is a leaf with a **Motzkin certificate**: multipliers proving the system empty.
6. **Witnesses.** At every feasible node, the LP's optimal point `y*` (exact, inside every strict constraint) goes
   through the exact forward.
   - A wrong class returns REFUTED with `y*`.
   - A node whose output is "all wrong" but whose `y*` forwards correctly is a contradiction and returns REFUSED
     (control).
7. **Termination.** The search is depth-first and complete: every path ends once every unit is decided. A cap on CPU
   seconds or on nodes returns REFUSED (resources), never a verdict. The branching rule only orders a complete search,
   so the verdict is plain (D7).

### 4.3 Verifier A for piecewise-linear units (RELU, HAT): RV-A

1. **Centre**, as in 4.2.
2. **Root bounds** by exact interval propagation.
   - A ReLU is **active** if `L ≥ 0`, **inactive** if `U ≤ 0`, and **unstable** otherwise.
   - HAT has four pieces: `t ≤ 0` (`h = 0`), `0 ≤ t ≤ 1/2` (`h = 2t`), `1/2 ≤ t ≤ 1` (`h = 2 − 2t`) and `t ≥ 1`
     (`h = 0`). A HAT unit is decided when its range lies in one piece.
3. **Node bound.** For each wrong class `j`, an exact LP minimizes `logit_c − logit_j` over the region.
   - **Variables:** `y`, `t_k` and `h_k`.
   - **Constraints for every unit:** `t_k`'s defining equality; for a split or decided unit, its piece (the phase
     inequality, plus `h` equal to the piece's affine function).
   - **An unstable ReLU with `[L, U]`** (from interval propagation under the node's splits) gets the triangle
     relaxation `h ≥ 0`, `h ≥ t`, `h ≤ U(t − L)/(U − L)`.
   - **An undecided HAT with `[L, U]`** gets these constraints, each sound for every `t ∈ [L, U]`:
     - always `h ≥ 0` and `h ≤ 1`;
     - `h ≤ 2t` if `L ≥ 0`, and `h ≤ 2U(t − L)/(U − L)` if `L < 0 < U`;
     - `h ≤ 2 − 2t` if `U ≤ 1`, and `h ≤ 2(1 − L)(U − t)/(U − L)` if `L < 1 < U`;
     - when `0 ≤ L` and `U ≤ 1`, also the chord `h ≥ φ(L) + (φ(U) − φ(L))(t − L)/(U − L)`, since φ is concave on
       [0, 1].
   - If every minimum is > 0, the node is covered, with one **dual certificate** per `j`.
4. **Counterexample or branch.** If some minimum is ≤ 0, the LP point `y*` goes through the exact forward.
   - A wrong class (a tie counts wrong) returns REFUTED.
   - Otherwise the search **branches** on the frontier undecided unit of smallest index: two children for ReLU
     (`t ≤ 0`, `t ≥ 0`), and one per piece the range meets for HAT.
   - A node with no undecided unit has an exact LP, because the network is affine on the region. A minimum ≤ 0 there is
     a real counterexample. The search is complete.
   - An infeasible node is a leaf with a Farkas certificate.
5. The caps, REFUSED (resources) and depth-first order are the same as in 4.2.

### 4.4 Checker B (D3)

**Who writes it, and from what.** A fresh Claude agent (model opus), in Node.js (v24.14.1) with BigInt rationals, using
its own code. It gets sections 2 and 4 of this protocol, PREREG-2.md, PREREG-5.md and the certificate format
specification (`code/rv/CERT-FORMAT.md`, written before B is started). It never sees verifier A.

**What it reads.** For each query: the export (re-hashed), the query and A's certificate.

**What it recomputes itself.** Every constraint, every bound and every state set, from the network and the list of
splits. From A it takes only the tree's shape, the multipliers and the witnesses.

**What it checks:**
- **coverage:** at every internal node, the split unit is a frontier unit, and the children's cases cover every real
  value of its preactivation;
- every **Motzkin or Farkas certificate:** nonnegative multipliers (free-sign multipliers for equalities) whose
  combination of rows is 0, with a contradictory right-hand side under the strict and non-strict rules;
- every **covered window leaf:** B's own interval rule shows class `c` for every completion of the free bits;
- every **dual certificate:** dual feasibility exactly, and a weak-duality bound > 0;
- every **witness:** it lies inside the ball, and B's own forward evaluator classifies it wrong.

B returns ACCEPT or REJECT, with a reason. B also runs its own exact forward over all 10,000 test images, for the
accuracies and the both-correct filter of section 3. A computes the same with flint integer matrices, and A and B must
agree on every image. B writes a README stating what it read.

### 4.5 Fairness of the cost comparison

- **Same ε, same inputs, same machine.** One Apple M2 Mac (8 cores, 16 GB), on mains power. Primary queries run one
  process at a time, on one thread (no torch in the process; flint single-threaded). Load average and wall clock are
  recorded with every query.
- **Interleaving.** At each image the two arms alternate: H-BAND first on even images, RELU first on odd ones. Drift in
  the machine's state then falls on both arms.
- **Same engine.** Both verifiers use the one exact LP engine (4.6) and A's one forward evaluator. They differ only
  where the unit classes differ: three or two cases and feasibility LPs for G and S, phases and bounding LPs for ReLU
  and HAT.
- **Same cap, refusals counted.** A REFUSED query is charged C, so a verifier that gives up is not cheaper than one that
  decides. Refusal counts are reported per arm.
- **Frozen before any trained network.**
  - The verifiers, the LP engine and the branching rules are frozen by the calibration commit
    (`code/rv/FROZEN.json`), before any network is trained.
  - After that, a change is allowed only to fix a bug shown by a calibration or a red control, and every such change is
    logged and disclosed as an amendment.
  - No change is made for speed once any trained network has been timed.

### 4.6 The exact LP engine

A bounded-variable primal simplex over flint `fmpq`, with Bland's rule. The box bounds are variable bounds, so the
basis is only as large as the number of general rows. It returns the optimum, infeasibility (Farkas or Motzkin
multipliers) or unboundedness, never a float. **There is no float warm start.** The same engine serves every arm.

## 5. Calibration on known answers (D2), after this seal and before any network is trained

Every item must come out as stated, by A and with B accepting, before the verifier files are frozen. A miss is a bug and
blocks; every attempt is kept (D8).

| # | Network | Known answer | Source |
|---|---|---|---|
| K1 | E1: `G(q(y₁) + y₂ − 1/2)`, `q(s) = G(s − 1/2)` | CERTIFIED at all four vertices for r ∈ {0, 1/8, 1/4, 3/8, 7/16, 15/32, 1/2 − 2⁻³⁰} | PREREG-5 E1, CERTIFIED (neuron-allen-6) |
| K2 | E1 at r = 1/2 | REFUTED; at vertex (1,0) a witness exists (PREREG-5 names `(1/2, 0)`) | PREREG-5 red control 1; N8 |
| K3 | planted, no restoring gate: `G(y₁ + y₂ − 1/2)` | REFUTED at r = 1/4 (e.g. vertex (1,0), `(3/4, −1/4)`); CERTIFIED at r = 1/5 | PREREG-5 red control 2; N5 |
| K4 | E4 chain, L = 2..8 | CERTIFIED at every vertex for the radii of K1; the chain with bias 0 is REFUTED at L = 2, r = 1/4 | PREREG-5 E4, red control 3 |
| K5 | N7 (three gates) and N9(c) restored trees with 4 and 8 leaves | CERTIFIED for the radii of K1 | PREREG-2 N7, N9c |
| K6 | ReLU, 1-D: logit `relu(y − 1/2) − relu(1/2 − y)`, x = 1, label 1 | CERTIFIED iff ε < 1/2; REFUTED at ε = 1/2 (a tie at y = 1/2) | hand computation |
| K7 | ReLU, 2-D: logit `relu(y₁ − y₂) + relu(y₂ − y₁) − 1/2`, XOR labels | CERTIFIED at all vertices iff ε < 1/4; REFUTED at ε = 1/4 (e.g. `(3/4, 1/4)`, logit 0) | hand computation; needs a branch |
| K8 | 3-class: logits `relu(y₁), relu(y₂), 1/2`, x = (1,0), label 0 | CERTIFIED iff ε < 1/2; REFUTED at ε = 1/2 (a tie) | hand computation |
| K9 | HAT, 1-D: logit `φ(y) − 1/2`, x = 1/2, label 1 | CERTIFIED iff ε < 1/4; REFUTED at ε = 1/4 (`φ(1/4) = 1/2`, logit 0) | hand computation |
| K10 | 1,000 random untrained gate networks (n ≤ 4, m ≤ 6, integer weights over 8, every activation) and queries | B accepts every certificate of A | agreement, not a known answer |

K1 to K9 use unclipped balls, PREREG-2 and PREREG-5's convention. Half of K10's queries use clipped balls with inputs in
[0,1]. The hand computations are written into `code/rv/CALIB.md` before the first calibration run.

## 6. Matched accuracy, fixed by a rule stated now

**The width ladder:** `W = {16, 32, 64, 128, 256}`, the same for every model.

**The rule, applied mechanically to the pilot (section 7).**
- For each model `M` and width `w`, `v(M, w)` is the median, over the three development seeds, of exact validation
  accuracy at the configuration P1 chose.
- `a*` is the smaller, over the two primary arms, of `max over w of v(M, w)`, rounded down to a multiple of 1/200
  (half a point).
- Each arm's width is the **smallest** `w ∈ W` with `v(M, w) ≥ a*`; the smallest is unique.
- The secondary arms (H-STEP, HAT) get their widths by the same rule against the same `a*`. An arm that never reaches
  `a*` takes its widest `w` and is marked "below a*". By construction this cannot happen to a primary arm.

**At confirmation,** matching is part of the primary statement (the accuracy clauses of V+ and V−), decided exactly on
the test set. It is not assumed from the pilot.

**Equal-width view (descriptive):** both primary arms are also trained and verified at `w = 64`, on the same seeds,
without a verdict.

## 7. The pilot (after the calibration; fills PREREG-R2's [pilot] blanks)

**What the pilot may set:** each model's training configuration and the matched widths, by the rules below. **What it
may not:** change the primary (section 3), K, C, ε, the thresholds, the verifiers or the branching rules; read a test
image. Everything it shows is listed as seen in PREREG-R2.

**Development seeds.** Three, listed in `pilot/seeds-dev.json` before the first fit, disjoint from the confirmation
seeds.

**Training contract.**
- torch 2.15.0, float32, CPU, one thread, deterministic algorithms, in the environment of round 1's PINS.json. python-
  flint 0.9.0 is added and pinned by its wheel's sha256 in `PINS.json` before the first fit.
- Adam, minibatch 128 from a seed-fixed order, **20 epochs, fixed** (no early stopping), cross-entropy on the 10 logits,
  gradient-norm clip 1.0.
- Hidden units: round 1's `BandFn` and `StepFn` (hard forward, surrogate backward); ReLU and HAT with their exact
  derivatives (HAT's derivative at its three kinks taken as 0).

**Equal tuning allowance.** Six configurations per model: learning rate ∈ {1e-3, 3e-4} × one three-valued knob.
- H-BAND and H-STEP: the knob is τ ∈ {1/2, 1/4, 1/10}, with default initialization. Round 1's calibrated-bias
  initialization is not used.
- RELU and HAT: the knob is the initial weight scale ∈ {1/2, 1, 2} × the default.

**The pilot's steps.**
- **P1, configuration:** each model at w = 64, 6 configurations × 3 seeds. The pick is the configuration with the
  highest summed exact validation accuracy; a tie goes to the earlier configuration in the list.
- **P2, widths:** each model at its configuration on the ladder W, 3 seeds. Section 6's rule is then applied.
- **P3, smoke only:** each primary arm at its matched width, on the development seeds and 10 **validation** images each,
  verified by A under the cap and checked by B. This checks that the pipeline runs end to end and sizes the
  certificates. Its times are seen and listed, and they can change nothing in the "may not" list above.

**Every fit is kept** (D8). A non-finite fit is a result; a retry is a new attempt; an error is REFUSED (resources).

**Size.** P1 is 4 models × 18 fits and P2 is 4 × 15 fits: 132 fits of 2 to 40 s each, about 1 h. P3 is at most
2 × 3 × 10 × 30 s = 30 min.

## 8. Secondary task: the noisy mixed 8-bit function (descriptive)

**The task.** Round 1's mixed function `((x₁⊕x₂)∧(x₃∨x₄))⊕((x₅∧x₆)∨(x₇∧x₈))`, taken now as robust computation rather
than generalization.

**Training.** All 256 vertices, with 64 samples each, uniform in the vertex's unclipped ball of radius 1/4.

**Test.** The 256 vertices, with unclipped balls at ε ∈ {1/8, 1/4}.

**Models.** `8 → 16 → 16 → 1`, with H-BAND, H-STEP, RELU and HAT, 10 seeds. H-BAND, H-STEP and RELU use round 1's
configurations (PREREG-NET's training contract); HAT uses RELU's.

**Matching and reporting.** Matched accuracy here means the full vertex table is correct; seeds where an arm misses it
are listed apart. The cost per vertex is reported in full, with no verdict.

**Control from geometry.** At ε = 1/2, adjacent vertices with different labels have intersecting closed balls. For every
network, at least one of each such pair must be REFUTED. A CERTIFIED at both ends of such a pair is REFUSED (control) for
the verifier.

## 9. Reported without a verdict

- **Per query:** CPU seconds, nodes, LPs, simplex pivots, depth, certificate bytes, B's check time, and the verdict.
- **Per arm and seed:** the counts of CERTIFIED, REFUTED and REFUSED among the K images.
- **The same measures for:** ε ∈ {2/255, 4/255}; the equal width 64; H-STEP and HAT.
- **Also:** training time, inference latency (round 1's method) and parameter counts.

Every cell and every seed is shown, with no best-seed headline.

## 10. Red controls (I9), each must fire and is recorded

1. K1 to K9 come out as known (blocking for the verifier freeze).
2. **G's strict lower end:** a hand network whose ball reaches `t = 0` at one corner, and is wrong nowhere else. A must
   REFUTE with that corner. A mutant reading `0 ≤ t` as active must CERTIFY; the disagreement is the firing.
3. **G's closed upper end:** a ball that reaches `t = 1` exactly. A must CERTIFY, and a mutant with `t < 1` must
   REFUTE.
4. **Understated interval** (PROGRAM.md 10.4): a certificate whose recorded root bound is shrunk by 2⁻³⁰. B rejects it.
5. **Forced straddle:** a unit whose range contains 0 in its interior. The one-pass rule leaves it undecided, and the
   search must branch (nodes ≥ 2), never certify at the root.
6. **Tampered Motzkin multiplier:** B rejects.
7. **Tampered dual vector** in a ReLU leaf and in a HAT leaf: B rejects both.
8. **Witness moved** 2⁻⁴⁰ outside the ball: B rejects.
9. **Stale model:** a certificate presented with a network that differs in one weight. The hash check refuses it, and
   B's recomputation rejects it.
10. **Cap:** a query run with a 1-node cap returns REFUSED (resources), and the metric code charges it C.
11. **Rule edges:** `ρ_s = 1/2` exactly on 9 seeds gives V+; moving one of them to `1/2 + 2⁻²⁰` does not. The same at
    the accuracy margin. Both rule implementations change their answer.
12. **Tie:** a ball containing a point where two logits tie is REFUTED, and B accepts the tie point as a wrong class.
13. **Data:** one byte changed in an IDX file or an index file, and the sha256 refuses it. A validation index placed
    among the test indices is refused.
14. **Fidelity:** an export whose float forward does not reproduce the trained classes on validation is REFUSED
    (fidelity). A planted mutation fires it.
15. **T2 comparator:** a pass-2 file with one time changed so that the reading flips. The comparison reports the
    mismatch.
16. **No float on a decision path:** a planted `float()` in a copy of A is caught by the static check (round 1's
    method).

## 11. Budget

| Stage | Worst case (under the caps) | Expectation (not a measurement) |
|---|---|---|
| Build and calibrate A, B and the LP engine | agent time; seconds of CPU | |
| Pilot P1 to P3 | about 2 h | about 1 h |
| Confirmation training (4 models × 10 seeds, plus equal width 64) | under 1 h | minutes |
| Exact accuracy on 10,000 test images, A (flint) and B (Node) | about 2 h | under 1 h |
| Primary verification, pass 1 and pass 2 (serial, one core) | 16.7 h | less if most queries close at the root; unmeasured |
| Secondary: H-STEP, HAT, ε ∈ {2/255, 4/255}, w = 64 (parallel; no verdict on any time) | about 14 h on the Mac | unmeasured |
| Noisy mixed-8 (section 8) | under 1 h | minutes |

**Primary timing stays on this Mac**, because a ratio of CPU times from two machines would not be one measurement.

**Pod ceiling** (the operator's word, 11 December 2026): **US$25 in all, across round 2 and the circuits experiment**.
- Pods run secondary cells only.
- At the catalog price of 2026-12-11 (US$0.03 per vCPU-hour), a 16-vCPU compute-optimized pod costs about US$0.48 per
  hour, so the ceiling buys about 50 such hours.
- Pods are listed before each launch and after any failure or restart. The spend is reported. Every pod this lane
  created is deleted when its cells finish (R4).

## 12. Fixed choices (the operator's picks and the lane lead's settings, 11 December 2026)

1. **Primary task:** Fashion-MNIST (the operator).
2. **Pod ceiling:** US$25 across round 2 and the circuits experiment; the primary is timed on the Mac only (the
   operator).
3. **Cost unit:** process CPU seconds. Nodes, LPs and pivots are secondary and descriptive.
4. **ε = 1/255; K = 50,** taken only from images both arms classify correctly; **C = 30 s**, with a refusal charged at
   C.
5. **Thresholds:** a factor of 2, 9 of 10 seeds, a margin of 1 point.
6. **T2,** the second timing pass, is a blocking check.
7. **The LP engine:** pure exact, with no float warm start.
8. **HAT** is a secondary arm, with no verdict. GELU and ADA stay out of the cost comparison.
9. **Training:** learning rates {1e-3, 3e-4}, 20 fixed epochs, no calibrated initialization.
10. **Code location:** corpus/neuron-network-r2/, with the verifier under code/rv/, shared with PREREG-CIRC.

## Amendments

None.
