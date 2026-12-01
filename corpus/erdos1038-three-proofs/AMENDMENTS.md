# erdos1038-three-proofs — amendments (dated; each sealed before what it governs)

PREREG.md is never edited after its seal; every change is an amendment here, dated with `date -u` and timestamped with
OpenTimestamps with the commit that adds it.

## A1 — the operator's answers to the Phase A questions (2026-12-01, sealed with PREREG.md)

Written 2026-12-01 ~02:38 UTC by an agent of the control room. The operator's word, relayed by the control room:
"SEAL AS RECOMMENDED (Q2–Q11 as you recommend) and Q1 = ceiling US$15 on one CPU pod (cpu3m 16 vCPU / 128 GB,
deadline from the price read at creation); the pod waits for his top-up." The questions and the recommendations
adopted are those of notes/erdos1038-2026-12-01/PHASE-A-REPORT.md (an untracked note), restated here so that this file
stands alone:

- **Q1 — ceiling and shape.** US$15 for the lane, on ONE CPU pod, cpu3m 16 vCPU / 128 GB RAM, container disk 120 GB,
  image runpod/pytorch:1.0.2-cu1281-torch280-ubuntu2404. DEADLINE = the pod's creation time + ⌊(15 − 1.5) / price⌋
  hours, the price read from the catalog at creation, and no later than the hour at which the RunPod balance read just
  before creation would fall below US$2. The pod is not created before the operator's top-up. The pod's start
  conditions (creation time, price, balance, DEADLINE, AUDIT_SHA, pod id) are recorded as A2 at creation.
- **Q2 — where to build.** Every kernel row (I1, CHB, B1/B1b, AX, BRB, K1N, K1W, K2, KR, CTRL) runs on that pod; none on
  the Mac (15 GiB free) or on GitHub-hosted runners.
- **Q3 — the challenge's scope.** As sealed: `E1038Challenge.lean` (the window with non-attainment over
  formal-conjectures' `parts.i` class, formal-conjectures' `parts.ii` verbatim, the equality case) plus K1W for Wang's
  exact `MainTheorem`. A Mathlib-only transcription of the one-cut D with a proof that it equals Wang's `L` is not part
  of this lane; it may be proposed after W-WINDOW has a verdict, by a new amendment.
- **Q4 — the FID readers.** A fresh Claude agent and Astra (Codex CLI), blind to each other, to the Phase A report and
  to any reading by the control room; F-a and F-b in one template, written and sealed as an amendment before either
  reader starts.
- **Q5 — Budala's code.** Our deciders reuse none of it: nothing of his is executed, imported or copied. An inequality
  whose exact statement is written in neither his paper nor his notes may be read from his `.py` file for its STATEMENT
  only; each such reading is listed in BUD-INV with file and line. Otherwise the inequality is REFUSED (reading).
- **Q6 — BUD's scope and budget.** BUD-INV, then BUD-C (the constant system and the one-cut global minimality) and
  BUD-U (the upper-witness inequalities), on the Mac under one caffeinate, with an 8-hour compute budget in total. The
  small-k, high-k, middle and terminal-ledger families enter only by later amendments, each with its own budget.
- **Q7 — D3's precision.** The BigInt fixed-point interval layer the lab wrote in
  `legacy/research/challenges/lane/laneb-lemniscate/verify.js` is lifted into `instruments/erdos1038-three/` for D3b and
  D3c (cert-machine's own code; the lift is declared with the file's sha256 when it is made); D3a re-runs verify.js
  unchanged, as tools/build-report-lemniscate.js does, and writes its enclosure to a record. Target widths below 10⁻³⁰.
  The transcriptions of the three systems are sealed as an amendment before anything is computed.
- **Q8 — which DPT text.** GitHub Pengbinghui/pipeline-math at 0804de27, `papers/erdos1038/Erdos_1038.pdf`, sha256
  c6baa6e345568142c00724079dcc5f4b1713ca191fad06fe82cba07842c667fa (the authors' comment of 19 Jul names that folder as
  where revisions go). The OSF v2/v3 PDFs are recorded by OSF's sha256 only.
- **Q9 — the claim comments.** Read before the seal (2026-12-01 ~02:36 UTC) and recorded in PREREG.md ("The claim
  comments"): no mathematical objection, no report of a build; one attribution objection to Wang's manuscript.
- **Q10 — sealing.** PREREG.md and this file are timestamped with OpenTimestamps and committed by explicit path with
  the instruments (`instruments/erdos1038-three/run-pod.sh`, `challenge/E1038Challenge.lean`,
  `challenge/E1038Solution.lean`) and pushed by the operator; that commit is the runner's AUDIT_SHA, and setup fetches
  PREREG.md, AMENDMENTS.md, run-pod.sh and both Lean files at it and stops if any is missing.
- **Q11 — outreach.** Nothing to teorth/erdosproblems #179, the erdosproblems forum, ShouqiaoW/erdos,
  CristianBudala/erdos-1038-proof, Pengbinghui/pipeline-math or the Lean community until W-WINDOW has a verdict; after
  that, only a facts sheet the operator writes in his own words, sent on his word.

# A3 (DRAFT) — the Mac rows' transcriptions and inventory, fixed before any computation

Written 2026-12-01 from 02:43 UTC (`date -u`) by an agent of the control room, on the operator's GO for the Mac rows
(BUD-INV, BUD-C, BUD-U, D3) relayed by the control room after the seal at 1778a303 / SEAL-0 at 0206e364. A2 is reserved
for the pod. This file is the amendment A1 Q6/Q7 and the BUD row require "sealed BEFORE anything is computed". The agent
cannot commit or timestamp; **the deviation, stated before the run:** this file's sha256 is computed and written to
`runs/mac-2026-12-01/A3-draft.sha256` with the `date -u` time BEFORE the first decider is executed, and every record
the deciders write quotes that sha256. The operator's OpenTimestamps stamp of this exact byte sequence, if he adopts it
as A3, comes after the run; until then the pre-commitment is the local hash and its time only. Nothing in the rules of
PREREG.md or A1 is changed by this file; it fills in what they leave to an amendment.

## 1. Gap 6 (the lab's own D): the source of the August check

`legacy/research/challenges/lane/laneb-lemniscate/verify.js` (sha256 8a969d8c…) names its target "src/Erdos_1038.pdf"
from an aimath.robertj1.com snapshot of 2026-08-04, and its lifted page says "VERDICT.md — full record, sources pinned
by sha256". That VERDICT.md was not lifted (LIFT.json lifts only verify.js and the page), and the source lab
`~/Projects/sin-mfg` is not on this disk (checked 2026-12-01; no copy in the iCloud Frozen-*/Safe-copies-* folders).
**So the PDF the August check ran against cannot be pinned: that sub-part of D3a is REFUSED (reading).** D3a proceeds
as A1 registered it: a reading that Appendix A at c6baa6e3 states the equations verify.js transcribes, then verify.js
re-run unchanged against `instruments/interval`, its enclosure written to a record.

The reading, done 2026-12-01 ~02:43 UTC on `pdftotext` of c6baa6e3: Appendix A (pp. 22–24) defines
Λ(y) = log((1+y)/(1−y)), X_q(y) = (2q² − 1 − y²)/(1 − y²), p(q) = log(2/(1−q²))/Λ(q), F_R (A.1), F_L (A.2), C (A.3),
∂_uF_R (A.4), ∂_vF_L (A.5), X′_q (A.6), K (A.7), F (A.8), the centres q0, u0, v0 to 35 decimals (A.9) and
D := r* − z* (A.17), each exactly as verify.js's header transcribes them; the three centre strings occur verbatim in the
text; D's 30 decimals "1.834430475762661711090753635125" are printed on p. 2 (text line 66). D3a's reading: PASSES
(a reading; the verdict of D3a is the computation's).

## 2. D3b = D3c: the one-cut system, transcribed

Budala's paper (f365cc7c…) eqs (2.1)–(2.6) and Wang's `Definitions.lean` (8d305f79…) state the SAME system, symbol for
symbol (Budala's T is Wang's s): for 0 < q < q_c = 3 − 2√2,
H(q) = 2q/(1+q)², A(q) = log H(q) / log q, F(q,u) = A(q)·log((u − q)/|1 − qu|) − log u,
u₊(q) the root of F(q,·) in (1, 1/q), u₋(q) the root in (1/q, ∞), Λ(q) = H(q)(u₋ + 1/u₋ − u₊ − 1/u₊),
q* the minimizer of Λ on (0, q_s], L = D = Λ(q*). (Budala's q_s convention u₊(q_s) = 1 is Wang's `uPlus` at `qSoft`.)
Because the two texts coincide, D3b and D3c are ONE computation, transcribed once from each text and compared as text
(above); it is reported as D3bc and is not counted as two independent definitions.

**Decider (cert-machine's own code, `instruments/erdos1038-three/d3.js`, BigInt fixed point at 10⁻⁴⁸ lifted from
verify.js, §5).** For a thin rational q: u± enclosed by interval Newton on F(q,·) with
F_u = A(1/(u−q) + q/(1−qu)) − 1/u over the box, existence and uniqueness by strict inclusion N(X) ⊂ int X, the box
excluding u = 1 (the trivial root) and u = 1/q. G(q) := Λ′(q) = H′(q)K + H(q)[(1 − u₋⁻²)u₋′ − (1 − u₊⁻²)u₊′] with
K = u₋ + 1/u₋ − u₊ − 1/u₊, H′ = 2(1−q)/(1+q)³, u′ = −F_q/F_u, F_q = A′R + A R_q, R = log(u−q) − log|1−qu|,
R_q = −1/(u−q) + u/(1−qu), A′ = (a′ log q − a/q)/(log q)², a = log H, a′ = 1/q − 2/(1+q). The G formula is the chain
rule; it is checked against a symmetric difference quotient of Λ at two points (a consistency check, recorded, not a
proof step). Bracket: bisection on the sign of G at thin points from [0.0257, 0.0258] to qa < qb with G(qa) < 0 < G(qb),
qb − qa ≤ 10⁻⁴⁰; by continuity of G (F_u ≠ 0 at both roots, certified) a stationary point q̂ ∈ (qa, qb). L enclosure:
Λ(qm) + G([qa,qb])·([qa,qb] − qm), with u± enclosed over the q-interval. Reported: q̂ and L enclosures; whether q̂ lies
in Wang's clause (8–9) window and L in clause (10–11)'s; Budala's printed q* and D brackets (2.7) checked for
containment of ours. That q̂ is THE global minimizer is not D3's claim (K1W, BUD-C).

**D3 verdict rule (A1, unchanged):** CERTIFIED when the D3a and D3bc enclosures intersect, each lies inside
(1.834430475762661, 1.834430475762662), DPT's 30 printed decimals and Budala's printed bracket are consistent with them
(digit rule: truncation or half-up rounding, stated), and both widths are < 10⁻³⁰. **Controls first:** (c1) the last
digit of DPT's 30-decimal D tampered (…125 → …126) must fail the digit check; (c2) the system with H's constant 2
replaced by 2.000000001 must give an L enclosure outside Wang's window; (c3) a bracket shifted by 10⁻²⁰ must fail the
sign test (G does not change sign there); verify.js's own four mutation controls must be rejected (D3a).

## 3. BUD-INV — the inventory (paper f365cc7c…, notes in the v1.0.0 supplement)

From the paper's §6.1, §11.1–11.2 and §9, and `interval_cert.md`, `upper_proof_audit.md`: the families of finite
claims, with the checkers he names. (Family level for all; inequality level for the two families in scope.)

| family | where stated | his checker (not read, not run) | in scope now |
|---|---|---|---|
| C: the one-cut constant and its global minimality | paper §2 (2.7); interval_cert.md §3, §6, §7 | interval_cert.py | **yes (BUD-C)** |
| U: the upper witness and compatibility | paper §9 (9.6)–(9.10); upper_proof_audit.md §3.1, §4.1 | certify_upper_witness.py (his "redundant audit") | **yes (BUD-U)** |
| small-k (extended) | paper §6.1(1); clean_small_k_extended.md | certify_clean_small_k_extended.py | later amendment |
| high-k split | §6.1(2); clean_highk_domain_split.md | certify_clean_highk_split.py | later |
| middle bridge (large atom z0, Abel–Chebyshev middle, coupled dual + extension, small-atom bridge) | §6.1(3); clean_middle_bridge_assembly.md | five checkers | later |
| high tail (quantile-adjoint high interval) | §6.1(4) | certify_quantile_adjoint_high_interval_audit.py | later |
| 512-cell terminal ledger | §6.5 | run_quantile_adjoint_uncapped_ce5eda68.py + assembler | later |
| explicit sequence (sharpness) | §8; explicit_sequence.md | — | later (prose) |

**BUD-C, inequality level** (u = arcosh((3+a)/(1−a)) = −log q; w = qt; interval_cert.md (2.1)
H(u,w) = log(2w/(1+q)²) + A log(|w−1|/(w−q²)), A = (u − log 2 + 2 log(1+q))/u; ℓ(u) = 2/(1+q)²·[w_L − w_R +
q²(1/w_L − 1/w_R)]; w_R ∈ (q,1), w_L ∈ (1,∞) the unique nontrivial roots (his §4, analytic, READ not decided):
- C1 (§3) u₀ ∈ [2.09045650708828925929014634202086900672159, …160], u₀ the zero of uT(u) − B(u), T = tanh(u/2),
  B = log 2 + 2 log cosh(u/2); and a₀ = 2T(u₀)² − 1 ∈ [0.216626132116051800872149480350594596, …600].
  Decided in BigInt fixed point: sign change of uT − B at the two printed endpoints (monotone: D′ = (u/2)sech² > 0,
  analytic), a₀ by monotone evaluation.
- C2 (§6.1) on [u₀, 2.1]: H_u(u, 0.152) > 0 and H_u(u, 1.489) > 0; H(2.1, 0.152) < 0 and H(2.1, 1.489) < 0;
  q < 0.124 there; and 2(1.489 − 0.152 − 0.124)/(1 + 0.124)² > 1.92025176986107065 (exact rational).
- C3 (§6.1) on [2.1, 2.5]: ℓ(u) > 1.86451404560822112867 (our own box schedule; roots enclosed by interval Newton).
- C4 (§6.2) ℓ′ < 0 on [2.5, 3.64]; ℓ″ > 0 on [3.64, 3.68]; ℓ′ > 0 on [3.68, 6] (ℓ′ = 2E/(1+q)², so the sign of ℓ′ is
  his E's; our own adaptive boxes, second derivatives by w″ = −(H_uu + 2H_uw w′ + H_ww w′²)/H_w, partials of H by
  forward-mode second-order jets over intervals).
- C5 (§6.3) Q = e^{−6}: 2 − Q − 4Q² − 2Q³ > 0; log(2·1.43) + A(6)·log(0.43/(1.43 − Q²)) < −0.01299;
  2(1.43 − 1/2 − Q)/(1 + Q)² > 1.84588019506400953516. (His implications from these to w_R < 1/2, w_L > 1.43 on
  u ≥ 6 are analytic, READ.)
- C6 (§7) the stationary point: E (equivalently ℓ′) changes sign across [3.66065992241038892979251191992970501252839,
  …840] (BigInt fixed point), and the induced q* and ℓ* lie in his printed brackets
  q ∈ [0.025715536866527450322576371663919652, …655], ℓ* ∈ [1.834430475762661711090753635124786142, …145].
- Global minimality (his §6 conclusion) is the conjunction C2–C6 with ℓ* < 1.8458 (READ as logic; each piece decided).

**BUD-U, inequality level** (upper_proof_audit.md; B = 2√2, r = √2 − 1, R = √2 + 1, q = 2^{1/4}, h = 9/25,
d = (√2 − 1)/2, s = √(5/(8√2 − 3))):
- U1 (30) arsinh(1) = log(1 + √2) > 5/6.
- U2 (32)/(34) G(B) = log(11/4)·log(B − 3/4) − log(3/4)·log(B − 11/4) > 0; and the intermediate rational facts:
  275807² − 2·195025² = −1 and b₀ = 551614/195025 < 2√2; (36) G(b₀) > 24117/3125000.
- U3 (35) log(11/4) > 2529/2500; log(u₀) > 1829/2500 (u₀ = 1621381/780100); log(4/3) < 2877/10000;
  log(1/v₀) < 1591/625 (v₀ = 61181/780100).
- U4 (52)–(55) 11892/10000 < q < 118921/100000; 141421/100000 < √2 < 707107/500000 < 70711/50000; s > 77551/100000;
  (qs)² < (92225/100000)².
- U5 (57)–(58) log((q+1)/(q−1)) > 6121/2500; log(1/d) < 7873/5000; artanh s > 517/500; artanh(qs) < 16039/10000.
- U6 (59)–(60) W(2) = (q+h) log d + log((q+1)/(q−1)) > 1/125; W(3/4) = W(2) + 2(q+h) artanh s − 2 artanh(qs)
  > 1233/312500; and the sign fact under (45): q(2 − x)/x − h > 0 at x = 3/4.
- The closed forms (38), (43)–(45), (48), (49) and the reduction of C₋ < C₊ to one endpoint are analytic: READ, not
  decided.

**Deciders** (`instruments/erdos1038-three/bud.js`): `instruments/interval/` (outward-rounded doubles, its `log`,
`exp`, `tanh`) and `rational.js` (exact) for the doubles rows; the BigInt fixed-point layer for C1 and C6. Each
inequality is decided on our enclosure of its left side; **each decider first refuses its planted control**: the same
inequality with its threshold moved past our enclosure (so the planted statement is false) must not be CERTIFIED.
Per inequality: CERTIFIED / REFUTED (enclosure entirely on the wrong side) / REFUSED (resolution). Nothing of Budala's
code is executed, imported or copied; no `.py` file was opened for a statement (A1 Q5 not invoked).

## 4. Budget and machine

nice -n 19, Node, one process at a time, RAM ≤ 4 GB (BigInt and doubles only), total compute ≤ 8 h (A1 Q6), under one
caffeinate. Records under `corpus/erdos1038-three-proofs/runs/mac-2026-12-01/`.

## 5. The lift (declared)

`instruments/erdos1038-three/hp.js` copies, unchanged, the BigInt fixed-point layer of verify.js (its lines 140–247:
`FXD` through `hLog` and `BH`; verify.js sha256 8a969d8c…, itself lifted from sin-mfg unpatched per PROVENANCE.json) and
adds, as new code, an outward `hExp` (argument halving to |y| ≤ 2⁻⁶, Taylor with a Lagrange remainder bound, then
squaring) and `hSqrt` (interval Newton with a final inclusion check), each with a test against exact rational bounds
before use.

**At sealing (control room, after the Mac run):** this text was fixed by its sha256 (27d3af71…) in runs/mac-2026-12-01/A3-draft.sha256 at 02:43:57 UTC on 1 Dec, before any decider ran; it is committed and OpenTimestamps-stamped AFTER the run. It changes no rule. Every Mac record quotes the hash.

# A4 (DRAFT, NOT SEALED) — Budala's remaining families: inventory, method, controls, budget

Written 2026-12-01 from 15:11 to about 15:28 UTC (`date -u`) by an agent of the control room, on the operator's word "do
the free Mac work" relayed by the control room after A3 was sealed (8122dfbf; the Mac rows committed at 5b7e45ec). A2
stays reserved for the pod. **Nothing below has been computed.** This file and the four inventory files it pins are for the
operator to seal; no decider of these families runs before his word. Rules of PREREG.md, A1 and A3 are unchanged; this file
fills in what BUD's row leaves to an amendment ("BUD-R1… the rest … as the inventory lists them", "each with its own
budget", A1 Q6).

## 1. The inventory (the transcriptions), pinned

Every finite claim of the six remaining families (A3 §3: small-k, high-k, middle, high tail, the 512-cell terminal ledger,
the explicit sequence) is transcribed, with its file:line in the v1.0.0 supplement
(`erdos_1038_public_verification_v1.0.0.tar.gz`, sha256 99f4d31d…, internal SHA256SUMS all OK), in four files:

| file | families | ids | sha256 |
|---|---|---|---|
| `A4-inventory/SK-SEQ.md` | small-k (clean_small_k_global.md, clean_small_k_extended.md, clean_low_range_assembly.md); explicit sequence (explicit_sequence.md, paper §8) | SK-1…SK-77, SEQ-1…SEQ-21 (SEQ-16 = 42 per-n checks) | ce317a23afba40f2b5035fe6c528fb4b3f2f36184c86c17319b88c4585a10ccd |
| `A4-inventory/HK.md` | high-k (clean_highk_domain_split.md, clean_highk_adversarial_audit.md) | HK-1…HK-92, DEF-* (47) | 3d89ac94aaf7def63849bdea19e3e28a1add83eb58fe9bf0e51c2baf9beb2600 |
| `A4-inventory/MID.md` | middle (clean_middle_bridge_assembly.md and the 13 notes and transcripts it rests on) | MID-1…MID-339 | 004041ec4ee42cccbb0ffe1dff122d947bad288eefe2ad7eed18e98789965135 |
| `A4-inventory/HT-TL-RU.md` | high tail (HT-1…19), transition and 512-cell terminal ledger incl. preflight (TL-1…44, TL-12a–g), range union (RU-1…14), platform identities (PL-1…11), author-marked non-dependencies (ND-1…15) | 110 ids | 637886e8204c0f11de21faef465b27755c56fa2f023fa8df01fe4b0d72ddf4a9 |

About 640 ids in all, each with: file:line, the statement verbatim (his LaTeX), the definitions it needs (each with
file:line), its kind (exact-rational, transcendental-point, cover-over-range, table-row, bracket, identity,
certificate-data, per-cell-ledger, provenance), the margin he prints, flags (SOIC = statement only in code; DIAG/ND =
he marks it as a diagnostic or non-dependency; DUP = a restatement; UPSTREAM = a claim of another family), and, per file,
the analytic (prose) steps, one line each with file:line, which are READ and never decided.

**How the inventory was made (disclosed).** Four sub-agents of the control room, each told to read only the named notes,
transcripts and the paper's text (never a `.py`, never the web), wrote one file each (2026-12-01, ~15:12–15:26 UTC). The
control room spot-checked seven items against the source lines (HK-40…42 table, HK-22, HT-1, TL-6, MID-150, MID-200,
MID-210): the statements and numbers match; a cited line can be off by up to two lines (a block's first line versus the
printed statement). The middle file's author grep-checked every decimal of nine or more places against the sources. One
agent ran `shasum` on named files (every stated SHA-256 matched). Readers of this lane may trust the numbers as printed
in the inventory only after the decider re-reads the cited line; every decider prints, for each item, the source line it
evaluated (rule §4.1).

**Ambiguities the inventory records** (each file's last part lists them; the ones that change what can be decided):
D_upper is not printed where several notes use it; two sign conventions for E; the seam (6.6) printed as ">" in the paper
and "=" in four notes; route counts that do not sum to box counts in three middle runs; files cited but not in the
release (`check_highk_surrogates.py`, `explore_abel_chebyshev_coupled_dual_3p84.py` and its PASS, two `conditional_*.log`,
`SHA256SUMS.clean_high_xi`); two different "middle unions" (capped Abel–Chebyshev to 17/5 then the coupled wrapper,
versus cap-free to 3.30, small-atom to 3.64, coupled from 3.40); the 384-bit audits running to 96/25 = 3.84 past the
paper's 3.832; the explicit sequence's constants C_st, δ₀ and "for all sufficiently large n" given no numbers.

## 2. Classification (mechanical, from the inventory's own fields)

Each id is put in exactly one class by this rule, applied in order; the class table is written by the decider before it
evaluates anything and is part of its record:

1. **P (provenance)**: kind provenance / a sha256 claim → re-hashed by `shasum`; CERTIFIED on a match.
2. **N (not a dependency)**: flagged DIAG or ND, or called "diagnostic", "exploratory", "not claimed", "numerical evidence
   only" by him → not decided; COMPUTED at most (a value printed beside his), never a verdict.
3. **R (duplicate)**: flagged DUP → decided once, under the id it duplicates.
4. **U (undecidable as stated)**: the statement needs a quantity the notes never give (an undefined constant, an
   unprinted configuration, "for all sufficiently large n" without numbers, D_upper where no value is printed and the
   statement's truth depends on which value) → REFUSED (reading), with what is missing. A1 Q5 applies: if the missing
   piece is a STATEMENT written in a named `.py` file of the release, that file may be opened for that statement only
   (file and line recorded in the class table; never executed, imported or copied); if found, the item moves to D.
5. **S (schedule-only SOIC)**: the statement is evaluable from the text and only his box schedule, grid, bisection rule or
   route criteria are missing → decided with cert-machine's own schedule (D below). His schedule is not needed: a
   re-decision covers the stated range with our boxes.
6. **K (certificate to construct)**: the statement is a pointwise inequality he proves with certificate data he does not
   print (the coupled-dual measures ζ₁…ζ₂₀, λ, a, b; the per-box duals) → decided only if cert-machine constructs its own
   certificate inside the family's budget (our own LP/dual search proposes, our interval code decides); otherwise
   REFUSED (resources), stated.
7. **D (decide)**: everything else that is finite: exact-rational, transcendental-point, table-row, bracket, identity
   (checked at its printed instances or symbolically by exact arithmetic where it is an identity of rational functions;
   an identity with transcendental functions is checked by interval evaluation at the points the note uses and otherwise
   READ), cover-over-range.
8. **A (analytic)**: the per-file lists of prose steps → READ, not decided.

## 3. Method (cert-machine's own code only)

- **Arithmetic.** `instruments/interval/` (outward-rounded doubles, `log`, `exp`, `tanh`, `sin`, `cos`), `rational.js`
  and BigInt rationals (exact), and the BigInt fixed-point layer `instruments/erdos1038-three/hp.js` at 10⁻⁴⁸ (sealed in A3)
  for items whose printed margin is below what doubles resolve. New functions needed (e.g. arcsine potentials, Clausen
  Cl₂, Chebyshev/Abel series with explicit tails, the Fourier sums of G_r) are written in
  `instruments/erdos1038-three/bud2/`, each with a test against an independent evaluation (exact rationals, a convergent
  series with a proven tail, or a quadrature from `quadrature.js`) BEFORE use, the test recorded.
- **Never** Arb, FLINT, python-flint, mpmath for a decision, or any line of Budala's code (A1 Q5). Float evaluation may
  propose boxes or roots; it never decides.
- **D.** "D" in a statement is the constant; it is decided against cert-machine's D3bc enclosure
  [1.8344304757626617110907536351247861430208808775, …8863] (D3.json, sealed run). Where a statement prints D_upper as a
  number, that number is used; where it does not, the class is U unless the statement holds for every value in Budala's
  printed bracket (then D with his upper end 1.834430475762661711090753635124786145, stated).
- **Covers** (cover-over-range, per-cell-ledger): adaptive bisection over the stated range from a uniform start, with a
  minimum box width per item fixed in the class table; root enclosures by interval Newton with strict inclusion; values
  by the centred (mean-value) form where a derivative is available. An item is CERTIFIED when every box decides; REFUTED
  when a box is decided entirely on the wrong side (a person traces it, and only an amendment records REFUTED); REFUSED
  (resolution) when a box reaches the minimum width undecided; REFUSED (resources) when the family's budget runs out.
- **The 512-cell ledger (TL-23)**: G_r(a) ≥ 0 for 0 ≤ a < 1 and 2751/1000 ≤ r ≤ 34547/10000, from G_r's definition as
  the inventory transcribes it; his 512 uniform r-cells of width 7037/5120000 are used as our outer partition (so that
  progress and refusals are reported per cell), each covered by our own (r, s) boxes, θ₀ = πs; the region 1 − a ≤ 10⁻⁴ by
  our own expansion of G_r at a = 1 with an explicit remainder, written and tested before use. His logs are not inputs.
  His 1,148,422 accepted boxes at 320 bits took him about 1.3 core-hours by the inventory's estimate; in doubles we may
  need more boxes or may not resolve cells whose margin is below double precision: those are REFUSED (resolution).
- **Order** (cheapest and most self-contained first): P items; SK; SEQ (the 42 per-n checks and any other decidable
  item); HK; HT points and brackets; TL preflight items; RU; MID points, brackets and tables; HT/TL/MID covers; K items;
  TL-23 last.

## 4. Controls and records

1. Every decided item prints the source line(s) it evaluated (re-read from the release at run time, sha256 of the note
   recorded) beside our enclosure.
2. **Planted false version first, through the same path** (the A3 run-4 rule): for a point or bracket, the threshold
   moved past our enclosure and fed exactly as the real one is fed; for a cover, the same cover with the bound moved past
   our worst box value (or over a range extended across a known sign change); for an exact item, a falsified variant
   (one digit changed). The planted version must not be CERTIFIED, or the item is REFUSED (control accepted: instrument
   broken) and every item of that decider is withheld (S-6).
3. **Family-level control** before each family: one item from his text with one printed digit changed (chosen by the
   class table, not after seeing results) must be refused.
4. One record per family under `runs/mac-A4-<date>/`: the class table, every item's verdict, enclosure, margin, boxes,
   seconds, the sha256 of every input, and the A4 sha256.

**Per-family verdict.** A family is CERTIFIED only when every item of class D, S and P is CERTIFIED and no K item is
REFUTED; otherwise it is REFUSED with the counts per class and verdict word. N items never count; U and K items that are
REFUSED keep the family REFUSED (stated as "n items undecidable from the text", "n certificates not constructed"). No
family verdict says anything about the prose (class A).

## 5. Budget and machine

Mac only; `nice -n 19`; one decider process at a time; RAM ≤ 4 GB (each decider checks its own RSS and stops at 3.5 GB);
one `caffeinate -i` per run; **the battery is read before every family and every 15 minutes during a run: below 25 %
the run pauses (the decider checkpoints between boxes) and resumes only on AC power or above 40 %.** Compute caps
(wall-clock, our code): small-k 2 h; explicit sequence 1 h; high-k 2 h; high tail 3 h; TL without the ledger 2 h; range
union 0.5 h; middle without K 6 h; K items 6 h in total; the 512-cell ledger 12 h. Total cap 34.5 h. A family that hits
its cap stops: its undecided items are REFUSED (resources), and the remaining families still run. No pod, no paid
service; a pod for the ledger only by a later amendment and the operator's word.

## 6. What this cannot establish

That Budala's proof is complete: the reductions that make these finite claims sufficient are prose (class A); the
author's own "middle unions" differ between notes, and this amendment decides the items, not which union is the proof's;
the explicit sequence's asymptotic statements without numbers stay READ. Nothing about Wang's Lean or DPT.

**Sealed by the control room before any decider of these families ran (2026-12-01).**
