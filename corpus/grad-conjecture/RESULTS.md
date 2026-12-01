# grad-conjecture — Phase B results (DRAFT record; not sealed, not published)

Run 2026-12-01, 01:19–03:18 UTC (final pipeline 02:10:27–03:17:51, runs/LOG), on this Mac (8 cores, 16 GB, shared), US$0, no pod, Claude only. Final
records come from ONE pipeline run on the final code (`instruments/grad/run_phaseB.sh`, stages `fast` and `sub`);
every record lists the sha256 of every input it read, computed before computing. `runs/SUMMARY.json` collects them
(`instruments/grad/summarize.py`). Procedural changes made during the run are in `A2-draft.md` (unsealed). The lane
leads with gaps; they are first.

## Gaps and limits, first

- **Not reached this run (PENDING, no verdict):** LS/IS rows TOP, AX, NV, NEST, NI, HAM, and SM beyond its parameter
  inequality; LS-NUM; L2-NUM; I2-SS wide reading and the full I2 stabilizer; every G-Lean row except G-SRC (G-B1, G-AX,
  G-K2, G-CTRL, G-LEAN: NEEDS DATA, a machine, per PREREG §0 Q3). G-FID is the control room's (readers launched blind).
- **Consequently:** Landreman's claim (L-C25) is decided for the ι = 2 family only; for the sheared family it is
  REFUSED (rows not reached). The "also" rows L-CDG and I-CDG are decided for L2 only; I-CDG is REFUSED (rows not
  reached). The LS and IS symmetry results below are complete only RELATIVE to the candidate group D2h, whose
  completeness rests on LS-AX / IS-AX (the axis is the printed ellipse), which were not decided; so LS-SYM(b) and the
  wide reading of IS-SS are REFUSED (resting on an undecided row), while the claimed symmetries (exact identities) and
  the narrow IS-SS (a specific map, refuted) stand on their own.
- **Pinned points.** TOP rows are decided at the PREREG §4 points only (A2 item 3), not for the whole family.
  Identity rows (DIV, EQ, FL, TENSION, PSI2, NV, HORIZ, HPSI) are decided for all parameter values (symbolic).
- **Arguments, not decisions** (written below, not machine-checked): the topological assembly of TOP (local diffeo +
  explicit inverse + properness ⇒ diffeomorphism onto a solid torus), "a continuous Euclidean symmetry forces the axis
  to be a round circle", analytic continuation for LS/IS witnesses (A2 item 2), Ax's theorem (completeness, not
  soundness, of the normal form), continuity of the families in C^k (NI).
- **One author.** D1 (Python, sparse dict polynomials over Q(i), Fractions) and D2 (Node, recursive dense polynomials,
  BigInt) share no code and differ in representation, but the same agent wrote both, the same day, after the same
  reading; the row data (`rows.json`, `subrows.json`, `sym.json`) is shared by both. Agreement of the two deciders is
  agreement of two programs, not of two authors.
- **Branch overrides.** Inside compositions, F's square-root generator is replaced by an explicit element only after
  rows prove its square equals the composed radicand (and positivity holds on the stated range): see A2 item 3.

## Verdicts

Words as PREREG §5. "both" = D1 and D2 agree.

### Common

| row | verdict | basis |
|---|---|---|
| I1 | CERTIFIED | runs/I1.json: both clones at the pinned HEAD/tree/manifest, worktrees clean; the five PDFs at their pins |
| T0 | CERTIFIED | A1 sealed (ee5cce18 / 782dfc70); formula files unchanged (hashes in every record) |
| CTRL | CERTIFIED | P1–P10 each refused by its row, by both deciders (table below) |

### Landreman ι = 2 (L2)

| row | verdict | basis |
|---|---|---|
| L2-DIV | CERTIFIED | ∇·B ≡ 0, all ε, both |
| L2-EQ | CERTIFIED | (∇×B)×B − ∇p ≡ 0 (3 components), all ε, both |
| L2-FL | CERTIFIED | B·∇ψ ≡ 0, both |
| (L2-TENSION, PSI2) | CERTIFIED | (B·∇)B = −∇Q; the two printed forms of ψ (2.4) agree, both |
| L2-SM | CERTIFIED at ε ∈ {1/4, 1/2, 7/10}, δ = 1/64 | F∘r = 2L² − 1 = √(1 − 4q²) (BR-L, BR-F, both) and δ < (1 − ε)²/4 exactly (params, both) ⇒ q ≤ ε/2 + √δ < 1/2 on Ω̄_δ, F > 0, s > 0 |
| L2-TOP | CERTIFIED at ε ∈ {1/4, 1/2, 7/10} (both deciders, every subrow zero) | (a) FLOW, JAC, ENERGY, HUV, QSQ, LQ ≡ 0; (b) our inverse INVV, INVZ ≡ 0 (gap G2 closed by explicit inverse); (c) one transit per 2π (NV). Assembly argued |
| L2-AX | CERTIFIED | ψ∘γ ≡ 0, B∘γ = γ′ (AX-PSI, AX-FLOW, both); with HUV the zero set of ψ is one curve; non-planar: exact determinant −15/16, −3/2, −357/250 (params, both) |
| L2-NV | CERTIFIED | x B_y − y B_x ≡ abF (2.22), both; F > 0 by SM |
| L2-NEST | CERTIFIED (at the points) | Cardona Prop. 2.2 from SM, TOP, AX |
| L2-SYM | COMPUTED: Stab± = {I, R_z(π)} (s = +1) ∪ {R_x(π), R_y(π)} (s = −1), at every point. (a) CERTIFIED; (b) CERTIFIED; (c) CERTIFIED | §6 as sealed: 8 distance-preserving permutations of E_min (|B|² on the axis from AX-B2), all linear; the four claimed maps proved by exact identity for all ε (both); the other 12 (O, s), incl. the two plane reflections x ↔ ±y and the two S4 rotoreflections, refuted by witnesses (both, every point) |
| L2-NI | CERTIFIED | invariant max|B|²/min|B|² on the axis = 1/(1 − ε²) (AX-B2; A2 item 5): 16/15, 4/3, 100/51, strictly increasing; continuity argued |
| L2-NUM | PENDING | not run |
| **L-C25** (his claim, ι = 2 family) | **CERTIFIED** | DIV, EQ, SM, TOP, NEST, SYM(a) at the three points |
| L-CDG ("also", ι = 2) | CERTIFIED | + NV, SYM(b), NI |

### Landreman sheared (LS)

| row | verdict | basis |
|---|---|---|
| LS-DIV / EQ / FL | CERTIFIED | all parameters, both (also TENSION, HORIZ, HPSI) |
| LS-SM | REFUSED (rests on LS-TOP, not reached) | parameter part (3.15) holds at A, B, C, D (both) |
| LS-TOP, AX, NV, NEST, NI | PENDING | not reached |
| LS-SYM | (c) CERTIFIED: R_z(π) (+), R_x(π) (−), R_y(π) (−) exact identities, all parameters, both. Relative to D2h, the other 12 (O, s) refuted at A, B, C, D (both); (a), (b) REFUSED (completeness rests on LS-AX) |
| LS-NUM | PENDING |
| **L-C25** (sheared family) | REFUSED (rows not reached) |

### Issan et al. (I2, IS)

| row | verdict | basis |
|---|---|---|
| I2-DIV / EQ / FL / NV | CERTIFIED | all parameters, both (NV identity x B_y − y B_x = abF is ours) |
| I2-TOP | CERTIFIED at (ε, τ₀) = (1/2, 1/2), (1/2, −1/2), (1/2, 0) (both) | FLOW (Ω dr/dζ = B), JAC (−ab/Ω³), PSIUV, our inverse INVU/INVV/INVZ, branch rows (F∘r = (2L² − 1)/Ω); assembly argued as for L2 |
| I2-SM | CERTIFIED at the same points | F∘r = √(1 − 4q²)/Ω > 0 and δ < (1 − Ω²ε)²/4 exactly (25/256, 25/256, 1/16 > 1/64) |
| I2-AX | CERTIFIED at the same points | ψ ≡ 0 on the printed axis (12) (AX-PSI, both); with PSIUV the zero set of ψ is that one curve |
| I2-NEST | CERTIFIED at the same points | Cardona Prop. 2.2 from SM, TOP, AX |
| I2-RED, IS-RED | CERTIFIED | at τ = 0, B, ψ, p and Q of I2 (IS) equal those of L2 (LS) term for term, all other parameters symbolic (runs/params/RED-D1.json, RED-D2.json, both) |
| **I2-SS narrow** (their claim) | **CERTIFIED** | at τ₀ = ±1/2: S = diag(1, −1, −1), s = −1 refuted by witness (both); at τ₀ = 0 it is PROVED by identity (control P7) |
| I2-SS wide, I2-SYM, I2-NI | PENDING | candidate set for the non-planar axis not computed |
| IS-DIV / EQ / FL | CERTIFIED | all parameters, both |
| **IS-SS narrow** (their claim) | **CERTIFIED** | at τ₁ = ±2/5: R_x(π), s = −1 refuted (both); at τ₁ = 0 proved by identity |
| IS-SS wide, IS-SYM(b) | REFUSED (completeness rests on IS-AX) | relative to D2h: only {I, R_z(π)} (s = +1) survive at τ₁ = ±2/5, both |
| IS-SM | REFUSED (rests on IS-TOP) | parameter part holds |
| IS-TOP, AX, NV, NEST, HAM | PENDING |
| I-CDG | REFUSED (rows not reached) |

### Gómez-Serrano–Liehr–Taylor

| row | verdict | basis |
|---|---|---|
| G-SRC | CERTIFIED | runs/lean/G-SRC.json: all 5,839 MODULES.tsv hashes match at 1b2d0c1e; the 8 .lean files outside it are the two showcases and six Comparator files; issue #1's stale-surface diff reproduced exactly (comments only, 10 changed lines) |
| G-FID | control room's | — |
| G-B1, G-AX, G-K2, G-CTRL, G-LEAN | NEEDS DATA (machine; PREREG §0 Q3) | — |

## Controls (all must be refused)

| plant | row | D1 | D2 |
|---|---|---|---|
| P1 By b/a → a/b | L2-EQ | refused (DIV, EQ, FL, TENSION, NV non-zero) | refused (same) |
| P2 p = p_a − ψ | L2-EQ | refused (EQ) | refused |
| P3 F² without −4τ₀sz | I2-EQ | refused (EQ x, y; FL) | refused |
| P4 K with ω under the root | LS-EQ | refused (DIV, EQ, FL, TENSION) | refused |
| P5 ψ offset −2 − ε² | L2-AX | refused: ψ on the axis = −ε²/2 (−1/32, −1/8, −49/200), enclosures exclude 0; identity rows unaffected, as expected | refused (same) |
| P6 δ = (1 − ε)²/4 + 1/100 | L2-SM | refused: 29/400 > 1/16 | refused |
| P7 "stellarator-symmetric" at τ ≠ 0 | I2-SS, IS-SS | refuted by witness; PROVED at τ = 0 | same |
| P8 ε = 0 | L2-SYM(a) | not certified: axis determinant 0, |B|² constant on the axis | same |
| P9 sabotaged deciders | L2-EQ | D1 without the √ chain rule: EQ red | D2 with curl_x negated: EQ y, z red |
| P10 Solov'ev B₀ | EQ | right pressure passes, wrong pressure refused | same |

## Measurements

Per-row times and peak memory are in each record and in runs/LOG. Largest: D2 identities for IS and LS ≈ 2.4–2.6 GB
and 2.5 min; D2 TOP rows ≈ 2.5 GB and 6–10 min per point; D1 TOP rows ≈ 35 MB and 4–5 min per point; D1 LS/IS
symmetry identities ≈ 12 min. No row reached the 4 GB or 2 h caps.

## What this run does NOT establish

As PREREG §11, plus: nothing about the sheared families' topology, nesting or smoothness (PENDING rows); symmetry
statements for LS/IS beyond the D2h candidates; the I2 wide reading; anything about the GS Lean beyond its source hashes.
