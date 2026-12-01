# modular-bootstrap — pre-registration (cert-machine, sealed before any run)

Written by an agent of the control room (Claude Opus 5.5, for Carlos Toledo): drafted 2026-12-01 00:41–00:49 UTC
(2026-11-30 local, −03; `date -u` at the start: Tue Dec 1 00:41:27 UTC 2026) on the operator's go "Mac only, Claude only,
US$0", and finished at 01:12 UTC with the operator's answers to the nine questions of the Phase A report
(`notes/modular-bootstrap-2026-11-30/PHASE-A-REPORT.md`) and his word "SEAL". Nothing has been computed, run or sent.
The operator commits, pushes and timestamps this file (OpenTimestamps) before any row is computed. Changes after the seal
are dated amendments (A1, A2, …) in `AMENDMENTS.md`, never edits of this file. The house style is
corpus/ns-unforced-check/PREREG.md; the lane leads with every gap, dated at the pin, before any verdict.

## The operator's answers (2026-12-01, folded in below)

- **Q1 scope.** All eleven Table 4 rows, in tiers: **Tier 1** = LV, CONST, FN-1, FN-2, FN-3, FN-6, FN-7, FN-8, FN-9,
  FN-10 and BD-a; **Tier 2** = FN-4, FN-5, FN-11, once their formula sheet (Appendices E.7 and F) is sealed. A row that
  cannot be read unambiguously is REFUSED (reading), never dropped.
- **Q2 FID readers.** A fresh Claude agent and Astra (Codex CLI); Astra's half runs after its quota reset.
- **Q3 precision.** Doubles → bigfloat 128 bits → bigfloat 256 bits → REFUSED (resolution). No Arb, FLINT, MPFI or
  mpmath, at any stage, so the decider shares no library with the authors' python-flint.
- **Q4 sources.** Committed: the CC BY 4.0 paper files (PDF, source zip, `main.tex`), the abstract and file-list HTML,
  and `SHA256SUMS`. The Anthropic post HTML and its text extraction stay untracked (their copyright); this file carries
  their sha256 and quotes verbatim every line a row uses (section "The post, quoted").
- **Q5 ILL.** Registered, COMPUTED only.
- **Q6 the Lean.** No ask is sent; LEAN stays NEEDS DATA and the post and Hexagon are re-checked once per phase.
- **Q7 HAND.** READ only the parts that consume Table 4: the criterion (`main.tex:2836–2858`), Proposition 7.13
  (`:2965–2983`) and §7.10 (from `:2985`). Not Appendices A–D.
- **Q8.** No finite-c positivity check of g itself.
- **Q9 bookkeeping.** The targets.json update and the CLAIMS.md quote correction are given as text in
  `bookkeeping.md`, applied by the operator.

## Independence, stated plainly

The paper was written by Claude ("Primarily AI-generated text … Contributed by Anthropic"; provenance statement: "The
main result was first obtained autonomously by an internal Claude research model. The publicly available Claude Opus 5.5
later obtained the same result independently. Claude then wrote this paper"), and the post credits Claude Fable 5.2.
This lane is run by Claude too. **Its check is independent by procedure, not by model family**: no code of the authors
is used (none is released), the rules below are sealed before anything is computed, every number is decided with
cert-machine's own exact or outward-rounded arithmetic (`instruments/interval/`, `instruments/bigfloat/`, exact
rationals), and planted controls must be refused before any verdict is written. A shared model family can share a
blind spot in READING a formula; that risk is named in row FID and in the interpretation rule (A-rows are sealed as
amendments before computing), and it is not removed by anything here.

## The target, pinned

Fetched 2026-12-01 00:41–00:44 UTC with curl (generic user agent), bytes kept under `corpus/modular-bootstrap/sources/`
(`SHA256SUMS` there lists all seven; the last two rows below are kept local and untracked, Q4):

| object | bytes | sha256 |
|---|---|---|
| paper PDF, hexagonmath.org/pdf/2611.00174v1 (`hexagon-2611.00174v1.pdf`; 131 pp., A4, pdfTeX-1.40.28, CreationDate 2026-11-06 22:26:20 −03, Author "Claude (Anthropic)") | 2,183,254 | dcda16c21f6e14ab7bfb0ee483d57e2fc50bd6a97c98638dd5aea1e2dc18faec |
| source archive, hexagonmath.org/src/2611.00174v1 (`hexagon-2611.00174v1-source.zip`; served as "hexagon-2611.00174v1-source.zip", ETag source-tree-68af7e86…; holds ONE file, `main.tex`; the 10 figure PDFs are "raw download withheld by file policy") | 595,533 | 786c15bab0645610b3de6a168552c1436f976bfffaed7e2be8a1f38ea2dd9ef7 |
| `main.tex` (8,305 lines; Hexagon's own file list prints SHA-256 6e167ddd9f1c8ba4…, which matches) | 595,403 | 6e167ddd9f1c8ba46680c9550fd5d84eacf3d9901d02f4c9b22433d63b2db079 |
| abstract page hexagonmath.org/2611.00174v1 ("Version 1 / Nov 07, 2026 / CC BY 4.0"; math-ph; "Human understanding: some parts") | 216,304 | f6c0194fa48297b04e5bedd72add53c5f79aead14ccf761b891782740a3a22d2 |
| source file list hexagonmath.org/src/2611.00174v1/files | 21,417 | fcdac3bacc90f950d429ace7acf41eb5049e61869295c66bc390ce8bc5f0dc33 |
| post HTML, anthropic.com/research/claude-black-hole-physics (`<title>` "Claude Fable 5.2 solves two open problems in the physics of black holes \ Anthropic"; datePublished 2026-11-17, dateModified 2026-11-18T21:42:44Z). Fetched twice, 00:41 and 00:44 UTC: byte-identical | 228,846 | 4bd1921d3ad3fe4719a571cd84370ccbf9c7bea2b13d80993fc07b0aa91f3dd4 |
| post text extracted from that HTML (scripts/styles/tags stripped; for quoting only) | 29,866 chars | ad4ba3979372acf7cd14716d5b992381b4926cd9946c4f25a5261b729bb7ec19 |

All line numbers below are lines of `main.tex` at that sha256. The PDF is the authoritative text; `main.tex` is read for
its formulas.

**What the paper claims (its own tags, `main.tex:432–502`).** Theorem 1 (slope; "proved, computer-assisted"):
lim c/D_best(c) = Λ_V = 12π²/(π²+4 arcsinh²1) = 9.1266340 (`:936–943`), where D_best is the best bound certified by a
feasible functional in the class Ā (Definition `:898–906`). It is assembled (`:953–960`) from Theorem 4
(optimality; "proved", by hand, no computer, `:1658–1667`) and Theorem 5 (attainment; "proved, computer-assisted", `:2351–2367`):
the explicit functional g = ½(h₀ − ĥ₀), h₀ = sech²(πb/2)·B(b), B a product of strip Blaschke factors T_ζ at the quantiles
χₙ of the zero law (c′N(χₙ) = n − ¼, n ≥ 2; pairs detuned by εₙ = ¼(χₙ₊₁ − χₙ)) (`:2334–2350`), is feasible at
t* + 1, t* = ξ*c′ + 0.483 c′^{1/3}(1 + O(c′^{−2/3})), **for c ≥ c_att, "explicit in principle but not computed"**.
Theorem 2 (certification; proved) turns a feasible g ∈ Ā into a bound on admissible CFTs for c ≥ 40. Corollary 6 (`:3364`):
Δ₁ < c/Λ_V + 0.483 c^{1/3} + O(1) for c ≥ c_att. Conjecture 1: the c^{1/3} coefficient 0.27666, "supported by numerics
up to c = 2048" (`:1456`).

**The only computer input** (`:7203–7382`, Appendix G, Table 4 at `:7250–7375`): eleven rows of c-independent inequalities for
elementary functions of one real variable (and, in row 11, a ratio of integrals of such functions), proved by the authors
in Arb ball arithmetic (python-flint) at 80–200 bits on coverings of 125 to 136,856 subintervals, with unbounded
parts of the ranges bounded "by hand". "All rows feed Theorem 5 … no row feeds Theorems 2, 3, 4 or 7" (`:7380–7382`).
No script, covering, or output of that computation is released.

**Lean.** The post, verbatim (text lines 67–69, the paragraph on the modular bootstrap; the link text "recently proved by
an OpenAI model" is line 68):

> The modular bootstrap result came from several agents. The one that was assigned the problem spotted the pattern in
> the numerical results when surveying the bootstrap literature, and another one—which was working on a mathematically
> related problem about how tightly spheres can be packed into a high-dimensional space—turned that pattern into a
> method. It found that this method reproduced a sphere-packing result recently proved by an OpenAI model. Claude then
> applied the same method to the bootstrap problem, which an earlier Claude agent had tried, and failed, to solve in 61
> parallel attempts. Two other agents also independently arrived at the same answer. One half of the final proof,
> showing that the ceiling can’t be lowered, follows the strategy of the OpenAI proof. In September, the results were
> formally verified in Lean, a computerized proof checker. Claude then wrote the paper with minimal guidance, and a
> physicist checked every main result.

The paper never mentions Lean: `grep -ci lean
main.tex` returns **0**. The post links no repository (its external links are six arXiv/OpenAI references and the two
Hexagon preprints). The paper's own status for the attainment half is "proved, computer-assisted" in Arb, and c_att is
not computed.

## The post, quoted (verbatim; line numbers of the untracked text extraction, sha256 ad4ba397…; the HTML, sha256 4bd1921d…)

- [12] (page heading) "Claude solves two open problems in the physics of black holes"; `<title>`: "Claude Fable 5.2 solves
  two open problems in the physics of black holes \ Anthropic".
- [61] "Claude Fable 5.2 noticed a pattern in the numerical results that physicists had missed and borrowed a method from
  elsewhere in math and physics to calculate the precise ceiling for the simplest version of this technique and prove
  that it could not be lowered."
- [67–69] quoted in full above (the Lean sentence).
- [120] "A second quantity, M₁, is the mass of the lightest black hole."
- [134] "In the original paper on the modular bootstrap, Hellerman proved that in any consistent theory of 3D gravity, M₁
  can be no larger than c/6, up to small corrections."
- [135] "Physicists write the ceiling as M₁ ≤ c/Λ. A lower ceiling means a larger number Λ. The results below, including
  Claude’s, concern the simplest and most-studied version of the method, which ignores how the black holes spin."
- [143] "It then used it to prove that the lightest black hole in 3D quantum gravity can be no heavier than c/Λ, where Λ
  is given by an exact formula and is approximately 9.1266. It also proved that this ceiling is optimal: it’s the lowest
  this version of the modular bootstrap can ever go."
- [144] "This is one of the first times the bootstrap has been used to derive an exact result in the regime of quantum
  gravity where black holes matter. It also shows that this version of the method can’t, on its own, push the ceiling
  down to c/12, the mass at which black holes first appear; that will take other ingredients."

The FID readers read the post from these quotations and from the local HTML (sha256 checked first); a reader who finds a
clause they need outside these lines records it with its line number.

## What the control room had read before this pre-registration (disclosed)

`main.tex` lines 1–983 (introduction, Section 2 with the theorems), 2221–2520 (Section 7.1–7.4: the functional, Theorem
5, Proposition 7.2), 2773–2860 (Lemmas 7.8, 7.9, the criterion), 2965–2983 (Proposition 7.13), 1993–2107 (Lemma 6.5,
the zero law), 5918–6000 and 6055–6100 (Appendix E notation, Lemma E-tip), 6254–6275, 6433–6560, 6782–6800, 7054–7096
(the definitions behind rows 4, 5, 7, 8, 11), and Appendix G in full (7203–7411). The section list and the theorem list
of the whole file. The post's text in full. NOT read: Sections 3–6 and 8–9 beyond their statements, Appendices A–D,
the parts of E and F not listed, the OpenAI "Ten Advances" PDF, Hartman–Mazáč–Rastelli, and every other reference.
No number of any row has been computed.

## The rows (each gets its own verdict; there is no single stamp beyond the table)

Words. CERTIFIED: the row passes as stated here. REFUTED: a proved failure, reproduced (an enclosure entirely on the
wrong side of a printed inequality; an exact identity that is false; a printed decimal excluded by an enclosure).
REFUSED: the row cannot be certified, with the reason (resolution, reading, resources, not run, a control accepted).
COMPUTED: a list or a measurement, never a verdict. NEEDS DATA: the input does not exist (the Lean; the numerics). READ:
a statement checked by a person-reading only, recorded as such, never CERTIFIED. PENDING is a state, not a verdict.

**The printed-decimal rule (sealed with this file).** A decimal printed with k digits after the point and no "…"
(e.g. 9.1266340) is ROUNDED: it passes when the enclosure of the true value lies inside [d − ½·10⁻ᵏ, d + ½·10⁻ᵏ].
A decimal followed by "…" or "\ldots" (e.g. 9.12663…, 3.4767…) is TRUNCATED: it passes when the enclosure lies inside
[d, d + 10⁻ᵏ) for a positive value. "≈ d" passes under the rounded rule. A printed inequality ("≤ 0.5029") passes when
the enclosure's far end lies strictly on the right side. An enclosure that straddles a rounding edge is REFUSED
(resolution), never rounded in the claim's favour (memory: truncated upper bounds).

**The interpretation rule (sealed with this file).** Before any A-row is computed, each function it decides is written
out from the PDF as a formula in our own notation, with every choice that the text leaves open (branches, which η₀,
nominal vs true site positions, the "regularized form" near a tip, which sum limits) listed and argued, and sealed as an
amendment. A choice the text does not settle is REFUSED (reading) for that row, not settled in the direction that
passes. The formula sheet is written BEFORE the decider is run and is never edited after a run; a repair is a dated
amendment showing its diff.

| id | what | passes (CERTIFIED) when | otherwise |
|---|---|---|---|
| I1 | integrity | the five committed files in `sources/` hash to `SHA256SUMS`, and the two untracked post files, where present on the machine that runs FID, hash to it too (absent: FID reads the quotations above only, stated); Hexagon still serves 2611.00174 with v1 as the only version (one fetch, at the start of Phase B; a v2 is recorded, and the lane stays at v1) | a mismatch: nothing is computed (S-2) |
| LV | Λ_V and its constants | **(LV-a, exact)** the identity 1/(1/12 + ξ*) = 12π²/(π²+4A²) with ξ* = (A/π)²/3 holds as an identity of rational functions in two indeterminates π, A (decided with exact BigInt polynomial arithmetic; no numerics), and A = arcsinh 1 = log(1+√2) satisfies sinh(A) = 1 (definitional, recorded); **(LV-b, intervals)** bigfloat enclosures at ≥ 128 bits of x* = A/π, ξ*, Λ_V decide each printed decimal under the printed-decimal rule: x* = 0.2805499 (`:937`), ξ* = 0.0262361, Λ_V = 9.1266340 (`:938`, `:1386`, `:7651`) and 9.12663… (`:440`), 9.12663 (`:1580`), "≈ 9.1266" (abstract, post); **(LV-c)** 1/Λ_V − 1/12 = ξ* and "the lower 31%" of `:478–483` (ξ*/(1/12) ∈ [0.305, 0.315)) | a printed decimal excluded: REFUTED for that decimal (stated as a typo-class finding, not a finding against the theorem); a straddle at 128 bits: re-run at 256; still straddling: REFUSED (resolution) |
| CONST | the closed-form constants the proof quotes | each enclosed and decided under the printed-decimal rule: ktip = 4·2^{3/4}/(9√π) = 0.4217111; A₁ = (2/3)x*ktip^{−2/3}(7/4)^{2/3} = 0.483 and A_m = 0.3326·n₁^{2/3}; 2π·ktip = 2.649689; U₀ = −L(x*) + (4/3)∫₀^{x*} arcsin(sinh πs) ds = −0.388748 (`:2002`; an integral, by `quadrature.js` with its remainder, red-controlled); the identity (6-identity) ∫₀^{x*} arcsin(sinh πs) ds + ∫₀^{1/2} arcsinh(sin πs) ds = ½ arcsinh 1 (`:2060`) to the resolution reached; μ₁ = 17e⁴/1728 = 0.53713 (and that it equals ¼e^{h⁻₁(0;¼)} from `:6549`, exactly in log form); 6 − 4 log 3 = 1.60555 and e^{1.606} = 4.9828… < 5.0; I(0) = 4 − 3 log 3 + 4 log 2 = 3.4767… and e^{3.476} ≥ 32; 6 − 3 log 2 − 2 log 2π = 0.24480; I(0) − 2 log 2π = −0.19900; √2/24 = 0.058926; 2/sinh(2(u₁ − 0.25)) = 1.22992; sinh²(π/4) = 0.7546; π/(4√2) ≤ 0.56; Ehvs₆₀₂ = (601.75)^{2/3} = 71.28 and ≤ 71.3; Ehvs₁₀ ≤ 4.57; Hellerman's 2/π + 2/(e^{2π}−1) giving Δ₁ < c/6 + 0.4737 (`:693–697`; the arithmetic only) | as LV |
| FN-1 … FN-11 | Table 4, rows 1–11, re-decided | for each row, on the range the row states, with the parameters (m, k_∞, n₁, η₀) = (1, ¼, 7/4, ¼) and outer factor sech²: in the tier order of Q1, an outward-rounded covering (doubles, `instruments/interval/`, with mean-value or monotonicity forms as the formula sheet states; `instruments/bigfloat/` at 128 then 256 bits under S-4, or from the start where the sheet says the doubles cannot resolve, e.g. row 10(a) near δ = 0, which the authors ran at 200 bits) whose tiling of the range is checked exactly (no gap, no overlap error), and whose worst endpoint lies strictly on the printed side of the printed bound. Unbounded or excluded parts of the ranges ("by hand" in Table 4: row 1 x ≥ 3 and (x*, x*+10⁻³]; row 5 ϑ ≥ Ehvs₆₀₂; row 9 r ≥ 8 and r ≤ 2⁻¹⁰; row 10(b) all real z; row 11 the cells beyond the hundredth) are each a sub-row FN-k.T: **CERTIFIED** when the hand argument's inequalities are explicit and are decided here (e.g. ½·1.0069·1.0002·0.9999^{−1/2} ≤ 0.5036 < 0.504 and each of its four factor bounds); **READ** when the argument is a monotonicity or analytic step that a person read and found complete, stated as READ. **Concordance (COMPUTED)**: where Table 4 prints an obtained bound or enclosure (0.502833; 0.39368; 0.53713/0.70097; 0.6978/0.7027/0.7063/0.6924; 0.0018523; 0.24480/−0.19900, 0.07487/−0.04216; 0.9212 and 3.0656; [0.058906, 0.104993]; F_IL ∈ [94.4736, 94.4737], ratios [0.101916, 0.101919] and [0.102004, 0.102007]), ours is recorded beside it; two valid enclosures of the same true value must intersect, so disjoint enclosures are traced (one of the two is wrong) and the row is REFUSED until traced | an enclosure entirely on the wrong side of a printed bound, reproduced on a finer covering and in bigfloat: REFUTED for that row (the theorem's attainment half then rests on an inequality that fails; stated as such, and the margin it would need recorded). A straddle after the escalation in S-4: REFUSED (resolution), a limit of our instrument, never a finding against the paper. An unsettled reading: REFUSED (reading) |
| BD | the bound follows from the rows | **(BD-a, exact rationals)** the closing arithmetic, with every factor taken at its printed bound: criterion `:2848` — 0.995·0.536·0.988 − 0.41·1.1 ≥ 0.07 and 0.995·0.699·0.988 − 0.504·1.1 ≥ 0.13; vacuum `:2965–2972` — δ_tail = (C_tail/F_IL)·(N₁ − ¼)^{−5/3}/2.5 ≤ 0.01 with C_tail ≤ 282, F_IL ≥ 94.47, N₁ = 100 (interval for the fractional power), and R_vac ≤ 0.1021 + 0.02 < 1; the Theorem 1 assembly `:953–960` (a limit of two-sided bounds with o(c′) remainders; read); **(BD-b)** every certified constant that BD-a or the criterion USES is one FN row certified (the use map: rows 1, 2 → criterion line 2; row 3 → both lines; row 5 → e^{−2C_L} ≥ 0.988; row 11 → R_vac); **(BD-c)** Table 4's closure claim ("a c-independent constant carries the mark only if it has a row", `:7377–7378`) checked by a grep of `\cert` in `main.tex` against the eleven rows, the list recorded. CERTIFIED = "the c-independent computer input of Theorem 5, as printed, is re-decided by a second computation that shares no code with the authors', and the printed arithmetic that consumes it closes" | BD-a false: REFUTED (that line, stated); BD-b with any FN row not CERTIFIED: BD is REFUSED with the rows it rests on; BD-c finds a marked constant with no row: COMPUTED list, raised in the report |
| HAND | the c-dependent analysis | never CERTIFIED by this lane. READ only for the text that consumes Table 4: the criterion (`:2836–2858`), Proposition 7.13 (`:2965–2983`) and §7.10 (from `:2985`), each READ recorded with what it uses. Theorems 2, 3, 4, 7, Appendices A–D, the steepest-descent remainders and the existence of c_att are not read: NOT ESTABLISHED in the certificate | — |
| LEAN | the post's "formally verified in Lean" | NEEDS DATA until a repository, a commit and a toolchain are public. On release, a separate pre-registration by amendment (the ns-unforced / grh-lean recipe: I1 integrity, build, `#print axioms`, Comparator with nanoda, a second kernel, planted controls), which on this Mac is limited by disk (memory: the Mac cannot build big Lean closures) and so needs the operator's word on a pod. No ask for the Lean is sent (Q6); the post and Hexagon are re-checked once per phase. Also recorded on release: WHICH statement was verified (Theorem 1? 4? 5 with Table 4 as hypotheses? the Arb inequalities themselves?), read against the paper's Theorem 1 | — |
| NUM | the numerics (Section 5; Conjecture 1; "Λ_meas = 9.1263 ± 0.002", "up to c = 2048") | NEEDS DATA: no functional, level, or weight is released. If finite-c functionals are released as coefficients, a later amendment may decide their feasibility exactly (Sturm sequences on rationals for g(t) = p(4πt)e^{−2πt} on [T, ∞), interval for g_vac) | — |
| ILL | the c = 256 illustration (`:2437–2460`, Figure 9) | COMPUTED (registered, Q5), run before the Tier 2 rows because it exercises the zero law and the site map they use: t* = c′χ₂²/3 = 10.084 at c = 256 (c′ = 255, c′N(χ₂) = 7/4, N by interval quadrature, χ₂ by interval bisection). Not in any verdict; Theorem 5 claims nothing at finite c | — |
| FID | the post's physics wording vs the theorems | two readers — a fresh Claude agent and Astra (Codex CLI; its half after its quota reset) — who see neither each other's reading nor the Phase A report (they see this file's clause list, which classifies nothing), fill one table clause by clause from the pinned post text (the quotations above and line numbers of `…black-hole-physics.txt`) against the pinned paper: for each clause, MATCH, STRONGER-IN-POST (the post states more than a theorem proves), or WEAKER. The clauses are sealed here (each must be classified; none is pre-answered): (F1) "M₁, the mass of the lightest black hole" vs Δ₁ = the dimension of the lightest primary other than the vacuum, of any kind (`:279`, `:623`); (F2) "the lightest black hole in 3D quantum gravity can be no heavier than c/Λ" vs Corollary 6: Δ₁ < c/Λ_V + 0.483c^{1/3} + O(1) for c ≥ c_att, c_att not computed, in unitary compact 2D CFTs with c > 1 and no currents beyond Virasoro, with "Nothing is claimed … about pure gravity" (`:482–485`); (F3) "It also proved that this ceiling is optimal: it's the lowest this version of the modular bootstrap can ever go" vs Theorems 3–4 (functionals in Ā; Ā contains all finite-order functionals; membership of the analytic functionals of HMR "not checked"; "equality [with the numerical truncations] is conjectural", `:970–979`); (F4) "proved" vs the paper's "proved, computer-assisted" (Arb, Table 4); (F5) "In September, the results were formally verified in Lean" vs a paper that never mentions Lean; (F6) "exact formula" for Λ_V vs Theorem 1 (exact as a limit; MATCH or not); (F7) "M₁ ≤ c/Λ" written without the o(c) or the c^{1/3} term; (F8) "Hellerman proved … M₁ can be no larger than c/6" vs `:689–697`. CERTIFIED = both readers agree on every clause (whatever the classification), and the table is published as the reading; a STRONGER-IN-POST clause found by both is stated plainly | disagreement on a clause not resolved by a third reading recorded as an amendment: REFUSED for that clause |
| CTRL | planted controls (each must be REFUSED, or REFUTED where the plant is a false inequality, by the same decider that decides the real row, BEFORE the real row is run; the outcome named in the record) | **P1** Λ_V printed as 9.1276340 (one digit changed) → LV-b must REFUTE it; **P2** the HMR slope 8.503 offered as Λ_V → REFUTED; **P3** row 1 with the bound 0.5027 in place of 0.5029 (the paper itself prints ϖ_∞(3) = 0.50271) → must not CERTIFY, and must REFUTE with a point enclosure at or near x = 3; **P4** row 3 at η₀ = 0.2 with the claim μ₁ ≥ 0.536 (the paper says the floor is below 0.45 there, `:2489`) → REFUTED; **P5** row 8 with I(0) ≥ 3.477 → REFUTED; **P6** row 11 with F_IL ≥ 94.48 → REFUTED; **P7** row 1 on a covering with one subinterval deleted → the tiling check refuses before any bound is read; **P8** the mean-value enclosure with its derivative term dropped, on a coarse covering of a function with a known extremum (row 10(c)'s 2/sinh 2z on [u₁ − 0.25, 4] with 8 cells) → the enclosure must MISS the true value (the quadrature.js falsifier pattern); **P9** BD-a with 0.536 replaced by 0.46 → the exact-rational check refuses (the margin turns negative); **P10** (FID) a planted clause "Δ₁ ≤ c/Λ_V for every c > 1" inserted in a copy of the post text for a third, control reading → classified STRONGER-IN-POST | a control accepted: the instrument that accepted it is broken; no CERTIFIED is written for any row resting on it (S-6) |

**Verdict rule.** The lane's headline is CERTIFIED only in these words, and only when I1, LV, CONST, every FN row
(including its tail sub-rows as CERTIFIED or READ, as registered), BD and FID are decided and P1–P10 behaved: "The
closed form Λ_V and the printed constants are right; the c-independent inequalities on which the paper's attainment half
rests were re-decided by a computation that shares no code with the authors' and closes the printed arithmetic; the
post's wording, read against the theorems, is as tabled." It is never stated as "Theorem 1 is verified": the
c-dependent analysis (HAND) and the Lean (LEAN) are outside what this lane decides. REFUTED only by a row's own rule,
reproduced, and traced by a person in a dated amendment (the recorder never writes REFUTED by itself). Otherwise REFUSED
with the rows it rests on, or PENDING.

## Machines and money

The Mac only (the operator's go: Mac only, Claude only, US$0). Node with `instruments/interval/` and
`instruments/bigfloat/`; no pod, no paid API, no Arb/FLINT/mpmath (so that the second computation shares no library with
the authors' python-flint; nor MPFI, at any stage: a row our two layers cannot resolve is REFUSED (resolution)).
**Ceiling: US$0.** Wall-clock budget on the Mac: 6 hours of compute for all rows together, measured and recorded per row.

## Stop rules

- S-1 the time budget: a row that has not finished within its sealed budget (set in the formula-sheet amendment; 2 h
  default) is stopped and REFUSED on resources, with the measurement; a retry only by amendment.
- S-2 integrity: any I1 mismatch — nothing is computed.
- S-3 upstream moves: a v2 of 2611.00174, or a code/data/Lean release, during the run: the run stays at v1; the new
  material is pinned and enters only by amendment.
- S-4 resolution: a double-precision straddle is re-run once in bigfloat at 128 bits, then once at 256 bits; still
  straddling: REFUSED (resolution).
- S-5 reading: a formula the text does not determine is REFUSED (reading) for that row; no guess is computed.
- S-6 a control accepted: the instrument that accepted it is broken; every verdict it gave is withheld.
- S-7 money: any step that would cost money (a pod, an API) is not taken; this lane is US$0.
- S-8 outreach: nothing is posted, filed or sent; no ask for the Lean (Q6); any later text to the authors (a typo
  found by LV or CONST) is a facts sheet the operator writes in his own words, on his word.

## What this lane does NOT establish

- Theorem 1 as a theorem. The optimality half (Theorems 3–4) and Theorem 2 are proved by hand in the paper and are not
  computed here; the attainment half rests on the c-dependent analysis of Section 7 and Appendices A–F (steepest descent
  with symbolic constants, Bessel asymptotics, Euler–Maclaurin bounds), which this lane at most READS where a row names
  it. A re-decided Table 4 is necessary for Theorem 5, not sufficient.
- Any bound at a finite central charge: c_att and c_opt are not computed by the authors, and "nothing is claimed at
  finite c" (`:2418`). No finite-c positivity check of g itself is made (Q8); ILL is a computed illustration only.
- The Lean verification the post mentions, until it is released (LEAN, NEEDS DATA), and which statement it covers.
- The numerics of Section 5 and Conjecture 1 (NUM, NEEDS DATA).
- Anything about black holes or 3D quantum gravity beyond what the theorems say about the spinless modular bootstrap of
  2D CFTs; FID records how the post's words compare, it does not decide physics.
- The OpenAI sphere-packing argument (`[OpenAI, Ch. 1]`), which the paper says it did not verify and does not depend on.
- The second preprint (2611.00175, the Hawking–Page transition): out of scope; no artifact to decide.
- Anything about Anthropic's process, the agents, the unnamed physicist, or which model obtained what.

## What is published

Records under `corpus/modular-bootstrap/`, a certificate when every registered row has a verdict, and a report page built
from the records. Nothing is posted, filed or sent without the operator's word.
