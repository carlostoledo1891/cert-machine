# F1 — statement fidelity, Fefferman (C) and (D) unforced vs the formal statements at ad53419d (EMPTY TEMPLATE)

Reader: ____________ (name or model, and how it was run)   Date and time (date -u): ____________
Each of the two readers fills a COPY of this file (`F1-reader-A.md`, `F1-reader-B.md`) without seeing the other copy,
any earlier reading by the control room, the Phase A report, cert-machine's bridge (instruments/ns-unforced/bridge/), or
the September table (corpus/navier-stokes/fidelity-clay-vs-lean.md). The two readers are a fresh Claude agent and Astra. Return the copy unchanged except for the cells, the two verdict lines and the reader line.

## What to read (pins; open nothing else for this table)

- Fefferman's official statement: `corpus/navier-stokes/statements/clay-fefferman-navierstokes.pdf` (sha256
  c1b5f27b1a64705cfaf1afceea513db5deedca8a18ca56ab32e7f86445a06d0c), pp. 1–2 (equations (1)–(11), statements (A)–(D))
  and the errata page. "Unforced" means the force f of (C) and (D) is identically zero.
- The formal side, github.com/tristanbuckmaster/navier-stokes at ad53419de079eb8f95f60313473374624a348546:
  `lean/Challenge.lean` (sha256 d5e5ce62a8fdd35a9cd27d6fe1eec9e840dcb25811c117696f19243220fb6407), lines 1–45 (`Space`,
  `unitVector`, `divergenceAt`, `sumSecondPartialsAt`, `gradientAt`, `advectionAt`, `IsSmoothSolution`,
  `BreakdownOnSpace`, `BreakdownOnTorus`) and 101–108 (the theorems); `lean/CellLayerTheorems.lean` (sha256
  5d652d8277d7b147f6537e097d3c5103c4b5e8f178da3ac244c4ebd77e3f6010) lines 12–29.
- Mathlib at 0df444a360eaa60ab8c11dca51a86af692955474 (tag v4.33.1) for every Mathlib name the formal text uses
  (`fderiv`, `deriv`, `iteratedFDeriv`, `ContDiff`, `ContDiffOn`, `HasCompactSupport`, `EuclideanSpace.single`,
  `lintegral` / `ENNReal.ofReal`, `∞` under `open scoped ContDiff`); cite file:line at that commit in the note.

## The rule for the third column

- **match**: the formal clause says what Fefferman's says.
- **mismatch**: it says something different. In the note, say which way: does the difference make the formal theorem
  STRONGER (the competitor class larger, or the data class smaller — harmless for a theorem of the form
  "∃ data, ¬∃ solution") or WEAKER (the competitor class smaller, or the data class larger — this is a fidelity failure)?
- **added hypothesis**: the formal statement assumes something Fefferman's does not.
- **missing clause**: Fefferman's clause has no formal counterpart.
- For every Mathlib definition: can its junk value (a derivative of a non-differentiable function, an integral of a
  non-integrable one) arise here, and if so, which way does it cut?

## (C) unforced — Fefferman: "Take ν > 0 and n = 3. Then there exist a smooth, divergence-free vector field u°(x) on R³ and a smooth f(x,t) on R³ × [0,∞), satisfying (4), (5), for which there exist no solutions (p,u) of (1), (2), (3), (6), (7) on R³ × [0,∞)", with f ≡ 0.

| Fefferman clause | formal statement's text (file:line at ad53419d) | match / mismatch / added hypothesis / missing clause | note |
|---|---|---|---|
| ν > 0 (every positive viscosity) | | | |
| n = 3, the space R³ | | | |
| ∃ u°: smooth on R³ | | | |
| u° divergence-free | | | |
| u° satisfies (4): ∂ˣᵅu° ≤ C_{αK}(1+\|x\|)^{−K}, all α, K | | | |
| f ≡ 0 (unforced); f smooth and (5) then hold trivially | | | |
| "there exist no solutions (p,u)": the quantifier shape ∀ν ∃u° ¬∃(u,p) | | | |
| (1) the momentum equation, with f ≡ 0, for x ∈ R³ and t ≥ 0 | | | |
| (1) its time derivative ∂ₜu | | | |
| (1) its advection Σⱼ uⱼ ∂ⱼuᵢ | | | |
| (1) its Laplacian νΔu | | | |
| (1) its pressure gradient −∇p | | | |
| (2) div u = 0 for x ∈ R³ and t ≥ 0 | | | |
| (3) u(x,0) = u°(x) | | | |
| (6) p, u ∈ C^∞(R³ × [0,∞)) | | | |
| (7) ∫\|u(x,t)\|² dx < C for all t ≥ 0 (bounded energy) | | | |
| the pressure: any condition on p beyond (1) and (6) | | | |
| the domain of u and p in time (the formal type, and the values for t < 0) | | | |
| the theorem's own hypotheses (Fefferman's (C) has none): `PeriodicSimilarityProfileExists` (breakdown_on_space), `WeakPeriodicSimilarityProfileExists` (breakdown_on_space_of_weak), `CellSystemCondition D X R T Y N B` (breakdownOnSpace_of_cell_system_condition) | | | |

Verdict line (C): ____________ (every clause a match or a stronger-direction mismatch, apart from the theorems' own hypotheses — yes / no, with the clauses that are not)

## (D) unforced — Fefferman: "Take ν > 0 and n = 3. Then there exist a smooth, divergence-free vector field u°(x) on R³ and a smooth f(x,t) on R³ × [0,∞), satisfying (8), (9), for which there exist no solutions (p,u) of (1), (2), (3), (10), (11) on R³ × [0,∞)", with f ≡ 0, and the errata.

| Fefferman clause | formal statement's text (file:line at ad53419d) | match / mismatch / added hypothesis / missing clause | note |
|---|---|---|---|
| ν > 0 (every positive viscosity) | | | |
| n = 3 | | | |
| ∃ u°: smooth on R³ | | | |
| u° divergence-free | | | |
| (8) u°(x + eⱼ) = u°(x), 1 ≤ j ≤ 3 | | | |
| f ≡ 0 (unforced); (8) for f and (9) then hold trivially | | | |
| the quantifier shape ∀ν ∃u° ¬∃(u,p) | | | |
| (1) the momentum equation, with f ≡ 0, for x ∈ R³ and t ≥ 0 | | | |
| (2) div u = 0 for x ∈ R³ and t ≥ 0 | | | |
| (3) u(x,0) = u°(x) | | | |
| (10) u(x,t) = u(x + eⱼ, t) on R³ × [0,∞) | | | |
| errata: p(x + eⱼ, t) = p(x, t) | | | |
| (11) p, u ∈ C^∞(R³ × [0,∞)) | | | |
| any energy or decay condition on the competitor (Fefferman's (D) has none) | | | |
| the domain of u and p in time | | | |
| the theorem's own hypotheses (Fefferman's (D) has none): `PeriodicSimilarityProfileExists` (breakdown_on_torus), `CellSystemCondition D X R T Y N B` (breakdownOnTorus_of_cell_system_condition) | | | |

Verdict line (D): ____________ (as for (C))

## The formal definitions themselves

| formal definition (file:line at ad53419d) | what it should be | match / mismatch | note (Mathlib file:line at 0df444a3; the junk-value direction) |
|---|---|---|---|
| `Space` | R³ with the Euclidean norm | | |
| `unitVector i` | the i-th standard unit vector | | |
| `divergenceAt v x` | Σᵢ ∂ᵢvᵢ(x) | | |
| `sumSecondPartialsAt v x` | Σᵢ ∂ᵢ²v(x), the vector Laplacian | | |
| `gradientAt p x` | ∇p(x) | | |
| `advectionAt v x` | (v(x)·∇)v(x) | | |
| `IsSmoothSolution ν u₀ u p`, each of its five fields | (1), (2), (3), (6) with f ≡ 0 | | |
| `BreakdownOnSpace` | (C) unforced, for every ν > 0 | | |
| `BreakdownOnTorus` | (D) unforced, for every ν > 0 | | |

Anything else the reader found (a clause of either statement not covered by a row above):

