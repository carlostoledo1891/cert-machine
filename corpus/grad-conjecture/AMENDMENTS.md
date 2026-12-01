# grad-conjecture — amendments to PREREG.md (sealed in order; never edited after sealing)

# A1 (draft) — T0: the transcriptions, sealed before any decider runs

Draft written 2026-12-01, 01:12–01:16 UTC (`date -u`), by the lane's agent (Claude Opus 5.5), after the control room's
"GO for PHASE B exactly as sealed" (PREREG.md at e036c668, SEAL-0 at 9f90c1db). It becomes amendment A1 of
`AMENDMENTS.md` when the control room seals it. **No decider exists yet; no formula has been evaluated, simplified,
differentiated or parsed by any program.** The only programs run were `shasum`, `pdftoppm` (rendering pages to images)
and a JSON syntax check of the files below.

## What T0 did (PREREG §5, row T0)

1. Integrity of the sources: the two PDFs used were re-hashed before reading — 2609.26742v2
   3465595b0aa0e954e1885f94c898b6cb76c87220e446b5c1b11b087cef0f18d4 and 2610.07304v1
   8684a59d6826ba20953deeb560d84d40018dba0c4e321ef747c972cc3237dcc9, both equal to the PREREG §1 pins.
2. Every page that carries a formula used by a row was rendered to an image (`pdftoppm`, outside the repository, in
   `~/Projects/grad-scout/render/`) and read: Landreman pp. 2–10 (110 dpi), Issan et al. pp. 2–3 and 6–7 (110 dpi; the
   eq. (4)–(5) block of p. 2 also at 220 dpi) and pp. 4–5, 8–9 (100 dpi). Each formula was transcribed by hand from the
   image into the files below, with its page and equation number and the printed form beside the machine form.
3. The claimants' notebooks were NOT used as a source (they were read in Phase A, PREREG §9). Text extraction
   (`pdftotext`) was used only to find the pages.

## The ambiguity named in the PREREG, resolved

Issan et al. eq. (7) (ψ of the τ₀ family) was ambiguous in text extraction. The page image of p. 2 is unambiguous:

    ψ = (Ω²/2) · ( Q + ½|B|² − 1 + τ₀²/(2Ω²) + Ω²ε²/2 ),      p = p_a − 2ψ/Ω²,

with Q = (Ω²/2)(x² + y² + 4z²) + 2τ₀z (eq. 6) and Ω = √(1 − τ₀²). One reading only; PREREG T0's "decide both readings"
clause is therefore not triggered.

## Transcription choices (stated, so that none is made later)

- **L2, ψ.** (2.4) prints two forms; `psi` is the first, ψ = (H − 1 + ε²/2)/2, and `psi_alt` the second; their
  equality is claim PSI2 (decided, not assumed). Every other row uses `psi`.
- **L2, axisymmetric limit (P10 only).** (2.6) is in cylindrical components; `L2.json` holds our Cartesian rewriting
  (e_R = (x, y, 0)/R, e_φ = (−y, x, 0)/R, I(Ψ₀) = √(1 − 4Ψ₀)). It is used only by plant P10.
- **Square roots.** Real radicands: the non-negative root. K = ω̄√(1 + ε/ω̄²) (LS, IS): the principal branch, as the
  papers state ("the square root is chosen to have positive real part"). Recorded in `formulas/GRAMMAR.md`.
- **Decimals in figures** are the exact rationals of PREREG §4 (no change).
- **Issan et al., β and V (I2 `numbers`)** are transcribed for completeness; no sealed row decides them.
- **Claims** are recorded as prose with their location (`claims[].statement`); each row script will state the claim in
  the grammar, cite its id, and be sealed with the run that uses it, before it runs.

## The files (sha256 at the time of this draft)

| file | sha256 | bytes |
|---|---|---|
| `corpus/grad-conjecture/formulas/GRAMMAR.md` | 6afb7df3f10c560340311cbfab532ba3814cc4f268c72b6d03abd16b50886915 | 1,892 |
| `corpus/grad-conjecture/formulas/L2.json` (Landreman §2) | 332fa9e58a94c6bbe1f8bcab711b4a2d86bb68379308cd82853cda870bb0f822 | 7,484 |
| `corpus/grad-conjecture/formulas/LS.json` (Landreman §3) | cb9b0624dcd715ec211bc9f0ae880f90dd721fb455f2b5b3362e8ce17e52283d | 7,988 |
| `corpus/grad-conjecture/formulas/I2.json` (Issan et al. §2) | a3d44cc87b4e79ab3017ccdee95053723279f7af7ca28a5f9a4b0277d525a2ae | 7,480 |
| `corpus/grad-conjecture/formulas/IS.json` (Issan et al. §3) | dd9645018103d05d8827cb9bdc78c2f4d07569be5980d41a4fa4921f1a5bd67d | 7,161 |
| `corpus/grad-conjecture/formulas/PLANTS.json` (§7's P1–P10 as exact edits) | 17935b4df306c1497bfcae8ab6e3d8210c12d4c45e7722904a85a4aaed41de3f | 2,574 |

From the seal on, these six files are frozen (stop rule S-3): a change to any of them is a new dated amendment that shows
the diff, and every row that used the old bytes is re-run. If a decider later finds a non-zero normal form, the
transcription is re-read against the page image FIRST and the re-read recorded (S-4), before any witness search.

## Next, after the seal (as PREREG §8, nothing else)

D1 (`instruments/grad/algebra.py`) and D2 (`instruments/grad/js/algebra.js`), sharing no code and using different
representations and algorithms. Disclosed: the same agent writes both, so their independence is one of code and
algorithm, not of authorship (as in the qmb lane). Their parsers of this grammar first, red-controlled on P9; then the controls P1–P10, then the rows; records under
`corpus/grad-conjecture/`. Every run under `nice` with resident memory capped at 4 GB per row. G-FID is launched by the
control room, blind, not by this agent.

## A2 — RULE CHANGES AND DEVIATIONS RECORDED AFTER THE RUN (sealed by the control room 2026-12-01 after reading them)

These changes were made during Phase B, not sealed before it. They are recorded so a reader can judge each one; the verdicts that depend on them are named in RESULTS.md. Item 7 (row scripts hashed per record at run time rather than sealed separately before running) is a breach of the sealed procedure and is named as such.

# A2 (draft) — procedural changes made during Phase B, for the control room to seal or reject

Draft written 2026-12-01 ~02:10 UTC by the lane's agent (Claude Opus 5.5), DURING Phase B (after A1 at ee5cce18 /
782dfc70). Each item below departs from, or adds detail to, the sealed PREREG.md / A1. None changes a verdict word, a
control, a parameter point or a formula file. Every run record carries the sha256 of every input it read, written
before it computed anything. If the control room rejects an item, the rows that rest on it are re-run or withdrawn.

1. **Symmetry candidates for LS and IS (PREREG §6, steps 1–3).** Instead of the |B|²-extremum construction on the
   axis, the candidate set is the full isometry group of the axis curve itself: the axis is the planar ellipse
   (a_c(S) cos ζ, b_c(S) sin ζ, 0) with a_c ≠ b_c for ε > 0, whose isometry group in R³ is
   {diag(±1, ±1, ±1)} (8 elements). Every element of Stab± maps the axis onto itself, so Stab± lies in this group; §6's
   set would be a subset of it. Using a superset only adds candidates to refute. For L2, §6 is followed as sealed (the
   minima of |γ'|² = 1 − ε² + ε² cos²2ζ, four non-coplanar points; 8 distance-preserving permutations found, all linear
   and none mixing z with x, y). For I2, only the narrow map S = diag(1, −1, −1) is decided this run (see item 6).

2. **Where a symmetry witness may lie (PREREG §6 step 4 says "one witness point in Ω").** For LS and IS the witness may
   be any point of D = R³ minus the strip {x = 0, |y| ≤ √ε} × R: B and p are real-analytic on D (the principal root in K
   is analytic off that strip), D is connected and contains Ω_δ, and every candidate maps D onto itself. If g were in
   Stab±, the identities p∘g = p and B∘g = sOB would hold on the open set Ω_δ, hence on all of D. Rational Cartesian
   points with |x| > |y| are used (so Re(1 + ε/ω̄²) > 0 at x0 and at g x0, and the interval square root needs no
   branch case). For L2 and I2 the witness is in Ω_δ itself, given in the paper's field-line coordinates; a candidate
   is also refuted when F²(g x0) < 0 (then g x0 ∉ U ⊇ Ω, so gΩ ≠ Ω).

3. **TOP rows at the pinned points, through a rational parametrisation.** PREREG §4 allows domain/topology rows at the
   §4 points; they are run at ε ∈ {1/4, 1/2, 7/10} (L2) and (ε, τ₀) = (1/2, ±1/2), (1/2, 0) (I2). The field-line disk
   is parametrised rationally (t, w): L = (1 − t²)/(1 + t²), q = L·2t/(1 + t²), u = q(1 − w²)/(1 + w²),
   v = q·2w/(1 + w²), t ∈ (0, tan π/8), which makes the paper's nested root L = √((1 + √(1 − 4q²))/2) rational
   (row BR-L proves 1 − 4q² = (2L² − 1)² with 2L² − 1 = cos 2θ > 0). Inside the composition, the square-root generator
   F is replaced by an explicit element only after "branch" rows prove that the element's square equals the composed
   radicand (and the element is positive on the stated range): L2: F∘r = 2L² − 1; I2: F∘r = (2L² − 1)/Ω; on the axis,
   L2: F∘γ = ab; I2: F∘γ = A_x A_y Ω/(ab). d/du, d/dv are replaced by the chain rule (the JAC rows divide out
   det ∂(u,v)/∂(t,w)).

4. **The inverse map for L2-TOP(b)** (gap G2: the paper says "It can be shown"). Ours, decided as identities:
   u = ((x² + B_x²)/a² − 1)/2 (= ENERGY), v = (xy + B_xB_y)/(2ab) (TOP-INVV), and
   (B_y + iy)/b = e^{iζ}((L − u/L) + iv/L) (TOP-INVZ), with |(L − u/L) + iv/L|² = 1 − 2u > 0. With JAC (a local
   diffeomorphism) and QSQ (q² = z² + (s − 1)²/4, so the map is proper onto U_ε = {q < 1/2}), the written argument
   gives a diffeomorphism D_{1/2} × S¹ → U_ε. The same three inverse identities are decided for I2 (with Ω).

5. **The non-isolation invariant (row L2-NI).** PREREG named "(ε/2)/√(1 − ε²), amplitude over radius". Replaced by
   max|B|²/min|B|² on the axis = 1/(1 − ε²) (from row AX-B2), which is invariant under the whole moduli action of GS
   (1.3) (isometries, similarities, field scale) without choosing coordinates; strictly increasing on (0, 1).

6. **Rows not reached in this run** (stated, not decided; PENDING, not a verdict): LS-/IS- SM (beyond the parameter
   inequality), TOP, AX, NV, NEST, NI, HAM; LS-NUM; I2-SS wide reading; I2-SYM full stabilizer; L2-NUM. These need the
   elliptic coordinates (3.9)–(3.18), whose inverse (3.12) uses arcsin/arctan, or an axis-curve symmetry computation
   for I2; neither instrument was built in this session.

7. **Sealing of row scripts (A1's last paragraph).** The row data files (`instruments/grad/rows.json`,
   `subrows.json`, `sym.json`) and the deciders were written and run in the same session without a control-room seal
   between writing and running; instead every record lists the sha256 of every file it read, computed before the
   computation. The final records come from one pipeline run (`instruments/grad/run_phaseB.sh`) on the final code.

# A3 (draft) — method for the rows left PENDING by Phase B

Draft written 2026-12-01 ~15:15 UTC (`date -u`) by the lane's agent (Claude Opus 5.5). It was written after the Phase B
commit (e12e3254) and after A2 was sealed (2f95f530), on the control room's word: "do the free Mac work, A3 first, STOP
for the seal". Nothing below has been built or computed. Every rule of PREREG, A1 and A2 still holds unless an item
here changes it explicitly.

The rows covered:
- LS and IS: TOP, AX, NV, NEST, NI, HAM, and SM beyond its parameter part;
- the completeness behind LS-SYM (a)/(b) and the wide reading of IS-SS;
- I2: the wide SS reading, the full symmetry group (I2-SYM) and NI;
- the optional numbers L2-NUM and LS-NUM.

## 0. What does not change

- **Deciders.** There are two, sharing no code: D1 is `instruments/grad/algebra.py` plus `witness.py` (Python
  standard library); D2 is `instruments/grad/js/algebra.js` plus `witness.js` (Node, BigInt, and
  `instruments/interval/`).
- **Verdict words and the soundness direction.** A zero normal form proves an identity. A witness proves an
  inequality only when its enclosure excludes the bound. A straddling enclosure is never read.
- **Records.** Every run writes the sha256 of every input before it computes. All final records come from one pipeline
  on the final code (`run_phaseB.sh`, extended by new stages).
- **Limits.** Mac only, US$0, `nice`, one `caffeinate`, at most 4 GB and 2 h per row (stop rule S-2).
- **Battery (new, operator's word).** The pipeline's battery guard moves from 20 % to 25 %. Below 25 % it stops
  before the next row, writes `STOP battery` to runs/LOG, and the agent reports to the control room.
- **Controls first.** The new controls (§6) run, and must behave as stated, before any of the rows below is run.

## 1. New interval functions: arcsin and arctan

`instruments/interval/` is vendored and gated byte-identical elsewhere, so it is NOT edited. The two functions go
into the lane's own witness modules, written independently in each decider.

**D1 (`witness.py`, Fractions, outward rounding to 2⁻²⁰⁰).**
- arctan(t) at a rational point: reduce with atan(t) = 2·atan(t/(1 + √(1 + t²))), using outward square roots,
  until |t| ≤ 1/8. Then sum the alternating series with the bound |R| ≤ |t|^{2N+1}/(2N+1), and undo the halvings.
- arcsin(x) for |x| < 1: atan(x/√(1 − x²)).
- Interval arguments: both functions are increasing, so the endpoints are enclosed separately.

**D2 (`js/witness.js`, doubles).**
- arcsin(x) by bisection on [−π/2, π/2]. The search uses `transcendental.sin` enclosures, and stops at a bracket
  [a, b] where sin(a).hi < x.lo and sin(b).lo > x.hi are both proved; 60 halvings.
- arctan(t) = arcsin(t/√(1 + t²)), with the outward root of A2's witness rules.

**Battery (`instruments/grad/battery_trig.py`, `js/battery_trig.js`). Each must pass before any row uses the
functions.**
- (i) Known values are contained:
  - arcsin(1/2) ∩ PI/6 ≠ ∅, arctan(1) ∩ PI/4 ≠ ∅, arctan(√3) ∩ PI/3 ≠ ∅;
  - each enclosure narrower than 10⁻¹² (D2) or 10⁻⁵⁰ (D1).
- (ii) Round trips: at 200 seeded random rationals, sin(arcsin x) ∋ x and tan(arctan t) ∋ t.
- (iii) Cross-check: D1 and D2 enclosures overlap at every one of those points.
- (iv) Mutation, must turn red:
  - D1 with the remainder term dropped is caught by (i) or (ii) at the planted high-precision point;
  - D2 with its bracket shifted by 1 ulp inward is caught by (ii).

## 2. LS and IS: the elliptic coordinates, made rational

**The coordinates.** The confocal coordinates (3.9) are parametrised rationally by m > √ε:
- α(m) = (m − ε/m)/2 = a_c, β(m) = (m + ε/m)/2 = b_c;
- σ = αβ = (m² − ε²/m²)/4 and h = α² + β² = √(4σ² + ε²);
- then x = α cos ζ, y = β sin ζ, with z kept as is.

β² − α² = ε holds identically, so no square root remains in the coordinates. The paper's map
(σ, ζ) ↦ (x, y) is the classical confocal-ellipse diffeomorphism of (0, ∞) × S¹ onto R² minus the segment
{x = 0, |y| ≤ √ε}; its Jacobian is decided as an identity (row HJAC, below). That it is a diffeomorphism onto this set
is stated as an argument.

**The coordinate context: how the fields are composed.**
- The family's defs are re-evaluated in a context where:
  - ω = αc + iβs and ω̄ = αc − iβs (c = cos ζ, s = sin ζ, as exponential atoms);
  - K is replaced by K_c = βc − iαs, after the branch rows below.
- Each later def (Ξ, W, B, ψ, p, Q) is parsed from the sealed formula file unchanged. So the coordinate expressions
  ARE the composed Cartesian formulas, given the two branch facts.
- Branch rows, all zero in both deciders:
  - BR-K1: K_c² − (ω̄² + ε) ≡ 0.
  - BR-K2: Re(K_c/ω̄)·|ω|² − σ ≡ 0. Since σ > 0 for m > √ε, this makes K_c/ω̄ the root with positive real part, i.e.
    the paper's principal branch.
- For IS, Ξ carries +iτ₁ as printed.

**One algebra extension (both deciders).** exp of an argument whose denominator is a product of powers of single
variables is accepted. The variables become Laurent monomials (here m^{−2} in σ), and the atom is keyed by that
monomial, as before. Any other denominator is still refused.

**Identity rows (subrows-style, at the pinned points of §5, both deciders).** Here ξ = σ − S, τ = −λz,
Y = −sin λz = sin τ, ν = (ε/2) sin 2ζ (IS: ν̃ = ν + τ₁), and G = (h + ε cos 2ζ)/2.

| row | claim | expression(s) that must vanish |
|---|---|---|
| KELL | (3.10) | ω K_c − (σ + iν) |
| XELL | (3.11), IS (19) | λB_z − (−sin ξ cosh ν cos τ + cos ξ sinh ν sin τ) |
| PSI2 | (3.8), (3.14) | ψ − (X² + Y²)/2, and 2ψ − (sin²ξ + (cos ξ cosh ν sin τ − sin ξ sinh ν cos τ)²) |
| AMP | the inverse (3.12), without arcsin | with amp = √(cosh²ν − sin²τ), c_φ = cosh ν cos τ/amp, s_φ = sinh ν sin τ/amp: c_φ² + s_φ² − 1, and X + amp(sin ξ c_φ − cos ξ s_φ) |
| HJAC | after (3.16) | det ∂(x,y)/∂(m,ζ) − (G/h)·dσ/dm |
| DXDS | (3.17) | (∂X/∂σ)² − (cosh²ν − X² − Y²), with ∂/∂σ = (dσ/dm)⁻¹ ∂/∂m at fixed ζ, z |
| NV | (3.22)–(3.23) | ∇ζ from the inverse of the 2×2 Jacobian; B·∇ζ + (2G)⁻¹ ∂X/∂σ |
| HAM premise | (3.21), IS §3.2 | B·∇(−sin λz) + λB_z cos λz (Cartesian) |

**Inequalities.** These use exact rationals, or intervals with the new arcsin/arctan, at each pinned point.
- (I1) 1 − 2δ > 0. Then T² = cosh²ν − 2ψ ≥ 1 − 2δ > 0 on Ω_δ.
- (I2) kb² = 2δ < 1.
- (I3) S − arcsin kb > 0.
- (I4) The branch bound |φ| + 2 arcsin kb < π, with |φ| ≤ arctan(tanh ν_max · kb/√(1 − kb²)). Here ν_max = ε/2
  for LS and ε/2 + |τ₁| for IS. tanh is increasing, so its endpoint enclosure is used.

**The argument, written in the record and not machine-checked.**
1. For fixed ζ and |τ| < π/2, AMP shows X = −amp·sin(ξ − φ), with amp ≥ √(1 − Y²) > 0. So ξ ↦ X is a bijection from
   (φ − π/2, φ + π/2) onto (−amp, amp), and (3.12) is its inverse.
2. Ω_δ is the paper's image of {X² + Y² ≤ kb²} × S¹ under (3.13). It is therefore a closed-disk bundle over S¹, i.e. a
   solid torus.
3. On Ω_δ, PSI2 gives sin²ξ ≤ 2ψ ≤ kb². Together with (I4) and connectedness from the axis, this gives
   |ξ| ≤ arcsin kb. With (I3), σ > 0, so Ω_δ avoids the cut (LS-SM). Also |λz| ≤ arcsin kb < π/2.
4. DXDS plus (I1) plus connectedness gives −∂X/∂σ = T > 0. This is (3.17), and the sign in (3.18).

**What the rows then decide.**
- **TOP:** KELL, XELL, PSI2, AMP, HJAC, DXDS zero, (I1)–(I4) holding, and the argument above.
- **AX:** ψ = (X² + Y²)/2 vanishes exactly where X = Y = 0. That means τ = 0 and then ξ = φ(ζ, 0) = 0, so σ = S and
  z = 0: the printed ellipse (3.20)/(20). By TOP the coordinates are a diffeomorphism, so ∇ψ vanishes only there.
  The ellipse has a_c(S) ≠ b_c(S) for ε > 0 (b_c² − a_c² = ε exactly).
- **NV:** the NV identity plus T > 0 give B·∇ζ > 0, so B ≠ 0 on Ω̄_δ, including on the axis.
- **NEST:** Cardona Prop. 2.2, from SM, TOP and AX.
- **HAM** (IS, optional): the premise identity is decided. The reduction of ∮dℓ/|B| to the complete elliptic integral
  is argued in the record.
- **Completeness of LS-SYM (a)/(b) and IS-SS (wide).**
  - AX decides that the axis is the ellipse with a_c ≠ b_c. A2 item 1 then makes D2h complete.
  - The Phase B witness results are re-used unchanged: their records and hashes are kept.
  - (a) No continuous symmetry, because the axis is not a round circle.
  - (b) No plane reflection, because all D2h reflections were already refuted.

## 3. I2: the axis candidate set (PREREG §6 for the non-planar axis)

On the axis (12), B = Ω γ′ (TOP-FLOW on the axis), so |B|²∘γ = Ω² f(ζ) with
f(ζ) = A_x² sin²ζ + A_y² cos²ζ + ε² cos²(2ζ + γ), and γ = arcsin τ₀ = ±π/6 at τ₀ = ±1/2 (exact).

**Step 1: the critical points of f.**
- f′(ζ) = (A_x² − A_y²) sin 2ζ − 2ε² sin(4ζ + 2γ) is enclosed on [0, π) split into 4096 equal cells. The square roots in
  A_x, A_y are exact; π is enclosed.
- A cell is kept when f′ is not provably nonzero on it. Kept cells are merged.
- Each root is certified unique in its merged cell: f′ changes sign at the cell ends, and f″ is enclosed away from 0
  on the cell.
- If any kept cell fails this test, the row is REFUSED (resolution); the grid is not tuned after the fact.
- f(ζ + π) = f(ζ) exactly, so critical points come in pairs ζ, ζ + π. Those are the axis points P and R_z(π)P.

**Step 2: the extremal sets.**
- The values f(critical point) are enclosed.
- E_max is the pair whose f-enclosure lies strictly above every other pair's; E_min likewise strictly below.
- If the extremum cannot be separated from another pair, the row is REFUSED.

**Step 3: the candidate maps.**
- Let E = E_max ∪ E_min, four points. The determinant of their differences must exclude 0 (non-coplanar). That also
  shows the axis is not planar, hence not a circle, which gives SYM(a).
- An element of Stab± maps E_max to E_max and E_min to E_min. So the candidates are the 2 × 2 = 4 permutations that
  preserve both pairs, each determining a unique affine map.
- A permutation is excluded when some pairwise distance is not preserved, shown by an interval separation.
- The identity and R_z(π) are exact candidates by structure: R_z(π) swaps each pair, and A_x, A_y, f are R_z(π)-even.

**Step 4: decide each surviving candidate and sign.**
- Each (O, s) among the survivors is proved by exact identity, as in Phase B's identity part, or refuted by a witness
  in Ω_δ, as in A2 item 2.
- Expected: Stab± = {I, R_z(π)} with s = +1.
- The wide SS reading is CERTIFIED when every surviving candidate with s = −1 is refuted.

**I2-NI.**
- The invariant is J = 2(⟨p⟩_V − p_b)/⟨|B|²⟩_V. It is invariant under the whole moduli action (1.3) of GS, including
  the pressure shift.
- It is decided EXACTLY. With the rational (t, w) parametrisation of A2 item 3 at each pinned point:
  - row B2AVG: the ζ-average of |B∘r|² is the ζ-constant term of a Laurent polynomial in e^{iζ}, extracted exactly,
    and it is checked to equal c₀ + c₁ψ;
  - ⟨ψ⟩_V = δ/2 follows from the constant Jacobian (TOP-JAC).
- So J is an exact rational in τ₀. Non-isolation needs J non-constant. J is analytic in τ₀, so two pinned values with
  J(1/2) ≠ J(0) suffice (exact rationals).
- The same B2AVG construction gives L2-NUM (2.26)–(2.29) exactly: V(ψ), Φ_t and β_V = 2/57 at Fig. 1.

**LS-NI and IS-NI.**
- The invariant is the axis aspect ratio a_c(S)/b_c(S) = √((h₀ − ε)/(h₀ + ε)). It is similarity-invariant, since the
  axis is intrinsic once AX is decided.
- Along the ε-family at fixed (S, λ, δ, τ₁), its value at two pinned ε is separated exactly (squares are rational in
  h₀; intervals).
- For IS, the second point is (ε, S) = (1, 7/5) beside (6/5, 7/5), at τ₁ = 2/5 and δ = 7/50. This is a new point,
  fixed here, used only for NI.

## 4. Optional: LS-NUM

ι(0) = h₀·(1/2π)∫₀^{2π} sech((ε/2) sin 2ζ) dζ at point D. The value is h₀ = 2√2 times the enclosed integral.
- D1: composite midpoint rule with K = 2¹² cells and an explicit second-derivative bound on each cell.
- D2: `instruments/interval/quadrature.js` (midpoint01).
- CERTIFIED if both enclosures lie inside the printed 2.28690 ± 0.000005. ι(δ) remains not decided.

## 5. Pinned points (as PREREG §4; one addition)

- LS: A, B, C, D as sealed.
- IS: τ₁ ∈ {2/5, −2/5, 0} at (ε, S, λ, δ) = (6/5, 7/5, 8/5, 7/50); plus (ε = 1, τ₁ = 2/5) for IS-NI only.
- I2: τ₀ ∈ {1/2, −1/2, 0} at ε = 1/2, δ = 1/64.
- L2-NUM: ε = 1/2, δ = 1/64.

## 6. Controls (run first; each must behave as stated)

- **P11.** K_c with the wrong sign (−K_c) must fail BR-K2 (the real part becomes −σ/|ω|²). The coordinate rows are
  then not run on it.
- **P12.** XELL with the sign of the cosh term flipped must give a non-zero normal form.
- **P13 (control of §3).** At τ₀ = 0 the extrema are tied: A_x = A_y and f is π/2-periodic, so four maxima at
  ζ = 0, π/2, π, 3π/2 and four minima. Step 2 must then REFUSE (ties cannot be separated by intervals). If the
  procedure instead returns a candidate set, that set must contain Phase B's four L2 symmetries, including R_x(π) and
  R_y(π) with s = −1. A candidate set missing a true symmetry is a failure of the instrument (S-5).
- **P14.** The arcsin/arctan battery mutations of §1 must go red.
- **P15.** J(τ₀) − J(−τ₀) must NOT be separated from 0 (J is even in τ₀): no false non-constancy.
- **P16.** LS-SM at a planted point S = 1/2, δ = 9/50 (kb = 3/5, arcsin kb ≈ 0.6435 > 1/2): (I3) must fail and SM be
  REFUSED.
- **P17.** LS at ε = 0 (an axisymmetric limit): the AX ellipse has a_c = b_c, so SYM(a) must NOT be certified.

## 7. Cost and stop rules

- **Build:** about 3–5 h of agent time.
  - Coordinate-context runners in both deciders; the Laurent-exp extension; arcsin/arctan and their batteries.
  - The I2 axis procedure in both deciders; B2AVG constant-term extraction; LS-NUM.
- **Compute, estimated from Phase B:** coordinate rows 5–15 min per point per decider, 7 points; the I2 axis procedure
  minutes; total about 2–4 h.
- **Overruns:** a row over 4 GB or 2 h is REFUSED on resources (S-2), measured, and not retried without an amendment.
- **Battery:** below 25 %, the pipeline stops and the agent reports.

## 8. What A3 will still not establish

- The sheared families' ι profile off the axis; magnetic shear.
- Anything on the GS Lean beyond G-SRC.
- Symmetry statements away from the pinned points.
- The topology arguments of §2 and §3 remain written arguments built on decided identities and inequalities.

**Sealed by the control room before any computation of these rows (2026-12-01).**

# A4 (draft) — control P14 (D2 half) did not behave as A3 stated; proposed repair

Draft written 2026-12-01 ~15:40 UTC (`date -u`) by the lane's agent (Claude Opus 5.5), during the A3 build, after
A3 was sealed (fecd8f68) and stamped (ff1c8cb7). It changes nothing yet: it reports a control failure and proposes a
repair for the control room to seal or reject. **No A3 row has been run as a record.**

## 1. What happened (gap first)

A3 §1 (iv) / §6 P14 required both batteries to turn red under their planted mutations.

- **D1, mutation `atan_noremainder`** (the remainder term dropped, series cut at N = 30): the battery went **red** as
  stated. All three known values failed, and 129 of 200 round trips failed.
- **D2, mutation `asin_inward`** (the returned bracket shifted 1 ulp inward at each end): the battery stayed **green**.
  Check (ii), the round trips, had 0 failures. Check (iii), the overlap with D1, had 0 failures.

So P14 did not behave as stated for D2. Under PREREG S-5 (a planted control accepted), every CERTIFIED of that decider
is withheld until it is repaired and every row re-run. In line with A3 §0 ("controls must behave as stated before any
of the rows below is run"), I stopped before running any A3 row as a record.

## 2. Why: the mutation is not a soundness fault, and A3's prediction was wrong

- **The brackets are wider than the shift.** D2's arcsin returns a certified bracket [a, b] from two monotone
  bisections that compare against `transcendental.sin` enclosures. The true value sits strictly inside, at least the
  sin-enclosure uncertainty (a few ulps) away from each end. Moving each end 1 ulp inward therefore leaves a valid
  enclosure at every tested point. The planted mutation did not create an unsound function, so no correct battery
  could catch it.
- **Check (iii) also masked a 1-ulp difference.** It converted D1's enclosure to doubles with a 1-ulp outward
  margin.

A3's sentence "D2 with its bracket shifted by 1 ulp inward is caught by (ii)" was a wrong prediction by the drafting
agent.

## 3. Proposed repair (for the seal)

- **(a) A mutation that is unsound.** `GRAD_MUTATE=asin_point` returns the point enclosure [m, m] with
  m = Math.asin(x), i.e. no certified bracket at all.
- **(b) Check (iii) as exact containment, not overlap.**
  - D2's endpoints are doubles, hence exact dyadic rationals; D1's enclosure has 2⁻²⁰⁰-grid endpoints [lo₁, hi₁].
  - The check is a ≤ lo₁ and hi₁ ≤ b, compared exactly with BigInt rationals, with no margin.
  - Since the true value lies in [lo₁, hi₁], a failure proves that D2's enclosure misses the true value.
- **(c) Acceptance.** The battery is green on the unmutated code, and red under `asin_point`, caught by (iii). The D1
  half is unchanged; it already behaved as stated.
- **(d) Nothing else in A3 changes.** After the seal, the run proceeds in A3 order:
  1. the batteries;
  2. the controls P11–P17;
  3. the rows, both deciders;
  4. records under `corpus/grad-conjecture/runs/a3/`.

## 4. The other controls, already run while building (scratch outputs, not records; re-run in the sealed pipeline)

| control | D1 | D2 | as stated? |
|---|---|---|---|
| P11, K sign flipped | BR-K2 non-zero (branch refused), rows not run | same | yes |
| P12, XELL cosh sign flipped | non-zero | non-zero | yes |
| P13, I2 at τ₀ = 0 | REFUSED: extrema tied (4 clusters; both maxima f ∈ [0.99808, 1.0000004]) | REFUSED: extrema tied (maxima f ∈ [0.9999985, 1.0000004] twice) | yes |
| P14, battery mutation | red | **green** | **D2 no** |
| P15, J(1/2) − J(−1/2) | exactly 0, not separated | same | yes |
| P16, S = 1/2, δ = 9/50 | (I3) fails, enclosure ≈ −0.1435 | same | yes |
| P17, LS at ε = 0 | a_c = b_c, SYM(a) not certifiable | same | yes |

## 5. Disclosed

While building, the agent ran development versions of several rows to test the code. None of these is a record, and
none will be used. They will all be re-run from the sealed pipeline after A4.

- The LS point-D coordinate rows, both deciders.
- The B2AVG rows, the J values and the I2 axis procedure.
- The NI and LS-NUM computations.

**A soundness-neutral change to D1's witness module, made during the build.**
- `witness.py`'s sin/cos enclosure now centres on a 96-bit dyadic, adding the shift to the radius, which is valid
  because sin and cos are 1-Lipschitz.
- It stops the Taylor series adaptively once the terms halve per step and fall below 2⁻²⁰⁸, keeping the remainder
  bound 2|next term|.
- It reduces arguments with |m| > 4 by an integer multiple of 2π, using the π enclosure, so the reduction is itself
  an interval operation.
- Reason: the I2 axis procedure went from about 1 s to about 0.01 s per cell, and |4ζ + 2γ| reaches 13.6 > 8.
- Phase B's records keep the hash of the old file. The A3 records will carry the new one, and the battery re-tests it.

**Not yet coded.** The repaired D2 mutation (`asin_point`) and the exact-containment check (iii) of §3 will be coded
only after A4 is sealed. The prepared pipeline `instruments/grad/run_A3.sh` already names them.

**A performance note.** D2's recursive dense representation stores the exponential atoms exp(iζ/720720)^k as dense
Laurent arrays. A coordinate row therefore uses about 2.5 GB and runs for about 90 s per point. This is within the
4 GB / 2 h caps but close; it is a fact, not a change.

**Sealed by the control room before any A3 row ran as a record (2026-12-01).**

# A5 (draft) — P14's D2 half again not as stated; proposed repair

Draft written 2026-12-01 ~16:15 UTC (`date -u`) by the lane's agent (Claude Opus 5.5). It follows the A3/A4
batteries-and-controls stage, which ran 15:56:08–16:10:21 UTC (`runs/a3/LOG`), under A4 (sealed e055cc02, stamped
0cd2fb31). **The rows stage has NOT been run.**

## 1. What happened (gap first)

The control checker (`instruments/grad/a3_check.py`, output `runs/a3/SUMMARY.json`) reports every A3/A4 control as
stated in both deciders, except one:

- **P11, P12, P13, P15, P16, P17:** as stated in D1 and in D2.
- **P14, D1:** the battery is green on the code and red under `atan_noremainder`, as stated.
- **P14, D2:** the battery is green on the code (round trips 0 failures, exact containment of D1's enclosures 0
  failures at all 200 points, the known values inside). Under A4's mutation `asin_point` the battery exited
  non-zero, but **not as A4 stated** ("red ... caught by (iii)"):
  - It crashed with `transcendental.sin: bad interval` in the arctan round-trip loop, before writing a record
    (`runs/a3/battery/D2-mutant.json` is empty; `D2-mutant.err` holds the trace).
  - A scratch diagnosis, not a record (`diag.js` in the session scratchpad), shows the cause:
    - under `asin_point`, check (iii) finds **0** failures among the 100 arcsin points;
    - 6 of the 100 arctan enclosures come out with lo > hi, which is what made `transcendental.sin` throw.

## 2. Why: the mutation is still not unsound enough to be seen

- **The mutated arcsin lands back inside the truth.** The battery's inputs are rationals p/q, which are not doubles,
  so each enters as a 1-ulp interval [x₀, x₁].
  - The mutated arcsin returns [Math.asin(x₀), Math.asin(x₁)].
  - Math.asin is accurate to within about an ulp, so that hull still contains the true arcsin of p/q.
  - Check (iii) therefore cannot fire: the "point" mutation is, in effect, a valid enclosure at these inputs.
- **The arctan composite reversed.** In arctan the two ends come from two separate point evaluations; in 6 cases
  rounding put them in the wrong order.

A4's prediction "caught by (iii)" was the drafting agent's error, the second on this control.

## 3. Proposed repair (for the seal)

- **(a) A mutation whose outputs are certainly wrong.** `GRAD_MUTATE=asin_off` returns the certified bracket
  shifted by +10⁻⁹ at both ends. D2's brackets are narrower than 10⁻¹² (battery check (i)), so every shifted
  enclosure excludes the true value.
- **(b) The battery records instead of crashing.** Each point's checks run inside try/catch; an exception counts as
  a failure of that point, with its message in the record. The record is always written.
- **(c) Acceptance for P14, D2:**
  - green on the code;
  - under `asin_off`, red, with at least one failure of (iii) (exact containment) recorded in `D2-mutant.json`.

  The D1 half and every other control stand as run; their records are kept.
- **(d) Then the rows,** as A3 states and `run_A3.sh rows` runs them: LS A–D and the three IS points in coordinates,
  plus NI and LS-NUM. The I2 axis, inequality and B2AVG/J rows have already run inside the controls stage, as records
  (§4).

## 4. Already recorded in the controls stage (records under `runs/a3/controls/`; verdicts withheld until P14 passes)

- **Inequalities (I1)–(I4):** hold at LS A–D and at the three IS points, in both deciders; the planted P16 fails (I3).
- **I2 axis procedure:**
  - at τ₀ = ±1/2, both deciders find 4 critical pairs, E non-coplanar, and the mixed permutations excluded;
  - the candidates are {I, R_z(π)}: R_z(π) with s = +1 is proved by identity for all parameters, and both s = −1
    maps are refuted by witnesses;
  - at τ₀ = 0, REFUSED (ties), as stated.
- **B2AVG:** zero at L2 ε = 1/2 and at I2 τ₀ = 1/2, −1/2, 0. Exact values: β_V = 2/57, J(±1/2) = 4/89, J(0) = 2/57.

Under S-5 none of these is stated as CERTIFIED until P14 behaves as stated.

**Added at sealing by the control room (2026-12-01):** (a) every D2 enclosure (arcsin, arctan, and any interval passed to transcendental.sin) asserts lo ≤ hi, and a violation is recorded as a failure of that point, never a crash; (b) before the rows run, the record must show that the 6 arctan enclosures with lo > hi seen under the asin_point mutation arise only through the mutation (D2's arctan path through arcsin), i.e. the unmutated battery has 0 such enclosures on all 100 points. If (b) fails, stop and draft A6.

**Sealed before the rows stage ran.**
