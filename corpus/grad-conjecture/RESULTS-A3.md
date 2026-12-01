# grad-conjecture — A3/A4/A5 results (DRAFT record; not sealed, not published)

Run 2026-12-01 on this Mac, US$0, both deciders. Records are under `corpus/grad-conjecture/runs/a3/`; the summary is
`runs/a3/SUMMARY.json` (written by `instruments/grad/a3_check.py`, which reads the records and decides nothing new).
- Batteries and controls: 15:56:08–16:10:21 UTC. The D2 battery and its mutant were re-run under A5 at 16:13; the two
  D2 witness controls were re-run on the final A5 `witness.js`.
- Rows: 16:13:36–16:20:37 UTC.
- Every record's input hashes match the current files (0 stale).

## Gaps first

- **Rows the tool could not represent (REFUSED, tool).** Both deciders encode an exponential atom as
  exp(dir·m/EXP_DEN) with EXP_DEN = 720720 = 2⁴·3²·5·7·11·13. At LS points A (ε = 27/25) and C (ε = 28/5), and at
  all three IS points (ε = 6/5), the coordinate rows meet exponent coefficients whose denominators carry 5², 5³ or 5⁴
  (for example ε²/4 = 729/2500). Both deciders refuse these ("exponent coefficient denominator does not divide
  EXP_DEN"), as designed. The JSON records are empty and the `.err` files hold the traces.
- **Out of memory (REFUSED, resources, S-2).** At LS point B, D1 decides every coordinate row zero (0.05 s). D2 ran
  out of its 4 GB heap after 122 s, because its dense Laurent arrays for the ζ atoms span about 4 × 720720 entries.
  Point D used 3.6 GB in D2.
- **Consequences:**
  - The sheared-family TOP/AX/NV/NEST/HAM/SM rows are decided at **LS point D only**.
  - IS's coordinate rows are decided **nowhere**, so IS-TOP/AX/NV/NEST/SM/HAM, IS-NI, IS-SS wide and I-CDG for IS
    remain REFUSED.
  - The obvious remedy is larger and sparse: a per-run EXP_DEN carrying 5⁴, plus a sparse Laurent representation in
    D2. That is an A6 matter and has not been done.
- **One author.** One agent wrote both deciders and the shared data. The topology steps stay written arguments
  (A3 §2 and §3).

## Controls (all as stated: `ALL CONTROLS AS STATED: True`)

| control | D1 | D2 |
|---|---|---|
| P11 (K sign) | BR-K2 refused, rows not run | same |
| P12 (XELL flip) | non-zero | non-zero |
| P13 (I2 at τ₀ = 0) | REFUSED (ties) | REFUSED (ties) |
| P14 battery | green (132 s); red under `atan_noremainder` | green; red under `asin_off`, with exact containment failing at 200/200 points (and round trips at 200/200) |
| A5 condition (b) | — | unmutated D2 battery: 0 enclosures with lo > hi on all points |
| P15 | J(1/2) − J(−1/2) = 0, not separated | same |
| P16 (S = 1/2, δ = 9/50) | (I3) fails, ≈ −0.1435 | same |
| P17 (LS, ε = 0) | a_c = b_c, SYM(a) not certifiable | same |

## Verdicts (both deciders agree on every decided row)

### LS (Landreman, sheared)

- **At point D, CERTIFIED.**
  - The branch rows BR-K1 and BR-K2 hold, and the identity rows KELL, XELL, PSI2 (two), AMP (two), HJAC, DXDS,
    GZETA (two), NV and HAM are all zero.
  - The inequalities (I1)–(I4) hold.
  - So LS-TOP, SM, AX, NV, NEST and HAM (its premise identity; the integral reduction is argued) are CERTIFIED at D.
- **LS-SYM (a) and (b) at D: CERTIFIED.** AX makes the axis the ellipse with a_c ≠ b_c, so D2h is complete (A2 item 1).
  Phase B refuted the 12 non-claimed (O, s) at D in both deciders.
- **LS-NI: CERTIFIED.** The ε-derivative of (a_c/b_c)² equals −8S²/(h₀(h₀ + ε)²) < 0 exactly, in both deciders;
  continuity is argued.
- **LS-NUM: CERTIFIED.** ι(0) at D lies in [2.2868985, 2.2869018] (D1) and [2.2868996, 2.2869006] (D2), both inside
  2.28690 ± 0.000005.
- **At points A, B, C:** REFUSED. A and C hit the tool limit; at B, D1 is all zero but D2 ran out of memory.
- **L-C25 for the sheared family, Landreman's claim: CERTIFIED at point D.** DIV, EQ, SM, TOP, NEST, SYM(a).
- **L-CDG ("also") for the sheared family: CERTIFIED at point D.** Adds NV, SYM(b), NI.

### I2 (Issan et al., τ₀)

- **I2-SYM: COMPUTED** Stab± = {I, R_z(π)} with s = +1, at τ₀ = ±1/2, in both deciders.
  - The I2 axis procedure finds 4 critical pairs, the extremal set E non-coplanar (det ≈ 0.97), and the mixed
    permutations excluded.
  - R_z(π) with s = +1 is proved by identity for all parameters; both s = −1 maps are refuted by witnesses.
- **Wide reading of I2-SS: CERTIFIED** (no π-rotation with s = −1 survives).
- **SYM(a):** CERTIFIED (E is non-coplanar, so the axis is not a circle).
- **SYM(b):** CERTIFIED (Stab± contains no reflection).
- **I2-NI: CERTIFIED.**
  - B2AVG is zero at τ₀ = 1/2, −1/2 and 0, in both deciders.
  - J = 2(⟨p⟩_V − p_b)/⟨|B|²⟩_V gives J(±1/2) = 4/89 and J(0) = 2/57 exactly, so J is non-constant; it is analytic
    in τ₀.
- **I-CDG ("also") for I2: CERTIFIED at τ₀ = ±1/2.** This takes Phase B's DIV, EQ, SM, TOP, NEST and NV, plus SYM(a),
  SYM(b) and NI above.

### IS (Issan et al., τ₁)

- **Coordinate rows:** REFUSED (tool) at every point.
- **IS-NI:** the derivative identity and the separation of the two values (0.43480 vs 0.49663) hold in both deciders,
  but the invariant rests on IS-AX, so REFUSED.
- **IS-SS wide and I-CDG for IS:** REFUSED (they rest on IS-AX).
- **IS-SS narrow** stays CERTIFIED from Phase B.

### L2-NUM

- **CERTIFIED.** B2AVG ≡ 0 gives (2.26) exactly. β_V = 2/57 is exact and equal to the printed value.
- V(ψ) = 2π²abψ and Φ_t = πabψ follow from TOP-JAC: |det| = ab, constant, over a disk of radius √ψ times 2π (argued).

## Timings

| stage | D1 | D2 |
|---|---|---|
| battery | 132 s | < 1 s |
| inequalities | 76 s | 0 s |
| I2 axis procedure | 479 s | 1 s |
| B2AVG / J | 1 s | 66 s |
| coordinate rows, point D | 0.06 s | 80 s, 3.6 GB |
| coordinate rows, point B | 0.05 s | out of memory at 122 s |
| NI + LS-NUM | 206 s | 0.2 s |
