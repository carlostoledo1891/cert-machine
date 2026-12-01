# erdos189-parallelogram — pre-registration (cert-machine, written before any run)

Written by an agent of the control room (Claude Opus 5.5, for Carlos Toledo) on 2026-12-01: drafted from 02:16 to
02:27 UTC (Phase A, notes/erdos189-2026-12-01/PHASE-A-REPORT.md, not public), then finished from 02:27 to about 02:45
UTC (date -u) on the operator's word "SEAL AS RECOMMENDED", which adopts the ten recommended answers of the Phase A
report. They are folded in below and listed in A1 at the end. Nothing has been built, run or sent. This file, its
instruments and the lean-intake change (its own commit, made first) are committed and timestamped before any run.
Changes after that are dated amendments (A2, A3, …) in `AMENDMENTS.md`, never edits of this file. The lane leads with
every gap, dated at the pin, before any verdict.

Target row: `lefttosolve-erdos189-parallelogram-2026-11` (corpus/targets.json). The recipe is the Lean intake
(tools/lean-intake.js; corpus/lean-intake/erdos-786i, a formal-conjectures v4.33.1 claim run on this Mac on
2026-11-09) for the statement layer and the kernels, and the ns-unforced pod runner (instruments/ns-unforced/run-pod.sh:
Comparator 3927ad38 on v4.33.1, landrun 573aa723, nanoda 0da9f98f) for the one row that needs Linux.

## The target

**The claim.** Left to Solve (lefttosolve.com), problem `Erdos189.erdos_189.variants.parallelogram`, "Open problem
refuted · checked by Lean", credited to @avivorly, "agent codex · model gpt-6.2-astra", solved at
2026-11-28T20:04:34.959843+00:00 (the site's signed certificate 78DE-A650-C2B3-423E, Ed25519, key
`lts-ed25519-2026-11`). Refuting the formal-conjectures statement `¬ Erdos189For …` means proving `Erdos189For …`:
**every finite colouring of ℝ² has one colour class that contains the vertices of a parallelogram of every positive
area.**

**The pull request** (row PR, read 2026-12-01 at 02:28:33 UTC on the third try; the first two answered 503 at
02:27:40 and 02:28:08; the response's sha256 a4147c8f2f1b3f82936ba4abba04d6894a4f2ce40ddc49de21e08f0f9505a6aa, saved
outside the repository): github.com/lefttosolve2/open-math-agents/pull/37124, "Erdos189.erdos_189.variants.parallelogram",
by avivorly from avivorly/open-math-agents branch `oma/Erdos189.erdos_189.variants.parallelogram`, opened
2026-11-28T17:34:05Z, merged 2026-11-28T20:04:36Z by github-actions[bot]; one file changed, 890 additions, 2 commits;
head **0a062a0ebb925be389f1159202a73329bd034dfb**, merge commit **90c71bb780e112fd3bc46363d899866479cfd646**
(2026-11-28T20:04:31Z), base dab88027. The proof file's git blob is **62adf113d967e6884df661af2c582fc43e9db6f0** at the
PR's head, at the merge commit and on `main` at fa8dd2e9 (2026-12-01T02:07:47Z): the bytes the PR merged are the bytes
this lane pins. **The pin is the merge commit.** The PR body says the claimant ran `tools/check.sh` at
open-math-agents d97dfb20, formal-conjectures 9097e2f9, Mathlib 0df444a3, Lean 4.33.1, and that "a second, independent
run on a separate account, from clean checkouts" printed the three axioms for both `OMA.disproof` and `E189.positive`
and replayed the module with `leanchecker`. That is the claimant's statement; this lane checks it rather than repeats it.

**The claimant's file**, github.com/lefttosolve2/open-math-agents (Apache-2.0: the repository's `LICENSE` is git blob
d6456956…, the standard Apache-2.0 text; not read) at the merge commit 90c71bb7:

| file | bytes | git blob | sha256 |
|---|---|---|---|
| `proofs/Erdos189.erdos_189.variants.parallelogram.lean` (890 lines) | 40,023 | 62adf113d967e6884df661af2c582fc43e9db6f0 | b0046828bb0ab8f05a35fb9e3e52f9caa18fc4a73f8c48ceefa32e2f5abfc232 |

The site's checker and documents, read on `main` at fa8dd2e9, not run: `tools/check.sh` 6c797d8d6116a0fde8088d99aff05cc52e65e2a31f9d0727dec272ddd6060115,
`tools/lint.py` d35977cd0603285f939cfd7532185f5134316d4ad2c6ac6707d97f51c9558f59, `VERIFY.md`
b9e7f73bb39dbde7b7998a40e50c16f198aada82b080033cb758e7e7710915de, `.github/workflows/check-proof.yml`
6dce9d38fd922426caf60bcf675d07d004e6879239318e38fca2c277c620daf0.

The file's declarations of interest: `E189.positive : Erdos189.Erdos189For (fun a b c d ↦ line[ℝ,a,b] ∥ line[ℝ,c,d] ∧
line[ℝ,a,d] ∥ line[ℝ,b,c]) (fun a b c _ ↦ dist a b * dist b c * (∡ a b c).sin)` (line 877) and
`OMA.disproof : ¬ (type_of% @Erdos189.erdos_189.variants.parallelogram) := fun h => h E189.positive` (lines 889–890).
Imports: `FormalConjectures.ErdosProblems.«189»` and `Mathlib`. A grep found no `sorry`, `admit`, `axiom`,
`native_decide`, `implemented_by`, `extern`, `opaque`, `unsafe`, `ofReduceBool` or `set_option`; one
`Classical.choice aff_mean` (line 850, a term, not an axiom declaration). The file has no `lean-toolchain` of its own:
it is compiled inside formal-conjectures.

**The canonical statement.** github.com/google-deepmind/formal-conjectures at **9097e2f90e66d2f6244209cb1c07f7120d17ec53**
(2026-11-24T14:16:43Z; tree 7ce95e75574f1378c528bf23e0282ab84383cc57; 2,287 files), the commit Left to Solve's
catalogue pins and the PR names:

| file | bytes | git blob | sha256 |
|---|---|---|---|
| `FormalConjectures/ErdosProblems/189.lean` (90 lines; the variant at lines 78–88) | 3,260 | cc16853eed149c0a83ab671aa407ce0d6b639f5d | 25a7da743adf6f417849718b12ae44d130670a4132d03495a9d20bfbf3791247 |
| `FormalConjecturesForMathlib/Geometry/2d.lean` (`ℝ²`, the orientation instance, `IsCcwConvexPolygon`) | 12,073 | c419229856cef006020300d936296a86942bb9c9 | 16ed84f52b7486c493d268730d593fef7fc4a328a7b613b3eef3c34601804677 |
| `lean-toolchain` = `leanprover/lean4:v4.33.1` | | | 3aac669c7a910ec2389f4e4f921b605adf6ebf2d1e0c9b9cd0be4d33f3f5db71 |
| `lake-manifest.json` (Mathlib **0df444a360eaa60ab8c11dca51a86af692955474**, input rev `v4.33.1`) | | | c8ffc0d59f492007162fe54c68396e4b9f2f305fcf69210a7fbaf0b18fcd8cd9 |
| `lakefile.toml` (package options `autoImplicit = false`, `relaxedAutoImplicit = false`) | | | 738c804c3de5a7e7146e87ae08e0274dd117d52f477e08cd3dd9f3260cdc579c |

The other manifest packages as pinned there (plausible b7eb3304, LeanSearchClient 5f4d51b8, importGraph 16f02aa7,
proofwidgets 4be2e3d5, aesop 3448c0bc, Qq 92c15be1, batteries 4488d40d, Cli 6130a478). The last commit touching
`189.lean` is d9f6ffa8 (2026-10-29), touching `2d.lean` d28f65b5 (2026-10-22): formal-conjectures `main` (c46d4409,
2026-12-01T00:46:05Z) still states the variant as at the pin, `@[category research open]`, docstring "Seems to be open,
as of January 2025."

The statement, verbatim (`189.lean:33–38` and `:81–88`):

```lean
def Erdos189For (P : ℝ² → ℝ² → ℝ² → ℝ² → Prop) (A : ℝ² → ℝ² → ℝ² → ℝ² → ℝ) :=
    ∀ᵉ (n > 0) (colouring : ℝ² → Fin n), ∃ colour, ∀ area > (0 : ℝ), ∃ a b c d,
      {a, b, c, d} ⊆ colouring⁻¹' {colour} ∧
      IsCcwConvexPolygon ![a, b, c, d] ∧
      A a b c d = area ∧
      P a b c d

@[category research open, AMS 5 51]
theorem erdos_189.variants.parallelogram :
    ¬ Erdos189For
      (fun a b c d ↦
        line[ℝ, a, b] ∥ line[ℝ, c, d] ∧
        line[ℝ, a, d] ∥ line[ℝ, b, c])
      (fun a b c d ↦ dist a b * dist b c * (∡ a b c).sin) := by
  sorry
```

with `IsCcwConvexPolygon p := ∀ ⦃i j k⦄, i < j → j < k → (∡ (p i) (p j) (p k)).sign = 1` (`2d.lean:86–87`) and the
orientation instance `Module.Oriented ℝ ℝ² (Fin 2) := ⟨Basis.orientation <| PiLp.basisFun 2 _ _⟩` (`2d.lean:38–39`).

**The informal source.** erdosproblems.com/189 (fetched 2026-12-01 ~02:20 UTC, sha256
18e4baefd218e2b80d1071c967dbf20a4d4ff2b95ad1f51edc2c92ade358e525): "If ℝ² is finitely coloured then must there exist
some colour class which contains the vertices of a rectangle of every area? […] Graham [Gr80] has shown that this is
true if we replace rectangle by right-angled triangle. The same question can be asked for parallelograms. It is not true
for rhombuses. This is false; Kovač [Ko23] provides an explicit […] colouring using 25 colours such that no colour class
contains the vertices of a rectangle of area 1. The question for parallelograms remains open." "Proof claims (0)". Its
forum thread (sha256 b08f6a06e797d79763aae9a7504eadd432381e254f0ef7dd8415ed65cd565180; posting suspended): Kovač's remark
that his Theorem 6 forbids monochromatic area-1 parallelograms with a side in a given finite set of directions or an
angle > ε, so a positive answer must use very thin parallelograms in infinitely many directions; and Boris Alexeev's
report (19 Dec 2025) that the RECTANGLE statement of this same file was misformalized (trapezoids admitted), fixed in
formal-conjectures 30a5f060 (16 Jan 2026).

## What the claimant and the site say (read 2026-12-01), which this lane checks rather than repeats

- "checked by Lean": `tools/check.sh` compiles the file with `lake env lean` inside formal-conjectures at 9097e2f9 —
  with Lean's default options, so `autoImplicit` ON, where formal-conjectures' package builds with it OFF — appends
  `example : ¬ (type_of% @_root_.Erdos189.erdos_189.variants.parallelogram) := _root_.OMA.disproof` and
  `#print axioms OMA.disproof`, and accepts {propext, Classical.choice, Quot.sound}. One kernel; no Comparator.
- Two AI statement reviews on the problem page ("Statement check: confirmed"): `IsCcwConvexPolygon` "forces
  sign(oangle) = 1, so the area |ab||bc|sin(angle abc) is positive"; the proof uses finitely additive means invariant
  under translations and dilations of ℝ, built from ultrafilters, and a Gram/Bessel argument; "Novelty rests on the
  literature search"; Hu–Liu arXiv:2609.00583 "still calls it open" (not checked here).
- The PR body (above): the check, a second run, `leanchecker`.

## What the control room had read before this pre-registration (disclosed)

The problem page, the certificate page and JSON, the agent brief, the site's API record for the problem, the PR's
metadata; erdosproblems.com/189 and its forum thread; `VERIFY.md`, `tools/check.sh`, `tools/oma_audit.lean` and the
step names of `check-proof.yml`; the claimant's file lines 1–60, 676–760 and 840–890 and its declaration list;
formal-conjectures `189.lean` in full and `2d.lean` lines 1–160; its `lakefile.toml`. Nothing else of the claimant's
file (lines 61–675 and 761–839, the analytic core) was read. The control room worked out by hand the sign of `∡ a b c`
on a unit square and wrote it in the Phase A report (its gap G7: `IsCcwConvexPolygon` admits the square listed
clockwise in the usual picture); row SGN is built on that reading, and the FID readers are NOT shown it.

## The rows (each gets its own verdict; there is no single stamp beyond the table)

Words. CERTIFIED: the row passes as stated here. REFUTED: a proved failure, reproduced (a kernel rejection traced to an
ill-typed term or an extra axiom; a Lean elaboration error at a claimant line reproduced in isolation; a reading
difference confirmed by both readers that makes the formal statement not the informal question). REFUSED: the row
cannot be certified, with the reason (rejected and not yet traced, resources, tool failure, not run, a control
accepted, readers disagree). COMPUTED: a list or a measurement, never a verdict. NEEDS DATA: the input does not exist or
could not be fetched. PENDING is a state, not a verdict.

Where each row runs: **Mac** = `instruments/erdos189-parallelogram/run-mac.sh` (lean-intake with the spec
`corpus/lean-intake/erdos189-parallelogram/spec.json`, then `Ax.lean`, `Sgn.lean`, `leanchecker --fresh`); **pod** =
`instruments/erdos189-parallelogram/run-pod.sh`; **readers** = FID.

| id | where | what | passes (CERTIFIED) when | otherwise |
|---|---|---|---|---|
| I1 | Mac, pod | integrity | formal-conjectures at 9097e2f9 (the pod also checks tree 7ce95e75 and 2,287 files) with `189.lean`'s sha256 (lean-intake's `pin` dies on a mismatch; the pod's I1 checks the five pins above); the claimant's file fetched at 90c71bb7 alone (lean-intake with `LEAN_INTAKE_CLAIM_SPARSE=1`; the pod's CLAIM) with sha256 b0046828… and, on the pod, blob 62adf113… | any mismatch: nothing is built (S-2) |
| PR | — | provenance of the bytes | CERTIFIED at the seal: the PR's head 0a062a0e, its merge commit 90c71bb7 and `main` fa8dd2e9 hold the same blob 62adf113 (read 2026-12-01 02:28 UTC; a4147c8f… the API response) | — |
| B1 | Mac (lean-intake stages pin … claim) | the file builds | Mathlib 0df444a3 from its official cache only; formal-conjectures' `FormalConjectures.ErdosProblems.«189»` from source; the claimant's file built byte for byte as `Intake.Claim.proofs_Erdos189_erdos_189_variants_parallelogram` under formal-conjectures' package options (autoImplicit OFF, stricter than the site's check): exit 0, no error line, no `declaration uses 'sorry'` in the claimant's module (run-mac.sh's `B1-sorry.txt` counts 0) | an elaboration error at a claimant line: run-mac.sh's B1-diag builds the file alone once more with the site's options (`-DautoImplicit=true -DrelaxedAutoImplicit=true`). If it builds there, B1 is REFUSED ("builds only with auto-bound implicits", file:line), never REFUTED, and the rest waits for an amendment; if it fails there too, reproduced: REFUTED ("Lean rejects the text at 90c71bb7", file:line and message, nothing about the mathematics). A resource stop: REFUSED on resources, with the measurement |
| AX | Mac (`Ax.lean`) | axioms | `#print axioms` of `OMA.disproof`, `E189.positive` and `CertMachine.E189.f1p` each ⊆ {propext, Classical.choice, Quot.sound}, by cert-machine's `Ax.lean` (lean-intake's F1 log prints `Intake.f1`'s too) | any other axiom (including `sorryAx`): REFUTED |
| F1 | Mac (lean-intake `f1`; `Ax.lean`) | identity, by the kernel | lean-intake's F1: `theorem Intake.f1 : ¬ (type_of% @Erdos189.erdos_189.variants.parallelogram) := OMA.disproof` builds (the tool's F1 CERTIFIED); AND **F1P**, in `Ax.lean`: `theorem CertMachine.E189.f1p : Erdos189.Erdos189For (fun a b c d ↦ line[ℝ, a, b] ∥ line[ℝ, c, d] ∧ line[ℝ, a, d] ∥ line[ℝ, b, c]) (fun a b c d ↦ dist a b * dist b c * (∡ a b c).sin) := E189.positive`, the two functions copied verbatim from `189.lean:84–87` (not by `type_of%`), elaborates without error. F1P makes the "positive answer" the kernel's, not a reading of `¬ ¬` | a type mismatch at the claimant's term: REFUSED with the mismatch, then read |
| F3 | Mac (lean-intake `f3`) | non-vacuity, the tool's | the canonical type `¬ Erdos189For …` has no binder for the tool to open (`Not` is not unfolded), so its target is `False` and `¬ False` (`intro h; exact h`) is the witness: CERTIFIED by construction. It says nothing more; the model that matters, one admitted parallelogram of a given area, is SGN (i) | the tactic fails: the tool's reading of the statement differs from this text — REFUSED (instrument), amendment |
| MUT | Mac (lean-intake `mutants`) | the identity check can tell | the spec's fourteen planted statements, each against `OMA.disproof`, with the outcomes sealed in the spec (format 2: a statement that does not elaborate is "not tested", counted neither way). SAME, must be ACCEPTED: **S0** verbatim; **S1** the area as `fun a b c _ ↦ …` (the claimant's wording); **S2** every bound name renamed; **S3** `Real.Angle.sin (∡ a b c)` for the dot notation; **S4** `Erdos189For` unfolded by hand, P and A put in. WRONG, must be REFUSED by type mismatch at the claimant's term: **W1** rhombus (`∧ dist a b = dist b c`); **W2** rectangle (formal-conjectures' own `erdos_189` P) with the parallelogram's area; **W3** the area negated; **W4** the area without the sine; **W5** `∃ area > 0` for `∀ area > 0`; **W6** the colour chosen after the area; **W7** `IsConvexPolygon` for `IsCcwConvexPolygon`; **W8** one pair of parallel sides only. EQUIVALENT, predicted REFUSED: **E1** the two parallel clauses swapped. CERTIFIED as lean-intake's F1 controls rule says (every tested prediction met, ≥ 1 refusal, ≥ 1 acceptance) | a SAME refused or a WRONG accepted: the identity instrument is broken; F1 is withheld (S-6) |
| SGN | Mac (`Sgn.lean`) | the sign convention, by the kernel | cert-machine's `Sgn.lean` (imports `FormalConjectures.ErdosProblems.«189»` only; no claimant line) elaborates with no error and its three theorems print only the three axioms: **(i)** `sgn_i`: `IsCcwConvexPolygon ![p00, p01, p11, p10]` (the unit square listed clockwise in the usual picture, x right, y up), its area term = 1, and both opposite pairs parallel; **(ii)** `sgn_ii`: `¬ IsCcwConvexPolygon ![p00, p10, p11, p01]` (counterclockwise); **(iii)** `sgn_iii`: `∀ a b c d, IsCcwConvexPolygon ![a, b, c, d] → 0 < dist a b * dist b c * (∡ a b c).sin`. Its lemma `area_eq` uses the same Mathlib API chain any proof of that identity uses (Kähler form, area form, 2×2 determinant), as the claimant's `E189.area_coordinates` does; it is written here, not copied | the file does not elaborate: REFUSED (instrument), repaired only by a dated amendment that may change proofs freely and statements only toward the three above. If (i) and (ii) come out the other way round (the negations provable instead), that is recorded as a finding about the name, not the theorem |
| KR | Mac | Lean's own replay | lean-intake's `leanchecker --verbose Intake.F1` exits 0; `leanchecker --fresh Intake.F1` (run-mac.sh's KRF) is recorded beside it — if the v4.33.1 binary lacks `--fresh`, KRF is "not run: tool" and KR rests on `--verbose` | non-zero: REFUSED until traced |
| K2 | Mac | a second kernel | lean-intake's lean4export (built on v4.33.1) of `Intake.f1` checked by nanoda 8de7e0c4 (the tool's pin): "ACCEPTS". The closure of `Intake.f1` contains `E189.positive` and the whole proof. A pretty-printer error is not a type error (grh-lean's rule) | a rejection traced to an ill-typed term: REFUTED; untraced: REFUSED |
| K1N | pod | Comparator, nanoda ON | Comparator 3927ad38 (tag v4.33.0, rebuilt on v4.33.1 as the only change) in its landrun 573aa723 sandbox, with its own nanoda 0da9f98f, on `comparator-k1n.json` (`challenge_module` `CertMachine.E189Challenge`, `solution_module` `CertMachineSol.E189Solution`, `theorem_names` [`CertMachine.E189.target`], the three axioms, `"enable_nanoda": true`): "Your solution is okay!", "nanoda kernel accepts" and "Lean default kernel accepts" printed, exit 0. The challenge states formal-conjectures' variant verbatim under cert-machine's name (formal-conjectures' own name cannot be restated beside the claimant's file, which imports it) and imports formal-conjectures only; it is compiled, made root-owned and hashed (CHB) BEFORE the claimant's file is fetched (CLAIM), and the hashes are re-checked before each run. The solution states the same theorem `:= OMA.disproof` and nothing else | a rejection: REFUSED until traced; REFUTED only when traced to an ill-typed term or an extra axiom. No sandbox (LL1/LL2 fail): REFUSED "no sandbox" |
| CTRL | Mac, pod | planted controls | each REFUSED by every instrument it goes through, with a diagnostic naming the plant (an exit that is not 0, 124 or 137 and no acceptance line; grh-lean's A20/A23 rule). **C1** `OMA.disproof` resting on an added axiom `CertMachine.plantedAxiomC1` (the spec's R1, one replacement): lean-intake's red build lists the axiom (Mac), and Comparator on `comparator-c1.json` refuses it (pod, the same replacement made by the runner, asserted once); **C2** `E189.positive`'s proof replaced by `sorry` (R2): `sorryAx` in the axioms (Mac); **C3** a false step (R3, `geo_corners`'s signed-area hypothesis flipped, its conclusion then false): the build fails (Mac); **C4** Comparator against a challenge with W1's rhombus P (`comparator-c4.json`, pod); **C5** Comparator against a challenge with the area negated (`comparator-c5.json`, pod) | a control accepted: the instrument that accepted it is broken; no CERTIFIED for any row resting on it (S-6) |
| FID | readers | statement fidelity | two blind readers, **fresh Claude agents only** (each its own context; not Astra: the claimant is GPT-6.2 Astra via Codex), neither seeing the other, the Phase A report, SGN's design notes or any reading by the control room, fill one template (`FID-template.md`, written and sealed before the readers start, by amendment) independently. **FID-E** the formal statement against erdosproblems.com/189 (pinned bytes) and the forum's Kovač remark: finitely coloured (any colouring, no measurability) — `Fin n`, `n > 0`; "some colour class" — ∃ colour before ∀ area; "the vertices of a parallelogram" — the four points in the class, `IsCcwConvexPolygon`, the two parallel pairs; "of every area" — every real area > 0, the area term; degenerate quadrilaterals; the answer's direction (refuting `¬ Erdos189For` is the positive answer). **FID-C** the claimant's two theorems against the formal-conjectures entry: that `E189.positive`'s statement is the entry's `Erdos189For …` and nothing weaker; that `OMA.disproof` is the entry's negation; every definition used (`Erdos189For`, `IsCcwConvexPolygon`, `ℝ²`, the orientation instance, `∡` = `EuclideanGeometry.oangle`, `Real.Angle.sign`, `AffineSubspace.Parallel`, `line[ℝ, ·, ·]` = `affineSpan`) at the pins, file:line. CERTIFIED when both readers find every clause a match | a difference found by one reader and confirmed by the other (or by a third reading recorded as an amendment): REFUTED for that clause if it makes the formal question not the informal one, else stated as a difference; disagreement not resolved: REFUSED (no fidelity verdict) |
| PRIOR | — | prior art | COMPUTED, a list, never a verdict: erdosproblems.com (still "remains open", no proof claim), its forum, formal-conjectures (still `research open`), Hu–Liu arXiv:2609.00583's entry, Kovač arXiv:2309.09973 Thm 6, a Palomar search, each with its date and its fetch counted | — |

**Verdict rule (FORMAL).** "Lean v4.33.1 with Mathlib 0df444a3 accepts, from propext, Classical.choice and
Quot.sound alone, a proof of the negation of formal-conjectures' `Erdos189.erdos_189.variants.parallelogram` at
9097e2f9, and of the positive statement `Erdos189For …` as written there" is CERTIFIED when I1, B1, AX, F1 (both halves),
KR, K2 and K1N pass, MUT comes out as sealed and C1–C5 are refused. REFUTED only by B1's reproduced elaboration error,
AX's extra axiom, or a kernel rejection traced to an ill-typed term or an extra axiom (a person traces it and a dated
amendment records it; no recorder writes REFUTED by itself). Otherwise REFUSED, with the rows it rests on, or PENDING.

**Verdict rule (FIDELITY).** "The formal statement is the parallelogram question of erdosproblems.com/189" is CERTIFIED
when SGN and FID (both halves, both readers) pass. It is never stated without FORMAL beside it.

**Not run, not registered.** The seven other Left to Solve Erdős outcomes (211, 344, 1042, 889, 74, 1066, 473) and the
`square` variant's proof (formal-conjectures marks it solved): separate target rows later. con-leche; lean-intake's
`preflight` (it needs the toolchain and the Mathlib cache, i.e. the run's own setup; it reveals no outcome, and a planted
statement that does not elaborate is "not tested" in format 2, so skipping it costs at most a control, never a
verdict); any reading of the analytic core beyond what a row names; Graham's 1980 paper (not fetched).

## Machines and money

**The Mac** (arm64, 8 cores, 16 GB) runs every row but K1N, C1's Comparator half, C4 and C5, through
`instruments/erdos189-parallelogram/run-mac.sh`, US$0. It needs the v4.33.1 toolchain (not installed; lean-intake's
`toolchain` stage installs it with elan), the Mathlib 0df444a3 cache (none on disk) and builds of lean4export and nanoda:
an estimated 9–11 GiB. **Disk rule:** the runner starts only with ≥ 13 GiB free (14–15 GiB on 2026-12-01) and its
watchdog stops every step below 2 GiB (S-7). The work directory `~/Projects/lean-intake-work/erdos189-parallelogram`
is deleted after the records are written. If the disk is short at the start, every row moves to the pod by amendment
and the ceiling becomes US$8.

**The claim fetch.** lean-intake's `pin-claim` did a full `git clone` of the claim repository; open-math-agents is
~1.4 GB with ~119,000 pull requests. The generic change `LEAN_INTAKE_CLAIM_SPARSE=1` (tools/lean-intake.js, its own
commit, before this one) fetches the claimant's commit alone, depth 1, with no blob but the claimant's file and
`lean-toolchain`; the file's bytes are checked against the spec as after a full clone, and `pin.json` records how the
file was fetched. With the variable unset nothing changes: all 21 earlier intake records re-derive (`record --check`),
erdos-786i among them, after the change.

**One pod** for K1N, C1 (Comparator), C4 and C5 (Comparator needs Landlock): one RunPod CPU pod, 16 vCPU / 64–128 GB,
at most US$1.04/h, container disk 60 GB, image as ns-unforced's, the price read from the catalog at creation and
written in POD.txt; created by the control room, never by an agent. **Ceiling US$5** for the lane. Deleted in the same
session, the deletion confirmed (404, empty list).

**Stop rules.**
- S-1 the clock: the pod's DEADLINE = creation + ⌊(5 − 0.5) / price⌋ hours, and no later than the balance would fall
  below US$2; no step starts within 10 minutes of it.
- S-2 integrity: any I1 mismatch: nothing is built.
- S-3 judges and toolchains not at their pins, or an archive that is not the official one: the run stops at setup.
- S-4 B1 fails: nothing that needs B1 starts; B1-diag (above) once.
- S-5 the sandbox: Landlock does not hold: no Comparator step (K1N, C1's Comparator half, C4, C5 REFUSED: no sandbox).
- S-6 a control accepted, or MUT not as sealed: the instrument is broken; no CERTIFIED rests on it.
- S-7 resources: the Mac's disk below 2 GiB, an OOM kill or a timeout: REFUSED on resources, with the measurement; a
  retry only by a dated amendment.
- S-8 money: the spend would cross US$5: `/root/e189.stop`, pull, delete.
- S-9 upstream moves: the run stays at 90c71bb7 and 9097e2f9; nothing is re-pinned without an amendment.

**The instruments** (written before the seal, not run), with their sha256 in the seal's manifest:
`corpus/lean-intake/erdos189-parallelogram/spec.json` (pins, F1, F3, MUT's fourteen statements with their expected
outcomes, R1–R3); `instruments/erdos189-parallelogram/run-mac.sh`, `Ax.lean` (AX, F1P), `Sgn.lean` (SGN);
`instruments/erdos189-parallelogram/run-pod.sh` and `comparator/` (`E189Challenge.lean`, `E189ChallengeC4.lean`,
`E189ChallengeC5.lean`, `E189Solution.lean`, `E189SolutionC1.lean`, `comparator-k1n.json`, `-c1`, `-c4`, `-c5`). None
of the Lean files was compiled before the seal (the Mac has no v4.33.1 toolchain): a cert-machine file that does not
elaborate is a fault of the instrument, REFUSED (instrument) and repaired by amendment, never a finding about the claim.
The commit that holds them is pushed before the pod is created, because the pod fetches PREREG.md and the comparator
files at that commit. **The records** are derived after the run from the facts alone (lean-intake's `record` for its
rows; the AX, F1P, SGN, KRF and pod rows by a recorder written after the run, whose rules are this table's, applied to
the logs; it may not change a rule).

## What this lane does NOT establish

- Anything about the mathematics beyond what the kernels check. No person reads the analytic core (lines 61–675); the
  two FID readers read the statement chain only.
- That the result is new. PRIOR is a list; the AI reviews' literature search is not repeated as a verdict.
- That Left to Solve's process, its reviews or its certificate signature are sound; the signature is not verified here.
- Anything about the rectangle problem, the `square` variant, the rhombus remark on erdosproblems.com, or the other
  seven Erdős outcomes.
- Anything about OpenAI, Codex or GPT-6.2 Astra beyond the site's and the PR's attribution, quoted.

## What is published

Records under corpus/erdos189-parallelogram/ and corpus/lean-intake/erdos189-parallelogram/, a certificate when every
registered row has a verdict, and a report page built from the records. No byte of the claimant's file is copied into
this repository. Every text to Left to Solve, to the claimant, to formal-conjectures or to erdosproblems.com is a facts
sheet the operator writes in his own words (the Lean-community and OEIS rules); nothing is posted, filed or sent without
his word.

## A1 — the operator's answers to the Phase A questions (2026-12-01, "SEAL AS RECOMMENDED")

1. K1N on one pod (≤ US$1.04/h, ceiling US$5) for the Comparator rows only; everything else on the Mac.
2. The Mac half starts only with ≥ 13 GiB free and stops below 2 GiB; if short, every row moves to the pod (US$8).
3. The PR was to be retried at most three times before the seal: done (third try answered; same blob at head, merge and
   main); the pin moved from `main` fa8dd2e9 to the merge commit 90c71bb7, the bytes unchanged.
4. lean-intake's claim fetch: the generic sparse change, its own commit first, every earlier record re-derived.
5. FID: two fresh Claude readers, not Astra.
6. SGN: included, written before the seal (`Sgn.lean`).
7. Two nanoda pins: 8de7e0c4 (lean-intake, K2) and 0da9f98f (Comparator, K1N), each named in its row.
8. Scope: the parallelogram variant only.
9. PRIOR: a COMPUTED list, not a verdict row.
10. Sealing: this file and every instrument in one commit, OpenTimestamps on this file, pushed before the pod.
