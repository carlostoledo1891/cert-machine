# PREREG-CIRC: can training find the proved robust circuits?

**Status.** Sealed by the commit that adds this file as corpus/neuron-network-r2/PREREG-CIRC.md, after the verifier
calibration and **before the first training run of any circuit** (I8).

**Order.** This file is the third step of the order fixed in DEV-PROTOCOL-R2:
1. DEV-PROTOCOL-R2 is sealed.
2. The verifiers are calibrated and frozen on hand-built circuits only.
3. This file is sealed.
4. Round 2's pilot runs, then PREREG-R2 is sealed.

**No pilot.** The training configuration is imported from round 1's sealed selection, so no run before this seal can
inform it. The draft's blanks (files, results and hashes) are filled in the seal commit by the rules that stood beside
them; none remains.

Written 2026-12-11 by Claude (the AI model); the operator chose the primary, not the text. His pick of 11 December
2026: the verdict counts robust circuits, and the match to the proved design is reported beside it with no verdict.

**The operator's goal, in his words (11 December 2026):** "Can training find the circuits? Train window units on noisy
XOR/parity; does training reach the proved two-gate and chain solutions?"

**Scout row:** `neuron-circuits-trained-2026-12` in corpus/targets.json (D1).

## What this does not check (gaps first, D11)

- **The answer is about one training method:** round 1's surrogate gradient with the settings below, at these sizes,
  radii and seeds. Another surrogate, optimizer, initialization or noise distribution could reach the circuits more or
  less often. A low rate does not prove that the circuits are hard to learn.
- **"Matches the proved construction up to symmetry" is decided on behaviour, not on weights** (section "Matching").
  Two circuits with different weights that make the same decisions on every ball count as the same.
  - Whether every robust two-gate XOR circuit at `1/4 ≤ r < 1/2` must match E1 is a mathematical question that is
    **not proved here**.
  - If it is true, the match count equals the robust count by necessity. That would be a fact about the geometry, not
    about training.
- **Robustness is decided at a finite ladder of radii,** plus the `r = 1/2` check, not as one statement for every
  `r < 1/2`. The exact largest robust radius `r*` of each circuit is computed by **verifier A alone**. It is labelled
  single-implementation and carries no verdict.
- **Internal values are exact and noise is on the inputs only** (PREREG-5's convention). Nothing here covers weight
  noise, internal faults or rounded execution.
- **Verifier A has one implementation.** Checker B is written apart (DEV-PROTOCOL-R2 section 4.4).
- Nothing here bears on a living cell.

## What had been seen before the seal (I8)

- **PREREG-2 and PREREG-5 with their records.** PREREG-2 (sha256 6942d8ea…1cc6), PREREG-5 (0393a671…94cf),
  certs/neuron-allen-3.json, and certs/neuron-allen-6.json (E1 to E5 CERTIFIED, 8 of 8). This includes the hand
  derivations of E1 and E4 disclosed in PREREG-5, and the construction PREREG-5 credits to a review by ChatGPT (OpenAI).
- **Round 1 in full** (certs/neuron-network.json). This includes its pilot's configuration selection for H-BAND
  (learning rate 1e-2, τ = 1/4, default initialization), which is imported here unchanged.
- **DEV-PROTOCOL-R2,** sealed in commit 4eeb7f59 (on origin as 433d5bc1), sha256 46588852…bd09.
- **The verifier calibration,** K1 to K10, with the verifier red controls run on hand-built networks only. Attempt 7
  (the engine as frozen): K1 to K9 as known; A's red controls fired; K10 1,000 queries, 447 CERTIFIED and 553 REFUTED;
  checker B accepts all 6,602 certificates with 0 disagreements and rejects every tampered certificate of RC4 and RC6
  to RC9. Attempts 1 to 7 are kept in code/rv/calib/out/. Frozen by commit 53c4e442 (on origin as 6798c97d);
  code/rv/FROZEN.json sha256 699a1143…6c0e. Also seen then: the timing smoke on untrained 784-input networks, which
  FROZEN.json lists (it bears on round 2, not on this file).
- **The smoke test** of section "Training", in code/circ/smoke/ (runs.log sha256 0475b122…b012). It ran three
  development seeds (101, 202, 303) of XOR-2 at `r_train = 0`, a radius outside the matrix, and recorded training loss,
  training accuracy and export fidelity only. No robustness query was run on a trained circuit before this seal, and no
  hidden gate's output was recorded.
  - Attempt 1 (summary.json sha256 b3f22334…7fb53), 04:35:45Z to 04:35:53Z: all three fits stopped early at 1,024 of
    1,024 training samples correct, fidelity 0 differences, every fidelity and data control fired. Its loss clamped `p`,
    which stops the gradient of every sample far from the band.
  - That defect was found by reading the code, not from the outcome. The loss was rewritten in log form (section
    "Training") and the smoke re-run as attempt 2 (summary.json sha256 3d94978a…349c), 04:39:04Z to 04:39:12Z: the same
    step counts (867, 162, 125), 1,024 of 1,024 correct, fidelity 0 differences, every control fired.

## The objects (PREREG-2 and PREREG-5's, imported, not edited)

- **The gate:** the canonical `G(t) = 1 iff 0 < t ≤ 1`, with `q(s) = G(s − 1/2)`. Booleans are read as 0 and 1.
- **The ball:** the closed, **unclipped** L∞ ball of radius `r` around a vertex `b ∈ {0,1}^n`.
- **The circuit convention of PREREG-5:** a finite list of gates. Each gate reads an affine combination of the raw
  inputs and of earlier gates' outputs; the last gate is the output; internal values are exact.
- **Robust at r:** for every vertex `b` and every `y` in its closed ball of radius `r`, the output equals the target
  (`b₁ xor b₂`, or the parity of `b`). It is decided ball by ball with the query of DEV-PROTOCOL-R2 section 4, on
  unclipped balls.

## The trained circuits

| Arm | Inputs | Gates | Wiring | Trainable values |
|---|---|---|---|---|
| **XOR-2** (primary) | 2 | 2 | every gate reads every raw input and every earlier gate (full DAG) | 3 + 4 = 7 |
| PAR-L | L ∈ {3, 4, 5, 6, 8} | L | full DAG | `L(3L + 1)/2` |
| CHAIN-L | L ∈ {3, 4, 5, 6, 8} | L | the chain's wiring, supplied as a mask: gate 1 reads `y₁`; gate k reads `y_k` and `h_{k−1}` | `2 + 3(L − 1)` |

- **The sizes are the proved ones:** two gates for XOR (PREREG-5 E1, E3) and L gates for L-bit parity (E4, E5). No
  larger circuit is trained.
- **Hierarchy.** The full-DAG arms learn without the hierarchy; the CHAIN arms are given it. PROGRAM.md 7.2 keeps these
  two cases apart.
- No arm is compared, as a learning result, with a hand-wired circuit.

## Training (the method for G's zero gradient)

- **Hidden gates.** Round 1's `BandFn` (corpus/neuron-network/confirm/models.py, sha256 1986262c…c5f4). The forward is
  the exact `G`, which returns 0.0 or 1.0. The backward is the derivative of `σ(t/τ)·σ((1 − t)/τ)` (PROGRAM.md 6.2).
- **Output gate.** What is evaluated is its hard `G`.
  - During training only, the loss is the binary cross-entropy against the target, with the probability
    `p = G̃_τ(t)/G̃_τ(1/2)`, where `G̃_τ(t) = σ(t/τ)·σ((1 − t)/τ)`.
  - It is computed in log form so that every sample keeps its gradient: `log p = log σ(t/τ) + log σ((1 − t)/τ) −
    log G̃_τ(1/2)`, with no cap from below and capped from above at `log(1 − 10⁻⁶)`; `log(1 − p) = log(−expm1(log p))`;
    the loss is the mean over samples of `−[T log p + (1 − T) log(1 − p)]`.
  - This is a named surrogate: the smooth band, normalized to be maximal at the band's centre.
  - There is no second surrogate arm.
- **Settings,** imported from round 1's sealed H-BAND selection:
  - Adam, learning rate 1e-2, τ = 1/4.
  - PyTorch's default initialization of each gate's affine read (fan-in).
  - Full batch, gradient-norm clip 1.0, at most 5,000 steps.
  - Training stops early when the hard forward classifies every training sample correctly for 100 consecutive steps.
  - torch 2.15.0, float32, CPU, one thread, deterministic, in round 1's PINS.json environment.
  - Initial weights come from `torch.manual_seed(seed)`.
- **Noisy inputs.**
  - Per seed there is one fixed training set, drawn from the seed: for every vertex, `M` samples `y = b + u`, with `u`
    uniform in `[−r_train, r_train]^n` (float32, stored exactly).
  - `M = 256` for `n ≤ 4` and `M = 64` for `n ≥ 5` (16,384 samples at L = 8).
  - The ball's corners are not added.
  - `r_train` equals the radius named for the cell: 3/8 for the primary.
  - The generator is code/circ/make_data.py, sha256 fd9e79e5…22c9 (full value in code/circ/SHA256SUMS).
- **Smoke test, before this seal:** three development seeds, XOR-2 at `r_train = 0`. It reads only loss, training
  accuracy and fidelity.
- **Every fit is kept** (D8).
  - Non-finite and non-converged fits are results.
  - A retry is a new attempt.
  - An error is REFUSED (resources).
- **Export.** The float32 weights, as exact dyadic rationals, in DEV-PROTOCOL-R2's gate-network JSON. They are frozen in
  `frozen.json` before any query.

## The training code, and the readings fixed at this seal

The code is in code/circ/, every file pinned in code/circ/SHA256SUMS (sha256 cf803032…70a5): train.py 89b2d468…1e72,
make_data.py fd9e79e5…22c9, export.py 9af30ff4…aa44, fidelity.py 45e7ed7f…6bd0, make_seeds.py 16b23c7e…a49c,
run_matrix.py f2125196…3839. train.py and run_matrix.py refuse any confirmation seed until given the commit that seals
this file. Where the text above left a choice, these readings were taken before any circuit of the matrix was trained:
1. **CHAIN's mask.** Each gate is an affine read over only the inputs it reads, so its default initialisation uses that
   fan-in (1 for gate 1, 2 after), not the full DAG's.
2. **Seeds.** Each of the 14 cells draws its own 100 seeds, in a fixed cell order, all 1,400 distinct.
3. **Fidelity** compares the output gate only; no hidden gate's output is recorded before the matrix.
4. **Early stop.** "100 consecutive steps" counts consecutive all-correct evaluations of the hard forward, including
   the evaluation before the first update; "steps" are optimizer updates.
5. **Loss and clip.** The loss is the mean over samples; the gradient clip is on the total L2 norm of all parameters.
6. **The noisy inputs.** `u` is drawn in float64 and `y = float32(b + u)` is rounded once; every `y` lies in its
   closed ball (checked).
7. **Determinism** is set by the settings; it is not shown by a repeat before this seal.
8. **A known gap of the cap.** Where `log p` is capped (`t` within about 10⁻³ of 1/2), a misclassified target-0 sample
   gets no gradient. Every other sample does.

## Deciding robustness exactly

**Who decides.** Each trained circuit is verified by **verifier A (WV-A)**, checked by **checker B** (DEV-PROTOCOL-R2
sections 4.2 and 4.4) on every ball, as frozen in code/rv/FROZEN.json. This is a proof over each closed ball by region
enumeration, not sampling.

**Which radii.**
- The ladder is `R = {1/8, 1/4, 3/8, 7/16, 15/32}`, taken in ascending order.
- Balls are nested, so a circuit REFUTED at `r` is REFUTED at every larger radius, and the ladder stops there.
- Every circuit is also queried at `r = 1/2`, where it must be REFUTED (check 2).

**Caps:** 10 CPU seconds per ball for the primary cell; 1 s per ball for the secondary cells.

**A circuit's standing at radius `r`:**
- **CERTIFIED:** B accepts the certificate of every ball.
- **REFUTED:** some ball has a witness that B accepts.
- **REFUSED (resources):** a ball hit the cap and none was refuted.
- **REFUSED (control):** B rejected a certificate.

## Matching the proved construction up to symmetry (decided exactly, reported with no verdict)

The match is decided only for circuits CERTIFIED robust at the radius in question.

- **XOR-2 matches E1** iff gate 1 is a restoration of one input. That is: there are an `i ∈ {1, 2}` and a sign such
  that, on every ball, gate 1's output is constant and equals `ind(b_i)` for every vertex, or `1 − ind(b_i)` for every
  vertex.
  - The symmetries are the swap of the two inputs and the negation of the restored bit.
  - Gate 2's correctness then follows from robustness.
- **PAR-L and CHAIN-L match the E4 chain** iff there is a permutation `π` of the inputs such that, for every `k`, gate
  `k`'s output is constant on every ball and equals the parity of `b_{π(1)}, …, b_{π(k)}` or its negation.
- **How it is decided.**
  1. Gate `k`'s value at every vertex is computed exactly.
  2. The candidate `i` and sign, or `π`, is read from those values.
  3. "Gate `k` equals that value on the whole ball" is then asked as a query of the shared verifier, with gate `k` as
     the output.
  4. B checks every certificate and recomputes the classification itself.
- **Robust circuits that do not match** are counted and kept as their own class, "robust, other structure", together
  with the functions their gates compute on the vertices.

## Primary effect and decision rule (fixed before any circuit is trained)

| | |
|---|---|
| Arm | XOR-2, full DAG, 7 trainable values |
| Radius | `r_train = r = 3/8` (in `[1/4, 1/2)`, where one gate cannot and two is the least: PREREG-5 E2 and E3) |
| Seeds | 100 confirmation seeds, drawn from master seed 20261211 by `random.Random(20261211).randrange(1, 2**31)` in sequence (code/circ/seeds-circ.json, sha256 cc748ab2…01fa); none is a development seed |
| Count | `R` = the number of seeds whose trained circuit is CERTIFIED robust at `r = 3/8` on all four balls |

- **S+ (training usually finds a robust two-gate circuit):** `R ≥ 50`.
- **S− (training rarely does):** `R ≤ 10`.

**Reading the outcome.**
- Each statement gets its own verdict.
- If neither holds, the reading is "neither". `R` is shown with its exact Clopper–Pearson 95% interval.
- **Refusals count against the statement being tested:** a circuit REFUSED (resources) counts as not robust for S+ and
  as robust for S−.
- Two rule implementations must agree: a count in Python, and a count in Node from B's own acceptances.

**Beside the verdict, with no verdict:** `M`, the number of the `R` robust circuits that match E1 up to symmetry, and
the classes of the rest.

**Reasons.**
- XOR at `3/8` is the smallest case where the proved size is forced: no one-gate circuit is robust there.
- One half is the natural line for "usually": a practitioner would then expect a robust circuit within two restarts.
  One tenth is the line for "rarely". Both are judgments, recorded as such and set before any run.
- One hundred seeds cost seconds each.

## Reported with no verdict

**Cells:**
- XOR-2 at `r_train = r ∈ {1/8, 1/4, 7/16}`, 100 seeds each.
- PAR-L and CHAIN-L at `r = 3/8`, 100 seeds each.

**For every circuit:**
- its standing at every ladder radius;
- its match class;
- steps used and training accuracy;
- the verifier's nodes, LPs and CPU time;
- `r*`, the exact largest radius at which it is robust, labelled **"verifier A only, one implementation"**.
  - **How A computes it:** for each wrong-output region, an exact LP gives the minimum L∞ distance to each vertex.
  - **At the infimum:** whether `r*` itself is robust is decided by whether that infimum is attained.

**Per cell:** the counts, with their intervals.

**The one-gate case at small radius.** At `r < 1/4` a one-gate XOR (N5) is robust, so at `r = 1/8` a robust XOR-2
circuit may simply ignore gate 1. That class is counted apart.

## Checks and red controls (I9)

1. **Calibration K1 to K5** of DEV-PROTOCOL-R2 section 5: E1, the planted unrestored gate, the E4 chain and its bias-0
   variant, N7 and N9c. All pass before this seal.
2. **N8 at r = 1/2.** Every trained circuit must be REFUTED at `r = 1/2`.
   - N8 is kernel-proved for XOR. For L-bit parity, the midpoint of two adjacent vertices lies in both closed balls.
   - A CERTIFIED at 1/2 makes the whole run REFUSED (control).
   - The planted form of this check is K2.
3. **The match classifier on hand-built circuits.** Each robustness claim below was checked by hand while drafting, and
   is written into circ/CALIB-MATCH.md before the first run (code/rv/CALIB.md is frozen and is not edited).
   - E1 is MATCH.
   - E1′ = `G(−y₂ + 1/2)`, then `G(−h + y₁ + 1/2)` (inputs swapped, restored bit negated), is robust for `r < 1/2` and
     is MATCH.
   - The planted pair `G(y₁ + y₂ − 3/2)`, then `G(y₁ + y₂ − 1/2 + 0·h)`, is robust at `r = 1/8` (N5) and NOT MATCH:
     gate 1 is AND.
   - The E4 chain under an input permutation, at L = 4, is MATCH.
   - The planted 3-gate parity `G(y₁ + y₂ − 1/2)`, `G(h₁ + y₃ − 1/2)`, `G(h₂ − 1/2)` is robust at `r = 1/8` and NOT
     MATCH: gate 1 computes a parity of two inputs.
4. **A moved weight.** A copy of one trained primary circuit, with gate 1's bias moved so that some ball fails, must be
   REFUTED with a witness that B accepts.
5. **Fidelity.** Each export, run through the exact forward, reproduces the hard outputs the framework gave on its
   training samples. A planted mutation fires this check. A failure is REFUSED (fidelity).
6. **Rule edges.** `R = 50` gives S+ and 49 does not. `R = 10` gives S− and 11 does not. One REFUSED circuit moves each
   in the stated direction. Both implementations change their answer.
7. **Data.** A byte changed in the seed file, or in a stored training set, is refused by its sha256.
8. **Checker.** A tampered certificate or a moved witness is rejected by B (shared with DEV-PROTOCOL-R2 section 10).

A control that does not fire makes S+ and S− REFUSED (control).

## Deciders (D3)

- Training proposes.
- Verifier A searches and emits certificates.
- Checker B (Node.js, written apart by a fresh agent, model opus) accepts or rejects them and classifies the match on
  its own. A's and B's files are those of code/rv/FROZEN.json (sha256 699a1143…6c0e). The match classifiers and the count
  rule are new files beside the frozen ones (A's in circ/, B's in checkb/), written after this seal and before the
  first training run of the matrix; B's is written from this file and CERT-FORMAT.md alone. They decide nothing until
  check 3 passes on both.
- The record's two readers apply S+ and S− apart.
- `r*` has one implementation and carries no verdict.

## Verdicts

- **CERTIFIED and REFUTED:** given when both readers agree and every control fired.
- **REFUSED,** with its kind:
  - *resources:* a primary fit raised an error;
  - *data;*
  - *control:* a control did not fire, B rejected a primary certificate, or the readers disagree;
  - *fidelity.*

## Out of scope

- Circuits larger than the proved sizes.
- A second surrogate, and corner-augmented training.
- Internal noise, weight noise and clipping.
- Threshold-gate circuits.
- Minimality for `L ≥ 3` at `1/4 ≤ r < 1/2`, which PREREG-5 leaves open.
- Anything about a living cell.

## Budget

**Training.**
- 100 primary fits and 1,300 secondary fits, each of at most 5,000 steps, on 7 to 100 parameters.
- That is seconds per fit for XOR and up to tens of seconds at L = 8 (16,384 samples); under 2 hours in all.
- Training may run on several cores, because no training time carries a verdict.

**Verification.**
- **The primary:** XOR is two-dimensional, so milliseconds per ball are expected. The worst case is
  100 × 4 balls × 10 s ≈ 67 min.
- **The secondary cells:** at L = 8, the worst case under the 1 s cap is about 10 h on the Mac's 8 cores. The
  expectation is far less, since most gates close at the root bound. Nothing here has been measured.

**Where it runs.** On the Mac. Only secondary cells may go to a pod, inside the operator's ceiling of US$25 shared with
round 2. Pods are listed before launch and after any failure or restart, the spend is reported, and the pods are deleted
when their cells finish (R4).

## Amendments

**Amendment 1 (2026-12-11T05:08:17Z): side B's gate-query ordering.**
- *What changed.* code/checkb/match_b.js (84ec1c3d… as written before any matrix fit, committed unfixed in 7dd05633; now
  08b9f8ec…). For a gate query of the match only, a ball whose REFUTED certificate B accepts makes that gate "not that
  function on the whole ball" even when the gate's other balls are absent: side A stops a gate's queries at its first
  refuted ball (code/circ/TRUNCATION.md). Before the fix B read the absent balls first and gave NOT DECIDED.
- *What did not change.* Robustness standings, check 2 and the count (circ_b.js, circuit_b.js, count_b.js are
  byte-identical); the frozen verifier and checker; every earlier control's output.
- *How it was found.* By B run through the adapter (code/checkb/adapt_a.js, orchestration, decides nothing) on side
  A's check-3 certificates of hand-built circuits (item 6). New controls: a gate bundle refuted at its first ball with
  the rest absent gives "not that function"; the same bundle with its witness moved outside the ball gives REJECT.
  run-circ.sh (88 controls) and run-a.sh exit 0; re-run by the session from a copy, exit 0.
- *What had been seen.* The 100 primary fits had been trained (run_matrix.py, 05:01:32Z to 05:03:58Z): every fit ran
  the full 5,000 steps, none stopped early, training accuracy 897 to 970 of 1,024 (median 935), fidelity PASS for all
  100. The 13 secondary cells were being trained. No trained circuit had been queried by verifier A or checker B, and
  no gate value of a trained circuit had been read. The match class carries no verdict.
- *Also recorded, not changed.* Two reading differences of the controls, not of trained runs: A's extra item 4b labels
  a circuit CHAIN-4 whose gate 1 reads an input outside the CHAIN mask (B refuses it as CHAIN-4 and agrees with A as
  PAR-4); A's item 8 is a one-unit export used for r* only, which B does not read as an XOR-2 circuit. The one-gate
  class is read differently by the two sides (A: the output is unchanged on every ball with gate 1 held constant; B:
  the output lists no weight on gate 1, or gate 1 is certified constant). Both are reported side by side.

**Amendment 2 (2026-12-11T05:14:00Z): side A's r\* no longer blocks a fit, and its distance LP is fixed.**
- *What happened.* The first pass of side A on the primary cell (side-a/attempt-1, 05:09Z) stopped on 63 of 100 fits:
  the r\* computation (verifier A only, no verdict) raised "the distance LP of a nonempty region is infeasible", and
  verify_circ.py then wrote no verify-a.json, so the standing, match and summary of those fits were not derived. Frozen
  checker B had accepted all 1,196 robustness certificates of that pass.
- *Cause.* Each vertex's search tests regions inside a box of radius ρ fixed when that vertex's search begins; the
  distance LP was bounded instead by the least distance found so far, which can shrink during the same search. A region
  farther than the current least was then infeasible for a correct reason and was raised as a control failure.
- *Fix.* code/circ/verify_circ.py (a9a50339… to de477fd8…): the distance LP uses the vertex's box radius; any failure
  inside r\* is written as r\* REFUSED with its reason and never blocks the standing, the match or the summary.
  count_a.py (b2304277… to d29e2579…) counts r\* by status. Controls: a hand-built circuit (item 9, worked by hand in
  code/circ/SIDE-A.md before the fix) reproduced the failure under the old code and gives r\* = 3/16 under the new;
  a planted failure inside r\* leaves the standing, class and summary derived. controls_a.py attempt 3: 116 of 116.
  The robustness queries, their certificates and the standing rule are unchanged; the old files are kept.
- *What had been seen.* Side A's first pass on the primary cell, ball by ball: at 1/8, 399 CERTIFIED and 1 REFUTED; at
  1/4, 196 CERTIFIED and 200 REFUTED; at 1/2, 400 REFUTED; so no primary circuit was CERTIFIED at 3/8. The secondary
  cells XOR-2 at 1/8, 1/4 and 7/16 had been trained (training counts only); none had been queried.

**Amendment 3 (2026-12-11T08:10:43Z): the reading under which check 4 ran.**
- *The gap in the text.* Check 4 says "a copy of one trained primary circuit, with gate 1's bias moved so that some ball
  fails, must be REFUTED with a witness that B accepts". It names neither the circuit nor the radius.
- *The reading taken* at 05:17Z: the first primary fit in seeds-circ.json order whose standing is CERTIFIED at r = 1/8
  (seed 1038170283); gate 1's bias moved by the first entry of the list +1/8, −1/8, +1/4, −1/4, +1/2, −1/2, +1, −1
  (fixed in code/circ/check4_eighth.py before any fit was looked at) that makes a ball at 1/8 fail. It fired: +1/4,
  REFUTED at vertex (1,0) with witness (7/8, 1/8), accepted by checker B.
- *What had been seen.* Side A's passes on the primary cell: no primary circuit was CERTIFIED at 3/8, so check 4 could
  not be run at the cell's radius. The reading was taken after that was known. No verdict depends on which circuit or
  radius check 4 uses; it tests that a moved weight is caught.
