# The HOL4 statements and their Lean counterparts

The PREREG (corpus/neuron-allen/PREREG.md, Step 1) asks for claims (b) and (c) to be proved "once in Lean 4 for every
rational parameter set satisfying (a)" and says "HOL4 proves the same general theorem as the second prover". This
folder is that second proof. It was written on 10 December 2026 by Claude (the AI model) from the PREREG text and the
Lean statements in `instruments/neuron-allen/lean/Neuron/Discrete.lean`. No Lean proof script was copied or
translated: the definitions and the tactics are HOL4's own. The author had read the Lean file, proofs included,
before writing; the HOL4 proof follows the same mathematical route (closed form of the free run, the least spike
step, the held steps after a spike, the restart from rest), so the two are independent as kernels and as scripts,
not as proof plans.

HOL4 trindemossen-2-v10 (commit 9783a499), Poly/ML 5.9.2. `run.sh` does a clean build, the tag check and the red
controls, and writes the logs into `check/`.

## Rationals or reals

Both. The model and every proof are over HOL4's reals (`glif1Theory`), where the ordered-field automation
(`REAL_ARITH`, `REAL_FIELD`) and the Archimedean lemma `REAL_ARCH_POW_INV` are. The PREREG's claim is over the
rationals, so `glif1ratTheory` defines the same run again over HOL4's type `rat` and carries it into the real run with
`real_of_rat`, which keeps `+`, `-`, `*`, division by a nonzero rational and `<`; the rational theorems follow from the
real ones. HOL4 has no type classes, so it cannot state one theorem for every ordered field as Lean does.

## The model, side by side

| PREREG | Lean (`Neuron.GLIF1`) | HOL4 (`glif1`; over `rat`: `glif1rat`) |
|---|---|---|
| C, G, dt, θ, n | `Params K` with `C G dt θ : K`, `n : ℕ` | `params` with `Cm Gm dt th : real`, `ncut : num` (`C` and `I` are HOL4 constants); `qparams` with `qCm qGm qdt qth : rat`, `qncut : num` |
| V ↦ V + (dt/C)(I − G·V) | `step p I V = V + p.dt / p.C * (I - p.G * V)` | `glif_step p cur v = v + p.dt / p.Cm * (cur - p.Gm * v)`; `q_step` the same over `rat` |
| a spike at k when V_k > θ; reset to 0; n steps skipped | state `(V, s) : K × ℕ`; `next`: from `(V, 0)` with `θ < V`, `(step 0, 0)` if `n = 0`, else `(0, n)`; `(V, 1) ↦ (step V, 0)`; `(V, s+2) ↦ (V, s+1)` | state `Live v` or `Held r`; `glif_next`: from `Live v` with `th < v`, `Live (glif_step 0)` if `ncut = 0`, else `Held ncut`; otherwise `Live (glif_step v)`; `Held r ↦ Live (glif_step 0)` if `r ≤ 1`, else `Held (r − 1)` |
| from V₀ = 0 | `run p I 0 = (0, 0)`, `run (k+1) = next (run k)` | `glif_run p cur 0 = Live 0`, `glif_run (SUC k) = glif_next (glif_run k)` |
| spike at step k | `Spike p I k := (run p I k).2 = 0 ∧ (run p I k).1 > p.θ` | `glif_spike p cur k ⇔ ∃v. glif_run p cur k = Live v ∧ p.th < v` |
| (a) and the hypotheses | `Hyp p`: `0 < C`, `0 < G`, `0 < dt`, `0 < θ`, `Stable p` = `0 < dt*G/C ∧ dt*G/C < 1` | `glif_hyp p ⇔ 0 < Cm ∧ 0 < Gm ∧ 0 < dt ∧ 0 < th ∧ 0 < dt*Gm/Cm ∧ dt*Gm/Cm < 1`; `q_hyp` the same over `rat` |

The reading of "reset to 0 and n steps are skipped" is the one the Lean file states: after a spike at k, steps
k+1, …, k+n carry no update and no spike, and step k+n+1 is the first update from 0. In HOL4 `Held r` is a skipped
step with r held steps still to come (its voltage is the reset 0), and `Held 1` is left by the update from 0, as
Lean's `(V, 1)`. The two step functions give the same run; that is argued by reading, not proved across provers.

## The theorems, line by line

| PREREG | Lean | HOL4 | Difference in form |
|---|---|---|---|
| (b) | `rheobase_rat (p : Params ℚ) (h : Hyp p) (I : ℚ) : (∃ k, Spike p I k) ↔ I > p.θ * p.G` | `glif1rat.glif_rheobase_rat: ∀p cur. q_hyp p ⇒ ((∃k. q_spike p cur k) ⇔ p.qth * p.qGm < cur)` | none beyond the names; `I > θ·G` is written `θ·G < I` |
| (b) over ℝ | `rheobase_real` | `glif1.glif_rheobase: ∀p cur. glif_hyp p ⇒ ((∃k. glif_spike p cur k) ⇔ p.th * p.Gm < cur)` | none |
| (c) in steps | `spike_gap_rat (p : Params ℚ) (hj : Spike p I j) (hk : Spike p I k) (hjk : j < k) : j + p.n + 1 ≤ k` | `glif1rat.glif_spike_gap_rat: ∀p cur j k. q_spike p cur j ∧ q_spike p cur k ∧ j < k ⇒ j + p.qncut + 1 ≤ k` | none: no hypothesis on the parameters in either |
| (c) in steps, over ℝ | `spike_gap_real` | `glif1.glif_spike_gap` (the same, over `real`) | none |
| (c) in time | `spike_gap_time (h : Hyp p) … : ((p.n : K) + 1) * p.dt ≤ ((k : K) - j) * p.dt` (any field K) | `glif1rat.glif_spike_gap_time_rat: ∀p cur j k. q_hyp p ∧ q_spike p cur j ∧ q_spike p cur k ∧ j < k ⇒ (&p.qncut + 1) * p.qdt ≤ (&k − &j) * p.qdt`; `glif1.glif_spike_gap_time` over `real` | Lean states it once for every field; HOL4 states it at `rat` and at `real` |
| the gap attained | `isi_eq (h : Hyp p) (hj : Spike p I j) (hk₁ : Spike p I k₁ ∧ ∀ i < k₁, ¬ Spike p I i) : Spike p I (j + p.n + k₁) ∧ ∀ i, j < i → i < j + p.n + k₁ → ¬ Spike p I i` | `glif1.glif_isi_exact: ∀p cur j k1. glif_hyp p ∧ glif_spike p cur j ∧ glif_spike p cur k1 ∧ (∀i. i < k1 ⇒ ¬glif_spike p cur i) ⇒ glif_spike p cur (j + p.ncut + k1) ∧ ∀i. j < i ∧ i < j + p.ncut + k1 ⇒ ¬glif_spike p cur i` | over `real` only; the PREREG does not ask for it |
| closed form | `free_eq`: `free p I k = I / p.G * (1 - decay p ^ k)` | `glif1.glif_free_closed: Cm ≠ 0 ∧ Gm ≠ 0 ⇒ glif_free p cur k = cur / p.Gm * (1 − (1 − p.dt * p.Gm / p.Cm) pow k)` | a lemma in both |

Not proved in HOL4: Lean's `first_spike_iff`, the continuous-time `Neuron.LIF` theorems and the XOR theorems of
`Neuron.Xor` (Step 3). The PREREG names HOL4 only for Step 1 (b) and (c).

## Calibration and red controls

- `glif1calib.m573430216_*` (rule D2): model 573430216, the cell the scout computed, with each decimal string of its
  config written as the rational it denotes. HOL4 decides the five hypotheses by exact rational arithmetic
  (`m573430216_hyp`), computes θ·G = 15014701545069145944039826138263 / 188737719989600000000000000000000000000000 A
  (79.553263… pA, the deciders' value exactly; `m573430216_thetaG`), instantiates (b) (`m573430216_rheobase`) and (c)
  in time ((n + 1)·dt = 7/2500 s, `m573430216_refractory`), and evaluates the run exactly at 100 nA: a spike at step
  1, the next at step 57 = 1 + 55 + 1, none between (`m573430216_run_100nA`, `m573430216_isi_100nA`).
- The false variants are refuted as theorems: `glif_rheobase_ge_false` (with ≥ in place of >, false at I = θ·G for
  this model) and `glif_spike_gap_plus2_false` (a gap of n + 2, false by the run above). A gap of n is weaker than
  (c) and true, so it is no red control.
- `red/ge` and `red/gap2`: each false variant with the proof of the true theorem unchanged; Holmake must fail.
- `red/cheat`: the false variant of (b) "proved" with `cheat`; Holmake builds it (CHEATED) and `tagcheck.sml` must
  find the oracle `cheat` and exit 1.
- `tagcheck.sml` reads every theorem of `glif1`, `glif1rat` and `glif1calib` from disk and fails on any oracle but
  `DISK_THM`, any axiom or any hypothesis; it holds twelve statements to the text written in it, by term identity.
