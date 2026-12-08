# Smooth 4D Poincaré: the statement reading (lane F)

Written 2026-12-08 at about 12:36 UTC, before any run of the proof here. It reads the files in `sources/`, which are
pinned in `PROVENANCE.json` (openai/math at 231fff3d) together with Mathlib's own statement at d13f23b7. A kernel
acceptance (lane K) says only that the Lean theorem follows from Mathlib's definitions and three axioms. This reading
says what that theorem states.

## What the challenge states

`lean/ComparatorChallenges/SmoothPoincare.lean` imports Mathlib only. It defines:

    def SmoothConjectureFor (n : ℕ) : Prop :=
      ∀ (M : Type u) [TopologicalSpace M] [T2Space M] [ChartedSpace (ℝ^n) M]
        [IsManifold (𝓡 n) ∞ M], M ≃ₕ 𝕊ⁿ → Nonempty (M ≃ₘ⟮𝓡 n, 𝓡 n⟯ 𝕊ⁿ)

    theorem smooth_dimension_four_false : ¬ SmoothConjectureFor.{u} 4

Here `ℝ^n` is `EuclideanSpace ℝ (Fin n)`, and `𝕊ⁿ` is `Metric.sphere (0 : EuclideanSpace ℝ (Fin (n + 1))) 1` with
Mathlib's charts. `≃ₕ` is a homotopy equivalence and `≃ₘ⟮𝓡 n, 𝓡 n⟯` a C^∞ diffeomorphism. The negation asks for one
Hausdorff smooth 4-manifold, in any universe `u`, that is homotopy equivalent to the 4-sphere but not diffeomorphic to
it.

## Against Mathlib's own statement

Mathlib at d13f23b7 (`Mathlib/Geometry/Manifold/PoincareConjecture.lean`, Junyan Xu) states the smooth conjecture as
`ContinuousMap.HomotopyEquiv.NonemptyDiffeomorphSphere M n`. It has the same sphere, the same model `𝓡 n`, the same
`∞` and the same diffeomorphism notation, for a fixed `M` with a topology and no Hausdorff hypothesis. The challenge
quantifies over `M` and adds `T2Space M`. The challenge's negation therefore needs a Hausdorff witness, so it asks for
more than a counterexample to Mathlib's form with no separation axiom would. Neither form asks for second
countability. The witness used here is homeomorphic to the sphere, so it is compact, Hausdorff and second countable
anyway (see below).

## The witness

`OAI.Yamabe.FourSphere` defines, over Mathlib only:

    def ExoticFourSphere (X : Type) [TopologicalSpace X] [ChartedSpace Coord4 X] : Prop :=
      IsManifold (𝓡 4) ∞ X ∧ Nonempty (X ≃ₜ Sphere4) ∧ ¬ Nonempty (X ≃ₘ⟮𝓡 4, 𝓡 4⟯ Sphere4)

`Coord4` is `EuclideanSpace ℝ (Fin 4)` and `Sphere4` is the same Mathlib sphere. In words: a smooth structure on a
space homeomorphic to S⁴ that is not diffeomorphic to the standard one, which is an exotic 4-sphere in the usual
sense. `OAI.Yamabe.ExoticSphere` proves `ExoticFourSphereExists` for a manifold called `filling`, built by surgery,
whose atlas is induced by a linear identification of the model space. The non-diffeomorphism step goes through a
"calibrated" monopole count (`CountTransfer.Calibrated filling`). That is where the mathematics is, and this reading
does not judge it: the kernel replay decides whether the Lean proof is a proof.

`OAI.Geometry.SmoothPoincare` (the solution) lifts the witness to `ULift.{u}`, carrying the charts along. It proves
the lift diffeomorphic to the witness, takes T2 from the homeomorphism and the homotopy equivalence from it, and
contradicts the hypothesis.

## What Comparator compares

The release's config lists the theorem, no definition holes (`definition_names: []`), and the permitted axioms
propext, Quot.sound and Classical.choice. Comparator therefore compares the theorem's type and every constant it
mentions (including `SmoothConjectureFor`) between the challenge and the solution, body and all. The solution's file
repeats the challenge's definition word for word; Comparator, not this reading, decides that they are equal.

## The release's patches

The release's lakefile applies its own compatibility patches to 27 dependencies (`lean/patches/`). Mathlib is not
among them, so the statement's Mathlib is unpatched Mathlib at d13f23b7. A patched dependency could matter only to the
proof, and the proof is what the kernels replay.

## Reading so far

The statement is the smooth 4-dimensional Poincaré conjecture as usually stated, in a form a little stronger than
Mathlib's (Hausdorff, every universe). The witness is an exotic 4-sphere in the usual sense. I found no loophole in
the statement. Whether the proof holds is lane K's question.
