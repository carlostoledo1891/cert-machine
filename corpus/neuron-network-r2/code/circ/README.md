# circ/: the training side of PREREG-CIRC ("can training find the proved robust circuits?")

Written 2026-12-11 by Claude (the AI model, opus), before PREREG-CIRC's seal. The only training so far is the smoke
test PREREG-CIRC allows before its seal, run twice: smoke/attempt-1 and smoke/attempt-2. Attempt 2 exists because the
output loss was changed after attempt 1 (section "The two smoke attempts").

## What was not checked (gaps first, D11)

- **No robustness of any trained circuit was checked.** No query of verifier A, checker B or any ball query was run on
  a trained circuit (I8). The smoke read training loss, training accuracy and export fidelity only.
- **The smoke used `r_train = 0` only.** All 1,024 samples of a set sit on the four vertices (256 identical copies
  each), so the smoke does not exercise noisy training. No run at `r_train > 0`, no PAR-L, no CHAIN-L, and no
  confirmation seed has been trained. The PAR and CHAIN code paths (wiring, CHAIN mask, n ≥ 5 sets with M = 64) were
  never trained. Only their data generation (re-derivation and the changed-byte control) and the guard that refuses
  them before the seal were exercised, and that only in a scratch test that was then deleted.
- **Determinism was not shown by a repeat.** torch runs with one thread and `use_deterministic_algorithms(True)`, but no
  fit was trained twice, since a repeat would be another training run before the seal.
- **Fidelity compares the output gate only.** The framework's hidden-gate outputs are not recorded, so a hidden gate
  whose float32 and exact values differ while the output agrees is not caught. Robustness is decided on the exact
  export anyway, so fidelity only ties the framework's behaviour to that export on the training samples.
- **The environment is pinned by version and by the installed RECORD files' sha256, not re-verified against the
  wheels.** torch 2.15.0 and numpy 2.5.5 come from round 1's environment (`venv-torch`). Its pip install report names
  the PINS.json wheel sha256 (593e5fd0… for torch). python-flint 0.9.0 is in `venv-r2` (code/rv/PINS.json).
- **The smoke ran twice on this Mac, with two different losses.** Attempt 1 used the clamped loss; attempt 2 uses the
  log-form loss now in train.py. It ran with paths into the session scratchpad (the `run_smoke.sh` defaults; override
  `TPY`, `FPY`).
- **The cap from above still stops some gradients.** With `log p` capped at `log(1 − 1e-6)`, a wrong sample with
  target 0 whose output preactivation lies within about 10⁻³ of the band's centre 1/2 has zero gradient. This was seen
  in a unit test of the loss function alone, with no training. The cap is the one the lane lead specified, and is kept
  as written.
- **run_matrix.py has never run.** Only its refusals were exercised: no seal, a seal commit without PREREG-CIRC.md, and
  a cell not in the seed file. None of them wrote anything.
- **One implementation.** Every file here was written by one model (Claude, opus), and the training side has no second
  implementation. Training only proposes (I2); what decides is A and B on the frozen export.

## Files

| file | what |
|---|---|
| `make_seeds.py`, `seeds-circ.json` | three development seeds (101, 202, 303) and 100 confirmation seeds per cell for 14 cells, all distinct, from master seed 20261211 (rule in the file). `--check` re-derives. |
| `make_data.py` | the noisy training sets. Per (seed, arm, n, r_train): M = 256 (n ≤ 4) or 64 (n ≥ 5) samples per vertex, `y = float32(b + u)`, u uniform in [−r, r]^n from numpy PCG64(SeedSequence([seed, arm_code, n, num, den])). Each set is stored as its float32 bytes plus a header with its sha256, and a manifest. `check` re-derives; `red` is check 7 (a changed byte is refused). |
| `train.py` | one fit: arms XOR (n = 2), PAR and CHAIN (n = L), round 1's BandFn (sha256 checked; its verified bytes are executed, not copied), output loss BCE in log form (`log p = logsigmoid(t/τ) + logsigmoid((1 − t)/τ) − log G̃(1/2)`, no cap from below, capped from above at `log(1 − 1e-6)`, `log(1 − p) = log(−expm1(log p))`), Adam 1e-2, τ = 1/4, clip 1.0, ≤ 5,000 steps, early stop after 100 consecutive all-correct evaluations; torch 2.15.0, one thread, deterministic. Writes fit.json, hard_out.u8, export.json and frozen.json. It refuses every run but the smoke until a `--seal-commit` holding PREREG-CIRC.md is given, and then only seeds of the cell. |
| `export.py` | float32 bit patterns to exact rationals, gate-network/1 (CERT-FORMAT section 3); `check` re-derives an export from fit.json. |
| `fidelity.py` | check 5: verifier A's exact forward (code/rv/forward.py, netform.py, qnum.py, units.py, **imported unchanged**, sha256 checked against code/rv/FROZEN.json) reproduces the framework's hard output on every training sample. `red` plants the mutations M1 (output bias moved by +1), M2 (a recorded output flipped) and M3 (a changed export byte). |
| `run_smoke.sh` | the smoke: seeds check, data write, check and red, three dev fits, export checks, fidelity, the fidelity red control, and the summary. Logs carry `date -u`, and `$HOME` is written as ~. |
| `run_matrix.py` | every fit of one cell from seeds-circ.json, after the seal only: it refuses without a `--seal-commit` holding PREREG-CIRC.md, as train.py does. The steps are data, then one train.py process per seed (several at once, one thread each), then `frozen-cell.json`, then export check and fidelity per fit, then a per-cell `manifest.json` with sha256 values and `date -u` times. Every fit is kept; nothing is retried in place. **Not run.** |
| `smoke/attempt-1/`, `smoke/attempt-2/` | the two smoke attempts' data, runs, log and summary.json. `smoke/runs.log` holds their lines and the note saying why attempt 2 exists. |

## The two smoke attempts

**Why there are two.** After attempt 1, a reading of the code found a defect in the output loss. The loss clamped
`p` to `[1e-6, 1 − 1e-6]`, and `torch.clamp` passes no gradient outside that range. Every sample whose output
preactivation lay far from the band therefore had zero gradient, which biases the experiment toward "training rarely
finds it". The lane lead had the loss rewritten in log form, capped from above only. The defect was found by reading
the code, not from attempt 1's outcome. Attempt 1 is kept as it is (D8), and attempt 2 reruns the same smoke with the
fixed loss.

### Attempt 2 (the current train.py; 2026-12-11T04:39:04Z to 04:39:12Z, exit 0)

| dev seed | status | steps | final loss | training accuracy | fidelity | frozen.json sha256 |
|---|---|---|---|---|---|---|
| 101 | early_stop | 867 | 0.0023261 | 1024/1024 | PASS (0 of 1024 differ) | cf85c5c9…8301 |
| 202 | early_stop | 162 | 0.0546485 | 1024/1024 | PASS | 459b07e9…1f01 |
| 303 | early_stop | 125 | 0.2239241 | 1024/1024 | PASS | 635ff80f…685b |

The red controls fired as in attempt 1: M1 (512 samples differ), M2 (1), M3 (refused by sha256) and data check 7 (both
changed bytes refused).

### Attempt 1 (the clamped loss, superseded; 2026-12-11T04:35:45Z to 04:35:53Z, exit 0)

| dev seed | status | steps | final loss | training accuracy | fidelity | frozen.json sha256 |
|---|---|---|---|---|---|---|
| 101 | early_stop | 867 | 0.002326 | 1024/1024 | PASS (0 of 1024 differ) | 3f0b41dd…f807 |
| 202 | early_stop | 162 | 0.054648 | 1024/1024 | PASS | b4abb196…77e7 |
| 303 | early_stop | 125 | 0.223924 | 1024/1024 | PASS | e762852d…f980 |

The red controls fired:
- fidelity M1: 512 samples differ;
- fidelity M2: 1 sample differs;
- fidelity M3: refused by sha256;
- data, check 7: a changed byte in the samples, and one in the header, are each refused.
