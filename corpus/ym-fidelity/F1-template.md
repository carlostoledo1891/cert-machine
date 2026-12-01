# F1: statement fidelity, Jaffe–Witten "Yang–Mills Existence and Mass Gap" vs OpenAI's formal statements (EMPTY TEMPLATE)

Reader: ____________ (name or model, and how it was run)   Date and time (date -u): ____________

Each of the two readers fills a COPY of this file (`F1-reader-A.md`, `F1-reader-B.md`). Do not look at the other copy, at any
earlier reading by the control room, at the Phase A report, at the claimant group's assessments, READMEs or check documents, at
OpenAI's READMEs or manuscripts, at Hairer's or Armstrong's documents, or at any coverage. Return the copy unchanged except for the
cells, the verdict lines and the reader line.

## What to read (pins; open nothing else for this table)

Everything is in the reader-input folder (`~/Projects/ym-scout/readers-input/`). Its `MANIFEST.sha256` gives the sha256 of
every file. Open nothing outside that folder, and use no web access.

- `clay/clay-jaffe-witten-yangmills.pdf`, the Clay problem description (sha256
  3558403ca14c11e382f73a09e548222708540bfdf478cf96aa11c52d43e23e09): §3 "Quantum Fields" (pp. 5–6), §4 "The Problem" (p. 6)
  with footnote 1, §5's first paragraph (p. 6), and footnote 2 (p. 12). Read the rest of the paper only for context.
- `yardstick.md`, the axiom yardstick W0–W3 (and the optional OS list) with the interpretations I-1 and I-2. It is a verbatim
  extract of the pre-registration. Row AX is read against it, axiom by axiom. **If you dispute a line of the yardstick itself,
  record that as a note, not as a finding**: the finding column compares the formal text with the yardstick as written.
- `A-october/`, **Package A** (October): github.com/yang-mills-group/OpenAI-YM-20261028 at
  3456e5e75cf8d4cd558955a5c7638fba2d68f464, with `Challenge.lean` (d31b227d…), `ChallengeSpec.lean` (e48b0be2…),
  `PublicWilson.lean` (c1542c81…) and `PublicTheory.lean` (94111ad2…). These four files are the whole import closure of the
  statement, apart from Mathlib.
- `B-november/`, **Package B** (November): github.com/yang-mills-group/OpenAI-YM-20261104 at
  c1bb5a5566b2bad9d593980d470439f815895317, with `lean/Comparators/Existence/Challenge.lean` (039fa9bd…) and the 18
  `lean/YangMills/*.lean` files of its import closure. Cite paths as `lean/…`, the repository's own paths.
- `mathlib-81a5d257/`: Mathlib's `Mathlib/` source tree, `Mathlib.lean` and `LICENSE` at
  81a5d257c8e410db227a6665ed08f64fea08e997. Use it for every Mathlib name the formal text uses, and cite `Mathlib/…:line`.

Docstrings (`/-- … -/`) are the claimant's prose, not the formal text. Use them to find things, never to settle a meaning.

## The rule for the third column ("finding")

The formal statements have the shape ∀ G (formal class), ∃ witness with properties P.

- **match**: the formal clause says what Clay's says.
- **STRONGER**: the formal statement asks more (a larger class of G; a property that implies Clay's; a component pinned that
  Clay leaves free). Harmless. Say what the extra content is.
- **WEAKER**: the formal statement asks less (a smaller class of G; a property that Clay's does not imply; a component left
  existentially free that Clay's text fixes). This is a fidelity failure. Say exactly what a witness could do that meets the formal
  clause and fails Clay's.
- **added hypothesis**: the theorem assumes something Clay's statement does not. Say whether it is a faithful encoding or
  narrows the class, in which case also write WEAKER.
- **missing clause**: Clay's clause has no formal counterpart.
- **The degenerate-witness question**, for every clause the witness supplies: could a trivial or degenerate instance (a zero or
  one-dimensional Hilbert space, an empty label space, a zero field map, a one-point phase space, a junk value of a Mathlib
  derivative, integral or limit) satisfy the formal clause? If yes, which other formal clause, if any, blocks it? Answer in the
  note.

## Table A: Package A, `YangMills.jointExistence : YangMills.JointExistence` (ChallengeSpec.lean:186–188)

| Clay clause | formal text (file:line at 3456e5e7) | finding | note |
|---|---|---|---|
| G1 "for any compact simple gauge group G" (p. 6) | | | |
| G1a the formal gauge-group class: `GaugeGroup` (a closed subgroup of a unitary group with its Lie algebra) and `IsSimple`: is every compact simple G covered, and is anything that is not compact simple covered? | | | |
| E1 "exists on R⁴": Minkowski R⁴, infinite volume | | | |
| E1a the quantifier shape: Clay ∀G ∃ theory; the formal ∀G ∃ family ∀ volume sequence ∃ subsequence ∃ hierarchy | | | |
| E2 "non-trivial" (p. 6) | | | |
| Q1 a quantum field is an operator-valued generalized function on space-time (p. 5) | | | |
| Q2 H carries a representation of the Poincaré group (p. 5) | | | |
| Q3 H and P⃗ the self-adjoint generators of time and space translations (p. 5) | | | |
| Q4 a Poincaré-invariant vacuum vector (p. 5) | | | |
| Q5 positive energy 0 ≤ H, spectrum of H in [0, ∞), HΩ = 0 (pp. 5–6) | | | |
| Q6 the vacuum unique up to a phase (p. 5) | | | |
| Q7 gauge-invariant functions of the fields act on H and transform covariantly (p. 5) | | | |
| Q8 spacelike-separated fields commute (p. 5) | | | |
| AX-W0 yardstick W0 (Hilbert space, unitary continuous Poincaré representation, spectrum in the closed forward cone, unique invariant vacuum) | | | |
| AX-W1 yardstick W1 (tempered operator-valued distributions, common dense invariant domain containing the vacuum, adjoint relation, cyclic vacuum) | | | |
| AX-W2 yardstick W2 (covariance of the fields) | | | |
| AX-W3 yardstick W3 (local commutativity) | | | |
| AX-OS (optional) the OS list: does the formal statement state Euclidean OS0–OS4 for the theory, and for which fields? | | | |
| F1c local operators in correspondence with the gauge-invariant local polynomials in F and its covariant derivatives; fn. 1: dimension ≤ d ↔ dimension ≤ d (p. 6) | | | |
| F1c-a is the theory tied to Yang–Mills at all (the Wilson action, the group G) or only to "a" theory with the listed properties? | | | |
| S1 short-distance agreement with asymptotic freedom and perturbative renormalization theory (p. 6) | | | |
| S2 a stress tensor (p. 6) | | | |
| S3 an operator product expansion with the local singularities predicted by asymptotic freedom (p. 6) | | | |
| M1 mass gap: H has no spectrum in (0, Δ) for some Δ > 0 (p. 6) | | | |
| M2 the mass m = sup Δ < ∞ (p. 6) | | | |
| W2c fn. 2: weak existence (compactness) excluded "unless one also uses other techniques to establish properties of the limit (such as the existence of a mass gap and the axioms)" (p. 12) | | | |
| X1 the theorem's own hypotheses and data beyond Clay's (`g.IsSimple`; the `GaugeGroup` structure's fields; the Wilson-family clauses `WilsonRegularity`, `Converges`) | | | |
| X2 every component of `Hierarchy` the witness chooses (H, labels, theory, Field, toLabel, project, Character, phaseMeasure, selected, correlation, continuation, Channel, actor, coefficient, centeredTrace): which are constrained by `Properties`, and which could be degenerate? | | | |

Verdict line A (existence half: G1–E2, Q1–Q8, AX-W0–W3, F1c, S1–S3, W2c, X1, X2): ____________ (every clause match or STRONGER,
every added hypothesis recorded and none narrowing: yes / no, with the clauses that are not)

Verdict line A (mass gap, M1–M2): ____________

## Table B: Package B, `YangMills.jointExistence (g) (simple : g.IsSimple) : ∃ free run, run.Realizes free` (lean/Comparators/Existence/Challenge.lean:5–7)

| Clay clause | formal text (file:line at c1bb5a55) | finding | note |
|---|---|---|---|
| G1 "for any compact simple gauge group G" | | | |
| G1a the formal gauge-group class (`Geometry.lean`) | | | |
| E1 "exists on R⁴": Minkowski R⁴, infinite volume | | | |
| E1a the quantifier shape (∀G ∃ reference ∃ construction; `Realizes`: ∀ volume sequence, the construction's own refinement) | | | |
| E2 "non-trivial" | | | |
| Q1 operator-valued generalized functions | | | |
| Q2 Poincaré representation on H | | | |
| Q3 H, P⃗ generators | | | |
| Q4 Poincaré-invariant vacuum | | | |
| Q5 positive energy | | | |
| Q6 vacuum unique up to a phase | | | |
| Q7 gauge-invariant functions act covariantly | | | |
| Q8 spacelike commutativity | | | |
| AX-W0 | | | |
| AX-W1 | | | |
| AX-W2 | | | |
| AX-W3 | | | |
| AX-OS (optional) | | | |
| F1c field content ↔ gauge-invariant polynomials in F and covariant derivatives; fn. 1 | | | |
| F1c-a tied to Yang–Mills (the Wilson action, the group G, the `Maxwell.Reference`) or to "a" theory? | | | |
| S1 short-distance agreement with asymptotic freedom and perturbative renormalization (here: `ShortDistance.MaxwellLimit`, field `ultraviolet`) | | | |
| S2 a stress tensor (`ward`, `StressTensor.lean`) | | | |
| S3 OPE with predicted singularities (`ope`, `coefficients`, `fusionTrees`) | | | |
| M1 mass gap | | | |
| M2 m < ∞ | | | |
| W2c fn. 2: weak existence excluded unless properties of the limit are established | | | |
| X1 the theorem's own hypotheses and data (`simple`; the existential `free : Maxwell.Reference g`: who chooses the reference the ultraviolet limit is measured against?) | | | |
| X2 the components the witness chooses (`Construction`, `WilsonData`, `PeriodPointTable`, `Hierarchy`, `Reconstruction.Phases`): which could be degenerate? | | | |

Verdict line B (existence half): ____________

Verdict line B (mass gap): ____________

## The formal definitions themselves (both packages; one row per definition, A and B in the same row when they are the same text)

| formal definition (file:line) | what it should be | match / STRONGER / WEAKER | note (Mathlib file:line at 81a5d257; the degenerate-witness direction) |
|---|---|---|---|
| `Spacetime`, `Space`, `time`, `spatial`, `minkowskiSquare`, `spacelike`, `forwardCone` | Minkowski R⁴ with its causal structure | | |
| `TestFunction` (`SchwartzMap Spacetime ℂ`) | Schwartz test functions on R⁴ | | |
| `HilbertSpace` | a complex (separable?) Hilbert space | | |
| `FieldSystem`, `vacuumExpectation` | fields smeared with tests, on a domain, with a vacuum | | |
| `DomainAxioms` | W1: dense invariant domain, normalized cyclic vacuum, temperedness | | |
| `AdjointAxiom` | W1: the adjoint relation | | |
| `LocalCommutativity`, `SpacelikeSeparated` | W3 | | |
| `Faithful` | (not a Wightman axiom: say what it adds) | | |
| `TranslationAction` | the unitary, strongly continuous translation group | | |
| `EnergyMomentumMeasure` | the joint spectral measure of (H, P⃗) | | |
| `ProperLorentz`, `PoincareAction` | the proper orthochronous Poincaré group acting on states, labels and tests | | |
| `WightmanTheory` | the data of a Wightman QFT | | |
| `W0` | yardstick W0 | | |
| `W1` | yardstick W1 | | |
| `W2` | yardstick W2 | | |
| `W3` | yardstick W3 | | |
| `Axioms` | W0 ∧ W1 ∧ W2 ∧ W3 | | |
| `GaugeGroup`, `IsSimple` | a compact simple Lie group G | | |
| `wilsonLaw`, `WilsonFamily`, `Converges` | (added content: the lattice origin; say what it pins down) | | |
| `Hierarchy`, `Reconstructed` | the theory and its relation to the Wightman data | | |
| `TraceTest` (and B's `centeredTrace`) | (the non-triviality test: does it imply E2?) | | |
| B only: `Maxwell.Reference`, `ShortDistance.MaxwellLimit` | the free-field reference for S1 | | |
| B only: `ContinuumLimit`, `Construction.Realizes` | the existence statement | | |

Anything else the reader found (a clause of either statement not covered by a row above):

