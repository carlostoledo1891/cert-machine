# The second count of PREREG-NET, the primary only

The program is second_count.py (standard library only, exact Fractions). Run it with `python3 -I second_count.py`; it writes
out.json, and its exit status is the verdict of the run (0 means every check and control held). Run on
2026-12-10, 23:57:49Z to 23:57:53Z (date -u inside the program). Exit 0.

I wrote it from PREREG-NET.md, DEV-PROTOCOL.md (the model rows and the metric row), PREREG-2.md (G), tasks.py,
tasks.json, seeds-confirm.json, partitions-confirm.json, frozen.json and the 20 primary exports. I did not open
run_confirm.py, exact_net_a.py, exact_net_b.py, models.py, corpus/neuron-network/code/, decision.json,
certificates.json, described.json, controls.json or fits.jsonl. I opened make_files.py only to grep the line that
hashes the truth table, to learn its serialization.

## Result

| seed | c H-BAND | c H-STEP | d_s |
|---|---|---|---|
| 1052816009 | 49 | 39 | 10 |
| 607246484 | 45 | 49 | -4 |
| 1446732536 | 46 | 43 | 3 |
| 1180559129 | 41 | 36 | 5 |
| 1359005619 | 43 | 47 | -4 |
| 990097241 | 41 | 37 | 4 |
| 46340769 | 46 | 37 | 9 |
| 1100744620 | 48 | 53 | -5 |
| 1560851515 | 37 | 39 | -2 |
| 712148676 | 40 | 42 | -2 |

d_s ≥ 4 holds on 4 of 10 seeds and d_s ≤ −4 on 3 of 10. Both E+ and E− are false by this count. Every export
is finite, no test row has a logit of exactly 0, and both arms get all 128 training rows right at every seed.

## Readings (one line each)

- The unit: G(t) = 1 iff 0 < t ≤ 1 (PREREG-2 line 16); H-STEP: S(t) = 1 iff t > 0 (DEV-PROTOCOL line 148); both read as the exact values 0 and 1.
- The network: `n → w → w → 1` with biases. Hidden layer: h_j = unit(Σ_i W[j][i]·h_i + b[j]). The logit is Σ_j W[0][j]·h_j + b[0], with no activation on it.
- The weight layout W[out][in] is read from the shapes in the exports (16×8, 16×16, 1×16) and confirmed: both arms get 128 of 128 training rows right at every seed.
- The model's unit is taken from the PREREG by model name; the export's `act` labels (G,G,LINEAR / STEP,STEP,LINEAR) are checked to agree with it and are not used to decide.
- Class 1 iff logit > 0, class 0 iff logit < 0. A logit of exactly 0 counts as wrong whatever the target is.
- The exports hold every value as an exact rational string, not as raw bits. I read each string as a Fraction, packed it to float32 bits, decoded the bits myself into a Fraction (sign, exponent, mantissa, subnormals), and required equality. All 20 exports passed: every value is exactly a float32 value.
- A value that cannot be read as a finite rational (inf, nan, anything else) marks the export non-finite, and that export scores 0. None occurred.
- Row i is the input x_k = (i >> (k−1)) & 1, with x1 the lowest bit. mixed8 = ((x1⊕x2)∧(x3∨x4))⊕((x5∧x6)∨(x7∧x8)), written from the PREREG's statement. My table's sha256, over json.dumps({"X","y"}, sort_keys=True), equals tasks.json's.
- The test rows are partitions-confirm.json[seed]["mixed8"]["test"]. For each seed the split is checked to be 128/64/64 and to cover rows 0..255 exactly once.
- The seeds are the 10 in seeds-confirm.json. Export keys are `<seed>-mixed8-w16-<model>`. Each export's sha256 is checked against frozen.json before it is read.
- tasks.json, seeds-confirm.json, partitions-confirm.json, configs.json and tasks.py are checked against confirm/inputs.sha256.
- E+ holds iff #{s : d_s ≥ 4} ≥ 9; E− holds iff #{s : d_s ≤ −4} ≥ 9. Δ = 4 is inclusive, as the PREREG writes it.
- This is one implementation: a count, not the 9th order statistic. It gives no verdict word; the verdict stands only if these c_s equal the runner's (PREREG-NET, "The second count").

## Red controls (all fired)

All controls use the seed-1052816009 H-BAND network on its 64 test rows unless noted.

- RC1 (the one asked for): flip the sign of one readout weight (the first index whose flip moves c), index 2. c goes from 49 to 48.
- RC2: negate the whole readout. c goes from 49 to 15, which is 64 − 49 − 0 zero-logit rows, as expected.
- RC3: move the readout bias so that test row 4's logit is exactly 0. Row 4 is then listed as zero and counted wrong. The count, 27, matches an independent recount of the shifted logits; the shift also zeroes rows 132, 172 and 222.
- RC4: set one weight to "inf". The export is marked non-finite and scores 0.
- RC5: the ends of the band. G(0) = 0, G(1) = 1, G(1 + 2^−149) = 0, STEP(0) = 0 and STEP(1 + 2^−149) = 1.
- RC6: change one byte in a copy of an export. Its sha256 no longer matches frozen.json.
- RC7: the decision rule at its 9-of-10 edge, for both E+ and E−.

## Files

- second_count.py: the program (its sha256 is in out.json).
- out.json: c_s for both arms at each seed, d_s, E+ and E−, the sha256 of every export and input read, the controls, the clock.
