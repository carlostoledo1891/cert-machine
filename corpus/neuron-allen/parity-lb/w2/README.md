# W2 · exact checker 2 of PREREG-6 (Node, BigInt rationals, simplex on Lemma S)

Written 2026-12-11 by a Claude agent (model opus) from `corpus/neuron-allen/PREREG-6.md` alone, as sealed at commit
60fd74d8. It did not read `HAND-NOTES.md`, the `w1/` folder, or any Lean or HOL4 folder. Calibration run
2026-12-11T03:13:44Z to 03:13:46Z: every control fired (`logs/calibration-20261211T031344Z.log`).

## What was not checked

- **Lemma R itself.** W2 builds the systems that PREREG-6 lists and trusts the lemma's claim that "the circuit is
  wrong somewhere on `B_r(b)`" is equivalent to "one of these systems is feasible". The lemma is not proved here. It is
  also the piece W2 shares with W1 (rule D4): an error in it would be the same error in both checkers. For an admitted
  witness, the kernel theorems cover it. Without them, a W2 ACCEPT is a statement about the systems only.
- **P0(a), the normal form.** W2 checks `TwoGate(a, c, u, v, d)` only (a single gate is `v = 0`). The claim that
  every circuit of at most two gates has this form is not checked here.
- **One writer.** The rational arithmetic (`rat.js`), the system builder (`lemma-r.js`), the simplex, the certificate
  check and the direct circuit evaluator were all written by one agent in this folder. The re-checks (below) do not
  rely on the simplex being correct. They do rely on `rat.js`, on `lemma-r.js` building the right systems, and on
  Node's BigInt.
- **Only L = 3 and the two-input mode L = 2.** Other lengths are refused with no verdict. Only rational inputs are
  handled: floats are refused, and so are decimal strings.
- **Single radii only.** W2 decides one rational `r` per run. It says nothing about intervals of `r`, monotonicity
  (P0(b)), or P1 for every `r < 1/4`.
- **Not W2's controls.** C5 (the proposer's recall) and R5 to R7 (the kernels) are not run here.
- **PREREG-6's hand points** for R1 to R4 were evaluated by W2's own evaluator (`lemma-r.js`), not by an outside hand.
- **Two extra checks, neither of them a PREREG-6 control.** (1) `selftest.js` is a grid sampler and works in one
  direction only. Whenever a grid point is wrong, W2 must REJECT. It cannot show that an ACCEPT is right. (2) A
  mutation test, run once in a scratch copy and not kept in this folder. Two mutants each misread one end of the
  output window: `l > 0` made non-strict, and `l > 1` made non-strict. On C4 each mutant gave NO VERDICT, because
  its "feasible" point was right when the circuit was evaluated directly. So C4 does not pass on a W2 that reads
  either end the wrong way.

## What it does

For a candidate `(a, c, u, v, d, r)` of exact rationals:

1. **Lemma R** (`lemma-r.js`). For each `b ∈ {0,1}^L` (in lexicographic order), with `p = ind(par b)`, W2 builds the
   systems word for word from PREREG-6:
   - `h = 1`: `Box, g > 0, g ≤ 1`.
   - `h = 0`: `Box, g ≤ 0`, or `Box, g > 1`.
   - Each is combined with the output-failure conditions on `ℓ_h`: `ℓ_h ≤ 0` or `ℓ_h > 1` when `p = 1`; `ℓ_h > 0, ℓ_h ≤ 1`
     when `p = 0`.

   That gives 6 systems per odd ball and 3 per even ball: 36 systems for L = 3 and 18 for L = 2. The count is asserted.
2. **Lemma S** (`simplex.js`). Each system `{p_k ≥ 0; s_m > 0}` is decided by the linear program "maximize `t` subject
   to `p_k(y) ≥ 0`, `s_m(y) ≥ t`, `t ≤ 1`", with `y` and `t` free. The system is feasible iff the program is feasible
   with optimum `> 0`. The free variables are split (`y_i = y_i⁺ − y_i⁻`, `t = t⁺ − t⁻`). There is one slack per row,
   and an artificial variable for each row whose right side is negative. The method is a two-phase tableau simplex in
   exact BigInt rationals.
   **Anti-cycling: Bland's rule** in both phases. The entering column is the lowest-indexed column with a positive
   reduced cost. The leaving row is the minimum-ratio row, with ties broken by the lowest-indexed basic variable.
   Basic artificials at level 0 are pivoted out before phase 2, and artificial columns never re-enter.
3. **Re-checks that do not trust the simplex.**
   - *Feasible*: the basic solution `y` is substituted exactly into every inequality of the system (strict ones
     strictly). The circuit is then evaluated directly at `y`. The point must lie in the closed ball, the first gate
     must read the system's `h`, and the output must differ from `ind(par b)`.
   - *Infeasible*: the row multipliers `w` are read from the final tableau. They are the LP dual: phase 1's when phase
     1 ends below 0, phase 2's when `t* ≤ 0`. They must form a Motzkin certificate: `w ≥ 0`,
     `Σ w_k·coef_k = 0`, and `C = Σ w_k·c0_k` with either `C < 0`, or `C = 0` and some strict row weighted.

   If any re-check fails, W2 gives no verdict (exit 2).

**Verdict.** ACCEPT (exit 0) iff every system is infeasible, each with a checked certificate. REJECT (exit 1) names
the first feasible system and its point, with the direct evaluation (`g`, `h`, the output gate's input, the output,
the parity), and lists every other feasible system with its point.

## How to check a candidate

Write the candidate as JSON with exact rationals as strings `"p"` or `"p/q"`. JSON integers are accepted; floats are
refused.

```json
{ "a": ["1", "1", "0"], "c": "-1/2", "u": ["0", "0", "1"], "v": "1", "d": "-1/2", "r": "1/4" }
```

`L` is the length of `a`: 3, or 2 for the two-input mode. `u` must have the same length, and `r ≥ 0`. Other keys are
ignored. Then run:

```sh
corpus/neuron-allen/parity-lb/w2/check.sh path/to/candidate.json
```

`check.sh` does four things:
- It pins the candidate as `candidates/<sha256>.json`.
- It runs W2.
- It keeps the output as `out/candidates/<sha256>-<UTC>.txt` and, when there is a verdict, the full report (every
  system, every certificate or point) as `.json`.
- It appends one line to `logs/candidates.log`: the UTC time, the sha256, the verdict and the exit status.

Its exit status is W2's verdict. For a bare run without the bookkeeping, use
`node w2.js candidate.json [--json report.json]`.

## Calibration (rule D2) and red controls (rule I9)

`./run.sh` runs C1 to C4 (each must ACCEPT) and R1 to R4 (each must REJECT), then the extra self-test. It writes
`logs/calibration-<UTC>.log` and `out/<UTC>/<control>.json`, overwrites nothing, and exits 0 iff the log's last line
is `exit 0`. Each red control also checks PREREG-6's own points: each lies in its ball, the circuit is wrong there,
and it satisfies a system W2 built. The control files are in `calib/`. R3's one-gate circuit is written in normal form
with `v = 0` and `a = (0, 0)`, `c = 0`.

| control | circuit, radius | expected | W2 |
|---|---|---|---|
| C1a | P1, r = 1/5 | ACCEPT | ACCEPT, 36 systems, 0 feasible |
| C1b | P1, r = 0 | ACCEPT | ACCEPT, 36/0 |
| C2a | no-noise, r = 0 | ACCEPT | ACCEPT, 36/0 |
| C2b | centred, r = 1/7 | ACCEPT | ACCEPT, 36/0 |
| C3a | E1 (L = 2), r = 1/4 | ACCEPT | ACCEPT, 18/0 |
| C3b | E1 (L = 2), r = 49/100 | ACCEPT | ACCEPT, 18/0 |
| C4 | `G(G(y₁ − 1/2) + y₂ − 1/4)`, r = 1/4 | ACCEPT | ACCEPT, 18/0 |
| R1 | no-noise, r = 1/100 | REJECT | REJECT, 8 feasible; names `b=000 h=0 g<=0 0<l0<=1` at y = (1/100, 1/100, 1/100), output G(3/100) = 1, parity 0 |
| R2 | P1, r = 1/4 | REJECT | REJECT, 6 feasible; names `b=010 h=0 g<=0 l0<=0` at y = (−1/4, 3/4, 0), output G(−1/2) = 0, parity 1. Hand points (3/4, −1/4, 0) in 100, (3/4, 3/4, 0) in 110 and (3/4, 3/4, 1) in 111 all checked |
| R3a | C4's circuit, r = 26/100 | REJECT | REJECT, 3 feasible; names `b=00 h=0 g<=0 0<l0<=1` at y = (0, 13/50), output G(1/100) = 1, parity 0 |
| R3b | one gate `G(y₁ + y₂ − 1/2)`, r = 1/4 | REJECT | REJECT, 3 feasible; names `b=01 h=0 g<=0 l0<=0` at y = (−1/4, 3/4), output G(0) = 0, parity 1. Hand point (3/4, −1/4) checked |
| R4 | E1, r = 1/2 | REJECT | REJECT, 5 feasible; names `b=01 h=0 g<=0 l0<=0` at y = (0, 1/2), output G(0) = 0, parity 1. Hand point (1/2, 0) checked |

Self-test: 300 candidates, 63 ACCEPT and 237 REJECT. The grid found a wrong point in exactly the 237 that W2 rejected,
with 0 contradictions, and every branch of Lemma R was found feasible at least once.

## Files

`rat.js` (rationals), `lemma-r.js` (systems and direct evaluation), `simplex.js` (Lemma S, Bland, re-checks), `w2.js`
(the checker), `calibrate.js` (one control), `selftest.js` (the extra grid check), `run.sh`, `check.sh`, `calib/*.json`
(12 controls), `logs/`, `out/`, `SHA256SUMS` (`shasum -a 256 -c SHA256SUMS` from this folder). Code is MIT.
