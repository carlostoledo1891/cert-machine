# PREREG-3 — Part A: GLIF1 in a finite window (the onset threshold, the spike schedule and count, what a bracket means); Part B: the branched dendritic unit

Part A (items G1-G10) is everything down to "Record (proposed)"; Part B (items B1-B5) is the last section, with its
own seen-list, objects, controls and scope. The verdict rule, the kernels and the seal are shared.

**Status.** Sealed by the commit that adds this file as `corpus/neuron-allen/PREREG-3.md`, 2026-12-10, before any proof of the items is attempted (rule I8). Drafted the same evening by a Claude agent (model opus), which wrote no proof. The operator's picks of 10 December 2026: G9 dropped (its outcome was already seen through both deciders), G10 kept. The lane lead's choices for Part B (method): B3 stays its own item beside B4; one writer per kernel writes both parts; the "at most B intervals along a line" statement is not pursued here. The scout row is the lane's (corpus/targets.json, human-neuron-lean-hol4-2026-12). The proofs come after the seal, by two writers working apart (rule D3).

The source of the statements is the research plan received on 2026-12-10, `notes/neuron-network-2026-12-10/PROGRAM.md`
(sha256 5a944bb8…), section 12.1-12.3; its statements are proposals there and are decided here. Every new theorem is
about the **same run** the first lane proved things about: the definitions of
`instruments/neuron-allen/lean/Neuron/Discrete.lean` (sha256 e559e6c4…, pinned by `certs/neuron-allen.json` and
`kcheck/SHA256SUMS`) and of `instruments/neuron-allen/hol4/glif1Script.sml` (00e447b6…) and `glif1ratScript.sml`
(be549e06…, both pinned by `hol4/check/SHA256SUMS` and `certs/neuron-allen-2.json`). None of those files is edited
(rule I6); the new proofs are new files that import them.

## What had been seen before this seal (I8)

- **The lane's records and their numbers.** `certs/neuron-allen.json` (sha256 1ea16f84…), `SUMMARY-A.md`, and the
  per-sweep outputs of both numerical deciders: `corpus/neuron-allen/RESULTS-A.jsonl` (d10e7b07…, decider A's
  `first_spike_update`, `N_steps` and `exact_count` on every long-square sweep) and `B-outputs.tar.gz` (12a7b8f9…,
  decider B's `steps` and `exact_spikes`). Both deciders agree on every field of all 1,218 GLIF1 models and 30,868
  long-square sweeps. **The per-sweep model spike counts are already observed.**
- **Both deciders already compute the count by the closed form this file states as G5:** decider A
  `count_in_window` (`instruments/neuron-allen/decider_a.py` 176-181: `1 + (N - K) // (n + K)`), decider B
  `exact_spike_count` (`decider_b.py` 210-218: `1 + (steps - hit) // (hit + model.n)`). Decider A's `--selftest` had
  checked that formula against a literal transcription of the AllenSDK loop on 400 random short cases. So G9 below can
  only confirm numbers already seen; what is new in G5 is a proof that the formula is the count of the run.
- **What the existing theorems already give** (Lean `Neuron.GLIF1`; HOL4 `glif1`, `glif1rat`): the closed form of the
  free run (`free_eq`, `glif_free_closed`), the first spike step as the least `k` with `(I/G)(1−q^k) > θ`
  (`first_spike_iff`, Lean only), the rheobase iff (`rheobase`, `glif_rheobase`, `glif_rheobase_rat`), the gap
  `≥ n+1` (`spike_gap`), and the exact next spike `j + n + K` after any spike `j` (`isi_eq`; HOL4 `glif_isi_exact`,
  over `real` only). G4 and G5 extend `isi_eq` to the whole schedule and the count.
- **The drafter's preflight on toy numbers** (outcome-blind, no Allen file read): the hand computation in
  `window/HAND-CALC.md` (this folder) and `toy_check.py`, a Python `fractions` transcription of Discrete.lean's `next` and of
  the AllenSDK loop, run on 4 toy cases and 102,745 randomized (parameters, N) cases on 2026-12-10: 0 mismatches
  between the transcribed run's count, the closed form, the SDK loop's count and the window iff. A test, not a proof.
- **The bracket convention of the existing records** (read in the code, below under G8): `(L, U]`, verdict
  "inside" iff `L < θG ≤ U`.
- No proof of any item below has been written or attempted.

## The objects (statement first, D5)

Over an ordered field `K` (Lean: `[Field K] [LinearOrder K] [IsStrictOrderedRing K]`, plus `[Archimedean K]` where
marked; the instances at `ℚ` and `ℝ` stated as the first lane did) and over HOL4's `rat` (required) and `real`
(allowed as a route):

- Parameters `p = (C, G, dt, θ, n)`, `n : ℕ`; the hypotheses **Hyp p**: `0 < C`, `0 < G`, `0 < dt`, `0 < θ`,
  `0 < dt·G/C < 1` (Lean `Hyp`; HOL4 `glif_hyp`, `q_hyp`). The current `I` is any element of the field (any sign)
  unless an item says otherwise.
- `q = 1 − dt·G/C` (Lean `decay p`); under Hyp, `0 < q < 1`.
- The run, the spike and the free run **exactly as defined in Discrete.lean** (`step`, `next`, `run`, `Spike`,
  `free`) and in glif1/glif1rat (`glif_step`, `glif_next`, `glif_run`, `glif_spike`; `q_step`, `q_next`, `q_run`,
  `q_spike`). The reading of "reset to 0 and n steps are skipped" is Discrete.lean's (lines 16-18): after a spike at
  step `k`, steps `k+1, …, k+n` carry no update and no spike, and step `k+n+1` is the first update from the reset
  value 0. `run 0` is the state before any update; step `k ≥ 1` is the state after the `k`-th clock step.
- **The window threshold** `R_N = θ·G / (1 − q^N)` for `N ≥ 1`.
- **The first spike step** `K`: a hypothesis `Spike K ∧ ∀ i < K, ¬ Spike i` (as in `isi_eq`), never a choice
  function, so no item depends on how `K` is computed.
- **"A spike by step N"**: `∃ k, k ≤ N ∧ Spike k`.
- **The count** `count N = #{k ∈ ℕ : 1 ≤ k ≤ N ∧ Spike k}` (Lean: `((Finset.Icc 1 N).filter (Spike p I)).card`,
  classical decidability; HOL4: `CARD {k | 1 ≤ k ∧ k ≤ N ∧ q_spike p cur k}`). `/` on ℕ is floor division (Lean
  `Nat.div`, HOL4 `DIV`); `N − K` is used only where `K ≤ N`.
- **The AllenSDK loop, transcribed** (for G6; a statement translation, named in the record and challenged by RC6,
  rule D4). From `glif_neuron.run` (`notes/neuron-scout-2026-12-10/sources/allensdk-glif_neuron.py`, sha256
  12361de0…, lines 383-449) under the lane's GLIF1 readings (decider A header R5-R9): state `(t, v, S)` with `t ∈ ℕ`,
  `v` in the field, `S` a list of ℕ; start `(0, 0, [])`; while `t < N`: let `v1 = step v`; if `θ < v1` then
  `(t + n + 1, 0, S ++ [t])` else `(t + 1, v1, S)`; at `t ≥ N` return `S`. (The source's `bad_reset_flag` break
  needs `θ < 0`, excluded by Hyp; the source's NaN bookkeeping of `voltage_out` does not touch `t`, `v` or `S`.)
  `sdk N` is the returned list. Termination: `t` strictly increases.

## The items

**G1 · the closed form before the first spike, and monotonicity.**
(a) For every `C ≠ 0`, `G ≠ 0`, `θ`, `n`, `I`, `k`: if `∀ i < k, ¬ Spike i` then
`run k = ((I/G)·(1 − q^k), 0)` (Lean: the pair; HOL4: `q_run p cur k = QLive (cur / qGm * (1 − q pow k))` over
`rat`, and the same over `real`).
(b) Under Hyp and `0 ≤ I`: `free k ≤ free (k+1)` for every `k`; under Hyp and `0 < I`: `free k < free (k+1)`.

**G2 · the finite-window firing threshold.** Under Hyp, for every `I` and every `N : ℕ`:
(a) if `1 ≤ N`: `(∃ k, k ≤ N ∧ Spike k) ↔ I > θ·G / (1 − q^N)`;
(b) the multiplicative form, for every `N` (no lower bound): `(∃ k, k ≤ N ∧ Spike k) ↔ θ·G < I·(1 − q^N)`;
(c) `N = 0`: `¬ ∃ k, k ≤ 0 ∧ Spike k`;
(d) if `I ≤ θ·G`: for every `N`, `¬ ∃ k, k ≤ N ∧ Spike k`;
(e) the strict boundary: if `1 ≤ N` and `I = θ·G / (1 − q^N)`, then `¬ ∃ k, k ≤ N ∧ Spike k` and `Spike (N+1)`
(the first spike is at step `N + 1` exactly).

**G3 · the window threshold falls to the rheobase.** Under Hyp:
(a) for every `N ≥ 1`: `θ·G < R_N`;
(b) `R_1 = θ·C / dt`;
(c) for every `N ≥ 1`: `R_{N+1} < R_N`;
(d) `[Archimedean K]` (HOL4: over `rat`): for every `ε > 0` there is `N₀` such that for every `N ≥ N₀`,
`R_N < θ·G + ε`.

**G4 · the event schedule.** Under Hyp, for every `I` and every `K` with `Spike K ∧ ∀ i < K, ¬ Spike i`:
(a) `1 ≤ K`;
(b) for every `k`: `Spike k ↔ ∃ m : ℕ, k = K + m·(n + K)`.
The period is **p = n + K** (derived in HAND-CALC.md section 2).

**G5 · the spike count in a window, closed form equals the run's count.** Under Hyp, for every `I`:
(a) for every `K` with `Spike K ∧ ∀ i < K, ¬ Spike i` and every `N`:
`count N = if N < K then 0 else 1 + (N − K) / (n + K)`;
(b) if `I ≤ θ·G`: `count N = 0` for every `N`;
(c) for every `N ≥ 1`: `1 ≤ count N ↔ I > R_N`;
(d) for every `N`: `#{k : k ≤ N ∧ Spike k} = count N` (counting from step 0 or step 1 gives the same number).

**G6 · the count against the AllenSDK loop's indexing.** Under Hyp, for every `I` and every `N`:
(a) `sdk N` is the list, in increasing order, of `k − 1` for the `k` with `1 ≤ k ≤ N` and `Spike k` (Lean:
`sdk N = ((List.range' 1 N).filter (fun k => Spike k)).map (· − 1)` with classical decidability, or an equivalent the
writer states and proves equal; HOL4: the same with `FILTER`, `MAP`, and a `GENLIST`/range of its choice, stated);
(b) `length (sdk N) = count N`;
(c) for `K` as in G4, the `m`-th recorded index (from 0) is `K − 1 + m·(n + K)` whenever `K + m·(n+K) ≤ N`.
So Lean step `k` is the SDK's grid index `k − 1`, and a window of `N` grid indices `0 … N−1` is Lean's steps `1 … N`.

**G7 · bracket semantics (PROGRAM 12.3).**
(a) In any linear order (Lean: `[LinearOrder α]`; HOL4: `rat`), for every predicate `S` and every `R`, `L`, `U`:
if `∀ x, S x ↔ R < x`, `¬ S L` and `S U`, then `L ≤ R ∧ R < U`, i.e. `R ∈ [L, U)`.
(b) The finite window: under Hyp, for `N ≥ 1` and every `L`, `U`: `(¬ ∃ k ≤ N, Spike_L k) ∧ (∃ k ≤ N, Spike_U k)
↔ L ≤ R_N ∧ R_N < U` (`Spike_x` is `Spike` at current `x`). Both directions: the model reproduces "no spike at `L`,
a spike at `U`" within `N` steps exactly when `R_N ∈ [L, U)`.
(c) The infinite horizon: under Hyp (`[Archimedean K]`), `(¬ ∃ k, Spike_L k) ∧ (∃ k, Spike_U k) ↔ L ≤ θ·G ∧
θ·G < U`.
Different windows `N` give different `R_N` (G3c), so two sweeps of different length need not share one `R`.

**G8 · what the existing bracket means, decided as written (never relabelled).**
The existing records use **`(L, U]` with "inside" iff `L < R ≤ U`, where `R = θ·G`** (the model's rheobase, not a
window threshold) and `L`, `U` are the cell's measured amplitudes (largest with no spike, smallest with a spike).
Sources: `corpus/neuron-allen/PREREG.md` 41-42 ("(largest long-square amplitude with no spike, smallest with a
spike]"); `instruments/neuron-allen/decider_a.py` 53-56 (R12) and 257 (`"inside" if L < R_pA <= U else ("below" if
R_pA <= L else "above")`); `decider_b.py` 259-267 (`modeled <= lower` below, `modeled > upper` above, fields
`lower_exclusive_pA`, `upper_inclusive_pA`); `certs/neuron-allen.json` 170 and 322 (the sealed text) and the control
`c6-bracket-edges` at 577-578 and 1130-1131 ("(140, 160] holds R = 160 (upper end closed), (160, 170] puts R = 160
below (lower end open)"). That verdict classifies where the number `θ·G` lies among the cell's amplitudes. It stays
in its record unchanged. The items:
(a) for every `L`, `R`, `U` in a linear order: `(L < R ∧ R ≤ U ∧ R ≠ U) ↔ (L ≤ R ∧ R < U ∧ R ≠ L)`: the two
conventions differ only when `R` is an endpoint;
(b) the upper end: under Hyp, if `θ·G = U` then for every `N`, `¬ ∃ k ≤ N, Spike_U k`: an old "inside" with
`R = U` names a model that does not spike, in any window, at the cell's smallest spiking amplitude;
(c) the lower end: under Hyp, if `θ·G = L` then `¬ ∃ k, Spike_L k`: the model's no-spike at `L` agrees with the
cell, though the old verdict there is "below";
(d) the old reading is not the theorem: the statement "if `∀ x, S x ↔ R < x`, `¬ S L` and `S U` then `L < R ∧ R ≤ U`"
is false (witness: `S x :⇔ 0 < x`, `R = L = 0`, `U = 1`); its negation is proved (this is also red control RC10).
`(L, U]` is the right convention for a rule "spike iff `I ≥ R`"; GLIF1's rule is strict (`>`, decider A R5;
`Spike` in Discrete.lean), so under it the bracket is `[L, U)`.

**G9 · DROPPED on the operator's pick (10 December 2026): its outcome was already seen through both deciders. The text
below is kept so the numbering holds; nothing decides it.** (As drafted: the closed form on the Allen sweeps, by a third
route.) For each of the 1,218 GLIF1 models (174 human, 1,044 mouse) and each of its long-square sweeps (4,657 +
26,211), with the decimal strings read as exact rationals (the lane's primary reading) and `I = amplitude · 10⁻¹² A`,
`N = ⌈duration/dt⌉` (the lane's reading W, decider A R9): the count given by G5(a), with `K` and `count N ≥ 1`
decided by the exact comparisons of G2(b) (one exact power `q^N` to decide whether any spike falls in the window,
then bisection on `[1, N]` with exact powers for `K`), equals decider A's `exact_count` (RESULTS-A.jsonl) and decider
B's `exact_spikes` (B-outputs.tar.gz) on every sweep. Both outputs were seen before this seal and already agree with
each other. Models outside Hyp, or with `El ≠ 0`, `init_voltage ≠ 0` or nonzero `init_AScurrents`, are listed and
not decided by G9 (REFUSED for statement, each with its reason). Proposed third route: a Lean 4 executable in the
same project that evaluates the G5 closed-form function defined in the proved file, on `ℚ` (GMP-backed); its trust is
the Lean compiler and runtime, not the kernel, and it is recorded so. It is written without reading decider A or B.

**G10 · (outcome NOT seen) window against asymptote on the amended bracket.** For each
model whose bracket is formed under Amendment 1's reading (null read as 0, all amplitudes; decider A's bracket, the
only one formed): (i) whether `θ·G` equals `L` or `U` exactly (the endpoint cases of G8); (ii) whether any of the
cell's long-square amplitudes `A` lies in `[θ·G, R_{N_A}]` (`N_A` from that sweep's duration), the only amplitudes at
which the asymptotic rheobase and the window threshold of G2 classify the model differently. Reported as counts,
human and mouse apart, beside the old verdicts; it inherits Amendment 1's status (made after its numbers were seen,
decides nothing the sealed reading leaves open) and changes no old verdict.

## The deciders (two kernels, rule D3)

- **Lean 4** (leanprover/lean4:v4.35.0, Mathlib 56a00585…, the lane's toolchain): new files under
  `instruments/neuron-allen/lean/Neuron/Window/` (red controls under `Neuron/Window/Red/`) that `import
  Neuron.Discrete` and use its definitions; `Discrete.lean`, `Neuron.lean` and the first lanes' `kcheck/`, `check2/`
  are not edited; the new modules are built by name, as `check2/run2.sh` did. Checks: `#print axioms` of every item
  read by a checker that admits only `propext`, `Classical.choice`, `Quot.sound` (as `check2/axioms_check.py`); the
  export by `leanexport`, accepted by **nanoda** and **con-leche**; a tampered export refused by both.
- **HOL4** (trindemossen-2-v10, the lane's build): new theories under `instruments/neuron-allen/hol4/window/` with
  ancestors `glif1` and `glif1rat`, the items stated over `rat` (a `real` statement is allowed as a route, and the
  `rat` one may follow from it through `real_of_rat` as glif1rat does). Checks: a **tag check** that reads every
  theorem of the new theories from disk and admits oracle `DISK_THM` only, no axiom and no hypothesis; a **statement
  check** holding each item's HOL4 statement to a text written from this file, by term identity, with its own red
  control (as `hol4/net/stmtcheck.sml`).
- **Apart.** Two Claude agents (model opus), one per kernel. The Lean writer gets this file, `window/HAND-CALC.md`,
  Discrete.lean and Mathlib; the HOL4 writer gets this file, `window/HAND-CALC.md`, glif1Script.sml, glif1ratScript.sml,
  `hol4/STATEMENTS.md` and HOL4's libraries. Neither sees the other's new files until both have reported. G6's loop
  transcription is the one in this file, shared by both on purpose (rule D4), named in the record, and challenged by
  RC6. G10's two implementations are written after the seal by two further Claude agents (model opus), apart, from this
  file alone.

## Verdicts

- **CERTIFIED**: both kernels accept the item as written (each sub-item counted). G10: the counts are produced by two implementations that
  agree (the second written from this file alone), and every control fired.
- **REFUTED**: a kernel accepts the negation of the item as written (one kernel suffices; the second is asked to
  confirm, and its outcome is reported).
- **REFUSED**: anything else, with its kind (resources when a writer runs out; statement when an item turns out to
  be ill-posed as written, with the reason, and it is not rewritten into a provable one here: a corrected statement is
  a numbered amendment and a new item; control when a required control does not fire or two computations disagree:
  for G9 a mismatch on any sweep is listed with a minimal reproducer, PROGRAM 11.6, and the record never changes
  decider A's or B's numbers).

## Red controls (rule I9), each must fire

In each kernel unless marked. "Fires" means: the variant, with the true item's proof unchanged, fails to build, and
the variant's negation is proved at the stated witness. Witnesses use the toy parameters of HAND-CALC.md:
`C = 1`, `G = 1/2`, `dt = 1`, `θ = 1` (`q = 1/2`).

- **RC1 · ≥ in the window iff.** G2(a) with `I ≥ θG/(1−q^N)`. Witness `n = 2`, `I = 2/3`, `N = 2`: `I = R_2`, no
  spike by step 2 (`V_2 = 1 = θ`).
- **RC2 · N = 0 in the division form (Lean only).** G2(a) without `1 ≤ N`. Witness `n = 2`, `I = 1`, `N = 0`: Lean's
  `x / 0 = 0` makes the right side `1 > 0`, the left side is false. (HOL4's rational division by zero is not used as
  a witness; this control is not run there.)
- **RC3 · period p + 1.** G4(b) with `n + K + 1`. Witness `n = 2`, `I = 3/4` (`K = 2`): `Spike 6`, and `6` is not
  `2 + 5m`.
- **RC4 · period p − 1.** G4(b) with `n + K − 1`. Same witness: `5 = 2 + 3·1`, and `¬ Spike 5`.
- **RC5 · the count ±1.** (i) G5(a) with `(N − K)/(n + K + 1)`: witness as RC3 at `N = 6` (count 2, variant 1);
  (ii) the window shifted by one, `if N − 1 < K then 0 else 1 + (N − 1 − K)/(n + K)`: at `N = 2` (count 1, variant 0).
- **RC6 · the SDK skip mis-read.** G6(a) for the loop with `t + n` in place of `t + n + 1`. Witness as RC3, `N = 6`:
  that loop returns `[1, 4]`, the run gives `[1, 5]`.
- **RC7 · a cheat is caught.** A theorem closed by `sorry` (Lean) or `cheat` (HOL4) is refused by the axiom checker
  (Lean) or the tag check (HOL4).
- **RC8 · the checkers refuse.** Lean: an export with one item's statement changed is refused by nanoda and by
  con-leche. HOL4: the statement check refuses a theorem whose statement differs from its text.
- **RC9 · (dropped with G9) a planted wrong count.** A copy of RESULTS-A.jsonl with one sweep's `exact_count` raised by 1
  must show as exactly one mismatch.
- **RC10 · the old convention is not the theorem.** G8(d) is the control: the `(L, U]` conclusion under the strict
  rule must be refuted at its witness.

A control that does not fire makes every item of that kernel REFUSED for control (G9 and G10: their own items).

## Out of scope, stated so it is not read in

- GLIF2-GLIF5 (threshold adaptation, after-spike currents, reset rules other than `zero`); `El ≠ 0`, `init_voltage
  ≠ 0`, nonzero initial after-spike currents and `θ ≤ 0` (the source's bad-reset break) are outside Hyp.
- The continuous model (`Neuron/Continuous.lean`) and any timestep-refinement statement.
- The correspondence with AllenSDK on raw data, the stimulus vector the SDK builds, and reading W itself (`N =
  ⌈duration/dt⌉` grid steps from `V₀ = 0` at onset): a separate pre-registration on raw data
  (`notes/neuron-next-2026-12-10/raw-bridge/`). G6 proves the transcribed loop's indexing, not that the transcription is
  the Python program; that rests on reading (gaps first, D11).
- Any statement about a living cell, a fit or a rate of agreement. Nothing here changes a verdict of
  `certs/neuron-allen.json`, `-2` or `-3`.
- Floating point: the binary64 reading is not re-examined.

## Budget

Local Mac only; no pod, no paid compute. Writers: two Claude agents (model opus), one per kernel; a third for G9 if
kept. G9's computation, if kept: about 30,868 sweeps, one exact power `q^N` (`N ≈ 20,000`) per sweep plus a
bisection of about 15 exact powers when a spike falls in the window; expected minutes to an hour on the Mac (decider
A took 315 CPU s for all models with a float-guided search).

## Record (proposed)

`certs/neuron-allen-4.json`, written by `tools/record-lane-v3.js` from `corpus/neuron-allen/lane4.plan.json`, with a
battery row and shelf rows (rule I5); readers for the Lean and HOL4 logs that share no code (as `read_a3.py` /
`read_b3.mjs`), each planting failing lines in a copy of the logs at every `--check`.

---

# Part B — the branched dendritic unit (PROGRAM N08), items B1-B5

## Source and what had been seen before this seal (I8)

- **Source.** `notes/neuron-network-2026-12-10/PROGRAM.md` (sha256 5a944bb8…) section 9, N08, lines 579-593: the
  family `h = 1{ Σ_{j=1..B} g_j·D_j(W_j·x + c_j) ≥ θ }`, "begin with B = 2 or 4", "specify signs and constraints on
  gains, branch fan-in, parameter sharing, and whether branches overlap", "use interval bounds on branch sums for a
  first verification attempt. Record dependency-related overestimation rather than calling every unresolved bound a
  failure of the model." Its statements are proposals; the items below are ours, decided here.
- **The definitions are PREREG-2's**, unchanged: `corpus/neuron-allen/PREREG-2.md` (sha256 6942d8ea…) lines 16-18
  (`G`, `D_{b,d}`, `H_{b,d,g,θ}`), the nominal point at line 19, and Amendment 1's readings (`H`, `G` take the values
  0 and 1 in ℝ in Lean; `H(z)` as a statement is `H(z) = 1`; `v·x` is `Σᵢ vᵢxᵢ`). In the kernels: Lean
  `instruments/neuron-allen/lean/Neuron/Gate/Interval.lean` (sha256 008fa8ed…) lines 21 (`ind`), 27 (`D`), 30 (`H`),
  33 (`G`); HOL4 `instruments/neuron-allen/hol4/net/netScript.sml` (sha256 b0a1293e…) lines 24-41 (`ind_def`,
  `G_def`, `D_def`, `H_def`; there `H` and `G` are predicates). Both files are pinned by `certs/neuron-allen-3.json`
  and are not edited (I6); Part B's proofs import them.
- **What PREREG-2 already proved** (record `certs/neuron-allen-3.json`, 17 of 17 CERTIFIED): N1 (`H` is an interval
  of `z` for `0 < θ < g`), N2 (the affine-input family of one `H` equals that of `G`), N3 (exact XOR condition for one
  unit on two weighted inputs), N9 (parity trees of `G` gates, each gate one unit). Part B asks what one soma summing
  several analog branches adds; B1 is new and is not implied by N3 or N9.
- **The drafter's preflight** (outcome-blind, no data, no kernel): `window/HAND-CALC-B.md` and `toy_check_b.py` in this
  folder, run on 2026-12-10 (exit 0): the hand proof of B1 and an exact Fourier–Motzkin check (0 of 16 side patterns
  feasible for odd and for even 3-bit parity; the same code finds all 16 two-input functions feasible); the B2 table
  decided by exact exp enclosures (16 of 16, and 4 of 4 one-input); the B4 design checked exactly for `B = 1 … 6`,
  every `n ≤ 2B` (odd sums ≥ 0.7104, even sums ≤ 0.01802), all inputs enumerated for `B = 2`, `n = 3, 4`; the B5
  enclosure tested on 40,000 random points (0 outside; the naive enclosure: 8,178 outside); the B5(e) example.
  Candidates the drafter could not settle were dropped (listed at the end of this part).
- No proof of any item below has been written or attempted.

## The objects (statement first, D5)

Reals throughout (Lean `ℝ`; HOL4 `real`), as in PREREG-2. Inputs `x : Fin n → Bool`, read through `ind`.

- **One unit** with parameters `w : Fin n → ℝ`, `c, b, d, g, θ : ℝ`: `U(x) = H_{b,d,g,θ}(Σᵢ wᵢ·ind(xᵢ) + c)`.
  Constraint: `d > 0`. No sign constraint on `g` or `θ` unless an item states one.
- **The branched unit (N08, one soma)** with `B ≥ 1` branches, branch `j` having `w_j : Fin n → ℝ`, `c_j, b_j, d_j,
  g_j : ℝ`, and a soma threshold `θ`: `h(x) = 1` iff `Σ_{j=1}^{B} g_j·D_{b_j,d_j}(Σᵢ w_{j,i}·ind(xᵢ) + c_j) ≥ θ`, else
  0 (HOL4: the predicate). Constraints, fixed here:
  - **gains:** `d_j > 0` always; `g_j > 0` (excitatory branches) in the constructions B3 and B4; any sign in B1 (one
    unit) and B5 (the enclosure);
  - **fan-in and overlap:** every branch may read every input (full fan-in); a branch that ignores an input has weight
    0 there, so restricted fan-in is a special case; branches may read the same inputs (overlap allowed);
  - **sharing:** none required. The constructions of B3 and B4 happen to share `w`, `b`, `d`, `g` across branches and
    differ only in `c_j`; that is a property of the witness, not a constraint of the family;
  - `c_j` and `b_j` are kept separate (as N08 and PREREG-2 write them), although `D_{b}(z + c) = D_{b − c}(z)`.
- **Parity** `par(x)` is true iff an odd number of the `xᵢ` are true (Lean: e.g. `Odd ((Finset.univ.filter (x ·)).card)`
  or a fold of `xor`; HOL4: the writer's choice, stated and held to this text by the statement check).
- **"Computes f"**: for every `x : Fin n → Bool`, `U(x) = ind(f x)` (resp. `h(x) = ind(f x)`; HOL4: `U x ⇔ f x`).
- **The nominal point** of PREREG-2: `b = 39`, `d = 117/10`, `g = 1`, `θ = 1/2`.
- **Boxes and enclosures** (B5): a box is `lo, hi : Fin n → ℝ` with `lo ≤ hi` coordinatewise; for a branch,
  `zlo = c + Σᵢ (if 0 ≤ wᵢ then wᵢ·loᵢ else wᵢ·hiᵢ)`, `zhi = c + Σᵢ (if 0 ≤ wᵢ then wᵢ·hiᵢ else wᵢ·loᵢ)`;
  `Denc = (0, 0)` if `zhi ≤ b`, `(D(zhi), D(zlo))` if `b < zlo`, `(0, 1)` otherwise; the branch enclosure is
  `(g·Dlo, g·Dhi)` if `0 ≤ g`, `(g·Dhi, g·Dlo)` if `g < 0`; `(SLO, SHI)` is the sum of the branch enclosures.

## The items

**B1 · one unit cannot compute 3-bit parity.**
(a) For every `w : Fin 3 → ℝ`, `c : ℝ` and every convex `J ⊆ ℝ` (Lean: `Convex ℝ J` or `J.OrdConnected`; HOL4: `∀ y z
t. y ∈ J ∧ z ∈ J ∧ y ≤ t ∧ t ≤ z ⇒ t ∈ J`), there is `x : Fin 3 → Bool` with `¬ (Σᵢ wᵢ·ind(xᵢ) + c ∈ J ⇔ par x)`; and
the same with `¬ par x` in place of `par x`.
(b) For every `w : Fin 3 → ℝ`, `c, b, g, θ : ℝ` and `d > 0`, there is `x : Fin 3 → Bool` with
`H_{b,d,g,θ}(Σᵢ wᵢ·ind(xᵢ) + c) ≠ ind(par x)`.

**B2 · one unit computes every function of one or two inputs, at the nominal point.**
(a) For each of the 16 functions `f : Bool → Bool → Bool`, the unit `x ↦ H_{39, 117/10, 1, 1/2}(w₁·ind x₁ + w₂·ind
x₂ + c)` with `(w₁, w₂, c)` from this table computes `f` (columns `f(x₁, x₂)` at `(F,F), (F,T), (T,F), (T,T)`):

| f | (w₁, w₂, c) | f | (w₁, w₂, c) | f | (w₁, w₂, c) | f | (w₁, w₂, c) |
|---|---|---|---|---|---|---|---|
| 0000 | (0, 0, 0) | 1111 | (0, 0, 43) | 0011 | (43, 0, 0) | 0101 | (0, 43, 0) |
| 1100 | (−43, 0, 43) | 1010 | (0, −43, 43) | 0001 | (43, 43, −43) | 0110 | (43, 43, 0) |
| 1001 | (−43, 43, 43) | 1000 | (−43, −43, 43) | 0010 | (43, −43, 0) | 0100 | (−43, 43, 0) |
| 0111 | (3, 3, 38) | 1110 | (−3, −3, 44) | 1011 | (3, −3, 41) | 1101 | (−3, 3, 41) |

(b) For each of the 4 functions `f : Bool → Bool`, `x ↦ H_{39, 117/10, 1, 1/2}(w·ind x + c)` with `(w, c)` = `(0, 0)`
(false), `(0, 43)` (true), `(43, 0)` (identity), `(−43, 43)` (negation) computes `f`.
With B1(b), 3 is the least number of inputs at which some Boolean function is out of reach of one unit.

**B3 · two branches compute 3-bit and 4-bit parity (B = 2).** For `n ∈ {3, 4}`, the branched unit with `B = 2`,
`w₁ = w₂ = (43, …, 43)`, `c₁ = 0`, `c₂ = −86`, `b₁ = b₂ = 39`, `d₁ = d₂ = 117/10`, `g₁ = g₂ = 1`, `θ = 1/2` computes
`par` on `{0,1}^n`.

**B4 · B branches compute parity of every n ≤ 2B bits.** For every `B ≥ 1` and every `n ≤ 2B`, the branched unit with
`B` branches, branch `j ∈ {1, …, B}` having `w_j = (43, …, 43)`, `c_j = −86·(j − 1)`, `b_j = 39`, `d_j = 117/10`,
`g_j = 1`, and `θ = 1/2`, computes `par` on `{0,1}^n`. (B3 is its instance `B = 2`; B3 is kept as its own item so the
first step N08 names is decided even if B4 is refused.)

**B5 · the interval enclosure of a branch sum is sound; where it is not decisive.** For every `n`, `B`, branch
parameters with `d_j > 0` (any signs of `w`, `c`, `b`, `g`), soma `θ` and box `lo ≤ hi`:
(a) for every branch and every real `x` with `lo ≤ x ≤ hi`: `zlo ≤ Σᵢ wᵢxᵢ + c ≤ zhi`;
(b) for every `b`, `d > 0`, `zlo ≤ zhi` and `z ∈ [zlo, zhi]`: `Dlo ≤ D_{b,d}(z) ≤ Dhi` (the D enclosure above);
(c) for every real `x` in the box: `SLO ≤ Σ_j g_j·D_{b_j,d_j}(w_j·x + c_j) ≤ SHI`;
(d) if `θ ≤ SLO`, the soma fires at every real `x` in the box; if `SHI < θ`, it fires at none; and (c) and (d) hold
with `SLO`, `SHI` replaced by any `L ≤ SLO`, `U ≥ SHI` (outward-rounded bounds stay sound);
(e) the enclosure is not complete: for `n = 1`, `B = 2`, the box `[0, 1]`, branch 1 `w = 1`, `c = 0`, `b = −1`,
branch 2 `w = −1`, `c = 0`, `b = −2`, `d = 1` and `g = 1` on both, `θ = 2/5`: the soma fires at every `x ∈ [0, 1]`,
yet `SLO < θ ≤ SHI` (here `SLO = 2e^{−2}`, `SHI = 2e^{−1}`). An unresolved box is a limit of the method
(dependency overestimation), recorded as such, not a failure of the model (N08).

## The deciders, verdicts and seal

As in Part A: two Claude agents (model opus), one per kernel, written apart; new files only. Lean under
`instruments/neuron-allen/lean/Neuron/Branch/` (red controls under `Branch/Red/`), importing `Neuron.Gate.Interval`;
HOL4 under `instruments/neuron-allen/hol4/branch/` with ancestor `net` (and `netexp` if its exp bounds are used). Kernel
checks as in Part A (axioms checker, nanoda and con-leche on the export, a tampered export refused; HOL4 tag check
DISK_THM only and a statement check by term identity). The Lean writer of Part B gets this file, window/HAND-CALC-B.md,
Interval.lean and Mathlib; the HOL4 writer gets this file, window/HAND-CALC-B.md, netScript.sml, netexpScript.sml and HOL4's
libraries. The same verdict rule (CERTIFIED, REFUTED, REFUSED with its kind). The B2 table, the B3/B4 constants and the
B5(e) example are part of the statements: a wrong entry is not repaired here (an amendment and a new item).

## Red controls of Part B (rule I9), each must fire in each kernel

"Fires" as in Part A: the false variant fails to build with the true item's proof, and its negation is proved at the
stated witness. Numeric witnesses are at the nominal point unless stated.

- **RB1 · B1 one size down is false.** "No unit computes 2-bit parity" is refuted: `w = (43, 43)`, `c = 0` computes
  XOR (z = 0, 43, 43, 86).
- **RB2 · B1(a) without convexity is false.** With `J = {1, 3}`, `w = (1, 1, 1)`, `c = 0`: `ℓ(x) ∈ J ⇔ par x` for all
  `x`.
- **RB3 · a wrong table entry.** B2(a) with OR given `(3, 3, 44)` in place of `(3, 3, 38)` is false at `(T, T)`:
  `z = 50`, `D(50) = e^{−11/11.7} < 1/2`, but OR is true.
- **RB4 · B4 one bit further is false.** B4 with `n ≤ 2B + 1` is false at `B = 1`, `n = 3`, `x = (T, T, T)`: `z = 129`,
  `D = e^{−90/11.7} < 1/2`, parity true.
- **RB5 · the offset 43 instead of 86.** B3 with `c₂ = −43` is false at `n = 3`, `x = (T, T, F)`: branch 2 sees `z = 43`,
  the soma fires, parity false.
- **RB6 · D treated as decreasing everywhere.** B5(b) with `Denc = (D(zhi), D(zlo))` in every case is false at `b = 0`,
  `d = 1`, `[zlo, zhi] = [−1, 1]`, `z = 1/2`: the upper bound is `D(−1) = 0 < e^{−1/2} = D(1/2)`.
- **RB7 · no sign split.** B5(a) with `(w·lo + c, w·hi + c)` is false at `n = 1`, `w = −1`, `c = 0`, box `[0, 1]`,
  `x = 0`: `0 > −1`.
- **RB8 · the wrong strictness in the decision.** B5(d) with "`SHI ≤ θ` decides 0" is false: one branch, `w = 0`,
  `c = 0`, `b = 0`, `d = 1`, `g = 1`, `θ = 0`, any box: `SHI = 0 ≤ 0`, but the soma fires (`0 ≥ 0`).
- **RB9 · a cheat is caught; RB10 · the checkers refuse** — as Part A's RC7 and RC8, on Part B's files.

## Dropped candidates (not settled by the drafter; not items)

- The exact parameter region of two-branch units that compute 3-bit parity (B3 gives one point only).
- Whether `2B` is the limit for `B ≥ 2`, e.g. whether any two-branch unit computes 5-bit parity (settled only for
  `B = 1`, by B1).
- "Along any line the firing set is a union of at most `B` intervals": a hand argument for `B = 2` with positive
  gains only; not checked exactly, not argued for `B ≥ 3`.

## Out of scope of Part B

Training, learning or generalization claims, trained networks, Fashion-MNIST, the control with ordinary activations
and the ADA/PyNADA comparison (all belong to the network lane, each with its own pre-registration); counts of branch
computations; any claim about a living dendrite (the nominal point is PREREG-2's synthetic model coordinates); rational
or floating evaluation of `exp` in a verifier (B5 is about the real-valued enclosure; B5(d)'s widening clause is what
an outward-rounded implementation would rely on, and that implementation is not decided here).

Budget: local Mac only, no pod; the same two writers as Part A or two more, the operator's choice.

## Amendments

**Amendment 1 (2026-12-11T01:41:57Z), G10's separation clause only, written after both G10 implementations had reported and after the lane lead had read their outputs (in both: 77 human and 558 mouse brackets, 1,918 and 12,793 sweeps decided, 0 on an edge, 0 in the band, 0 undecided) and both kernel writers' reports.**
The sealed text asks for G10's two implementations "apart, from this file alone". Neither opened the other's folder.
Each read more than this file, as its README says:
- implementation 1 read decider A's amended bracket (L and U) from RESULTS-A.jsonl, the bracket G10 names. It
  adopted decider A's readings R1-R14 from the header of decider_a.py, and while learning the file's layout it printed
  one full record of RESULTS-A.jsonl, with decider A's count and verdict fields;
- implementation 2 read PREREG.md with its Amendment 1, SWEEPS-SCHEMA.md, DATA-PINS.json, fetch_allen.py lines
  110-175 and decider_a.py lines 1-80. It formed the bracket itself from the decoded sweep tables and calibrated against
  Amendment 1's published old-verdict counts.

Change: for G10 only, "from this file alone" is read as "from this file and the inputs and readings it names (decider
A's amended bracket in RESULTS-A.jsonl, the lane's readings R1-R14, the lane's data pins), never opening the other
implementation's folder". Revision 1 keeps the sealed text: G10's items are REFUSED for control. Revision 2 applies
this amendment. No kernel item, no control and no other clause changes.
