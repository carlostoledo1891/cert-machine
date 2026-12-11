**Full run exit code: `0`.** Wall time was 1.173 seconds. All 12 input hashes matched.

## Item verdicts by sweep

These are decider B’s verdicts. **C** = CERTIFIED, **F** = REFUTED, **G** = REFUSED for **control**, and **—** = inapplicable. The mouse file’s R-SI and R-conv readings coincide.

| Item and reading | Human 43 null | Human 35 onset | Human 42 clear | Mouse 40 null | Mouse 31 onset | Mouse 38 clear |
|---|---|---|---|---|---|---|
| B0 | C | C | C | C | C | C |
| B1(a), R-SI or coincident | C | C | C | C | C | C |
| B1(b), R-SI or coincident | C | C | C | C | C | C |
| B1(c), R-SI or coincident | C | C | C | C | C | C |
| B1(a), distinct R-conv | C | C | C | — | — | — |
| B1(b), distinct R-conv | F | F | F | — | — | — |
| B1(c), distinct R-conv | C | C | C | — | — | — |
| B2(a) | G | G | G | G | G | G |
| B2(b) | G | G | G | G | G | G |
| B3(a), E1 / E0 | G | G | G | G | G | G |
| B3(b), E1 / E2 | G | G | G | G | G | G |
| B3(c), E2 / R | G | G | G | G | G | G |
| B4 | C | C | C | C | C | C |
| B5(a), clear | — | — | G | — | — | G |
| B5(b), null | G | — | — | G | — | — |
| B5(c), onset | — | G | — | — | G | — |
| B6 | G | G | G | G | G | G |

The three B1(b) refutations have their witness at human sample **51,000**. The table below gives the measurements before control gating. Exact amplitude witnesses and arm spike-step lists are in [results.json](out_b/results.json).

| Specimen | Sweep | E0 | E1 | E2 | R | D0 | D1 | Allen metadata | Allen times in W | E1 − D0 | Zero − D0 |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Human 488386504 | 43 | 0 | 0 | 0 | 0 | 0 | 0 | null | 0 | 0 | 0 |
| Human 488386504 | 35 | 0 | 0 | 0 | 0 | 2 | 2 | 2 | — | −2 | −2 |
| Human 488386504 | 42 | 60 | 63 | 63 | 63 | 64 | 64 | 64 | 64 | −1 | −64 |
| Mouse 479492800 | 40 | 0 | 0 | 0 | 0 | 0 | 0 | null | 0 | 0 | 0 |
| Mouse 479492800 | 31 | 0 | 0 | 0 | 0 | 4 | 4 | 4 | — | −4 | −4 |
| Mouse 479492800 | 38 | 41 | 46 | 46 | 46 | 22 | 22 | 22 | 22 | +24 | −22 |

## Red controls

| Control | Fired | Observed result |
|---|---|---|
| 1. Unit factor | Yes | All six challenged B1(b) checks were refuted. Clear-sweep E1 counts changed from 63 to 0 in human and from 46 to 3,637 in mouse. |
| 2. Off-by-one window | **No** | Both altered B2 checks were refuted on every sweep. The original last sample remained inside the shifted, lengthened window, so the fixture count stayed at 1. |
| 3. `≥` for `>` | Yes | At fixture step 1, voltage equaled threshold. Strict arms counted 0, inclusive arms counted 1, and strict E2 versus inclusive R refuted B3(c). |
| 4. Planted spike | Yes | D0 rose from 0 to 1 on both null copies. Incrementing each clear metadata count refuted both altered B5(a) checks. |
| 5. Tampered file | Yes | Flipping one bit in the NWB read stream caused the child run to exit `2` at digest verification, before opening HDF5. |

## Numbered readings

1. Windows use zero-based, half-open indices. B0 checks coverage by both Experiment channels.
2. B1(b) includes equality at half a unit of the amplitude’s last written decimal place. Unit conversion factors of exactly one on both channels give one reading.
3. E0 starts at onset on the configuration grid. E1 starts at sweep index zero with exact decimal parameters and exact `1/rate`. Cuts use whole samples.
4. E2 rounds config literals, then `1/R_input` and native `dt`, to nearest-even binary64 before exact evolution. The pinned SDK branch supplies the stored float32 stimulus.
5. Exact arms locate the first strict crossing using outward bounds on rational Euler powers and carry the voltage enclosure across segment boundaries.
6. R preserves the SDK’s binary64 operation order, compares the resulting values exactly, resets to zero and resumes at the spike index plus the cut length plus one.
7. B3 compares native indices inside W and records outside spikes separately. B3(a) locates the first differing event by exact elapsed time from onset.
8. D0 and D1 start armed, use the preceding sample at W’s left edge and rearm strictly below −0.030 V. Allen times use the prescribed half-open interval.
9. B6 uses signed errors `E1 − D0` and `0 − D0`.
10. Control 2 applies the shift and length increase together, with one fixture spike at the original last sample. It guards B2 and the windowed counts in B3, B5 and B6.
11. Control 1 guards unit selection and its dependents. Control 3 guards model counts. Control 4 guards detector counts and plants exact +0.040 V for 1 ms. Control 5 guards all items.
12. Refused rows retain their computed values and underlying predicate results. A joint verdict requires independent agreement with decider A.

## What could not be decided

**42 of 81 item readings were REFUSED for control.** On the stated reading of control 2, its required count change failed on all six sweeps. The human fixture spike at index 100,999 and the mouse fixture spike at index 403,999 each remained inside both windows. This withheld B2, B3, B5 and B6, including the two clear-sweep B3(a) count differences.

The remaining 39 readings comprise **36 CERTIFIED and 3 REFUTED** by decider B. Agreement with decider A remains pending.