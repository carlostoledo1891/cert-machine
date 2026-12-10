# Preflight for PREREG-4 (the raw-data bridge): outcome-blind

Revision 2, written 2026-12-10T23:33:03Z (UTC, date -u read in the command that wrote this line); revision 1 was written
2026-12-10T23:16:31Z and stopped at the URLs. Draft companion of PREREG-4.draft.md. Nothing here is a result: no
stimulus or response sample was read, no spike was detected, no length or value of Allen's spike_times was read, and
nothing was simulated. The pins are in NWB-PINS.json beside this file.

## What was not done, and what is still unverified (D11: gaps first)

- **No sample was read.** The structure read lists paths, dtypes, shapes, attributes, epoch index scalars and
  general/generated_by only. Which unit the stored numbers are really in is therefore **not known**: it is item B1.
- **analysis/spike_times/Sweep_n**: only its existence was tested (True for all six); its shape was not read (it is
  the number of Allen-detected spikes).
- **The SDK was not run.** Its branch on these files (no conversion applied) is read from the source and the stored
  types, not observed; arm S (on a pod, observed only) is specified in the draft and has not run.
- **The pod-time estimate for arm S is not measured.**
- **Attempt 1 of the structure read failed** (both files, between 2026-12-10T23:29:20Z and 23:29:27Z): nwb_structure.py could not serialise an
  attribute holding a list of bytes (TypeError in json.dumps, exit 1, no output written). The serializer was fixed
  (that branch only); attempt 2 ran at 2026-12-10T23:29:35Z, exit 0 on both files. Kept here (D8).

## Run log of this revision

- **Venv** (outside the repository): a scratch folder outside the repository (venv-nwb), Homebrew Python
  3.12.13, `pip install h5py==3.16.0`. Installed: h5py 3.16.0 (HDF5 2.0.0) and numpy 2.5.5, which h5py requires;
  nothing else.
- **Downloads** into notes/neuron-allen-2026-12-10/data/nwb/ (git-ignored), with `date -u` before and after each curl
  and the hash in the same command (record: NWB-SHA256.txt there):

| file | URL | fetched (UTC) | bytes | sha256 |
|---|---|---|---|---|
| nwb-618225494.nwb (human 488386504) | https://api.brain-map.org/api/v2/well_known_file_download/618225494 | 23:28:37Z to 23:29:03Z | 30,115,253 | f68947f5ca1899ec69075c7ce3c6ee7629366d2d7947386d5bcf734cc098fef5 |
| nwb-496573484.nwb (mouse 479492800) | https://api.brain-map.org/api/v2/well_known_file_download/496573484 | 23:29:04Z to 23:29:13Z | 110,916,346 | 6e5ce4d42e821e460eecaa4b4f7b544bbe4c40b529ad262a7cc56edd52db6f4c |

  Both sizes equal the HEAD Content-Length. The sha256 were written into NWB-PINS.json (23:29:20Z) before any HDF5
  object was opened.
- **Structure read**: nwb_structure.py (sha256 32b77b48…, after the fix), outputs structure-488386504.json
  (sha256 0e6210e1…) and structure-479492800.json (sha256 dfbaa5f9…).

## Structure facts (no samples)

| | human 488386504 | mouse 479492800 |
|---|---|---|
| general/generated_by | pipeline IVSCC, version "1.0" (fixed-length bytes, \|S9) | the same |
| rate (starting_time attr) | **50,000.0 Hz** (inferred 50 kHz: confirmed) | **200,000.0 Hz** (inferred 200 kHz: confirmed) |
| stimulus: dtype, unit, conversion | float32, "Amps", **1e-12** | float32, "Amps", **1.0** |
| response: dtype, unit, conversion | float32, "Volts", **0.001** | float32, "Volts", **1.0** |
| null sweep length (samples) | 43: 301,000 | 40: 1,204,001 |
| onset, clear sweep lengths | 35, 42: 401,000 | 31, 38: 1,604,001 |
| Sweep epoch idx_start | 0 (all six) | 0 (all six) |
| Experiment epoch | idx_start 37,500; count 263,500 (43) and 363,500 (35, 42) | idx_start 150,000; count 1,054,001 (40) and 1,454,001 (31, 38) |
| i0, L from metadata at this rate | 51,000 and 49,999 (integers) | 204,000 and 199,999 (integers) |
| Experiment covers W | yes, by index arithmetic | yes, by index arithmetic |
| analysis/spike_times/Sweep_n exists | yes, all three | yes, all three |
| analysis/aibs_spike_times | absent | absent |

The timeseries under /epochs resolve to /epochs/Sweep_n/{stimulus,response}/timeseries; their `ancestry` attributes
are CurrentClampStimulusSeries and CurrentClampSeries.

### The conversion and version facts

1. **The SDK applies no conversion to either file.** get_pipeline_version compares each element of generated_by with
   the str 'version'; h5py 3.16 returns these fixed-length strings as bytes, so no element matches, `version` stays
   unbound, the exception is swallowed and (0, 0) is returned. Even if it matched, the version is "1.0" and the
   test `(major == 1 and minor > 0) or major > 1` is false. Both paths give the "old file" branch: the stored float32
   values are returned as they are. The source's comment for that branch says early files "have incorrect conversion
   information embedded in the nwb file and data was stored in the appropriate SI unit".
2. **The two files disagree on conversion.** The mouse file says 1.0, so the NWB reading (stored × conversion) and the
   SDK's reading agree. The human file says 1e-12 (stimulus) and 0.001 (response): if its conversion is right, the
   stored numbers are pA and mV, and the SDK feeds pA numbers to the model as amperes (10¹² too large). If the SDK's
   comment is right, the stored numbers are A and V, and the NWB reading makes the current 10¹² too small.
3. **What the metadata strings suggest (computed from metadata only, no sample read):** for three of the four distinct
   selected amplitudes the string equals float32(a·10⁻¹² A)·10¹² to 15 significant digits (130, 270, 70 pA); for
   209.999989619902 it does not. That points to amperes stored as float32 in both files, but does not establish it.
   The draft now lets B1 decide the reading per file (R-conv or R-SI), instead of declaring the NWB reading.
4. **The `unit` decode risk does not arise here**: the attributes are numpy bytes_, which have `.decode`.
5. **Not an outcome, but noted:** in both cells the null sweep is 2 s shorter than its onset and clear sweeps. W is
   still covered. No interpretation is made.

### What changed in the draft because of the structure read

The input contract no longer declares one reading: B1 decides R-conv or R-SI per file, and the response follows the
same reading. Red control 1 was rewritten to match. E2 follows the SDK's branch (R-SI, float32 values, no product).
The non-separating variant and detector D0 stand. D0's levels (0 V, −0.030 V) are in volts under the reading of
record, so under the human file's R-conv reading the response would be in V after the 0.001 factor, and under R-SI as
stored. B1 picks one before D0 runs.

## The rule and what it chose

select_sweeps.py (sha256 89fcef6f…) applied to corpus/neuron-allen/DATA-PINS.json (every sweeps file and EphysSweep
response re-hashed against it first; all matched). It reads only sweep number, amplitude, start, duration, recorded
num_spikes and, from the raw EphysSweep records, the field stimulus_units. It never read a voltage-derived field,
RESULTS-A.jsonl, or any decider output. Rule text: PREREG-4.draft.md, "The selection".

Primary rule (non-separating in W, "Amps" label): the first human specimen in DATA-PINS order qualifies at once; for
mouse, the first three in order (indices 174-176) are separating and are skipped, and index 177 is taken.

**Human: specimen 488386504, model 500862514 (DATA-PINS index 0), donor 486909083, ephys_result 488386502.**
W = start 1.02 s, duration 0.99998 s (25 of 25 Long Square sweeps in W).

| role | sweep | amplitude (metadata string, labelled "Amps") | recorded num_spikes (seen) |
|---|---|---|---|
| null | 43 | 129.99999687846 | null |
| onset | 35 | 129.99999687846 | 2 |
| clear | 42 | 269.999994584325 | 64 |

**Mouse: specimen 479492800, model 480068523 (DATA-PINS index 177), donor 478728077, ephys_result 479492798.**
W = start 1.02 s, duration 0.999995 s (21 of 21 Long Square sweeps in W).

| role | sweep | amplitude (metadata string, labelled "Amps") | recorded num_spikes (seen) |
|---|---|---|---|
| null | 40 | 69.9999988529321 | null |
| onset | 31 | 69.9999988529321 | 4 |
| clear | 38 | 209.999989619902 | 22 |

In both cells the null and onset sweeps repeat one amplitude: one recorded with spikes, one with null.

Replacements, in order, if a file fails (rule 7): human 488400343, 508400236; mouse 479721491, 479722622. The
separating variant (choice 2 below) would take human 488701127 (sweeps 32 / 42 / 40) and mouse 479225294 (sweeps
26 / 27 / 34), with their own replacements; all twelve are in NWB-PINS.json with URL and size.

## The files: the API lookup (revision 1; the sha256 are in the run log above)

Found with the query AllenSDK's CellTypesApi.save_ephys_data builds (Specimen, ephys_result, well_known_files of type
NWBDownload). API responses saved in notes/neuron-allen-2026-12-10/data/nwb/raw/ (git-ignored); every request is a
line of notes/neuron-allen-2026-12-10/data/nwb/FETCH-LOG.txt (24 lines, sha256 2b4f33e7…).

| specimen | URL | file on server | bytes (HEAD) | Last-Modified | API response sha256, fetched |
|---|---|---|---|---|---|
| 488386504 | https://api.brain-map.org/api/v2/well_known_file_download/618225494 | 488386502_ephys.nwb | 30,115,253 | 2017-09-08 21:42:28 GMT | 370539b7…, 2026-12-10T23:09:58Z |
| 479492800 | https://api.brain-map.org/api/v2/well_known_file_download/496573484 | 479492798_ephys.nwb | 110,916,346 | 2017-02-07 02:29:34 GMT | 9f5a240d…, 2026-12-10T23:10:08Z |

Both ephys_results are listed with failed = false.

## Installs still owed

- **Decider B's reader**: h5wasm 0.11.1 (npm, 14,778,228 bytes unpacked), installed by decider B's writer in its own
  folder; Node v24.14.1 is present on this Mac.
- **AllenSDK: on the pod only, for arm S** (the operator's answer: on, observed only, credential-free pod; the job is
  specified in the draft). `pip install "allensdk @ git+https://github.com/AllenInstitute/AllenSDK@a56bd8ea7613a812334602b64746cdd30c325a96" h5py==3.16.0`
  (version string 2.16.2, Python >= 3.10, numpy < 2.5, pynwb < 3, hdmf < 5). The PyPI wheel 2.16.2 (3,149,663 bytes,
  sha256 ecbcac94...) is not the pinned commit: it pins numpy < 1.24 and pandas == 1.5.3, and its three GLIF files
  differ from the commit, cosmetically (a bare except, two unused lines, a main guard). The package is about 3 MB;
  its 33 dependencies are several hundred MB installed, **an estimate not measured**. Pod time for arm S is estimated
  in the draft at 10-20 minutes (budget 1 pod-hour), also not measured; the hourly price is quoted from the catalog
  before launch (R4).

## Rule I10

The operator's answer (2026-12-10): arm S is on, observed only, as a pinned job on a credential-free RunPod CPU pod.
My reading stands: by the letter, I10 forbids running a claimant's program to get its answer, so arm S needs an
explicit reading of the rule. The draft keeps the rule's purpose: no decider reads S, no verdict or control depends
on it, and it runs where no credential is. The one-paragraph reading is in PREREG-4.draft.md ("The reading of rule
I10 this needs") for rules/rules.json. Until it is adopted there, arm S has no standing beyond this draft.
