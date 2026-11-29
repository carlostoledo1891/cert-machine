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
