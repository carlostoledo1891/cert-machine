# G-FID — statement fidelity, reader 1

- **Reader:** reader 1 of two, a Claude agent (Claude Code subagent, Opus 5.5), reading blind. I did not open `notes/`,
  `PREREG.md` §2 or anything else in PREREG.md beyond the G-FID row (line 190), GitHub issues, or anyone else's reading.
- **Date:** `date -u` at the start gave `Tue Dec  1 01:12:46 UTC 2026`.
- **Formal statement read:** `Showcase.lean` in the clone `~/Projects/grad-scout/Grad-Conjecture`
  (origin `https://github.com/lukasliehr/Grad-Conjecture.git`). `git rev-parse HEAD` = `1b2d0c1e8e06fbabd1c388f2c87238215c8bb0f7`
  ("Link to arXiv instead of storing the paper PDF", 2026-09-22), working tree clean (0 lines from `git status --porcelain`).
  `Showcase.lean` sha256 `445961d69bd648bc9abf1840a2789c1214fae04e8414b306f28d8543e9cdbb34`, 242 lines.
  The file imports only Mathlib and defines everything else it uses itself (lines 15–185), so following the imports means reading Mathlib.
- **Mathlib rev:** `0df444a360eaa60ab8c11dca51a86af692955474` (from `lakefile.toml` and `lake-manifest.json`; toolchain `leanprover/lean4:v4.33.1`).
  The clone has no `.lake`, so I read Mathlib on GitHub at that rev.
- **Papers:** read from the local PDFs (text extracted with `pdftotext -layout`), hashes checked:
  - CDG, arXiv 2007.09103v2: `~/Projects/grad-scout/papers/cdg-2007.09103v2.pdf`, sha256 `62047a90e18f2390d6cd1d0d6b87d75fbb380e7b008d87d8f4eeb463b1bb8fc2` (begins `62047a90`, as required).
  - CDP, arXiv 2312.14368v2: `~/Projects/grad-scout/papers/cdp-2312.14368v2.pdf`, sha256 `c6716ca42aec11841e556eb638d4af771cf027fbb28bc5a81a152b97424aa1d8` (begins `c6716ca4`, as required).
  - Their canonical URLs, not fetched since the local hashes matched: https://arxiv.org/abs/2007.09103v2, https://arxiv.org/abs/2312.14368v2.

**URLs fetched** (all `https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/` + path, HTTP 200):

| path | what I took from it |
|---|---|
| `Mathlib/Analysis/Calculus/ContDiff/FTaylorSeries.lean` | l.116–120: `scoped[ContDiff] notation "ℕ∞ω" => WithTop ℕ∞`, `"ω" => (⊤ : WithTop ℕ∞)`, `"∞" => ((⊤ : ℕ∞) : WithTop ℕ∞)`. So `∞` in Showcase (`open scoped ContDiff`, l.9) is C^∞, not analytic. |
| `Mathlib/Analysis/Calculus/ContDiff/Defs.lean` | l.131 `ContDiffWithinAt`, l.472 `ContDiffOn n f s := ∀ x ∈ s, ContDiffWithinAt 𝕜 n f s x`; for `n = ∞`, every finite order. |
| `Mathlib/Analysis/Calculus/FDeriv/Defs.lean` | l.149 `fderivWithin` (the derivative when `DifferentiableWithinAt`, else the junk value 0); l.158 `fderiv f x := fderivWithin 𝕜 f univ x`. |
| `Mathlib/Analysis/Calculus/FDeriv/Basic.lean` | `UniqueDiffOn.eq` (l.170): on a set of unique differentiability the within-derivative is the true one. |
| `Mathlib/Topology/Instances/AddCircle/Defs.lean` | l.193 `abbrev AddCircle (p : 𝕜) := 𝕜 ⧸ zmultiples p`, so `AddCircle (2π)` is ℝ/2πℤ with the quotient topology. |
| `Mathlib/Topology/Defs/Induced.lean` | l.132/147: `IsEmbedding f` = inducing + injective (a topological embedding). |
| `Mathlib/Analysis/InnerProductSpace/PiL2.lean` | l.113 `EuclideanSpace 𝕜 n := PiLp 2 (fun _ => 𝕜)`: ℝ³ with the Euclidean norm. |
| `Mathlib/Analysis/Normed/Operator/LinearIsometry.lean` | l.416 `LinearIsometryEquiv`: a norm-preserving linear equivalence. So `Vec ≃ₗᵢ[ℝ] Vec` is all of O(3), reflections included. |
| `Mathlib/Topology/UniformSpace/UniformConvergenceTopology.lean` | l.148 `UniformFun`: functions with the topology of uniform convergence. |
| `Mathlib/Data/ENat/Defs.lean`, `Mathlib/Data/ENat/Basic.lean`, `Mathlib/Data/Real/Basic.lean` | fetched while looking for the `ℕ∞ω` notation. Nothing in them changed the reading. |

**The logical shape being judged.** Both conjectures say: every equilibrium with properties H has symmetry S. The
formal theorem `equilibria_with_exact_cyclic_symmetry` (Showcase.lean:232–240) asserts that objects exist with
`Equilibrium L N` and the `ModuliCurve` conditions. It refutes a conjecture exactly when every formal property implies the
matching hypothesis in H, and the formal symmetry clause implies "not S". So for a hypothesis clause, **formal STRONGER
(harmless)** means the formal object provably satisfies at least what the conjecture asks. **WEAKER** means it might not.
For the conclusion clause, STRONGER means the formal statement excludes at least the symmetries the conjecture names.
I judge the statement only. The `sorry` at lines 226 and 240 is by design in this file and is outside G-FID.

**Existence is not vacuous.** The theorem gives `a < b`, so `Set.Icc a b` is non-empty. It gives `N₀ ≤ N₀`, so `N = N₀` is
admissible, and interior parameters λ ∈ (a, b) exist. The relevant counterexample is `family N λ` for one such interior λ.

---

## (a) Constantin–Drivas–Ginsberg, Conjecture 1 (arXiv 2007.09103v2, p. 8)

> **Conjecture 1** (H. Grad, [15, 16]). Any non-isolated and non-vanishing (away from the "magnetic axis") smooth unforced
> MHS equilibrium on a (topologically toroidal or cylindrical) domain T ⊂ R³ that has a pressure possessing nested level
> sets which foliate T has either plane-reflection, axial or helical symmetry.
>
> By an isolated stationary state, we mean that, in some suitably topology, there are no nearby steady states aside from
> those which correspond to a trivial rescaling or translation of the original. […] The qualifier is included to make
> precise Grad's assertion that the conjecture apply to solutions which appear in continuous "families".

The equations are (1.22)–(1.23), p. 7: "ω0 × u0 = ∇P0 in T0, ∇ · u0 = 0 in T0, u0 · n̂ = 0 on ∂T0, where ω0 = ∇ × u0",
introduced as "The three-dimensional steady Euler equations (or, equivalently, the three-dimensional steady
Magnetohydrostatic equations)" on "a domain with smooth boundary".

### CDG-1 Domain

- **Conjecture:** "on a (topologically toroidal or cylindrical) domain T ⊂ R³"; p. 7: "T0 ⊂ R³ be a domain with smooth boundary".
- **Formal:** Showcase.lean:214 `let Ω := Set.range c.position`; :216 `IsConfiguration .smooth c`; :70–72 `IsConfiguration`
  → :55–57 `IsEmbeddingOfRegularity r X := HasRegularity r X ∧ Topology.IsEmbedding X ∧ ∀ x ∈ cylinder, Function.Injective (fderivWithin ℝ (periodicLift X) cylinder x)`;
  :17–19 `ReferenceDomain := ClosedDisk × PeriodicCircle`, `ClosedDisk := {x : Plane // ‖x‖ ≤ 1}`, `PeriodicCircle := AddCircle (2 * Real.pi)`;
  :24 `cylinder`, :27–31 `periodicLift`, :45–53 `HasLocalExtensions` / `HasRegularity`.
- **Finding:** match. The formal statement takes the toroidal case, which is one disjunct of "toroidal or cylindrical".
- **Justification:** Ω is the image of D² × ℝ/2πℤ under a map that has a smooth extension near every point of the closed
  cylinder (:48–49, with `ContDiffOn ℝ ∞`), is a topological embedding, and has an injective derivative at every point,
  boundary points included. The within-derivative there is the true derivative: `cylinder` is convex with non-empty
  interior, so it has unique differentiability, and smoothness rules out the junk value 0 of `fderivWithin`. A compact
  3-manifold with boundary embedded smoothly and immersively in ℝ³ has a compact image that is a regular domain. By the
  inverse function theorem, its topological interior and frontier are the images of the open part and of ∂D² × S¹. So
  Ω ⊂ ℝ³ is a solid torus with smooth boundary, which is "topologically toroidal" with "smooth boundary". The extra
  information (an explicit parametrization) only adds to the hypothesis.

### CDG-2 Smoothness

- **Conjecture:** "smooth … MHS equilibrium".
- **Formal:** :216 `IsConfiguration .smooth c` (the position is C^∞ up to the boundary; the magnetic and pressure entries
  are C^∞ because `predecessor .smooth = .smooth`, :39–41); :217 `SmoothNear Ω B ∧ SmoothNear Ω P`, where :121–123
  `SmoothNear Ω f := ∃ U, IsOpen U ∧ Ω ⊆ U ∧ ContDiffOn ℝ ∞ f U`; :38 `.smooth => ∞`.
- **Finding:** match (formal at least as strong).
- **Justification:** The Mathlib notation (FTaylorSeries.lean l.116–120) makes `∞` mean C^∞ (`(⊤ : ℕ∞)` coerced),
  not ω. B and P are C^∞ on an open set containing the closed domain, which is smooth up to the boundary. That is at
  least what "smooth" asks.

### CDG-3 The equilibrium equations (unforced MHS ≡ steady Euler)

- **Conjecture:** (1.22) "ω0 × u0 = ∇P0, in T0, ∇ · u0 = 0, in T0", with ω0 = ∇ × u0, read as MHS; "unforced".
- **Formal:** :194–195 `IsMHS`: `∀ x ∈ interior Ω, cross (B x) (curl B x) + gradient P x = 0 ∧ divergence B x = 0`.
  Calculus at :109–119: `gradient P x = (∂ᵢP)ᵢ`; `cross u v = (u₁v₂−u₂v₁, u₂v₀−u₀v₂, u₀v₁−u₁v₀)`;
  `curl B = (∂₁B₂−∂₂B₁, ∂₂B₀−∂₀B₂, ∂₀B₁−∂₁B₀)`; `divergence B = Σ ∂ᵢBᵢ`. Each ∂ is `fderiv ℝ B x (basisVector i)`, and
  `basisVector i = toLp (Pi.single i 1)`.
- **Finding:** match.
- **Justification:** I checked each component. `cross` is the standard cross product, `curl` the standard curl (component
  0 is `(fderiv B x e₁) 2 − (fderiv B x e₂) 1` = ∂₁B₂ − ∂₂B₁, and so on), and `divergence` and `gradient` are standard.
  B × (∇×B) + ∇P = 0 is the same as (∇×B) × B = ∇P, which is (1.22) with u0 = B and P0 = P. B is smooth near Ω, so
  `fderiv` is the true derivative. The equations are imposed on `interior Ω`, which is the open domain where (1.22) is
  meant to hold, and they extend to the closure by continuity. There is no forcing term. The sign and naming convention
  for pressure is CDG's own: they state (1.22) as the MHS form with P0 the "pressure".

### CDG-4 Boundary condition

- **Conjecture:** (1.23) "u0 · n̂ = 0, on ∂T0".
- **Formal:** :196 `∀ x ∈ frontier Ω, TangentTo (frontier Ω) x (B x)`; :124–125
  `TangentTo S x v := ∃ γ : ℝ → Vec, ContDiff ℝ ∞ γ ∧ γ 0 = x ∧ (∀ t, γ t ∈ S) ∧ fderiv ℝ γ 0 1 = v`.
- **Finding:** match.
- **Justification:** `frontier Ω` is the smooth boundary torus (CDG-1). On a smooth embedded surface, a vector at x is
  the velocity of a smooth curve lying in the surface if and only if it lies in the tangent plane, that is, v · n̂ = 0.
  In one direction, a tangent vector is the velocity of a chart curve. In the other, differentiating the defining
  function along γ gives v · n̂ = 0.

### CDG-5 Pressure with nested level sets that foliate T

- **Conjecture:** "that has a pressure possessing nested level sets which foliate T" (and an axis: "away from the 'magnetic axis'").
- **Formal:** :219 `NestedPressureTori Ω Γ P`, with :215 `Γ := roundAxis (N * L)`; :199–203:
  `Γ ⊆ interior Ω ∧ {x | x ∈ Ω ∧ fderiv ℝ P x = 0} = Γ ∧ (∀ p, (pressureLevel Ω P p).Nonempty → IsRegularLevel Ω P p → IsEmbeddedTorus (pressureLevel Ω P p)) ∧ (∀ x ∈ Ω \ Γ, IsRegularLevel Ω P (P x)) ∧ IsPressureFoliation Ω Γ P`;
  :160–167 `IsPressureFoliation`: a smooth embedding X : (0,1] × T² → ℝ³ with injective derivative and `Set.range X = Ω \ Γ`,
  `∀ r, ∃ p, IsRegularLevel Ω P p ∧ Set.range (fun θ => X (r, θ)) = pressureLevel Ω P p`, and the slice at r = 1 is `frontier Ω`;
  :127–128 `roundAxis R` = the circle of radius R in the plane x₂ = 0; :142–149 `IsEmbeddedTorus`, `pressureLevel`, `IsRegularLevel`.
- **Finding:** match (formal STRONGER, harmless: it fixes the axis as a planar round circle and states the foliation explicitly, with the boundary as the outermost leaf).
- **Justification:** Every point of Ω \ Γ lies on a leaf X({r} × T²). Each leaf is a whole level set of P in Ω, it is
  regular (dP ≠ 0 at every point), and it is a smoothly embedded torus. So the level sets foliate Ω \ Γ, and Γ is the
  degenerate central leaf (the axis). Since N ≥ 1 and L > 0, Γ is a genuine circle inside the interior. The leaves are
  nested. X restricted to [ε, 1] × T² has compact image, so points near Γ have small r. Hence
  X((0, r) × T²) ∪ Γ is connected and disjoint from the leaf S_r, while X((r, 1] × T²) is connected and touches
  ∂Ω, which borders the connected exterior. So for r < r′ the leaf S_r bounds a region inside the region bounded by
  S_r′, and every such region contains Γ. Γ is itself one level set: dP = 0 along the connected curve Γ, so P is constant
  there, and any x ∈ Ω \ Γ with that value would put Γ inside x's leaf, which is disjoint from Γ. This is what "nested
  level sets which foliate T" means.

### CDG-6 Non-vanishing away from the magnetic axis

- **Conjecture:** "non-vanishing (away from the 'magnetic axis')".
- **Formal:** :220 `(∀ x ∈ Ω, B x = 0 ↔ x ∈ Γ) -- (ii) Magnetic zero set is exactly the axis.`
- **Finding:** match.
- **Justification:** The formal statement gives B(x) ≠ 0 at every x ∈ Ω \ Γ, boundary included, which is the
  conjecture's requirement once Γ is identified with the "magnetic axis". That identification is the natural one. Γ is
  the degenerate leaf of the nested family, and B is tangent to every leaf: dotting the MHS equation with B gives
  B · ∇P = 0. B also vanishes on Γ. CDG's parenthetical, with the term in scare quotes, explicitly exempts the axis from
  the non-vanishing requirement, so vanishing there is allowed by the text. A physical reading in which the "magnetic
  axis" must be a field line with B ≠ 0 would not turn this clause into a gap: the conjecture's hypothesis is
  non-vanishing *away from* the axis, and the formal object meets that. (Reading note R2 below.)

### CDG-7 Non-isolation, "aside from trivial rescaling or translation"

- **Conjecture:** "non-isolated"; "By an isolated stationary state, we mean that, in some suitably topology, there are no
  nearby steady states aside from those which correspond to a trivial rescaling or translation of the original." Also
  Grad, as quoted on p. 8: "there are no families of solutions depending smoothly on a parameter".
- **Formal:** :238–239 `(∀ k : ℕ, 3 ≤ k → ModuliCurve (.finite k) (Set.Icc a b) (family N)) ∧ ModuliCurve .smooth (Set.Icc a b) (family N)`;
  :181–185 `ModuliCurve`: each member is a configuration, `f λ := moduliClass r ⟨c λ, _⟩`, `Continuous f ∧ Function.Injective f ∧ ∀ λ, λ.val ∈ interior I → ¬ IsOpen {f λ}`;
  :94–99 `ModuliEquivalent`: `(X,b,p) ~ (s•O(X∘Φ)+c, κ•O(b∘Φ), κ²·p∘Φ + c₀)` with `0 < s`, `κ ≠ 0`, `O : Vec ≃ₗᵢ[ℝ] Vec`, `c`, `c₀`, and `Φ` a reparametrization (:85–91);
  :101–104 `ModuliSpace := Quot (ModuliEquivalent r)` with the coinduced topology; :75–82 the configuration topology is induced by the jets
  `iteratedFDerivWithin ℝ j (periodicLift f) cylinder` (uniform on `fundamentalCylinder`) for every admissible order j: C^k for finite k, every finite order for `.smooth`;
  :236 `SmoothFamily (Set.Icc a b) (family N)` (:172–177, jointly C^∞ in (λ, x) on an open neighbourhood of the interval); :237 every member satisfies `Equilibrium L N`.
- **Finding:** formal STRONGER (harmless).
- **Justification:**
  1. *Nearby, in a suitable topology.* For interior λ, continuity and injectivity of f give classes f(λ′) ≠ f(λ) with
     f(λ′) → f(λ) in the quotient of the C^k topology, for every k ≥ 3 and for C^∞. That is exactly "there are nearby
     steady states". The `¬ IsOpen {f λ}` clause is then automatic, but stated. `SmoothFamily` also makes the
     representatives themselves converge in every C^k on the fundamental cylinder. The topology is one of CDG's
     "suitable" ones, at several regularities at once.
  2. *Steady states.* The nearby objects are not just any configurations. Each is a full `Equilibrium`: MHS, nested tori,
     non-vanishing off the axis, exact C_N symmetry. That is more than "steady states".
  3. *Not trivial rescalings or translations.* The quotient identifies more than CDG's trivial set. Besides spatial
     scaling s and translation c, it also mods out every orthogonal map O (rotations and reflections), the field-amplitude
     scaling κ including the sign flip, with the matching κ² pressure scaling, pressure shifts c₀, and reparametrizations
     Φ of the reference domain, so that relabelling one physical equilibrium is not counted as a family. I checked that
     this group really sends MHS equilibria to MHS equilibria: curl and cross each pick up det O and a factor s⁻¹, so
     both sides of (1.22) scale by κ²/s, consistently. Distinct classes in this coarser quotient are a fortiori not
     related by a rescaling or translation. `Quot` uses the equivalence closure, which only coarsens further, so
     injectivity into it is stronger still.
  4. *Domain.* The family's domains Ω_λ may vary with λ, and the statement does not say they are fixed. I read CDG's
     "nearby steady states" as ranging over equilibria on nearby domains, not on the fixed T. The trivial operations they
     exempt, "rescaling or translation *of the original*", are motions of the whole configuration in ℝ³, and those change
     the domain. Grad's "families of solutions depending smoothly on a parameter", as CDG quote him, does not fix the
     boundary. CDG's own flexibility theorems in the same paper (1.3/1.5) produce steady states "on nearby domains". And
     CDP's gloss on the same qualifier names "rotating or applying a scaling to the example", both of which move the
     domain. (Reading note R1 below records the alternative fixed-domain reading.)

### CDG-8 Conclusion: plane-reflection, axial or helical symmetry

- **Conjecture:** "has either plane-reflection, axial or helical symmetry." p. 8: Grad's "exactly four known symmetries …
  two-dimensional, axial, helical and reflection symmetries".
- **Formal:** :221 `ExactCyclicSymmetry N Ω B P`; :206–208:
  `∀ (O : Vec ≃ₗᵢ[ℝ] Vec) (c : Vec), SignedStabilizes Ω B P O c ↔ ∃ j : ℕ, j < N ∧ ∀ x, O x + c = rotation (2 * Real.pi * j / N) x`;
  :134–138 `SignedStabilizes Ω B P O c := let g := fun x => O x + c; g '' Ω = Ω ∧ (∀ x ∈ Ω, P (g x) = P x) ∧ ∃ σ, (σ = 1 ∨ σ = -1) ∧ ∀ x ∈ Ω, B (g x) = σ • O (B x)`;
  :129–131 `rotation θ` is rotation about the x₂-axis.
- **Finding:** formal STRONGER (harmless).
- **Justification:** The formal clause says that the isometries of ℝ³ preserving the equilibrium, meaning the domain, the
  pressure, and B up to a global sign, are exactly the N rotations by 2πj/N about the x₂-axis. Every proper and improper
  O is tested (LinearIsometryEquiv is all of O(3)). That excludes each named symmetry:
  - *Axial:* a continuous rotation group preserving the equilibrium would give infinitely many stabilizing isometries.
    There are exactly N, all distinct.
  - *Helical:* a one-parameter screw-motion group has infinitely many elements, which is excluded as above. A screw with
    non-zero pitch cannot preserve a compact Ω anyway.
  - *Plane reflection:* a reflection g(x) = Rx + c with det R = −1 is not one of the proper rotations, so it is not a
    signed stabilizer. Both transformation laws for B are tested, B(gx) = +R B(x) (polar) and B(gx) = −R B(x) (axial),
    so the conclusion holds however the reflection symmetry of a magnetic field is meant to act. Both laws send MHS
    solutions to MHS solutions, since the equations are quadratic in B and det² = 1.
  - (*Two-dimensional:* translations are isometries with O = id, c ≠ 0, which are excluded too.)
  Requiring P∘g = P exactly, rather than up to an additive constant, and B∘g = ±O B, rather than up to a scale, loses
  nothing. g preserves the compact Ω, so max P is preserved and forces the constant to 0, and g preserves volume, so
  ∫|B|² is preserved and forces |κ| = 1. The exact C_N symmetry the object does have is a discrete N-fold rotation. It is
  not "axial symmetry" (continuous), and Grad's list does not include it. (Reading note R3 on the reading of "symmetry".)

### CDG overall

Every clause is matched or strengthened: the domain (toroidal disjunct), smoothness, the equations, the boundary
condition, nested foliating pressure, non-vanishing off the axis, non-isolation modulo trivial motions, and the exclusion
of reflection, axial and helical symmetry. No WEAKER clause and no missing clause. The formal statement adds hypotheses
on the object (the round planar axis Γ = roundAxis(NL), B = 0 on Γ, exact C_N symmetry, the outermost leaf = ∂Ω,
membership in a jointly smooth family). Each one is an additional property of the counterexample, so each is harmless.

**Reading for CDG Conjecture 1: CERTIFIED** (all clauses matched or formal stronger). The verdict depends on reading R1
(non-isolation over nearby domains), which I hold to be the textually correct one.

---

## (b) Cardona–Duignan–Perrella, Conjecture 2.5 (arXiv 2312.14368v2, p. 7)

> **Conjecture 2.5.** Let M ⊂ R³ be a toroidal domain. Suppose there exists an MHD equilibrium (X, p) on M where p has
> toroidally nested level sets. Then, the equilibrium is axisymmetric.

The definitions it uses: (1.1), p. 1, "curl X × X = ∇p, div X = 0" on an oriented Riemannian 3-manifold, here ℝ³ with the
Euclidean metric ("the conjecture is truly one about Euclidean space", §7). p. 2: "a solid torus M embedded in R³ (which
we call a toroidal domain)". **Definition 2.1** (p. 6): "Define a solid toroidal domain M as a regular domain in R³
diffeomorphic to D² × S¹ … If M is a solid toroidal domain and γ ⊂ int M is a 1-dimensional compact embedded submanifold,
then a function p ∈ C^∞(M) is said to have toroidally nested level sets with axis γ if each level set S of p is either
(i) a regular level set diffeomorphic to S¹ × S¹, or (ii) equal to γ, and moreover, for any two regular level sets S1, S2
of p, either R_S1 ⊂ R_S2 or R_S2 ⊂ R_S1. Lastly, for any regular level set S of p, γ ⊂ int R_S where γ is the unique
non-regular level set of p." Preamble (p. 6): "p ∈ C^∞(M) be constant on the boundary". **Definition 2.3** (p. 7): "an
MHD equilibrium (X, p) on a toroidal domain M is axisymmetric if there exists an infinitesimal generator R of rotation
about some axis in R³ such that R is tangent to ∂M (so that the rotation preserves M) and the induced vector field K on M
is a Killing symmetry of X and p: L_K X = 0, L_K p = 0."

### CDP-1 Domain

- **Conjecture:** "M ⊂ R³ be a toroidal domain" = "a regular domain in R³ diffeomorphic to D² × S¹".
- **Formal:** as CDG-1 (:214, :216, :55–57, :17–19).
- **Finding:** match.
- **Justification:** As in CDG-1, Ω is the image of a smooth embedding of the compact manifold D² × S¹ into ℝ³, with
  injective derivative up to the boundary. Ω is therefore a compact, properly embedded codimension-0 submanifold with
  boundary (a regular domain), diffeomorphic to D² × S¹.

### CDP-2 Smoothness of (X, p)

- **Conjecture:** "p ∈ C^∞(M)"; X "a vector field" on M (smooth, in the paper's smooth-manifold setting).
- **Formal:** :216–217 as CDG-2.
- **Finding:** match.
- **Justification:** C^∞ on an open neighbourhood of Ω implies C^∞ on the manifold with boundary M. The converse also
  holds by Seeley extension, so the two are equivalent.

### CDP-3 MHD equilibrium equations

- **Conjecture:** (1.1) "curl X × X = ∇p, div X = 0", Euclidean metric.
- **Formal:** :194–195 `IsMHS`, first conjunct, with the calculus at :109–119.
- **Finding:** match.
- **Justification:** B × curl B + ∇P = 0 is the same as curl B × B = ∇P, which is (1.1) with X = B and p = P. The same
  sign convention is used. The component check is in CDG-3.

### CDP-4 Boundary tangency (not in CDP's statement)

- **Conjecture:** (1.1) states no boundary condition, and Conjecture 2.5 adds none.
- **Formal:** :196 `∀ x ∈ frontier Ω, TangentTo (frontier Ω) x (B x)`.
- **Finding:** added hypothesis on the object, harmless (formal STRONGER).
- **Justification:** The constructed object satisfies more than CDP asks. An extra property of a counterexample never
  stops it from refuting a universal statement.

### CDP-5 Toroidally nested level sets with axis γ

- **Conjecture:** Definition 2.1 (i)/(ii), the nesting R_S1 ⊂ R_S2 or the reverse, γ ⊂ int R_S, γ the unique non-regular
  level set, γ ⊂ int M a compact embedded 1-submanifold, and p constant on ∂M.
- **Formal:** :219 `NestedPressureTori Ω Γ P` (:199–203) with `IsPressureFoliation` (:160–167), `Γ = roundAxis (N * L)` (:215, :127–128).
- **Finding:** match (formal STRONGER, harmless).
- **Justification:**
  - *γ:* Γ is a round circle of radius NL > 0, a compact embedded 1-submanifold, and `Γ ⊆ interior Ω` is stated.
  - *(i)/(ii):* every non-empty level set is either Γ or a whole foliation leaf. A level through x ∉ Γ equals x's leaf,
    since by :165–166 each leaf is an entire level set. Γ is the level set of the constant value P|Γ, by the argument in
    CDG-5. Leaves are regular, with dP ≠ 0 at every point (`IsRegularLevel`, :148–149), and they are embedded tori,
    being slices of an embedding of (0,1] × T². This is restated by the `IsEmbeddedTorus` conjunct (:201–202).
  - *Unique non-regular level:* the critical set in Ω is exactly Γ (:200).
  - *Nesting and γ ⊂ int R_S:* shown in CDG-5. R_{S_r} is the closure of X((0, r) × T²) ∪ Γ, so the R_S are increasing
    in r and all contain Γ in their interior.
  - *p constant on ∂M:* the leaf at r = 1 equals `frontier Ω` (:167) and is an entire level set.
  The formal statement fixes the shape of the axis and states the foliation explicitly, which is more than Definition 2.1 asks.

### CDP-6 Conclusion: axisymmetric

- **Conjecture:** Definition 2.3. There is a rotation generator R about some axis, tangent to ∂M, whose flow K satisfies
  L_K X = 0 and L_K p = 0.
- **Formal:** :221 `ExactCyclicSymmetry N Ω B P` (:206–208, :134–138).
- **Finding:** formal STRONGER (harmless).
- **Justification:** Suppose the formal object were axisymmetric in CDP's sense. Let g_t(x) = O_t x + c_t be the rotation
  flow of R. R is tangent to ∂M and M is compact, so g_t(Ω) = Ω. L_K p = 0 gives P∘g_t = P. L_K X = 0 means X is
  invariant under the push-forward, (g_t)_* X = X, that is, X(g_t x) = O_t X(x). So every g_t is a `SignedStabilizes`
  with σ = 1. A non-zero rotation generator gives uncountably many distinct g_t, but ExactCyclicSymmetry allows exactly
  N. So the formal object is not axisymmetric. The formal clause excludes far more: every isometry outside C_N, under
  either sign law for B. CDP's Remark 2.4 (L_K X = 0 ⟺ L_K p = 0 for nested p) is not needed for this direction.

### CDP-7 Clauses the formal adds that CDP does not have

- **Formal:** non-isolation (:238–239), non-vanishing of B off Γ (:220), membership in a smooth family (:236), exact C_N symmetry.
- **Finding:** added hypotheses on the object, harmless.
- **Justification:** Conjecture 2.5 has no non-isolation or non-vanishing qualifier. CDP discuss non-isolation only as
  Grad's possible escape clause (p. 5). A single equilibrium with the CDP-1 to CDP-5 properties that is not axisymmetric
  refutes it, and the formal theorem supplies one for each N ≥ N₀ and each λ ∈ [a, b].

### CDP overall

Every clause of Conjecture 2.5 is matched or strengthened. No WEAKER clause and no missing clause.

**Reading for Cardona–Duignan–Perrella Conjecture 2.5: CERTIFIED.** This verdict does not depend on R1, because 2.5 has no
non-isolation clause.

---

## Reading notes: points I decided, with the alternative named

- **R1 (CDG-7, fixed vs varying domain).** I read "no nearby steady states aside from … a trivial rescaling or
  translation of the original" as ranging over equilibria on nearby domains. Reasons: (i) "rescaling or translation of
  the original" are rigid motions and similarities of the whole configuration in ℝ³, and they move the domain; (ii) Grad's
  "families of solutions depending smoothly on a parameter" does not fix the boundary; (iii) CDG's own flexibility
  results in the same paper build steady states on nearby domains; (iv) CDP's gloss of the same qualifier names rotating
  or scaling the example. *Alternative:* if the conjecture is read as requiring nearby equilibria on the same domain T
  (trivial = amplitude rescaling, or translation along a periodic cylinder), the formal statement does not assert that the
  domain Ω_λ is fixed. It neither asserts nor excludes it. Under that reading CDG-7 would be **formal WEAKER**. I reject
  that reading, but it is the one place where a second reader could disagree with me on the text. It does not affect
  Cardona 2.5.
- **R2 (CDG-6, "magnetic axis" with B = 0 on it).** In the formal object, B vanishes exactly on Γ. I identify Γ, the
  degenerate central leaf of the pressure foliation, with CDG's "magnetic axis", and CDG's parenthetical exempts the axis
  from non-vanishing. Physical equilibria usually have B ≠ 0 on the axis, but the conjecture's text does not require it.
  Decided: match.
- **R3 (CDG-8, the meaning of "symmetry").** I read "plane-reflection, axial or helical symmetry" as invariance of the
  equilibrium (domain, pressure, field) under a Euclidean isometry or a continuous group of them. That is how CDG
  introduce Grad's list ("two-dimensional, axial, helical and reflection symmetries"), and how CDP paraphrase it
  ("axisymmetry or a reflection symmetry"). Under that reading the formal clause is stronger, for both sign laws of B.
  *Alternative:* ExactCyclicSymmetry says nothing about non-isometric generalized symmetries (e.g. quasi-symmetry or
  "quasi-helical" symmetry in a torus). If "helical symmetry" were read that way, the formal clause would not exclude it.
  Nothing in CDG's text supports that reading, so I decided: stronger.

## Undecided

Nothing is left undecided on the text. The only reading-dependent point that would turn a clause WEAKER is R1, and only
for CDG Conjecture 1. I record it so the second reader can confirm or contest it. Not assessed here, because they are
outside G-FID: the proofs (`sorry` in Showcase.lean; `Showcase_WithProofs.lean`), the package's `Comparator/` checks,
and whether the formal theorem builds.
