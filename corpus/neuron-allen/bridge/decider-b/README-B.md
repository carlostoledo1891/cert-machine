# Decider B

`node decider_b/decider_b.mjs --inputs inputs --data data --out out_b`

The run took 1173 ms. It started at 2026-12-10T23:47:18.965Z and ended at 2026-12-10T23:47:20.138Z.
Node v24.14.1 used h5wasm 0.11.1 with HDF5 2.3.0.

## Readings

1. B0 checks both Experiment channels against the maximal constant run containing i0. Indices are zero-based and window ends are exclusive. NWB subject_id and session_id supply donor_id and ephys_result_id as labeled by their attributes.
2. B1 uses the written pA amplitude and its last decimal place, includes equality at half a unit, and merges the two readings only when both conversion factors equal one throughout the file.
3. E0 uses onset-relative configuration steps and ceil(duration/dt). E1 uses exact decimals and 1/rate. Both use strict threshold tests and the configured cut in whole steps.
4. E2 rounds config literals, then 1/R_input and native dt, to nearest-even binary64 and evaluates the dynamics exactly. The fixed-byte 1.0 pipeline label and the SDK fallback both select the original float32 array (glif_neuron.py 133–135, nwb_data_set.py 96–109, 147–153, 203–230, simulate_neuron.py 117–120).
5. Exact arms bracket powers of the rational Euler factor on a dyadic grid, bisect the first crossing on monotone constant segments, and carry the endpoint enclosure across segments. An undecided comparison restarts the sweep at higher precision.
6. R starts at sample zero, adds the zero after-spike sum to the float32 injection, preserves each binary64 operation, compares the resulting bits exactly, resets to zero, and resumes at spike index + cut + 1 (glif_neuron_methods.py 157–164, 354–367, 388–415, glif_neuron.py 297–301, 358–365, 383–395, 405–432, 439–449, simulate_neuron.py 63–70, 117–120).
7. B3 compares native spike indices in W and reports outside spikes separately. For B3(a), the first differing grid event is located in exact elapsed time from onset because the grids differ.
8. D0 and D1 each start armed, use the preceding sample even at the left edge, and rearm strictly below −0.030 V. Allen times use the half-open interval starting at i0/rate. B5 count deficits are witnessed at the last included sample.
9. B6 reports signed model-minus-D0 and zero-minus-D0 errors. Its computational verdict concerns those measurements alone.
10. Control 2 applies both changes together to each observed W, with one fixture spike at its original last step. It guards B2 and the in-window counts in B3, B5 and B6. B0 and B1 inspect the stimulus run directly, and B4 checks the full array.
11. Control 1 challenges B1(b) and its dependent items per file. Control 3 guards model decisions in B3 and B6. Control 4 guards detector results in B5 and B6 and replaces 1 ms at the null-window midpoint with exact +0.040 V. Control 5 guards all items and flips one bit in the digest input stream.
12. Each verdict is decider B’s result pending independent agreement. Refusals retain available measurements and the underlying predicate result, with the blocking rule recorded separately.

## Outcomes

- human 488386504 has reading of record R-SI.
- mouse 479492800 has reading of record R-SI = R-conv.

| Species | Sweep | Role | E1 | D0 | D1 | Allen metadata | E1 − D0 | Zero − D0 |
|---|---:|---|---:|---:|---:|---:|---:|---:|
| human | 43 | null | 0 | 0 | 0 | null | 0 | 0 |
| human | 35 | onset | 0 | 2 | 2 | 2 | -2 | -2 |
| human | 42 | clear | 63 | 64 | 64 | 64 | -1 | -64 |
| mouse | 40 | null | 0 | 0 | 0 | null | 0 | 0 |
| mouse | 31 | onset | 0 | 4 | 4 | 4 | -4 | -4 |
| mouse | 38 | clear | 46 | 22 | 22 | 22 | 24 | -22 |

These are the computed measurements before the required controls are applied. The final verdict and any earlier predicate result are recorded separately in `out_b/results.json`.

## Controls and refusals

- Control 1 fired.
- Control 2 did not fire.
- Control 3 fired.
- Control 4 fired.
- Control 5 fired.

- control — Required red control 2 did not fire.

In the control 2 trials the planted spike is at the original inclusive last index. Both altered B2 predicates are false. The altered window retains that index, so both counts are one on every sweep. The guarded items are B2, B3, B5 and B6.

A joint verdict requires the separate decider comparison. The observed SDK job is outside this run.

## Output conventions

JSON result values use base-10 strings with zero fractional places for integer measurements and step lists. Rational objects give a reduced fraction, a decimal and its number of places. A repeating decimal is truncated and labeled. Array indices start at zero. Native step lists are absolute sweep indices, and E0 lists use the configuration grid from onset. The before and after lists contain spikes outside the counting window.

The source tree in `decider_b/` is MIT-licensed. The recordings stay in `data/` under their original terms.
