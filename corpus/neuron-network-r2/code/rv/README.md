# code/rv: verifier A and A's side of the calibration (DEV-PROTOCOL-R2 sections 2, 4, 5, 10)

**Written** 2026-12-11T03:48:10Z, **revised** 2026-12-11T04:23:47Z after the timing smoke (date -u read in the command that wrote
each, D9) by a Claude agent (model opus), the writer of verifier A, under the protocol sealed at commit 4eeb7f59. **Status: not frozen.** There is no FROZEN.json:
the freeze waits for checker B's acceptance of K1 to K10 (protocol section 5). Nothing here is staged or committed.
No network was trained; the only networks A has run on are the hand-built ones of CALIB.md, random untrained ones
with n ≤ 6 inputs and m ≤ 14 units (K10, and a stress run for information), and eight random untrained 784→w→w→10
networks of the timing smoke below.

**The timing smoke was run on untrained networks before the freeze; it is to be listed under "seen before the seal"
in PREREG-R2.** (calib/out/smoke-784/, run on the lane lead's word of 2026-12-11; no Fashion-MNIST was fetched.)

## What was not checked (gaps first, D11)

- **Checker B has not run.** Every verdict below is A's alone. K10 is B's acceptance, and B does not exist yet. The
  self-check (selfcheck.py) that accepts every certificate here is A's own reading of CERT-FORMAT.md: it shares the
  export parser (netform.py) and the unit tables (units.py) with A, so it cannot catch an error in either. It is not D3's
  second implementation.
- **A is slow at the primary's size, and the smoke measured it on untrained networks only** (section "Timing smoke"
  below). At w = 16, 4 of 20 queries hit the 30 s cap (RELU 2, HAT 2, H-BAND 0, H-STEP 0); at w = 64, 11 of 20 (RELU
  4, HAT 4, H-BAND 2, H-STEP 1). Untrained networks are not trained ones: their margins, their unit stability and so
  their trees and LP sizes will differ, in a direction not known. Five synthetic inputs per network are a handful, not
  a sample. The remaining cost is the exact simplex itself: Bland's rule moves the 784 box variables about one per
  pivot, a pivot costs 1 to 5 ms in Python over fmpq numbers of about 90 digits, and an LP of 24 to 250 rows takes
  hundreds to thousands of pivots. Section 4.5 forbids speed changes after the freeze.
- **The engine changed four times after attempt 4, for speed only** (v2 to v5, and a statistics fix; section
  "Attempts"). Every change was followed by a full run.sh: K1 to K9 and the red controls pass in attempts 5, 6 and 7,
  and no K10 verdict moved. The LP optimum *values* are the engine's job; the optimal *vertex* may differ between
  versions where the optimum is not unique, and with it a few K10 witnesses and trees (attempt 7 against attempt 4: 0
  verdicts, 15 witnesses, 7 trees). B's K10 bundle stays attempt 4 unless the lane lead says otherwise; attempt 7's is
  the one the current engine writes.
- **Bland's rule is trusted, not proved here.** The engine relies on the classical theorem that the smallest-index
  rule cannot cycle under any one fixed order of the variables (from v4 the order is: free structural variables, other
  structural variables, slacks, artificials), applied to the bounded-variable simplex (bound flips are never
  degenerate, since fixed variables never enter). No cycling was seen: every LP of attempts 1 to 4 (4,744 logged) and of the stress run (4,500 cases; its LP count is not logged) ended. The engine asserts the signs it promises (λ ≥ 0), and every
  multiplier is checked afterwards against the certificate's own rows by the self-check, but termination itself is
  not checked.
- **The static check is syntactic.** It finds float(), float literals, division of two integer literals, float clocks
  and banned imports in A's decision files. It cannot see a true division of two Python ints held in variables. Two
  things back it up at run time: every number in a certificate goes through qnum.qs, which raises on anything that is
  not an exact rational, and every LP value is an fmpq.
- **Interpretations made in CERT-FORMAT.md, where the protocol is silent** (B is told the protocol wins on any
  difference):
  1. Indices are 0-based (the protocol's `y₁` is `y_0`).
  2. In the WV class a LINEAR unit reads no raw input. The "interval over the free bits" is taken over the bit
     expansion through LINEAR units (7.2): for each wrong class, the range of the *difference* of two logits, not the
     difference of two ranges. For a network with no hidden LINEAR unit this is the protocol's step 2 exactly.
  3. A network mixing G or S with RELU or HAT is in neither class. "Every activation" in K10 is read as: every
     activation appears across the 1,000 networks, and each network is in one class.
  4. A unit fixed by the interval rule (not split) keeps its piece rows in the certificate's row list, but A leaves
     them out of the LP it solves. They are implied by the other rows (CERT-FORMAT 8.4 note; the argument is in rva.py's
     docstring and in 8.8). Its certificate gives them multiplier 0.
  5. RELU at `L = U = 0` is fixed to piece 1 (the protocol lists "active if L ≥ 0" first); HAT takes the first piece
     whose closed interval contains the range.
- **K10's generator was changed three times after A's outputs were seen** (attempts 1 to 4, below). The changes made
  the test harder (larger radii, near-boundary biases, twin units), because plain random cases rarely produce branch
  nodes or empty leaves. They did not select verdicts, and A's decision code did not change between attempts 1 and 4. B's K10 is attempt 4.
- **A smoke run preceded attempt 1.** It was in the scratchpad, after CALIB.md and CERT-FORMAT.md were written and
  after A's code was complete: A on K6 at ε ∈ {0, 1/4, 1/2, 3/4}, on RC5 (WV) and on K9 at ε ∈ {1/8, 1/4, 3/8}. No file of A changed
  after it. Its outputs were the same verdicts attempt 1 then recorded.
- **One wording slip in CALIB.md** (written before any run; not edited since): under K8 it says "root-decided" and in
  the same sentence that `relu(y₂)` is unstable for ε > 0. It is the triangle bound that covers K8 at the root. The pass
  criterion, the verdict, is unaffected.
- **Red control 10's "metric code"** is only cost.charged_ns (a REFUSED query is charged C = 30 s). The primary's
  aggregation code (T_s, ρ_s, V+, V−) does not exist yet. Red controls 11, 13, 14 and 15 belong to that later code and
  were not run.
- **The grid probe and the stress run are information, not proofs.** They sample a CERTIFIED box on a grid, and they
  can only show A unsound at a grid point.

## Results (A's side), attempt 4; attempts 1 to 3 and 5 to 7 gave the same verdicts on K1 to K9 and the red controls

K1 to K9: **5,602 queries, every verdict as CALIB.md states, 0 misses** (calib/out/attempt-4/calib.log; per query:
verdict, witness, nodes, LPs, pivots, CPU ns). A's CPU time is process time of the verify call, one thread.

| item | queries | A's verdicts | as stated | A's CPU, total / max per query |
|---|---|---|---|---|
| K1 E1, 4 vertices × R1 | 28 | 28 CERTIFIED | yes | 1 ms / < 1 ms |
| K2 E1 at r = 1/2 | 4 | (0,0) CERTIFIED; (0,1), (1,0), (1,1) REFUTED | yes | < 1 ms / < 1 ms |
| K3 planted, r = 1/4 and 1/5 | 8 | r = 1/4: (0,0) CERTIFIED, the others REFUTED at the exact witnesses (−1/4, 3/4), (3/4, −1/4), (3/4, 3/4); r = 1/5: 4 CERTIFIED | yes | < 1 ms / < 1 ms |
| K4 E4 chain L = 2..8, and bias-0 | 3,560 | 3,556 CERTIFIED; bias-0 at r = 1/4: 3 REFUTED, (1,1) CERTIFIED | yes | 553 ms / < 1 ms |
| K5 N7, trees of 4 and 8 leaves | 1,932 | 1,932 CERTIFIED | yes | 386 ms / < 1 ms |
| K6 ReLU 1-D | 10 | 7 CERTIFIED (ε < 1/2); 3 REFUTED, at ε = 1/2 the witness is exactly 1/2 | yes | 1 ms / < 1 ms |
| K7 ReLU 2-D XOR | 40 | 28 CERTIFIED (ε < 1/4); 12 REFUTED; at ε = 1/4 the witnesses are exactly (1/4, 3/4) at (0,1) and (3/4, 1/4) at (1,0) | yes | 6 ms / < 1 ms |
| K8 3 classes | 10 | 7 CERTIFIED (ε < 1/2); 3 REFUTED (ε = 1/2: a tie) | yes | 2 ms / < 1 ms |
| K9 HAT 1-D | 10 | 7 CERTIFIED (ε < 1/4); 3 REFUTED (ε = 1/4: witness 1/4, logit 0) | yes | 2 ms / < 1 ms |

Red controls run by A (calib/out/attempt-4/red_a.log). Each fired:
- **2** G's strict lower end: A REFUTED with exactly (0, 0); the mutant with `0 ≤ t` active CERTIFIED.
- **3** G's closed upper end: A CERTIFIED; the mutant with `t < 1` REFUTED with (1/2, 1/2).
- **5** forced straddle: WV and RV each CERTIFIED with 7 nodes and a branch at the root.
- **10** a one-node cap: REFUSED (resources), charged C = 30 s.
- **12** tie: K8 at ε = 1/2 REFUTED at (1/2, 1/2), where all three logits are 1/2.
- **16** the static check holds, and it caught the float() planted in a copy of wva.py.

Bugs found in A by the calibration: **none**. A's decision files were not changed between 03:37:42Z and attempt 4;
they changed after it for speed (engine v2 to v5) and for a statistics count, each followed by a full run.sh (attempts
5 to 7). No K1–K9 query or red control ever missed, in any attempt. What changed between attempts was K10's generator (see
below). One defect outside A: the first logged stress invocation passed its arguments as one string, so zsh did not split
them; both runs failed before starting and are kept in calib/out/stress-1.log.

## Inputs ready for checker B (all in calib/out/attempt-4/)

- **CERT-FORMAT.md**: the specification B is written from, with the protocol, PREREG-2.md and PREREG-5.md.
- K1 to K9: `K1.cases.jsonl` + `K1.certs.jsonl` … `K9.*` (bundles, CERT-FORMAT section 10); `expect.jsonl` gives
  CALIB.md's expected verdict per id.
- **K10**: `K10.cases.jsonl` (1,000 exports and queries) and `K10.certs.jsonl` (A's 1,000 certificates: 447 CERTIFIED,
  553 REFUTED, 0 REFUSED). The certified trees hold 171 branch nodes, 78 Motzkin leaves and 55 Farkas leaves. 500 queries are
  clipped. Every activation appears (G 807, S 805, RELU 801, HAT 730, LINEAR 1,352 units), as do all three output
  kinds. Summary: `k10-summary.json`.
- Red controls 4, 6, 7, 8, 9: `red-for-B/RC*.cases.jsonl` + `RC*.certs.jsonl`, with `red-for-B/MANIFEST.json`. Each
  tampered certificate is expected to be REJECTed, and its untampered original (`…/clean`) to be ACCEPTed. RC9 has two
  stale cases: the hash mismatch, and the same change with the hashes rewritten (B's recomputation must reject it).

## Attempts (D8: every attempt kept; calib/out/runs.log has the clock of each)

Attempts 1 to 3, 5 and 6 are kept as `calib/out/attempt-N.tar.gz` (gzip -n of a tar), with the sha256 of every inner
file in `attempt-N.files.sha256` and of each archive in `ARCHIVES.sha256`; each archive was extracted and compared
with those lists before its folder was removed. Attempt 4 (B's inputs) and attempt 7 (the current engine) are plain.

- **attempt-1** (commands run by hand; run.sh did not exist yet): K1–K9 PASS; red controls PASS; K10 version 1 (plain
  random). 92% of K10 closed at the root or at the centre.
- **attempt-2** (run.sh): K10 version 2: larger radii, wrong labels 5% instead of 10%, and the grid probe added. Only 1
  Motzkin leaf and 3 Farkas leaves in 1,000.
- **attempt-3**: K10 version 3, which adds near-boundary biases and twin units (families 0 to 2). WV-A trees improved; RV-A
  had 4 Farkas leaves.
- **attempt-4**: K10 version 4, which adds family 3 (one straddling unit and a cancelling twin, exact or shifted by 1/8).
  **This is the K10 for B.**
- **attempt-5** (engine v2 and v3, after the first smoke probes): v2 starts each structural variable at the bound its
  cost favours, flips bounds without recomputing, and runs phase 1 once per RV node with every objective warm-started
  from the previous optimal basis; v3 updates the duals, reduced costs and basic values incrementally, with a full
  recomputation that must agree at every optimum (or the engine raises, a control refusal). K1–K9, red controls,
  static: PASS. K10: 0 verdicts differ from attempt 4 (3 witnesses, 4 trees).
- **attempt-6** (engine v5): v4 puts the free variables first in Bland's order (the RELU-w16 root LP that took 3,917 +
  3,487 pivots now takes 5 + 504, same optimal value); v5 forms the leaving row times G over that row's nonzero entries
  only (the RELU-w64 root LP: 25 s to 5 s, same pivots). PASS as above. K10: 0 verdicts differ from attempt 4.
  run.sh numbered this attempt 1, because the attempt-1 folder had just been archived; the folder was renamed, the
  correction is a line in runs.log, and run.sh now also skips a number whose archive exists.
- **attempt-7** (engine v5 plus a statistics fix): lpexact.solve reported only the phase-2 pivots of a feasible
  system, so WV-A's pivot counts were low. Every K1–K10 certificate is identical to attempt 6 outside `stats`.

## Timing smoke (calib/out/smoke-784/; engineering only, before the freeze, untrained networks)

Eight random 784→w→w→10 networks (make784.py, run in a separate torch venv: `torch.manual_seed(20261211)` and the
default `nn.Linear` init that round 1's code uses; H-BAND and H-STEP exported as G and S, RELU, HAT; w ∈ {16, 64}),
five synthetic inputs (3 dense, 2 sparse, pixels p/255, seeded), ε = 1/255, clipped, label = the network's own exact
argmax at x (no tie occurred), the 30 s CPU cap, one query at a time. run-2 (engine v5, run alone) is the reference;
run-1 (engine v3) ran partly beside scratch profiling. CPU ms per query, x0 to x4 (REFUSED = capped):

| arm, w | run-2 (v5) | capped | run-1 (v3) | capped |
|---|---|---|---|---|
| H-BAND 16 | 7, 23, 14, 15, 203 | 0 | 6, 27, 17, 18, 259 | 0 |
| RELU 16 | 90, 287, cap, 715, cap | 2 | 113, 465, cap, 4,296, cap | 2 |
| H-STEP 16 | 5, 5, 15, 496, 212 | 0 | 8, 7, 19, 711, 292 | 0 |
| HAT 16 | cap, 930, cap, 608, 671 | 2 | cap, 1,763, cap, 1,014, 1,000 | 2 |
| H-BAND 64 | 2,399, cap, 335, cap, 157 | 2 | 3,698, cap, 422, cap, 189 | 2 |
| RELU 64 | cap, 23,885, cap, cap, cap | 4 | all 5 capped | 5 |
| H-STEP 64 | 66, cap, 3,338, 23, 168 | 1 | 66, cap, 4,130, 26, 215 | 1 |
| HAT 64 | cap, cap, cap, cap, 1,759 | 4 | cap, cap, cap, cap, 7,220 | 4 |

run-2: 15 of 40 capped (run-1: 16). Uncapped verdicts: 10 CERTIFIED, 15 REFUTED (an untrained network's class flips
easily within 1/255). Certificates are 5 to 91 kB of JSON before gzip (stored gzipped in `run-N/certs/`). A capped query
overshoots C by at most 0.4 s (one pivot at w = 64), and is charged C. Before run-1, scratch probes on x0 at w = 16
measured engine v1 (as calibrated): RELU 5.6 s, HAT capped at the root; they are in smoke.log with the profiles that
led to each engine version and the variants tried and dropped.
- **stress-1** (calib/stress.py, information only): 3,000 cases (n ≤ 4, m ≤ 6) and 1,500 cases (n ≤ 6, m ≤ 14), with
  near-boundary biases: 0 refusals, 0 self-check rejections, 0 wrong grid points. 14 of the larger cases took ≥ 50
  nodes.

## Files

Decision code of A (the static check reads these): `units.py` (unit tables), `qnum.py` (rationals), `netform.py`
(export, query, box, levels), `forward.py` (exact forward), `lpexact.py` (the LP engine of 4.6), `wva.py` (WV-A),
`rva.py` (RV-A), `verify.py` (entry point, caps, certificate writer). Also: `cost.py` (the charge of a query),
`selfcheck.py` (A's own re-check, not B), `static_check.py`.
Documents: `CALIB.md` (hand computations, written 03:29:08Z before any code), `CERT-FORMAT.md` (03:30:46Z, before
any decision code), `PINS.json` (python-flint 0.9.0 wheel sha256 025fd4e7…21a0), this README, `SHA256SUMS`.
Calibration: `run.sh`, `calib/nets.py`, `calib/run_calib.py`, `calib/red_a.py`, `calib/k10.py`, `calib/stress.py`,
`calib/out/` (attempts 4 and 7 plain, the others archived, stress-1.log, runs.log, smoke-784/). Timing smoke:
`smoke/make784.py` (needs torch; builds the untrained exports), `smoke/run784.py` (A on them).

Reproduce: `PY=<python with python-flint 0.9.0> ./run.sh` writes the next attempt folder. Its exit status is the
verdict (D10). It takes about 20 s on the Mac.
