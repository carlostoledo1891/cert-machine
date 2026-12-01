# G-FID — statement fidelity, reader 2

- **Reader:** reader 2 of two, a Claude agent (Claude Code subagent, model Opus 5.5), blind to reader 1, to PREREG.md §2
  commentary, to notes/ and to GitHub issues. Of PREREG.md I read only the G-FID row (line 190); the `grep G-FID` that
  located it also printed the one-line fragments at lines 16, 23 and 29 that name the row.
- **Date:** 2026-12-01 01:12 UTC (`date -u` at start: Tue Dec 1 01:12:45 UTC 2026).
- **Formal statement:** `Showcase.lean` of lukasliehr/Grad-Conjecture, clone `~/Projects/grad-scout/Grad-Conjecture`,
  `git rev-parse HEAD` = `1b2d0c1e8e06fbabd1c388f2c87238215c8bb0f7` (2026-09-22, "Link to arXiv instead of storing the
  paper PDF"), working tree clean; `Showcase.lean` sha256 `445961d69bd648bc9abf1840a2789c1214fae04e8414b306f28d8543e9cdbb34`
  (242 lines). Toolchain `leanprover/lean4:v4.33.1`.
- **Mathlib rev (lake-manifest.json):** `0df444a360eaa60ab8c11dca51a86af692955474`. No local `.lake`; definitions read on
  GitHub at that rev:
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Analysis/Calculus/ContDiff/Defs.lean (`ContDiffOn` l.472, `ContDiff` l.1068)
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Analysis/Calculus/ContDiff/FTaylorSeries.lean (`ℕ∞ω` / `ω` / `∞` scoped notations l.116–120; `iteratedFDerivWithin` l.398)
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Analysis/Calculus/FDeriv/Defs.lean (`fderivWithin` l.149, `fderiv` l.158: junk value 0 when not differentiable)
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Analysis/Calculus/FDeriv/Basic.lean
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Topology/Defs/Induced.lean (`IsInducing` l.132, `IsEmbedding` l.147, `induced` l.64, `coinduced` l.85)
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Topology/Defs/Basic.lean (`interior` l.122, `frontier` l.130)
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Topology/Instances/AddCircle/Defs.lean (`AddCircle` l.193)
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Topology/UniformSpace/UniformConvergenceTopology.lean (`UniformFun` l.148, `UniformFun.ofFun` l.176)
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Analysis/InnerProductSpace/PiL2.lean (`EuclideanSpace` l.113 = `PiLp 2`)
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Analysis/Normed/Operator/LinearIsometry.lean (`LinearIsometryEquiv` l.416: linear equivalence preserving the norm, so all of O(3), proper and improper)
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Analysis/Normed/Lp/WithLp.lean
  - https://raw.githubusercontent.com/leanprover-community/mathlib4/0df444a360eaa60ab8c11dca51a86af692955474/Mathlib/Topology/Order.lean
- **Conjectures (local copies, hashes checked):**
  - (a) Constantin–Drivas–Ginsberg, arXiv 2007.09103v2, https://arxiv.org/abs/2007.09103v2 (pdf https://arxiv.org/pdf/2007.09103v2);
    local `~/Projects/grad-scout/papers/cdg-2007.09103v2.pdf`, sha256 `62047a90e18f2390d6cd1d0d6b87d75fbb380e7b008d87d8f4eeb463b1bb8fc2`. Conjecture 1, p. 8, with the MHS system (1.22)–(1.23) and the "isolated" gloss that follows it.
  - (b) Cardona–Duignan–Perrella, arXiv 2312.14368v2, https://arxiv.org/abs/2312.14368v2 (pdf https://arxiv.org/pdf/2312.14368v2);
    local `~/Projects/grad-scout/papers/cdp-2312.14368v2.pdf`, sha256 `c6716ca42aec11841e556eb638d4af771cf027fbb28bc5a81a152b97424aa1d8`. Conjecture 2.5, §2, with Definitions 2.1, 2.3, Proposition 2.2 and equations (1.1)–(1.2).

## 0. How the comparison is oriented

`Showcase.lean` does not formalise either conjecture; it states the existence of a counterexample
(`equilibria_with_exact_cyclic_symmetry`, l.232–240, `sorry` in this file — the proof lives elsewhere and is G-LEAN's
business, not this row's). Fidelity therefore means: **the witness the theorem produces satisfies every hypothesis of the
conjecture and violates its conclusion.** In that orientation, "formal STRONGER (harmless)" = the formal statement
promises more about the witness than the conjecture needs (an extra or sharper property of the witness, a larger
equivalence to be non-isolated modulo, a larger set of symmetries excluded); "formal WEAKER (a gap)" = the witness as
formally specified could fail a hypothesis of the conjecture or could still satisfy its conclusion.

What the theorem gives: for every `L > 0` there are `0 < a < b < 1/2`, `N₀ ≥ 1` and `family`, such that for every
`N ≥ N₀` the curve `λ ∈ [a,b] ↦ family N λ` is a `SmoothFamily` (l.236), every member is an `Equilibrium L N`
(l.237), and it is a `ModuliCurve` for every `.finite k`, `k ≥ 3`, and for `.smooth` (l.238–239). Since `a < b` and
`N₀ ≤ N₀`, a witness exists; any `λ` in the open interval `(a,b)` is the counterexample point.

Definitions used, by line: `Vec`/`ReferenceDomain` l.15–20; `periodicLift` l.29–31; `Regularity` l.33–42;
`HasLocalExtensions` l.45–49; `HasRegularity` l.51–53; `IsEmbeddingOfRegularity` l.55–57; `Representative` l.65–68;
`IsConfiguration` l.70–73; `jets` l.75–79; `configurationTopology` l.80–82; `HasRegularLocalLifts` l.85–89;
`IsReparametrization` l.90–91; `ModuliEquivalent` l.94–99; `ModuliSpace`/`moduliClass`/`moduliTopology` l.101–104;
`gradient`/`cross`/`curl`/`divergence` l.110–119; `SmoothNear` l.121–123; `TangentTo` l.124–125; `roundAxis` l.127–128;
`rotation` l.129–131; `SignedStabilizes` l.134–138; `IsEmbeddedTorus` l.142–145; `pressureLevel`/`IsRegularLevel`
l.146–149; `IsPressureFoliation` l.160–167; `SmoothFamily` l.172–177; `ModuliCurve` l.181–185; `IsMHS` l.194–196;
`NestedPressureTori` l.199–203; `ExactCyclicSymmetry` l.206–208; `Equilibrium` l.213–221; `same_moduli_class_iff`
l.224–226 (a stated lemma, not used by the main statement's meaning).

General Mathlib points checked: `open scoped ContDiff` makes `∞` = `((⊤ : ℕ∞) : WithTop ℕ∞)`, i.e. C^∞ (not analytic
`ω`), so `ContDiffOn ℝ ∞` and `Regularity.smooth.order = ∞` are ordinary smoothness. `fderiv`/`fderivWithin` return 0
when the function is not differentiable; every place the statement uses them the function is smooth on a neighbourhood
(`SmoothNear`, `ContDiff ℝ ∞`) or is within-differentiated on a closed convex set with non-empty interior (`cylinder`,
`foliationCylinder`), where within-derivatives are unique — so no junk-value loophole. `Topology.IsEmbedding` = inducing
+ injective.

## 1. CDG Conjecture 1 (arXiv 2007.09103v2)

Text (p. 8): "Any non-isolated and non-vanishing (away from the "magnetic axis") smooth unforced MHS equilibrium on a
(topologically toroidal or cylindrical) domain T ⊂ R³ that has a pressure possessing nested level sets which foliate T
has either plane-reflection, axial or helical symmetry. By an isolated stationary state, we mean that, in some suitably
topology, there are no nearby steady states aside from those which correspond to a trivial rescaling or translation of
the original." The MHS system it refers to is (1.22)–(1.23): "ω0 × u0 = ∇P0, ∇·u0 = 0 in T0, u0·n̂ = 0 on ∂T0", with
T0 "a domain with smooth boundary", "(or, equivalently, the three-dimensional steady Magnetohydrostatic equations)".

| # | Clause | Conjecture text | Formal text (Showcase.lean) | Finding |
|---|---|---|---|---|
| C1 | Setting / domain | "on a (topologically toroidal or cylindrical) domain T ⊂ R³"; T0 "a domain with smooth boundary" | `Ω := Set.range c.position` (l.214); `IsConfiguration .smooth c` (l.216) ⇒ `IsEmbeddingOfRegularity .smooth c.position` (l.55–57, l.71): C^∞ up to the boundary, topological embedding of `ClosedDisk × PeriodicCircle` (l.18–19), injective derivative at every point of the closed `cylinder` (l.57); `Vec = EuclideanSpace ℝ (Fin 3)` (l.15) | match (formal STRONGER, harmless) |
| C2 | Smoothness | "smooth" | `IsConfiguration .smooth c` (l.216); `SmoothNear Ω B ∧ SmoothNear Ω P` (l.217): C^∞ on an open set containing Ω (l.121–123) | match (STRONGER: smooth up to and across the boundary) |
| C3 | Equilibrium equations | "unforced MHS equilibrium"; (1.22) ω×u = ∇P, ∇·u = 0 | `IsMHS`: `∀ x ∈ interior Ω, cross (B x) (curl B x) + gradient P x = 0 ∧ divergence B x = 0` (l.195); `cross`, `curl`, `divergence`, `gradient` l.110–119 | match |
| C4 | Boundary condition | (1.23) "u0·n̂ = 0 on ∂T0" | `∀ x ∈ frontier Ω, TangentTo (frontier Ω) x (B x)` (l.196; `TangentTo` l.124–125) | match |
| C5 | Nested pressure level sets foliating T | "has a pressure possessing nested level sets which foliate T" | `NestedPressureTori Ω Γ P` (l.199–203) incl. `IsPressureFoliation` (l.160–167), with `Γ := roundAxis (N * L)` (l.215) | match (formal STRONGER: smooth foliation by regular tori, critical set exactly the axis) |
| C6 | "Magnetic axis" | "(away from the "magnetic axis")" — undefined in CDG | `Γ` = round circle radius `N·L > 0` in the plane `x 2 = 0` (l.127–128, l.215), `Γ ⊆ interior Ω` and `Γ` = the whole critical set of `P` in Ω (l.200) | match (Γ is the degenerate innermost pressure level, which is what the axis is in the nested picture) |
| C7 | Non-vanishing | "non-vanishing (away from the "magnetic axis")" | `(∀ x ∈ Ω, B x = 0 ↔ x ∈ Γ)` (l.220) | match (formal says more: B also vanishes on Γ — permitted, see justification) |
| C8 | Symmetry (conclusion to be violated) | "has either plane-reflection, axial or helical symmetry" | `ExactCyclicSymmetry N Ω B P` (l.206–208, l.221) with `SignedStabilizes` (l.134–138): the full signed Euclidean stabiliser of (Ω, B, P) is exactly the N rotations by 2πj/N about the x₂-axis | match / formal STRONGER (excludes every Euclidean symmetry but the N rotations) |
| C9 | Non-isolation | "non-isolated"; "in some suitably topology, there are no nearby steady states aside from those which correspond to a trivial rescaling or translation" | `SmoothFamily` (l.172–177, l.236) + `∀ λ, Equilibrium L N (family N λ)` (l.237) + `ModuliCurve` for C^k, k ≥ 3, and C^∞ (l.181–185, l.238–239) over `ModuliSpace` = configurations / `ModuliEquivalent` (l.94–104) | match / formal STRONGER (larger trivial group, strong topology) |
| C10 | Anything else | "equilibrium" is a single state on a given T; no further clause | — | no missing clause found |

### Justifications

**C1 (domain).** The witness's domain is the image of a C^∞ map of the closed solid torus D̄² × (ℝ/2πℤ) which is a
topological embedding and whose derivative (taken within the closed cylinder, where it is unique and equals the
derivative of the smooth local extension of `HasLocalExtensions`) is injective at every point, boundary included. A
smooth injective immersion of a compact 3-manifold with boundary into ℝ³ that is a homeomorphism onto its image is a
diffeomorphism onto a compact regular domain with smooth boundary ∂Ω = image of ∂D̄² × S¹, and `frontier Ω` is that
image. So Ω is a solid torus with smooth boundary: topologically (indeed smoothly) toroidal, which is one branch of
CDG's "toroidal or cylindrical". Choosing one branch of a disjunction in a hypothesis is what a counterexample does.
"Domain" as an open set versus its closure is immaterial: the equations are imposed on `interior Ω` and the boundary
condition on `frontier Ω`.

**C2 (smoothness).** `.smooth` has order `∞` = `(⊤ : ℕ∞)` under `open scoped ContDiff` (FTaylorSeries.lean l.120),
i.e. C^∞; the configuration's three entries are C^∞ on the closed reference domain through periodic lifts, and B, P are
C^∞ on an open neighbourhood of Ω (`SmoothNear`). CDG's "smooth" is met and exceeded (no boundary loss of regularity).

**C3 (equations).** `cross` (l.112–113) is the standard cross product; `curl B x` (l.114–117) has components
(∂₁B₂−∂₂B₁, ∂₂B₀−∂₀B₂, ∂₀B₁−∂₁B₀), the standard curl, with `fderiv ℝ B x (basisVector i)` = ∂ᵢB and `basisVector i`
the i-th standard unit vector (l.109); `divergence` = Σ ∂ᵢBᵢ; `gradient` = (∂ᵢP). So the formal equation is
B × (∇×B) + ∇P = 0, i.e. (∇×B) × B = ∇P, together with ∇·B = 0. CDG's (1.22) with u0 = B, ω0 = ∇×B, P0 = P is
exactly (∇×B) × B = ∇P, ∇·B = 0 — same sign convention, same pressure. No forcing term: "unforced" is matched. The
equation is imposed on `interior Ω`; since B, P are C^∞ near Ω and Ω is the closure of its interior, it holds on Ω.

**C4 (boundary).** `TangentTo S x v` asks for a C^∞ curve in S through x with velocity v. Because `frontier Ω` is a
smooth embedded surface (C1), the set of such velocities at x is exactly T_x∂Ω, so the clause is B(x)·n̂(x) = 0 on
∂Ω — CDG's (1.23). (Conjecture 1 says "MHS equilibrium on a … domain", which I read as the boundary-value problem
(1.22)–(1.23) just stated; if one did not read (1.23) into the conjecture, the formal clause would be an extra property
of the witness, harmless either way.)

**C5 (nested level sets foliating T).** `NestedPressureTori` (l.199–203) gives: Γ ⊆ interior Ω; the critical set of P in
Ω is exactly Γ; every non-empty regular level is a smoothly embedded torus (`IsEmbeddedTorus`, l.142–145); every point
of Ω∖Γ lies on a regular level; and `IsPressureFoliation`: a smooth embedding X of (0,1] × T² onto Ω∖Γ whose every
slice {r}×T² is an *entire* regular level `pressureLevel Ω P p` and whose slice r = 1 is `frontier Ω`. Nestedness
follows: distinct slices are distinct whole levels, so r ↦ p(r) is continuous and injective, hence strictly monotone;
P is constant on the connected critical curve Γ with a value outside p((0,1]); a sub-level set {P ≤ p(r)} (or ≥) is
compact, and cannot equal X((0,r]×T²) (not compact), so it is Γ ∪ X((0,r]×T²) — the tori are nested around Γ and fill
Ω∖Γ. Cleaner still, the hypotheses of Cardona–Duignan–Perrella Proposition 2.2 hold verbatim (P constant on ∂Ω because
slice 1 is a level set; critical set = Γ a connected embedded circle in int Ω), so P has toroidally nested level sets
with axis Γ in their Definition 2.1 sense. CDG leave "nested" and "foliate" informal; the formal clause is a precise,
strong version of it.

**C6 (magnetic axis).** CDG put "magnetic axis" in quotes and do not define it. In the nested-surface picture it is the
degenerate innermost level of the pressure, around which the tori close up. The formal Γ is exactly that: the whole
critical set of P, a single circle in the interior, equal to the unique non-regular level set (a non-regular level
contains a point of Γ, hence all of Γ since P|Γ is constant, and contains no point of Ω∖Γ since every such point lies on
a regular level). Γ being a *round* circle centred on the symmetry axis is extra specificity of the witness. I count
this as match.

**C7 (non-vanishing).** l.220 gives B ≠ 0 at every point of Ω∖Γ, which is the clause. It also forces B = 0 on Γ. CDG's
wording ("non-vanishing (away from the magnetic axis)") deliberately places no requirement on the axis, so a witness
whose field vanishes there satisfies the clause literally. Physically, a tokamak-like equilibrium usually has B ≠ 0 on
its axis (the axis is then a closed field line); a reader who insisted that "magnetic axis" must be a field line of B
would object to B|Γ = 0, but that requirement is not in CDG's text. Finding: match; recorded as a reading choice
(R2 below), not a gap.

**C8 (symmetry).** The conclusion to be violated is "has plane-reflection, axial or helical symmetry". The formal
clause quantifies over every `O : Vec ≃ₗᵢ[ℝ] Vec` (all of O(3), improper included) and every translation `c`, i.e.
every Euclidean isometry g(x) = Ox + c, and declares that g preserves Ω and P and maps B by B(gx) = σ·O B(x) with one
global sign σ = ±1 **iff** g is one of the N rotations by 2πj/N about the x₂-axis (`rotation`, l.129–131; c = 0 forced
by the "∀ x" equality). The two signs cover both conventions for how a field transforms under an isometry: σ = +1 is
the push-forward g_*B, σ = −1 its negative, so the pseudo-vector rule under reflections (B ↦ det(O)·O B) and
"stellarator symmetry" (rotation by π about a horizontal axis with B(gx) = −O B(x)) are both tested. Consequences:
(i) **plane reflection** about any plane: an improper isometry, not among the N proper rotations ⇒ excluded with
either sign; (ii) **axial symmetry** about any line: invariance under the whole rotation group about that line gives
infinitely many stabilising isometries, but only N exist ⇒ excluded (also: the identity component of a continuous
symmetry has σ = +1 by continuity, still among infinitely many); (iii) **helical symmetry** (a one-parameter screw
group): infinitely many isometries ⇒ excluded; for a compact Ω a non-zero-pitch screw cannot even preserve Ω.
(Grad's fourth exception, "two-dimensional"/translation symmetry, is also excluded.) The formal therefore excludes
strictly more than CDG's list: STRONGER, harmless. Two reading points, neither a gap in my judgment: the formal tests
symmetries of the *triple* (Ω, B, P) jointly, which is the natural reading of "the equilibrium has … symmetry" (R1);
and the witness *does* have the discrete N-fold rotational symmetry, which is not one of CDG's three listed symmetries
(R3).

**C9 (non-isolation).** CDG: isolated = "in some suitable topology, no nearby steady states aside from trivial rescaling
or translation"; a counterexample needs a non-isolated one: in a suitable topology, every neighbourhood contains steady
states that are not trivial rescalings/translations of it. The formal supplies this through three pieces jointly:
(a) **nearby states are steady states of the same kind** — every member `family N λ`, λ ∈ [a,b], satisfies the full
`Equilibrium L N` (l.237): smooth, MHS with tangency, nested tori, non-vanishing off Γ, exact cyclic symmetry;
(b) **they are nearby in a strong topology** — `SmoothFamily` (l.172–177) gives one jointly C^∞ extension in (λ, x) of
position, magnetic and pressure entries over an open parameter set containing [a,b]; on the compact fundamental cylinder
all spatial derivatives of every order are then uniformly continuous in λ, so λ ↦ c λ is continuous in the
configuration topology (l.80–82: uniform convergence of every permitted derivative, `UniformFun` on
`fundamentalCylinder`, product over orders — the C^k topology for `.finite k` and the C^∞ Fréchet topology for
`.smooth`), and `ModuliCurve` (l.184) states continuity of λ ↦ [c λ] in the quotient topology (`coinduced`, l.103–104)
for C^k, every k ≥ 3, and C^∞; (c) **they are not trivial copies** — `Function.Injective f` (l.184) on the quotient by
`ModuliEquivalent` (l.94–99): (X, b, p) ~ (s·O X∘Φ + c, κ·O b∘Φ, κ² p∘Φ + c₀), s > 0, κ ≠ 0, O ∈ O(3), c ∈ ℝ³,
c₀ ∈ ℝ, Φ a C^r reparametrisation. This group contains CDG's "trivial rescaling or translation" (s, c; and κ for the
field-amplitude rescaling, which with P ↦ κ²P is the MHS scaling symmetry) and adds rotations/reflections, pressure
shifts and reparametrisations; quotienting by more makes injectivity harder, so the formal is STRONGER. (If
`ModuliEquivalent` were not itself an equivalence, `Quot` uses its equivalence closure, which only enlarges the
identification — still stronger; `same_moduli_class_iff`, l.224–226, asserts it is already an equivalence.) Then for λ₀
in (a,b): every neighbourhood of [c λ₀] contains [c λ] for λ near λ₀, λ ≠ λ₀, which is an equilibrium distinct
modulo the whole group — non-isolated. Note: the third conjunct, `¬ IsOpen {f λ}` in the *full* quotient of all
configurations (not only equilibria), is by itself weak (non-isolation among arbitrary configurations) and is implied
by continuity + injectivity on an interval; the conjecture's meaning is carried by (a)–(c), not by that conjunct.
The family's domain Ω_λ moves with λ (the position entry varies). I read CDG's "nearby steady states" as allowing the
domain to move, because the very exceptions CDG name (rescaling, translation) change the domain, and Grad's quoted
formulation is "no families of solutions depending smoothly on a parameter" with no fixed domain (R4). Finding:
match / STRONGER.

**C10.** I find no further clause in Conjecture 1. CDG's "It is possible that no such object exists" is commentary.

### Overall reading, CDG Conjecture 1: **CERTIFIED**

Every clause is matched or strengthened (C1, C2, C5, C8, C9 strengthened; C3, C4, C6, C7 matched). No WEAKER clause
found. Reading choices recorded below (R1–R4); none, on my reading, opens a gap.

## 2. Cardona–Duignan–Perrella Conjecture 2.5 (arXiv 2312.14368v2)

Text (§2): "Conjecture 2.5. Let M ⊂ R³ be a toroidal domain. Suppose there exists an MHD equilibrium (X, p) on M where
p has toroidally nested level sets. Then, the equilibrium is axisymmetric." With: Definition 2.1 (solid toroidal domain
= "a regular domain in R³ diffeomorphic to D² × S¹"; p ∈ C^∞(M) has toroidally nested level sets with axis γ, γ ⊂ int M
a compact embedded 1-submanifold, if each level set is a regular level diffeomorphic to S¹×S¹ or equals γ, regular
levels are nested R_{S1} ⊂ R_{S2} or conversely, and γ ⊂ int R_S); MHD equilibrium = solution of (1.1)
"curl X × X = ∇p, div X = 0" on (M, g) with curl and × defined from g and its volume form by (1.2) (for M ⊂ R³ the
Euclidean metric); Definition 2.3 (axisymmetric: "there exists an infinitesimal generator R of rotation about some
axis in R³ such that R is tangent to ∂M … and the induced vector field K on M is a Killing symmetry of X and p:
L_K X = 0, L_K p = 0").

| # | Clause | Conjecture text | Formal text | Finding |
|---|---|---|---|---|
| D1 | Setting / domain | "M ⊂ R³ be a toroidal domain" = "regular domain in R³ diffeomorphic to D² × S¹" (Def 2.1) | `Ω = range c.position`, `IsEmbeddingOfRegularity .smooth` (l.55–57, l.214, l.216) | match |
| D2 | Regularity | p ∈ C^∞(M) (Def 2.1); X a (smooth) vector field | `IsConfiguration .smooth`, `SmoothNear Ω B`, `SmoothNear Ω P` (l.216–217) | match (STRONGER) |
| D3 | Equilibrium equations | (1.1) "curl X × X = ∇p, div X = 0" | `IsMHS` interior equations (l.195) | match |
| D4 | Boundary condition | none stated in (1.1) or Conjecture 2.5 | `TangentTo (frontier Ω) x (B x)` (l.196) | formal STRONGER (extra property of the witness, harmless) |
| D5 | Toroidally nested level sets | "p has toroidally nested level sets" (Def 2.1, axis γ) | `NestedPressureTori Ω Γ P` (l.199–203), Γ = `roundAxis (N*L)` | match (STRONGER) |
| D6 | Conclusion to be violated | "the equilibrium is axisymmetric" (Def 2.3) | `ExactCyclicSymmetry N Ω B P` (l.206–208) | match / formal STRONGER |
| D7 | Non-vanishing, non-isolation | not clauses of 2.5 | l.220; l.236–239 | extra properties of the witness, harmless |

### Justifications

**D1.** As in C1: Ω is the diffeomorphic image of D̄² × S¹ under a smooth embedding (injective differential up to the
boundary), compact, hence a regular domain (closed embedded codimension-0 submanifold with boundary) diffeomorphic to
D² × S¹ — Def 2.1 exactly. ℝ³ carries the Euclidean structure (`EuclideanSpace ℝ (Fin 3)` = `PiLp 2`).

**D2.** CDP require p ∈ C^∞(M) (Def 2.1, Prop 2.2); the formal gives C^∞ on a neighbourhood of Ω for both B and P.

**D3.** For the Euclidean metric with the standard orientation, CDP's (1.2) curl and cross product are the standard ones,
and (1.1) reads (∇×X) × X = ∇p, ∇·X = 0. The formal is B × (∇×B) + ∇P = 0 ⇔ (∇×B) × B = ∇P, with ∇·B = 0 — identical
(C3). Orientation does not matter: reversing it flips both curl and × and leaves curl X × X unchanged.

**D4.** CDP's MHD equilibrium carries no boundary condition in (1.1) or in Conjecture 2.5 (the text mentions tangency
only for Lortz's examples and for Killing fields). The witness additionally has B tangent to ∂Ω. An extra property of a
counterexample's witness narrows nothing: STRONGER, harmless.

**D5.** CDP's own Proposition 2.2: if M is a toroidal domain, p ∈ C^∞(M) is constant on ∂M and the critical set
{∇p = 0} is a connected embedded 1-dimensional submanifold of int M, then p has toroidally nested level sets with that
axis. The formal gives each premise: P constant on ∂Ω (the r = 1 slice of `IsPressureFoliation` is `frontier Ω` and is a
level set, l.165–167), critical set = Γ (l.200) — a round circle of radius N·L > 0 (N ≥ N₀ ≥ 1, L > 0), connected,
compact, embedded — and Γ ⊆ interior Ω (l.200). Independently of Prop 2.2, the formal gives directly: each regular
level is an embedded torus (l.201–202) — Def 2.1(i); the unique non-regular level is Γ (argument in C6) — Def 2.1(ii);
nesting with Γ inside every R_S (argument in C5). Match, with the formal more explicit (a smooth foliation map).

**D6.** Suppose the witness were axisymmetric in Def 2.3's sense: a rotation generator R about some axis, tangent to
∂M, whose flow φ_θ (rotations by every θ ∈ ℝ about that axis) preserves M, with L_K p = 0 and L_K X = 0. Then for each θ,
φ_θ(Ω) = Ω, P∘φ_θ = P on Ω and (φ_θ)_*X = X, i.e. B(φ_θ x) = O_θ B(x): `SignedStabilizes Ω B P O_θ c_θ` with σ = +1.
The φ_θ, θ ∈ [0, 2π), are infinitely many distinct isometries, but `ExactCyclicSymmetry` admits exactly N. Contradiction,
so the witness is not axisymmetric. The formal excludes much more (all reflections, all other discrete isometries,
either sign of B): STRONGER, harmless. (CDP Remark 2.4 notes L_K X = 0 ⇔ L_K p = 0 under nested levels; the formal's
joint test is therefore no weaker than either one-sided reading for continuous rotations.)

**D7.** Conjecture 2.5 has no non-isolation or non-vanishing qualifier (CDP discuss Grad's isolation idea only in their
introduction). The witness's extra properties (C7, C9) are harmless.

### Overall reading, CDP Conjecture 2.5: **CERTIFIED**

Every clause matched or strengthened (D2, D4, D5, D6, D7 strengthened; D1, D3 matched). No WEAKER clause.

## 3. Reading choices and what I could not decide

None of these is a WEAKER finding; they are the places where the verdict rests on a reading of informal text, listed so
the other reader's table can be compared against them.

- **R1 (CDG C8): symmetry of what.** The formal excludes isometries that preserve Ω, P *and* B (up to one sign). It does
  not exclude an isometry preserving Ω and P but not B. I read "the equilibrium has … symmetry" as a symmetry of the
  solution (B, P) on its domain, which is what the formal tests. For continuous symmetries (axial, helical) the
  distinction collapses under nested pressure levels (CDP Remark 2.4); it could matter only for a plane reflection
  that preserved P and Ω but mapped B to neither +O B nor −O B. I could not decide from CDG's text alone whether they
  would count a pressure-only reflection as "plane-reflection symmetry"; I judge the joint reading the standard one.
- **R2 (CDG C7): B = 0 on the axis.** The witness's field vanishes exactly on Γ. CDG's clause permits this literally.
  Whether CDG's "magnetic axis" presupposes a closed field line with B ≠ 0 is not decidable from their text; their
  quotation marks and the parenthetical "(away from …)" suggest they did not presuppose it.
- **R3 (CDG C8): discrete N-fold symmetry.** The witness has exact N-fold rotational symmetry about the x₂-axis. It is
  not among "plane-reflection, axial or helical". A reader who took Grad's "helical" to include discrete field-period
  (stellarator-type) symmetry on a torus would see the witness as symmetric; I read "helical symmetry" as the standard
  continuous screw symmetry, which a compact domain cannot carry, and the formal excludes every screw motion anyway.
- **R4 (CDG C9): moving domain.** Nearby members of the family live on nearby, different domains. I read CDG's
  non-isolation as allowing that (their named exceptions, rescaling and translation, themselves change the domain). If
  CDG intended non-isolation among equilibria on the *same* fixed T, the formal would not establish it; I did not find
  text in CDG that fixes T across the comparison, so I do not count this as a gap.
- **Not decided here (outside the row):** that the `sorry`s in `Showcase.lean` are discharged (G-LEAN); I did not open
  `Showcase_WithProofs.lean` or the `Comparator/` files; the geometric facts used above (smooth embedding of a compact
  manifold with boundary ⇒ regular domain; continuity of the family in the jet topology from joint smoothness; the
  tangent-cone characterisation of `TangentTo`) are standard mathematics I checked by hand, not by a kernel.
