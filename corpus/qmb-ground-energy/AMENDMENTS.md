# qmb-ground-energy — amendments to PREREG.md (sealed in order; never edited after sealing)

# A1 (draft): amendment to PREREG.md before any 6x6 solve

Drafted 2026-11-29 and completed 2026-12-01 ~00:45 UTC (clock read with `date -u`), after Phase B step 0 measured our model of the J2 = 0.5 row and before
any 6x6 relaxation was solved. No 6x6 solver output exists. Status: DRAFT, for the control room to seal or reject;
PREREG.md is not edited. If sealed, A1 binds from its seal on; where it and PREREG.md differ, A1 governs.

## A1.1 The symmetry group used to reduce the solve: D4, not only the mirror

PREREG §5 reads: "with the symmetry reductions of Appendix B.2 (sign symmetries, translations, the x/y/z permutation
symmetry, mirror) used to shrink the solve and declared to the checker as generators". A1 adds the full point group of the square torus: the 90° rotation as well as the mirror (D4, 8
elements), so the group is translations (36) x D4 (8) x signed letter permutations (48) = 13,824 elements.

Why: step 0 measured m, the number of dual equality constraints (alive orbits of the product words), for our
deduplicated basis (14,527 monomials): 233,328 with translations and sign symmetries only, 20,457 with the paper's
group (translations x mirror x signed letters), 5,839 with D4. An interior-point dense Schur complement is ≈ 8m²
bytes: 436 GB, 3.35 GB, 0.27 GB. D4 is an exact symmetry of H on the 6x6 torus (the checker verifies it exactly, as
for every generator), so by the same Reynolds argument as Appendix B.2 it leaves the relaxation's optimum unchanged
and only shrinks the solve. The certificate is unchanged: the checker averages the residual over whatever group the
declared generators generate, and refuses a generator under which H is not invariant.

## A1.2 Translation-covariant Gram blocks ("tblocks") as a certificate form

PREREG §2 defines E_cert for Gram blocks G_k over bases v_k. A1 adds an equivalent way to write a block, which the
6x6 needs (its real-space Gram has 3,943 and 3,528 rows per signature):

- A tblock gives types m_a, commuting translations T1, T2 of orders L1, L2 dividing 12, and matrices C(d),
  d ∈ Z_L1 x Z_L2. It IS the ordinary block over the basis v = (T^u m_a) with G[(a,u),(b,u')] = C_ab(u'−u),
  n = t·L1·L2 (Hermitised as Ĉ_ab(d) = (C̃_ab(d) + conj C̃_ba(−d))/2, which is exactly the Hermitian part of G).
- Its λ is min over momenta k of a bound on λ_min(D_k), D_k = Σ_d Ĉ(d) χ_k(d), because G is unitarily similar to
  ⊕_k D_k. Each D_k = P_k + √3·Q_k with P_k, Q_k Gaussian-rational; λ_min(D_k) ≥ λ_lower(P_k + r·Q_k) − 2^−100‖Q_k‖_∞
  with r = ⌊√3·2^100⌋/2^100, and the reported λ_k is a further 4·t·2^−72 lower, so the JavaScript decider can
  confirm D_k − λ_k I ⪰ 0 independently (its own r at 2^−160, a 2^−72 grid, Bareiss).
- Expansion: when every translation of the tblock is itself a declared symmetry generator, the checker adds
  |T|·Re(X), X = Σ_{a,b,d} Ĉ_ab(d) m_a T^d(m_b), instead of Σ_u T^u X: the two have the same group average, and only
  the average enters E_cert. Otherwise it adds every translate. Both deciders use the same rule; the battery shows
  the two paths and the explicit-block rewrite give the same E* and Σ|r̄|, and the full path the same residual
  word for word.
- Untrusted λ hints (per block, per momentum) only choose where the δ search starts.

## A1.3 The blocking used for the solve

Both blockings were measured (step 0): one-direction momenta as in the paper (24 blocks: 667, 2 x 666 and 3 x 648 for
the (1,1) signature, 18 x 588 for the other three) and full 2D momenta (144 blocks of 98–115). They are exact block-diagonalisations of
the same problem. The solve uses the full 2D blocking; the candidate is written as tblocks over Z_6 x Z_6.

## A1.4 The battery tolerance (Phase A, recorded)

The Phase A battery's closeness-to-solver tolerance was 1e-6 in run 1 and 1e-5 in run 2 (both runs are kept); it
measures the open solver, not the checker, and no checker code changed between the runs. A1 records this; it
changes nothing in the verdict rule.

## A1.5 Solver policy given m (replaces the solver lines of PREREG §5 and §6 for this lane)

Step 0 measured, for the J2 = 0.5 row with A1.1's group: m = 5,839 dual equality constraints, so an interior-point
dense Schur complement needs ≈ 8·m² = 0.27 GB; the constraint data are 52.9 million complex nonzeros in the momentum
form (≈ 211 million real after the real embedding of the complex Hermitian blocks, ≈ 2.5 GB stored). An interior-point solver would fit the Mac within the control room's ~8 GB working cap, and SCS's
stored data (~2.5–3.4 GB) fit too; no pod is needed for this row.

- SCS (open; indirect linear solver) is the ONLY candidate generator for this phase, on the operator's word
  ("Mosek will wait"). MOSEK, which these numbers show would also fit the Mac, stays a later option and needs its
  own amendment before any use.
- SCS is not driven through cvxpy at this size: the problem is written to the solver's own API from the
  step 0 model (cvxpy's compile would cost several times the data in RAM).
- Untrusted reductions the generator may use, none of which changes the relaxation's optimum: the 144 momentum blocks
  are tied by the point group and by complex conjugation (D_{−k} = conj D_k under the antiunitary letter maps), so
  only the inequivalent momenta need variables; the candidate written for the checker is still the full tblock.
- Every run: `nice`, one `caffeinate`, resident memory killed at 8 GB (tighter than PREREG §6's 12 GB), per-row caps
  as PREREG §6 (three pre-declared configurations, 12 h each).
- The secondary relaxation (one 8-site RDM block, PREREG §5(ii)) is run only after the primary, with its sites
  declared in the run file before its solve.

## A1.6 Step 0 record

`corpus/qmb-ground-energy/step0-measure.json`, made by `instruments/qmb/step0_model.py` (standard library, 425 s,
283 MB): basis 14,527 (paper's generic formula 16,633), signatures 3,943 / 3,528 / 3,528 / 3,528; by degree
1 / 108 / 5,670 / 5,832 / 2,916; product words 16,887,718; m = 469,574 (translations), 233,328 (+ sign symmetries),
20,457 (+ mirror + letter permutations: the paper's group), 5,839 (+ D4). The counting method was cross-checked on a
4x4 basis against the candidate generator's own orbit code (275 = 275). No SDP was built or solved.

## A1.7 Expected resolution with SCS, stated before any 6x6 solve

What it means: the certified bound loses Σ n_k·|λ_k| to the Gram blocks' negative eigenvalues; nearly all of it,
because the exact projection leaves only grid rounding in the residual. Here n = 14,724 (the tblock form counts the
identity type 36 times), so the loss is ≈ 409·|λ| per site. In Phase A, SCS at eps 1e-9 left |λ| ≈ 1e-9 to 1e-8 on
blocks of 72–121 and lost 1e-9 to 1.5e-7 per site. At the 6x6 size a first-order solver is expected to stop at
|λ| ≈ 1e-8 to 1e-7. That costs 4e-6 to 4e-5 per site, so E_cert/N should carry 4–5 correct decimals, against the 8
printed.

Expected verdicts: all eight rows REFUSED at the printed digits. That is a matter of resolution, not of the claims:
each REFUSED still reports a rigorous E_cert/N, expected 1e-5 to 1e-4 below the printed value. A CERTIFIED row would
need our relaxation's optimum to sit at least ~4e-5 per site above the printed digit. Nothing suggests it does,
since the basis and the symmetry group give the same relaxation. This expectation is recorded so it cannot be
revised after the numbers exist. It changes nothing in the verdict rule.
