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
