# PREREG-NET — networks of the hard dendritic unit against fair controls: the Boolean suite

> Sealed by the commit that adds this file as corpus/neuron-network/PREREG-NET.md, 2026-12-10, before the first
> confirmation fit (I8). The primary claim is FIXED (it was fixed before the pilot, DEV-PROTOCOL.md section 3) and is
> not changed at the seal. No open blank remains. This pre-registration covers the Boolean suite and the three
> first-block models only; Fashion-MNIST and the models S-BAND, GELU and ADA get their own later seals (last section).

Sealed by commit before any confirmation fit is run. Source of the plan: notes/neuron-network-2026-12-10/PROGRAM.md
(sections 1, 6, 7, 8, 10, 17). The unit is the one PREREG-2 decided (corpus/neuron-allen/PREREG-2.md; record
certs/neuron-allen-3.json); nothing here edits either. The development protocol is corpus/neuron-network/DEV-PROTOCOL.md,
sealed by commit 608e32c0 (2026-12-10T23:36:43Z). Scout row: the lane's row `human-neuron-lean-hol4-2026-12` in
corpus/targets.json; a row for this experiment is written in the seal commit (targets.json is a tracked file and was
not edited while drafting). A later change is a numbered amendment at the end of this file that says what had been
seen.

## What had been seen before the seal (I8)

- PREREG-2's items N1a to N11, CERTIFIED in Lean 4 and HOL4 (17 of 17), and the record's stated gaps.
- The outcome-blind code (corpus/neuron-network/code, sealed in 608e32c0): two exact evaluators agree on 65,726
  compared values; 13 CONSTRUCTED circuits hold on every Boolean row; 17 of 17 red controls fired.
- The primary claim was fixed before any pilot fit existed (DEV-PROTOCOL.md section 3, sealed in commit 608e32c0).
- The pilot, block S3a only (H-BAND, H-STEP, RELU), attempt 1, 2026-12-10 23:39:52Z to 23:41:40Z: 540 fits and 3
  timing probes, every one kept. Every fit's training and validation diagnostics were seen by the lane, including the
  H-BAND and H-STEP validation counts on the mixed function (development partition), in
  notes/neuron-next-2026-12-10/network/pilot/out/attempt-1/fits.jsonl (sha256 32d36b04…18e8) and
  selection.json (sha256 29513cee…6dec), with seeds-dev.json (631e27d9…ba73), partitions-dev.json (f3495afb…8cc9),
  train.py (9ea72763…d7e9), models.py (1986262c…c5f4), exact_net_a.py (2a11441e…79d1), exact_net_b.py
  (fa0e05f5…f95a), select_config.py (cfbc1b0a…8378).
- Before the first pilot fit, the pilot code was checked on UNTRAINED, randomly initialised networks only: the two
  exact evaluators and the float forward were compared on all 256 rows of the mixed function and of 8-bit parity,
  which includes the development partition's test rows. No trained network was ever evaluated on a test row.
- While writing the confirmation runner (before this seal), its certificate, decision and red-control phases were
  dry-run on UNTRAINED, randomly initialised networks only, over every row of the mixed function under the
  confirmation partitions (test rows included), and its certificate step was timed on untrained width-32 networks
  (12-bit parity 5.5 s and 7.0 s, mixed function 0.4 s). No confirmation fit has been run; no trained network has
  met a confirmation test row.
- Block S3b (S-BAND, GELU, ADA) was not run: the protocol named no three-value knob for these models, nor ADA's
  variant and constants. They leave this pre-registration (last section).

## The question, and what is decided (D5)

The program's question (PROGRAM.md section 1): *does a network built from a formally specified nonmonotonic
dendritic unit offer a useful trade-off between learnability, predictive performance, computational cost, and
verifiable behavior?* That question is wider than any finite matrix. What is decided here is narrower and is stated
in full under "Primary effect": exact statements about a frozen, fully listed set of fits on Boolean tasks. A
favourable outcome is the pre-registered criterion met on this matrix; it is not universal superiority (PROGRAM.md 1),
and an unfavourable or inconclusive one is reported with the same weight (PROGRAM.md 17.4). Without ADA in this
matrix, a favourable outcome cannot separate the band from nonmonotonicity in general (PROGRAM.md 17.4); that is a
stated limit of this seal.

## The objects

- **The unit.** `G(t) = 1 iff 0 < t ≤ 1` (PREREG-2.md:16; Lean Interval.lean:33), with an explicit affine input:
  `h_i = G(v_iᵀ h_prev + c_i)`. By N2(b) (PREREG-2.md:32-34; Interval.lean:124) the affine-input family of the
  source-linked `H_{b,d,g,θ}` (PREREG-2.md:17-18) is the same set of functions; the source-linked constants are not
  trained and no result is attributed to the numbers 39 and 117/10 (PROGRAM.md 4.3).
- **The network.** Static, feedforward, single-branch: `n → w → w → 1` with biases and a linear readout giving one
  logit; class 1 iff the logit is > 0, and a logit of exactly 0 counts as wrong. Widths `w ∈ {8, 16, 32}`.
  Trainable values `P = n·w + w² + 3w + 1` (budgets.json), equal for the three models.
- **The frozen object.** The exported parameters, float32 values read as exact dyadic rationals. Every metric and
  certificate is about this exact network; the framework's rounded execution is a second object, compared with it row
  by row and never substituted for it (PROGRAM.md 10.1).

## Comparators (PROGRAM.md 7.1), this seal

| ID | Hidden forward | Backward |
|---|---|---|
| H-BAND | `G`, exact 0/1 | derivative of `σ(t/τ)·σ((1 − t)/τ)`, τ = 1/4 |
| H-STEP | `1 iff t > 0`, exact 0/1 | derivative of `σ(t/τ)`, τ = 1/10 (the pilot's rule picks each model's τ apart) |
| RELU | `max(0, t)` | exact |

S-BAND, GELU and ADA are not in this matrix (last section). No model of this matrix is dropped after a result is
seen.

## Tasks

The Boolean suite (PROGRAM.md 7.2), generated by confirm/tasks.py (sha256 60128b19…3bb9), each truth table's hash in
confirm/tasks.json: parity on 4, 8 and 12 bits; majority on 5 bits; the 4-to-1 multiplexer (selectors x1 high and x2
low, data x3..x6); the mixed function `((x₁⊕x₂)∧(x₃∨x₄))⊕((x₅∧x₆)∨(x₇∧x₈))`. Row `i` is the input with
`x_k = (i >> (k−1)) & 1`. XOR was calibration only and is not in the matrix. Constructed circuits are never set beside
trained networks as a comparison.

## Splits and seeds, as files (notes/neuron-next-2026-12-10/network/confirm/, copied into the seal)

Written 2026-12-10T23:44:25Z by confirm/make_files.py (date -u in the writing command); every one is checked
against confirm/inputs.sha256 by the runner before it trains anything.

| File | Holds | sha256 |
|---|---|---|
| `tasks.json` | each task's generator and its full truth table's hash | 00a484cb…1876 |
| `seeds-confirm.json` | 10 seeds drawn from the sealed seed 2026121102, none a development seed (101, 202, 303); one list for every model, so that runs pair by seed | 6baba901…1cac |
| `partitions-confirm.json` | for each seed and task the 50/25/25 train / validation / test rows, drawn from that seed; shared by every model at that seed | ba8d061b…a431 |
| `configs.json` | the one configuration each model got from the pilot (copied from pilot/out/attempt-1/selection.json, sha256 29513cee…6dec) | b0306f07…eca1 |
| `budgets.json` | the widths 8, 16, 32 and each model's parameter count per task | e9048c6d…a414 |

## Training contract

torch 2.15.0, float32, CPU, one torch thread, deterministic algorithms, in the environment pinned by PINS.json
(sha256 06bcb359…ca56). Adam (torch defaults otherwise), full batch on the training rows, gradient-norm clip 1.0, loss:
binary cross-entropy on the logit (mean over training rows), as in the pilot. One configuration per model for every
task and width (no search in the confirmation), by DEV-PROTOCOL.md section 4's rule:

| Model | Learning rate | τ / weight scale | Initialization | Largest pilot steps | Step budget |
|---|---|---|---|---|---|
| H-BAND | 1e-2 | τ = 1/4 | default | 1,165 | 2,330 |
| H-STEP | 1e-2 | τ = 1/10 | data-calibrated (training rows only) | 881 | 2,000 |
| RELU | 3e-3 | weights × 1/2 (all three layers) | default | 2,000 | 4,000 |

H-STEP's choice was a tie on validation rows (309 and 309 of 432) broken by fewer mean steps (379.78 against 455.78),
as the rule says. Stopping: when training rows are all correct for 100 consecutive steps. Each fit's initial weights
come from `torch.manual_seed(seed)`, so H-BAND and H-STEP start from the same weights at a seed. Every fit is kept: a
non-converged or non-finite fit is a result (a fit whose exported weights are not finite scores 0 correct rows), never
retried in place (a retry is a new attempt, D8); a fit that raises an error is REFUSED (resources) and listed as
missing. Nothing tunes on test rows (PROGRAM.md 8.3).

**Matrix:** 3 models × 6 tasks × 3 widths × 10 seeds = **540 fits**.

**Projected time and the seed branch.** By DEV-PROTOCOL.md section 5's formula: T = 43.1 s (H-BAND 11.7 s, H-STEP
6.6 s, RELU 24.9 s; medians 0.056, 0.037 and 0.069 s per fit at the chosen configuration, scaled by each budget over
2,000). The primary contrast's 20 fits project to 1.0 s. T is far below 12 hours: **every cell gets 10 seeds**, and the
5-seed fallback is not used. The formula does not weigh 12-bit parity or width 32 heavier; with the 12-bit parity
probes (2.50, 1.74, 1.09 s at 2,000 steps) and the timed certificate step, the whole run is expected within about
15 minutes, and even every fit at 5 s plus every certificate at 7 s would take under 2 hours.

## Primary effect and decision rule (PROGRAM.md 8.3), FIXED before the pilot

| | |
|---|---|
| Kind | accuracy at a budget, on held-out rows |
| Task | the mixed 8-bit function, 256 rows; per seed, 128 train / 64 validation / 64 test |
| Budget | `w = 16`, 433 trainable values for each arm |
| Arms | H-BAND against H-STEP |
| Metric | `c_s(M)`: test rows (of 64) classified correctly by the frozen exact network of model `M` at seed `s`, decided by evaluator A and evaluator B |
| Paired difference | `d_s = c_s(H-BAND) − c_s(H-STEP)` |
| Δ | 4 test rows |
| Seeds | `n = 10` |

**The statements decided.**

- **E+ :** `d_s ≥ 4` for at least 9 of the 10 seeds.
- **E− :** `d_s ≤ −4` for at least 9 of the 10 seeds.

If, for each seed independently, `d_s ≥ 4` has probability at most 1/2, E+ holds with probability at most 11/1024;
the same for E−. Each is an exact statement about the recorded fits and gets its own verdict (D6); when neither holds
the effect is reported as inconclusive, with all ten `d_s` shown (PROGRAM.md 8.3: paired seed differences and their
spread, no best-seed headline). The rule is computed by two implementations (a count, and the 9th order statistic),
from evaluator A's counts and from evaluator B's; they must agree.

**Fallback, stated before the pilot and not triggered.** Only if the primary contrast's own 20 fits had projected above
12 hours would `n = 5` and E+ be `d_s ≥ 4` for all 5 seeds. They project to 1.0 s.

**Why this claim** (DEV-PROTOCOL.md section 3, in short): H-STEP differs from H-BAND only in the upper end of the
active interval, with the same binary interface, surrogate family, parameter count and certificate class, so the
contrast asks whether the band buys learnability at equal verifiability; the mixed function is the program's named
composite and is not tailored to either unit (parity is the band's showcase by construction); a count of correct
held-out rows is exactly decidable; Δ = 4 rows of 64 is the smallest gap judged worthwhile, set before any outcome.

**Multiplicity.** Only the primary carries a verdict (E+, E− or inconclusive). Every secondary contrast (RELU against
each hard unit, and every other task and width for every pair) is reported descriptively: every cell, every seed, the
paired differences, with no verdict word on any of them.

## Measurements (descriptive, PROGRAM.md 8.2)

Test rows correct for every model, task, width and seed; training-row, validation-row and full-table correctness;
optimization outcomes (early stop, budget, non-finite); parameter counts and accuracy against width; training cost
(wall time per fit; the pilot's search reported apart); inference latency (median of 100 forward passes on the
training rows after 10 warm-up passes, same Mac, one thread); certificate time and export size. Energy is not claimed.

## Certificates after training (PROGRAM.md 10)

- **Complete Boolean function.** Only after every fit of the matrix is trained, exported and frozen (frozen.json holds
  the sha256 of the fit log and of every export), every row of every frozen network's truth table is decided exactly
  by evaluator A and evaluator B; training, validation and test rows are reported apart. The certificate says what the
  frozen network computes on `{0,1}ⁿ`; it says nothing about other real inputs.
- **Metric correctness.** Every reported count comes from the exact evaluation of the exported network against the
  generated truth table, by both evaluators.
- **Float against exact.** The framework's float32 classes on training and validation rows are recorded beside the
  exact ones; a difference is reported row by row and never changes a metric (the metric is exact).

## Deciders (D3)

- The training framework proposes; it decides nothing (I2).
- **Evaluator A** and **evaluator B** are eval_a.py and eval_b.py as sealed at corpus/neuron-network/code in commit
  608e32c0 (sha256 fa64ce45…499b and d143a096…14e0), unchanged, imported without writing anything into that folder.
  They decide every hidden unit G (eval_a.G by the defining formula over fractions; eval_b.gate on an integer pair).
  The sealed files contain no affine layer, no step unit, no ReLU and no readout, so two wrapper modules carry those:
  confirm/exact_net_a.py (sha256 f77aa755…331b: Fraction arithmetic unit by unit) and confirm/exact_net_b.py (sha256
  528f0f8f…da8a: each layer as one integer matrix over a common denominator), written apart from each other.
- A disagreement between A and B on any row of a fit makes that fit REFUSED (control).
- No second-language port: the sealed Python evaluators are used, by the operator's decision.
- Writers: one writer, the lane's agent, wrote both evaluators and both wrappers along two code paths; they were not
  written by two writers apart. This is a gap, stated here, against D3's preference.
- **The second count (added by the lane lead at the seal, for D3).** After the run, a fresh Claude agent (model opus),
  given this file and the frozen exports only (never run_confirm.py, the wrappers or the evaluators), writes its own
  program and recomputes c_s for both primary arms at every seed from the exported networks and the test-row files,
  then E+ and E−. The primary's verdict stands only if the second count equals the runner's on every c_s; any
  difference makes E+ and E− REFUSED for control, both counts printed.

## Verdicts

- **CERTIFIED**: both evaluators and both rule implementations decide the statement true on the frozen matrix.
- **REFUTED**: they decide it false.
- **REFUSED**, with its kind: *resources* (a fit raised an error or a checker exceeded its budget; the cell is listed as
  missing, never silently dropped); *data* (a task, partition, seed, configuration or code file does not match its
  sha256, or an export changed after the freeze); *control* (a red control does not fire, A and B disagree on a row,
  or the two rule implementations disagree); *fidelity* (an export, reloaded into the framework, does not reproduce
  the trained network's classes on every training and validation row, so the exported object is not the trained one).
  A primary arm REFUSED at any seed makes E+ and E− REFUSED.

## Red controls (I9), each must fire (confirm/run_confirm.py, phase 5)

(1) G's lower end: a bias moved so that a layer-1 preactivation of a frozen primary network is exactly 0; the sealed
evaluators give 0 and a mutant with `0 ≤ t` gives 1. (2) G's upper end: the same at exactly 1, against a mutant with
`t < 1`. (3) The readout bias moved so that one row's logit changes sign: the stored certificate no longer matches.
(4) Two input indices swapped while the stale task hash is kept: the hash check refuses. (5) A logit made exactly 0:
both evaluators count that row wrong; a constant classifier changes the certificate. (6) A changed model presented with
the previous model's certificate: the export hash differs. (7) One planted miscount in a copy of a metric record: the
recount differs. (8) The decision rule at its 9-of-10 edge: both implementations change their answer when one `d_s`
drops below 4. (9) A partition file with one byte changed: its sha256 no longer matches. (10) A test row placed in the
training rows: the partition check refuses. (11) Evaluator B given an off-by-one gate: A and B disagree. A control
that does not fire makes E+ and E− REFUSED (control). The runner's phases 3 and 5 were dry-run on untrained networks
before the seal: all eleven fired.

## Out of scope, stated so it is not read in

S-BAND, GELU, ADA and Fashion-MNIST (below); multi-branch units, temporal or spiking models, the Allen raw-data
bridge, heterogeneity, any statement about a living cell; energy claims; "first" or "best" claims of any kind.

## Budget

Local Mac (Apple M2, 8 cores, 16 GB): T = 43 s by the protocol's formula, about 15 minutes expected in all, under 2
hours at worst, inside the 12-hour ceiling. No paid compute (R4). Nothing is published, sent or posted without the
operator's word.

## Amendments

None.

---

## Later, under their own seals (not part of this pre-registration)

Recorded so that nothing is lost; none of it binds until written into its own pre-registration, with its own pilot,
sealed after this one has run.

- **S-BAND, GELU and ADA on the Boolean suite.** Moved out because their tuning knob (DEV-PROTOCOL.md names a
  three-value model-specific knob only for H-BAND, H-STEP and RELU), ADA's variant (plain or leaky) and its constants
  (fixed or trained, and their values) were not settled before the pilot. Each gets the knob and ADA's formula pinned
  from the published article and author code first (D5), then its own pilot and seal. S-BAND's frozen smooth result,
  its conversion to hard gates and any post-conversion fine-tuning are reported apart, and no hard-gate certificate is
  read as covering it (PROGRAM.md 6.4). ADA is the control that can explain a gain by nonmonotonicity in general
  (PROGRAM.md 17.4).
- **Fashion-MNIST.** The official 60,000 training and 10,000 test examples, the four IDX files pinned by sha256 with
  URL and fetch time, MIT licence, linked and not committed; a fixed validation subset taken from the training set, as
  an index file; flattened pixels, one scaling for every model, no augmentation. Network `784 → w → w → 10`,
  `P = w² + 796w + 10`; three budgets from measured cost (e.g. 32, 64, 128). Its own primary claim, fixed before its
  own pilot; a candidate is certified coverage at comparable accuracy (PROGRAM.md 8.3), with every model checked by one
  declared sound checker class, plus the first-layer bit rule for H-BAND and H-STEP (PROGRAM.md 5.5, 10.3), radius and
  checker limits fixed before outcomes; its own seeds, splits, budget and red controls (the PROGRAM.md 10.4 list,
  including an understated interval bound and a forced threshold-straddling case that must come back unresolved).
