# grad-conjecture — pre-registration (cert-machine; sealed before any run)

Written by an agent of the control room (Claude Opus 5.5, for Carlos Toledo) on 2026-12-01: drafted between 00:41 and
about 00:54 UTC (`date -u`; 30 Nov, 21:41 local) on the operator's word "go: Mac only, no pods, US$0, Claude only (no
Astra this round)"; the operator's answers to the nine Phase A questions folded in (§0) and the file finalised at about
01:12 UTC on his word "SEAL". Nothing has been computed, built or sent. No identity, inequality, symmetry or Lean check
has been run by any decider. It binds once the control room commits it (and timestamps it) before Phase B starts;
changes after that are dated amendments in `AMENDMENTS.md` (A1, A2, …), never edits of this file. The lane leads with
every gap, dated at the pin, before any verdict. Target row: `corpus/targets.json`, id
`grad-conjecture-counterexamples-2026-09`. The Phase A report (gaps G1–G10, the questions in full) is a private note of
the control room, `notes/grad-conjecture-2026-11-30/PHASE-A-REPORT.md`, and is not part of the seal.

## 0. The operator's answers to the Phase A questions (accepted as recommended, 2026-12-01)

- **Q1 the yardstick.** Each paper is decided against the statement IT names: Landreman against Cardona et al.
  Conjecture 2.5 (row L-C25); GS against Constantin–Drivas–Ginsberg Conjecture 1 (G-FID, G-LEAN); Issan et al. against
  their own claim, broken stellarator symmetry (I2-SS, IS-SS). The Landreman and Issan families are ALSO decided against
  CDG Conjecture 1 in rows labelled "also" (L-CDG, I-CDG), never presented as the authors' claim. The fidelity table of
  §2 is published whatever the verdicts.
- **Q2 Grad 1967/1985.** Pinned only if the operator supplies the bytes from a library; otherwise every quote of Grad is
  cited through CDG and Landreman, and the record says so. Until then the original wording is NEEDS DATA and no row rests
  on it.
- **Q3 Lean.** Not this round. G-SRC and G-FID run on the Mac now; G-B1, G-AX, G-K2, G-CTRL (and so G-LEAN) wait for a
  later pod lane with nanoda, on the operator's word, and are NEEDS DATA in this lane's record.
- **Q4 parameter scope.** As in §4: identity rows for all parameters (symbolic); domain/topology rows symbolic where the
  paper's own inequalities allow, else at the §4 points; SYM, SS and NI only at the §4 points.
- **Q5 the shear.** Out of scope. ι(ψ) off the axis, magnetic shear and irrational surfaces are listed in §11 as not
  established; LS-NUM decides ι(0) only.
- **Q6 fidelity readers.** G-FID uses two fresh Claude agents, blind to each other, to this file's §2 commentary and to
  the Phase A report (no Astra this round).
- **Q7 sympy.** A candidate generator only (the L2 inverse map, witness points), never a verdict (§8).
- **Q8 related papers.** arXiv:2611.07672 and arXiv:2611.10786 are out of scope (§10); the targets row notes them.
- **Q9 targets.json.** The row update (measured/next) is applied by the control room at the seal commit, from
  `corpus/grad-conjecture/targets-row-update.json`; this lane's agent does not edit targets.json.

## 1. The targets, pinned

All fetches were made on 2026-12-01 (UTC) into `~/Projects/grad-scout/` (outside this repository). The papers' sha256
is of the PDF bytes served by arxiv.org/pdf/<id>v<k> at that time.

| object | version / commit | sha256 |
|---|---|---|
| M. Landreman, "Analytic toroidal 3D MHD equilibria and steady Euler flows with invariant surfaces", arXiv:2609.26742 (14 pp.) | **v2** (28 Sep 2026; v1 22 Sep not fetched) | 3465595b0aa0e954e1885f94c898b6cb76c87220e446b5c1b11b087cef0f18d4 |
| O. Issan, J. Citrin, M. Landreman, B. Tracey, "Analytic non-axisymmetric 3D MHD equilibria without stellarator symmetry", arXiv:2610.07304 (11 pp.) | **v1** (5 Oct 2026; the only version) | 8684a59d6826ba20953deeb560d84d40018dba0c4e321ef747c972cc3237dcc9 |
| J. Gómez-Serrano, L. Liehr, M. A. Taylor, "Counterexamples to Grad's conjecture", arXiv:2609.24739 (147 pp.) | **v1** (21 Sep 2026; the only version) | 15dc04854c14d3220b3b0579c17430a0e349e70af780a1b5d741e831001f5353 |
| P. Constantin, T. D. Drivas, D. Ginsberg, "Flexibility and rigidity in steady fluid motion", arXiv:2007.09103 (CMP 385, 2021) — Conjecture 1, the formulation GS refutes | v2 (27 Feb 2021) | 62047a90e18f2390d6cd1d0d6b87d75fbb380e7b008d87d8f4eeb463b1bb8fc2 |
| R. Cardona, N. Duignan, D. Perrella, "Asymmetry of MHD equilibria for generic adapted metrics", arXiv:2312.14368 (ARMA 249, 2025) — Conjecture 2.5, the formulation Landreman v2 refutes | v2 (6 Sep 2024) | c6716ca42aec11841e556eb638d4af771cf027fbb28bc5a81a152b97424aa1d8 |
| H. Grad, "Toroidal containment of a plasma", Phys. Fluids 10, 137 (1967); H. Grad, Int. J. Fusion Energy 3, 33 (1985) | **NOT PINNED** (paywalled; quoted here only through the four papers above) | — |

**Repositories** (cloned 2026-12-01; full per-file manifests, `git ls-files | sha256sum | LC_ALL=C sort -k2`, in
`corpus/grad-conjecture/pins/`):

- github.com/landreman/analytic_3d_equilibria at **c97fbcdd879206e0cfee6ad6e885ae0b13e215e8** (2026-09-24 12:44 −04:00,
  "Add animations"), tree fb22e1aad6fc57281e4d3d6af032a3e148422364, **38 files**, manifest
  `pins/analytic_3d_equilibria-c97fbcdd.sha256` = ecb532134bca65e1957e984d36ce9aad3b8b546c10843b826e7f9fb27b845c6d. No
  issues filed (GitHub API, 2026-12-01). The claimant's self-checks it holds (read, not run, never reused):
  `iota_2/20260910-04_analytic_3d_equilibrium_iota2_sympy.ipynb` (d1018b8b…), `iota_2/20260911-01_analytic_3D_equilibrium_iota2.nb`
  (cbf2c869…), `sheared_iota/20260921-01_analytic_3D_equilibrium_sheared_iota_sympy.ipynb` (b539799a…),
  `sheared_iota/20260913-01_check_analytic_3D_equilibrium_sheared_iota_autodiff.ipynb` (ce36ae5d…); the GPT-6 Astra Pro
  transcripts `iota_2/analytic_3D_equilibrium_iota2_prompt.pdf` (136a1bd2…), `sheared_iota/…_prompt1.pdf` (18d25771…),
  `…_prompt2.pdf` (35514ab4…) (not opened).
- github.com/lukasliehr/Grad-Conjecture at **1b2d0c1e8e06fbabd1c388f2c87238215c8bb0f7** (2026-09-22 07:00 +02:00, "Link to
  arXiv instead of storing the paper PDF"), tree c681bd39d0514c7e562270ebc660d6517e282f46, **5,870 files** (5,847 `.lean`,
  566,654 lines), manifest `pins/grad-conjecture-1b2d0c1e.sha256` =
  37f5e230ce9851e7a49151b43abfe877fa7972f0e496fcb5a1576fd9fa42a89b. Toolchain `leanprover/lean4:v4.33.1`; Mathlib
  **0df444a360eaa60ab8c11dca51a86af692955474** (the same pin as the ns-unforced lane). Key files: `Showcase.lean`
  445961d6… (13,180 B, 242 lines, two intentional `sorry`), `Showcase_WithProofs.lean` 25b84665…, `lakefile.toml`
  dfef86d4…, `lake-manifest.json` fb0522b3…, `lean-toolchain` 3aac669c…, `LeanCode/MODULES.tsv` 51b3d19e…,
  `LeanCode/Applications/MHS/AKEH11ExactOriginalMain.lean` d5f28ffe…, `Comparator/VERIFICATION.md` 6750375d…,
  `Comparator/PAPER_CORRESPONDENCE.md` a7a05f54…. Issue #1 (xiaoyixie, 2026-10-29, open, no comments): proof built on
  Linux 32 vCPU / 128 GB, `lake build Comparator` ≈ 162 min, axioms {propext, Classical.choice, Quot.sound}; two
  packaging checks fail (stale `Showcase_DefinitionSurface.lean`, comments only; `LakeLayoutCheck.lean` looks up a
  `LeanCode` target that no longer exists).

## 2. Grad's conjecture as each paper states it (the FID input; read, not decided)

- **Landreman v2** quotes Grad 1967 ("…we find it very unlikely that there exist a general class of toroidal equilibria
  with smooth p…") and Grad 1985 ("other than the stated symmetric exceptions, there are no families of solutions
  depending smoothly on a parameter"). Abstract: "These counterexamples to Grad's conjecture". §4 narrows it:
  "counterexamples to the formulation of Grad's conjecture in, for example, **Conjecture 2.5 in Cardona et al. (2025)**".
- **Cardona–Duignan–Perrella Conjecture 2.5**: "Let M ⊂ R³ be a toroidal domain. Suppose there exists an MHD equilibrium
  (X, p) on M where p has toroidally nested level sets. Then, the equilibrium is axisymmetric." (Def. 2.1: solid toroidal
  domain; nested level sets with axis γ; Prop. 2.2: p constant on ∂M and critical set a connected embedded curve in int M
  suffice.) Only axisymmetry is excepted; no non-isolation clause; no condition on B away from the axis.
- **Gómez-Serrano–Liehr–Taylor** refute **Constantin–Drivas–Ginsberg Conjecture 1**: "Any non-isolated and non-vanishing
  (away from the 'magnetic axis') smooth unforced MHS equilibrium on a (topologically toroidal or cylindrical) domain
  T ⊂ R³ that has a pressure possessing nested level sets which foliate T has either plane-reflection, axial or helical
  symmetry." GS prove more: the full signed stabilizer (isometries with g*B = ±B) is exactly C_N.
- **Issan et al.** paraphrase: "smooth toroidal equilibria with non-constant pressure do not exist apart from specific
  configurations, such as axisymmetry or mirror-reflection symmetry with zero rotational transform (ι = 0)". They do
  not claim a new counterexample; their claim is that two families **break stellarator symmetry** (their eq. (3): a
  π-rotation about the x-axis with B(Sx) = −S B(x)).

These are three different statements (Phase A report, §Gaps G1). The lane decides each paper against the statement IT
names, and reports the Landreman and Issan families against CDG Conjecture 1 as a separate, labelled "also" row.

## 3. The decidable core (what is exact, what is interval, what is reading)

**Exact (symbolic, all parameters at once).** For every analytic family the equilibrium identities ∇·B = 0,
(∇×B)×B = ∇p and B·∇ψ = 0 are identities in an explicit differential algebra:
- ι = 2 families (Landreman §2, Issan §2): rational functions of x, y, z and the parameters, with one square root
  F² = 1 − (1−s)² − 4z² (Issan: −4τ₀sz more), a² = 1+ε, b² = 1−ε (Issan: Ω² = 1 − τ₀²). Zero test: normal form modulo
  F² − f (and the parameter relations) has numerator 0 in both the F-free part and the F part. Complete for this algebra.
- sheared families (Landreman §3, Issan §3): Wirtinger coordinates ω, ω̄, z; generators E = e^{−iλz}, Ē, K, K̄
  (K² = ω̄² + ε, K̄² = ω² + ε), P = e^{iΞ}, P̄ (Ξ = ωK + π/2 − S [+ iτ₁]); derivations ∂_ω K = 0, ∂_ω̄ K = ω̄/K,
  ∂_z E = −iλE, ∂P = iP ∂Ξ; Re(·) as (· + conj ·)/2 with conjugation swapping the barred generators (and τ₁ ↦ −τ₁ inside
  i·τ₁, which is real). Coefficients in Q(i)[ε, S, λ, τ₁]. A zero normal form decides the identity (Ax's theorem gives the
  algebraic independence the normal form needs; written out in the record, not machine-checked). A NON-zero normal
  form is never a REFUTED by itself: it opens a witness search (below).

**Interval / exact-number witnesses (at pinned parameter points).** A failed identity, a symmetry that does NOT hold,
a strict inequality on a domain: decided at points with exact algebraic numbers (ι = 2 families: everything lies in
Q(√r)) or with outward-rounded intervals (sheared families: exp, sin, cos, sqrt; witnesses are chosen in Cartesian
coordinates so no arcsin/arctan enclosure is needed).

**Reading, not decision.** The topological assembly (local diffeomorphism + explicit inverse ⇒ diffeomorphism onto a
solid torus), continuity of a family in C^k (non-isolation), Ax's theorem, the statement fidelity rows, and everything
in GS beyond its Lean.

**Not decidable here this round.** GS's existence proof (Nash–Moser, no closed form; only its Lean is checkable);
the sheared families' ι(ψ) profile off the axis (printed to 5 digits from a numerical ODE; a validated rotation-number
computation is not an instrument we have); Grad's 1967 wording (not pinned).

## 4. Parameter points (fixed now, before anything is computed)

Identity rows (EQ, DIV, FL) are decided symbolically for the whole family. Domain/topology rows are decided
symbolically where the paper's own inequalities make that possible, else at the points below. SYM/SS/NI rows only at
the points below (one point suffices for a counterexample; the family is needed only for non-isolation).

- L2 (Landreman §2, Fig. 1): ε ∈ {1/4, 1/2, 7/10}, δ = 1/64, p_a = 2δ.
- LS (Landreman §3, Fig. 2 and eq. 3.27): (ε, S, δ, λ) = A (27/25, 3, 49/200, 7/2), B (4, 7/2, 49/200, 7/2),
  C (28/5, 4, 8/25, 2), D (2, 1, 1/200, 1) [λ = 1 chosen here; (3.27) leaves it free].
- I2 (Issan §2, Figs. 2/4): ε = 1/2, τ₀ ∈ {−1/2, 0, 1/2}, δ = 1/64 (τ₀ = 0 is the positive control: it must reproduce L2).
- IS (Issan §3, Figs. 5/8): ε = 6/5, S = 7/5, λ = 8/5, δ = 7/50, τ₁ ∈ {−2/5, 0, 2/5} (τ₁ = 0 must reproduce LS).

(The decimals printed in the figures are read as the exact rationals above.)

## 5. The rows

Words. **CERTIFIED**: the row passes as stated. **REFUTED**: a proved failure — an exact or interval witness entirely on
the wrong side, reproduced by both deciders. **REFUSED**: cannot be certified, with the reason (resources, tool, an
ambiguity, a control accepted, the deciders disagree). **COMPUTED**: a list or a measurement, never a verdict.
**NEEDS DATA**: the input does not exist or is not in hand. PENDING is a state, not a verdict.

### Common

| id | what | CERTIFIED when | otherwise |
|---|---|---|---|
| I1 | integrity | both clones at the commits, trees and manifest hashes of §1; the three paper PDFs at their sha256 | any mismatch: nothing runs |
| T0 | transcription | every formula used is transcribed by hand from the PINNED PDFs (never from the claimants' notebooks) into `corpus/grad-conjecture/formulas/*.json`, each with page and equation number, and sealed (sha256 in an amendment) BEFORE any decider runs. Issan eq. (7) (ψ for the τ₀ family) renders ambiguously in text extraction: it is resolved from a page image, recorded, and if still ambiguous BOTH readings are decided and reported | a formula changed after the seal: every row using it is REFUSED (stop rule S-3) |
| CTRL | planted controls (§7) | every plant is refused by the row it targets, by both deciders | a plant accepted: that decider is broken; no CERTIFIED resting on it (S-5) |

### Landreman, ι = 2 family (L2) and sheared family (LS) — the same row set for each

| id | what | CERTIFIED when | otherwise |
|---|---|---|---|
| L2-DIV / LS-DIV | ∇·B = 0 | zero normal form in D1 and D2, all parameters | non-zero: witness search; a point where both deciders enclose ∇·B away from 0 is REFUTED |
| L2-EQ / LS-EQ | (∇×B)×B = ∇p with p = p_a − 2ψ (L2, eq. 2.4) / p = p_a − ψ/λ² (LS, eq. 3.3) | as DIV, three components | as DIV |
| L2-FL / LS-FL | B·∇ψ = 0 | as DIV | as DIV |
| L2-SM / LS-SM | B, ∇×B, p analytic on a neighbourhood of the closed domain Ω̄_δ | L2: s > 0 and F > 0 on Ω̄_δ for every 0 < δ < (1−ε)²/4 (via the exact identity q² = z² + (s−1)²/4 and q ≤ ε/2 + √δ < 1/2); LS: Ω̄_δ avoids {x = 0, \|y\| ≤ √ε} and K ≠ 0, from (3.15) (σ ≥ S − arcsin k_b > 0), symbolically where the inequality chain is exact, else at the LS points | a domain point where a radicand or K vanishes: REFUTED with the point |
| L2-TOP / LS-TOP | Ω_δ is a solid torus, coordinates cover it once, ψ-levels are nested tori | (a) the coordinate identities hold exactly — L2: ∂_ζ r = B(r), det ∂(x,y,z)/∂(u,v,ζ) = −ab, ψ(r) = (u+ε/2)² + v², image in U_ε; LS: (3.10), (3.11), (3.14), Jacobian (3.18); (b) an explicit inverse (L2: derived by us from (2.11)/(2.14); the paper says only "It can be shown"; LS: (3.12) as printed) composes to the identity in both orders on the stated domains; (c) one toroidal transit per 2π of ζ. The assembly into "diffeomorphism onto a solid torus" is written out as an argument in the record | (a) or (b) fails: REFUTED with a witness, or REFUSED if the inverse cannot be produced (the claim then stands unproved, not refuted) |
| L2-AX / LS-AX | the magnetic axis | ψ = 0 exactly on the printed axis curve (2.19) / (3.20); ∇ψ = 0 only there (from TOP); the curve is embedded; L2: non-planar for ε ≠ 0 (exact four-point determinant); LS: a planar ellipse with a_c ≠ b_c for ε > 0 | as DIV |
| L2-NV / LS-NV | B ≠ 0 on Ω̄_δ | L2: B·∇φ = abF/(x²+y²) (2.22) as an exact identity, with F > 0 from SM; LS: B·∇ζ = (2G)^{−1}√(cosh²ν − k²) (3.23) exact, with k < 1 | as DIV |
| L2-NEST / LS-NEST | Cardona Def. 2.1 via Prop. 2.2 | p constant on ∂Ω_δ, critical set of p in Ω̄_δ = the axis, a connected embedded curve in the interior (from SM, TOP, AX) | inherits |
| L2-SYM / LS-SYM | symmetry | COMPUTED: the signed stabilizer Stab±(Ω, B, p) (GS eq. 1.4) at each pinned point, by the procedure of §6. CERTIFIED (a) "not axisymmetric, no continuous Euclidean symmetry" when the axis is not a round circle (AX); (b) "no plane-reflection symmetry" (Landreman §1) when every orientation-reversing candidate is refuted by a witness; (c) the paper's positive claims (stellarator symmetry: π-rotation about the x-axis with B → −B; two field periods: π-rotation about the z-axis) each proved by an exact identity | (a)/(b) a symmetry found: REFUTED for that sub-claim; (c) an identity fails: REFUTED |
| L2-NI / LS-NI | non-isolation (needed only for CDG Conjecture 1) | distinct parameter values give equilibria not related by (1.3) of GS (similarity, field scale, pressure shift): an exact similarity invariant of the axis (L2: (ε/2)/√(1−ε²), amplitude over radius; LS: a_c/b_c) is strictly monotone along the family. Continuity of the family in C^k: argued in the record, not decided | REFUSED (reading) |
| L2-NUM | printed numbers, optional | V(ψ) = 2π²abψ (2.20), Φ_t = πabψ (2.21), ⟨\|B\|²⟩ (2.26)–(2.27), β_V = 2/57 for Fig. 1 (2.29): exact | stated per number |
| LS-NUM | ι(0) = h₀H(ε) (3.26) at point D printed as ≃ 2.28690, optional | an interval quadrature (`instruments/interval/quadrature.js`) encloses the 1-D integral and the enclosure rounds to the printed digits. ι(δ) ≃ 2.2878 is NOT decided (no validated ODE instrument) | REFUSED (tool) for ι(δ), stated |
| L-C25 | **Landreman's stated claim**: a counterexample to Cardona Conjecture 2.5 | for L2 (and separately LS) at ≥ 1 pinned point: DIV, EQ, SM, TOP, NEST, SYM(a) CERTIFIED | REFUSED with the rows it rests on; REFUTED only through a REFUTED row |
| L-CDG | also (not claimed in those words by the paper): a counterexample to CDG Conjecture 1 | L-C25 plus NV, SYM(b), NI | as L-C25 |

### Issan et al., ι = 2 family with τ₀ (I2) and sheared family with τ₁ (IS)

The same rows as L2/LS (I2-DIV, -EQ, -FL, -SM [domain bound 0 < δ < (1 − Ω²ε)²/4], -TOP [map (10), Jacobian −ab/Ω³ (11)],
-AX [axis (12) / (20)], -NV, -NEST; IS-SM [δ < ½ sin²(min(S, π/2))], IS-TOP [Jacobian of §3.1]), plus:

| id | what | CERTIFIED when | otherwise |
|---|---|---|---|
| I2-SS / IS-SS | **their stated claim**: stellarator symmetry broken for τ₀ ≠ 0 / τ₁ ≠ 0 | (narrow, their eq. 3) the π-rotation about the x-axis with B → −B is not in Stab±, by a witness, at τ = ±2/5 or ±1/2; and (wide) no π-rotation about ANY line maps (Ω, B, p) to (Ω, −B, p) — decided over the finite candidate set of §6. At τ = 0 the narrow symmetry must be PROVED (positive control) | narrow fails: REFUTED; wide fails: reported as "stellarator-symmetric about another line", REFUTED for the wide reading only |
| I2-SYM / IS-SYM | the full signed stabilizer | COMPUTED, as L2-SYM; the field-period rotation R_z(π) is expected to survive (the paper keeps N_fp = 2 in §3.4 explicitly; §2 does not say) | — |
| I2-RED / IS-RED | reduction | τ = 0 reproduces L2 / LS term for term (exact) | REFUTED (their "recovers" sentence) |
| IS-HAM | Hamada condition, optional | the closed-line integral of §3.2 reduces exactly to the stated complete elliptic integral form | REFUSED (reading) |
| I-CDG | also: a counterexample to CDG Conjecture 1 | as L-CDG for I2 / IS | as L-CDG |

### Gómez-Serrano–Liehr–Taylor (G)

| id | what | CERTIFIED when | otherwise |
|---|---|---|---|
| G-SRC | source integrity, Mac, seconds | every one of the 5,839 entries of `LeanCode/MODULES.tsv` matches the sha256 of the file at the pin, by OUR script (their `check_sources.py` is not run); issue #1's stale-surface finding re-observed by our own diff (comments only, or not) | a mismatch: stated; nothing else changes |
| G-FID | statement fidelity, reading | two fresh Claude readers, blind to each other, to this file's §2 commentary and to the Phase A report, fill a clause table: each clause of CDG Conjecture 1 (and of Cardona 2.5) against `Showcase.lean` at the pin (file:line) and the Mathlib definitions it uses. CERTIFIED when both find every clause matched or strengthened (e.g. `ExactCyclicSymmetry` is stronger than "no plane-reflection, axial or helical symmetry"; `B x = 0 ↔ x ∈ Γ` matches "non-vanishing away from the axis"; `ModuliCurve`'s `¬ IsOpen {f λ}` against CDG's "non-isolated … aside from trivial rescaling or translation") | a clause weakened, found by one reader and confirmed by the other: REFUSED for that clause; unresolved disagreement: REFUSED |
| G-B1 | `lake build Showcase Showcase_WithProofs` from source, Mathlib from its official cache | **not run this round** (§8): NEEDS DATA (a machine) | — |
| G-AX | `#print axioms` of `Grad.OriginalMainConsumer.actualOriginal_mainTheorem` and `Grad.Showcase.equilibria_with_exact_cyclic_symmetry` ⊆ {propext, Classical.choice, Quot.sound}, by our own file | not run this round | — |
| G-K2 | a second kernel (nanoda) on a lean4export of the closure | not run this round; pod lane | — |
| G-CTRL | Lean controls: the main theorem re-proved by a planted axiom; by `sorry` | not run this round | — |
| G-LEAN | the formal claim | CERTIFIED only on G-B1, G-AX, G-K2 with G-CTRL refused — this round NEEDS DATA | — |

## 6. The symmetry procedure (L2/LS/I2/IS-SYM and -SS), fixed now

Every g ∈ Stab±(Ω, B, p) maps the critical set of p (the axis A) onto itself and preserves |B|² (g*B = ±B), hence
permutes the finite sets E_max, E_min of points of A where |B|²|_A attains its maximum, resp. minimum. Step 1: compute
E_max and E_min exactly (ι = 2 families: |B|² along A is a trigonometric polynomial in ζ; sheared: by interval root
isolation). Step 2: take E = E_min if it is not coplanar, else E_max, else E_min ∪ E_max; if E is coplanar, add the
two unit normals of its plane as candidates. Step 3: enumerate the isometries that permute E (finitely many; each is
fixed by the images of 4 affinely independent points, or by 3 points plus the orientation choice), keep those mapping
A onto A (exact for ι = 2; interval for sheared). Step 4: for each survivor and each sign σ = ±1, either prove
p∘g = p and B∘g = σOB by an exact identity, or refute it with one witness point in Ω where both deciders separate the
two sides. If |B|² is constant on A (it is at ε = 0, the axisymmetric control), the procedure says so and does not
certify anything. A candidate neither proved nor refuted: SYM REFUSED.

Continuous symmetries: a one-parameter group of isometries preserving a compact embedded closed curve that it does not
fix pointwise has circular orbits, so the curve is a round circle; hence "A is not a round circle" ⇒ no axial, helical
or other continuous Euclidean symmetry (argument written in the record; the decided fact is AX's non-circularity).

## 7. Planted controls (each must be refused, by both deciders, by the row named)

- P1 (L2-EQ): By with b/a replaced by a/b. P2 (L2-EQ): p = p_a − ψ. P3 (I2-EQ): F² without the −4τ₀sz term.
- P4 (LS-EQ, from the claimant's own mutation knob, re-written by us): K = ω̄·√(1 + ε/ω²) (ω̄ → ω under the root).
- P5 (L2-AX): ψ with offset −2 − ε² (the constant in the claimant's Mathematica notebook) — "ψ = 0 on the axis" must fail.
- P6 (L2-SM): δ = (1−ε)²/4 + 1/100 — the domain row must refuse.
- P7 (I2-SS / IS-SS): the claim "stellarator-symmetric" at τ ≠ 0 must be REFUTED with a witness; at τ = 0 it must be
  PROVED (positive control, the decider is not refusing everything).
- P8 (SYM): at ε = 0 (axisymmetric) the procedure must NOT certify SYM(a).
- P9 (decider sabotage): D1 with the chain-rule term for F dropped; D2 with one curl sign flipped — each must turn a true
  EQ row red, or the two deciders must disagree.
- P10 (EQ): the Solov'ev field B₀ of (2.6) with p = p_a − Ψ₀ (wrong factor) must be refused; with p = p_a − 2Ψ₀ it
  must pass (positive control).

## 8. Tools, deciders, machines, stop rules

- **D1** `instruments/grad/algebra.py` (to be written in Phase B): Python standard library only; sparse multivariate
  polynomials over Q(i) as dicts of exponent tuples → `Fraction` pairs; rational functions as unreduced
  numerator/denominator; the algebraic generators and derivations of §3; zero test by normal form.
- **D2** `instruments/grad/js/algebra.js` (Phase B): Node, BigInt rationals, a different representation (recursive dense
  polynomials in a fixed variable order) and its own differentiation and reduction code; shares no code with D1.
  A verdict on an identity row needs both zero normal forms; disagreement is REFUSED.
- **Intervals**: `instruments/interval/` (outward-rounded doubles; exp, sin, cos, sqrt are present; no arcsin/arctan
  is needed, §3). Second interval decider: `instruments/bigfloat/` where it has the function (exp, log) and exact
  Q(√r) arithmetic for the ι = 2 families; for sin/cos at a witness, a Python `Fraction` Taylor enclosure with an
  explicit remainder bound written for this lane. Witnesses must be separated by both.
- **sympy 1.14** is allowed ONLY as a candidate generator (e.g. to propose the explicit inverse of (2.11) for L2-TOP(b),
  or a witness point). Nothing it prints is a verdict.
- **The claimants' notebooks** were read in Phase A (disclosed, §9); their code is not run and not copied.
- Machine: this Mac (8 cores, 16 GB, 16 GiB disk free on 2026-12-01). No pod. US$0. Every run under `nice`, one
  `caffeinate` per pipeline, stop at 20 % battery.

Stop rules. S-1 integrity (I1) fails: nothing runs. S-2 an expression exceeds 10⁶ terms, 4 GB resident or 2 h for one
row: that row REFUSED on resources, measured; no retry without an amendment. S-3 a T0 formula edited after its seal:
its rows REFUSED. S-4 a non-zero normal form: no REFUTED without a two-decider witness; the transcription is re-read
against the page image FIRST (a transcription slip is ours, not the paper's) and the re-read is recorded as an
amendment before any witness search. S-5 a planted control accepted: every CERTIFIED of that decider is withheld until
it is repaired and every row re-run. S-6 Lean rows are not started this round. S-7 nothing is posted; outreach is the
operator's.

## 9. Disclosed before the seal

Read in Phase A: the three papers in full where a row names them (GS: §1 and §16 in full, §2–15 not read), CDG §1,
Cardona §1–2, the Landreman README and his four self-check notebooks (sympy, Mathematica, JAX), the GS README,
`Showcase_WithProofs.lean`, `Showcase.lean` (lines 22–150), `Comparator/README.md`, `VERIFICATION.md`,
`PAPER_CORRESPONDENCE.md`, issue #1. While reading, the agent re-derived two of Landreman's displayed lines by hand
((2.22), and the consistency of (2.4), (2.15) and (2.17)); these are not verdicts, are not recorded as results, and are
redone by D1/D2. No formula was evaluated by any program.

## 10. Prior checks (none independent of the claimants found)

Landreman: "All equations were confirmed manually by the author"; the repository's sympy and Mathematica notebooks
(`simplify` → 0) and a JAX autodiff check at 100 random points with atol 1e-14. Issan et al.: "Every derivation was
independently re-derived and checked symbolically by the authors"; the verification code was written by Gemini 4
Argon; no repository. GS: the build reproduced once, one kernel (issue #1). Searches (2 in the 11-29 scout, 2 here): no
independent exact check. Related, not independent: arXiv:2611.07672 (Issan, José, Landreman, Citrin, Tracey: closed
forms for any number of field periods, ι = 0 or ±N, closed lines); arXiv:2611.10786 (Bhattacharjee, Sengupta, Duarte,
Fu: anisotropic-pressure equilibria from exact vacuum fields; DESC reproduces them). Neither is in scope.

## 11. What this lane does NOT establish

- Grad's 1967/1985 wording (not pinned); which formulation is "the" conjecture — that is reported, not decided.
- GS's Nash–Moser proof; GS's Lean, this round (NEEDS DATA: machine).
- The sheared families' rotational-transform profile off the axis, magnetic shear, or irrational surfaces (numerical in
  the papers); hence nothing about the refinement that asks for ergodic orbits on almost every torus (Drivas–Elgindi–
  Ginsberg, quoted in GS p. 4). The ι = 2 families and GS have ALL field lines closed.
- Stability, physical relevance, the DESC comparisons, β and volume numbers beyond the optional NUM rows.
- Symmetry statements away from the pinned parameter points.
- Anything about the role of GPT-6 Astra Pro, Gemini 4 or the GS language models.
- Priority: none of this is a "first".
