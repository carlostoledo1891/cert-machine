# ns-unforced — pre-registration (cert-machine, sealed before any run)

Written by an agent of the control room (Claude Opus 5.5, for Carlos Toledo) on 2026-11-29, drafted from about 03:10 UTC
and finished at about 03:50 UTC (date -u), on the operator's word "Yes: pre-register, then build on a pod", with his
answers to the eight Phase A questions (29 Nov, folded in below and recorded in AMENDMENTS.md A1) and his word "SEAL
NOW". Nothing has been built, run or sent. Timestamped on Bitcoin with OpenTimestamps (`PREREG.md.ots`) and committed
before the pod is created. Changes after the seal are dated amendments (A2, A3, …) in `AMENDMENTS.md`, never edits of
this file. The lane leads with every gap, dated at the pin, before any verdict.

The recipe is the grh-lean lane (corpus/grh-lean-check/PREREG.md, AMENDMENTS.md A1–A4, PROPOSED-AMENDMENTS.md P1–P6,
tools/runpod-grh-lean.sh, tools/check-grh-lean.py), and this lane follows on from the September audit of OpenAI's forced
claim (site/reports/navier-stokes.html; corpus/navier-stokes/; the corpus/targets.json row navier-stokes-openai-audit).

## The target

github.com/tristanbuckmaster/navier-stokes at commit **ad53419de079eb8f95f60313473374624a348546** (2026-11-20 08:33:17
−05:00, "The Lean package in the folder lean/", co-authored "Claude Fable 5.2"; its parent b86ec358 holds the paper and
the READMEs). Tree **96db4860a29e55ea2dc3fb8929e76f128fcc1712**, **2,285 files**. The default branch `main` was still at
ad53419d on 2026-11-29 03:00 UTC (GitHub API). L. Alpöge (Anthropic) and T. Buckmaster (NYU), "Finite-time blow-up for
the Navier–Stokes equations" (79 pp., 20 Nov 2026): unforced blow-up from smooth, compactly supported, divergence-free
data on R³ and from smooth divergence-free data on T³, "hence proves the statements (C) and (D)" of Fefferman's
Millennium Prize statement.

- Lean toolchain (`lean/lean-toolchain`): **leanprover/lean4:v4.33.1**. Official archive `lean-4.33.1-linux.tar.zst`,
  570,405,234 bytes, GitHub's published digest sha256 **890afd185370f85666025b883914ab4f4b339136f8c96167b69cfb62aecaf235**.
- Mathlib (`lean/lakefile.toml` and `lean/lake-manifest.json`): **0df444a360eaa60ab8c11dca51a86af692955474**, which is
  Mathlib's tag `v4.33.1` ("chore: bump toolchain to v4.33.1", 2026-08-21), a tag commit that is not an ancestor of
  Mathlib's master (GitHub compare: diverged, 1 commit). Manifest version 1.2.0; the other packages as the manifest pins
  them (plausible b7eb3304, LeanSearchClient 5f4d51b8, importGraph 16f02aa7, proofwidgets 4be2e3d5, aesop 3448c0bc,
  Qq 92c15be1, batteries 4488d40d, Cli 6130a478).
- The lakefile has no cache service, no `lean_exe`, no `lakefile.lean`. Default targets: the library `Breakdown` and the
  eleven root modules `Challenge`, `FractionalChallenge`, `CertificateChallenge`, `CoerciveChallenge`,
  `ExtendedCertificateChallenge`, `ExtendedCoerciveChallenge`, `FractionalCertificateChallenge`,
  `FractionalCellSystemChallenge`, `CellLayerChallenge`, `CellLayerTheorems`, `Solution`.

The whole file list (git ls-files, `sha256sum`, `LC_ALL=C sort -k2`, 2,285 lines) hashes to
**dba396337c3a9dea0aa0d8b5157c19b386136eeae70fca6986727d88b350bcff**; I1 recomputes it on the pod before anything is
built. The files this lane reads or runs, pinned individually (sha256 of the bytes at ad53419d):

| file | sha256 |
|---|---|
| `paper/finite-time-blow-up-navier-stokes.pdf` (1,615,293 bytes, 79 pp.) | 4a01929b2f8a595637bbbe1dfef9724e5de768d31283d62415ce045e2ed69901 |
| `README.md` | b8f97ce84a87a523d45ba109a2a1f927f81b43faca303fab8086ea1000b6c2df |
| `lean/README.md` | 6c9fcebe97850fc2b26c5f2adf6f9fdaa03fb8811cbf1b1ca675c8a0dd130065 |
| `lean/NOTICE` | 3aa406494fec3701a17bf7109475fe1b6686c310d19ce119c8e1954600d670a4 |
| `lean/lean-toolchain` | 3aac669c7a910ec2389f4e4f921b605adf6ebf2d1e0c9b9cd0be4d33f3f5db71 |
| `lean/lakefile.toml` | df1acbdb3818599181775656fb860f5a482690fd1159c9dc999dc3e42b6e748e |
| `lean/lake-manifest.json` | 8903c205598dcd02657e1f7418a48a406d85528a435b576851c085b7a6e94c68 |
| `lean/Challenge.lean` (110 lines) | d5e5ce62a8fdd35a9cd27d6fe1eec9e840dcb25811c117696f19243220fb6407 |
| `lean/CellLayerChallenge.lean` (7,086 lines) | 1f62bd1c177a662a96f1a9c642d839c743f0082d58ab51ab0e13439b64244943 |
| `lean/CellLayerTheorems.lean` (35 lines) | 5d652d8277d7b147f6537e097d3c5103c4b5e8f178da3ac244c4ebd77e3f6010 |
| `lean/ExtendedCoerciveChallenge.lean` | bcb47c1a70291abd6de0af1558c4b320aa9899c3bb782e94ebd203c64ae91c42 |
| `lean/ExtendedCertificateChallenge.lean` | 3d8b37056fe2341299e3d2d30a0712b00e4230b8c9573bb2796c9cd2a4751b3d |
| `lean/CoerciveChallenge.lean` | 7b406778c84dda9700c779ee3a19233496b0fc23b304c2ab54a540251e8180d7 |
| `lean/CertificateChallenge.lean` | d75d7c5b43252e545c489c8897136194e25d7d5e3f8cd932c703e467f2ffb6db |
| `lean/Solution.lean` (361 lines) | 7088a16317c4e95e6f38002527bfe1d5e7282fdecedda87135464ddbf29c6dae |
| `lean/Breakdown/Defs.lean` (byte-identical to `Challenge.lean` lines 1–100) | 9765dbbdeb08d76077b087264d3d31c24432fad36a6a8c7f9d0160e60402e8fd |
| `lean/Breakdown/CertCell/StatementDefs.lean` (6,263 lines; what `CellLayerTheorems` imports) | 0781974a596129f1e36b34fb095afe954306db1bd1ac462df21c7f90309bc35d |
| `lean/scripts/PrintAxioms.lean` (the 27 theorems of Solution.lean) | 9a29af3321c7c1b503f2cb7ad5768539d763a6085fe2b3ff2ff11af04b5473ca |
| `lean/comparator.json` | ca64b892bf93a7ed1151ccbd979878a83b6e8acf95d2ab6822c7bd0403ea945f |
| `lean/comparator-cell-layer.json` | fcb9f116d964dd7ece94e5236482900585505b75e351b15395c344d5f3ab1002 |
| `lean/comparator-certificate.json` | eabe670927cb054475d09ca65d76d3236f9b4c49c81d103c8047163481507d00 |
| `lean/comparator-fractional.json` / `-fractional-certificate.json` / `-fractional-cell-system.json` (not run) | 23e297cf… / 4759416… / 81a05d97… |

Fefferman's official statement is the copy already pinned by the September audit:
`corpus/navier-stokes/statements/clay-fefferman-navierstokes.pdf`, sha256
c1b5f27b1a64705cfaf1afceea513db5deedca8a18ca56ab32e7f86445a06d0c (with its errata page).

**The headline theorems.** The formal claim of this lane is about six declarations of `Solution.lean`:

- `Breakdown.breakdown_on_space (h : PeriodicSimilarityProfileExists) : BreakdownOnSpace`,
  `Breakdown.breakdown_on_torus (h : PeriodicSimilarityProfileExists) : BreakdownOnTorus`,
  `Breakdown.breakdown_on_space_of_weak (h : WeakPeriodicSimilarityProfileExists) : BreakdownOnSpace`
  (stated in `Challenge.lean:101–108`, listed in `comparator.json`);
- `Breakdown.CellLayerSystem.breakdownOnSpace_of_cell_system_condition`, `…breakdownOnTorus_of_cell_system_condition`,
  `…breakdownOnSpaceAndTorus_of_cell_system_condition`, each from `(h : CellSystemCondition D X R T Y N B)` for data of
  seven kinds (stated in `CellLayerChallenge.lean:7048–7080` and `CellLayerTheorems.lean:12–29`, listed in
  `comparator-cell-layer.json`).

**Every headline theorem is an implication, and that is the authors' stated design, not a hidden gap.** Their NOTICE
says so in its first lines (`lean/NOTICE`, sha256 3aa40649…, quoted verbatim):

> This package proves the three theorems of Challenge.lean and the two theorems of FractionalChallenge.lean. Suppose
> that the self-similar form of the incompressible viscous flow equations has a nonzero smooth solution that is periodic
> in time up to a fixed linear isometry (possibly orientation-reversing) and has the stated decay. Then
> breakdown_on_space states that for every viscosity there is smooth, compactly supported, divergence-free initial data
> on three-dimensional space for which the incompressible viscous flow equations have no solution that is smooth for
> all time and has bounded energy, […]

and, of the cell-layer theorems:

> The theorems breakdownOnSpace_of_cell_system_condition, breakdownOnTorus_of_cell_system_condition and
> breakdownOnSpaceAndTorus_of_cell_system_condition state that if data of these kinds satisfy CellSystemCondition, then
> BreakdownOnSpace holds, BreakdownOnTorus holds, and both hold, respectively; these are the conclusions of
> breakdown_on_space and breakdown_on_torus. No such data are given in this package.

The paper says the same (p. 4: the certificate "is not printed in this paper: it will be released soon", and that it
satisfies the conditions "is verified by a rigorous computation, involving interval arithmetic, which is not part of the
formalization"). The first three theorems assume a profile; the last three assume data that satisfy
`CellSystemCondition` (fifteen fields, `CellLayerChallenge.lean:7027–7046`). **What stays open is the certificate**: the
data (hash 3f7a335b84b6c7631742cacc5343dfcd11cf72f5221ff79b2b9268790b4b22c5 in the abstract and on p. 4) and the check
that they satisfy the hypothesis. This pre-registration therefore separates the **formal claim** (FC: Lean accepts the
six implications) from the **Clay claim** (CLAY: (C) and (D) unforced hold). CLAY cannot be decided by a kernel row
alone, and until the certificate is checked, no row of this lane can exclude that the hypothesis is unsatisfiable.

## What the authors say (their READMEs and NOTICE at ad53419d, read 2026-11-29), which this lane checks rather than repeats

- "The patched package was not rebuilt when this repository was assembled." The patch of 20 Nov changes a weight to
  (|m|+½)², allows one constant of a cell to be zero, and restricts the harmonics of a cell.
- Each `comparator*.json` "permits only the axioms propext, Quot.sound and Classical.choice"; every one has
  `"enable_nanoda": false`.
- `CellLayerChallenge.lean` "repeats in one file, for reading" the definitions the three cell-layer theorems use;
  `CellLayerTheorems.lean` states them "on top of the library module Breakdown/CertCell/StatementDefs.lean"; "each
  declaration of CellLayerChallenge.lean other than the three theorems has the same type as the declaration of the same
  name there and, up to proofs, the same definition. The file comparator-cell-layer.json lists the three theorems as
  stated in CellLayerTheorems.lean." So the authors' Comparator check of the cell-layer theorems takes its challenge
  definitions FROM THE SOLUTION'S LIBRARY; the self-contained file is paired with no configuration.
- The formal Theorem 1.1 omits the blow-up rate and the convergence to the profile; the formal Theorem 7.1 stops at a weak
  profile; "thirteen such differences" between the formal and the printed certificate are "a comparison of two
  definitions, made by reading them, and not a formal statement".
- Appendix B (p. 70): "The conditions that we have not written out are of the same kinds as those above." The paper does
  not print all of the conditions; the Lean `CellSystemCondition` is the only complete statement of them.
- The paper gives the certificate's hash without naming the hash algorithm (64 hexadecimal digits).

## What the control room had read before this pre-registration (disclosed)

Both READMEs, `NOTICE`, the six `comparator*.json`, `Challenge.lean`, `CellLayerTheorems.lean`, `Solution.lean` lines
1–80 and its theorem list, `CellLayerChallenge.lean` lines 1–40, 2368–2380, 2500–2520 and 7000–7086, the matching lines
of `Breakdown/CertCell/StatementDefs.lean`, `scripts/PrintAxioms.lean`, the lakefile and manifest, the paper's pp. 1–5
and the opening and close of Appendix B (pp. 49–50, 69–70) and Proposition B.1 (p. 55) in a pdftotext extraction, the
seven open issues (#1–#7) and the one comment on #2 (GitHub API, saved with their sha256 in the Phase A report). A grep
of `Breakdown/` and `Solution.lean` found no `sorry`, `admit`, `axiom`, `native_decide`, `unsafe`, `implemented_by`,
`extern`, `opaque` or `Lean.ofReduceBool`; 88 `set_option maxHeartbeats` lines (up to 8,000,000) and one `maxRecDepth`.
Also `CellLayerChallenge.lean:1830–1835` and `ExtendedCoerciveChallenge.lean:296–324` (issue #2's lines), and, to write
the bridge BR, seven Mathlib files at 0df444a3 (InnerProductSpace/Laplacian, Calculus/Gradient/Basic,
InnerProductSpace/PiL2, Calculus/ContDiff/Defs, Calculus/Deriv/Basic, Normed/Group/Bounded, ContDiff/FTaylorSeries).
Nothing else of the 2,259 library files was read. Writing BR meant matching cert-machine's transcription of Fefferman to
the release's `BreakdownOnSpace`, `IsSmoothSolution` and their operators; no clause-by-clause fidelity table was made,
and F1 is left to its two readers, who are not shown BR.
Issue #7's third-party verifier was NOT fetched, run or read beyond the issue text.

## The rows (each gets its own verdict; there is no single stamp beyond the table)

Words. CERTIFIED: the row passes as stated here. REFUTED: a proved failure, reproduced (a kernel rejection traced to an
ill-typed term or an extra axiom; a Lean elaboration error at a release line reproduced in isolation; an interval
enclosure entirely on the wrong side of a condition). REFUSED: the row cannot be certified, with the reason (rejected
and not yet traced, resources, cost, tool failure, not run, a control accepted). COMPUTED: a list or a measurement, never
a verdict. NEEDS DATA: the input does not exist yet (the certificate). PENDING is a state, not a verdict.

| id | what | passes (CERTIFIED) when | otherwise |
|---|---|---|---|
| I1 | integrity | the clone at ad53419d has HEAD, tree 96db4860, 2,285 files and the list sha256 above; every pin in the table matches; the lakefile guard (no cache service, no executable, no lakefile.lean) is clean | any mismatch: nothing is built; the run stops (stop rule S-2) |
| CHB | the challenges first | the release's six self-contained statement modules (`Challenge`, `CertificateChallenge`, `CoerciveChallenge`, `ExtendedCertificateChallenge`, `ExtendedCoerciveChallenge`, `CellLayerChallenge`) and cert-machine's two control challenges are compiled from Mathlib's official cache BEFORE any `Breakdown.*` module is compiled on the machine, then made root-owned and hashed; the hashes are re-checked before every judge run | a release `.olean` exists before CHB, or a hash changes: the judge rows that need it do not start |
| B1 | the patched package builds | `lake build` (all default targets) exits 0 from source, with Mathlib from its official cache only (`lake exe cache get`; if the cache lacks the tag v4.33.1, Mathlib built from source, recorded); all 2,270 modules (2,259 `Breakdown.*` + 11 roots) have an `.olean` built here and none existed before; no error line; NO `declaration uses 'sorry'` warning in `Breakdown/` or `Solution.lean`; the only `sorry` warnings are those of the ten statement files at the theorems they leave open (24 `sorry` lines at the pin) | a Lean error at a release line, reproduced by a second build of that module alone: REFUTED ("Lean rejects the text at ad53419d", with file:line and message; nothing about the mathematics); a resource stop: REFUSED on resources, with the measurement |
| AX | axioms | `#print axioms` of each of the six headline theorems ⊆ {propext, Classical.choice, Quot.sound}, by cert-machine's own six-line file AND by the release's `scripts/PrintAxioms.lean` run verbatim (all 27 recorded) | any other axiom: REFUTED |
| K1 | the judge, their configurations verbatim | Comparator (tag v4.33.0, 3927ad38, rebuilt on v4.33.1 as the only change, in its real Landlock sandbox under grh-lean's P1 disclosure) prints "Your solution is okay!" and exits 0 on `comparator.json` (K1-main) and `comparator-cell-layer.json` (K1-cl), each used byte-for-byte as pinned | a rejection: REFUSED until traced; REFUTED only when traced to an ill-typed term or an extra axiom |
| K1N | the same, nanoda ON | as K1, with the configurations changed in ONE key, `"enable_nanoda": true` (K1N-main, K1N-cl; the diff recorded); both "nanoda kernel accepts" and "Lean default kernel accepts" printed | as K1 |
| K1C | the self-contained cell-layer challenge | Comparator, nanoda on, with `challenge_module: "CellLayerChallenge"` (the release's own self-contained file, which imports only `ExtendedCoerciveChallenge` → … → `Challenge` → Mathlib), `solution_module: "Solution"`, the three cell-layer theorems, the three axioms: okay, exit 0. This is the row that checks the NOTICE's "same type and, up to proofs, the same definition" by the kernel instead of by reading, and the only cell-layer judge row whose challenge is compiled before the library | a constant mismatch: REFUSED, with every constant Comparator names (each then read by hand and stated) |
| K2 | a second kernel on the export | lean4export (v4.33.0, 15f6055e, rebuilt on v4.33.1) of the closure of the six from `Solution`; **K2a** nanoda 0da9f98f (all threads, 1 GiB stack) "no typechecker errors" (a pretty-printer error is not a type error; grh-lean's rule); **K2b** con-leche 5ea446d5 `--verified` accepts; **K2c** con-leche `--compare` justifies the three `Challenge` theorems against the export of `Challenge` and the three cell-layer theorems against the export of `CellLayerChallenge`. K2 is CERTIFIED on K2a, and K2b/K2c may not reject | a rejection by nanoda traced to an ill-typed term: REFUTED; untraced: REFUSED. If DERISK shows con-leche cannot read a v4.33 export, K2b/K2c are "not run: format", said as such, and K2 rests on nanoda alone |
| KR | Lean's fresh replay | `lake env leanchecker --fresh Solution` exits 0 | non-zero: REFUSED until traced |
| CTRL | planted controls (C1–C4) | each is REFUSED by every check it goes through, with its diagnostic naming the plant (an exit that is not 0, 124 or 137 and no acceptance line; grh-lean's A20/A23 rule): **C1** a copy of `Solution.lean` with `breakdown_on_space` proved by an added axiom `CertMachine.plantedAxiomC1` (Comparator; con-leche `--verified` on its export); **C2** the same copy with `breakdown_on_torus` proved by `sorry` (Comparator; con-leche); **C3** a copy of `Challenge.lean` with `HasCompactSupport u₀ ∧` removed from `BreakdownOnSpace` (Comparator vs `Solution`; con-leche `--compare`); **C4** a copy of `CellLayerChallenge.lean` with the field `coercivePin_ge` removed from `CellSystemCondition` (Comparator vs `Solution`, as K1C; con-leche `--compare`). C1 and C2 list only the planted theorem (grh-lean P3) | a control accepted: the instrument, not the release, is broken; every verdict that instrument gave is withheld (stop rule S-6) |
| F1 | statement fidelity | two readers — a fresh Claude agent and Astra (Codex CLI), the operator's choice of 29 Nov; Astra's half waits for its quota reset (Mon 1 Dec, 13:59 local); F1 is not a pod row — who do not see each other's reading, the Phase A report or any reading by the control room, fill `F1-template.md` independently: each clause of Fefferman's (C) and (D) with f ≡ 0 against the formal text of `BreakdownOnSpace`, `BreakdownOnTorus` and `IsSmoothSolution` (and the Mathlib definitions they use, at 0df444a3), file:line at the pin. CERTIFIED when both readers find every clause a match or a difference that only makes the formal theorem STRONGER (the September direction rule: a weaker competitor class or stronger data hypothesis is harmless), and both record the theorems' own hypotheses as "added hypothesis" | a difference that makes the formal conclusion weaker than Clay's, found by either reader and confirmed by the other or by a third reading recorded as an amendment: REFUSED for that clause, stated. Disagreement not resolved: REFUSED (no fidelity verdict) |
| F2 | issue #2 | decided by reading, against the pinned bytes: (a) the formal `CellSystemCondition` carries the joins across y₃ = 0 that issue #2 names — `IsJoinedScalar.same_t` and `plane_joins` (`CellLayerChallenge.lean:2372–2378`), required at order 2 for the strain and vorticity weights and order 0 for the ε and μ weights (`:2505–2519`), and the formal Proposition B.1 assumes `ContDiff ℝ 2` and `LipschitzWith` on all of space (`ExtendedCoerciveChallenge.lean:298–299, 322–323`); (b) the paper's p. 53 (weights given "separately for y₃ ≥ 0 and y₃ < 0") states no such join. CERTIFIED = issue #2's reading confirmed: the gap is in the paper's text, not in the formal hypothesis | (a) false: REFUSED and the lines read again by a second reader; (b) false: issue #2 does not stand (stated) |
| BR | cert-machine's bridge to Fefferman's text | the two files `instruments/ns-unforced/bridge/NsBridge.lean` and `NsBridgeTop.lean` (sealed with this file) compile on the pod against the built release (`lake build CertMachineBr.NsBridge CertMachineBr.NsBridgeTop`, exit 0, no `sorry`), and `#print axioms` of each of their three theorems ⊆ {propext, Classical.choice, Quot.sound}. `NsBridge.lean` writes Fefferman's (A) for n = 3 and f ≡ 0 — equations (1), (2), (3), (4), (6), (7) — from his text with Mathlib's own definitions only (Mathlib's `Laplacian.laplacian` and `gradient`, the one-sided t-derivative on [0,∞) at t = 0, partial derivatives along the coordinate vectors in (4), a lower Lebesgue integral in (7), u(x,t) with position first), and proves `not_clayA_of_breakdownOnSpace : Breakdown.BreakdownOnSpace → ∀ ν > 0, ¬ ClayA ν`; it imports only the release's `Breakdown/Defs.lean` (byte-identical to `Challenge.lean` lines 1–100). `NsBridgeTop.lean` composes it with the release: `not_clayA_of_profile` (premise `PeriodicSimilarityProfileExists`, NAMED AS THE OPEN PREMISE) and `not_clayA_of_cell_system_condition` (premise `CellSystemCondition`, the one the certificate is meant to meet). CERTIFIED = Lean accepts that the release's conclusion implies Fefferman's ¬(A), i.e. (C) unforced, as cert-machine wrote it; the (C) half of F1 is then a reading of cert-machine's 192-line file against Fefferman, and the reading of the release's statement is checked by the kernel. The torus half, (D), stays a reading (F1) | the files were written on 2026-11-29 WITHOUT being compiled (this Mac lacks the disk for Mathlib 0df444a3). A failure to elaborate is a fault of cert-machine's instrument, not of the release: BR is REFUSED (instrument) until a repair, which enters only by a dated amendment showing its diff; a repair may change proofs freely, and may change a statement-side definition (`R3`, `e`, `divR3`, `Decay4`, `ClaySolution`, `ClayA`) only to bring it closer to Fefferman's text, each such change listed and argued in the amendment, never to make a proof go through |
| F2X | issue #2's arithmetic, re-decided (credit: manvirjaswal, issue #2, 20 Nov 2026) | on the Mac, with cert-machine's `instruments/interval/` only (no Arb, no code of the issue's author or of the claimants), from the construction exactly as issue #2 states it (κ = 3, Γ = {(R_{π/3}, ½), (R_*, 0)}, D = 0, Z = c·P(σ)\|η\| with the printed quintic P, v = e^{−(y₁²+y₂²)/2 − 6y₃²}(−2y₃y₂C, 2y₃y₁C, −S) with C + iS = (y₁+iy₂)⁶; issue JSON sha256 2fc011e6…), with every interpretation choice written down and sealed as an amendment BEFORE anything is computed: enclosures of (a) the left side of (B.20), printed (8508892/125)·√3·π^{3/2} ≈ 656520.716; (b) ∫Z(\|∇v\|² − \|curl v\|²) dy / c ≈ 872.7189 and its plane term ≈ 904.42; (c) ∫\|∇²Z\|_op\|v\|² dy / c ≈ 198.5429; (d) (b) − (c) ≈ 674.176. CERTIFIED: each enclosure contains the printed value to its printed digits and (d)'s enclosure lies in (0, ∞), so the printed Proposition B.1 without the joins fails for this v (issue #2's reading confirmed). Supports F2; not in the verdict rule | an enclosure that excludes a printed value: REFUTED for that number (stated, and offered to the issue's author); an enclosure too wide to decide: REFUSED (resolution); an ambiguity in the construction that the issue does not settle: REFUSED (reading), stated |
| APPB | Appendix B on the certificate | NEEDS DATA until the certificate is released. On release, in this order, each step sealed as an amendment before the next: **H** the released bytes hashed; the paper names no algorithm, so SHA-256 is tried first, then SHA3-256, BLAKE2s-256 and BLAKE3, on the file as distributed (an archive as one file); a match under one, with its name, opens the rest; **M** a written map from the release's format to the Lean objects `D X R T Y N B` of `CellSystemCondition`, with issue #2's index note (`CellMatField.frameMap`, `CellLayerChallenge.lean:1833–1834`) checked, red-controlled on a planted permutation; **Q** each of the fifteen fields of the LEAN `CellSystemCondition` (`cell`, `shape_valueSets`, `entry_conditions`, `enclosure_numbers`, `coerciveL2_ge`, `coercivePin_ge`, `certificate`, `instantiation`, `offset_expansion`, `shift_numbers`, `frozen_form`, `adjoint_quadratic`, `adjoint_links`, `potential_entries`, `adjoint_defect`) decided on the data with cert-machine's own instruments — `instruments/interval/` (outward-rounded double intervals, exact rationals, `quadrature.js`) and `instruments/sos/` (exact rational matrix comparisons) — never Arb, FLINT, or any code of the claimants or of issue #7. Each field's decider must refuse a planted perturbation of its data past the field's margin before it is run on the real data. Per field: CERTIFIED (the enclosure lies on the right side), REFUTED (entirely on the wrong side), REFUSED (resolution), NEEDS DATA (a datum the field needs is not in the release). **The resolution rule** (the operator's answer, 29 Nov): our enclosures are outward-rounded doubles, and margins the authors checked at 128 bits may not close in them; a field whose enclosure straddles its bound is REFUSED on resolution — a limit of our instrument, stated as such, never a finding against the certificate. A second non-Arb decider (MPFI) enters only later, by amendment, and only if a released field needs it | no match in H: APPB REFUSED (hash mismatch) and nothing is decided on those bytes |
| CLAY | (C) and (D) unforced | never by a kernel row alone. Stated as CERTIFIED only when FC, BR, F1 and every APPB field are CERTIFIED, and then in these words: "Lean accepts that data satisfying CellSystemCondition give (C) unforced as cert-machine wrote it from Fefferman's text, and (C) and (D) unforced as read by two readers; and the released data satisfy CellSystemCondition by a computation outside Lean, independent of the authors' Arb computation" | NEEDS DATA until APPB has its verdicts; otherwise REFUSED with the rows it rests on |
| K1-cert, K1N-cert | supporting | `comparator-certificate.json` verbatim, and with nanoda on: okay | as K1; not in the verdict rule; dropped first under the ceiling |
| D1 | unused declarations | COMPUTED, optional: the release's constants outside the closure of the six (grh-lean's census rule); a list, never a verdict. Not in the sealed runner: it enters only by amendment, with its census file | — |

**K1 is kept** beside K1N by the operator's word (29 Nov): their configurations as they ship, nanoda off.

**Verdict rule (FC).** The formal claim — Lean v4.33.1 with Mathlib 0df444a3 accepts, from propext, Classical.choice
and Quot.sound alone, proofs of the six headline implications as stated at ad53419d — is CERTIFIED when I1, B1, AX,
K1-main, K1-cl, K1N-main, K1N-cl, K1C, K2 and KR pass and C1–C4 are refused. REFUTED only by B1's reproduced
elaboration error, AX's extra axiom, or a kernel rejection traced to an ill-typed term or an extra axiom (a person
traces it and a dated amendment records it; the recorder never writes REFUTED by itself). Otherwise REFUSED, with the
rows it rests on, or PENDING.

**Not run, not registered.** The three Fractional configurations ("not used by the paper", NOTICE); the Euler companion
(Alpöge, Buckmaster, Coiculescu; github.com/mcoiculescu/EulerBlowupPublic), out of scope by the operator's word (29 Nov);
issue #7's verifier (untrusted; its URL is malformed; it is Arb/FLINT and so not independent of the claimants' library).

## Machines and money

One CPU pod: cpu3m 16 vCPU / 128 GB RAM, container disk 200 GB, image runpod/pytorch:1.0.2-cu1281-torch280-ubuntu2404
(the image the earlier Lean pods used; it lacks /usr/bin/time, which the runner installs), `startSsh` with 22/tcp and the
account's PUBLIC_KEY. The price is read from the catalog when the pod is created (US$0.88/h on 2026-11-25) and recorded.
A different shape only by amendment (if the 16-vCPU shape refuses placement, cpu5m 16 vCPU or cpu3m 32 vCPU / 256 GB,
whose price then sets the deadline).

**Ceiling US$25** for this lane (the operator's word, 29 Nov, with the shape above). **DEADLINE** (unix time, given to the runner) = the pod's creation time + ⌊(25 − 1.5) /
price⌋ hours, and no later than the hour at which the RunPod balance, read with get-balance just before the creation,
would fall below US$2 at the summed burn of every running pod. At US$0.88/h and a sufficient balance that is 26 hours.
The balance is read at every milestone. The pod is deleted when its rows are pulled home and their seal is checked.

**Stop rules.**
- S-1 the clock: no step starts within 10 minutes of DEADLINE; a running step is stopped at it (`<step>.deadline`), and
  its row is REFUSED "not run: the lane's deadline".
- S-2 integrity: any I1 mismatch (HEAD, tree, count, list, a pin, the lakefile guard): nothing is built; the run stops.
- S-3 the judges and toolchains: an archive that is not GitHub's published one, or a judge not at its pin: the run stops
  at setup.
- S-4 B1 fails: every step that needs B1 does not start; B1-diag rebuilds the failing modules alone (`-j1`) once, to
  separate an elaboration error from a resource stop; seal, pull, delete.
- S-5 the sandbox: if Landlock does not hold (LL1 fails, or LL2's write succeeds), no Comparator step starts (those rows
  REFUSED: no sandbox); the other rows run.
- S-6 a control accepted: the instrument that accepted it is broken; no CERTIFIED is written for any row resting on it.
- S-7 memory or time: an OOM kill or a step timeout is REFUSED on resources, with the measurement; a retry (at lower
  parallelism) only by a dated amendment.
- S-8 the money: if the spend would cross US$25, `/root/ns-unforced.stop` stops new starts; pull, delete.
- S-9 upstream moves during the run: the run stays at ad53419d; nothing is re-pinned without an amendment.
- S-10 the certificate appears during the run: it is not touched on the pod; APPB proceeds on the Mac under its own
  sealed amendments.

**Order under the ceiling** (the runner's `all`): setup, DERISK, I1, CHB, B1, AX, BR, EXP, K2, CTL (C1, C2), K1N-cl, K1C,
C4S, K1N-main, C3S, K1-cl, K1-main; KR beside the Comparator chain in a second invocation; then K1N-cert, K1-cert.
Dropped first: K1-cert and K1N-cert, then K1-main and K1-cl (K1N runs the same checks plus nanoda).

**The instruments** (not run before the seal): `instruments/ns-unforced/run-pod.sh` (the pod runner, adapted from
tools/runpod-grh-lean.sh; its header says how the pod is started), `instruments/ns-unforced/record-sketch.py` (the
Mac-side recorder, a sketch of tools/check-ns-unforced.py) and the bridge `instruments/ns-unforced/bridge/NsBridge.lean`,
`NsBridgeTop.lean` (row BR). All are sealed with this file, and the commit that holds
them is pushed before the pod is created, because the runner fetches PREREG.md, AMENDMENTS.md and itself at that commit.

## What this lane does NOT establish

- Anything about the mathematics beyond what the kernels check. No person reads the 600,000 lines; the paper's 79 pages
  are read only where a row names them (F2, APPB's map).
- That `CellSystemCondition` (or `PeriodicSimilarityProfileExists`) can be satisfied. Until data are decided against
  it, the six implications could be vacuous, and no kernel row can rule that out.
- The certificate, before it is released; and the authors' Arb/FLINT computation, which is not ours to run and is not
  run here. APPB, if it passes, is a second computation outside Lean, not a formal proof that the data satisfy the
  hypothesis: the map M from the data to the Lean objects is a written reading, red-controlled, not a theorem.
- The paper's Theorem 1.1 beyond its formal form: the blow-up rate (T − t)^{-1/4} and the convergence to the profile are
  not in the formal statements (README).
- Anything about Anthropic's or NYU's process, the authorship, or the role of the language models named in the commits.
- The Fractional theorems, the Euler companion, and every statement the six do not reach.

## What is published

Records under corpus/ns-unforced-check/, a certificate when every registered row has a verdict, and a report page built
from the records. Every text to the authors or to the Lean community is a facts sheet the operator writes in his own
words; nothing is posted, filed or sent without his word.
