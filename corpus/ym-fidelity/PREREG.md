# ym-fidelity: pre-registration (cert-machine; a reading lane, sealed before any reader starts)

Written by an agent of the control room (Claude Opus 5.5, for Carlos Toledo). It was drafted on 2026-12-01 between 00:41 and 00:51
UTC (`date -u`; the evening of 30 Nov, local) on the operator's word, "a FIDELITY READING ONLY (no build, no kernel — that needs a
pod later)", and finished at about 01:20 UTC on his answers to the fourteen Phase A questions and his word "SEAL". Those answers
are recorded under "Rulings" below. The operator commits it, pushes it and timestamps it with OpenTimestamps before any reader
starts. Changes after the seal are dated amendments in `AMENDMENTS.md`, never edits of this file. Nothing has been read for a
verdict. The format follows `corpus/ns-unforced-check/PREREG.md`, row F1.

## The question

Do the formal top-level statements of OpenAI's pure Yang–Mills Lean constructions say what the Clay Millennium problem
"Yang–Mills Existence and Mass Gap" says, read against the published problem description by Jaffe and Witten?

The answer is a clause-by-clause reading by two independent readers. It is not a proof, and it is not a check that Lean accepts
anything. **Known before any reading, in the claimants' own words:** neither package claims a mass gap or a unique
infinite-volume limit. OpenAI's October README says "A positive mass gap … outside its scope", and its November README says
"Neither comparator proves that a mass gap exists or that the infinite-volume limit and its vacuum sector are unique". So the
full Clay statement cannot come out a match, and this is known in advance. The work of the lane is the **existence half**. Do
the formal statements reach what Clay calls "existence" (a non-trivial quantum Yang–Mills theory on R⁴ with axiomatic
properties at least as strong as Wightman/OS, the Yang–Mills field content and the short-distance behaviour)? Where do they fall
short of it, and where do they go beyond it?

## The official statement (pinned)

Jaffe, A. and Witten, E., "Quantum Yang–Mills Theory", the official Millennium Prize problem description:
`https://www.claymath.org/wp-content/uploads/2022/06/yangmills.pdf`. It was fetched on 2026-12-01 between 00:41 and 00:47 UTC:
195,976 bytes, 14 pp., PDF 1.4 (pdfTeX, CreationDate 2006-08-04), sha256
**3558403ca14c11e382f73a09e548222708540bfdf478cf96aa11c52d43e23e09**. The bytes are identical to the Wayback Machine snapshot of
2024-02-01 (`web.archive.org/web/20240201095521id_/…`, same sha256). They are kept at
`corpus/ym-fidelity/statements/clay-jaffe-witten-yangmills.pdf`, and the readers get the same bytes.

The binding text is §4 "The Problem" (p. 6) with its footnote 1 (p. 6). Two passages define what that text points to: §3
"Quantum Fields" (pp. 5–6), which is "the above sense" of §4's "a quantum field theory (in the above sense)", and footnote 2
(p. 12), the only place where the text says what does not count as existence. The references [45] (Streater–Wightman, *PCT, Spin
and Statistics and All That*, 1964) and [35] (Osterwalder–Schrader, CMP 31 (1973) and 42 (1975)) are named but not reproduced.
Their axioms enter only as the yardstick below.

## The clause list (from the pinned PDF; the readers fill one row per clause)

Quotations are verbatim from the PDF's text layer. The ids are this lane's.

| id | clause (Jaffe–Witten) | where |
|---|---|---|
| G1 | "for any compact simple gauge group G": every compact simple G, with no exception | p. 6, §4 |
| E1 | "a … quantum Yang–Mills theory exists on R⁴": the theory lives on four-dimensional Minkowski space-time, in infinite volume (not on a torus, not in a box) | p. 6, §4; cf. p. 7 "Nor do present methods suggest how to obtain the existence of the infinite volume limit T⁴ → R⁴" |
| E2 | "non-trivial" | p. 6, §4 |
| Q1 | "A quantum field, or local quantum field operator, is an operator-valued generalized function on space-time obeying certain axioms" | p. 5, §3 |
| Q2 | "the Hilbert space H of the quantum field carry a representation of the Poincaré group (or inhomogeneous Lorentz group)" | p. 5, §3 |
| Q3 | "The Hamiltonian H and momentum P⃗ are the self-adjoint elements of the Lie algebra of the group that generate translations in time and space" | p. 5, §3 |
| Q4 | "A vacuum vector is an element of H that is invariant under the (representation of the) Poincaré group" | p. 5, §3 |
| Q5 | "the representation has positive energy, 0 ≤ H"; with p. 6: "the spectrum of H is supported in the region [0, ∞)", "HΩ = 0" | pp. 5–6 |
| Q6 | "a vacuum vector Ω ∈ H that is unique up to a phase" | p. 5, §3 |
| Q7 | "Gauge-invariant functions of the quantum fields also act as linear transformations on H and transform covariantly under the Poincaré group" | p. 5, §3 |
| Q8 | "Quantum fields in space-time regions that cannot be connected by a light signal should be independent; Gårding and Wightman formulate independence as the commuting of the field operators" | p. 5, §3 |
| AX | "Existence includes establishing axiomatic properties at least as strong as those cited in [45, 35]": read against the yardstick below, axiom by axiom | p. 6, §4 |
| F1c | "local quantum field operators in correspondence with the gauge-invariant local polynomials in the curvature F and its covariant derivatives, such as Tr F_ij F_kl(x)", with footnote 1: no natural 1–1 correspondence is required, but "the space of classical differential polynomials of dimension ≤ d does correspond to the space of local quantum operators of dimension ≤ d" | p. 6, §4 and fn. 1 |
| S1 | "Correlation functions of the quantum field operators should agree at short distances with the predictions of asymptotic freedom and perturbative renormalization theory, as described in textbooks" | p. 6, §4 |
| S2 | "Those predictions include among other things the existence of a stress tensor …" | p. 6, §4 |
| S3 | "… and an operator product expansion, having prescribed local singularities predicted by asymptotic freedom" | p. 6, §4 |
| M1 | "has a mass gap Δ > 0": "A quantum field theory has a mass gap Δ if H has no spectrum in the interval (0, Δ) for some Δ > 0" | p. 6, §4 |
| M2 | "The supremum of such Δ is the mass m, and we require m < ∞" | p. 6, §4 |
| W2c | footnote 2: "We specifically exclude weak-existence (compactness) as the solution to the existence part of the Millennium problem, unless one also uses other techniques to establish properties of the limit (such as the existence of a mass gap and the axioms)" | p. 12, fn. 2 |
| X1 | the formal theorem's own hypotheses and data that Clay does not have (each one recorded as "added hypothesis", with its direction) | — |
| X2 | every component that the formal statement chooses existentially, which Clay pins down by its text (Hilbert space, field labels, field spaces, the "character"/phase space, the coefficients, a reference theory). Could a degenerate choice satisfy the formal clause while it fails Clay's? | — |

## The axiom yardstick and interpretations

This is cert-machine's transcription, written by the drafting agent without the books, and it is NOT a quotation of [45] or
[35]. The operator has no separate copy to check it against (ruling Q8). The readers do not have [45] or [35]; both are
copyrighted books and papers, and none is fetched. Row AX is read against this list, the standard Gårding–Wightman axioms as
Streater–Wightman number them, with the Euclidean (OS) list kept for the optional OS row:

- **W0 (relativistic quantum mechanics):** a separable Hilbert space; a strongly continuous unitary representation of the
  (covering of the) proper orthochronous Poincaré group; the joint spectrum of the energy-momentum operators in the closed
  forward cone; a Poincaré-invariant vacuum, unique up to a phase.
- **W1 (domain and continuity):** the fields are operator-valued tempered distributions. For every Schwartz test f, φ(f) is
  defined on a common dense domain D that contains the vacuum and is invariant under the fields and the representation, and
  f ↦ ⟨Ψ, φ(f)Φ⟩ is a tempered distribution for Ψ, Φ ∈ D. The adjoint relation is φ(f)* ⊇ φ*(f̄) on D. The vacuum is cyclic for the
  polynomial algebra of the smeared fields.
- **W2 (transformation law):** U(a,Λ) φ(f) U(a,Λ)⁻¹ = (finite-dimensional representation) φ(f_{(a,Λ)}) on D.
- **W3 (local commutativity):** [φ(f), φ(g)] = 0 on D when the supports of f and g are spacelike separated (anticommutation for
  fermions, which pure Yang–Mills has none of).
- **OS (optional, row AX-OS):** Euclidean Schwinger functions with OS0 (temperedness with the linear growth condition of OS II),
  OS1 (Euclidean invariance), OS2 (reflection positivity), OS3 (permutation symmetry) and OS4 (cluster).

**A reader who disputes a line of this yardstick records the dispute as a note, not as a finding.** The finding column compares
the formal text with the yardstick as written. A finding that rests only on a yardstick item the Clay text itself does not state
(separability, for one) is reported as resting on that item, so that a reader of the record can weigh it.

**Interpretation I-1** (adopted): "at least as strong as those cited in [45, 35]" is met when the formal axioms are at least as
strong as W0–W3. The OS list is an optional cross-check (row AX-OS), not a second requirement. The reason: [35] gives the
equivalence of the two schemes under OS0 with linear growth, and §3 describes the Minkowski side.

**Interpretation I-2** (adopted; footnote 2, row W2c): footnote 2 is read literally. "Such as" introduces examples, so W2c is
met when the formal statement establishes the axioms for the limit object itself, beyond its bare existence by compactness. Each
reader records separately, in the note, whether the absence of a mass gap also bears on W2c.

## The formal statements to be read (pinned)

**F1-A, the October package** (OpenAI's submission of 27/28 Oct): github.com/yang-mills-group/OpenAI-YM-20261028 at
**3456e5e75cf8d4cd558955a5c7638fba2d68f464** (tree 7f4a40cdb1b5fc1586d9a2619be308dd28f45fe9, 9,508 files; every file matches the
archive's own `SOURCES.sha256`, 9,507 lines). It is byte-identical to `submissions/openai-20261028/submission/` of
github.com/yang-mills-group/YM at 319ecd52. Its four statement files are byte-identical to `Lean/` in
github.com/hairer/humanise-yang-mills at 91f04dec, which pins the same revision 3456e5e7. Lean `leanprover/lean4:v4.32.0`; Mathlib
**81a5d257c8e410db227a6665ed08f64fea08e997**. The reference statement has a Mathlib-only import closure of four files, 613 lines:

| file | lines | sha256 | the reader's entry point |
|---|---|---|---|
| `Challenge.lean` | 6 | d31b227db6e6e1f2aa5eaa66d3b004609fe7470dc2ac3825e0dce882a5fa4fe9 | `theorem YangMills.jointExistence : YangMills.JointExistence` (5–6) |
| `ChallengeSpec.lean` | 190 | e48b0be2b72d16b9b87c6c1923b3ae814270387bf9312b5cb0661dfa3e243749 | `JointExistence` (186–188); `WilsonRegularity` (12–22); `Hierarchy` (24–48); `OperatorProductExpansion` (70–80); `Reconstructed` (117–143); `traceTwo`, `Mode`, `wickProfile` (145–166); `TraceTest` (168–175); `Properties` (177–181) |
| `PublicWilson.lean` | 92 | c1542c816cd42d23448b66b4cb021c7f3bdad64b64f1c643dde27147ce0c3233 | `wilsonLaw` (29–33), `WilsonFamily` (35–), `separated` (59), `SeparatedTest` (73), `Converges` (85–91) |
| `PublicTheory.lean` | 325 | 94111ad258b4218a263fcc0a7136446d5a6eff0e090809b72036fb3a7aecfff8 | `GaugeGroup` (25–33), `IsSimple` (39–45), space-time and tests (51–75), `HilbertSpace` (79–), `FieldSystem` (105–), `DomainAxioms` (127–), `AdjointAxiom` (136–), `LocalCommutativity` (149–), `Faithful` (159–), `TranslationAction` (169–), `EnergyMomentumMeasure` (180–), `PoincareAction` (219–), `WightmanTheory` (255–262), `W0`–`W3`, `Axioms` (270–319) |

The solution (`Solution.lean`, 10 lines, sha256 1838214ba7159a2babe703000cfd9c43905fb909c1f27b73c46aae48c11ece24) and OpenAI's
`comparator.json` (sha256 23e159f10cdb40b780ad8b42a2fc62d2f8e995ee932d955c97e54526d476b967) are named for identification only.
The readers do not get them. `PublicTheory.lean:3–6` says that its definitions were "adapted from an earlier challenge, commit
eea94292e31734d46498be7836d7e8fa50ca8cd2". That challenge's repository is not located and is not chased in this lane (ruling Q9).

**F1-B, the November package** (OpenAI's submission of 4 Nov): github.com/yang-mills-group/OpenAI-YM-20261104 at
**c1bb5a5566b2bad9d593980d470439f815895317** (tree 2199e4c9b87901b5047cd25db546940d077d470b, 37,674 files; every file matches its
`SOURCES.sha256`). Lean v4.32.0 and Mathlib 81a5d257, as in October. The statement is `lean/Comparators/Existence/Challenge.lean:5–7`:

```
theorem YangMills.jointExistence (g : YangMills.GaugeGroup) (simple : g.IsSimple) :
    ∃ (free : YangMills.Maxwell.Reference g) (run : YangMills.Wilson.Construction g),
      run.Realizes free
```

Its import closure is 19 project files, 1,677 lines, Mathlib-only outside the project, every one pinned:

| file (under `lean/`) | lines | sha256 |
|---|---|---|
| `Comparators/Existence/Challenge.lean` | 8 | 039fa9bddbd7a83b361e1d397a70ccfe18cee981a9973230051c80ec8a26b5bc |
| `YangMills/CorrelationHierarchy.lean` | 201 | 174fd4ac134146f62afe64c479962e2d507b2e51d25560a4442f8c989201efdb |
| `YangMills/CutoffTrajectory.lean` | 41 | a79e6621529bca492c654740eae86ede5ef385f176010d12074313b459446614 |
| `YangMills/Existence.lean` | 49 | 19ac8b8e3f682dcd423b1b6215a4b30adfa25ab0d010ca66e4b94ad7fe635480 |
| `YangMills/FieldMeasurements.lean` | 36 | db7f188bdcf845470fd0f4d3dc62afbc16d8f48ba5197e3d2357e3652ab97711 |
| `YangMills/FiniteVolume.lean` | 44 | 8b201d3929b72c9a9f05d51c2831b3be75a60e086d0945421fbd7e820c9a1167 |
| `YangMills/FreeFields.lean` | 112 | dd59f0b5ce36f0ce38b8a7720a34dce45fab432884cdc5b52187dd7c48f260da |
| `YangMills/Geometry.lean` | 75 | 207f1af64eb4873a2d0cef0fd6adcfd03daa8de40dc1d4849dcfe1102c2d99ae |
| `YangMills/LatticeFields.lean` | 86 | 2cb992ddc5e75993c0a4fbfb4e9a032475078533b9abb0b850d3f3bd0bc05d40 |
| `YangMills/OPECoefficientLaws.lean` | 86 | c3418f81f1102133b3864aeeb9cf1f6a91ba66727f0a2298a9042418d4de9e82 |
| `YangMills/Phases.lean` | 50 | 5aa8b8ef0497961e86b36ad5b4eeae7062d6ba9e79f9617aa790d66990ec7d04 |
| `YangMills/PhysicalOPE/PowerTrees.lean` | 84 | 9fcbb42bd0e2b9762feb8b368c8fb869f56c3b77e24354ceb5897d054d9d2f1b |
| `YangMills/PhysicalOPE/Tree.lean` | 68 | 47a862922b143b3b374ec7cd261b78f1909f269ec8e4fdd1fa7d23e7ec10a768 |
| `YangMills/ShortDistance.lean` | 110 | db5688c738a65e521e6b830c92e3bf90f0b47347f5240ed96d6d1b5cff654200 |
| `YangMills/StressTensor.lean` | 94 | ec5830f3da40d32d13cacf3b2fd2abf85cbd6d694a0e998f5e734964e2036bdd |
| `YangMills/VacuumReconstruction.lean` | 152 | 4e390788e9014161bad873f04fb1d73dded96a165638311db8efce18d7832ad3 |
| `YangMills/VolumeLimit.lean` | 19 | 48871fef2221e415e2c3b514601c45a96bed6226a71e15e51434fcb08b9d0941 |
| `YangMills/Wightman.lean` | 283 | d31403bbdb6fd7976832957af82e5c2f54b7eca2f4327fc23f42f8a4bf51d9fd |
| `YangMills/WilsonLattice.lean` | 79 | 4837b8c59f46fd5b812493c5909ca8042eea189bbe948a70b4796155cbc95090 |

Entry points: `Existence.lean:20–37` (`ContinuumLimit`, 13 fields) and `:41–46` (`Construction.Realizes`); `VolumeLimit.lean:14–16`
(`Construction`); `FreeFields.lean:30, 99` (`Maxwell.Coordinates`, `Maxwell.Reference`); `ShortDistance.lean:15, 98`
(`Coordinates`, `MaxwellLimit`); `CorrelationHierarchy.lean:24, 117, 177` (`Hierarchy`, `Reconstructed`, `TraceTest`);
`Wightman.lean:213–283` (`WightmanTheory`, `W0`–`W3`, `Axioms`). Measured with `diff`, not read: `Wightman.lean` from
`structure HilbertSpace` to the end is textually identical to `PublicTheory.lean` over the same span, and `GaugeGroup`/`IsSimple`
are identical too. `Reconstructed` differs from October in one binder type (`SpatialPoints` for `OPESpacePoints`), and November
adds `stressTrace`/`centeredTrace` as definitions.

**Mathlib** at **81a5d257c8e410db227a6665ed08f64fea08e997** (2026-07-13, "chore: bump toolchain to v4.32.0 (#41690)"; tree
5ea66b811b8461daae82f14d356fed2a287d7c40). It was fetched on 2026-12-01 at about 01:12 UTC as a depth-1, blobless, sparse
checkout of `/Mathlib/`, `/Mathlib.lean` and `/LICENSE`: 8,276 files, the full set the tree lists under those paths. The readers
get the whole `Mathlib/` source tree, so that no definition chain is cut. Every file's sha256 is in the reader-input manifest
below. The files where the names the statements use are defined (located by a search, not read; a reader may need others):

| Mathlib file (at 81a5d257) | sha256 | defines (line) |
|---|---|---|
| `Mathlib/Analysis/Distribution/SchwartzSpace/Basic.lean` | 45c747f0574f6cad429f99f2aa297d752d847c66b7ae1b85a7d93b9f51b78453 | `SchwartzMap` (78) |
| `Mathlib/Analysis/Distribution/TestFunction.lean` | a5865ff52a11a404a6cd9a818b286b5486a2c0c59a9f3ca9c06e7fa2314032e1 | `TestFunction` (67) |
| `Mathlib/MeasureTheory/Measure/CharacteristicFunction/Basic.lean` | c906994c5e0b594f4ab3ae705f997790b4f4f128a6cf76c8ab7c2d102e449eef | `charFun` (126) |
| `Mathlib/LinearAlgebra/UnitaryGroup.lean` | 0136abe584007ffe1b9e9b0016b792ed92bc2de36fa710e87af9cb87d0808f93 | `Matrix.unitaryGroup` (60) |
| `Mathlib/Analysis/Normed/Algebra/Exponential.lean` | ee09e56f7a0d877d9983340b322f8e42cb59f9debb35d44e8003081bd60abe3f | `NormedSpace.exp` (127) |
| `Mathlib/Analysis/InnerProductSpace/PiL2.lean` | d3f6ab1ddf3d708a90bbde43a4620efc202282158f72b7376bcea83c996c23d1 | `EuclideanSpace` (112) |
| `Mathlib/Analysis/Normed/Lp/PiLp.lean` | f168484afb7795576a991dd3f404ef1896690351b372639dfab4719939d6791c | `PiLp` (85) |
| `Mathlib/Analysis/Calculus/ContDiff/Defs.lean` | 5d2f01069c6265873a372d4aed746c5d3411073b8acb108a180d02a84c832dca | `ContDiffOn` (471), `ContDiff` (1067) |
| `Mathlib/Analysis/Calculus/FDeriv/Defs.lean` | 82628404673d0691bdfdfb757cce7308a628abcdff75f1909611efa44d105a9b | `fderiv` (158), `DifferentiableOn` (162) |
| `Mathlib/Analysis/Calculus/ContDiff/FTaylorSeries.lean` | 8c82bcae96ad4759777af750ea750ffe9af2721914dde7a4ce7438ac5940c9af | `iteratedFDeriv` (803) |
| `Mathlib/Topology/Sets/Opens.lean` | c8db91c722d1752282c3c02434273810bdcc5d286972b143e5ad9bbb9eaa8c7d | `Opens` (65) |
| `Mathlib/Topology/Defs/Filter.lean` | 33031505891dbb2e66ef00412c53da6b51100724265221b43cc2f0758ebc111c | `nhdsWithin` (138), `IsCompact` (276), `CompactSpace` (282) |
| `Mathlib/MeasureTheory/Constructions/Pi.lean` | 56cfeee42d092b72fcc531b1932ec6cf09b2e95394a4f013c1e4ce8c2772e472 | `Measure.pi` (210) |
| `Mathlib/MeasureTheory/Measure/WithDensity.lean` | 42ca214d472e0137223491fbeed594c5cbc511ab02b0af1b82a20c10cc0a2ec9 | `Measure.withDensity` (39) |
| `Mathlib/MeasureTheory/Integral/Bochner/Basic.lean` | 87a4e4904132b77e04759b119b84fd3c08bec6639ae6f9953ece518b6b36ce04 | `integral` (156) |
| `Mathlib/MeasureTheory/Measure/Typeclasses/Probability.lean` | ffdd255936488de3042812bbfd46aabe4beef01608cd356c50c9af25aea491cd | `IsProbabilityMeasure` (64) |
| `Mathlib/MeasureTheory/Measure/OpenPos.lean` | 3b8a070bfcf1306cb5e61fe48900b02b351a9fb600dd5e33a852461a1f13f5f7 | `IsOpenPosMeasure` (39) |
| `Mathlib/MeasureTheory/Group/Measure.lean` | 542a1a23c0f2b2fe597e2c0ec1506e526d51a14d573a8be6e1b621e68dbb81e7 | `IsHaarMeasure` (775) |
| `Mathlib/Topology/Algebra/Module/ContinuousLinearMap/Basic.lean` | 5843e0eb85bd4c53103f38955584b8f64eee8ddc1638a62daa4019219db9a8c5 | `ContinuousLinearMap` (61) |
| `Mathlib/Topology/Algebra/Module/Multilinear/Basic.lean` | 760da8a129b2f7896e20eb767c785886da4b41cafbee61ff9fad1eda788eb67f | `ContinuousMultilinearMap` (51) |
| `Mathlib/Data/ZMod/Defs.lean` | 7c3719a4e2c38f9549f5f61a0882fa10e220505dc4b61968186d0a4d30f335f1 | `ZMod` (141) |
| `Mathlib/LinearAlgebra/Dimension/Finrank.lean` | 4ab91c2b2e2d56f24c0260f25d55a31042cac8112a943a7c877594528c363e21 | `Module.finrank` (62) |
| `Mathlib/Algebra/MvPolynomial/Basic.lean` | 27d8f659aaec2e3ed366b131784a3c63f2e5010c12ab0a6505a0b93a1ce490a0 | `MvPolynomial` (82) |
| `Mathlib/Order/Filter/Defs.lean` | e4fc9f353682f0d7d3fffb54db70ca89522879a159102d66309d475cb3857212 | `Filter` (74), `Tendsto` (321) |

**Out of the Clay comparison (located, not read):**

- `YangMills.perturbativeMatching` (`lean/Comparators/Matching/Challenge.lean:9–11`, sha256
  5ad900414a9d17284baff05f3fc5fb4837c19d7336d5b7424cb13a8070175a06; closure 331 files, 26,144 lines). It is out by ruling Q4. Row
  S1 is read against what Existence states.
- OpenAI's massive QCD, `YM.Massive.interacting_six : YM.Massive.Goal` (github.com/yang-mills-group/OpenAI-QCD-20261104 at
  53f81cafe5cb9cd18cd0d5b49b8364cce50a0fe7, `comparator/frozen/Challenge.lean:5`, `proof/YM/Massive/Target/Statement.lean:58`).
- Chiral SU(5), `ChiralSU5.exists_interacting_three_generation_theory_with_exact_running` (github.com/yang-mills-group/OpenAI-chiral-20261115
  at 986dd35e0c0c930b90b0cd5886fb066ff7126be0, `SU5ExactJointChallenge.lean:4–5`, `SU5ExactJointTarget.lean:99`).

QCD and chiral SU(5) have matter fields, and Clay's problem is pure Yang–Mills; Jaffe–Witten p. 7 lists "other four-dimensional
gauge theories (incorporating additional fields that preserve asymptotic freedom)" among the "natural extensions", not the problem.

## The reading rule (the third column)

The formal statements have the shape **∀ G (in the formal class), ∃ witness with properties P**. The direction rule,
transposed from ns-unforced F1, where the shape was ∃ data ¬∃ solution:

- **match**: the formal clause says what Clay's says.
- **STRONGER** (harmless): the formal statement asks more. It covers a larger class of G, or requires of the witness a property
  that implies Clay's, or pins down a component that Clay leaves free (for example, a lattice origin). It is recorded, never
  counted against.
- **WEAKER** (a fidelity failure for that clause): the formal statement asks less. It covers a smaller class of G, or requires a
  property that Clay's does not imply. Or it leaves existentially free a component that Clay's text fixes, so that a witness can
  meet the formal clause without meeting Clay's.
- **added hypothesis**: the theorem assumes something Clay's statement does not (row X1). The note states whether the hypothesis
  is a faithful encoding of "compact simple" or narrows it, in which case the row is also WEAKER.
- **missing clause**: Clay's clause has no formal counterpart.

**The degenerate-witness rule** (the existence-theorem analogue of ns-unforced's junk-value rule). For each structure the
witness supplies, the note says whether a trivial or degenerate instance (a zero-dimensional Hilbert space, an empty or
one-element label space, a zero field, a one-point character space, a field system whose `field` map is zero, a junk value of a
Mathlib derivative or integral) could satisfy the formal clause. If one could, and if another clause does not block it, the
clause is WEAKER. Clauses E2 ("non-trivial") and F1c (field content) are where this bites.

**Docstrings are not the formal text.** The `/-- … -/` comments in the statement files are the claimant's prose. A reader may use
them to find a definition, never to fix what it means.

## The readers

Two readers, **two fresh Claude agents** (the operator's choice for this lane, confirmed with ruling Q11), each started with the
same prompt and run in parallel. They fill `F1-template.md` (sha256 664097e508d6023d693fb06c7ef291defd3ea77bbe63a13e8ed8f676abfc531a), each in its own copy:
`corpus/ym-fidelity/F1-reader-A.md` and `corpus/ym-fidelity/F1-reader-B.md`.

**Confinement.** Each reader opens only the reader-input folder `~/Projects/ym-scout/readers-input/` (outside the repository) and
writes only its own copy. The folder holds:

- `clay/clay-jaffe-witten-yangmills.pdf`, the pinned Clay text;
- `yardstick.md`, a byte-for-byte extract of the section "The axiom yardstick and interpretations" above;
- `F1-template.md`, the same bytes as `corpus/ym-fidelity/F1-template.md`;
- `A-october/`, the four October statement files;
- `B-november/lean/…`, the 19 November closure files;
- `mathlib-81a5d257/`, Mathlib's source tree at 81a5d257;
- `MANIFEST.sha256`, the sha256 of every other file in the folder (`LC_ALL=C` sorted, `shasum -a 256` format). The manifest has
  8302 lines, and its own sha256 is **c05756a6416047320b9215cd49501f27acb28ab89240c1bce2c1945ad2ea63de**.

The readers run without web tools. Neither sees:

- the other reader's copy;
- this file beyond `yardstick.md`;
- the Phase A report (`notes/ym-fidelity-2026-11-30/`), the targets.json row and `notes/physics-scout-2026-11-29/`;
- the claimant group's assessments, READMEs, check scopes, evidence records or review repositories, including the group's DMY OS
  bridge `CompleteOS.lean` (ruling Q3);
- OpenAI's READMEs, NOTES and informal manuscripts, Hairer's monograph, Armstrong's informalization, and any press or blog
  coverage.

Before a reader starts, the control room re-checks the manifest (`shasum -a 256 -c MANIFEST.sha256`, every line OK) and the
manifest's own sha256 against this file. The control room seals each returned copy (sha256 + OpenTimestamps) before it opens the
other.

## Verdict words and how they are reached

Per clause and per package, the two readers' findings are compared mechanically:

- **Agreement:** both readers give the same finding word. That is the row's finding.
- **One WEAKER, one not:** a third reading of that clause alone, by a third fresh Claude agent that sees the two notes for that
  row (not the rest of either copy), recorded as a dated amendment. The majority stands. If the third reading does not settle it,
  the row is **unresolved**.
- **Other disagreements** (match vs STRONGER, or a difference in the file:line cited) are recorded side by side and change no
  verdict.
- A dispute of the yardstick itself is a note (see above) and never changes a finding.

The lane's verdicts, each stated with the clauses it rests on:

- **F1-EXIST (A) and F1-EXIST (B), the existence half** (G1, E1, E2, Q1–Q8, AX, F1c, S1–S3, W2c, X1, X2):
  **CERTIFIED (reading)** when both readers find every one of these clauses a match or STRONGER, with every added hypothesis
  recorded and none narrowing. **REFUSED (reading)**, with the clauses named, when a clause is WEAKER or missing by agreement or
  by the third reading, or is unresolved.
- **F1-GAP, the mass gap** (M1, M2): pre-stated as **missing, as the claimants say** (ruling Q2). It is recorded as REFUSED
  (reading), "mass gap not claimed and not stated", in the claimants' own words, and every record of this lane leads with it. It is
  **never** called a refutation of anything.
- **F1-CLAY, the full Millennium statement**: the conjunction. It is REFUSED (reading) whenever F1-GAP is. The record then says
  which half carries the refusal.
- REFUTED is not a word of this lane. A reading proves nothing false.

## Rulings (the operator's answers to the Phase A questions, 2026-12-01 UTC; recommendations accepted)

- **Q1.** Both packages are read: A (October `JointExistence`, the theorem the group assessed and Hairer is humanising) and B
  (November `jointExistence`). QCD and chiral SU(5) are out.
- **Q2.** The mass gap is pre-stated as "missing, as the claimants say": REFUSED (reading), never refuted.
- **Q3.** Interpretation I-1. The OS list is an optional row, and the readers do not get the group's DMY OS bridge. A later F1-OS
  reading of it enters only by amendment.
- **Q4.** `perturbativeMatching` is out of F1.
- **Q5.** The reader-input folder with its manifest, outside the repository; no web tools.
- **Q6.** The 19 November files and the Mathlib files are hashed into this file (above) and into the manifest.
- **Q7.** WEAKER-vs-not splits go to a third fresh Claude agent that sees only that row's two notes.
- **Q8.** The yardstick stays, disclosed as the drafting agent's transcription. A reader who disputes a yardstick line records
  it as a note, not a verdict.
- **Q9.** The "earlier challenge" eea94292 is not chased in this lane.
- **Q10.** Interpretation I-2 for footnote 2.
- **Q11.** Two fresh Claude agents (see Disclosures).
- **Q12.** Arthur Jaffe's role is disclosed (see Disclosures). Public wording: "read against the published problem description",
  never "Clay ruling".
- **Q13.** The Clay PDF is committed with this file, following `corpus/navier-stokes/statements/clay-fefferman-navierstokes.pdf`.
- **Q14.** F1 runs as soon as this file is sealed. The kernel half waits for a pod and its own pre-registration.

## Disclosures

- **Arthur Jaffe**, co-author of the Clay problem description, is one of the four people who prepared the claimant group's
  Assessment 1 ("This document was prepared by Michael R. Douglas, Arthur Jaffe, Ron Nissim and Fred Rajasekaran",
  `yang-mills-group/YM/docs/assessment-1.pdf`, sha256 8e658c00900bf723cbe90436eb1f78fca4f287e008a85c21fdceaf59e61db219). That
  assessment says that "OpenAI's construction does not certify the full Jaffe–Witten problem: no mass gap is claimed". This lane is
  an independent reading of the published text. It has no authority over the problem's authors, and it is never presented as a
  Clay ruling.
- **The model families.** The same acknowledgements say: "We used OpenAI's Astra to help translate the Lean … We used
  **Anthropic's Fable** to give feedback on this document." This lane's readers are Claude agents (Anthropic). Astra is not a
  reader: it is the claimant's model, and the group used it to digest the Lean.
- **The drafting agent** read the claimant group's assessments and READMEs while it drafted this file (the list is in the Phase A
  report). It is not a reader. Its only inputs to the readers are the clause list and the yardstick above.

## What this lane does NOT establish

- **That Lean accepts anything.** No build, no `#print axioms`, no Comparator, no second kernel. Those rows need a pod (a fresh
  Linux build, Comparator in a real sandbox, nanoda/lean4lean, a deterministic re-export for the chiral hash mismatch). They are a
  later lane under their own pre-registration.
- That the proofs are correct, or that the 100,168 declarations behind the October theorem say anything beyond the statement.
- That the November perturbative reference is textbook perturbation theory (the claimant group's own open "human review" item).
  Nor anything about QCD or chiral SU(5).
- Uniqueness of the infinite-volume limit, the mass gap or confinement. None is claimed.
- The meaning of [45] and [35] beyond the written yardstick.
- Anything about OpenAI's process, the role of the model, or the appointed group's independence.

## What is published

Nothing without the operator's word. Records go under `corpus/ym-fidelity/`. Public wording says "read against the published
problem description", never "Clay ruling". Any text to the claimants, the group, Hairer or the Lean community is a facts sheet the
operator writes in his own words (the Lean-community rule). No issue, comment or post is made.
