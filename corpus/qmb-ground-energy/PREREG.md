# PREREG (draft): exact certification of Table 11 (L = 6) of the 2D J1–J2 SDP lower bounds

Written 2026-11-29, 02:58 UTC (read from `date -u`), BEFORE any 6x6 relaxation was built, solved or read.
Phase A builds and calibrates the checker on small systems only; nothing in this file was informed by a 6x6
number other than the ones printed in the paper. Target row: `corpus/targets.json`, id `qmb-ground-energy-2026-11`.
Status: DRAFT. It becomes binding when the control room commits it, unchanged or amended, before Phase B starts.

## 1. The claims

Source: J. Wang, J. Surace, I. Frérot, B. Legat, M.-O. Renou, V. Magron, A. Acín, "Certifying ground-state properties
of quantum many-body systems", PRX 14, 031006 (2024), arXiv:2310.05844 v5, Appendix G.1, Table 11. Re-read from the
arXiv v5 HTML on 2026-11-29; it matches the transcription in the target row's `finding`, digit for digit.

Model (their Eq. 14), square lattice L x L, periodic boundaries, N = L^2 = 36:

    H = (1/4) Σ_{i,j} Σ_{a ∈ {x,y,z}} σ^a_(i,j) [ σ^a_(i+1,j) + σ^a_(i,j+1) + J2 ( σ^a_(i+1,j+1) + σ^a_(i+1,j−1) ) ]

(J1 = 1; every bond of the 6x6 torus once; 72 nearest-neighbour and 72 diagonal bonds.) The printed numbers are
energies per site. Each row is read as the claim **E0(H)/N ≥ E_SDP**, where E0 is the least eigenvalue of H.

| # | J2 | E_SDP (claim) | E_NN (Choo et al. 2019) | E_exact (Schulz, Ziman, Poilblanc 1996) |
|---|-----|---------------|-------------------------|-----------------------------------------|
| 1 | 0.2  | −0.60446854 | −0.59895 | −0.599046 |
| 2 | 0.4  | −0.53763182 | −0.52936 | −0.529745 |
| 3 | 0.45 | −0.52479952 | −0.51452 | (none printed) |
| 4 | 0.5  | −0.51495867 | −0.50185 | −0.503810 |
| 5 | 0.55 | −0.50999811 | −0.49067 | −0.495178 |
| 6 | 0.6  | −0.51339892 | −0.49023 | −0.493239 |
| 7 | 0.8  | −0.60697786 | −0.58590 | −0.586487 |
| 8 | 1.0  | −0.73517835 | −0.71351 | −0.714360 |

The physical statement of every row is true by a wide margin if the exact-diagonalisation energies are right (the
printed bound sits 0.009–0.04 relative below them). What is at stake is the relaxation's last printed digits: whether
an SOS certificate exists, and can be written down exactly, that reaches the printed value. This is CALIBRATION
(correction 1 of the target row); the story row is 10x10 and is not part of this file.

## 2. The certificate

A candidate is an untrusted JSON file (format `qmb-candidate/1`, documented in `instruments/qmb/qmbcheck.py`) holding:
the Hamiltonian as Pauli words with exact rational coefficients; Gram blocks G_k over bases v_k (vectors of Pauli
words, duplicates allowed); optionally local blocks Z_l (Hermitian 2^k x 2^k matrices on k named sites, the dual of a
reduced-density-matrix positivity constraint, Appendix C of the paper); optionally symmetry generators; and a stated
bound E, which the checker reports and does not use.

The checker (`instruments/qmb/qmbcheck.py`, Python standard library only) does, in exact arithmetic:

1. **Rounds** every Gram/local entry (a decimal or p/q string) to the nearest multiple of 2^−p, ties to even
   (default p = 48; `--grid exact` keeps the given rationals), then Hermitises: Ĝ = (G̃ + G̃^†)/2. The rounded,
   Hermitised Ĝ is the certificate; the candidate's numbers are only a hint.
2. **Expands** S = Σ_k v_k^† Ĝ_k v_k + Σ_l Z_l ⊗ I into Pauli words exactly (products with phases ±1, ±i; Gaussian
   rational coefficients). The imaginary part of every coefficient must cancel exactly (it does whenever Ĝ is
   Hermitian; a non-zero one is reported as an internal error).
3. **Chooses E itself**: E* = h_I − S_I, so the identity residual is zero. For any stated E the row's formula
   E − Σ_w |r_w| + … is at most its value at E*, so this only removes a free parameter from the claimant's hands.
4. **Residual**: r_w = h_w − S_w for every word w ≠ I.
5. **Symmetry (optional)**: generators, each a site permutation together with a signed permutation of {x, y, z}
   applied at every site. The checker verifies exactly that H is invariant under every generator, and refuses the
   candidate otherwise. Each such map is conjugation by a unitary (determinant +1) or an antiunitary (determinant −1)
   on (C^2)^{⊗N}, so g(S) has the same lower bound as S, and H − E*·I = avg_g [g(S) + g(r)] over the group the
   generators generate. The residual is therefore replaced by its group average r̄, computed orbit by orbit
   (Schreier BFS over the words in the support of r): Σ_w |r̄_w| = Σ_{orbits} |P(Σ_{w∈O} σ_w r_w)|, where σ_w is the
   sign that carries w to the orbit representative and P is zero on an orbit whose stabiliser acts by −1. Always
   Σ|r̄_w| ≤ Σ|r_w|. Without symmetry r̄ = r.
6. **Least eigenvalues**: for each block, a rigorous lower bound λ_k ≤ λ_min(Ĝ_k). Method (stated and tested):
   a fixed-point Cholesky factor R of Ĝ_k + δI is computed in integer arithmetic at scale 2^96 (its accuracy does not
   matter), then Δ = Ĝ_k + δI − R̃^†R̃ is computed EXACTLY in integers, and λ_k = −δ − ‖Δ‖_∞ (row-sum norm,
   |a + bi| ≤ |a| + |b|), since Ĝ + δI = R̃^†R̃ + Δ ⪰ −‖Δ‖_∞ I. δ ≥ 0 climbs a ladder until the factorisation goes
   through; if it never does, the Gershgorin bound is used. For blocks of size ≤ 64 an exact LDLᵀ in rationals first
   decides Ĝ_k ⪰ 0 outright (λ_k = 0 when it does). λ_k is then rounded DOWN to the grid. The JavaScript decider
   confirms every reported λ_k independently: Ĝ_k − λ_k I ⪰ 0 by an exact fraction-free (Bareiss) elimination.
7. **The certified bound**:

       E_cert = E* − Σ_{w≠I} |r̄_w| + Σ_k n_k · min(0, λ_k) + Σ_l min(0, λ(Z_l)),

   n_k = length of v_k (every Pauli word is unitary and Hermitian, so v_k^† v_k = n_k I, and every word has operator
   norm 1). Then H ⪰ E_cert · I is a theorem with the certificate as its proof.

Two deciders that share no code: the Python checker above, and `instruments/qmb/js/qmbcheck.js` (Node, BigInt
rationals, a different word representation and a different orbit algorithm), which recomputes steps 1–5 and 7 and
confirms the λ_k of step 6. A verdict is published only if both give the same E_cert (as exact rationals) and the
same residual digest (sha256 of the sorted list of non-zero residual words and values).

## 3. Verdict rule and the rounding rule for "printed digits"

For each row, with c = the printed E_SDP string read as an exact decimal rational (e.g. "−0.51495867" is
−51495867/10^8):

- **CERTIFIED** iff E_cert / N ≥ c. (The claim "E0/N ≥ −0.51495867" is then proved.)
- **REFUSED** otherwise, with E_cert/N reported to 10 decimals rounded toward −∞, and the gap c − E_cert/N.
  A REFUSED certifies only what E_cert says; it never refutes the printed bound, the authors' relaxation, or their
  solver run. "Refuted" is not a verdict of this lane.
- **REFUSED (no candidate)** if no candidate reached the checker within the budget of §6.

Reported beside the verdict, never instead of it: whether E_cert/N ≥ c − 5·10^−9 (the printed value read as
round-to-nearest of the relaxation's optimum, half a unit in the last printed place). The printed digits may sit up
to that much ABOVE the true optimum of the relaxation, in which case no certificate of any precision can reach them;
this secondary line separates "short of the printed digits" from "short of the relaxation".

## 4. Planted errors and controls

Phase A (small systems; `instruments/qmb/battery.py`) must pass before Phase B starts. Phase B repeats, on each
6x6 row after its verdict, the four planted errors marked *:

- *a perturbed Gram entry (one Hermitian pair moved by 10^−3): E_cert must drop and the row's claim be REFUSED;
- *a dropped monomial (one basis row and column removed): E_cert must drop and the claim be REFUSED;
- *a wrong sign on one Hamiltonian term (the candidate solved for H, checked against H with one J2 bond negated):
  REFUSED;
- *a claim above the true ground energy (c = E_exact + 0.001 per site for the seven rows that have one): REFUSED;
- a non-PSD Gram (a planted negative eigenvalue): E_cert must drop by at least n·|λ_planted| − tolerance;
- a symmetry generator under which H is not invariant: the checker must refuse to use it;
- the candidate's stated E raised above E0: E_cert must be unchanged (the checker does not read it);
- a sabotaged checker (Pauli phase flipped, λ term dropped, residual dropped, stabiliser character ignored): the
  soundness guard (E_cert ≤ an exact variational upper bound) or the two-decider agreement must fire. A control that
  cannot be shown to go red does not count.

**Calibration red control (6x6).** Seven rows have an exact-diagonalisation energy. A certified bound with
E_cert/N > E_exact + 10^−6 (the printed exact values have six decimals) would mean the checker is wrong, not that
physics is: STOP, publish nothing, find the bug. The ED energies are themselves numerical (Lanczos), not certified; the
gap (≥ 0.009 relative) is three orders of magnitude larger than anything this control needs. E_NN values are Monte
Carlo estimates and are reported only. The control is weak on purpose: the battery is where the checker is tested.

## 5. Solver policy

- Open solvers first (SCS, Clarabel through cvxpy; others such as SDPA/CSDP if needed), on this Mac. Mosek only on
  the operator's word (licence question in the target row).
- Candidates are untrusted inputs. The solver's status, its reported objective and its feasibility residuals are
  never read by the verdict. The checker is the only authority. A candidate may be post-processed (projection onto
  the affine constraints, shifting by εI, re-weighting) by any untrusted code; only the checker's E_cert counts.
- The relaxation is OURS: re-derived from the paper's description of its monomial basis (Section IV.4 and
  Appendix B.1: 1, σ^a_(i,j), σ^a_(i,j)σ^b_(i+r1,j+r2) with r1, r2 ∈ {−3..3}, the six three-site shapes, the 2x2
  plaquette four-site words; all different monomials appearing once), with the symmetry reductions of Appendix B.2
  (sign symmetries, translations, the x/y/z permutation symmetry, mirror) used to shrink the solve and declared to
  the checker as generators. Fixed before Phase B solves anything:
  (i) the primary relaxation is that basis, deduplicated (at L = 6 the offset ±3 identifications make the deduplicated
      basis smaller than the paper's generic block-size formula 129L+1 / 129L / 111L, which gives 775/774/666);
  (ii) whether Table 11 also used an 8-site reduced-density-matrix positivity constraint (Appendix C) is not stated
       in the paper. (Before the independence rule of §8 reached this lane, the scout of 2026-11-29 opened the
       QMBCertify file list and one example script, `examples/ground_state.jl` at HEAD 274e7445, whose 2D J1–J2 call
       passes `rdm=8`; no file under `src/` was opened, and nothing will be.) Fixed now, not after seeing either
       number: the PRIMARY relaxation has no RDM block; the SECONDARY adds one 8-site RDM block (sites and shape
       declared in the Phase B run file before its solve) as local blocks. Both are reported; the verdict of a row is
       the primary's unless the operator amends this file before Phase B.

## 6. Stop and cost rules

- Mac only. No pod, no spend, no Mosek licence purchase. Every run under `nice`, one `caffeinate` per pipeline, stop
  at 20% battery. A solve whose resident memory passes 12 GB (of 16 GB) is killed and reported, not retried bigger.
- Phase B step 0, before any solve: build our model of the J2 = 0.5 row and MEASURE its constraint count m and block
  sizes. If the chosen solver's memory (≈ 8·m² bytes for an interior-point dense Schur complement) exceeds ~10 GB,
  Phase B stops on the Mac and waits for the operator's word on a high-memory pod and on the solver (a MOSEK 11
  30-day trial licence is the control room's recommendation, SCS as the open cross-check).
- Per row: at most three solver configurations (pre-declared in the Phase B run file before the first solve), wall
  time at most 12 h each. If none produces a candidate the checker certifies at the printed digits, the row is
  REFUSED with the best E_cert. No tuning against the verdict after the budget is spent.
- Rows are run in the order 0.5, 0.2, 1.0, then the rest; the lane may stop after 0.5 if the cost estimate of
  Phase A is exceeded by more than 3x, and reports what it has.
- Nothing is posted anywhere; outreach is the operator's.

## 7. What is NOT established, whatever the verdicts

- Nothing about the authors' own solver run, their Mosek output, or whether their printed digits came from a
  feasible point. Our candidates come from our relaxation and our solver.
- A CERTIFIED row proves E0/N ≥ c for the 6x6 model. It does not prove our relaxation equals theirs, nor that c is
  the optimum of either.
- A REFUSED row proves E0/N ≥ E_cert/N (a weaker true statement) and nothing about the printed value.
- The exact-diagonalisation and neural-network energies are quoted, not checked.
- The 10x10 row and the AI-proposed state are not touched.

## 8. Prior art and independence (added 2026-11-29 on the control room's word, before any 6x6 work)

The method is not new and this lane claims no novelty for it. Rounding an SOS/Gram certificate to rationals and
bounding what is left: Peyrl and Parrilo (2008, exact rational SOS by rounding and projection); Cafuta, Klep and Povh
(rational sums of Hermitian squares, non-commutative); Jansson (rigorous error bounds for SDP); Rump (verified
positive-definiteness by a floating Cholesky with an error bound); in the quantum setting Naceur, Wang, Magron and Acín
(arXiv:2512.17713, Quantum 10, 2254: rational post-processing with eigenvalue enclosures, 1D chains). QMBCertify
itself gained an exact verifier for square lattices at HEAD 274e7445 (2026-11-21): exact rational LDL, exact Pauli
products, bound + r0 − Σ|r_w| (per the control room's prior-art scout, notes/physics-scout-2026-11-29/PRIOR-ART.md).

What this lane claims, at most: an INDEPENDENT exact re-certification of printed rows, by a checker written here that
shares no code with QMBCertify (whose source is not opened; see §5(ii) for the one example script read before this
rule) or with any solver, run against candidates from our own model of the relaxation. Never "the first exact 2D
certificate".
