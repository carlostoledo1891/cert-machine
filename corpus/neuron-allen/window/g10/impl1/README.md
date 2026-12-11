# G10, implementation 1

Item G10 of `corpus/neuron-allen/PREREG-3.md` (sealed by commit 398881ce; file sha256 21fe373b…), computed by
`g10.py` (Python 3 standard library, `fractions` for every decision). Written by a Claude agent (model opus) on
2026-12-11 (UTC), apart from implementation 2 (whose folder was never opened). Nothing tracked was edited; nothing was
committed. Run: `python3 -I g10.py` from this folder (about 3-4 minutes on the Mac); exit 0 means every input
matched its pin, every calibration held and every red control fired. Output: `out.json`.

## What was not checked (gaps first)

- **The bracket is decider A's, read and not re-derived as an authority.** L and U are read from
  `corpus/neuron-allen/RESULTS-A.jsonl` (sha256 d10e7b07…, the file PREREG-3 names), field
  `bracket_readings["null_as_zero+all_amps"]`, `lower_pA` and `upper_pA` only. A model "has one" when both are
  present and L < U (decider A's own condition for a formed bracket); no verdict field of decider A is read. As a
  cross-check only, `g10.py` forms the same bracket from the sweep tables (null read as 0, all amplitudes): it
  equals decider A's L and U on all 635 models.
- **The readings are decider A's R1-R14, adopted, not re-derived from the AllenSDK source** (list below). In
  particular reading W, `N = ceil(duration/dt)`, and the amplitude unit (R10): the fetcher took
  `stimulus_absolute_amplitude` as pA while Allen's `stimulus_units` field says "Amps" on 26,900 long-square sweeps
  (`data/manifest.json`, `unit_flags`); the lane reads the values as pA and so does this file.
- **Only the lane's primary reading** (decimal strings as exact rationals) is computed; the binary64 reading is not.
- **G10 rests on G2.** "The window threshold of G2" is used as defined, `R_N = θ·G/(1 − q^N)`; that it is the
  threshold of the run is G2, decided by the kernels, not here.
- Every model with a formed amended bracket is inside Hyp and carries no flag (El = 0, init_voltage = 0,
  init_AScurrents all 0, integer spike_cut_length, the six GLIF1 method names), so no model was set aside.

## Readings adopted (decider A header, `instruments/neuron-allen/decider_a.py`)

- R14: every number is the exact rational of its decimal string (JSON parsed with the text kept).
- R1, R4: θ = coeffs.th_inf · th_inf; G = coeffs.G / R_input; coeffs default to 1 when absent.
- R2: C' = C · coeffs.C; a = dt · G / C'; q = 1 − a. Hyp checked per model: C' > 0, G > 0, dt > 0, θ > 0, 0 < a < 1.
- R10: amplitudes in pA; θ·G is compared with L, U and A in pA (θ·G · 10¹²).
- R9 (reading W): N_A = ⌈duration/dt⌉ from the sweep's `stimulus_duration_s` (20,000 for 0.99998 s and 0.999995 s
  at dt = 5e-05 s).
- Amendment 1 / R11-R12: null spike count read as 0, all long-square amplitudes (negative ones included).

## The decision

- (i) exact equality of rationals: θ·G = L, θ·G = U.
- (ii) for every long-square amplitude A of the cell (every sweep, any count): A < θ·G is out; A = θ·G is in
  (q^N > 0, so R_N > θ·G); for A > θ·G, A ≤ R_N iff A·(1 − q^N) ≤ θ·G iff q^N ≥ t with t = 1 − θ·G/A. q^N is
  enclosed by outward-rounded powers (binary exponentiation on numbers m·2^e with m truncated to p bits: floor for the
  lower chain, ceiling for the upper), and the comparison with t is exact. p = 64, 128, …, 4096 in turn; if none
  separates, the exact power `qn^N · td ≥ tn · qd^N` decides (budget N · bits ≤ 2^28); a case past that budget is
  listed as undecided, never guessed.

## Results (out.json)

Run of 2026-12-11, `date -u` start 2026-12-11T00:25:05Z, end 2026-12-11T00:28:39Z, exit 0. All 1,218 configs
and 1,218 sweep tables matched their sha256 in `corpus/neuron-allen/DATA-PINS.json` (every hash is in `out.json`,
`allen_files_sha256`); RESULTS-A.jsonl matched the d10e7b07… PREREG-3 names.

| | human | mouse |
|---|---|---|
| models with an amended bracket (L < U) | 77 | 558 |
| (i) θ·G = L exactly | 0 | 0 |
| (i) θ·G = U exactly | 0 | 0 |
| (ii) models with an amplitude A in [θ·G, R_{N_A}] | 0 | 0 |
| (ii) sweeps with A in [θ·G, R_{N_A}] | 0 | 0 |
| (ii) sweeps decided | 1,918 | 12,793 |
| (ii) sweeps undecided | 0 | 0 |
| old verdict (L, U] inside / below / above, recomputed here | 0 / 0 / 77 | 12 / 25 / 521 |

The list of models and amplitudes for (ii) is empty in both species, and so is the list of undecided cases. Of the
14,711 (ii) sweeps, 10,988 were settled by `A < θ·G` (exact) and 3,723 had `A > θ·G` and were all decided by the
64-bit enclosure of q^N (all out); no amplitude equals θ·G, and no case needed a wider precision or the exact power.
The old-verdict tally recomputed here from θ·G, L and U matches the counts Amendment 1 printed.

Descriptive only (floats of exact rationals, deciding nothing): the smallest A − θ·G over amplitudes above θ·G is
0.5166 pA (human) and 0.001324 pA (mouse); an upper bound on the widest R_N − θ·G is 4.78e-05 pA (human) and
5.51e-04 pA (mouse); the smallest |θ·G − L| is 13.02 / 1.356 pA and the smallest |θ·G − U| is 3.018 / 0.008928 pA
(human / mouse).

## Calibration (D2) and red controls (I9)

Calibration (every item must hold for exit 0):
- known answer: the HAND-CALC toy (C = 1, G = 1/2, dt = 1, θ = 1, q = 1/2) gives R_2 = 2/3 (PREREG-3 RC1's witness);
  2/3 and 1/2 are in, 2/3 + 10⁻⁴⁰ and 1/2 − 10⁻⁴⁰ are out;
- the (ii) decision against a step-by-step exact run (A ∈ [θG, R_N] iff A ≥ θG and no spike by step N, G2(a)) on
  1,482 random toy cases with N ≤ 40, planted at R_N, θG, inside, just above R_N and just below θG: 0 mismatches;
- the enclosure against exact q^N on 25 real models' q, N = 0..200, precisions 64/128/256: 0 violations;
- the bounds decision against the exact power on 39 real sweeps (A > θG, N = 20,000): 0 mismatches.

Red controls (all fired):
- RC-G10-1: θ·G planted equal to model 480051151's L, then its U: the (i) count (mouse) goes 0 → 1 and the model is
  listed, each time.
- RC-G10-2: on model 480051151, sweep 18 (N = 20,000, R_N − θG ≈ 1.35e-15 pA): A = R_N exactly shows in (ii)
  (decided by the exact power, as the enclosure cannot separate an equality); A = R_N + 10⁻³⁰ pA does not (decided
  at 128 bits); A = θ·G shows; A = θ·G − 10⁻³⁰ pA does not.
- RC-G10-3: the bound routine with floor and ceiling swapped, checked against exact q^N for N = 0..64 at 64 bits on
  25 real q: 1,600 violations (first at N = 1); the true routine: 0.
- RC-G10-4: a pinned config with one byte appended fails its sha256 pin.

## Disclosure

While learning the RESULTS-A.jsonl layout I printed the first record in full (model 500862514: its bracket
readings and the first two of its sweep rows, which include decider A's `exact_count` and verdict fields). No other
field than `lower_pA` and `upper_pA` of `null_as_zero+all_amps` is read by `g10.py`, and none of the printed values
enters any result here. Decider A's old verdict counts were already printed in PREREG.md Amendment 1.
