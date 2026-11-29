# ns-unforced — amendments (append-only; each dated and sealed)

## A1 (2026-11-29, about 03:50 UTC, before the seal and before any run) — the operator's answers to Phase A

The operator answered the eight questions of the Phase A report on 29 Nov (relayed by the control room), and his
answers are already part of PREREG.md as sealed. A1 records them here so that the order of the decisions is visible,
and so that the runner, which fetches this file, finds it at the audit commit:

1. F1's readers are a fresh Claude agent and Astra. Neither sees the other's reading or the Phase A report. Astra's half
   waits for its quota reset (Mon 1 Dec, 13:59 local).
2. The ceiling is US$25, on the shape cpu3m 16 vCPU / 128 GB / 200 GB. The balance is read before the pod is created.
3. Row BR is registered: cert-machine writes Clay's (C) unforced from Fefferman's official text with Mathlib-only
   definitions, and proves it from the release's `BreakdownOnSpace`, with the profile hypothesis named as the open
   premise (grh-lean's textbook-bridge pattern).
4. K1 is kept (their configurations as they ship, nanoda off), beside the K1N runs with nanoda on.
5. Appendix B: a field our enclosures cannot close is REFUSED on resolution. A second non-Arb decider (MPFI) enters
   later, by amendment, and only if a released field needs it.
6. Row F2X is registered: issue #2's arithmetic (674.176·c) is re-decided on the Mac, and the issue is credited to its
   author, manvirjaswal.
7. No Euler build.
8. Seal now.

The pod's start conditions (its id, the price read at creation, the balance, DEADLINE) are recorded at creation as A2.

## A2 (2026-11-29, before any F2X computation) — F2X reading, sealed before computation

**Numbering.** A1 says the pod's start conditions are recorded "at creation as A2". The pod has not been created; this
amendment takes A2, and the pod's start conditions take the next free number at creation. Nothing else in A1 changes.

**What is sealed.** `corpus/ns-unforced-check/F2X-reading.md`, sha256
**a6f38b6b874fa82995c40050d77d75f86ac501b0e68233b30da503b56284fbd9**, written as Phase 1 of row F2X (issue #2 of
tristanbuckmaster/navier-stokes, by manvirjaswal, 20 Nov 2026; issue JSON sha256 2fc011e6…, re-checked 2026-11-29).
It states the construction verbatim from the issue, every symbol with its page and equation in the pinned paper
(4a01929b…), eighteen interpretation choices R1–R18 each with the alternative not taken, the four target quantities
(a)–(d) and the plane term (b′) with their printed values and decision bands, the computational plan (Phase 2), the
controls, and the stop rules SX-1 to SX-6. **None of (a)–(d) had been computed, even roughly, when it was written.**

**The choices that carry weight**, so that they are visible here without opening the file:
- R10: |∇²Z|_op is the spectral norm of the classical Hessian of Z, pointwise off the plane y₃ = 0 (a null set); the
  distributional Hessian (with its mass on the plane) is not taken — the paper calls the coefficients "explicit
  functions of y" (p. 54), and the issue places the plane term in the first integral only.
- R5: w ≡ 39/50 (§B.1, p. 50); it enters (a) only, and (a) is also recorded as an exact affine function of w (COMPUTED).
- R3, R4: n = 0, W^r = 0 as the empty sum of (B.6), so J = 0, C^r v = 0, Mv = −Δv; S and c_µ have no effect.
- R7, R8: the coefficients of (B.16) are exactly the printed ones without p-terms; the sum over the modes ±(2, 1) is
  evaluated as the full-field integral (Parseval in φ, the coefficients being axisymmetric).
- R14: right side − left side = c·((b) − (c)) is checked, not assumed: computed also term by term, and must overlap.
- R15: a printed decimal x with k digits stands for the band [x − 10⁻ᵏ, x + 10⁻ᵏ]: CERTIFIED for that number when our
  enclosure lies inside, REFUTED when disjoint, REFUSED (resolution) when it straddles; the exact form of (a),
  (8508892/125)·√3·π^{3/2}, is decided in exact rational arithmetic.

**The verdict words, as in PREREG row F2X**, with one addition, accepted by the control room at sealing (2026-11-29): when a precondition
of Proposition B.1 fails for the construction, proved exactly (stop rule SX-1: div v ≢ 0, a Γ-invariance fails, v has
modes other than ±(2, 1), P ∉ C², or Z not constant near the origin), F2X is **REFUTED (construction)** — a proved
failure in the sense of PREREG's "Words" — stated with the failing identity and offered to the issue's author. 

**Phase 2** runs on the Mac with `instruments/interval/` only, under one caffeinate, with a total compute budget of 8
hours (2 hours for (c), 1 hour for each other quantity), in the order P0 integrity → P1 exact preconditions → P2 engine
controls → P3 enclosures → P4 comparison → P5 planted decision controls → records under `corpus/ns-unforced-check/f2x/`.
New code lives under `instruments/ns-unforced/f2x/` and is hashed into the record. Any change to the reading after the
first computation starts is a further dated amendment with its diff; results computed before it are kept.

## A3 (2026-11-29, after F2X run 1 stopped at P2 under SX-2; before any F2X target quantity is computed) — the F2X red control repaired, and a higher-order route for the resolution

The operator chose A3.1 + A3.2 (29 Nov, relayed by the control room). The pod's start conditions take A4.

### Run 1

`caffeinate -i nice -n 10 node instruments/ns-unforced/f2x/run.js` started 2026-11-29T04:20:30Z and stopped at
04:20:33Z.
- **P0:** the three pins matched (issue 2fc011e6…, paper 4a01929b…, reading a6f38b6b…), and the hash of every code file
  was recorded.
- **P1:** all 15 exact preconditions held:
  - div v ≡ 0 and v(R_*y) = R_*v(y);
  - v·e_r ≡ 0, v·e_φ = 2y₃rC, v·e_z = −S, and C² + S² = r¹², which gives the modes ±(2, 1);
  - ∫|∇²v|² = ∫|Δv|², (7.43), ∫|∇curl v|² = ∫|Δv|², ∫|∇v|² = ∫|curl v|², and the pointwise identity for
    |∇v|² − |curl v|²;
  - P is C², 0 ≤ P ≤ 1 and nondecreasing; σ(1/9) = 1/10 and σ(1/19) = 1/20.
- **P2:** the three positive controls (Z ≡ 1 on |v|², |∇v|² and |∇v|² − |curl v|², h = 2⁻⁶) contained their exact
  values. The **remainder-dropped red control did not miss**: it gave [1253.80151048358, 1253.8015104838166] against the
  exact 130·√3π^{3/2} ∈ [1253.8015104836961, 1253.8015104836984], and likewise for |∇v|². The runner stopped under SX-2,
  as sealed.

**No target quantity — (a), (b), (b′), (b) route 2, (c), (d) — was computed.** Run 1's code and records are committed
at cfc4ed90 and stay unchanged: `corpus/ns-unforced-check/f2x/F2X-result.json` (sha256 899d76de…ad099cb) and
`F2X-run.log` (18e600bf…1504cf).

**Why the red stayed green.** The fault is in the control as sealed, not in the engine and not in the construction.
- On these integrands (a polynomial times e^{−r²−12z²} times r), the odd derivatives vanish at the edges r = 0 and
  u = 0, and the integrand is negligible at r = 8 and u = 2.
- So the midpoint rule converges super-algebraically (Euler–Maclaurin with vanishing end terms). At h = 2⁻⁶ its true
  error is about 10⁻¹³ relative, below the rounding width of the sum.
- A remainder-dropped rule cannot miss there. The rigorous remainder stays as sealed: the rule's value is accurate, but
  only the remainder makes it a proof.

### Disclosed: what was run outside the sealed runners

All of it was on controls or dummies. None of it was on a target.
1. **The mean-value variant.** During development, before run 1, the Z ≡ 1 calibration was run on ∫|∇v|² at floors
   0–3, with the sealed remainder and with an UNSEALED mean-value variant of the remainder (`remainderMode: 'mv'` in
   engine.js). run.js and run2.js never set that option, and A3 does not adopt it.
   - Sealed remainder, widths: 70.5, 10.9, 1.90, 0.372.
   - 'mv', widths: 53.0, 6.57, 0.819, 0.102; times 1.2 s, 2.9 s, 8.5 s, 30.4 s.
2. **Dummy-polynomial dry runs.** The code paths of the weights Z, |∇²Z|_op and ∇²Z(·,·) were exercised with dummy
   polynomials in place of v's circle means, so no target was formed:
   - in the 2D engine at floors 0–3, with M = 1;
   - in the polar route and the ball correction, with M = r¹² + r¹²z²;
   - for the whole of run2.js, with `run2.js --dry`. Every circle mean of v is replaced by r¹² + r¹²z², (a) is not
     formed, and the records go to a scratch directory outside corpus/; run2.js refuses a dry run that would write under
     corpus/. That dry run also ran run 2's P0–P2 controls on v's real means; those are controls, not targets. Every
     control behaved, and the dry run took 6.4 minutes end to end. In `--dry` mode only, the two identity checks
     (route 2 + (b′) against (b), and R14 against (d)) log instead of stopping, because dummy polynomials do not satisfy
     those identities. In the real run they stop (SX-3). The dry run's comparisons with the printed values are
     meaningless and are not results.
3. **The candidate red controls.** After the stop, the candidate red controls of A3.1 were tried on the Z ≡ 1
   calibration.
4. **The polar calibration.** The polar reduction of A3.2 and its red controls were tried on the Z ≡ 1 calibration.
5. **(a)'s components.** The exact P1 identities print exact rationals that are components of the left side: the K of
   ∫|Δv|², of ∫|∇v|², and of −⟨T_S v, Δv⟩. They are in run 1's record by design of the sealed P1. (a) itself has not
   been formed.

### A3.1 — the red control, repaired

The red remainder control of §5 ("on the initial mesh with the Peano remainder dropped must MISS") is replaced. The new
control: **the Z ≡ 1 calibration on ∫|v|² and ∫|∇v|², on the root mesh h₀ = 2⁻² (dyadic; same box; no refinement).
With the remainder dropped it must MISS the exact value; with the remainder kept it must CONTAIN it.**

Tried on the calibration before this amendment:
- The remainder-dropped rule missed at h₀ = 2⁻¹ (1491.32 and 16832.8 against 1253.80 and 23918.67).
- It missed at h₀ = 2⁻² (1253.86516 and 23909.37256).
- It did not miss at 2⁻³ or 2⁻⁴.
- With the remainder kept, it contained the exact value at every mesh tried.
- The dry run of run2.js gave the same outcome at 2⁻².

A red that stays green stops the run (SX-2), as before. Every other control of §5 is unchanged.

### A3.2 — the polar route decides (b), (b) route 2 and (c)

**The problem.** The sealed 2D rule's remainder shrinks like h², and its cell count grows like h⁻². Measured on the
calibration (about 150,000 cells per second on 8 threads), it reaches width ≈ 0.37 on ∫|∇v|² ≈ 2.4·10⁴ at floor 3, in
30 s. Within the sealed budgets that would give widths of order 10⁻³ to 10⁻²: enough for the sign of (d), short of
the bands (2·10⁻⁴ wide). This is an estimate, not a result.

**The method** (meridian polar coordinates: r = ρ sin ψ, z = ρ cos ψ, ψ ∈ [0, π], dr dz = ρ dρ dψ,
w(ψ) = 1 + 11 cos²ψ = sin²ψ + 12 cos²ψ).
- **The split.** Where ρ > 1/9, P ≡ 1 and Z/c = Z∞ := |cos ψ|, which is homogeneous of degree 0 in y. So
  |∇²Z∞|_op = ρ⁻²·g(ψ) and ∇²Z∞ = ρ⁻²·(its value at ρ = 1), with:
  - H_φφ = −u, H_rr = −u + 3ur², H_ru = −r + 3u²r, H_uu = −3r²u, at r = sin ψ, u = |cos ψ|;
  - g(ψ) = max(H_φφ, −H_φφ, λ₊, −λ₋).

  Each quantity is Q = Q∞ + Q_ball. Q∞ is the integral with Z∞ over all of R³. Q_ball is the integral of (W − W∞) over
  {ρ ≤ 1/9}; outside that ball W − W∞ ≡ 0.
- **Q∞, the exact ρ-integral.** For a weight ρ^{−m}·W̃(ψ) (m = 0 for (b); m = 2 for (c) and route 2) and a circle mean
  M = Σ c_ab r^a z^b, the ρ-integral is exact: ∫₀^∞ ρ^{a+b+2−m} e^{−ρ²w} dρ = Γ((a+b+3−m)/2)/(2 w^{(a+b+3−m)/2}). So
  Q∞ = ∫₀^π Φ(ψ) dψ, with Φ(ψ) = 2π·W̃(ψ)·Σ c_ab sin^{a+1}ψ cos^bψ Γ((a+b+3−m)/2)/(2 w(ψ)^{(a+b+3−m)/2}).
- **The ψ-quadrature.**
  - Variable: ψ = π s, s ∈ [0, 1]; the plane is the dyadic node s = ½.
  - The rule is quadrature.js's: K = 2^p dyadic cells, the midpoint rule with [−1, 1]·(h³/24)·sup_cell|Φ″| from
    `taylor2` jets (sin, cos, a verified square root), intersected with the range bound h·Φ(cell).
  - It is implemented in `polar.js` (`cell1`, `run1D`) for several outputs at once and run on 8 worker threads
    (`polarpar.js`: contiguous chunks of cells, summed in cell order).
  - The driver is checked against quadrature.js itself (P2, below).
  - On (b), W̃ = |cos ψ| is taken as ±cos ψ on each side of s = ½.
  - For (c), a cell takes the midpoint rule only where one branch of g dominates on the whole cell, and, for λ±, where
    the discriminant is bounded away from 0. Any other cell is split down to width 2⁻²⁴ and then takes the range bound.
  - Route 2 uses W̃ = (H_φφ, H_uu) against the means of v_φ², v_z².
  - K doubles from 2¹⁰ to 2²² until the width is ≤ 10⁻⁷, or until the next K would overrun the quantity's 30-minute
    budget (estimated at 2.2 times the last pass).
  - The enclosure is the intersection over all K.
- **Q_ball.** The sealed 2D cell rule of §5 (midpoint + sealed remainder where C², range bound otherwise), in
  `ball.js`.
  - Domain: the square r ∈ [0, 1/8], u ∈ [0, 1/8], both halves; root h₀ = 2⁻⁸; split while a cell's width exceeds its
    share of the target 10⁻⁹; floor 4.
  - The integrand is (P(σ) − 1)·u/ρ for (b), with the midpoint rule. For (c) it is |∇²Z|_op − |∇²Z∞|_op, and for
    route 2 it is (H_φφ − H∞_φφ, H_uu − H∞_uu) against (v_φ², v_z²), both with the range bound only. Each is times the
    circle mean, the Gaussian and r.
  - Cells inside ρ < 1/19, where Z vanishes on a neighbourhood, take the true Hessian as exactly 0.
  - **Origin cell.** The cell at the origin lies inside ρ < 1/19 and is bounded explicitly:
    - |(P − 1)u/ρ| ≤ 1 there;
    - |∇²Z∞|_op ≤ 8/ρ², because at ρ = 1, |H_φφ| ≤ 1, |H_rr| ≤ 4, |H_ru| ≤ 4 and |H_uu| ≤ 3, so the norm is ≤ √57 < 8;
    - so the integrand is at most 2π·8·Σ|c_ab|·ρ_max^{a+b−1}.
  - **Size.** Every circle mean of v carries r¹⁰ or a higher power of r, so this correction is small. It is enclosed,
    not neglected.
- **Square roots.** A square root of a sum of squares whose upper end is subnormal (below 10⁻³⁰⁰) is bounded by
  [0, 10⁻¹⁵⁰], a true bound. This guard is in polar.js and ball.js; engine.js is unchanged.
- **Controls, added to P2** (all were run in the dry run of run2.js and behaved):
  - Polar calibration: the polar route at K = 2¹⁶ with W̃ ≡ 1, m = 0 must contain the exact values of ∫|v|², ∫|∇v|²
    and ∫(|∇v|² − |curl v|²) = 0.
  - The polar driver at K = 2¹² must overlap quadrature.js's own midpoint01 on the same three integrands.
  - Polar red: quadrature.js with the remainder dropped, at K = 2 and K = 4, must MISS all three.
  - The ρ = 1 closed-form Hessian must intersect `taylor2` AD of the literal Z∞ = y₃/|y| on ≥ 12,000 ψ-cells (π·2⁻¹⁴),
    including the axis and both sides of the plane. Its red, the planted H_ru ↦ −H_ru − 2r, must be caught.
- **Cross-check (SX-3).** The sealed 2D engine runs on (b) (three outputs), route 2 and (c) at floors 0–3, with the
  sealed box and tails. Each of its enclosures must overlap the polar enclosure (Q∞ + Q_ball) of the same quantity;
  a disjointness stops the run.
- **Decision.** Each number is decided under R15 on the intersection of all its valid enclosures: the polar route and
  the four 2D floors. (d) = (b) − (c) is formed from those intersections. Route 2 + (b′) must overlap (b), and the
  direct right side − left side (R14) must overlap (d); either failure stops the run (SX-3).
- **Unchanged.** (a) stays exact, as sealed. (b′) stays the 1D plane-term integral by quadrature.js, as sealed, with
  target 10⁻⁶ and a budget of 30 minutes.

### Budgets and stop rules under A3

The whole of run 2 has a hard cap of **3 hours**; the 8-hour cap stays as the overall ceiling of Phase 2. Each polar
quantity has 30 minutes, and so does (b′). The 2D cross-check floors 0–3 take about a minute each. A record already in
`f2x/run-2/` makes run2.js refuse to start, so run 2 cannot overwrite itself. SX-1 to SX-6 are unchanged.

### Code of run 2

Exact bytes, sha256. run2.js records them again in its P0.

| file | sha256 | |
|---|---|---|
| `instruments/ns-unforced/f2x/run2.js` | 223468caf026c527055fe28d7a2f50d794d9f73600d20086271d0510cb89fa53 | new: the run-2 runner |
| `instruments/ns-unforced/f2x/polar.js` | 70de807dba8afd09288607ea4c51a1d3e634dc043316ac92d8b623f602cb9101 | new: the polar route, its 1D driver, the ρ = 1 Hessian check |
| `instruments/ns-unforced/f2x/polarpar.js` | 88c8cfc0e1269546df9bdcf6060b577942616643c4eb3bd922519891e9dc602f | new: the polar route on 8 worker threads |
| `instruments/ns-unforced/f2x/ball.js` | 3bf9f71b5b46d2c4af48092041939c0cac672c9be69e19194e3a8ebf004e5c73 | new: the ball correction ρ ≤ 1/9 |
| `instruments/ns-unforced/f2x/engine.js` | b9de71404a26d629c4070096fcfe8835b744546f1574f033f02315804e3d3ee7 | unchanged since run 1 (cfc4ed90) |
| `instruments/ns-unforced/f2x/poly.js` | 7cdda818f8f3fe0420bb66c8eb6e24b82d57ba5569c89c455136e80069900384 | unchanged since run 1 |
| `instruments/ns-unforced/f2x/field.js` | c4842c7368f24c29f4b1167eb9ef164db11d37ca40991023ca0d4f964ec5eee0 | unchanged since run 1 |
| `instruments/ns-unforced/f2x/par.js` | 584b50ba1d023a978663b586d7c35af8826c6f887adf3443dd47cc5b15c47f1d | unchanged since run 1 |
| `instruments/ns-unforced/f2x/worker.js` | a11adcff98a7d58051b1c18f2d62880019e6ed24041146cad7651c636b62381b | unchanged since run 1 |
| `instruments/interval/interval.js` | 5b25b6f6039ad303d4457106f1165b85f1ed150344759a1cf92aeba64fca4f2e | the instrument, unchanged |
| `instruments/interval/rational.js` | 59e97fc40328adc7866f148d8ee61156810dbbcd890b4361dca697aa58d71920 | the instrument, unchanged |
| `instruments/interval/transcendental.js` | 7d62c491ab6e79a7873f78111f666eb71924b26cc406a8758b91ebd77ad69b79 | the instrument, unchanged |
| `instruments/interval/algebraic.js` | bf6bbbccc41237c3519e173cf5a9439c3da59f8487b74c090f56a3c3fa57cfb0 | the instrument, unchanged |
| `instruments/interval/taylor2.js` | e8fe058b351adebdca8a79b3ee7e34a72ba27989b4c3103c7ef260fbefc86f2c | the instrument, unchanged |
| `instruments/interval/quadrature.js` | 2b2f723e6dce48b7ba136dd580597f59910c8756f48927dca6c006f039a3b577 | the instrument, unchanged |

run 1's files `run.js` and `worker.js` stay as committed; `worker.js` and `par.js` are reused unchanged by the 2D
cross-check. `engine.js` keeps its unused `remainderMode: 'mv'` branch, disclosed above, so its bytes are run 1's.

**Run.** `caffeinate -i nice -n 10 node instruments/ns-unforced/f2x/run2.js` writes
`corpus/ns-unforced-check/f2x/run-2/F2X-result.json` and `F2X-run.log`.

**Expected time:** about 15–40 minutes on the Mac (the full --dry run, with two-term dummy polynomials, took 6.4 minutes end to end; v's means have up to 7 terms and may need K up to 2²²), within the 3-hour cap.
