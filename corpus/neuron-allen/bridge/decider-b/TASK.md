# Task: decider B of a sealed pre-registration (one bounded task)

Your working folder is the current directory. Everything you need is here; you have NO network, so do not try to
fetch anything. Read the brief below and follow it, with these changes for this machine:

- The pre-registration is `inputs/PREREG-4.md`, sha256 86797b9d6643a44a7f15019a2f5a85f4e7ab94915ac65e02c53903d1373209a7.
- The two NWB files are already in `data/` (copies of the files at the two URLs; check their sha256 as the brief says).
  They are Allen Institute data under non-commercial terms: read them, never copy them elsewhere.
- h5wasm 0.11.1 is already installed in `decider_b/node_modules` (with package.json and package-lock.json). Do not
  install anything else; if you need another package, stop and say so.
- CPU budget: at most 4 hours of wall time for the whole run. If an exact computation would exceed it, the item is
  REFUSED for resources, as the pre-registration says.
- Final message (it becomes REPORT.md), in this order: (1) the exit code of the full run command; (2) a table of every
  item per sweep with its verdict and kind; (3) the red controls, fired or not; (4) your numbered readings, one line
  each; (5) what you could not decide and why. No impressions of the recordings beyond what the items ask.

---

# Brief for decider B: the raw-data bridge (PREREG-4)

You are writing **decider B** for a pre-registered check of two Allen Institute GLIF1 neuron models against raw
recordings. A second decider, A, is being written by someone else in another language. You must not see it, ask for
it, or try to match it. A verdict counts only when A and B, written apart, agree. So write yours from the
pre-registration and the sources listed below, and nothing else.

## What to read (copies are handed to you; check every sha256 before use)

Everything is in one folder, `inputs/`, with these relative paths. A file whose sha256 differs is not used: stop and
report it.

| path | what | sha256 |
|---|---|---|
| `inputs/PREREG-4.md` | the pre-registration as sealed: **the text that binds** | (given with the sealed copy) |
| `inputs/sdk/glif_neuron.py` | AllenSDK at commit a56bd8ea7613a812334602b64746cdd30c325a96, allensdk/model/glif/ | 12361de0560ca350a8b6f4e32a18bff8c7372ff7c8e008f361a93859574fdcd8 |
| `inputs/sdk/glif_neuron_methods.py` | same commit, allensdk/model/glif/ | f6df3a9c900c8a60fcb663a86aea1f5270c0ca5caecabbb3c27fdc97972e5106 |
| `inputs/sdk/nwb_data_set.py` | same commit, allensdk/core/ | 5b1eb5ecb3d99c7778c097a2677ef02c80fc2146ef62209770d628db4b1ee31c |
| `inputs/sdk/simulate_neuron.py` | same commit, allensdk/model/glif/ | 7749eb812fca1c1428acc23e1c670cbf3e6ad2061f5a72efa7bce81ad7172bd6 |
| `inputs/configs/neuron_config-500862514.json` | human model (specimen 488386504) | f0cb43bb308c01542f01f4ee8f631a3e6b28db9381bf38b04bea75641c6da108 |
| `inputs/configs/neuron_config-480068523.json` | mouse model (specimen 479492800) | 736b2062ebe1b5737b386f17040f1c58fb058bb86513a09c11499818d51ef4d1 |
| `inputs/sweeps/sweeps-488386504.json` | Allen sweep metadata, decoded (format below) | a9a19b93043cea4464e82a50223e3ee1d9fa3584456dd2b78f453d1b2b53a644 |
| `inputs/sweeps/sweeps-479492800.json` | same, mouse | c82e06d75c720846e01fe619ac93469fca54fe08bfd5dd4e6f3434e336185fd8 |
| `inputs/sweeps/SWEEPS-SCHEMA.md` | the format of the two files above | c9533505179949b7c4c1e0b03afcdf8ed8dfbe18738ea1edfccff25abdee124e |

The SDK files are public (github.com/AllenInstitute/AllenSDK at that commit, under the Allen Institute Software
License). The configs are also at https://api.brain-map.org/api/v2/well_known_file_download/501139400 and .../497541571.

**The two NWB files are not copied to you** (Allen Institute terms: linked, not republished). Fetch them yourself:

| file | URL | bytes | sha256 |
|---|---|---|---|
| `data/nwb-618225494.nwb` (human) | https://api.brain-map.org/api/v2/well_known_file_download/618225494 | 30,115,253 | f68947f5ca1899ec69075c7ce3c6ee7629366d2d7947386d5bcf734cc098fef5 |
| `data/nwb-496573484.nwb` (mouse) | https://api.brain-map.org/api/v2/well_known_file_download/496573484 | 110,916,346 | 6e5ce4d42e821e460eecaa4b4f7b544bbe4c40b529ad262a7cc56edd52db6f4c |

Your program must check each file's sha256 before it opens any HDF5 object, and stop on a mismatch.

The sweeps are human 43 (null), 35 (onset), 42 (clear) and mouse 40 (null), 31 (onset), 38 (clear).

## What to build

- **Language and libraries:** Node.js (v20 or later). Use **h5wasm 0.11.1** (npm) as the only HDF5 reader. Use BigInt
  for exact rational arithmetic, with your own small rational type. Pin every dependency in package-lock.json. No
  Python, no h5py, no AllenSDK, no numpy.
- **Never run AllenSDK** or any of the SDK files. They are for reading only: they tell you what the simulator does.
  The pre-registration's arm S (the SDK run) is done elsewhere, and you must not use its outputs.
- **Exactness:** every verdict comes from exact rational arithmetic, or from an outward-rounded enclosure that
  decides soundly. A stored float32 or float64 is an exact dyadic: decode its bits into a rational, never through a
  decimal string. Config numbers are read two ways, as the pre-registration says: the exact rational of the decimal
  string as written in the file (keep the text: parse the JSON so that number literals stay strings), and the binary64
  value of that string. JavaScript numbers are allowed only in arm R (the binary64 replica), and to propose a starting
  point that you then verify exactly. A float result is never used to break a tie or to decide a spike.
- **Implement:** the items B0-B6 for the six sweeps, the arms E0, E1, E2 and R, detectors D0 and D1, and red
  controls 1-5, all exactly as PREREG-4.md states them. Where the text leaves a choice, make it, write it down as a
  numbered reading in your header comment (source file and line for anything taken from the SDK), and do not ask the
  other decider. If an item cannot be decided as written, say REFUSED with its kind and reason. Do not rewrite the
  item into one you can decide.
- **Arm R** replicates the SDK's binary64 loop in the source's operation order. JavaScript has no float32 type: round
  the stimulus with `Math.fround` where the SDK holds a float32, and avoid any fused multiply-add.

## What to deliver

1. The code: `decider_b/` with `package.json`, `package-lock.json`, `decider_b.mjs` and anything it imports. One
   command runs everything:
   `node decider_b/decider_b.mjs --inputs inputs --data data --out out_b`, exiting 0 if it ran to the end (whatever
   the verdicts) and nonzero if an input check failed.
2. `out_b/results.json`: one object per (item, sweep, reading or arm), with fields `item`, `specimen`, `sweep`,
   `reading` (if any), `verdict` (CERTIFIED / REFUTED / REFUSED), `refusedKind` (if REFUSED), `statement` (the item as
   you decided it, in one line), `values` (exact values as decimal strings with a stated number of digits, plus the
   exact rational as numerator/denominator where it is short), and `witness` (the sample or step index for a
   REFUTED item). Counts and spike step lists for each arm. Detector counts for D0 and D1.
3. `out_b/controls.json`: each red control, what was planted, the expected and observed result, and `fired: true|false`.
4. `out_b/inputs.json`: the sha256 of every input file as you checked it, the h5wasm version and the HDF5 version it
   reports, the Node version, and the start and end time of the run (UTC).
5. `README-B.md`: your numbered readings, what you could not decide and why, and the run's wall-clock time.

## Rules for you

- Work only from the files above and the two URLs. Do not search for, open or reproduce any other implementation of
  this check. No contact with decider A's author.
- Do not summarise the recorded voltages beyond what the items ask. Report the items, not impressions.
- Licence your code MIT. Put no personal names, account names, tokens or machine paths in any file; use relative
  paths only.
