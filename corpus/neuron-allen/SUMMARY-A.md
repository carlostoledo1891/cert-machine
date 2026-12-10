# Decider A on the Allen GLIF1 models: counts

Written 2026-12-10T04:44:04Z (UTC, read with date -u in the command that wrote this file) by instruments/neuron-allen/run_a.py.
Decider: instruments/neuron-allen/decider_a.py, sha256 310038e81c506845d5debda792a5e2c17099dcbc7bb619c086ccd39382676b9e. Results: RESULTS-A.jsonl, sha256 d10e7b07bc952deb59a572c86f7904649d6ea4e7d9117bfed588cc0714ba7fea.
Counts only. No comparison with any other decider; nothing here is interpreted. Readings R1-R14 are in the
decider's header. The PRIMARY bracket and spike-count comparison follow SWEEPS-SCHEMA (null num_spikes =
NEEDS DATA) and the PREREG text (all long-square amplitudes). Other readings are reported beside, never in place.

## What was not decided

Every listed model has a config and a decider output.

## human

| count | value |
|---|---|
| GLIF1 models listed | 174 |
| config obtained and decided | 174 |
| sweep file present | 174 |
| statement: all six GLIF1 methods as in the PREREG | 174 |
| (a) stable, exact reading | 174 |
| (a) not stable, exact reading | 0 |
| (a) stable, binary64 reading | 174 |
| models with any verdict differing between the exact and binary64 readings | 0 |

Measured bracket (PREREG Step 2), verdict counts:

| reading | inside | below | above | NEEDS DATA |
|---|---|---|---|---|
| null_needs_data+all_amps (PRIMARY) | 0 | 0 | 0 | 174 |
| null_needs_data+amp_gt_0 | 0 | 0 | 0 | 174 |
| null_as_zero+all_amps | 0 | 0 | 77 | 97 |
| null_as_zero+amp_gt_0 | 1 | 0 | 79 | 94 |

NEEDS DATA reasons: null_as_zero+all_amps: largest no-spike amplitude >= smallest spiking amplitude = 97; null_as_zero+amp_gt_0: largest no-spike amplitude >= smallest spiking amplitude = 92; null_as_zero+amp_gt_0: no sweep without a spike = 2; null_needs_data+all_amps: no sweep without a spike = 174; null_needs_data+amp_gt_0: no sweep without a spike = 174

Spike counts over the stimulus window, per Long Square sweep:

| count | value |
|---|---|
| Long Square sweeps listed | 4657 |
| sweeps with a window and amplitude in the metadata | 4657 |
| sweeps with duration/dt an integer | 0 |
| sweeps with an exact model count | 4657 |
| recorded num_spikes null | 2394 |
| recorded num_spikes = 0 | 0 |
| PRIMARY (null = NEEDS DATA): exact count = recorded | 38 |
| PRIMARY (null = NEEDS DATA): exact count != recorded | 2225 |
| PRIMARY (null = NEEDS DATA): NEEDS DATA (recorded null, or no exact count) | 2394 |
| reading null = 0: exact count = recorded | 2430 |
| reading null = 0: exact count != recorded | 2227 |
| reading null = 0: NEEDS DATA (recorded null, or no exact count) | 0 |
| binary64 replay count != exact count | 0 |
| exact count under the binary64 reading != exact count | 0 |

CPU seconds, all human models: 53.7.

## mouse

| count | value |
|---|---|
| GLIF1 models listed | 1044 |
| config obtained and decided | 1044 |
| sweep file present | 1044 |
| statement: all six GLIF1 methods as in the PREREG | 1044 |
| (a) stable, exact reading | 1044 |
| (a) not stable, exact reading | 0 |
| (a) stable, binary64 reading | 1044 |
| models with any verdict differing between the exact and binary64 readings | 0 |

Measured bracket (PREREG Step 2), verdict counts:

| reading | inside | below | above | NEEDS DATA |
|---|---|---|---|---|
| null_needs_data+all_amps (PRIMARY) | 0 | 0 | 0 | 1044 |
| null_needs_data+amp_gt_0 | 0 | 0 | 0 | 1044 |
| null_as_zero+all_amps | 12 | 25 | 521 | 486 |
| null_as_zero+amp_gt_0 | 12 | 26 | 518 | 488 |

NEEDS DATA reasons: null_as_zero+all_amps: largest no-spike amplitude >= smallest spiking amplitude = 486; null_as_zero+amp_gt_0: largest no-spike amplitude >= smallest spiking amplitude = 478; null_as_zero+amp_gt_0: no sweep without a spike = 10; null_needs_data+all_amps: no sweep without a spike = 1044; null_needs_data+amp_gt_0: no sweep without a spike = 1044

Spike counts over the stimulus window, per Long Square sweep:

| count | value |
|---|---|
| Long Square sweeps listed | 26211 |
| sweeps with a window and amplitude in the metadata | 26211 |
| sweeps with duration/dt an integer | 0 |
| sweeps with an exact model count | 26211 |
| recorded num_spikes null | 12987 |
| recorded num_spikes = 0 | 0 |
| PRIMARY (null = NEEDS DATA): exact count = recorded | 210 |
| PRIMARY (null = NEEDS DATA): exact count != recorded | 13014 |
| PRIMARY (null = NEEDS DATA): NEEDS DATA (recorded null, or no exact count) | 12987 |
| reading null = 0: exact count = recorded | 12935 |
| reading null = 0: exact count != recorded | 13276 |
| reading null = 0: NEEDS DATA (recorded null, or no exact count) | 0 |
| binary64 replay count != exact count | 0 |
| exact count under the binary64 reading != exact count | 0 |

CPU seconds, all mouse models: 260.9.

## Every sweep where the binary64 replay count differs from the exact count

None.

## Every model where a verdict differs between the exact and the binary64 reading of the decimal strings

None.
