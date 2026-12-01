# RUN-J05: the Phase B run file for row J2 = 0.5 (primary relaxation)

Written 2026-12-01 02:09 UTC (`date -u`), BEFORE the first 6x6 solve. This file declares the configurations, as
PREREG §6 requires ("at most three solver configurations, pre-declared in the Phase B run file before the first
solve"), under AMENDMENTS A1: SCS is the only candidate generator. It changes no rule.

Claim: E0/N ≥ −0.51495867 (Table 11, L = 6, J2 = 0.5). Verdict rule: PREREG §3. The certificate is checked by
`instruments/qmb/qmbcheck.py` and `instruments/qmb/js/qmbcheck.js`; both must agree.

Model: `instruments/qmb/gen_6x6.py --L 6 --J2 0.5`. It uses the deduplicated basis (14,527 monomials), tblocks over
Z_6 x Z_6, C(d) symmetric under translations x D4 x signed letter permutations (18,257 real parameters), PSD on the 40
momentum blocks of the 10 D4-inequivalent momenta (real embedding, at most 230 x 230), and 5,839 orbit equalities,
each scaled to unit norm. The build-only run measured A at 850,669 x 18,258 with 18,441,456 nonzeros; it took 54 s
and peaked at 1.6 GB.

What the small runs showed (L = 3 and L = 4, same code): with SCS's Anderson acceleration on (the default), the
iterates stall with the objective above the true ground energy and the residuals flat. With it off, they converge,
slowly.

| config | what | limits |
|---|---|---|
| 1 (run first) | SCS 3.3.2, direct LDL (Apple Accelerate), Anderson acceleration OFF, adaptive scale, eps_abs = eps_rel = 1e-7 | 41,400 s (11.5 h) |
| 2 (reserved) | as 1, eps 1e-8, fixed scale 1.0 | 12 h |
| 3 (reserved) | as 1, the indirect linear solver | 12 h |

Every configuration runs under `nice -n 10` and `caffeinate -i`. A watchdog kills the process at 8 GB resident
memory.

After the solve (untrusted): the projection onto the equalities (`gen_6x6.py`, diagonal), then the candidate
`instruments/qmb/fixtures/sq6_J05.json` (git-ignored, hashed). Then `qmbcheck.py check … --claim -0.51495867
--per-site` and `js/qmbcheck.js … --lambdas <python report>`.

Only configuration 1 is run in this round (the control room's go: one row, then stop). Configurations 2 and 3
are declared so that a later round cannot choose them after seeing the result of 1.

## Addendum, 2026-12-01 02:31 UTC: written after configuration 1 started, before its result existed (only SCS's progress lines had been seen)

The L = 4 dry run of the same code showed SCS's blocks ending at λ_min ≈ −1e-2 after the equality projection. The
λ term (n·|λ| with n ≈ 5,000) then dominates E_cert. PREREG §5 allows untrusted post-processing, so the
post-processing of configuration 1 gains one declared step before the candidate is written. That step is
alternating projections (`gen_6x6.py --from-x --repair N`): clip every momentum block D_k to eigenvalues ≥ η = 1e-9
(over all 36 momenta, where the Fourier map is unitary), return to the symmetric class coordinates by class
averages, then take the exact diagonal projection onto the equalities with E free. N = 300 iterations. It ends on the
equality step. It is applied to the saved solution vector, not to a new solve, and the solver configuration is
unchanged. The candidate without the repair is checked as well, and both results are reported.

## Result of configuration 1 (recorded 2026-12-01 03:20 UTC)

Started 02:17 UTC. The objective sat at E = −14.0 (an infeasible iterate) from iteration 250 to 5,250. The agent
stopped the solve with SIGINT at 03:10:52 UTC (2,990 s, inside the cap). SCS returned NaN on the interrupt, so
configuration 1 left NO candidate. Configurations 2 and 3 were not run on the 6x6. On the 4x4, configuration 2's
settings stalled the same way. What comes next is proposed in `A2-draft.md`, for the control room to seal.
