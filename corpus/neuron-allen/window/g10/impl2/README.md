# G10, implementation 2 (Node.js, BigInt rationals)

Item G10 of `corpus/neuron-allen/PREREG-3.md` (sealed 398881ce): window against asymptote on the amended bracket.
Written by a Claude agent (model opus) on 2026-12-11 UTC, apart from implementation 1. Run: `node g10.mjs`
(writes `out.json`; exit 0 iff every input hash matches DATA-PINS.json and every red control fired). Last run
2026-12-11T00:26:00Z to 00:26:02Z, exit 0, g10.mjs sha256 in `out.json` under `program`.

## Gaps first (D11)

- **What I read.** PREREG-3.md (G2, G7, G8, G10 and the rest of Part A), PREREG.md with Amendment 1,
  SWEEPS-SCHEMA.md, DATA-PINS.json, `instruments/neuron-allen/fetch_allen.py` lines 110-175 (how the sweep files are
  decoded) and `decider_a.py` lines 1-80. That range is the R1-R14 header plus about ten lines of code after it: the imports
  and the `GLIF1_METHODS` dict. I read no other part of decider A, nothing of decider B, nothing of
  RESULTS-A.jsonl, and I did not open `g10-impl1/`.
- **The bracket rests on the shared decoder** (`sweeps-<specimen>.json`, written by fetch_allen.py; SWEEPS-SCHEMA
  names it as a shared decoder). I did not re-read the raw EphysSweep JSON.
- **Units.** I read amplitudes as pA, as SWEEPS-SCHEMA and decider A R10 do. The API's `stimulus_units` field says
  "Amps" on 26,900 long-square sweeps of 1,072 specimens (fetch manifest `unit_flags`), but the values are clearly
  pA in size (for example -110.000002162547). This is a reading, not something I checked against raw traces.
- **Calibration (D2).** The brackets I formed reproduce Amendment 1's published old-verdict counts exactly: human
  0 inside / 0 below / 77 above / 97 no bracket, mouse 12 / 25 / 521 / 486. Those counts were written after their numbers
  were seen; I use them only as a known answer to calibrate against.
- G10 inherits Amendment 1's status: it was made after its numbers were seen, decides nothing the sealed reading
  (null is NEEDS DATA) leaves open, and changes no old verdict.

## Readings

- **Numbers.** Every number in a config or sweep file is read as the exact rational of its decimal text. A JSON
  reader of my own keeps the text of each number, so no binary64 value is ever parsed. `5e-05` becomes 1/20000.
- **θ = coeffs.th_inf · th_inf** (V); **G = coeffs.G / R_input** (S); **C = coeffs.C · C** (F); **dt** (s), all from
  `neuron_config-<model>.json` (PREREG.md, "The models"; decider A R1, R4). θ·G is in A.
- **q = 1 − dt·G/C.** Hyp is checked exactly for every model: C, G, dt, θ > 0 and 0 < dt·G/C < 1. All 1,218 pass.
  Also checked: El, init_voltage and init_AScurrents are all 0, and the methods are
  linear_forward_euler / inf / zero / none. No model is flagged.
- **Amplitude A in A** = `stimulus_amplitude_pA` · 10⁻¹² exactly.
- **N_A = ⌈duration/dt⌉** for each sweep (reading W, decider A R9), with `stimulus_duration_s` as an exact rational.
  The data has two durations, 0.999995 s (12,091 sweeps) and 0.99998 s (18,777). Both give N = 20000, and neither
  duration/dt is an integer.
- **The bracket (Amendment 1).** Over all of the cell's Long Square sweeps, all amplitudes, negative ones included:
  L = the largest amplitude whose num_spikes is null or 0; U = the smallest amplitude with num_spikes ≥ 1. The bracket is
  formed iff both exist and L < U, with amplitudes compared as exact rationals. No amplitude is null.
- **(i)** asks whether θ·G = L·10⁻¹² or θ·G = U·10⁻¹² exactly (cross-multiplication). The old verdict is printed beside it,
  computed my own way: inside iff L < θG ≤ U, below iff θG ≤ L, above otherwise.
- **(ii)** asks, for every long-square sweep of a model with a bracket, whether a ∈ [θG, R_N] with
  R_N = θG/(1 − q^N). Since N ≥ 1 and 0 < q < 1:
  - if a < θG, the answer is no;
  - if a = θG, the answer is yes;
  - if a > θG, then a ≤ R_N iff q^N ≥ r, where r = (a − θG)/a.

  To decide q^N ≥ r, I compute dyadic bounds lo ≤ q^N ≤ hi with p-bit mantissas. The lower chain rounds every
  product down (floor) and the upper chain rounds every product up (ceil), through binary powering. If lo ≥ r the
  answer is yes; if hi < r it is no. Otherwise p goes 64 → 256 → … → 65536. After that comes the exact integer comparison
  u^N·t ≥ s·v^N (q = u/v, r = s/t, no reduction), inside a budget of N·(bits u + bits v) ≤ 64,000,000. A case
  past the budget is listed as undecided, never guessed.

## Results (counts, human and mouse apart)

| | human | mouse |
|---|---|---|
| models (all in Hyp) | 174 | 1,044 |
| brackets formed | 77 | 558 |
| no bracket (largest no-spike ≥ smallest spiking) | 97 | 486 |
| old verdict on the formed brackets (inside / below / above) | 0 / 0 / 77 | 12 / 25 / 521 |
| (i) θ·G = L | 0 | 0 |
| (i) θ·G = U | 0 | 0 |
| (ii) models with an amplitude in [θG, R_N] | 0 | 0 |
| (ii) sweeps in [θG, R_N] | 0 | 0 |
| (ii) sweeps examined | 1,918 | 12,793 |
| decided by a < θG (exact) | 1,566 | 9,422 |
| decided by the bounds at p = 64 | 352 | 3,371 |
| decided by the exact power | 0 | 0 |
| undecided | 0 | 0 |

The lists of (i) and (ii) are empty. `out.json` lists every model without a bracket with its reason. There are no
undecided cases and no sweeps that could not be decided.

**For scale only.** These figures are binary64 and decide nothing (rule I2). The widest relative gap R_N/θG − 1 among
the bracketed models is about 9.2e-7 for human and 1.5e-5 for mouse. The closest amplitude above θG, measured by
log10 r − log10 q^N, is 5.4 decades outside its gap for human (model 522998170, sweep 28) and 4.4 decades for mouse
(model 518018547, sweep 27).

## Red controls (each must fire; all fired)

- **C1 · planted θ·G = L, and = U.** On one human model (503604136) and one mouse model (480051151), I override θ·G with
  L·10⁻¹² and then with U·10⁻¹². (i) reports "L" and "U" respectively: 4 of 4 fired.
- **C2 · an amplitude planted exactly at R_N.** On the same two models, with N = 20000 from an existing sweep, the
  amplitude is set to R_N exactly. It enters the (ii) scan only, never the bracket. (ii) lists it in both cases, decided
  by the exact power, since the bounds can never decide a tie. Beside it, three checks also behaved as they should, in both
  species: an amplitude R_N·(1 + 10⁻⁴⁰) is not listed, an amplitude θG is listed, and θG·(1 − 10⁻⁴⁰) is not listed.
- **C3 · a wrong rounding direction is caught.** The exact check compares lo ≤ q^N ≤ hi with q^N computed exactly. It
  covers the q of 50 models × N ∈ {1, 2, 3, 4, 5, 7, 8, 13, 16, 31, 64} × p ∈ {8, 24, 64}, which is 1,650 cases. The right
  routine has 0 violations (its calibration). The planted routine, with the lower chain rounded up and the upper chain
  down, has 1,650 violations: fired.

## Files

- `g10.mjs`: the implementation (Node.js built-ins only; `date -u` is read by the program at start and end).
- `out.json`: counts, lists, controls, and the start and end times. It also holds the sha256 of DATA-PINS.json,
  PREREG-3.md, PREREG.md and g10.mjs, and of each of the 1,218 config files and 1,218 sweep files, every one checked
  against DATA-PINS.json (0 mismatches). No Allen data is copied here: only hashes, model ids, sweep numbers and
  amplitude strings for listed sweeps (none).
- `run.log`: the summary of the last run, as printed to stdout.
