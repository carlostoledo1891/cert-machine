# Decider A for PREREG-4 (the raw-data bridge)

Written by a Claude agent (model opus) on 10 December 2026 from corpus/neuron-allen/bridge/PREREG-4.md (sealed in
45c4673c; Amendment 1, which covers arm S only, in 4786006d), the AllenSDK source at a56bd8ea (read, never run), the
two configs and the sweep metadata. Decider B was not read. MIT licence.

Run: `python -I decider_a.py --out out_a` (Python 3.12.13, h5py 3.16.0, HDF5 2.0.0, numpy 2.5.5; nothing else
installed). The run of record is attempt 3: 2026-12-10T23:58:16Z to 23:59:40Z (date -u), 84 s wall-clock, **exit 0**.
Output: out_a/results.json (110 objects), out_a/controls.json, out_a/inputs.json.

## What was not checked, and what rests on one source (D11)

- **Agreement with decider B.** None of these verdicts stands alone. Under PREREG-4 a verdict stands only when A and B
  agree. I have not seen B.
- **Arm S was not run or read here.** Under Amendment 1 each decider computes digests of its own arrays for comparison
  with S. They are listed below, and no verdict reads them.
- **B4 rests on reading the source, not on observation.** The claim that get_sweep returns the stored float32 array
  for these files is argued from nds 96-109 and 203-230 and the stored types. The one runtime fact it uses is evaluated
  in this venv: `np.bytes_(b"version") == "version"` is False with numpy 2.5.5. Every path through
  get_pipeline_version reaches the old-file branch anyway, so this fact does not change the branch.
- **The SDK's voltage_out was rebuilt, not observed.** Arm R's voltage digest depends on my reading of gn 368-449
  (A23). One example is that the reset value 0.0 is written at t + spike_cut_length.
- **D0 depends on the reading of record.** In the human file that reading is R-SI, so the stored response numbers are
  taken as volts as stored.
- **The configuration readings come from the lane.** The model semantics (A1) are the first lane's R1-R8. They were
  not re-derived from anything but the same source files.
- **E2 thresholds are exact products.** In E2, θ is the exact product of the two binary64 inputs, not the rounded
  product (A6). Arm R uses the rounded product. B3(c) agrees in all six sweeps either way.

## Verdicts (decider A alone)

The reading of record is **R-SI** for the human file. **R-conv=R-SI** applies to the mouse file, where both
conversion attributes are exactly 1.0, so the two readings are one. Under R-conv the human file gives s* × 10¹² ≈
1.3 × 10⁻¹⁰ against A_meta 130, so B1(b) is REFUTED on all three sweeps under R-conv.

| item | human 43 null | human 35 onset | human 42 clear | mouse 40 null | mouse 31 onset | mouse 38 clear |
|---|---|---|---|---|---|---|
| B0 | CERTIFIED | CERTIFIED | CERTIFIED | CERTIFIED | CERTIFIED | CERTIFIED |
| B1(a) R-conv / R-SI | C / C | C / C | C / C | C (one reading) | C | C |
| B1(b) R-conv / R-SI | REFUTED / CERTIFIED | REFUTED / CERTIFIED | REFUTED / CERTIFIED | CERTIFIED | CERTIFIED | CERTIFIED |
| B1(c) | CERTIFIED | CERTIFIED | CERTIFIED | CERTIFIED | CERTIFIED | CERTIFIED |
| B2(a), B2(b) | C, C | C, C | C, C | C, C | C, C | C, C |
| B3(a) n_E1 = n_E0 | CERTIFIED (0 = 0) | CERTIFIED (0 = 0) | **REFUTED (63 vs 60)** | CERTIFIED (0 = 0) | CERTIFIED (0 = 0) | **REFUTED (46 vs 41)** |
| B3(b) E1 = E2 | CERTIFIED | CERTIFIED | CERTIFIED (63, same K) | CERTIFIED | CERTIFIED | CERTIFIED (46, same K) |
| B3(c) E2 = R | CERTIFIED | CERTIFIED | CERTIFIED (63, same K) | CERTIFIED | CERTIFIED | CERTIFIED (46, same K) |
| B4 | CERTIFIED | CERTIFIED | CERTIFIED | CERTIFIED | CERTIFIED | CERTIFIED |
| B5 | (b) CERTIFIED, c_D0 = 0 | (c) CERTIFIED, 2 = 2 | (a) CERTIFIED, 64 = 64 = 64 | (b) CERTIFIED, c_D0 = 0 | (c) CERTIFIED, 4 = 4 | (a) CERTIFIED, 22 = 22 = 22 |

In the table, C stands for CERTIFIED.

Notes on the table:

- **W is the metadata window in every sweep.** Human sweeps have W = [51,000, 51,000 + 50,000); mouse sweeps have
  W = [204,000, 204,000 + 200,000).
- **The stimulus is five constant runs in every sweep.** They are baseline 0, a +50 pA test pulse (human samples
  250-750, mouse samples 1,000-3,000), 0, the step, then 0. No enclosure was needed anywhere.
- **No arm spikes outside W in any sweep.**
- **The two B3(a) witnesses are preprocessing.** Class: preprocessing, the input contract. The first spikes coincide
  in time: E0 at configuration step 304 against E1 at sample 761 after onset in the human clear sweep, both 15.2 ms;
  428 against 4,287 in the mouse clear sweep, both 21.4 ms. The lists then part because the held steps are 26 or 54
  *samples* in E1 but 26 or 54 *configuration steps* in E0. Spike spacing is 788 against 331 steps in the human sweep
  (15.76 ms against 16.55 ms), and 4,342 against 483 in the mouse sweep (21.71 ms against 24.15 ms).
- **D1 equals D0 on all six sweeps.** It is reported beside and decides nothing. Allen's spike_times count in W is 0
  on both null sweeps.

### B6 (measurements, no verdict)

| sweep | n_E1 | c_D0 | Allen num_spikes | n_E1 − c_D0 | always-zero error |
|---|---|---|---|---|---|
| human 43 null | 0 | 0 | null | 0 | 0 |
| human 35 onset | 0 | 2 | 2 | −2 | −2 |
| human 42 clear | 63 | 64 | 64 | −1 | −64 |
| mouse 40 null | 0 | 0 | null | 0 | 0 |
| mouse 31 onset | 0 | 4 | 4 | −4 | −4 |
| mouse 38 clear | 46 | 22 | 22 | +24 | −22 |

## Red controls (all fired)

1. **Unit factor.**
   - Human: under R-conv, B1(b) is REFUTED on all three sweeps, and n_E1(clear) is 0 against 63.
   - Mouse: with the stimulus × 10¹², B1(b) is REFUTED on all three sweeps, and n_E1(clear) is 3,637 against 46.
2. **Off-by-one window.** The planted window is W' = [W.start + 1, |W| + 1].
   - B2(a) and B2(b) are REFUTED on W' in both files.
   - A fixture spike at W''s last step counts 0 in W and 1 in W'.
   - Beside: a spike at the true W's last step counts 1 and 1, and one at W's first step counts 1 and 0.
3. **≥ for >.** The fixture is r = 1/2, θ = 3/4 and input [1, 1, 0].
   - The exact, literal-loop and binary64 engines each give [] with > and [1] with ≥.
   - B3(c) is REFUTED between the exact > arm and the binary64 ≥ arm.
4. **Planted spike.** +0.040 V was planted for 1 ms at W's midpoint in a copy of the null response (human sample
   76,000, mouse sample 304,000).
   - D0 goes from 0 to 1 in both files, and B5(b) on the copy is REFUTED.
   - With num_spikes + 1 in a copy of the clear sweep's metadata (65 and 23), B5(a) is REFUTED.
5. **Tampered file.** One byte was XOR-ed in a temporary copy of each NWB file, outside the repository. The pin gate
   refused both (REFUSED for data), and the copies were deleted.

Calibration (D2): the closed-form engine equals the literal exact loop on 300 random rational fixtures, comparing
3,597 spikes, before anything is decided.

## Readings

The numbered readings A1-A23 are in the header of decider_a.py, with source file and line. In short:

- **A2 (closed form).** The history since the last reset is kept as V = A + Σ c_j r^(t−τ_j). It is materialised
  exactly, as unreduced big integers, when a run with V* > θ begins. Once per clear sweep per exact arm, at the
  step's onset, this means exponents of 51,000 (human) and 204,000 (mouse). Crossings are verified by cond(u) and
  ¬cond(u−1).
- **A3.** A spike is "in W" by its loop index.
- **A6.** E2's θ is the exact product of the two binary64 inputs.
- **A13.** This is D0's arming rule.
- **A18.** In red control 2, "the last step of W" is read as the last step of the planted window. A spike at the true
  W's last step stays inside W' and cannot change the count. This is a place where B may have read the text
  differently.
- **A20.** The +0.040 V plant sets the value; it does not add an increment.
- **A22.** This is the guard map. No guard was triggered.
- **A23.** These are Amendment 1's digests.

## Amendment 1 digests (beside arm S; no verdict reads them)

All digests are sha256. The E2 stimulus is hashed as little-endian float32 in C order. The R voltage is hashed as
little-endian float64 in C order, with NaN as the bit pattern 7ff8000000000000.

| sweep | N | E2 stimulus | R voltage |
|---|---|---|---|
| human 43 | 301,000 | 3566b8fbf1803c4ce6bea3ec9ba0dad6c81c53fa3b484e1182768418444f0a3a | 089f88a4b9b14f95647490b086995ecda9da81b9bd9258e4d4e16a358407e52e |
| human 35 | 401,000 | d15266e4bf59dcfe39c40361edb51e883266057c652d2d1b4cb790cf1d9fa397 | 071a4dfef7e89d0ce31747a5a408f1c1e68d3cfa8158aecf2bb71c4ab8e683b8 |
| human 42 | 401,000 | a79b1ab5327cabcc121869104d8866f24f1fa82b3452fdbe3bb10898af431d21 | 8312a60fafc5850c4b16da6b8e1bfa2d2ef9c19c7aa5768acfe274d722f8f727 |
| mouse 40 | 1,204,001 | 6b2ecd51eacc31ac44a243311e8409fa2f0495b09f71d5d551d8855a8f75399b | 70f630dfd5dddcc7882c54ddb766b6fff7bf9d44d8495907373948ed6c06e130 |
| mouse 31 | 1,604,001 | dfed7d7860079dcc2eaade405c0bd9a55e62f2d7817a73b29ba73ad2c6863884 | 65147ce987bed43d73517e43a49655c2920101c09d93f52f9d4f4c4097586706 |
| mouse 38 | 1,604,001 | cba6eef033d72335c6d1420a2f1913e36d503386307c3e4250d5bccff65ee998 | 1500b3819efd5c77541d0d873a28bebdf118b71da0657fc0e0f42648d809d3b7 |

## What could not be decided

Nothing in decider A's scope was left REFUSED. Arm S is outside a decider's scope. The duration-preserving refractory
arm and the other out-of-scope arms of PREREG-4 were not run.

## Attempts (D8, all kept under attempts/)

- **Attempt 1** (23:53:47Z to 23:55:49Z, exit 0). It is the first full run.
- **Attempt 2** (23:56:18Z to 23:57:21Z, exit 0). It is the same code plus the stimulus run structure printed beside.
  It pinned the sealed PREREG-4 sha256 (86797b9d…), and it ran just before Amendment 1 was committed at 23:56:33Z.
- **Attempt 3** (the run of record, in out_a/). It adds Amendment 1's two digests and pins the amended PREREG-4
  (9c5eff7d…). It also checks that the amended text equals the sealed text above its Amendments section.

The verdicts, counts and spike lists are identical in all three attempts.

The two Allen NWB files are read in place from the git-ignored data folder and are never copied into this folder.
Nothing here is committed or staged.
