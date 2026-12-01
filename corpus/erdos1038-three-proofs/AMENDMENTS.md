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
