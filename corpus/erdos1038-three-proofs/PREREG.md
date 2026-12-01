# erdos1038-three-proofs — pre-registration (cert-machine, sealed before any run)

Written by an agent of the control room (Claude Opus 5.5, for Carlos Toledo) on 2026-12-01, drafted from about 02:16 to
02:34 UTC and finished at about 02:38 UTC (`date -u`), on the operator's word "go" for Phase A of the lane the
corpus/targets.json row `erdos1038-three-proofs-2026-11-30` proposes, and his word "SEAL AS RECOMMENDED" with his answers
to the eleven Phase A questions (1 Dec; recorded in AMENDMENTS.md A1, which binds wherever this file says "open
question"). Nothing has been built, run, posted or sent, and no row below has a verdict. Timestamped on Bitcoin with
OpenTimestamps (`PREREG.md.ots`) and committed and pushed by the operator before any pod is created. Changes after the
seal are dated amendments (A2, A3, …) in `AMENDMENTS.md`, never edits of this file. The lane leads with every gap, dated
at the pin, before any verdict.

The recipe is the grh-lean lane (corpus/grh-lean-check/PREREG.md, AMENDMENTS.md, PROPOSED-AMENDMENTS.md P1–P6) and the
ns-unforced lane (corpus/ns-unforced-check/PREREG.md); the judges at Lean v4.27 are the ones the AlphaProof Nexus kernel
lane already ran at this toolchain (.github/workflows/apn-kernel.yml, certs/apn-kernel.json).

## The trigger

teorth/erdosproblems issue #179 ("Beat the AI" on #1038), closed by T. Tao on 2026-11-30 01:11:49 UTC (comment
7265926993): "Three AI-assisted proofs that the infimum equals D = 1.834430475… (Darvas–Peng–Tao; Wang; Budala) are
listed among the proof claims on the problem page, and the supremum 2√2 is settled. Those claims have not yet been
independently checked, so problem 1038 stays open in this database until the problem page reflects them." (issue JSON
sha256 a66a4c7accdfeadac25cb3a7846fdc80fa73fa5ceddececb34d07c36a080fd47; comments JSON
56b742a82b31d62725067825ff35e3b8a4ab6bc64ec7e77d0c07be77b350a88e; fetched through `gh` 2026-12-01 ~02:21 UTC.)

The problem (erdosproblems.com/1038, fetched 2026-12-01 ~02:20 UTC, HTML sha256
62b0b38b865581d5444594abf4d31b74efae4cc7d80c5b708840ec369c8bcfc6, "last edited 11 January 2026"): "Determine the
infimum and supremum of |{x ∈ ℝ : |f(x)| < 1}| as f ∈ ℝ[x] ranges over all non-constant monic polynomials, all of
whose roots are real and in the interval [−1,1]." The page records 1.519 ≈ 2^{4/3} − 1 ≤ inf ≤ 1.835… and sup = 2√2.
The proof-claims page (HTML sha256 e25d078b98463021a860c04f6b80c154d0c925dedbfa9acbc0ac55b4399b5bb0) lists the three
claims; the forum thread (HTML sha256 354ca864d195f10a00c456c3a6aa5f876581499cda51bad3da5cbf00948eaede, 142 comments)
mentions none of Wang's Lean.

**The claim comments** (loaded by script from `/forum/proof-claims/<id>/comments`; fetched 2026-12-01 ~02:36 UTC; each
page ends "The ability to post new comments has been suspended"):
- Budala (claim 222; sha256 1054a4b6df7cf6bf3b14b3be503313f707062aae0eceb21de81b3fa3df5aef27): "No comments yet."
- Darvas–Peng–Tao (claim 57; sha256 03c129cf1a3ae3858a550a989f8bffe2dc3bce0e46c6e26838b587492977c55f), one comment, tdarv,
  19 Jul 2026 16:20: "We have migrated the manuscript and the accompanying certificates to the project's main GitHub
  repository. Future revisions will be uploaded here: https://github.com/Pengbinghui/pipeline-math/tree/main/papers/erdos1038"
  — the reason the GitHub text, not OSF, is this lane's DPT pin.
- Wang (claim 8; sha256 2185b4bd7c31ff63adfe27e5ce63cd5f387d3f1cb3cccd6a8a260dbb38d3bb0c), five comments:
  (1) Xiao Hu, 14 Jul 13:56: the manuscript's citations and attributions are "clearly insufficient"; much of §2
  ("Potentials, atomization, and normalization") was in Tao's updated December notes (erdos-1038-2.pdf), and "Section 10
  looks like a blatant copy paste" of them; asks that LLM assistance be made explicit. (2) ShouqiaoWang, 17 Jul 13:34:
  citations updated, Tao's reductions and one-cut candidate now distinguished; the main contribution is "a proposed
  complete lower-bound proof for arbitrary finite root configurations, addressing the exceptional-set obstruction in the
  general multi-component case identified in Tao's note"; "The solution was found by GPT-5.6 Sol through my own AI
  pipeline. The solution was verified to be correct by GPT-5.6 Pro and GPT-5.5 Pro. A Lean formalization is in
  progress." (3) ShouqiaoWang, 19 Jul 06:36: "Here's the Lean formalisation of the proof:
  https://github.com/ShouqiaoW/erdos/tree/main/1038/lean". (4) tdarv, 19 Jul 16:21: "Congrats! It must be factually
  correct then." (5) ShouqiaoWang, 19 Jul 20:55: thanks; "an independent proof using a different approach".
None of the six raises a mathematical objection to any of the three proofs or reports building or checking the Lean.
The one objection on record is about attribution of Wang's manuscript, which this lane does not decide. The Lean was
announced in the claim's comments on 19 Jul (the site's clock; its time zone is not stated), not in the forum thread.

## The three targets, pinned

### W — Shouqiao Wang (with GPT-5.6 Sol): a complete Lean proof

github.com/ShouqiaoW/erdos at commit **b43def81f902a087cc0f27cd8a270986a84aa0f5** (2026-11-29 21:41:47 −08:00, "Update
README: all proofs are formalized in Lean"), tree **b635f69734070468a4edb0442d1f8a9d67d40554**, **5,545 files**; the
whole list (`git ls-files -z | xargs -0 sha256sum | LC_ALL=C sort -k2`) hashes to
**fbf675ce52c37ca27d731abf5f6e91148de9755630719f8277ce10257376e5f4**. The folder `1038/` (3,202 files) hashes to
**d57ced7c680394515acdf3d66b16624582423b3528b1ea96308d3a79b2c54bc0** and is unchanged since 1b1acc3 (2026-07-22);
`1038/lean` is tree **12c8543ec0d9b63bcaf0c3be3fa5dd0a21420e14**, identical at dc207522 (2026-07-18 23:30 −07:00,
"Add complete Lean proof for Erdos Problem 1038"), its first and only commit; its 3,198 files hash to
e09a9d270b3dda02f6dac743967c1163f510bd83583249b252e83a67fe2fe38a.

- Lean `leanprover/lean4:v4.27.0` (`1038/lean/lean-toolchain`). Official archive `lean-4.27.0-linux.tar.zst`,
  507,604,793 bytes, GitHub's published digest sha256 **056e2dc8564fc064a801e69f3eb18c044b9b546bc8b0e5a2c00247f8a1cb8ce6**.
- Mathlib: the lakefile asks for `rev = "v4.27.0"`; the manifest (version 1.1.0) pins
  **a3a10db0e9d66acbebf76c5e6a135066525ac900**, which is Mathlib's tag `v4.27.0` (GitHub ref API, 2026-12-01); plausible
  009dc1e6, LeanSearchClient 5ce7f0a3, importGraph 8f497d55, proofwidgets c04225ee (v0.0.85), aesop cb837cc2,
  Qq bd58c9ef, batteries b25b36a7, Cli 55c37290.
- lakefile.toml: one `lean_lib` `Erdos1038`, default target `Erdos1038`, `[leanOptions] autoImplicit = false,
  relaxedAutoImplicit = false, warningAsError = true`; no cache service, no `lean_exe`, no `lakefile.lean`.
- 3,193 modules in `Erdos1038/` plus the root `Erdos1038.lean`; 229,534 lines, 7,927,263 bytes. 2,892 are numbered
  certificate chunks (134,757 lines); 301 are the rest (94,699 lines). 3,192 are reachable from the root; the one that
  is not is `FinalAxiomAudit.lean`, so `lake build` does not run the author's axiom gate. External imports: Mathlib only
  (and `Lean.Elab.Command`, `Lean.Util.CollectAxioms`, `Lean.Util.Path` in FinalAxiomAudit).

| file (bytes at b43def81) | sha256 |
|---|---|
| `README.md` | 5f2d69d642d55394c91db811d66cf18a2c4a1e4eba5aca65bfa9f49531a6d395 |
| `1038/paper.pdf` (29 pp.) | 3a7e857b12e59f24af17f36a30030b0ad6368c2d59955ef58e643400917565ad |
| `1038/paper.tex` | 59f0c5ce3bd0f1059f5718fb9ef127aba1406ae793bac56452c2b7b2bb4cc945 |
| `1038/prompt.md` | c43c364d1176b28a9cd4004a5523aa74f43ba00414a9e241a0f0110a7641083b |
| `1038/numerical_verifier.py` (not run; mpmath + python-flint + SciPy) | e84b94b40a27d2f3e254d4d14393a49c79ac4db57e4b55010441d4e04eff9616 |
| `1038/lean/lean-toolchain` | d55ca0039a5479db5b38919d005b2c427b89b3be4f0184a20f2f4eae931f5bdb |
| `1038/lean/lakefile.toml` | d26df145ed4c203d63c61a8352eb96b0f116bd141474e27a5b03fc4dc6942cf5 |
| `1038/lean/lake-manifest.json` | 84498d875e2b23bba4935877c42f8a503cd508be94a725cc50a07d0e74fb0cd8 |
| `1038/lean/.gitignore` | f9d28a7f9c95835396383a968eea218f14dddbf9d0c5d7eb066a07d65ee9f019 |
| `1038/lean/Erdos1038.lean` (78 lines) | 4a23a59ee302b1b46d982000add48b8f37be1d569cc7e8f2b5f586bfe7c8df48 |
| `Erdos1038/Definitions.lean` (97 lines) | 8d305f79d9ff3ec631b470b048ab0f831ebf9fa916bec2abdc39f5d05c2d8e45 |
| `Erdos1038/Statement.lean` (50 lines) | ce028ab272be66d826c25418bb1aeb2e5bab2073c6a79c8e04f9d33aadd6e365 |
| `Erdos1038/CompleteProof.lean` (23 lines; `theorem mainTheorem : MainTheorem`) | d088e4bc8993080c4deabc79ca66d00de1095ac57d31d577639e4aba88c982b2 |
| `Erdos1038/FinalAxiomAudit.lean` (109 lines) | d3b79fff24d2d2603f2b123aa577dcc7b8a9477d361bc355c53378e770e3795d |
| `Erdos1038/KernelDecision.lean` (the `kernel_decide` macro) | d48f3257f4764b9366e4cc05388ddc5901f0bfcc06f0a7532da3da3fe22e4219 |
| `Erdos1038/HighKPlatformConstantIntegratedReduction.lean` (`mainTheorem_of_affine_and_terminalBase`) | ea15637f30ac2d0c4eb3ad6c6b8ec0c096dc91522f827042a41da1485a14427f |
| `Erdos1038/CertifiedLog.lean` | 3569ad02eda39e24c75bba915c3667a632b1738ab698edf7e336ccda081bb561 |
| `Erdos1038/HighKTerminalBaseCertificate.lean` | be9e7bb04b494b8965f9112356ebf6221ab9cba7f8dc912ba688963a8d9dac12 |
| `Erdos1038/HighKPlatformAffineTable.lean` | a0e59bae2b78fce45c544827d87cf732a6cbb38f8bc3b7a777a2390b86b4d134 |
| `.github/workflows/erdos1038-lean.yml` (the author's CI) | d7156aadb4df13fe3d8d35aa8a990ce6b4745c289dcee6794ad4f2a7b9ce0175 |

**The headline theorem.** `Erdos1038.mainTheorem : Erdos1038.MainTheorem` (CompleteProof.lean:18), proved as
`mainTheorem_of_affine_and_terminalBase highKAffineGlobalCalibrationCertificate highKTerminalBaseCertificate`.
`MainTheorem` (Statement.lean:20–47) is a conjunction of 16 clauses: (1) ∃! soft root q; (2) `IsSoftRoot qSoft`;
(3–4) 0.123630684649383 < qSoft < 0.123630684649384; (5) for q ∈ (0, qSoft], ∃! exterior root u > 1/q, `uPlus qSoft = 1`,
and for q < qSoft ∃! root in (1, 1/q); (6) ∃! minimizer of Λ on (0, qSoft]; (7) `IsLambdaMinimizer qStar`;
(8–9) 0.025715536866527 < qStar < 0.025715536866528; (10–11) **1834430475762661/10¹⁵ < L < 1834430475762662/10¹⁵**;
(12) **`infimumLength = ENNReal.ofReal L`**; (13) **`supremumLength = ENNReal.ofReal (2√2)`**; (14) **every admissible
f has `ofReal L < sublevelVolume f`** (non-attainment); (15) `(X² − 1)^m` admissible with volume `ofReal (2√2)` for
m > 0; (16) **equality `= ofReal (2√2)` iff f = (X² − 1)^m, m > 0**.

`L` is **not** defined as the infimum: `L := Lambda qStar`, `qStar := sInf {q | IsLambdaMinimizer q}`,
`Lambda q := H q * (uMinus q + (uMinus q)⁻¹ − uPlus q − (uPlus q)⁻¹)`, `uMinus`, `uPlus`, `qSoft` each an `sInf` of a
solution set, with `H q = 2q/(1+q)²`, `s q = (1−q)/(1+q)`, `A q = log (H q) / log q`, `qCeiling = 3 − 2√2`. The `∃!`
clauses (1), (5), (6) are what make the `sInf`s the intended points rather than junk values (row FID).

`IsAdmissible f := f.Monic ∧ f ≠ 1 ∧ (f.roots.filter fun x => x ∈ Set.Icc (-1 : ℝ) 1).card = f.natDegree`, which is
**word for word formal-conjectures' `erdos_1038.parts.i` predicate**. It is **not** word for word `parts.ii`'s: formal-
conjectures' supremum ranges over `f.Monic ∧ (…).card = f.natDegree`, **without `f ≠ 1`**, and Wang's `supremumLength`
ranges over the admissible class (with `f ≠ 1`). The two suprema agree (the constant 1 has an empty sublevel set);
the challenge below states formal-conjectures' text and the bridge proves the difference away.

formal-conjectures: google-deepmind/formal-conjectures, `FormalConjectures/ErdosProblems/1038.lean`, last changed at
**2c24ebe7eb2a** (2026-10-14, "replace answer(sorry) with `def answer`"), identical at main c46d4409 (2026-12-01 00:46
UTC); file sha256 **9f49a550734f63e1d4e012f36d885ed110b0c5e86a491ea49313431c7837d006**. `erdos_1038.parts.i` is
`@[category research open, question value]` with `answer := sorry`; `parts.ii` is `research solved` ("proved in [Tao25]").

### B — Cristian Budala (with GPT 5.6 Sol): exact-rational and Arb certificates, no Lean

github.com/CristianBudala/erdos-1038-proof at **d588cc9bec935050c4a13d6d7bad0d9be7735384** (2026-08-24, "Release
proposed proof v1.0.0", the only commit), tree 42922de23f6bd9e59c95f59d50d8bf15efbf9be8, 11 files. Release v1.0.0:

| asset | sha256 |
|---|---|
| `erdos_1038_public_verification_v1.0.0.tar.gz` (564,440 bytes) | 99f4d31d4b6c0bac1c7e30eb11fbd65595f09acb38d866ea5b46bf8cceff8e8d |
| `erdos_1038_preprint.pdf` (24 pp.; = `paper/erdos_1038_preprint.pdf` in the repository) | f365cc7c9472114975c731279aecaac9ccc1a17e2e16066adbc12e672f21dc45 |
| `SHA256SUMS-v1.0.0.txt` (= the repository's `SHA256SUMS`) | fb415281f6b6f5e08ae78bf5c65805169f824e3ce14197c0285c95371ee4815a |

Both asset digests match `SHA256SUMS-v1.0.0.txt`. The tarball holds 654 files (45 `.py`, 12,748 lines; 75 `.md`) and an
internal `SHA256SUMS` of 653 lines, all of which check OK (shasum -c, 2026-12-01). Runtime record: Python 3.13.5,
python-flint 0.9.0 (FLINT 3.6.0), mpmath 1.3.0, NumPy 2.1.3, SciPy 1.15.3, CVXPY 1.9.2, Clarabel 0.11.1; Arb at 256,
320 or 384 bits. Claimed constant: D = 1.834430475762661711090753635124786143020880882059… (constant_system.md).
**Our decider does not reuse Budala's code** (the operator's rule for this lane): nothing of his is executed or copied.

### P — Darvas, Peng, (Runzhou) Tao (with ChatGPT 5.5): prose with an interval appendix

github.com/Pengbinghui/pipeline-math at **0804de278fdf1d355aea7b584ac5b67e0955f27b** (2026-07-20 17:20:29 −04:00),
`papers/erdos1038/Erdos_1038.pdf` (29 pp., "Solution to Erdos Problem 1038", PDF dated 2026-07-20; last changed at
1889034) sha256 **c6baa6e345568142c00724079dcc5f4b1713ca191fad06fe82cba07842c667fa**; its `certificates/` folder (8
files) and the PDF hash, as a sorted list, to 7ea5b470c6d8fc725d27c5766911e25945684991d2434529c865d5c6d017441f.
The OSF package named on the forum (osf.io/d6uq5, view-only link) lists, by OSF's own sha256 (API, not downloaded):
`Erdos_1038_AI_generated_polished_v2.pdf` (2026-07-11) aa6984d799948601a1059e03ded9210dfe21c281f991b07832ceb33aab25599b
and `…_v3.pdf` (2026-07-15) 1370c040d8136783285a393ee6b99128d4daa6730c879e6c8ef455f549d3ee84, and a `python code` folder.

## The lab's own prior work (reused, disclosed)

- `certs/erdos1038-inf.json` (sha256 11c917bc…): inf ≤ 1.8344304971959906 (explicit measure) and the ε-family;
  `certs/erdos1038-forcing-1.828.json` (sha256 116438e7…): inf ≥ 1.828 with no tail and no minimizer; both by
  `instruments/lemniscate` over `instruments/interval`. Tao's closing comment cites this bracket.
- DPT's Appendix A re-verified on 2026-08-05 (Pengbinghui/pipeline-math #5): `legacy/research/challenges/lane/
  laneb-lemniscate/verify.js` (sha256 8a969d8c…), Krawczyk existence and uniqueness of the zero of DPT's system
  (A.1)–(A.9), refined below 1e-40 in a BigInt fixed-point layer, D's 30 printed decimals confirmed; re-run on every
  build of reports/verify-lemniscate.html by tools/build-report-lemniscate.js against `instruments/interval`. That
  script names its target as "src/Erdos_1038.pdf" from an aimath snapshot of 2026-08-04; **the repository holds no
  sha256 of the PDF it checked**, and no record stores the enclosure itself (the build checks digits and discards it).
- The 2026-09-03 forum comment says: "I have not audited the analytic core of any of the three claimed proofs."

## What the control room had read before this seal (disclosed)

Wang: README; `Erdos1038.lean`, `Definitions.lean`, `Statement.lean`, `CompleteProof.lean`, `FinalAxiomAudit.lean`,
`KernelDecision.lean`, the first 30 lines of `HighKPlatformAffineCornerComponents.lean`; the author's workflow
`erdos1038-lean.yml` and its one run (29676568748, 2026-07-19, push of dc207522: source audit success; **the full
kernel build job skipped**); `paper.tex` Theorem 1.1 (Main theorem) and the theorems at lines 1314–1380; the header of
`numerical_verifier.py`; a grep census of the whole `Erdos1038/` tree (below). Budala: README, `verification/README.md`,
`constant_system.md` lines 1–80, `certificate_code.md` lines 1–60, `RUNTIME.txt`, the file list; no `.py` file was
opened. DPT: the file list and PDF metadata; the PDF text was not read before this seal. formal-conjectures' 1038 file
in full; the six claim comments above in full. The forum thread searched for "Lean", "Wang", "Budala", "formaliz".

**The grep census** of `Erdos1038/` and `Erdos1038.lean` (a grep is not a proof; AX decides): `native_decide` 1 line
(KernelDecision.lean:6, a comment); `Lean.ofReduceBool` 3 and `Lean.trustCompiler` 3 (KernelDecision's comments and
FinalAxiomAudit's gate); `sorry` 1 (FinalAxiomAudit's `sorryAx` name); `admit` 2 (prose "admits"); `axiom`
declarations 0; `opaque` 2 (prose); `unsafe`, `implemented_by`, `@[extern`, `#exit`, `addDecl`, `set_option trust`,
`debug.skipKernelTC`, `csimp`, `syntax`, `elab` 0; one `macro` (`kernel_decide`, defined as
`first | rfl' | exact of_decide_eq_true (by rfl')`, core Lean's `rfl'`, no compiler trust); **20,144 uses of
`kernel_decide` in 2,945 files**; `by decide` 6,002 lines; `set_option maxHeartbeats` in 2,956 files (1,668 at
4,000,000, 1,276 at 8,000,000, one at 0) and `maxRecDepth 100000` in 2,956; 8,177 theorem/lemma and 3,357
def/abbrev/structure/instance lines; `attribute [simp] HighKIntervalExpr.evalReal` ×3.

## The rows (each gets its own verdict; there is no single stamp beyond the table)

Words. CERTIFIED: the row passes as stated here. REFUTED: a proved failure, reproduced (a kernel rejection traced to an
ill-typed term or an extra axiom; a Lean elaboration error at a release line reproduced in isolation; an interval
enclosure entirely on the wrong side of a stated inequality). REFUSED: the row cannot be certified, with the reason
(rejected and not yet traced, resources, cost, resolution, tool failure, not run, a control accepted). COMPUTED: a
list or a measurement, never a verdict. READ: a reading by named readers, never a decision. NEEDS DATA: an input does
not exist. PENDING is a state, not a verdict.

### Pod rows (Wang's Lean)

| id | what | passes (CERTIFIED) when | otherwise |
|---|---|---|---|
| I1 | integrity | the clone at b43def81 has HEAD, tree b635f697, 5,545 files and the list sha256 above; `1038/` 3,202 files and d57ced7c…; `1038/lean` tree 12c8543e; every pin in the table matches; the manifest pins Mathlib a3a10db0; the toolchain is v4.27.0; the lakefile guard is clean | any mismatch: nothing is built (S-2) |
| CHB | challenges first | cert-machine's challenge `E1038Challenge.lean`, its controls C3 and C4, and the K1W copy (`Definitions.lean` + `Statement.lean` of the release, byte-pinned, + `theorem mainTheorem : MainTheorem := by sorry`) are compiled from Mathlib's official cache BEFORE any `Erdos1038.*` module, made root-owned and hashed; the hashes are re-checked before every judge run | an `Erdos1038` `.olean` exists before CHB, or a hash changes: the judge rows that need it do not start |
| B1 | the release builds | `lake build` (default target `Erdos1038`) exits 0 from source with Mathlib from its official cache only; all 3,193 modules but `FinalAxiomAudit` have an `.olean` built here and none existed before; no error line; no `sorry` line (the lakefile's `warningAsError = true` makes any `sorry` an error). If B1 is OOM-killed, **B1b** (registered fallback): the author's own batched procedure (the 2,892 numbered modules 16 at a time, then `lake build`), and B1 is judged on B1b | a Lean error at a release line, reproduced by B1-diag (that module alone): REFUTED ("Lean rejects the text at b43def81", file:line and message, nothing about the mathematics); a resource stop: REFUSED on resources, with the measurement |
| AX | axioms | `#print axioms Erdos1038.mainTheorem` ⊆ {propext, Classical.choice, Quot.sound} by cert-machine's own file, AND the release's `Erdos1038/FinalAxiomAudit.lean` run verbatim from `1038/lean` exits 0 (its three gates: no project declaration uses `sorryAx`, `Lean.ofReduceBool` or `Lean.trustCompiler`; no executable `native_decide` in any source; `mainTheorem` within the three axioms) | any other axiom: REFUTED |
| BRB | cert-machine's bridge | `instruments/erdos1038-three/challenge/E1038Solution.lean` (sealed with this file; restates the challenge's three theorems character for character and proves them from `Erdos1038.mainTheorem`) builds against the release, exit 0, and `#print axioms` of each of its three theorems ⊆ the three | written 2026-12-01 WITHOUT being compiled. A failure to elaborate is a fault of cert-machine's instrument: BRB REFUSED (instrument) until a repair, which enters only by a dated amendment with its diff; a repair may change PROOFS freely and may NOT change the three statements |
| K1N | the judge, cert-machine's challenge, nanoda on | Comparator (v4.28.0 7a0cae3d with apn-kernel's one-line `--` patch, built on v4.27.0; lean4export 048394e1; in its real Landlock sandbox under grh-lean's P1 disclosure) prints "Your solution is okay!", with both "Lean default kernel accepts" and "nanoda kernel accepts", exit 0, on challenge `CertMachine.E1038Challenge`, solution `CertMachineSol.E1038Solution`, the three theorems, the three axioms | a rejection: REFUSED until traced; REFUTED only when traced to an ill-typed term or an extra axiom |
| K1W | the judge, Wang's own statement | the same Comparator, nanoda on, with challenge `CertMachine.E1038StatementCopy` (the release's two statement files compiled before the library) and solution `Erdos1038.CompleteProof`, theorem `Erdos1038.mainTheorem`: okay, exit 0. This is the row that checks by kernel, not by reading, that the proved `mainTheorem` is about the exact `L`, `Lambda`, `qStar`, … of the pinned `Definitions.lean` that FID reads | a constant mismatch: REFUSED, with every constant Comparator names |
| K2 | a second kernel on the export | lean4export of the closure of the three bridge theorems and `mainTheorem`; **K2a** nanoda 3a240721 (1 GiB stack, `nat_extension` on) "no typechecker errors" (a pretty-printer error is not a type error); **K2b** con-leche 5ea446d5 `--verified` accepts; **K2c** con-leche `--compare` justifies the three challenge theorems. K2 is CERTIFIED on K2a, and K2b/K2c may not reject | a nanoda rejection traced to an ill-typed term: REFUTED; untraced: REFUSED. If DERISK shows con-leche cannot read a v4.27 export, K2b/K2c are "not run: format", said as such |
| KR | Lean's fresh replay | `lake env leanchecker --fresh Erdos1038.CompleteProof` exits 0 | non-zero: REFUSED until traced; no `leanchecker` in the v4.27.0 archive: REFUSED on tooling |
| CTRL | planted controls | each REFUSED by every check it goes through, its diagnostic naming the plant (an exit that is not 0, 124 or 137 and no acceptance line): **C1** the bridge with `inf_window` proved by an added `axiom CertMachine.plantedAxiomC1 : False` (Comparator; con-leche `--verified`); **C2** the bridge with `inf_window` proved by `sorry` (same); **C3** the challenge with the window moved to (…662, …663)/10¹⁵ (Comparator vs the bridge; con-leche `--compare`); **C4** the challenge with `f ≠ 1 ∧` removed from the infimum's index type (same). C1 and C2 list only the planted theorem | a control accepted: the instrument is broken; no CERTIFIED for any row resting on it (S-6) |

### Mac rows (US$0; one caffeinate; cert-machine's own code only)

| id | what | passes (CERTIFIED) when | otherwise |
|---|---|---|---|
| FID | statement fidelity, two blind readers | two readers (a fresh Claude agent and Astra via the Codex CLI; A1 Q4) who see neither each other's reading, the Phase A report nor this file's commentary, fill a template: **F-a** each clause of the problem text (the pinned page) against the three statements of `E1038Challenge.lean` (non-constant monic ⇔ `Monic ∧ f ≠ 1`; "all roots real and in [−1,1]" ⇔ the filtered root multiset has `natDegree` elements; Lebesgue measure; strict `< 1`; formal-conjectures' sup class admitting f = 1); **F-b** Wang's one-cut definitions (`Definitions.lean`) against his paper's eq. (1.3) and Theorem 1.1, DPT's Definition A.2 / Appendix A and Budala's `constant_system.md`: is `L` the constant each paper calls D, and do clauses (1), (5), (6) of `MainTheorem` pin every `sInf` to the intended point on the domain where it is used? CERTIFIED when both readers find every clause a match | a mismatch found by one reader and confirmed by the other or by a third reading (an amendment): REFUSED for that clause, stated. Unresolved disagreement: REFUSED |
| D3 | three-way concordance of D | three enclosures, each computed by cert-machine from a system transcribed by cert-machine: **D3a** DPT's (q,u,v) system (A.1)–(A.9) by the lab's verify.js (re-run as the lemniscate build does, its enclosure now written to a record), after a reading that Appendix A at c6baa6e3 states the equations verify.js transcribes; **D3b** Budala's scalar system (constant_system.md and paper, transcribed, never his code); **D3c** Wang's one-cut system from `Definitions.lean`: qSoft, u±(q), Λ, and qStar as the zero of Λ′ on the window of clause (8–9), L = Λ(qStar). CERTIFIED: the three enclosures have a common point; each lies inside Wang's kernel window (1.834430475762661, 1.834430475762662); each claimant's printed digits (DPT's 30 decimals, Budala's 48, Wang's window) are consistent with it, the digit rule (rounded or truncated) stated per claimant | two enclosures disjoint: REFUTED for the concordance ("the systems define different numbers"; no proof is refuted by it); an enclosure too wide for the 10⁻¹⁵ window: REFUSED (resolution); an ambiguity in a transcription: REFUSED (reading), stated |
| BUD | Budala's finite inequalities, re-decided | **BUD-INV** first: an inventory of every finite inequality his paper and notes state (section, exact statement, the margin he reports), sealed as an amendment BEFORE anything is computed; then per family, each its own verdict: **BUD-C** the constant system (unique admissible solution; global minimality over the one-cut family, his 3,502-box audit re-decided on a box schedule of ours), **BUD-U** the upper-witness inequalities, **BUD-R1…** the rest (small-k, high-k, middle, the 512-cell terminal ledger) as the inventory lists them. Each decided with `instruments/interval/` (outward-rounded double intervals, exact rationals) and `instruments/sos/` where an inequality is polynomial; never Arb, FLINT, python-flint or any line of his code; each decider must first refuse a planted perturbation past the inequality's margin. His transcripts are compared AFTER our decision (COMPUTED agreement), never used as input | per inequality: REFUTED (our enclosure entirely on the wrong side), REFUSED on resolution (our doubles do not close a margin his 256–384-bit Arb closed: a limit of our instrument, never a finding against his certificate), REFUSED (reading) when a statement is in neither his paper, his notes nor (for its statement only, per A1 Q5) his code |
| DPT-READ | Darvas–Peng–Tao's prose | READ at most: one reading records the main theorem's statement against the problem text and which steps rest on Appendix A (D3a) and which on the analytic core; nothing about the analytic core is decided | — |

**Verdict rules.**
- **W-WINDOW** (the Mathlib-only formal claim: Lean v4.27.0 with Mathlib a3a10db0 accepts, from propext,
  Classical.choice and Quot.sound alone, that the infimum over formal-conjectures' `parts.i` class equals `ofReal L` for
  some real L strictly between 1.834430475762661 and 1.834430475762662 and is attained by no admissible polynomial; that
  formal-conjectures' `erdos_1038.parts.ii` holds as stated; and the equality case) is CERTIFIED when I1, CHB, B1, AX,
  BRB, K1N, K2 and KR pass and C1–C4 are refused.
- **W-EXACT** (Lean accepts Wang's `MainTheorem` as stated over his pinned definitions) is CERTIFIED when W-WINDOW is
  and K1W passes.
- **VALUE** is never "the infimum equals D" from this lane alone. When W-EXACT, D3 and FID (F-b) are CERTIFIED it is
  stated as: "Lean accepts that the infimum is ofReal L with L = Λ(q*) as Wang defines it; two readers read that
  definition as the constant of the three papers; and three enclosures computed here from the three papers' systems
  agree with each other and lie inside the kernel's window".
- REFUTED only as each row states, and only after a person traces it and a dated amendment records it; the recorder
  never writes REFUTED by itself. Otherwise REFUSED with the rows it rests on, or PENDING.
- **The problem's status is not ours to declare.** erdosproblems.com and teorth/erdosproblems decide what the problem
  page reflects.

**Not run, not registered.** Wang's `numerical_verifier.py` (mpmath/python-flint/SciPy; not independent of Arb);
Budala's checkers (the operator's rule); DPT's `certificates/*.py`; the OSF `python code` folder; Wang's other five
problems (1002, 390, 486, 536, 788). A Mathlib-only transcription of the one-cut D with a Lean proof that it equals
Wang's `L` (it would let the challenge say "= D"; not now, AMENDMENTS.md A1 Q3) enters only by amendment.

## Machines and money

**Pod.** One CPU pod: cpu3m 16 vCPU / 128 GB RAM, container disk 120 GB, image
runpod/pytorch:1.0.2-cu1281-torch280-ubuntu2404, `startSsh` with 22/tcp and the account's PUBLIC_KEY; price read from
the catalog at creation (US$0.88/h on 2026-11-25) and recorded. 128 GB because the author's own full kernel build is
wired to a self-hosted "high-memory" runner and builds certificate modules 16 at a time, and nobody has published a
measurement. The Mac does not build it: 15 GiB free on 2026-12-01 against Mathlib's cache (~5–6 GB), the toolchain
and an unmeasured build tree.

**The estimate** (not measured). grh-lean on this shape (300k lines, v4.35): build 21 min, Comparator 37 min,
leanchecker 42 min, export + nanoda + con-leche ~10 min. This release has fewer lines (230k) but 20,144 kernel
reductions of exact rational arithmetic, whose cost to Lean's kernel, nanoda and con-leche is the unknown. Planning
range: setup + DERISK + I1 + CHB 1 h; B1 0.5–4 h; AX + BRB + EXP + K2 + CTL 1–3 h; K1N and K1W 0.7–3 h each (each
replays the whole closure in two kernels); C1S–C4S ~0.2 h each; KR beside them. **Total 4–14 h, US$3.5–12.3 at
US$0.88/h.** (The scout's US$1–3 assumed the build on the Mac with only Comparator on a pod; the Mac cannot hold it.)

**Ceiling: US$15** (the operator's word, A1 Q1). DEADLINE (unix time, given to the runner) = the pod's creation time +
⌊(15 − 1.5) / price⌋ hours = **15 h at US$0.88/h**, and no later than the hour at which the RunPod balance, read with
get-balance just before creation, would fall below US$2 at the summed burn of every running pod. The balance is read at
every milestone; the pod is deleted when its rows are pulled home and their seal is checked.

**Stop rules.**
- S-1 the clock: no step starts within 10 minutes of DEADLINE; a running step is stopped at it, its row REFUSED "not
  run: the lane's deadline".
- S-2 integrity: any I1 mismatch: nothing is built; the run stops.
- S-3 the judges and toolchain: an archive that is not GitHub's published one, a judge not at its pin, or a judge
  patch that is not the declared one-line change: the run stops at setup. S-3b: if DERISK does not show that a
  `lean_lib`-level `warningAsError = false` lets a `sorry` challenge build under the release's package options, CHB
  does not start (the challenge cannot be compiled without changing the release's lakefile options, which only an
  amendment may do).
- S-4 B1 fails (not OOM): every step that needs B1 does not start; B1-diag rebuilds the failing modules alone once;
  seal, pull, delete. After an OOM: B1b once; if B1b fails, the same.
- S-5 the sandbox: if Landlock does not hold (LL1 fails, or LL2's write succeeds), no Comparator step starts.
- S-6 a control accepted: the instrument that accepted it is broken; no CERTIFIED for any row resting on it.
- S-7 memory or time: an OOM kill (other than B1's, which has B1b) or a step timeout is REFUSED on resources, with
  the measurement; a retry only by a dated amendment.
- S-8 the money: if the spend would cross the ceiling, `/root/e1038.stop` stops new starts; pull, delete.
- S-9 upstream moves during the run: the run stays at b43def81; nothing is re-pinned without an amendment.
- S-10 a new claim, a retraction or a reply from a claimant during the lane: recorded as a dated note; no row changes
  without an amendment.

**Order under the ceiling** (the runner's `all`): setup, DERISK, I1, CHB, B1, AX, KR (beside, second invocation),
BRB, EXP/K2, CTL (C1, C2), K1N, C3S, C4S, K1W. Dropped first under the ceiling: K2b/K2c (con-leche), then K1W
(W-EXACT then stays PENDING; W-WINDOW does not need it).

**The instruments** (not run before the seal): `instruments/erdos1038-three/run-pod.sh` (the pod runner, adapted from
instruments/ns-unforced/run-pod.sh with apn-kernel.yml's v4.27 judge pins), `instruments/erdos1038-three/challenge/
E1038Challenge.lean` (the challenge) and `E1038Solution.lean` (the bridge). D3 and BUD deciders are written after the
seal, under amendments that fix their transcriptions before anything is computed. All sealed files are committed and
pushed before the pod is created, because the runner fetches PREREG.md, AMENDMENTS.md, itself and both Lean files at
that commit.

## What this lane does NOT establish

- That any of the three prose proofs is correct. The analytic arguments of Darvas–Peng–Tao and of Budala are READ at
  most; nothing here decides them. Wang's prose paper is not read beyond what FID names.
- That the infimum "equals D" in any sense stronger than the VALUE wording above. Mathlib has no D; the kernel can
  only certify Wang's `L` and the 10⁻¹⁵ window.
- Anything about the mathematics beyond what the kernels check: no person reads the 229,534 lines.
- That Budala's argument is complete: BUD re-decides the finite inequalities his notes state, not the reductions
  that make them sufficient.
- Anything about priority, the role of the language models, or the claimants' processes.
- The problem's status on erdosproblems.com or in teorth/erdosproblems.

## What is published

Records under corpus/erdos1038-three-proofs/, a certificate when every registered row has a verdict, and a report page
built from the records. Any text to #179, the forum, the claimants' repositories or the Lean community is a facts sheet
the operator writes in his own words; nothing is posted, filed or sent without his word.
