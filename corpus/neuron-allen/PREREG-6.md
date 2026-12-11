# PREREG-6 — can two gates compute noisy 3-bit parity?

**Status.** Sealed by the commit that adds this file as `corpus/neuron-allen/PREREG-6.md`, before any search or proof
attempt on L = 3 (rule I8). Drafted 2026-12-11 by a Claude agent (model opus) and finished by Claude (the AI model),
which set the drafter's open choices: P1 kept as a disclosed context item; the P5 grid as written; a wall-clock cap of
2 hours per radius for the proposer; the proof writers do not get HAND-NOTES.md until both have reported.

**The goal, in the operator's words** (11 December 2026, picked from a list): "Parity lower bound: is L gates the least
for noisy L-bit parity? Start with L = 3: can 2 gates do it?" This pre-registration decides L = 3 only.

**Seen before the seal (disclosed, rule I8).** The drafter worked the geometry by pencil; the notes are kept beside this
draft as `HAND-NOTES.md` (committed with the seal as `corpus/neuron-allen/parity-lb/HAND-NOTES.md`). Seen: (1) the answer is monotone in `r`; (2) for every
`r < 1/4` two gates suffice (item P1's circuit); (3) the no-noise circuit fails at every `r > 0`; (4) at `r ≥ 1/4`, the
case where the first gate cuts no ball is impossible (from PREREG-2's N6). Not seen: the case where the first gate
cuts a ball, which is the substance of P2. The drafter's expectation, written so it can be compared with the outcome:
P2− more likely than not. No search, solver, script or proof assistant has run on any L = 3 question. Literature read:
Impagliazzo, Paturi and Saks, SIAM J. Comput. 26(3), 1997 (gate bounds for parity in threshold circuits: asymptotic,
half-space gates, Boolean inputs, so silent on this question); two web searches found nothing on window gates under
∞-norm input noise (details and URL in HAND-NOTES.md).

## The objects (PREREG-2's and PREREG-5's, imported, not edited)

- Reals; Booleans read as 0 and 1 (`ind`); the canonical gate `G(t) = 1 iff 0 < t ≤ 1`, values 0 and 1 in ℝ.
- `B_r(b)`, for `b ∈ {0,1}^3`: the closed unclipped ∞-norm ball, every `y ∈ ℝ^3` with `|y_i − ind b_i| ≤ r` for each `i`.
- `par(b) = b₁ xor b₂ xor b₃`.
- PREREG-5's circuit convention: a finite list of canonical gates, each reading an affine combination of the raw inputs
  and of earlier gates' outputs, the last gate the output; internal values exact; gate count = length of the list.
- A circuit **computes 3-bit parity at radius r** when for every `b ∈ {0,1}^3` and every `y ∈ B_r(b)` its output is
  `ind(par b)`.
- `TwoGate(a, c, u, v, d)(y) = G(u·y + v·G(a·y + c) + d)` for `a, u ∈ ℝ^3`, `c, v, d ∈ ℝ` (`·` the dot product).
- `R₂ = {r ≥ 0 : some circuit of at most two gates computes 3-bit parity at radius r}`.

## The items

**P0 · normal form and monotonicity.** (a) Every circuit of one or two gates under the convention has, for some reals
`a, c, u, v, d`, the same output as `TwoGate(a, c, u, v, d)` on every `y ∈ ℝ^3` (one gate: `v = 0`). (b) If a circuit
computes 3-bit parity at radius `r` and `0 ≤ r' ≤ r`, it computes it at radius `r'`.

**P1 · below 1/4, two gates suffice** (context; its outcome was seen by hand, HAND-NOTES 2). For every `0 ≤ r < 1/4`,
`G(G(y₁ + y₂ − 1/2) + y₃ − 1/2)` computes 3-bit parity at radius `r`. (The first gate is PREREG-2's N5 gate, the second
is E1's second gate with a clean bit; E1's construction is credited in PREREG-5.)

**P2 · the question at r = 1/4.** Two statements, exactly one of which is true; both are open here.
- **P2+** There are reals `a, c, u, v, d` such that `TwoGate(a, c, u, v, d)` computes 3-bit parity at radius `1/4`.
- **P2−** There are none.

**P3 · every r in [1/4, 1/2).**
- **P3+** For some `r` with `1/4 ≤ r < 1/2` some circuit of at most two gates computes 3-bit parity at radius `r`.
- **P3−** For every `r` with `1/4 ≤ r < 1/2`, no circuit of at most two gates computes 3-bit parity at radius `r`.
(By P0, P3− holds iff P2− does. Each is proved as stated; P0 and P2 may be imported.)

**P4 · just above 1/4.** By P0(b) and P1, `R₂` is one of `[0, 1/4)`, `[0, 1/4]`, or an interval reaching past `1/4`.
P2 separates the first from the other two; P4 separates the last two.
- **P4+** Some circuit of at most two gates computes 3-bit parity at some radius `r > 1/4`.
- **P4−** No circuit of at most two gates computes 3-bit parity at any radius `r > 1/4`.
(P2− implies P4−. P4 is decided on its own only if P2+ is CERTIFIED.)

**P5 · the grid, only if P4+ is CERTIFIED.** For each `ρ ∈ {3/10, 1/3, 3/8, 2/5, 9/20, 49/100}`, the pair P5(ρ)+ (a
two-gate circuit computes 3-bit parity at radius `ρ`) and P5(ρ)− (none does). The grid is fixed now; a finer grid or
the exact threshold is a numbered amendment, written after P4 with what had been seen.

**The answer reported to the operator** is the shape of `R₂` that the CERTIFIED items fix: `[0, 1/4)` (P1, P2−: two
gates work exactly below 1/4, and L = 3 gates is the least for `1/4 ≤ r < 1/2`), `[0, 1/4]` (P2+, P4−), or beyond 1/4
(P4+, with P5 bracketing the threshold). Any item left REFUSED is printed as such in that sentence.

## The deciders

**A witness (P2+, P4+, P5(ρ)+, and the controls).** A candidate is five rational vectors and numbers and one rational
`r`. It is admitted only when all four of the following accept it:

- **W1 · exact checker 1** (Python, `fractions`, stdlib only): decides every system of Lemma R by Fourier–Motzkin
  elimination keeping strictness (a positive combination that uses a strict inequality is strict).
- **W2 · exact checker 2**, written apart from W1 from this file alone (Node, BigInt rationals, no library): decides each
  system by an exact rational simplex on the slack program of Lemma S. W1 and W2 share no code; the shared piece is the
  list of systems in Lemma R, which each builds itself from the candidate (rule D4: named in the record and challenged by
  controls R2 and C4, whose failures and passes sit on the boundary).
- **K-Lean and K-HOL4**: each kernel proves the concrete theorem "this `TwoGate` computes 3-bit parity at radius `r`",
  as E1 was proved. The kernel theorem is the checked proof that the reduction of Lemma R was not needed for this
  candidate (rule D7): no witness is admitted on the checkers' word alone.

**Lemma R (the reduction; proved here, and covered for any admitted witness by the kernel theorem).** Fix rational
`a, c, u, v, d, r` and `b ∈ {0,1}^3`, `p = ind(par b)`. Write `g(y) = a·y + c` and `ℓ_h(y) = u·y + v·h + d`. Let `Box`
be the six inequalities `ind b_i − r ≤ y_i ≤ ind b_i + r`. The circuit's output differs from `p` at some `y ∈ B_r(b)`
iff at least one of these systems in `y ∈ ℝ^3` is feasible:
- first gate on (`h = 1`): `Box, g > 0, g ≤ 1`, with `ℓ₁ ≤ 0` or with `ℓ₁ > 1` when `p = 1`, with `ℓ₁ > 0, ℓ₁ ≤ 1`
  when `p = 0`;
- first gate off (`h = 0`): `Box` with `g ≤ 0` or with `g > 1`, each combined with the same conditions on `ℓ₀`.

That is 6 systems for an odd ball and 3 for an even one, 36 for the eight balls, each of at most 10 inequalities in 3 unknowns. Proof: for
`y ∈ B_r(b)` (exactly `Box`), the first gate outputs 1 iff `0 < g(y) ≤ 1` by the definition of `G`, so the output is
`G(ℓ_{h}(y))` with `h` that value; it differs from `p = 1` iff `ℓ_h(y) ≤ 0` or `ℓ_h(y) > 1`, and from `p = 0` iff
`0 < ℓ_h(y) ≤ 1`. The systems list every combination; it is an equivalence by unfolding definitions, with no sampling
and no rounding. The circuit computes 3-bit parity at radius `r` iff all 36 systems are infeasible. Fourier–Motzkin with
strictness tracking decides feasibility over ℝ of a finite system of strict and non-strict linear inequalities with
rational coefficients (Motzkin's transposition theorem); for L = 2 the same with two unknowns and 4 balls.

**Lemma S (W2's slack program).** A system `{p_k(y) ≥ 0 for k ∈ N; s_m(y) > 0 for m ∈ S}` is feasible iff the linear
program "maximize `t` subject to `p_k(y) ≥ 0`, `s_m(y) ≥ t`, `t ≤ 1`" is feasible with optimum `> 0`. Proof: a feasible
`y` gives `t = min(1, min_m s_m(y)) > 0`; an optimum `t > 0` with its `y` satisfies every strict inequality. An empty `S`
is a plain feasibility question (`t ≤ 1` alone keeps the program bounded).

**Impossibility (P2−, P3−, P4−, P5(ρ)−).** Proofs in two kernels, written apart (rule D3):
- **Lean 4** (leanprover/lean4:v4.35.0, the first lane's Mathlib pin), new files under
  `instruments/neuron-allen/lean/Neuron/` in a new folder; exported and accepted by nanoda and con-leche; `#print axioms`
  within `propext`, `Classical.choice`, `Quot.sound`.
- **HOL4** (trindemossen-2-v10), new theories under `instruments/neuron-allen/hol4/` in a new folder; the tag check
  (oracle DISK_THM only, no axiom, no hypothesis) and a statement check by a second writing made before any proof.
- Two Claude agents (model opus), one per kernel, new files only, PREREG-2's and PREREG-5's definitions imported, not
  edited. The Lean writer gets this file, PREREG-2.md, PREREG-5.md and the Lean sources under `Neuron/Gate/` and
  `Neuron/TwoGate/`; the HOL4 writer gets this file, PREREG-2.md, PREREG-5.md and `hol4/net/`, `hol4/twogate/`. Neither
  sees the other's new files until both have reported. Neither gets HAND-NOTES.md until both have reported.

**The proposer (rule I2).** A search for witnesses may order and propose candidates; it never admits one, and it is not
a decider. Method free; the plan: (i) for rational first-gate directions `a` on a fixed grid and offsets `c`, each ball's
part on each side of the first gate is a polytope, and the output gate's `(u, v, d)` with a rational margin is a linear
program; (ii) a MILP over all five parameters with big-M constraints on the balls' vertices; (iii) candidates written by
hand. Every candidate goes to W1, then W2. The search is incomplete: a "none found" is a count (candidates tried,
rejected, duplicates, with W1's failing system for each reject), reported and never read as P2− (rule D8: every attempt
is kept). Budget: the Mac only, no pod; a wall-clock cap of 2 hours per radius.

## Verdicts

- **P2+ CERTIFIED** (and P2− REFUTED): a rational witness at `r = 1/4` accepted by W1 and W2 and proved by both kernels,
  every control fired.
- **P2− CERTIFIED** (and P2+ REFUTED): both kernels accept P2− as written, with P0(a) so that it covers every circuit of
  at most two gates, every control fired.
- **REFUTED** of either statement also when one kernel accepts the other statement (a witness theorem is the negation of
  P2−); the second kernel is asked to confirm and its outcome is reported.
- **REFUSED**: for **control** when a required control does not fire, when W1 and W2 disagree on a candidate, or when the
  two sides disagree (a witness admitted while an impossibility proof is accepted stops the lane: every P item is
  REFUSED for control and the conflict is reported); for **resources** when neither a witness nor both proofs arrive
  within the budget (the search's count printed beside it); for **statement** when an item cannot be written as worded
  (the reason given; a corrected statement is a numbered amendment and a new item).
- P0, P1, P3, P4, P5 by the same rules; P3± follow P2± only through a proof of P3 as stated.

## Calibration (rule D2) and red controls (rule I9), each must fire

Calibration, before any candidate at `r ≥ 1/4` is checked:
- **C1** P1's circuit at `r = 1/5` and at `r = 0`: W1 and W2 accept.
- **C2** The no-noise circuit `h = G((y₁+y₂+y₃ − 1)/2)`, `out = G(y₁+y₂+y₃ − 2h)` at `r = 0`, and the centred one
  `h = G((y₁+y₂+y₃ − 3/2)/2)`, `out = G(y₁+y₂+y₃ − 2h − 1/2)` at `r = 1/7`: W1 and W2 accept.
- **C3** (L = 2, the checkers' two-input mode) E1's circuit `G(G(y₁ − 1/2) + y₂ − 1/2)` at `r = 1/4` and `r = 49/100`:
  accepted.
- **C4** (both window ends touched) `G(G(y₁ − 1/2) + y₂ − 1/4)` at `r = 1/4` (L = 2): accepted. Its second gate's input
  reaches 0 exactly at the vertex `(0,0)`, `y = (·, 1/4)`, where `G(0) = 0` is right, and 1 exactly at `(1,0)`,
  `y₂ = 1/4`, where `G(1) = 1` is right; a checker that reads either end of the window the wrong way rejects it.
- **C5** (the proposer's recall) at `r = 1/5` the search proposes a candidate that W1 and W2 accept; if it does not,
  its counts at `r ≥ 1/4` are not reported as a search at all.

Red controls (each must reject, and the reject must name a feasible system whose point is checked by hand):
- **R1** C2's no-noise circuit at `r = 1/100`: rejected; ball of `000`, `y = (1/100, 1/100, 1/100)`, `h = 0`,
  output `G(3/100) = 1`, not 0.
- **R2** P1's circuit at `r = 1/4`: rejected; ball of `(1,0,0)`, `y = (3/4, −1/4, 0)`, `h = G(0) = 0`, output
  `G(−1/2) = 0`, not 1. The failure set is edges of balls (here `y₁ = 3/4, y₂ = −1/4`; also `y₁ = y₂ = 3/4` in the
  balls of `(1,1,·)`), of measure zero; a sampler would miss it.
- **R3** (L = 2) C4's circuit at `r = 26/100`: rejected (vertex `(0,0)`, `y = (0, 26/100)`, output `G(1/100) = 1`);
  the one-gate `G(y₁ + y₂ − 1/2)` at `r = 1/4`: rejected (vertex `(1,0)`, `y = (3/4, −1/4)`, output `G(0) = 0`).
- **R4** (L = 2) E1's circuit at `r = 1/2`: rejected (vertex `(1,0)`, `y = (1/2, 0)`, PREREG-5's control 1).
- **R5** (kernels) P2− at `r = 1/5` is false: its negation is proved with P1's circuit, and the P2− proof does not close
  with `1/5` for `1/4`. P2− at `r = 0` is false: negation proved with C2's no-noise circuit. (These show that a P2−
  proof, if one is found, uses the noise and the radius.)
- **R6** (kernels) a witness theorem at R2's circuit and `r = 1/4` does not close, and its negation is proved at R2's
  point.
- **R7** a theorem closed by `sorry` (Lean) or `cheat` (HOL4) is refused by the axiom and tag checks; a tampered export
  (P2's statement changed) is refused by both external kernels; a changed HOL4 statement reads DIFFERS.

A required control that does not fire makes every item that rests on that decider REFUSED for control.

## Out of scope, stated so it is not read in

L ≥ 4 and the general question "is L the least for every L" (a later pre-registration; the hand notes record that
L − 1 gates suffice for every `r < 1/4`, not an item here); radii below 1/4 beyond P1, including the least number of
gates there; circuits outside PREREG-5's convention (internal noise, recurrence, gates reading later gates, gates
other than `G`: half-space gates, sigmoids; PREREG-2's `H` with `0 < θ < g` gives the same family by N2, which is
noted, not decided here); other norms or clipped balls; random noise or average-case correctness; depth, latency,
energy; learning; anything about a living cell. A search's "none found" is not a result about any item.

## Record (proposed)

`certs/neuron-allen-7.json` by `tools/record-lane-v3.js` from `corpus/neuron-allen/lane7.plan.json`; W1 and W2 and every
candidate they saw kept under `corpus/neuron-allen/parity-lb/` with sha256; readers apart (Python reads the Lean side,
Node the HOL4 side), as for PREREG-5. The `corpus/targets.json` row (rule D1) is written before the seal.
