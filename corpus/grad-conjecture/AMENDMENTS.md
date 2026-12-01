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
