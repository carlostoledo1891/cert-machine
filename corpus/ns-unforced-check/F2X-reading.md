# F2X — the reading of issue #2's construction, written before anything is computed

Written by an agent of the control room (Claude Opus 5.5, for Carlos Toledo) on 2026-11-29, from about 03:55 UTC
(date -u), as PHASE 1 of row F2X of `PREREG.md` (sealed at f9b3d96a, SEAL-0 at a353a0ca). This file is meant to be sealed
by amendment A2 (draft: `A2-draft.md`) BEFORE any of the quantities (a)–(d) is computed. **None of (a)–(d) has been
computed, not even roughly.** The only checks made while writing were readings: the issue's hash, the paper's hash, and the
printed pages.

The row, as sealed (PREREG.md, row F2X): re-decide on the Mac, with cert-machine's `instruments/interval/` only (no Arb,
no code of the issue's author or of the claimants), the numbers of issue #2 of github.com/tristanbuckmaster/navier-stokes,
"Proposition B.1 (p. 55) is stated without the joins across y₃ = 0", opened by **manvirjaswal** on 2026-11-20T20:21:56Z
(credit to him in every record of this row).

## 0. The inputs, pinned

| input | where | sha256 |
|---|---|---|
| issue #2, GitHub API JSON | `~/Projects/ns-unforced-scout/issues/2.json` | 2fc011e6f543562de1d56afb3eff2d68f1e6927517efa98a921c2df65a69aa08 (matches PREREG's 2fc011e6…, checked 2026-11-29) |
| issue #2's one comment ("cc @alpoge", same author, 20:28:10Z) | `~/Projects/ns-unforced-scout/issues/2-comments.json` | 14b7cb995cf552b184a39856f63a3e6f3149bab7962988999aa169308522e114 |
| the paper | `~/Projects/ns-unforced-scout/repo/paper/finite-time-blow-up-navier-stokes.pdf` at ad53419d | 4a01929b2f8a595637bbbe1dfef9724e5de768d31283d62415ce045e2ed69901 (matches PREREG's pin) |
| the paper as text (pdftotext) | `~/Projects/ns-unforced-scout/text/paper.txt` | read for search only; every formula below was read on the rendered page |

Pages read for this reading (rendered from the pinned PDF, not only the text extraction): p. 10 (X = Ḣ¹_div(R³)), p. 30
((7.1) T_S, the space H and its inner product, (7.4) D_S, (7.5) Γ-invariance, (7.6)), p. 31, p. 32 ((7.14) the w-norm),
p. 36 ((7.43)), pp. 49–55 (Appendix B up to and including Proposition B.1 and its proof sketch). Nothing of the Lean
package is read by this row (that is F2's work).

## 1. The construction, exactly as issue #2 states it

Quoted from the issue body (2.json, field `body`), the three bullets and the claim:

> - κ = 3, Γ = {(R_{π/3}, 1/2), (R_*, 0)}, W^r = 0, P_λ = P_µ = ∅, one class of harmonics, length 1 in (B.3);
> - D = 0 and Z = c·P(σ)|η| with c > 0, where P = 0 on [0, 1/20], P = 6t⁵ − 15t⁴ + 10t³ with t = 20σ − 1 on [1/20, 1/10],
>   and P = 1 on [1/10, 1], so that Z = c|y₃|/|y| for |y| ≥ 1/9 (Z is even in y₃, so the symmetry above (B.17) holds);
> - v = e^{−(y₁² + y₂²)/2 − 6y₃²} (−2y₃y₂C, 2y₃y₁C, −S) with C + iS = (y₁ + iy₂)⁶, independent of θ, and F = T_S v.
>
> Then v is in D^Γ_S with modes ±(2, 1), the left side of (B.20) is (8508892/125)·√3·π^{3/2} ≈ 656520.716, and
>
>     right side − left side = ∫ Z(|∇v|² − |curl v|²) dy − ∫ |∇²Z|_op |v|² dy = (872.7189 − 198.5429)·c = 674.176·c > 0
>
> (interval arithmetic). Of the first integral, 904.42·c is the term ∫_{y₃=0} (2cP(σ)/r) v₃² dy′ on the plane, which
> appears in the Hessian identity of p. 55 because ∂₃Z jumps by 2cP(σ)/r there.

## 2. Every symbol, with its source in the paper

| symbol | meaning | source |
|---|---|---|
| y = (y₁, y₂, y₃), r, z, φ | r = (y₁² + y₂²)^{1/2}, z = y₃, y₁ + iy₂ = r e^{iφ}; frame e_r, e_φ, e_z | §B.1, p. 50 |
| R_{φ₀}, R_* | rotation by φ₀ about the y₃ axis; R_* y = (y₁, −y₂, −y₃), the rotation by π about the y₁ axis | §B.1, p. 50 |
| κ | the integer of (B.1), κ ≥ 3; here 3 | (B.1), p. 50 |
| Γ, Γ-invariance | pairs (R, θ₀); F(θ + θ₀, y) = R F(θ, R⁻¹y) for every pair | (7.5), p. 30; (B.1), p. 50 |
| m | 2 when some (R, ½) ∈ Γ; here 2 | (7.6), p. 30 |
| E_ι, ι = (ι₁, ι₂) | E_ι(θ, φ) = exp i[2π(2ι₂ − ι₁)θ + κι₁φ]; ι♭ = (−ι₁, ι₂ − ι₁) | (B.2), p. 50 |
| v̂_ι | the mode of v with harmonic E_ι, in the frame turning with φ | (B.12)–(B.13), p. 53 |
| σ, η, L | σ = \|y\|/(\|y\| + L) ∈ [0, 1), η = y₃/\|y\| ∈ [−1, 1]; L a length, here 1 for the weight Z | (B.3), p. 50; weights "with a length of their own", p. 53 |
| D_ι, Z_ι | the weights of the class of ι; "piecewise polynomials in (σ, \|η\|) of class C², constant near the origin, with D_ι ≥ 0", given "separately for y₃ ≥ 0 and y₃ < 0" | §B.2, p. 53 |
| P_λ, P_µ, λ_p, µ_p, N_p, ν_p, c_µ | the skew-multiplier indices and their data; here both sets empty | §B.2, pp. 53–54 |
| H, ⟨·,·⟩_H | fields of period 1 in θ, square integrable on (0,1)×R³, ⟨F, G⟩_H = ∫₀¹∫_{R³} F·G dy dθ; for matrices F·G = Σ_{jk} F_{jk}G_{jk} | §7.1, p. 30 |
| X | Ḣ¹_div(R³) | p. 10 |
| T_S | T_S = S⁻¹∂_θ + ½ + ½ y·∇ − Δ (S > 0 the period) | (7.1), p. 30 |
| D_S, D^Γ_S | v ∈ L²_loc(R; X) of period 1 with Δv ∈ H and T_S v ∈ H; D^Γ_S its Γ-invariant elements | (7.4)–(7.5), p. 30 |
| (∇v)_{jk} | ∂_j v_k | (7.11), p. 31 |
| w, w_*, \|u\|²_w, ‖v‖²_w | \|u\|²_w = ∫(\|Δu\|² + w\|∇u\|²) dy, ‖v‖²_w = ∫₀¹ \|v(θ)\|²_w dθ; for data of the form of §B.1, w ≡ w_* = 39/50 | (7.14), p. 32; §B.1, p. 50 |
| W^r, C^r_α | the reference profile; C^r_α v = (W^r·∇)v + (v·∇)W^r | (7.16), p. 32 |
| Mv | the multiplier; ⟨Mv, v′⟩_H = ⟨−Δv, v′⟩_H + (skew terms over P_λ, P_µ) | (B.14), p. 54 |
| ‖v‖_µ | Σ_{p∈P_µ} …; zero when P_µ = ∅ | p. 54 |
| I_ι and its five coefficients | I_ι = I₂\|∇²v̂_ι\|² + I′₂\|∇curl v̂_ι\|² + I′₁\|curl v̂_ι\|² + I₁\|∇v̂_ι\|² + I₀\|v̂_ι\|², and "without the terms of the indices p": I₂ = D_ι − 3/50, I′₂ = 1 − D_ι, I′₁ = ¼ − Z_ι, I₁ = Z_ι − \|∇²D_ι\|_op − (3/50)w, I₀ = −\|∇²Z_ι\|_op | (B.16) and the paragraph after it, p. 54 |
| \|A\|_op | "the operator norm of a matrix A" | p. 54 |
| J | J = −curl v·𝕊 curl v + ((v·∇)curl W^r)·curl v + ½ Σ_k ∇(curl W^r)_k·(v × ∂_k v), 𝕊 = sym ∇W^r | (B.18), p. 55 (the superscript r on 𝕊's W read on the rendered page) |
| (B.20) | ⟨F, Mv⟩_H − (3/50)‖v‖²_w − c_µ‖v‖²_µ − Σ_i β_i⟨b_i, Mv⟩_H ≥ ∫₀¹∫_{R³}(Σ_ι I_ι + J) dy dθ | Proposition B.1, p. 55 |
| (7.43) | ‖Δv‖²_H + ¼‖∇v‖²_H = −⟨T_S v, Δv⟩_H | p. 36 |
| C, S (in v) | C + iS = (y₁ + iy₂)⁶, i.e. C = Re, S = Im. **Not** the period S of T_S and not the strain 𝕊 of (B.18): the issue's notation clashes; records write S_v for this one | issue #2 |
| P(σ) | the C² "smoothstep" in σ printed in the issue; t = 20σ − 1 | issue #2 |
| c | any positive number; Z is linear in c | issue #2 |
| v₃, dy′, r on the plane | v₃ the third component of v; dy′ = dy₁dy₂ on {y₃ = 0}; on the plane \|y\| = r, so σ = r/(1 + r) | issue #2 |

## 3. The interpretation choices (numbered; each with the alternative not taken and why)

Every choice below is where the issue or the paper leaves room. A choice marked *no effect* changes no quantity (a)–(d);
it is fixed anyway so that the computation has exactly one meaning.

**R1. Γ is read through its two pairs.** Γ-invariance is checked on (R_{π/3}, ½) and (R_*, 0); by (7.5) invariance under
these gives invariance under every composite, which is the group of §B.1 (p. 50: "every element of Γ is composed of
powers of these two pairs and of a translation of θ by an integer"). *Alternative*: Γ as a literal two-element set —
the same invariance condition. *No effect.*

**R2. κ = 3**, so R_{π/κ} = R_{π/3}, m = 2 by (7.6), and E_ι(θ, φ) = exp i[2π(2ι₂ − ι₁)θ + 3ι₁φ]. The issue's "modes
±(2, 1)" is read in this indexing: ι = (2, 1) is the harmonic e^{6iφ} with no θ-dependence. *No alternative.*

**R3. The data the issue leaves unstated are the trivial ones.** n = 0 (no parameters, no forcing fields b_i, no
constraints Ξ_i), so K is the one-point set, β is empty and Σβ_i⟨b_i, Mv⟩_H = 0; W^a plays no part (Proposition B.1's
relation F ≃ T_S v + C^r_α v + Σβ_i b_i and (B.20) involve the profile only through W^r); the period S(α) is any
positive number (v is independent of θ, so T_S v = ½v + ½(y·∇)v − Δv for every S); c_µ is any number in (0, 1) (it
multiplies ‖v‖²_µ = 0). *Alternative*: n ≥ 1 with β = 0 — the same left side, since F = T_S v leaves no forcing term.
*No effect on (a)–(d).*

**R4. W^r = 0 is a field of the form (B.6) with A = ∅** (the empty sum), so C^r_α v = 0, 𝕊 = 0, curl W^r = 0 and
**J = 0** identically; the bounds for the reference profile are the zero functions, which are of the prescribed form
(powers of σ times powers of 1 − σ times functions constant on rectangles, p. 54). *Alternative*: reading 𝕊 in (B.18)
as the symmetric part of ∇W^a (the approximate profile), which the text extraction allows — rejected: the rendered
p. 55 prints ∇W^r, and the identity of the proof sketch, ⟨T_S v + C^r_α v, −Δv⟩_H = ∫(|∇curl v|² + ¼|curl v|² + J),
pairs J with C^r_α.

**R5. w ≡ w_* = 39/50.** The issue does not name w. §B.1 (p. 50) fixes it for "data of the form of Subsection B.1",
which is what Proposition B.1 assumes. The w-terms cancel in right side − left side (I₁ carries −(3/50)w|∇v̂|² and the
left side −(3/50)w‖∇v‖²), so **w enters (a) only**. *Alternative*: w left free — rejected, the paper fixes it. Because
(a) is the one number that depends on this choice, Phase 2 also records, as COMPUTED (not a verdict), the left side as
an exact affine function of w, so that a reader can see what any other w would give.

**R6. Mv = −Δv and the left side of (B.20) is ⟨T_S v, −Δv⟩_H − (3/50)‖v‖²_w**, evaluated from the definitions (7.1),
(7.14) and H's inner product (θ-integral over (0, 1) is the factor 1). With P_λ = P_µ = ∅, (B.14) leaves ⟨Mv, v′⟩_H =
⟨−Δv, v′⟩_H for all smooth divergence-free v′, and −Δv is itself divergence-free and in H (v is Schwartz and
divergence-free, R12), so it is the unique such field. The identity (7.43) is used only as an exact cross-check, never as
the definition. *Alternative*: compute the left side from (7.43)'s right-hand form — the same number if v is
divergence-free; kept as the control.

**R7. The coefficients of I_ι are exactly the printed ones** "without the terms of the indices p": I₂ = −3/50, I′₂ = 1,
I′₁ = ¼ − Z, I₁ = Z − (3/50)w (|∇²D|_op = 0 since D = 0), I₀ = −|∇²Z|_op. *Alternative*: further, unprinted terms
("we do not write them out in full", p. 54) — rejected: the same sentence attributes every further term to an index p
(and to the reference-profile bounds, which are zero by R4), and with P_λ = P_µ = ∅ there is none.

**R8. "One class of harmonics": D_ι = 0 and Z_ι = Z for every ι, and the sum over ι of the mode integrals is the
integral of the full field.** For a coefficient that depends only on (r, y₃), Σ_ι ∫ f |∂^k v̂_ι|² = ∫ f |∂^k v|²
(Parseval in φ for the isotypic decomposition (B.12)–(B.13); ∇, ∇², curl commute with the rotations). So the right side
of (B.20) is evaluated as ∫[−(3/50)|∇²v|² + |∇curl v|² + (¼ − Z)|curl v|² + (Z − (3/50)w)|∇v|² − |∇²Z|_op|v|²] dy.
*Alternative*: build v̂_{±(2,1)} from (B.12) and sum — the same integrals; not taken because it adds a step without a
new check. Phase 2 checks exactly that v's components in (e_r, e_φ, e_z) depend on φ only through cos 6φ and sin 6φ
(so only the modes ±(2, 1) occur, as the issue says) and that v·e_r = 0.

**R9. Z = c·P(σ)·|η| with L = 1**: σ = |y|/(|y| + 1), η = y₃/|y|; on each side of the plane the same polynomial in
(σ, |η|); P piecewise on the partition {0, 1/20, 1/10, 1} of [0, 1]; Z ≡ 0 for |y| ≤ 1/19 (σ ≤ 1/20), so Z is
"constant near the origin". (b), (c), (d) and the plane term are the integrals divided by c; Phase 2 takes c = 1
(linearity is exact). *Alternative*: L ≠ 1 — rejected, the issue says "length 1 in (B.3)", and its own consequence
"Z = c|y₃|/|y| for |y| ≥ 1/9" holds only with L = 1 (σ ≥ 1/10 ⟺ |y| ≥ 1/9).

**R10. |∇²Z|_op is the Euclidean operator norm (spectral norm, the largest |eigenvalue|) of the classical 3×3 Hessian
of Z on R³, taken at every point off the plane y₃ = 0, a null set; on the plane it is not defined and not needed.**
Off the plane Z is C² (P is C², |y₃|/|y| is smooth away from the plane and the origin, and Z ≡ 0 near the origin). This
is the reading on which the issue's counterexample rests, and the issue settles it: the plane term 2cP(σ)/r is placed
in the FIRST integral ("appears in the Hessian identity of p. 55 because ∂₃Z jumps"), not in the second. *Alternatives
not taken*: (i) the distributional Hessian of Z, a measure carrying 2cP(σ)/r·δ(y₃) e₃⊗e₃ on the plane — rejected, the
paper calls the five coefficients "explicit functions of y" (p. 54), and a measure has no pointwise operator norm;
(ii) the Frobenius norm — rejected, the paper writes |A|_op apart from the Frobenius |·| it uses in H. Phase 2 uses
axial symmetry only as an exact identity: at (r, 0, z) the Hessian has H₁₂ = H₂₃ = 0 (Z is even in y₂), so
|∇²Z|_op = max(|H₂₂|, |λ₊|, |λ₋|), H₂₂ = ∂_r Z / r, λ± the eigenvalues of [[H₁₁, H₁₃], [H₁₃, H₃₃]].

**R11. The norms of tensors**: |∇v|² = Σ_{jk}(∂_j v_k)², |∇²v|² = Σ_{ijk}(∂_i∂_j v_k)², |∇curl v|² = Σ_{jk}(∂_j(curl
v)_k)² (Frobenius, from H's matrix inner product, p. 30), |curl v|² and |v|² Euclidean. *No alternative in the paper.*

**R12. v ∈ D^Γ_S is a checked precondition, not a reading.** v is a polynomial times a Gaussian, so v, all its
derivatives and y·∇v are in every L² space; v ∈ D_S then needs only div v = 0 (X = Ḣ¹_div). Phase 2 proves div v ≡ 0
and the two Γ-invariances as exact polynomial identities BEFORE any integral (step P1 below).

**R13. (b) is the Lebesgue integral over R³ of the continuous, integrable function Z·(|∇v|² − |curl v|²)** — no
principal value, no regularization. **The plane term** is ∫_{R²} (2P(r/(1+r))/r)·v₃(y₁, y₂, 0)² dy₁dy₂ (divided by c),
with r = |y′| = |y| on the plane. *No alternative*: both are well defined as written.

**R14. "Right side − left side = (b) − (c)" is not taken on the issue's word.** Phase 2 computes right side − left side
also directly, term by term from R6–R8 (the Z-free terms exactly, the Z terms as enclosures), and that enclosure must
overlap c·((b) − (c)); a disjointness stops the row (SX-3). The two exact identities the reduction uses —
∫|∇²v|² = ∫|Δv|² and (7.43) for this v — are checked as exact rational equalities.

**R15. What "contains the printed value to its printed digits" means (the decision band).** A printed decimal x with k
digits after the point stands for the band B(x) = [x − 10⁻ᵏ, x + 10⁻ᵏ], which contains both a correct rounding and a
truncation to k digits of every value it can be the print of. For each printed number:
CERTIFIED (agrees) when our enclosure lies inside B(x); REFUTED when our enclosure is disjoint from B(x); REFUSED
(resolution) when it straddles an end of B(x). Phase 2 also records, as COMPUTED (not a verdict), whether the
enclosure lies in the half-unit band [x − ½·10⁻ᵏ, x + ½·10⁻ᵏ] (the print is the correct rounding) or in [x, x + 10⁻ᵏ]
(a truncation). *Alternatives not taken*: (i) "x ∈ enclosure" literally — rejected, it would refute a correct print
whenever our enclosure is narrower than the printed unit; (ii) the half-unit band as the verdict — rejected, it would
refute a correct truncated print. For (a) the exact form is decided exactly: our left side, computed exactly as
a rational times √3·π^{3/2} (R16), has that rational compared with 8508892/125 in exact rational arithmetic; equal is CERTIFIED,
unequal is REFUTED for the exact form, whatever the decimals do.

**R16. (a) is computed exactly, then enclosed.** Every term of the left side is ∫ (polynomial in y with rational
coefficients)·e^{−(y₁² + y₂²) − 12y₃²} dy over R³, a finite sum of Gaussian moments, so (a) = q·π^{3/2}/√12 =
(q/6)·√3·π^{3/2} with q rational, computed in BigInt rationals (`instruments/interval/rational.js`). The decimal is then enclosed with
`transcendental.piInterval` and `algebraic.sqrtInterval` / `sqrtRational`. The same exact machinery gives the Z-free
parts of the right side (R14) and the positive controls (§5).

**R17. The printed value of (d).** The issue prints 674.176 (k = 3) as the value of (872.7189 − 198.5429); (d) is
decided against 674.176 with k = 3 under R15, and its sign is decided on our enclosure of (b) − (c) alone. The
plane term is decided against 904.42 with k = 2.

**R18. The admissibility of the weights is read as met by the construction**, and Phase 2 checks the parts that can
fail exactly: P ∈ C² on [0, 1] (values and first two derivatives agree at σ = 1/20 and 1/10, exact rationals), P ≡ 0 on
[0, 1/20] (Z constant near the origin), D = 0 ≥ 0, Z even in y₃ and invariant under rotations about the y₃ axis (so
the symmetry (B.17) holds). The rest is vacuous with P_λ = P_µ = ∅ (no transport bounds, no frequency condition,
(B.19) with n_λ = n_∇λ = n_µ = 0) or immediate (I′₂ = 1 ≥ 0).

## 4. The four target quantities, with their printed values

All per unit c (R9). Printed values from the issue body, verbatim.

| id | quantity | printed | k (digits) | band B(x) (R15) |
|---|---|---|---|---|
| (a) | the left side of (B.20): ⟨T_S v, −Δv⟩_H − (3/50)‖v‖²_w, with w = 39/50 | (8508892/125)·√3·π^{3/2} ≈ 656520.716 | 3 | [656520.715, 656520.717]; and the rational 8508892/125 exactly |
| (b) | ∫_{R³} Z(\|∇v\|² − \|curl v\|²) dy / c | 872.7189 | 4 | [872.7188, 872.7190] |
| (b′) | its plane term ∫_{y₃=0} (2P(σ)/r) v₃² dy′ | 904.42 | 2 | [904.41, 904.43] |
| (c) | ∫_{R³} \|∇²Z\|_op \|v\|² dy / c | 198.5429 | 4 | [198.5428, 198.5430] |
| (d) | (b) − (c) | 674.176 | 3 | [674.175, 674.177]; and (d) > 0 |

The row is CERTIFIED (PREREG, F2X) when every enclosure lies in its band, the exact form of (a) is equal, and the
enclosure of (d) lies in (0, ∞): then the printed Proposition B.1, read without the joins across y₃ = 0, fails for this
v, which confirms issue #2's reading. It supports F2 and is not in the verdict rule.

## 5. The computational plan (Phase 2)

**Tools.** Arithmetic only from `instruments/interval/`: `interval.js` (outward-rounded doubles), `rational.js` (exact
BigInt fractions), `transcendental.js` (exp, log, sin, cos, π), `algebraic.js` (verified square roots), `taylor2.js`
(second-order interval jets), `quadrature.js` (its dyadic-cell convention). New code, written in Phase 2 under
`instruments/ns-unforced/f2x/`, is limited to (i) exact multivariate polynomials over `rational.js` and Gaussian
moments, (ii) a two-dimensional cell driver over the jets, (iii) the run and its records. No Arb, FLINT, MPFI, mpmath,
numpy or any code of the issue's author, of issue #7 or of the claimants; no float-only number is reported anywhere.
Node v24.14.1 on the Mac (Apple M2, 8 cores); the sha256 of every file used is recorded.

**Exact reduction to the meridian half-plane.** v = G·p(y) with G = e^{−(y₁²+y₂²)/2 − 6y₃²} and p a polynomial vector;
every derivative of v is (polynomial)·G, so |v|², |∇v|², |curl v|², |∇²v|², ∂_i v_j ∂_j v_i, v₃² … are (polynomial with
rational coefficients)·e^{−(y₁²+y₂²) − 12y₃²}, built exactly. Z and |∇²Z|_op depend only on (r, z), so the φ-integral
is done exactly on each monomial (the mean of y₁^a y₂^b over the circle of radius r is r^{a+b}(a−1)!!(b−1)!!/(a+b)!!
for a, b even and 0 otherwise), giving
∫_{R³} f(r, z)·Q(y) e^{…} dy = ∫₀^∞∫_R f(r, z)·Q̄(r, z) e^{−r² − 12z²} r dz dr with Q̄ exact.
The two half-planes z > 0 and z < 0 are integrated separately (no symmetry argument is used to fold them), so the plane
z = 0, where Z has its kink, is always a cell edge.

**The two-dimensional rule.** Cells are dyadic rectangles (every edge and midpoint an exact double, the convention of
`quadrature.js`). On a cell of sides h_r, h_z and area A where the integrand f is C² (or C¹ with Lipschitz gradient):
∫_cell f ∈ A·f(c) + [−1, 1]·(A/24)·(h_r² sup|f_rr| + h_z² sup|f_zz|) (iterated one-dimensional midpoint rule with its
Peano remainder), with f(c) enclosed at the exact midpoint and sup|f_rr|, sup|f_zz| enclosed over the whole cell by
`taylor2` jets (r as the jet variable with z an interval constant, and the converse). On a cell where that cannot be
done — a kink inside it, a jet that refuses (a division by an interval through 0, a square root of an interval reaching
0), or an unbounded enclosure — the range bound ∫_cell f ∈ A·f(cell) is used, which holds for any bounded measurable f.
Every thrown interval error is caught only to fall back to the range bound or to split the cell, never to drop it.

**Adaptivity.** Initial mesh h = 2⁻⁶ in r and z. A cell whose added width exceeds its share of the target (target ×
A/A_box) is split into four, down to h = 2⁻¹⁸; then it keeps its range bound. The refinement rule is fixed here; no
parameter is tuned after any target quantity has been seen.

**Truncation and the tail.** The box is r ∈ [0, 8], z ∈ [−2, 2]. Outside it, |Z| ≤ c (0 ≤ P ≤ 1, |η| ≤ 1); and since
every point outside the box has |y| ≥ 2 > 1/9, Z = c|y₃|/|y| there and |∇²Z|_op ≤ c·K/|y|² ≤ c·K/4 off the plane, with
an explicit constant K bounding the entries of ∇²(y₃/|y|)·|y|² (derived in the record). The tail of ∫|f(r,z)Q̄|e^{−r² − 12z²} r is
bounded monomial by monomial with the proved inequalities for ∫_R^∞ t^k e^{−at²} dt (stated and proved in the record,
with their conditions on R), using exact rationals and an interval enclosure of e^{−aR²}. The tail bound is added to
every enclosure as [−T, T]. If the bound for any quantity exceeds 10⁻¹² the box is doubled in the failing direction
(a rule, not a choice). **Red control**: on the small box r ∈ [0, 3], z ∈ [−1, 1] with the tail term dropped, the
positive control below must MISS its exact value.

**The quantities, one by one.**
- (a): exact (R16). Computed twice: from ⟨T_S v, −Δv⟩_H − (3/50)‖v‖²_w by the definitions, and from (7.43)'s form
  ‖Δv‖² + ¼‖∇v‖² − (3/50)(‖Δv‖² + w‖∇v‖²); the two rationals must be equal (SX-3). Then compared exactly with
  8508892/125 and its decimal enclosed (target width ≤ 10⁻⁶).
- (b′), the plane term: in polar coordinates on the plane it is the one-dimensional integral
  ∫₀^∞ 2P(r/(1+r))·m₃(r) dr, where m₃(r) = ∫₀^{2π} v₃(r cos φ, r sin φ, 0)² dφ is exact (the 1/r of the integrand
  cancels the Jacobian r; P = 0 for r ≤ 1/19, so nothing is singular). P is evaluated in the jets as for route 1
  below; tail beyond r = 8 as above. Target width ≤ 10⁻⁶.
- (b), route 1 (primary): the direct integral of Z·(|∇v|² − |curl v|²) on both half-planes. The integrand is C² on
  each half (P ∈ C²); P is evaluated in the jets as the hull of its pieces' values and derivatives up to order 2
  over the σ-range of the cell (valid because P ∈ C²). Target width ≤ 10⁻⁶.
- (b), route 2 (control): the integral over both half-planes of ∇²Z(v, v) (the classical Hessian off the plane) plus
  (b′). The two routes must overlap (SX-3). This is the Hessian identity of p. 55 with the plane term the issue names.
  ∇²Z contains P″, which has kinks at ρ = 1/19 and 1/9, so cells meeting those circles take the range bound.
- (c): the integrand |∇²Z|_op·|v|² (φ-mean exact). The Hessian entries at (r, 0, z) are written in closed form from
  Z/c = h(ρ)·y₃ on z > 0 (ρ = |y|, h(ρ) = P(ρ/(1+ρ))/ρ; mirror on z < 0), and **checked against `taylor2`'s automatic
  differentiation of the literal Z** (along e₁, e₂, e₃ and e₁ + e₃) on at least 10⁴ cells spread over the box,
  including cells at the axis, at the circles ρ = 1/19 and 1/9 and near the plane: every closed-form enclosure must
  intersect the AD enclosure (SX-3). On a cell where one of the four expressions H₂₂, −H₂₂, λ₊, −λ₋ has a lower bound
  above the upper bounds of the other three, |∇²Z|_op equals it on the whole cell and the midpoint rule applies if that
  expression is C² there (the cell misses the circles ρ = 1/19 and 1/9, where P″ has a kink, and the discriminant of
  the 2×2 block is bounded away from 0); every other cell takes the range bound or is split. Target width ≤ 10⁻⁵.
- (d) = (b) − (c) by interval subtraction (route 1 for (b)); target width ≤ 2·10⁻⁵. The sign is read on it.
- right side − left side, directly (R14): the exact Z-free terms plus the Z-terms (∫Z|∇v|², ∫Z|curl v|² separately,
  and (c)); must overlap c·(d) (SX-3).

**Controls** (each must behave as stated before any verdict of this row is written; the certificate records each):
- positive: the 2D engine with Z ≡ 1 on |v|² and on |∇v|² must contain the exact Gaussian values from R16, and on
  |∇v|² − |curl v|² must contain 0 (for divergence-free v its integral is ∫(div v)² = 0);
- red, remainder: the same positive control on the initial mesh with the Peano remainder dropped must MISS the exact
  value (a rule that stays green without its remainder is lucky, not rigorous — `quadrature.js`'s own rule);
- red, tail: as above (small box, tail dropped, must miss);
- red, decision: the comparison step run on planted data must refuse — w = 40/50 in place of 39/50 must make the exact
  form of (a) unequal; Z multiplied by 1 + 10⁻³ must put (b), (c) and (d) outside their bands; P(σ) with the factor 2
  of the plane term replaced by 1.999 must put (b′) outside its band. A planted run that still lands in its band means
  the decider cannot discriminate at the printed digits, and no CERTIFIED is written (SX-2).

**Expected resolution.** (a) exact, its decimal to ≤ 10⁻⁶; (b′) ≤ 10⁻⁶; (b) ≤ 10⁻⁶; (c) ≤ 10⁻⁵, limited by the cells
along the curves where |∇²Z|_op changes branch and along the circles ρ = 1/19, 1/9; (d) ≤ 2·10⁻⁵. Every band is at
least 2·10⁻⁴ wide, so these targets leave a factor ≥ 10 for (b), (c), (d) and ≥ 10³ for (b′). These are targets, not
results; a missed target is reported as the width reached.

**Order of the run.** P0 integrity (the two pins of §0 re-hashed; every instrument file hashed) → P1 exact
preconditions (div v ≡ 0; v(R_*y) = R_*v(y); v's frame form with cos 6φ, sin 6φ only and v·e_r = 0, which gives the
(R_{π/3}, ½) invariance and the modes ±(2, 1); P ∈ C² and P ≡ 0 on [0, 1/20]; Z = c|y₃|/|y| for σ ≥ 1/10; the two
exact identities of R14) → P2 the positive and red controls of the engine → P3 the enclosures (a), (b′), (b) both
routes, (c), (d), right side − left side → P4 the comparison with the printed values under R15 → P5 the planted
decision controls → records.

## 6. The stop rules of Phase 2

- **SX-1, a precondition fails** (P1, proved exactly): no enclosure is computed. The construction, as read here, does
  not meet Proposition B.1's hypotheses; F2X is not CERTIFIED, and the failure is stated with the identity that fails
  and offered to the issue's author. (The verdict word for this case is proposed in A2.)
- **SX-2, a control misbehaves**: a positive control that misses, a red control that stays green, or a planted
  decision that lands in its band — the instrument is broken; no CERTIFIED or REFUTED is written for any quantity it
  touched; a repair enters only by a dated amendment showing its diff.
- **SX-3, two routes disagree**: the two exact forms of (a), the two routes of (b), the closed-form Hessian against the
  AD Hessian, or the direct right side − left side against c·(d) — as SX-2.
- **SX-4, the clock**: one Node process under one `caffeinate`, battery guard at 20 %. Each quantity is refined until
  its target width or until its budget: 2 hours of wall time for (c), 1 hour for each other quantity, **8 hours for the
  whole of Phase 2's computation**. A quantity whose enclosure then still straddles an end of its band is REFUSED
  (resolution), with the enclosure reached; a limit of our instrument, never a finding against the issue.
- **SX-5, a tool failure** (an interval error that escapes the fallback, a non-interval returned, a crash): that
  quantity is REFUSED (tool), with the message; one rerun after a fix only by a dated amendment.
- **SX-6, no reading changes after a computation starts**: any change to §3–§5 after the seal is a dated amendment
  with its diff, and every result computed before it is kept in the record.

## 7. What F2X does not establish

That Theorem 1.1 is affected (the issue itself says it is not: the Lean statement carries the joins — that is F2's
reading); anything about the Lean `CellSystemCondition`; that the authors' Proposition B.1 is wrong in the formalization.
F2X decides only whether the printed numbers of issue #2 are right for the construction as read here, and whether,
on that reading, (B.20) fails for this v.

## 8. Ambiguities found (for the control room)

None that the issue leaves open in a way that changes (b), (c) or (d): the one reading those numbers rest on, R10 (the
pointwise Hessian off the plane), is settled by the issue's own placement of the plane term and by the paper's
"explicit functions of y". Two soft points, both written down rather than refused:
1. **w (R5)** is not named by the issue; it enters (a) only. We take 39/50 from §B.1 and also record (a) as an exact
   affine function of w (COMPUTED). If the exact form of (a) is unequal under w = 39/50, the record says so and says
   which w, if any, would give 8508892/125 — a COMPUTED line, not a change of verdict.
2. **The decision band (R15)** is ours, not the issue's: the issue prints "≈" without saying whether it rounds or
   truncates; the one-unit band accepts either.
