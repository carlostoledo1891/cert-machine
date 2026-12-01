# Mac rows, 2026-12-01 — run log (D3, BUD-INV, BUD-C, BUD-U)

Times are `date -u` on the Mac. Every run: `caffeinate -i nice -n 19 node …` (D3 without caffeinate; 2 s), one process
at a time, peak RSS 65–90 MB (≤ 4 GB). Total compute about 15 s against the 8 h budget (A1 Q6). Records here quote the
A3 draft's sha256 27d3af71… (fixed at 02:43:57 UTC, before any decider ran; `A3-draft.sha256`).

## Verdicts (final runs)

| row | verdict | from |
|---|---|---|
| D3 | **CERTIFIED** (D3a ∩ D3bc, both inside Wang's window (1.834430475762661, 1.834430475762662), DPT's 30 decimals match by half-up rounding, Budala's printed q* and D brackets contain ours, widths < 10⁻³⁰); the sub-part "pin the PDF the August check ran against" **REFUSED (reading)** (A3 §1) | D3.json, D3a-verify.out |
| BUD-INV | **COMPUTED** (A3-draft §3: eight families; inequality level for C and U) | A3-draft.md |
| BUD-C | **CERTIFIED**, 23 of 23 stated inequalities (C1a–d, C2 ×6, C3, C4a–c, C5a–c, C6a–f), each planted control refused | BUD.json |
| BUD-U | **CERTIFIED**, 22 of 22 (U1, U2a–d, U3a–d, U4a–f, U5a–d, U6a–c), each planted control refused | BUD.json |

D3 enclosures: D3bc q̂ ∈ [0.0257155368665274503225763716639196534435129810, …5882126] (width 7.5·10⁻⁴⁴),
L ∈ [1.8344304757626617110907536351247861430208808775, …8863] (width 8.8·10⁻⁴⁵); D3a (verify.js, 26 checks passed,
0 failed, 4 mutation controls rejected) D = 1.8344304757626617110907536351247861430208 (40 decimals, both ends).
Budala's 48-decimal value (constant_system.md) lies inside D3bc's enclosure (COMPUTED, not in the rule).

## Runs, in order (nothing hidden)

- **D3 run 1, 02:47:38.** CERTIFIED as above. Controls: hExp test vs exact rational bounds of e PASS; c2 (H's 2 →
  2.000000001: L = 1.834430475276806…, outside Wang's window) refused; c3 (the bracket shifted 1e-20: G signs [+,+])
  refused; c1 (DPT's last digit …125 → …126) refused. G consistency at q = 0.03: G − difference quotient ≈ −3.7·10⁻²⁸
  (h = 1e-15).
- **BUD run 1, 02:49:59.** Instrument fault (cert-machine's): `decide()` took `thrDec === null ? 0 : …` before the
  enclosure threshold, so every inequality given its threshold as an enclosure was compared with 0. Seen at once because
  U3c (log(4/3) < 0.2877) came out REFUTED against direct arithmetic. The covers C3, C4a–c also stopped at ~18 boxes:
  the parametric root boxes were too tight for the wrapping of H(U,m). No verdict of this run is used.
- **BUD run 2, 02:50:38.** Two fixes before it: the threshold order; `rootW` in onecut.js now uses the centred form
  H(U,m) ⊂ H(u_m,m) + H_u(U,m)(U − u_m) and the box padding equals the proposals' spread. All CERTIFIED except U4f
  REFUTED.
- **BUD run 3, 02:51:07.** U4f was cert-machine's MISREADING of upper_proof_audit.md (55): the "exact positive
  cross-multiplication remainder" is (92225/10⁵)²(8y − 3) − 5y = 21895041/200000000000 (the convention of (54)), not
  the plain difference (92225/10⁵)² − 5y/(8y − 3) (= 21895041/1662736000000). Corrected; CERTIFIED. Budala's statement
  was right; no finding against him.
- **BUD run 4, 02:51:35 (final, BUD.json).** The planted control now enters through the SAME threshold path as the
  real statement (an enclosure if the real threshold is one, a decimal string otherwise). Shown to matter: re-running
  a scratch copy with run 1's threshold bug re-inserted makes 9 BUD-U controls ACCEPTED and those rows "REFUSED
  (control accepted: instrument broken)" — the run-1 fault would now be caught by the controls, not by eye.
- **D3 run 2, 02:52:18 (final, D3.json).** Identical decisions; adds the COMPUTED 48-decimal containment check.
  onecut.js's `rootW` change (BUD run 2) does not touch D3, which uses `rootU`.

## Deviations from A3-draft (stated, none changes a rule)

1. The lift is verify.js lines 140–254 (the BH object ends at 254; A3 §5 said 140–247). Unchanged bytes, marked in
   hp.js. `hSqrt` (A3 §5) was not written: not needed; doubles square roots use the correctly rounded `Math.sqrt`
   widened one ulp each side.
2. D3's c1 and c3 need the real bracket, so they ran after it and before the verdict (c2 and the hExp test ran first).
3. BUD controls before run 4 were weaker than A3 §3 describes (see run 4).
4. C3, C4: our box schedule is adaptive bisection from 40 / 114 / 4 / 232 starting boxes, minimum width 10⁻⁷:
   390 / 146 / 4 / 386 boxes (Budala: 8 boxes on [2.1, 2.5]; 1141 / 41 / 2320). Worst margins: C3 ℓ − 1.8645… ≥ 0.0272;
   C4a −ℓ′ ≥ 3.4·10⁻⁵; C4b ℓ″ ≥ 0.0356; C4c ℓ′ ≥ 2.4·10⁻⁵.

## COMPUTED, outside the rows

Budala's §6.2 also prints E(3.6606…2839) < −7.9566·10⁻⁴⁴ and E(…2840) > 1.5015·10⁻⁴³. Our fixed-point enclosures are
E(lo) ∈ [−8.085, −7.831]·10⁻⁴⁴ and E(hi) ∈ [1.4889, 1.5140]·10⁻⁴³: both printed bounds fall inside our enclosures, so at
10⁻⁴⁸ we can neither confirm nor contradict those magnitudes (not in A3's inventory; the signs, C6a/b, are certified).

## What these rows do not establish

That the one-cut constant is the infimum (the reductions of Budala §§3–7 and of DPT are prose; Wang's are the pod's
kernel rows); that the six later BUD families hold (not run); anything about the Lean proof.
