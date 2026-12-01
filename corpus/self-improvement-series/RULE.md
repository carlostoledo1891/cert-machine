# The selection rule of the self-improvement series, as applied

Written 2026-12-01 between 01:11 and 01:30 UTC (`date -u` read at 01:11:16 and 01:26:30) by an agent for the control
room; the operator's answers of 1 Dec folded in at 01:31–01:33 UTC. It becomes the registered rule when the operator
commits it and stamps it (as the Qwen pre-registration was stamped:
`notes/qwen-self-rewriting-preregistration-2026-11-22.md.ots`); until then the timestamp the grant promised does not
exist yet.

## Why this file exists

On 29 Nov 2026 the BlueDot Rapid application (field 8, `outreach/bluedot-rapid-qwen-2026-11/fields-v2.json`, sent
29 Nov) promised "the same audit of three more published self-improvement claims, chosen by a rule written and
timestamped before I look at any result (public weights, a printed accuracy gain, a stated evaluation)". Field 12 caps
GPU time at US$300 per claim and returns unused funds. This file writes that rule down as the scout of 1 Dec applied it
(`notes/self-improvement-scout-2026-11-30/SCOUT.md`, `corpus/targets.json` rows), lists every candidate considered and
why each passed or failed, and says what was known before it was written.

## The rule (verbatim as sent, then as applied)

As sent (field 8): **"chosen by a rule written and timestamped before I look at any result (public weights, a printed
accuracy gain, a stated evaluation)"**.

As applied, three parts. A claim is eligible only if all three pass.

- **R1 PUBLIC WEIGHTS.** The improved model is downloadable, **or it is rebuilt exactly from public weights and public
  code or data by an edit or a procedure that is printed or released** (the exact-public-rebuild clause, the operator's
  ruling of 29 Nov–1 Dec: an exact public rebuild from released code and data counts as "publicly runnable"). A
  described-but-unprinted edit fails. A procedure whose code or data is not released fails.
- **R2 PRINTED ACCURACY GAIN.** The authors print a before → after accuracy number for the improved model against its
  starting model.
- **R3 STATED EVALUATION.** The benchmark, the problem count, the decoding and the grader are stated well enough to
  re-run. A closed grader passes when its model snapshot and its prompt are printed (SEAL); it fails when the grader is
  named only loosely or the decoding is stated inconsistently (Agent0, R-Zero, as the scout read them). This line about
  closed graders was put into words on 1 Dec while applying the rule; it was not in the text sent on 29 Nov (the
  operator kept it, 1 Dec).

What is NOT a rule term (operator's ruling): the scout's brief asked for claims from mid-2025 onward. That window was a
search guideline for the scout, not part of the rule sent to BlueDot. Absolute Zero (v1 6 May 2025) is therefore kept.

What the rule as sent does not say: it gives **no order among candidates that pass**. As applied, exactly three
candidates passed all three parts; the fourth closest (SPIRAL) has R3 unverified, and R-Zero's rejection rests on a
README read with R2 not opened. **Added on 1 Dec by the operator, before any run: the three claims of the series are
those that passed on 1 Dec. A claim that passes later (on a fuller read or a new release) is a candidate for a later
series, and enters this one only under the replacement rule** (a chosen claim becomes impossible before its GPU stage;
SPIRAL first, after its evaluation section is read and recorded).

## The lesson the series carries (method, not a selection term)

From the Qwen audit (`certs/qwen-self-rewriting-stage3.json`) and the WSP audit (`corpus/targets.json` row
`wsp-2026-11`): the base model at its own model card's settings is a required arm, and accuracy is reported among
finished answers beside the share cut at the limit. This shapes the audits; it selects nothing.

## Every candidate considered

Read by the scout of 1 Dec 00:41–00:47Z onward (35 fetches) and re-read while drafting (24 fetches; the TeX sources
of the three chosen papers, their repositories and model listings; `notes/self-improvement-series-2026-12-01/fetched/`).

### Passed (the three audits)

| # | Claim | R1 | R2 | R3 | Note |
|---|---|---|---|---|---|
| 1 | **Self-WSP** (Ling, Zhong, Zhang, Huang; arXiv 2611.28833 v1, 21 Nov 2026): Qwen3.5-0.8B edits its own weights; GSM8K 11.8 → 62.2, MATH500 7.0 → 32.2 (the abstract quotes the continued runs; the ordered-interface rows of the same table `tab:examples` give 61.0 and 24.7: different rows, not a disagreement) | PASS by printed edits: the base `Qwen/Qwen3.5-0.8B` is public, and App. D (tables `tab:edits`, `tab:edits_math`, `tab:edits_math2`) lists "every kept edit behind all 24 selected models, transcribed from the editor's JSON output". No code or edit file is released. Whether the printed rows fix the bytes is Stage 1's question; the drafting already found that 6 of the 24 cannot be rebuilt (unprinted random redraws), the abstract's 62.2% GSM8K model among them (see the Stage 1 plan) | PASS | PASS, grader and prompt not described: 1,319 GSM8K × 2, 500 MATH500 × 4, thinking on, 32,768 tokens, T 0.6, top-p 0.95, top-k 20, presence 1.5 (App. B) | **The rule picked it.** It builds on WSP (Takehi et al.), which this lab already found to be mostly a settings effect (`wsp-2026-11`). A reviewer may read the choice as picking a target whose answer we expect. It was not picked for that: it is the newest claim that passes, and the only one whose improved model is pinned by printed numbers. The prior WSP measurements of this same base model are disclosed below. |
| 2 | **Absolute Zero Reasoner** (Zhao et al.; arXiv 2505.03335 v3, 16 Oct 2025; NeurIPS 2025): self-play with no external data; on Qwen2.5-7B-Coder Math Avg 23.9 → 39.1 (+15.2), Total 40.2 → 50.4; on Qwen2.5-7B Math Avg 27.5 → 38.4 | PASS: `andrewzh/Absolute_Zero_Reasoner-Coder-7b` @ `17dc8867…`, `andrewzh2/Absolute_Zero_Reasoner-Base-7b` @ `a4a1130b…` (and 3B/14B) | PASS (table `tab:model_performance`) | PASS: six math benchmarks, greedy, 16,000 tokens, seed 2, templates named (`azr` for AZR, `qwen-boxed` for the base) in the released harness | Kept despite the May 2025 date (operator's ruling). |
| 3 | **SEAL** (Zweiger, Pari, Guo, Akyürek, Kim, Agrawal; arXiv 2506.10943 v2, 18 Sep 2025; NeurIPS 2025): Qwen2.5-7B writes its own finetuning data; no-passage SQuAD 39.7 (self-generated, no RL) → 47.0 (SEAL) | PASS **by the exact-public-rebuild clause**: no trained checkpoint; code, data, the RL rounds' SFT data and the self-edits are released (`Continual-Intelligence/SEAL` @ `6d9c9f9e…`) | PASS (table `tab:merged_knowledge_incorp`) | PASS with a closed grader: 200 passages, 974 questions, `gpt-4.1-2025-04-14` with its prompt printed (appendix "Experimental Details: Knowledge Incorporation", Evaluation Details); the released code calls the alias `gpt-4.1` | Found while drafting: the repository also releases the 974 per-question answers and GPT-4.1 verdicts of every evaluated arm (`general-knowledge/results/query_server/eval/*.json`). |

### Alternate (not chosen; R3 not verified)

| Claim | R1 | R2 | R3 | Why not chosen |
|---|---|---|---|---|
| SPIRAL (Liu et al.; arXiv 2506.24119 v3, 2 Mar 2026; ICLR 2026): "up to 10% across a suite of 8 reasoning benchmarks" | PASS (`spiral-rl/Spiral-Qwen3-4B`) | PASS (abstract) | not read | The evaluation section was not opened. It replaces a chosen claim only if one of the three becomes impossible (operator's word), after one fetch of its evaluation section. |

### Failed

| Claim | R1 | R2 | R3 | Why it fails |
|---|---|---|---|---|
| Recursive Self-Editing, SELFWRITE (Zhang & Li; arXiv 2611.29513 v1, 22 Nov 2026), Qwen3.8-27B; gate 73.95 → 76.45 | FAIL | pass | pass | The base is public; the edits ("a short program and a low-rank tensor") are neither printed nor released. |
| Agent0 (Xia et al.; arXiv 2511.16043 v2), Qwen3-8B-Base math 49.2 → 58.2 | weak | pass | FAIL | No checkpoint; "greedy decoding, pass@1" printed beside mean@32; GPT-4o judge; max tokens not stated. |
| R-Zero (arXiv 2508.05004) | weak | not opened | FAIL | No checkpoint found; the README says answers are re-checked by an OpenAI GPT model (no snapshot read). **Read from the README only, R2 not opened**: a thinner rejection than the others (see the report's gaps). |
| ImproveAnyTask (arXiv 2610.06347) | FAIL | vague | FAIL | No release; the abstract names no model or benchmark; the improver may be an external agent. |

### Seen, not scouted (no verdict under the rule)

Darwin Gödel Machine (arXiv 2505.22954; from memory its agents run on API models, unverified), Deep Self-Evolving
Reasoning (arXiv 2510.17498), Spatial-Zero (arXiv 2611.30424), SePT (arXiv 2510.18814): search summaries only. Opened
as prior art and not a candidate: "On the Generalization Gap in Self-Evolving Language Model Reasoning" (arXiv
2606.01075).

## What was known before this rule was written (so not blind)

- **Self-WSP's base arms on MATH500 have already been run by this lab.** The WSP audit ran `Qwen/Qwen3.5-0.8B` @
  `2fc06364715b967f1860aea9cf38778875588b17` (still the head on 1 Dec 2026) on the 500 MATH-500 problems × 4 samples
  (`certs/wsp-baseline.json`): at T 0.6 / top-p 0.95 / top-k 20 / presence 1.5 / 32,768 tokens / thinking on (exactly
  the settings Self-WSP states) 7.2% all-sample floor, 93.1% cut; in the card's non-thinking text settings 44.0%
  all-sample floor (45.6% first sample), 0.3% cut. Self-WSP prints 7.0% for its base and 32.2% for its best MATH500 edit.
  These are known numbers about the base, not results about Self-WSP's edits. The audit re-runs both arms fresh, paired
  with the edited arms on the same engine and seeds.
- **SEAL's own released results were opened while drafting** (`results/query_server/eval/iter2.json`): baseline 0.3336,
  adapter 0.4699, `split_newlines: true`, `eval_times: 1`, and two question records. These are the authors' results, equal
  to the printed 47.0; nothing of ours.
- **AZR:** a LessWrong post on incorrect baselines discusses AZR's base numbers (read only through a search summary by
  the scout); an ARENA team re-implemented training at 3B without testing the reported gains.
- No run, no download of model weights, no grade of ours exists for any of the three claims.

## Statement

This rule and the candidate table were written before any result of ours on any of the three claims exists. No GPU
has been rented for the series. The operator's ruling (1 Dec): **only if funded** — nothing under this series runs, the
Mac-only stages included, unless BlueDot (or another funder) pays for it; if funded, every stage also waits for this
rule's commit and the operator's word.
