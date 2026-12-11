# PREREG-4 — the raw-data bridge: two Allen cells, six sweeps, from NWB arrays to a decided GLIF1 replay

Sealed by the commit that adds this file, 2026-12-10, from the draft of the same evening (revision 2, after the structure read of the two files; what that read showed is listed below). Sealed before any NWB sample is read (rule I8): before any stimulus or response sample is
decoded, before any spike is detected, before any replay is run, and before arm S runs. The source of the task is
the research plan received on 2026-12-10 (notes/neuron-network-2026-12-10/PROGRAM.md, sections 2.1-2.2 and
11.1-11.6), taken up on the operator's go (item C) and his answers of the same evening (arm S on, observed only, on a
credential-free pod; decider B a GPT agent with h5wasm; the non-separating variant and detector D0 stand). The first
lane (corpus/neuron-allen/PREREG.md, its Amendment 1, certs/neuron-allen.json) is not edited by anything here. A later
change is a numbered amendment at the end of this file that says what had been seen. The pins named below are in
NWB-PINS.json beside this file (corpus/neuron-allen/bridge/).

## What had been seen before this draft (I8)

This bridge is not blind to metadata, nor to the files' structure, and says so.

- **The lane's metadata outcomes, in aggregate.** SUMMARY-A.md and Amendment 1: Allen's sweep tables never record a
  spike count of 0 and record null on 2,394 of 4,657 human and 12,987 of 26,211 mouse long-square sweeps; under the
  null-as-zero reading 583 model brackets are non-separating; the metadata replay's counts, aggregated.
- **The recorded counts and amplitudes of the selected sweeps.** The selection rule reads, per sweep, the stimulus
  amplitude, window and Allen's recorded num_spikes (null or positive). Running it printed those values for the two
  selected specimens and for ten replacement candidates (selection-*.json). They are listed in PREFLIGHT.md.
- **The two models' parameters.** The neuron_config.json of models 500862514 and 480068523 were read (dt,
  spike_cut_length, El, init_voltage, th_inf, R_input, C, coeffs). With the amplitudes on screen, the metadata replay's
  count for each selected sweep could have been computed by hand; it was not. RESULTS-A.jsonl, which holds that count
  for every sweep, was not opened. Item B3(a) is therefore a regression check, not a prospective one.
- **The AllenSDK source at the pinned commit a56bd8ea**: nwb_data_set.py, simulate_neuron.py, cell_types_api.py,
  glif_neuron.py, glif_neuron_methods.py (sha256 in NWB-PINS.json). Their reading fixed the native input contract.
- **From the Allen API**: for twelve specimens, the NWB link, server file name, size, Last-Modified and ETag.
- **The two files' structure** (nwb_structure.py, outputs structure-488386504.json and structure-479492800.json, run
  2026-12-10T23:29Z with h5py 3.16.0 / HDF5 2.0.0): object paths, dtypes, shapes, attributes, the epoch index
  scalars, general/generated_by, and whether analysis/spike_times/Sweep_n exists. In short:
  - both files: `general/generated_by` = ["pipeline", "IVSCC", "version", "1.0"], stored as fixed-length bytes (|S9);
    every stimulus and response dataset is float32; units "Amps" and "Volts" (bytes); analysis/spike_times/Sweep_n
    exists for all six sweeps (only its existence was read, not its length or values);
  - human file: stimulus `conversion` = 1e-12, response `conversion` = 0.001; rate 50,000 Hz; sweeps 35 and 42 hold
    401,000 samples, sweep 43 (the null sweep) 301,000; every Experiment epoch starts at index 37,500;
  - mouse file: stimulus and response `conversion` = 1.0; rate 200,000 Hz; sweeps 31 and 38 hold 1,604,001 samples,
    sweep 40 (the null sweep) 1,204,001; every Experiment epoch starts at index 150,000.
- **One computation on metadata strings only.** For three of the four distinct selected amplitudes, the metadata
  string equals float32(a·10⁻¹² A)·10¹² printed to 15 significant digits (a = 130, 270, 70 pA); for the fourth
  (209.999989619902) it does not. This suggests, and does not establish, that the stored stimulus is in amperes in
  both files, whatever the `conversion` attribute says. It is why B1 below decides the reading instead of declaring it.
- **Not seen**: any stimulus or response sample, any value or length of Allen's spike_times, any trace-derived spike,
  any voltage-derived metadata field (peak_deflection, pre_vm_mv and the like were never read), any model run on these
  inputs, any output of AllenSDK. Every item about a sample (B1-B6) is prospective.

## The selection (diagnostic, not a sample)

Two specimens, one human and one mouse, three sweeps each, chosen by a mechanical rule from metadata already seen
(PROGRAM 11.1: diagnostic selections, not a representative biological sample). The rule is select_sweeps.py (sha256
in NWB-PINS.json), run on corpus/neuron-allen/DATA-PINS.json with every input re-hashed:

1. Walk DATA-PINS.json's model list in its order (human first, then mouse; each by model_id ascending). There is one
   GLIF1 model per specimen.
2. Long Square sweeps only; every one must have amplitude, start and duration in the metadata.
3. W_meta is the (start, duration) pair shared by the most Long Square sweeps (ties: earliest start, then shortest
   duration). Only sweeps with W_meta are candidates, so the three sweeps share one stimulus window (PROGRAM 11.4:
   mixed windows are a separate cause).
4. Among them: **null** = the null-count sweep with amplitude > 0 and the largest amplitude (ties: lowest sweep
   number); **onset** = the sweep with a recorded count ≥ 1 and the smallest amplitude (ties: lowest sweep number);
   **clear** = the sweep with the largest recorded count (ties: smallest amplitude, then lowest sweep number), which
   must exceed the onset sweep's count.
5. The specimen must be non-separating: null's amplitude ≥ onset's amplitude (the open finding of the 583 brackets).
6. The three sweeps' stimulus_units label must be "Amps" (the open finding: 1,072 of 1,218 specimens label every Long
   Square sweep "Amps" while the amplitudes sit on a pA grid; the other 146 say "pA").
7. The NWB file must be listed by the Allen API (the query AllenSDK's CellTypesApi.save_ephys_data builds), must
   download, match its pinned sha256 and open. If not, the next qualifying specimen of the same species is taken and
   the skip recorded.

**Selected** (first in order to meet 1-7):

| species | specimen | model | DATA-PINS index | sweeps null / onset / clear | NWB file |
|---|---|---|---|---|---|
| human | 488386504 | 500862514 | 0 | 43 / 35 / 42 | well_known_file 618225494, 30,115,253 bytes, sha256 f68947f5ca1899ec69075c7ce3c6ee7629366d2d7947386d5bcf734cc098fef5 |
| mouse | 479492800 | 480068523 | 177 | 40 / 31 / 38 | well_known_file 496573484, 110,916,346 bytes, sha256 6e5ce4d42e821e460eecaa4b4f7b544bbe4c40b529ad262a7cc56edd52db6f4c |

In both specimens the null sweep has the same amplitude as the onset sweep (a repeated amplitude, one recorded with
spikes and one with null; PROGRAM 11.4 names repeat-to-repeat variation as its own cause).

## The input contract (PROGRAM 11.2)

Recorded per sweep in the record, each field read from the file or the pinned source:

- **File.** sha256 checked before any HDF5 object is opened (above). Specimen, donor and ephys_result ids from the API.
  Reader and version: decider A h5py 3.16.0 (HDF5 2.0.0); decider B h5wasm 0.11.1 (its HDF5 version recorded).
- **Object paths** (as AllenSDK's NwbDataSet.get_sweep at a56bd8ea reads them; all present in both files):
  `/epochs/Sweep_<n>/stimulus/timeseries/data` and `/epochs/Sweep_<n>/response/timeseries/data` (float32; attributes
  `unit`, `conversion`), `/epochs/Sweep_<n>/stimulus/timeseries/starting_time` (attribute `rate`),
  `/epochs/Sweep_<n>/stimulus/{idx_start,count}`, `/epochs/Experiment_<n>/{stimulus,response}/{idx_start,count}`,
  `/general/generated_by`. Allen's own detected spikes, `/analysis/spike_times/Sweep_<n>`, are a comparison object for
  B5(a) only.
- **Two candidate readings, decided by B1, not declared.** A stored float32 sample x is an exact dyadic.
  **R-conv** (the NWB convention): value = x · conversion, conversion taken as the exact value of the stored float64.
  **R-SI** (the SDK's branch for these files): value = x, already in A (stimulus) or V (response). The SDK takes R-SI
  on both files: get_pipeline_version finds version "1.0" (or, because the strings are bytes and the comparison is
  with a str, finds nothing and returns (0, 0)); either way `(major == 1 and minor > 0) or major > 1` is false and
  `conversion` is not applied (nwb_data_set.py 96-109, 203-230). In the mouse file conversion = 1.0, so the readings
  coincide; in the human file they differ by a factor of 10¹² (stimulus) and 10³ (response).
  **Rule:** for each file, the reading of record is the one under which B1(b) is CERTIFIED for all three of its
  sweeps; the response of that file is read under the same reading (the SDK treats both datasets alike). If neither
  or both readings certify B1(b) in a file, every item of that file after B1 is REFUSED for statement, and both
  readings' B1 results are printed. Where the two readings coincide (a file whose `conversion` attributes are both
  exactly 1.0, as in the mouse file), they are one reading, not two: that reading is of record if it certifies B1(b)
  for all three sweeps, and "both certify" does not arise.
- **Sampling.** Δ = 1/rate, rate exact as stored (50,000 Hz human, 200,000 Hz mouse). The configuration dt
  (5e-05 s in both models) is recorded beside. **The timestep passed to the simulator** is the SDK's own:
  simulate_neuron.py sets `neuron.dt = 1.0 / data['sampling_rate']` (lines 118-120), so the native run uses Δ. No
  resampling, filtering, interpolation or baseline subtraction is done anywhere in this lane.
- **Window.** i0 = start_s × rate and L = duration_s × rate from the metadata decimal strings (human i0 = 51,000,
  L = 49,999; mouse i0 = 204,000, L = 199,999; integers, as required). The counting window W is the maximal run of
  stimulus samples equal to the value at index i0 under the reading of record (a nonzero value; if zero, REFUSED for
  statement). Item B2 says whether W begins at i0 and how many samples it holds. Finding W reads no response.
- **Pre-stimulus history and initial state.** The native run starts at index 0 of the full sweep array (test pulse
  and baseline included; the SDK's index_range is returned but not used by simulate_neuron), from
  V = init_voltage, threshold = th_inf·coeffs.th_inf, after-spike currents init_AScurrents (as in the config).
- **Model semantics** (the first lane's readings R1-R8, unchanged): V₁ = V₀ + (I + ΣASC − G·coeffs.G·(V₀ − El))·dt /
  (C·coeffs.C), G = 1/R_input; strict spike test V₁ > θ; reset V to 0; then time_step advances by spike_cut_length + 1,
  so the held steps skip stimulus samples. **The held-step count is applied in samples of Δ** (the SDK's semantics:
  26 samples = 0.52 ms for the human model, 54 samples = 0.27 ms for the mouse model), not converted to a duration.
  The duration-preserving reading is out of scope here (PROGRAM 11.2: a separate arm, never silently combined).
- **Recorded response.** Allen's metadata num_spikes (null kept as null; PROGRAM 11.4), Allen's
  analysis/spike_times, and the trace-derived count of detector D0, with its window and version, as distinct fields.

## The arithmetic ladder (PROGRAM 11.3)

For each sweep the GLIF1 model is run four ways by our own code, each rung changing one thing; arm S is observed
beside.

- **E0 · the lane's reading (regression).** Exact rationals of the config's decimal strings; constant current
  = the metadata amplitude string × 10⁻¹² A over ceil(duration/dt) steps of the configuration dt from V₀ = 0 at onset.
  The quantity certs/neuron-allen.json already holds; recomputed, not read.
- **E1 · exact decimal (11.3.1).** Config parameters as exact rationals of their decimal strings; stimulus = the
  file's samples under the reading of record, exact; dt = Δ exact; native start and state.
- **E2 · exact parsed input (11.3.2).** Every input the SDK holds, as the exact dyadic it is: config numbers as
  binary64 parses (G = 1.0/R_input rounded as binary64), the stimulus as the SDK forms it (under R-SI the stored
  float32 values themselves, `stimulus_dataset[()]`, no product), dt = the binary64 value of `1.0 / (1.0 * rate)`;
  then exact arithmetic. If B1 certifies R-conv in a file, E2 still follows the SDK (R-SI) and the B4 item reports
  the mismatch.
- **R · rounded execution (11.3.3).** Our binary64 replica of the SDK loop in the source's operation order and
  branching: `inj` a float32 scalar, `inj + np.sum(AScurrents_t0)` promoted to binary64, then the source's
  expression left to right; no fused multiply-add. Written in each decider's own language.
- **S · the SDK itself, observed only.** Specified below. No verdict rests on it.

Exact arms decide by exact rational comparison. The stimulus is expected to be piecewise constant (test pulse,
baseline, step); on each constant segment the update has the closed form V_k = V* + (V₀ − V*)·(1 − a)^k and the first
crossing is decided by exact comparison of powers (the first lane's method, extended to a nonzero V₀). If a segment
is not constant, the decider uses an outward-rounded enclosure; when the predicate is V > θ an enclosure [L, U]
decides no spike if U ≤ θ and a spike if L > θ, and a straddle is refined or REFUSED for resources. No float answer
is ever used to break a tie or to choose a reset (I2).

## The items (per sweep unless said; 6 sweeps, 2 files)

**B0 · contract present.** Every object path above exists for the sweep; the stimulus and response datasets have the
same length; Δ, unit and conversion are readable; the Experiment epoch covers W. (A failure is REFUSED for data and
blocks the sweep's other items. The structure read already found every path; B0 re-reads it in both deciders.)

**B1 · units.** Under each reading X ∈ {R-conv, R-SI}: let s*_X be the stimulus value at index i0, in A.
(a) Every sample of W equals s*_X (W defined under X).
(b) |s*_X·10¹² − A_meta| ≤ ½·10^(−d), where A_meta is the metadata stimulus_absolute_amplitude string and d its number
of decimal places: the metadata amplitude is the file's step in pA, to the string's last digit.
(c) The stimulus `unit` attribute is "Amps" and the response `unit` is "Volts".
B1(b) settles the reading of record per file (the rule above) and, with (c), the "Amps on a pA grid" finding for this
sweep: which reading makes the file's numbers, its unit label and Allen's metadata agree.

**B2 · window.** (a) W begins at i0. (b) W holds L + 1 samples (the metadata duration is last-minus-first sample
time); if not, the record gives the count.

**B3 · the ladder.** Let n_X be the model's spike count in W under arm X and K_X its list of spike step indices.
(a) n_E1 = n_E0. (b) n_E1 = n_E2 and K_E1 = K_E2 (input conversion moves no spike). (c) n_E2 = n_R and K_E2 = K_R
(rounded execution moves no spike). Spikes outside W (test pulse, after W) are reported beside, not counted. A
REFUTED rung is classified per PROGRAM 11.6 (preprocessing, simulator semantics, numerical decision) with a minimal
reproducer (the first step index where the two arms part).

**B4 · input fidelity.** The stimulus array E2 holds is the array the SDK's get_sweep returns for these files,
sample for sample, as each decider states from the pinned source and the stored types (R-SI branch, float32). If a
decider cannot settle it, B4 is REFUSED for fidelity. Arm S's stimulus digest is printed beside, observed.

**B5 · the recorded response** (under the file's reading of record). Detector D0 (declared, ours): a spike is an index
i in W, i ≥ 1, with V[i−1] < 0 V ≤ V[i] (upward crossing of 0 mV), counted only if the trace has been below −0.030 V
at some sample since the previous counted spike (the first crossing in W is armed). Exact comparisons on exact values.
Beside it, not deciding: D1, the same with level −0.020 V. Let c_D0 be D0's count in W.
(a) **Detector validation (clear sweep).** c_D0 = Allen's recorded num_spikes, and c_D0 = the number of Allen's
analysis/spike_times values t with i0·Δ ≤ t < (i0 + |W|)·Δ. If (a) is REFUTED in a specimen, that specimen's (b) and
(c) are REFUSED for control (the detector did not validate on a clear response).
(b) **The null sweep.** c_D0 = 0. CERTIFIED: the null meant zero on this sweep. REFUTED: the trace has spikes where
the metadata says null. Allen's analysis/spike_times count in W for this sweep is printed beside.
(c) **The onset sweep.** c_D0 = Allen's recorded num_spikes.

**B6 · model against recording (measurements, no fit judgment).** Per sweep: n_E1, c_D0, Allen's count (null kept as
null), the signed error n_E1 − c_D0, and the always-zero predictor's error. Six sweeps reported in full, human and
mouse apart; no agreement percentage and no threshold of good fit (PROGRAM 11.5). Timing is not compared.

## Arm S: AllenSDK as an object under comparison (observed only)

**What it is.** The published simulator run on the published inputs, so the record can show what it computes.
**What it is not.** It is never a decider, never an input to E0-E2, R or any detector, never a tie-breaker, never a
control, and no verdict changes if it is removed. Its rows print beside the verdicts under the heading "observed,
not decided". A failure of S (an install error, an exception) is recorded as an observation, not as a REFUSED item.

**The pinned job.** One RunPod CPU pod created for this job, holding no credential, deleted when the job ends:
1. Image `python:3.12-slim`, pinned by digest at launch. No secrets, no network volume, no registry auth, no git
   credentials attached. The job's first step lists the names (not values) of all environment variables, unsets any
   whose name contains KEY, TOKEN, SECRET or PASSWORD, and stops if one remains.
2. `pip install "allensdk @ git+https://github.com/AllenInstitute/AllenSDK@a56bd8ea7613a812334602b64746cdd30c325a96" h5py==3.16.0`;
   `pip freeze` is saved and hashed. The installed glif_neuron.py, glif_neuron_methods.py, nwb_data_set.py and
   simulate_neuron.py are hashed and must equal the pins in NWB-PINS.json, else the job stops.
3. The two NWB files and the two neuron_config.json files are fetched from their Allen URLs on the pod and must match
   their pinned sha256 (NWB-PINS.json, DATA-PINS.json), else the job stops. Nothing is uploaded from the Mac but the
   job script itself (hashed).
4. For each of the six sweeps, exactly the SDK path: `neuron = GlifNeuron.from_dict(json.load(config))`;
   `data = NwbDataSet(nwb).get_sweep(n)`; `neuron.dt = 1.0 / data['sampling_rate']`; `out = neuron.run(data['stimulus'])`.
   Saved per sweep: the stimulus array get_sweep returned (.npy), its dtype, `get_pipeline_version()`, neuron.dt,
   and from `out`: spike_time_steps, grid_spike_times, interpolated_spike_times, voltage (.npy).
5. A manifest of sha256 for every output; the outputs and the manifest are copied off the pod, the pod is deleted,
   and the deletion is confirmed by listing pods.

**What is printed beside the verdicts:** per sweep, S's spike count in W, spike_time_steps against K_R, whether
S's voltage array equals arm R's bit for bit, whether S's stimulus equals E2's sample for sample, and the digests.

**Pod time (estimate, not measured).** The six sweeps hold 5,516,003 samples (human 1,103,000; mouse 4,413,003).
GlifNeuron.run is a Python loop with several numpy scalar operations per step, estimated at 20-50 µs per step on one
CPU core: about 2-5 minutes of simulation. The install from git with its dependencies, about 5-10 minutes; the
141 MB download from Allen, about 1 minute. Total about 10-20 minutes; budget 1 pod-hour. The hourly price is read
from the RunPod catalog and quoted before launch (rule R4): quoted 2026-12-10 as US$0.04 per vCPU-hour (General
  Purpose, 4 vCPU = US$0.16/hour), ceiling US$2 approved by the operator the same evening.

**Rule I10.** Arm S runs under rule I10 as the operator had it changed on 2026-12-10, in the commit before this
one (rules/rules.json): a published program may run observed-only, as the pre-registration names it, only as a
pinned job on a pod holding no credential, and no verdict reads an observed output.

## The deciders (rule D3) and the readers (D4)

- **Decider A** (a Claude agent, model opus): Python, h5py 3.16.0 for the HDF5 read, fractions.Fraction for every
  decision; floats only in arm R and to propose a start point that is then verified exactly.
- **Decider B** (a GPT agent), written from this file and the pinned sources alone, with no access to decider A
  (brief: BRIEF-B.md): Node.js, h5wasm 0.11.1 as its HDF5 reader, BigInt rationals. The two share neither decision
  code nor decoder.
- A verdict stands when A and B agree; a disagreement is REFUSED for control. Arm S is in neither decider.

## Verdicts (I1)

- **CERTIFIED**: both deciders find the item's statement true, by exact arithmetic or a rigorous enclosure.
- **REFUTED**: both find it false, with the witness (the sample or step index and both values).
- **REFUSED**, with its kind: **data** (file absent, digest mismatch, path missing, Experiment epoch does not cover W);
  **statement** (the value at i0 is zero, W not well defined, no reading or both readings certify B1(b) in a file);
  **control** (deciders disagree, a required red control did not fire, the detector did not validate);
  **resources** (an enclosure still straddles after refinement, or the exact computation exceeds the budget);
  **fidelity** (the input the SDK builds cannot be settled from the source and the file).
- NEEDS DATA is the product word for REFUSED for data.

## Red controls (rule I9), each must fire in both deciders

1. **Unit factor.** On each file, the reading that B1 did not certify must make B1(b) REFUTED (in the human file the
   two readings differ by 10¹²; in the mouse file, where they coincide, the control reads the stimulus with a factor
   10¹² applied): B1(b) must be REFUTED, and E1's count on the clear sweep under the wrong factor must differ.
2. **Off-by-one window.** W shifted by one sample (start i0 + 1) and lengthened by one: B2 must be REFUTED, and a
   fixture with a spike at the last step of W must change count.
3. **≥ for >.** A short exact fixture (rational config and a 3-step input) in which V_k = θ exactly at one step:
   with > there is no spike, with ≥ there is one; each decider run with ≥ must report a different count, and B3(c) on
   that fixture must be REFUTED between a > arm and a ≥ arm.
4. **Planted spike.** A copy of the null sweep's response with one declared spike planted in W (+0.040 V for 1 ms,
   in the units of the reading of record, starting at W's midpoint, then back to the original samples): D0 must count
   exactly one more, and B5(b) on the copy must be REFUTED. A copy of the clear sweep's metadata with num_spikes + 1:
   B5(a) must be REFUTED.
5. **Tampered file.** One byte changed in a copy of an NWB file: the digest check must stop the run (REFUSED for data).

A required control that does not fire makes every item it guards REFUSED for control.

## Out of scope, stated so it is not read in

The duration-preserving refractory arm; the configuration dt with a resampled stimulus; GLIF2-5; any timing or
spike-train metric; noise stimuli and the GLIF paper's evaluation protocol (PROGRAM 11.5); the 12-specimen and
60-specimen expansions (each needs its own pre-registration with this exposure disclosed); any claim about the biology
of these two cells or about Allen's pipeline in general. Six diagnostic sweeps are not a sample; nothing is
generalised from them. This does not certify that the recurrence solves the continuous equation (PROGRAM 11.3).

## Data, budget and limits

- Allen data under its terms (non-commercial): the two NWB files are pinned by sha256, URL and fetch time, stored in
  the git-ignored folder notes/neuron-allen-2026-12-10/data/nwb/, never committed; pages show derived numbers only.
- Budget: the local Mac for both deciders; arm S on one RunPod CPU pod, about 1 pod-hour at US$0.16/hour, ceiling US$2.
- Nothing is published, sent or posted without the operator's word.

## Amendments

**Amendment 1 (2026-12-10T23:56:33Z), arm S only, written after arm S's first attempt failed and before the lane lead read any output
of decider A or decider B.** What had been seen: arm S's first pod (python:3.12-slim pinned by digest, entrypoint
`sleep infinity`, EU-RO-1) never brought its container up (exec answered "container is starting" for 15 minutes,
one restart), so no step ran and nothing was computed; the pod was deleted (spend about US$0.04). Decider B's run had
ended (exit 0) and decider A's was in progress; neither output was opened. Changes, both to arm S's job, none to any
item, decider or verdict:
1. **Image.** Step 1's image becomes a RunPod-maintained CPU base image from the platform's catalog (the kind earlier
   pods of this repository started reliably), pinned by digest at launch, with Python 3.12 installed in the job if the
   image lacks it; the start command is the image's own. The credential step is unchanged (as earlier pod scripts here
   do: unset RUNPOD_API_KEY and RUNPOD_SECRET_KEY, list the names, stop if one remains).
2. **Getting outputs off the pod.** No server is opened on the pod. The small outputs (pip freeze, pins, dtypes,
   pipeline version, dt, spike_time_steps, grid_spike_times, interpolated_spike_times) come off through the platform's
   exec channel and are checked against the pod's manifest; the large arrays (each stimulus and voltage .npy) stay on
   the pod and only their sha256, dtype, shape and byte layout come off. "S's voltage array equals arm R's bit for bit"
   and "S's stimulus equals E2's sample for sample" are then read as equality of sha256 over the same byte layout
   (little-endian float64 for voltage, float32 for stimulus, C order), which each decider computes for its own arrays.

**Amendment 2 (2026-12-11T00:01:14Z), red control 2 only, written AFTER both deciders' outputs were seen by the lane lead.** What had
been seen: every verdict and value of decider A (run of record exit 0, all five controls fired) and of decider B (run
exit 0; control 2 did not fire under its reading, so 42 of its 81 readings were REFUSED for control); the two agree on
every measured value (units, windows, every arm's counts and spike lists, D0 and D1, Allen's counts). The text of
control 2, "a fixture with a spike at the last step of W must change count", was read two ways: as the last step of
the planted window W′ (decider A, reading A18; then the spike lies outside W and inside W′, and the count changes) and
as the last step of the true W (decider B, reading 10; then the spike lies inside both, and the count cannot change,
so the control cannot fire). Change: the fixture's spike is placed at the last step of the planted window W′ (start
i0 + 1, length L + 2 samples as each decider built it), which lies outside W; the control fires when the count in W′
exceeds the count in W by one. Revision 1 of the record keeps the sealed text and its consequence (decider B's
control 2 did not fire: the items it guards are REFUSED for control in revision 1); revision 2 applies this
amendment, re-running control 2 only, in both deciders; no item, arm or other control changes.

