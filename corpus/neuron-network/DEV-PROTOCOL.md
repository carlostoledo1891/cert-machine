# Development (pilot) protocol: stages S1 to S3 of the network experiment

Written 2026-12-10 for the operator's review, revised the same day with his answers (section 10). **Nothing in this
file has been trained.** The pilot (S3) starts only after the operator seals this protocol by a commit and says so. Source of the plan:
notes/neuron-network-2026-12-10/PROGRAM.md (sha256 5a944bb8…61cd3), sections 1, 4, 5.2, 6, 7, 8, 10, 17 and 19.

The question the program asks (PROGRAM.md section 1) is decided by the **confirmation** (S4/S5, drafted in
PREREG-NET.draft.md, the Boolean suite first), never by this pilot. The primary claim is fixed in section 3, before
the pilot; the pilot may set only engineering choices (steps, learning rate, τ, initialization), never the primary.

## What this protocol does not check (gaps first, D11)

- It decides nothing about the question. Pilot numbers are trainability diagnostics, read on training and
  validation rows only, and are listed as "seen" in the confirmation's pre-registration.
- The exact evaluators below check conformance with the unit's definition on finite grids and with the
  kernel-proved statements on finite samples; the proofs are the kernels' (certs/neuron-allen-3.json, PREREG-2
  items N1a to N11, 17 of 17 CERTIFIED in Lean 4 and HOL4). A grid is not a proof.
- The Lean statements were held to PREREG-2 by reading and by their numeric constants only (that record's own
  stated gap); nothing here repairs that.
- The upper end of the source-linked unit H (`z ≤ u` against `z < u`) cannot be observed on rational inputs at
  rational parameters: `u = b + d·log(g/θ)` is irrational whenever `g/θ` is a rational other than 1. Only the
  kernels (PREREG-2 red control 1) and the canonical gate's end `t = 1` exercise it here.
- No ADA, S-BAND or GELU code exists yet (S4). No Fashion-MNIST byte has been fetched.

## 1. The unit, exactly as defined (D5)

From corpus/neuron-allen/PREREG-2.md (sha256 6942d8ea…71cc6), with the Lean definitions that the kernels checked:

| What | PREREG-2 | Lean (instruments/neuron-allen/lean/Neuron/Gate/) |
|---|---|---|
| Booleans read as 0 and 1 (`ind`) | PREREG-2.md:15 | Interval.lean:21 |
| canonical hard neuron `G(t) = 1 iff 0 < t ≤ 1` | PREREG-2.md:16 | Interval.lean:33 |
| `D_{b,d}(z) = 0` if `z ≤ b`, `exp(−(z − b)/d)` if `z > b`, for `b : ℝ`, `d > 0` | PREREG-2.md:17 | Interval.lean:27 |
| `H_{b,d,g,θ}(z) = 1 iff g·D_{b,d}(z) ≥ θ` | PREREG-2.md:18 | Interval.lean:30 |
| N1, interval equivalence (a) `0<θ<g`: `H(z) ↔ b < z ∧ z ≤ b + d·log(g/θ)`; (b) `θ ≥ g`: never; (c) `θ ≤ 0`: always (all for `g > 0`) | PREREG-2.md:25-28 | Interval.lean:66, :79, :95 |
| N2, canonical normalization; (b) the affine-input families of H and G are the same set of functions | PREREG-2.md:30-34 | Interval.lean:111, :124 |
| N7, three gates with restoration `q(s) = G(s − 1/2)` | PREREG-2.md:51-52 | Circuits.lean:51, :63 |
| N9, parity trees of the gate `(h₁, h₂) ↦ G(h₁ + h₂ − 1/2)` | PREREG-2.md:57-62 | Circuits.lean:102, :107, :130, :139, :154 |
| G and H take the values 0 and 1, so a gate's output feeds the next (Amendment 1, change 2) | PREREG-2.md:114-115 | Interval.lean:30, :33 |

The network's hidden unit is the canonical `G` with an explicit affine input: `h_i = G(v_iᵀ h_prev + c_i)`
(PROGRAM.md 4.3; the program's "H-BAND"). N2(b) is why this is no loss over H with a learned affine drive: over ℝ
the two families are the same set of functions.

**A consequence to keep in view (not a disagreement).** The map of N2 leaves the rationals: for rational
`b, d, g, θ` with `0 < θ < g`, `u − b = d·log(g/θ)` is irrational, so a canonical unit with rational nonzero weights
has no source-linked image with all-rational parameters, and the converse. Every exact certificate is therefore
about the canonical network as exported (its float32 weights read as exact dyadic rationals, PROGRAM.md 10.1);
the source-linked reading of it is the real-number statement N2(b), not an exact evaluation.

## 2. What is built

### S1. Exact hard forward and an independent reference evaluator: built, run (code/)

| File | What |
|---|---|
| code/eval_a.py | Evaluator A. `G` and `H` by their **defining formula** (PREREG-2.md:16-18) over `fractions.Fraction`; `exp` enclosed between rationals (Taylor partial sum and a proved tail bound); circuits evaluated recursively. Returns `None` (UNDECIDED) when the enclosure cannot settle a comparison within its cap. |
| code/eval_b.py | Evaluator B, written to share no decision code: its own rationals on integer pairs (no `fractions`); `G` decided on `t = p/q` as `0 < p ∧ p ≤ q`; `H` decided by the **interval form N1** with `log` enclosed by the atanh series after a reduction by powers of two; circuits evaluated layer by layer after a topological sort. Refuses (raises) outside N1's domain (`d > 0`, `g > 0`). |
| code/compare.py | (c) A against B on a grid of exact parameters with the boundary points; see section 7. |
| code/static_check.py | Reads both evaluators' syntax trees: no `float()`, no float literal, no `decimal`/`random`/`numpy`, B does not import `fractions` or A, A does not import B; with a planted `float()` as its red control. |

### S2. Formal F01/F02 and constructed circuits

F01 and F02 (PROGRAM.md 5.1) are already decided: PREREG-2 N1 and N2, CERTIFIED in both kernels
(certs/neuron-allen-3.json). What S2 adds here is executable: the hand-wired circuits, every one labelled
**CONSTRUCTED** in its file (code/circuits/*.json, written by code/build_circuits.py), and checked by
code/check_constructed.py on every Boolean input with both evaluators:

| Circuit | Source | Kernel status |
|---|---|---|
| xor1: `G(x₁ + x₂ − 1/2)` | PREREG-2 N5; Circuits.lean:18, :23 | N5 CERTIFIED |
| xor_restored_N7: `G(q(y₁) + q(y₂) − 1/2)` | PREREG-2 N7 | N7 CERTIFIED |
| parity2/4/8/12/16_balanced, parity8_chain | PREREG-2 N9(a), N9(b) | N9a, N9b CERTIFIED |
| parity4_restored, parity8_restored (`2n − 1` gates) | PREREG-2 N9(c) | N9c CERTIFIED |
| nominal_H_N10: `H(43·(y₁ + y₂))` at `b=39, d=117/10, g=1, θ=1/2` | PREREG-2 N10 | N10 CERTIFIED |
| and_or_not_program52: AND, OR, NOT | PROGRAM.md 5.2 table | none (not a PREREG-2 item) |
| mixed8_program72 | PROGRAM.md 7.2 formula, wired from the 5.2 gates | none |

These are constructions, not learning results, and are never set beside a trained network as a comparison
(PROGRAM.md 7.2).

### S3. The pilot harness: to build after review (nothing of it exists)

1. `pilot/tasks.py`: the Boolean truth tables (generators published with the code), and the row partitions.
2. `pilot/models.py`: one architecture, four hidden rules for S3 (H-BAND, H-STEP, RELU; the smooth surrogate is
   a backward only). Hidden forward outputs are float tensors holding exact 0.0 and 1.0 (PROGRAM.md 6.1); the
   surrogate backward is a custom gradient, not a straight-through cancellation.
3. `pilot/train.py`: one fit per (model, task, seed, configuration); writes every attempt, failures included (D8).
4. `pilot/export.py`: the frozen network to a small JSON (weights as exact rationals of their float32 bits).
5. A re-decision of every pilot truth table from the export by code/eval_a.py and code/eval_b.py, extended with
   the linear readout; float forward against exact forward reported row by row.

## 3. The primary claim, fixed before the pilot (the operator's answer of 2026-12-10)

Fixed here, before any pilot fit exists, so that no pilot number can select it. It is copied verbatim into
PREREG-NET.draft.md and sealed there.

| | Fixed |
|---|---|
| Kind (PROGRAM.md 8.3) | accuracy at a budget, on held-out rows |
| Task | the mixed 8-bit function `((x₁⊕x₂)∧(x₃∨x₄))⊕((x₅∧x₆)∨(x₇∧x₈))` (PROGRAM.md 7.2), 256 rows |
| Rows | for each confirmation seed `s`, its own partition of the 256 rows into 128 train, 64 validation, 64 test, drawn from that seed; both arms of seed `s` use the same partition |
| Budget | `w = 16`: `8 → 16 → 16 → 1`, 433 trainable values for each arm, no activation parameters |
| Comparator | H-STEP (`S(t) = 1 iff t > 0`) against H-BAND (`G(t) = 1 iff 0 < t ≤ 1`) |
| Metric | `c_s(M)`: the number of the 64 test rows that the frozen exact network of model `M` (its float32 weights read as exact dyadic rationals) classifies correctly, decided by evaluator A and evaluator B; a logit of exactly 0 counts as wrong; a fit whose exported weights are not finite scores 0 |
| Paired difference | `d_s = c_s(H-BAND) − c_s(H-STEP)`, an integer in `[−64, 64]` |
| Δ | 4 test rows (1/16 of the held-out rows) |
| Seeds | `n = 10` confirmation seeds, drawn from a seed sealed in PREREG-NET, none a development seed |
| Decision | **E+**: `d_s ≥ 4` for at least 9 of the 10 seeds. **E−**: `d_s ≤ −4` for at least 9 of the 10 seeds. Each is an exact statement about the recorded fits and gets its own verdict; when neither holds the effect is reported as inconclusive, with all ten `d_s` shown |
| Level | if, for each seed independently, `d_s ≥ 4` has probability at most 1/2, E+ holds with probability at most 11/1024 (about 0.011); the same for E− |
| Fallback (stated now) | the 5-seed rule, **E+ iff `d_s ≥ 4` for all 5 seeds** (E− likewise; level 1/32), is used only if the pilot's timing forbids 10, as defined in section 5 |

**Reasons.**
1. *The comparator.* H-STEP differs from H-BAND in one thing only: the upper end of the active interval. Both have
   exact 0/1 hidden outputs, the same surrogate family, the same τ, the same parameter count and the same certificate
   class (complete truth tables, the first-layer bit rule of PROGRAM.md 10.3). So the contrast asks the program's
   question at equal verifiability: does the band, the unit's defining feature, buy learnability? RELU (conventional
   baseline) and ADA (the published nonmonotonic activation, which can explain a gain, PROGRAM.md 17.4) are reported in
   full as secondary contrasts; RELU was not chosen as primary because it changes the hidden interface and the
   certificate class at once, so a difference could not be pinned on the band. ADA was not chosen because it is not
   yet pinned from its source and is not in the S3a pilot; a primary arm whose engineering was not piloted would not
   be a fair arm.
2. *The task.* Parity is the band's showcase: one layer of bands over the input sum computes it by construction
   (PREREG-2 N9 is the hand-wired version), so a parity win is close to built in, and parity on held-out rows is a
   degenerate test of generalization. The mixed function is the program's named composite of AND, OR and XOR parts,
   not tailored to either unit, and its 256 rows leave 64 test rows per seed.
3. *The metric.* A count of correct rows, decided exactly on the exported network by two evaluators, is the
   simplest number this instrument can certify; test rows are read once, after freezing.
4. *Δ = 4 rows.* One row is 1.6 percentage points; a gap of one to three rows is what a single ambiguous row
   region can swing. Four rows (6.25 points) is the smallest gap I would call worthwhile on a 64-row test. It is a
   judgment, recorded as one, set before any outcome.
5. *Ten seeds, 9 of 10.* With 5 seeds no rule reaches a level below 1/32, and the only such rule needs all five; 10
   seeds allow one dissenting seed at level 11/1024. The primary contrast is 20 fits, cheap on this Mac.

## 4. The smoke test (S3)

Small enough for the laptop CPU in minutes (Apple M2, 8 cores, 16 GB; times to be measured, none is claimed). Two
blocks: **S3a**, H-BAND, H-STEP and RELU (the program's S3, and both arms of the primary); **S3b**, S-BAND, GELU and
ADA, run with the same procedure once ADA's formula is pinned from its published source (D5). If ADA cannot be
pinned or does not conform, its cells are REFUSED (statement) and the primary is untouched.

**Models.** Same wiring for all: `n → w → w → 1`, biases on, a linear readout giving one logit, class 1 iff the
logit is > 0 (a logit of exactly 0 counts as wrong). Framework torch 2.15.0, float32, CPU (PINS.json).

| ID | Hidden forward | Backward |
|---|---|---|
| H-BAND | `G(t) = 1 iff 0 < t ≤ 1` (exact 0/1) | derivative of `G̃_τ(t) = σ(t/τ)·σ((1 − t)/τ)` (PROGRAM.md 6.2) |
| H-STEP | `S(t) = 1 iff t > 0` (exact 0/1; shares G's lower end, so the only difference is the upper end) | derivative of `σ(t/τ)`, the same τ |
| RELU | `max(0, t)` | exact derivative |

**Tasks** (PROGRAM.md 7.2): XOR (calibration only); parity on 4 and 8 bits; majority on 5 bits; the 4-to-1
multiplexer (2 selectors, 4 data, 64 rows); the mixed 8-bit function. Parity on 12 bits (4,096 rows) is run once per
model as a timing probe only.

**Two regimes.** (F) fit: train on every row (can optimization find a correct table at all?), for XOR, parity-4,
majority-5. (P) partition: for the 64- and 256-row tasks, rows split 50/25/25 into train/validation/test by a
development partition seed fixed in a file before any fit; **test rows are not read in the pilot.** The confirmation
draws new partitions from its own sealed seed.

**Size.** One width, `w = 16`, for every model (PROGRAM.md 7.4: one model size in development). Trainable counts are
printed per model (`n·w + w² + 3w + 1`; equal for H-BAND, H-STEP and RELU; no activation parameters).

**Seeds.** Three development seeds, listed in `pilot/seeds-dev.json` before the first fit, disjoint from the
confirmation's.

**Tuning allowance.** Six configurations per model, the same six slots for each (PROGRAM.md 7.4):
learning rate ∈ {1e-2, 3e-3} × one model-specific knob with three values. H-BAND and H-STEP: τ ∈ {1/2, 1/4, 1/10}.
RELU: initial weight scale ∈ {0.5, 1, 2} × the default. Optimizer Adam, full batch (the tables are tiny),
gradient-norm clip 1.0. Each of these is crossed with the two initializations below only for H-BAND and H-STEP
(twelve fits per seed and task for those two, six for RELU; the counts are printed).

**Initialization.** Default uniform fan-in initialization; for H-BAND and H-STEP also a data-calibrated bias
(PROGRAM.md 6.3) that places the median training-row preactivation of each unit at `t = 1/2` (H-BAND) or `t = 0`
(H-STEP), computed from training rows only.

**Step budget.** At most 2,000 full-batch steps per fit; a fit stops early when training rows are all correct for
100 consecutive steps. A fit that ends with a numerical failure (non-finite loss) is kept and counted.

**How a configuration is chosen (stated now, applied mechanically).** For each model, ONE configuration for every
task and width: the one with the most validation rows correct, summed over the three development seeds and the
partitioned tasks; ties go to the fewer mean steps used, then to the earlier configuration in the list above. The
step budget of the confirmation is the larger of 2,000 and twice the largest number of steps the chosen
configuration used in the pilot, capped at 10,000.

**Size of the run (S3a).** 6 tasks × 3 seeds × (12 + 12 + 6) configurations = 540 fits, plus 3 timing probes on
12-bit parity. A rough expectation (not a measurement) is minutes on this CPU; the pilot measures it.

**Recorded per fit** (PROGRAM.md 6.3, 8.2): wall time; steps used; train and validation accuracy; loss curve every
50 steps; per hidden unit the active fraction on training rows, always-on and always-off units, distance to both
band ends (H-BAND) or to 0 (H-STEP); gradient and update norms; the number of distinct hidden patterns; the exact
re-decision of the training and validation rows from the export, and every row where float and exact forward differ.

## 5. What the pilot may set, and what it may not

**The pilot sets engineering choices only:** the step budget and stopping rule, the learning rate, τ, and the
initialization (including RELU's weight scale), each by the mechanical rule of section 4. Its timing also triggers,
or does not trigger, the seed fallback below. **It never sets, changes or informs the primary claim** (section 3:
task, comparator, metric, Δ, seeds and decision rule are fixed now), and nothing else in this list.

**It may not:** say anything about the question; report any pilot number as evidence that one unit learns,
generalizes or verifies better than another; drop a model, task or comparator because of its pilot outcome
(PROGRAM.md 7.1); read test rows. Every pilot outcome, including the H-BAND and H-STEP validation counts on the mixed
function, is listed under "what had been seen" in PREREG-NET before the seal.

**The seed fallback, stated now.** After the pilot, before any confirmation fit: projected time `T` = for each model,
its median pilot wall time per fit (at the chosen configuration, scaled by the confirmation step budget over the
pilot's) times its number of confirmation fits, summed. The Boolean confirmation matrix is 6 models × 6 tasks ×
3 widths (8, 16, 32) × 10 seeds = 1,080 fits. If `T` is at most 12 hours on this Mac, every cell gets 10 seeds. If
`T` exceeds 12 hours, the secondary cells get 5 seeds and the primary contrast keeps 10 (its 20 fits). Only if the
primary contrast's own 20 fits project above 12 hours does the primary fall back to 5 seeds and the rule "all 5
`d_s ≥ 4`". `T` and the branch taken are recorded in the seal.

## 6. Choices the confirmation pre-registration must freeze

Fixed already (sections 3 to 5 and the operator's answers of 2026-12-10): the primary claim and decision rule; the
seed count and its fallback; H-STEP's end (`t > 0`); the Boolean suite sealed and run first, Fashion-MNIST sealed
later in its own pre-registration; framework torch 2.15.0 in float32 (PINS.json); the readout tie rule (a tie is
wrong); the widths 8, 16, 32; the rule that picks each model's configuration.

Left for the seal:
1. The secondary contrasts and their multiplicity policy.
2. ADA's formula and constants from its published source (D5); GELU, or a named SiLU substitute.
3. The task generators and their hashes; the partitions as files with sha256, drawn from the sealed seed.
4. The confirmation seeds, drawn from the sealed seed.
5. The configuration each model gets, by the rule of section 4, with the pilot files it was read from.
6. The exported object (dyadic reading of float32 weights) and how a float/exact mismatch is counted.
7. Failure treatment: a non-converged or non-finite fit is a result; a retry is a new attempt.
8. Metrics and their exact recomputation by two evaluators; what counts as REFUSED.
9. Certificates after training (PROGRAM.md 10): complete truth tables; checker limits; the red controls.
10. Budget: the projected time `T`; local Mac first, any pod only on a ceiling the operator approves.

## 7. Software (installed 2026-12-10 on the operator's word)

- System Python 3.9.6 (`/usr/bin/python3`, numpy 2.0.2) runs everything in code/ on the standard library; so does
  Homebrew Python 3.12.13.
- The pilot's environment is a venv on Homebrew Python 3.12.13 outside the repository
  (a scratch folder outside the repository, venv-torch): torch 2.15.0 (CPU, macOS arm64 wheel, 138,558,517
  bytes, sha256 593e5fd0…a438), numpy 2.5.5 and nine dependencies, each pinned by its wheel's sha256 in
  **PINS.json** (written 2026-12-10T23:32:50Z, date -u in the writing command). The venv takes 787 MB. The only check
  run in it is a three-line import test (exit 0: `torch 2.15.0 numpy 2.5.5`, `torch.ones(3).sum()` = 3.0). The
  scratchpad can be cleared by a reboot; PINS.json is what rebuilds it.
- Disk: 40 GB free on 2026-12-10.

## 8. What the outcome-blind code found (run 2026-12-10, Python 3.9.6 and 3.12.13)

`sh code/run_all.sh` runs every step; each step's verdict is its exit status (code/out/runs.log keeps every run).

| Step | Exit | Counts |
|---|---|---|
| build_circuits.py | 0 | 13 circuits written, each labelled CONSTRUCTED |
| check_constructed.py (b) | 0 | 13 of 13 circuits hold: 81,820 rows (70,708 Boolean, 11,112 noisy rational), A = spec, B = spec and A = B on every row, gate counts as N9(b)/N9(c) state, 0 undecided |
| compare.py (c) | 0 | 0 disagreements and 0 undecided in 65,726 compared values (G 182; H 9,680; equivalent parameterizations 11,064; random circuits 44,800); upper-end straddle 1,280 of 1,280 pairs, 100 counted apart; 36 of 36 cases outside N1 refused by B as designed |
| red_controls.py (d) | 0 | 17 of 17 controls fired |
| static_check.py | 0 | no float path in either evaluator, no shared import; its planted `float()` control fired |

**Two attempts failed and are kept (D8).** (1) The first run of check_constructed.py exited 1: the circuit builder
named its gates `x1, x2, …`, the same names as the inputs, and the two evaluators resolved the clash differently: on the plain parity trees
A matched the spec on half the rows and B on all, on the restored 8-bit tree both on half
(code/out/attempt1-constructed.log, one circuit kept in code/out/attempt1-circuits/). Gates were renamed and each
evaluator now refuses a circuit whose node names an input (red control RC8). (2) The first run of the upper-end
straddle fact exited 1 on 100 of 1,380 pairs: at `θ = g − 10⁻⁶` the active interval is shorter than `10⁻³`, so
`u − 10⁻³` lies below `b` and `H = 0` there by N1(a); the fact was wrong, not the evaluators. Those 100 pairs are
now counted apart (code/out/attempt1-straddle-compare.log).

The grid hits the boundaries: in the random circuits, A's gate saw a preactivation of exactly 0 on 5,914 and exactly
1 on 5,982 of 73,920 gate evaluations; the H grid holds `z = b`, `θ = 0`, `θ = g`, and points `10⁻³`, `10⁻⁹` and
`10⁻²⁰` on both sides of `u` (u proposed by the `decimal` module at 50 digits, then decided exactly by both).

## 9. Where PROGRAM.md and PREREG-2 differ

No contradiction about the unit was found. Differences of domain and of state:

1. PROGRAM.md 4.1 defines the rule "for b, d, g > 0"; PREREG-2.md:17 takes `b : ℝ` and `d > 0`, with `g > 0` only
   in N1. The rule is the same wherever both apply; the network uses the canonical G, where this does not arise.
2. PROGRAM.md 17.2 lists "Formalize F01/F02" as S2 work; it is done (PREREG-2 N1, N2 CERTIFIED). PROGRAM.md 5.2's
   AND, OR and NOT gates and 7.2's mixed circuit are not PREREG-2 items and no kernel has checked them; here they
   are checked exactly on their 4 and 256 rows only.
3. PROGRAM.md 4.3 asks to "keep the explicit map back to the source-linked parameterization"; over ℝ that map is
   N2(b), but it does not stay in the rationals (section 1 above), which matters for exact certificates.
4. PROGRAM.md 10.4's mutation "change the lower strict inequality" fires here; the matching mutation of H's upper
   end cannot fire on rational inputs (section "What this protocol does not check").
5. PREREG-2's red control (2) first named a wrong witness; Amendment 1 (PREREG-2.md:110-113) corrected it, and
   RC4a here uses the corrected point `y = (3/4, −1/4)`.

## 10. The operator's answers (2026-12-10), and what remains open

1. The primary claim is fixed before the pilot: section 3.
2. PyTorch 2.15.0 in a venv on Python 3.12, pinned in PINS.json: section 7.
3. The Boolean suite is sealed and run first; Fashion-MNIST gets its own later seal.
4. H-STEP fires for `t > 0`; 10 confirmation seeds, with the 5-seed fallback rule of section 5.
5. The pilot runs only after the operator seals this protocol by a commit and says so.

Still open for the seal: the ten items of section 6 marked "left for the seal".
