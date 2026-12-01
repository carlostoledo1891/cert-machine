# Pre-registration: three audits of published self-improvement claims

Written 2026-12-01 between 01:11 and 01:30 UTC (`date -u` read at 01:11:16 and 01:26:30) by an agent for the control
room; the operator's answers of 1 Dec folded in at 01:31–01:33 UTC (renamed from `PREREG-draft.md`). Not registered until
the operator commits and stamps it. Nothing in it has run: no pod, no download of model weights, no generated token, no grade. It becomes a
registration only when the operator commits it (with `RULE.md`) and stamps it; a later change is a dated amendment,
committed before the code or the run it changes. Template: `notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md`
and its records `certs/qwen-self-rewriting-stage1.json`, `certs/qwen-self-rewriting-stage3.json`.

**Funding gate (operator's ruling, 1 Dec): ONLY IF FUNDED.** The rules are written now. Nothing under this series runs,
the Mac-only stages included (Self-WSP Stage 1, SEAL Stage 2, AZR Stage 0), unless BlueDot (or another funder) pays for
the series. If funded, the GPU caps are the application's (field 12: US$300 per claim, unused funds returned), and every
stage also needs this file and `RULE.md` committed first and the operator's word.

**The operator's answers of 1 Dec, binding here:** Self-WSP's card arm is non-thinking at 32,768 tokens and FAIR is fixed on
it, the thinking arm at 81,920 is an extra Tier 2 pair (Part 1); a printed model the rows do not pin is run as "our reading"
only where the printed counts and before → after values MATCH (Part 1); the 62.2% model is not rebuilt with a random draw
of ours; AZR's code benchmarks are out of the verdicts and AZR is limited to the two 7B pairs, with few-shot base prompts
only as Tier 2 and only from pinned demonstrations (Part 2); SEAL is decided by our two graders, GPT-4.1 grading of a replay
is only a comparison, bought on the operator's word when a replay is close and under about US$10, and two GPUs are allowed
after a probe on one (Part 3); the three claims are those that passed on 1 Dec (`RULE.md`).

---

## Part 0. What is common to the three audits

### Verdict words
CERTIFIED, REFUTED, REFUSED (with "REFUSED on resources" for an arm that did not run), COMPUTED for a number that
decides nothing. Integrity rows pass or fail; a failed integrity row stops the stage and makes every dependent row REFUSED.

### The arms, always
For each claim: **the claimed model and its base, each at the paper's settings AND at the base model card's own
recommended settings.** Each claim adds its own arms (AZR: the prompt-template asymmetry; SEAL: the no-RL baseline and
the replacement of the closed grader). The arms of a comparison share the engine, the prompts, the problem set and the
per-problem seeds; only the weights or the stated setting differ.

### Metrics, every arm
- **Accuracy** under both graders, REFUSED counted wrong (floor) and right (ceiling). With one answer per problem: the
  exact Clopper–Pearson 95% interval (10⁻⁶ grid, rounded outward). With k answers per problem: the first-sample accuracy
  with its exact interval, and the all-sample mean with a problem-level interval (mean ± 1.96 SE, SE from the per-problem
  means, rounded outward), labelled as approximate.
- **Cut share:** finish reason `length`. Looping: cut and the last 6,000 characters compress (zlib) under 15%.
- **Accuracy among finished answers:** correct finished ÷ finished, with its exact interval.
- Mean tokens, mean finished tokens, share whose thinking never closed (thinking arms).

### The test, every comparison
Per problem, d = (later arm's per-problem score) − (earlier arm's), where the per-problem score is the mean over its k
answers (k = 1 for AZR, 2 or 4 for Self-WSP, the number of LoRA seeds for SEAL). The statistic is Σd. **The one-sided
sign-flip permutation p is computed EXACTLY** by convolution over the integer-valued k·d (no Monte Carlo); for k = 1 it is
the exact sign test. Two implementations that share no code (Python `fractions`; JavaScript `BigInt`) must return the
same rational (row G2). α = 0.05 one-sided, fixed now.

A comparison is **CERTIFIED** in its stated direction when p < 0.05 under all four readings (two graders × floor and
ceiling), **REFUTED** when the other direction has p < 0.05 under all four, **REFUSED** otherwise. SEAL departs from this
(its ceiling is uninformative; see Part 3) and says so.

### The bar: "the claimed gain holds at fair settings"
For a claimed model M1 and its base M0, with P the paper's settings and C the base card's settings:
- **G1** (the claim as run): M1@P − M0@P.
- **G2** (like for like at the card's settings): M1@C − M0@C.
- **G3** (the paper's configuration against the base used as its card says): M1@P − M0@C.
- **FAIR = "the claimed gain holds at fair settings"** iff G2 AND G3 are both CERTIFIED. This is an intersection–union
  test: each part at one-sided α = 0.05, and the conjunction needs no multiplicity correction.
- **"The base at its card's settings beats the claimed model at the paper's"** iff G3 is REFUTED.
- Otherwise **"not decided at this size"**.
- **R** (COMPUTED, read only if G1 is CERTIFIED): r = (M0@C − M0@P) ÷ (M1@P − M0@P), the share of the claimed gain that
  the card's settings recover with no self-improvement. r < 0.25 "the gain stands against the card's settings";
  0.25 ≤ r < 0.75 "partly a settings effect"; r ≥ 0.75 "mostly a settings effect"; within 0.05 of an edge "(at the edge)".
  These are the Qwen Stage 3 bands, fixed now.
- **Size** (COMPUTED): G1's δ with its interval against the printed gain: "consistent with" if inside, "smaller than" if
  the upper end is below it, "larger than" if the lower end is above it.

### Graders
Our graders decide; the claimant's grader (if any is runnable) is a reading that decides nothing.
- **Maths answers (Self-WSP, AZR):** `instruments/wsp/grade.py` and `instruments/wsp/grade.js` (exact, three-valued,
  standard library; written independently, each found a bug in the other on 3 Nov), and for thinking arms the rule
  wrappers `instruments/qwen-self-rewriting/stage3/grade3.py` and `grade3.js` (the thinking closes at the first
  `</think>`; no credit if it never closes; the last closed `\boxed{}` after it). New wrappers are needed per claim
  (below); each is written twice, Python and JavaScript, sharing no code, with planted self-tests (K3 pattern).
- **Short-text answers (SEAL):** two new graders, Python and JavaScript, sharing no code (Part 3).

### Engine, pods, money (common rules)
- Engine image `vllm/vllm-openai:v0.33.0` (index digest `sha256:d825baf9…a84c6e`, amd64 `sha256:91ee972a…10b3`, as
  `corpus/qwen-self-rewriting/stage3/PINS.json`), bf16, `--generation-config vllm`, the server's own token counters.
  SEAL runs its released code in its own pinned environment (Part 3).
- One pod per claim at a time; list pods first; the price is read at the create and stated; the desk pulls
  `/results` read-only and deletes the pod at completion or at DEADLINE + 900 s; every pulled file is checked against the
  pod's seal. Code is committed and pushed before the pod exists and fetched by commit (`AUDIT_SHA`).
- **DEADLINE = POD_START + CAP / PRICE hours − 900 s**, CAP the claim's remaining cap (US$300 less what the claim has
  spent; the operator may set it lower per pod). At DEADLINE the runner stops; arms not finished are REFUSED on resources.
- **Throughput first:** a probe 600 s into the first arm; an arm (or, under the pair rule, a pair of arms) starts only if
  its projection ends before DEADLINE. **Pair rule:** the two arms of a comparison start together or not at all.
- **One run.** No arm is re-run; no row is added, dropped or re-read after a result is seen; a partial arm decides nothing.
- **Replacement:** if a claim becomes impossible before its GPU stage, SPIRAL (the alternate in `RULE.md`) replaces it
  only after its evaluation section is read and recorded, by an amendment registered before any run.

---

## Part 1. Self-WSP (arXiv 2611.28833 v1)

### Pins
- Paper: v1, TeX e-print sha256 `ac4b694e9f9d89d29d33c73e2d4b1db83f4c6f87cc1806d39722cc5da9c142c0` (432,233 bytes);
  `acl_latex.tex` sha256 `b7cddffdf6e555d99aa7caf1294aee2c30b7ce76c76e6e7c7db1b4eb00d28590`.
- Base: `Qwen/Qwen3.5-0.8B` @ `2fc06364715b967f1860aea9cf38778875588b17`; shard LFS sha256 `04b1c301…4696`
  (1,746,942,600 bytes); `chat_template.jinja` (git blob `0ef09f21…`; the WSP lane's chat-template sha256
  `273d8e0e…2d80`); `README.md` (git blob `5824f176…`; sha256 `87a163af…8864`, the WSP cache's copy).
- Edited models: the Stage 1 specifications (`STAGE1-SELF-WSP-PLAN.md`), by their sha256, once Stage 1 has run.
- GSM8K: `openai/gsm8k` @ `740312add88f781978c0658806c59bc2815b9866`, `main/test-00000-of-00001.parquet` LFS sha256
  `ee7b8da9e381df27b9e3f7758a159ab2bdaa4dbaa910546cbbc47e0cb44e4f59` (1,319 rows). Gold = the text after `####`, commas
  removed.
- MATH-500: `HuggingFaceH4/MATH-500` @ `6e4ed1a2a79af7d8630a6b768ec859cb5af4d3be`, `test.jsonl` sha256
  `35dc41080a3680858b27fa7e0533d2d547825316fc5dafe5d316f4ccc5a06132` (the WSP pin).

### Which edited models are run (fixed now, before Stage 1)
- **E_M:** the MATH500 model with the highest printed test accuracy among those Stage 1 pins under V1 (expected: continued
  +12 Top-2, 32.2%, the abstract's number). **E_G:** the same for GSM8K (expected: ordered Top-1, 61.0%; the abstract's
  62.2% model cannot be rebuilt, see the plan). Next highest if the first is not pinned.
- **E_M16** (Tier 1b): ordered Top-1, 24.2%, "only 16 numbers" (the abstract's "sometimes by changing only 16
  parameters"), if pinned.
- If no model of a dataset is pinned under V1 with the three arithmetic readings agreeing, reading (a) under V1 is used
  and every row calls the model "our reading of the printed rows", **but only for a model whose printed "values changed"
  (Stage 1 row C1) and, where printed, before → after values (row C2) are MATCH under that reading**; a model that fails
  this is not run (operator, 1 Dec). Each model is evaluated on its own dataset only, as the paper does.
- **Not rebuilt:** the six models with unprinted random redraws, the abstract's 62.2% GSM8K model among them. No draw of
  ours stands in for theirs (operator, 1 Dec).

### Settings
| name | mode | temperature | top-p | top-k | min-p | presence | max new tokens | source |
|---|---|---|---|---|---|---|---|---|
| P (paper) | thinking | 0.6 | 0.95 | 20 | 0 | 1.5 | 32,768 | App. B (l. 529); also the card's own benchmark line (README l. 577) |
| C (card) | non-thinking (the 0.8B's default, README l. 585) | 1.0 | 1.00 | 20 | 0 | 2.0 | 32,768 | README l. 705 and l. 942 ("32,768 tokens for most queries") |
| C2 (card, Tier 2) | thinking | 1.0 | 0.95 | 20 | 0 | 1.5 | 81,920 | README l. 707 and l. 942 (81,920 "for benchmarking … math") |

Prompt (the paper states none; it follows Takehi et al.): one user turn, problem + "\n" + "Please reason step by step, and
put your final answer within \boxed{}." (the WSP lane's prompt), the pinned chat template, `enable_thinking` per mode.
Samples: 2 per GSM8K problem, 4 per MATH500 problem (the paper's). Seed per (problem, sample) =
int(sha256("self-wsp|" + dataset + "|" + id + "|" + k)[:8], 16) & 0x7fffffff, equal across arms.

### Arms
| arm | model | settings | dataset | tier |
|---|---|---|---|---|
| A-M / B-M | base / E_M | P | MATH500 × 4 | 1 |
| C-M / D-M | base / E_M | C | MATH500 × 4 | 1 |
| A-G / B-G | base / E_G | P | GSM8K × 2 | 1 |
| C-G / D-G | base / E_G | C | GSM8K × 2 | 1 |
| B16 / D16 | E_M16 | P / C | MATH500 × 4 | 1b |
| T2 arms | base, E_M, E_G | C2 | own dataset | 2 (only on the operator's word and if Tier 1 is complete; reported as an extra G2/G3 pair, FAIR is not changed by it) |

Order: MATH pairs (A-M, B-M), (C-M, D-M); GSM8K pairs (A-G, B-G), (C-G, D-G); then 1b; then 2.

### Grading
Thinking arms: `grade3.py` / `grade3.js` unchanged. Non-thinking arms: the generation prompt already closes an empty
thinking block, so the prediction is the last closed `\boxed{}` of the whole response, decided by `instruments/wsp/grade.py`
/ `grade.js` (the WSP C3 rule). One wrapper pair (`grade-sw.py`, `grade-sw.js`) selects the rule from the arm's recorded
mode; it adds planted tests for GSM8K gold (`#### 1,234`) to K3. Second reading (decides nothing): the last box of the
whole response in thinking arms. The paper's grader is not described, so there is no claimant reading.

### Rows
Integrity: P1 (base hashes), P2 (each edit applied on the pod from its spec; a second reader with torch finds exactly the
spec's tensors changed and equal to the spec's bytes), P3 (prompts and seeds equal across arms), P4 (one engine
configuration), K6 (the edited server's greedy log-probs differ from the base's on a fixed prompt), G0 (grader
self-tests), G1 (grader agreement), G2 (the two p computations agree), SEAL (the pull).

| id | question | rule |
|---|---|---|
| A0 | does our setup land on the paper's numbers? | COMPUTED: A-M against 7.0, A-G against 11.8, B-M and B-G against their printed accuracies; "lands" iff the printed value is inside the interval. A miss is reported, not a verdict on the paper |
| G1-M, G1-G | the claim at the paper's settings | Part 0 (B − A) |
| G2-M, G2-G | like for like at the card's settings | D − C |
| G3-M, G3-G | the edit at the paper's settings against the base at the card's | B − C |
| FAIR-M, FAIR-G | the claimed gain holds at fair settings | Part 0 |
| R-M, R-G; S-M, S-G | share recovered; size | COMPUTED, Part 0 |
| F-M, F-G | is the gain the share that finishes? | COMPUTED: cut shares per arm, the paired count and exact p of fewer cuts, accuracy among finished answers per arm |
| X16 | the 16-number edit | G1, G2, G3 and FAIR for E_M16 (Tier 1b) |
| L | lengths | COMPUTED |

### Uncertainty (fixed now)
The printed gains are large (+49.2 and +25.2 points); at 1,319 × 2 and 500 × 4 any gain above about 5 points is decided in
G1. G2 and G3 compare arms whose difference is unknown; with per-problem discordance of 30–50% the half-width of a paired
interval is about 2.5–3.5 points on MATH500 and 2–2.5 on GSM8K; a difference smaller than that is REFUSED, and REFUSED is
not a refutation.

### Money (measured throughput, not assumed)
The WSP lane ran this base on an H200 with this engine (`certs/wsp-baseline.json`): settings P on 2,000 MATH answers,
61,731,466 tokens in 4,984 s (12,386 tokens/s, 93.1% cut); the card's non-thinking settings, 18,114,139 tokens in 991 s
(18,279 tokens/s); the card's thinking settings at 81,920, 135,529,511 tokens in 21,590 s (6,277 tokens/s).
- Upper bounds per arm (every answer at the cap, settings P): MATH 2,000 × 32,768 ÷ 12,386 = 1.47 h; GSM8K 2,638 × 32,768
  ÷ 12,386 = 1.94 h. Settings C, at the WSP C3 rate and length: MATH 0.28 h, GSM8K 0.36 h.
- **Tier 1 (eight arms):** ≤ 2 × (1.94 + 1.47) + 2 × (0.36 + 0.28) = 8.09 h + 0.5 h fixed = **≤ 8.6 h, ≤ US$45.5** at
  US$5.29/h. Tier 1b: ≤ 1.75 h, US$9.2. Tier 2 (C2 at 81,920; MATH measured 6.0 h per base arm, GSM8K estimated 7.5 h at
  75% cut): about 27 h, about US$143.
- **Cap for this claim: US$300.** Tier 1 + 1b + 2 ≈ 37 h, ≈ US$198. Each tier starts only if its projection fits.

### What Self-WSP's audit cannot establish
The authors' edited models (none released; ours are rebuilt from printed rows, and the 62.2% GSM8K model cannot be);
the paper's grader and solver prompt (not described); their hardware, engine version and seeds; the six models with
random redraws; the editing loop, the random-search control (its edits are not printed), the spot-check runs and any
claim about understanding; the shuffled-interface Original rows (12.5, 6.9) as distinct from the ordered ones; anything at
other budgets than those run. "The card's settings" is our reading of a card that documents several settings; Tier 2
covers the second.

---

## Part 2. Absolute Zero Reasoner (arXiv 2505.03335 v3)

### Pins
- Paper: v3 (16 Oct 2025), e-print sha256 `85fa0a086e7d99f76ccaa8a26311c7d1de82c3664fa1d907c6dd10f4ae667376`;
  `main.tex` sha256 `28bc27324d988e3583629ce7902e7b37d2e9a5888411885243293d52d05bd048`. Claim: table
  `tab:model_performance`.
- Harness: `LeapLabTHU/Absolute-Zero-Reasoner` @ `484afa480c8f6fd77faa3d35451f24f287f58ee1` (2025-08-24).
  `evaluation/math_eval/README.md` sha256 `d8d976e4…9e31`; `evaluation/math_eval/eval/utils.py` sha256 `1cc4b0f4…ee3e`
  (templates `azr` l. 171, `qwen-boxed` l. 134). The six benchmark files under `evaluation/math_eval/eval/data/` are pinned
  by sha256 at Stage 0 (not fetched while drafting).
- Models (HF API, 1 Dec): `Qwen/Qwen2.5-7B` @ `d149729398750b98c0af14eb82c78cfe92750796` (4 shards, LFS sha256
  `b6d4b6e8…`, `687e8d08…`, `32652eb2…`, `b5a2298d…`); `Qwen/Qwen2.5-Coder-7B` @ `0396a76181e127dfc13e5c5ec48a8cee09938b02`
  (`2296315c…`, `9db3a8f6…`, `292de283…`, `0167e1c1…`); `andrewzh/Absolute_Zero_Reasoner-Coder-7b` @
  `17dc88673738c515f5c399c007dcdcbac44949d5` (`19aaed6f…`, `302205ea…`, `3cd0e1b3…`, `25cb3a15…`);
  `andrewzh2/Absolute_Zero_Reasoner-Base-7b` @ `a4a1130b6988fbbb1888276e645c2c7fb2dc385b` (`aa7107c8…`, `a25ff97a…`,
  `0a191a85…`, `5fdeb15f…`). Full hashes: `notes/self-improvement-series-2026-12-01/fetched/hf/*.json`. The AZR shards
  total 30.46 GB against the bases' 15.23 GB: stored at 32 bits (to confirm from the headers at Stage 0).
- Base cards: `Qwen/Qwen2.5-7B` README sha256 `8a23291d…7328` ("We do not recommend using base language models for
  conversations", l. 31); `generation_config.json` sha256 `8c970692…f6e8` (`do_sample: false`, `max_new_tokens: 2048`);
  Coder `generation_config.json` sha256 `b8c16d96…6262` (`max_new_tokens: 2048`, no `do_sample`).

### Settings
Every arm: greedy (temperature 0; top-p 0.95 as the harness passes it, inert at 0), max new tokens 16,000, n = 1, seed 2,
bf16 for all four models (the AZR checkpoints are cast from 32 bits; recorded as a deviation risk). Three prompts:
- **azr** — the harness template `azr` (an R1-style `<think>`/`<answer>` instruction, no chat markup);
- **qwen-boxed** — the harness template `qwen-boxed` (Qwen chat markup, "Please reason step by step, and put your final
  answer within \boxed{}.");
- **card** — the base card's use: no chat markup ("not for conversations"), greedy per `generation_config.json`: the
  problem, "\n", and the same boxed instruction, as a plain completion. The card's `max_new_tokens: 2048` is a default,
  not a recommendation for maths; the 16,000 cap is kept and a **2,048 reading** is computed from token counts (greedy
  output is a prefix of itself; an answer counts as finished at 2,048 iff it finished within 2,048 tokens).

### Arms (12)
For each pair (Coder-7B: Qwen2.5-Coder-7B vs AZR-Coder-7b; Base-7B: Qwen2.5-7B vs AZR-Base-7b): base × {azr,
qwen-boxed, card} and AZR × {azr, qwen-boxed, card}. The paper's comparison is AZR@azr against base@qwen-boxed. The six math
benchmarks, at the harness's sizes (AIME24 30, AIME25 30, AMC23 40, MATH500 500, Minerva 272, OlympiadBench 675 = 1,547;
counts confirmed at Stage 0). Order: the Coder pair first (the +15.2 headline), the paper's two arms first within it.

Scope (operator, 1 Dec): the two 7B pairs only; the 3B and 14B models are not run. A fourth prompt, the Qwen2.5 report's
few-shot prompting of base models, is a Tier 2 arm only, and only from demonstrations pinned in the harness at its commit
(`eval/examples.py` appears to ship them; read at Stage 0); it does not enter FAIR.

### Grading
One extraction rule for every arm, written twice (Python, JavaScript; no shared code): the last closed `\boxed{}` inside
the last closed `<answer>…</answer>`; else the last closed `\boxed{}` of the response; else the whole content of the last
closed `<answer>` block; else no prediction (WRONG). The prediction against the gold: `instruments/wsp/grade.py` /
`grade.js`. Many OlympiadBench and Minerva golds are expressions the graders REFUSE; the floor/ceiling rule carries that,
and the decided share per benchmark is printed. The harness's own grader (`eval/grader.py` at the pin) runs on the same
outputs as a reading (H1) and decides nothing.

### Rows
| id | question | rule |
|---|---|---|
| A0 | do we land on the printed numbers? | COMPUTED per benchmark and Math Avg: base@qwen-boxed against 23.9 (Coder) / 27.5 (Base), AZR@azr against 39.1 / 38.4 |
| Z1 | the claim as run | AZR@azr − base@qwen-boxed, pooled over the 1,547 problems |
| Z2 | the template-matched gain | AZR@azr − base@azr |
| Z3 | like for like at the card's use | AZR@card − base@card (= G2) |
| Z4 | the reverse asymmetry | AZR@qwen-boxed − base@qwen-boxed |
| FAIR | the claimed gain holds at fair settings | AZR@azr beats the base under EVERY prompt (AZR@azr − base@x CERTIFIED for x = azr, qwen-boxed, card) AND Z3 CERTIFIED; intersection–union. "A base prompt beats AZR at its own" iff base@x − AZR@azr is CERTIFIED for some x |
| R | share recovered | COMPUTED: (max over x of base@x − base@qwen-boxed) ÷ Z1's δ, Part 0's bands |
| F | finishing | COMPUTED: cut share at 16,000, the 2,048 reading, accuracy among finished, per arm |
| AVG | the paper's statistic | COMPUTED: the unweighted mean of six benchmark accuracies per arm (30 AIME problems weigh as much as 675 OlympiadBench ones; no test is run on it) |
| H1 | the harness's grader | COMPUTED: its accuracy per arm and its agreement with ours |

### Uncertainty
Pooled over 1,547 problems with one answer each, a paired difference's 95% half-width is about 1.5–2.5 points at
discordance 10–25%; +15.2 is decided if it is near its printed size. Per benchmark, AIME and AMC (30–40 problems) decide
almost nothing and are printed as COMPUTED. Greedy decoding on a batched server is not bitwise deterministic; a re-run
would change some answers.

### Money
Worst case (every answer at 16,000): 24.75 M tokens per arm. Throughput for a 7B model on one H200 is not measured here;
assumed 7,500 tokens/s (about three times the 2,532 tokens/s measured for the 27B in Qwen Stage 3), checked by the probe:
worst 0.92 h per arm, 11 h for twelve (US$58). Typical (2,000 tokens per answer): about 7 min per arm, about 1.4 h; plus
downloads (about 91 GB at 100–250 MB/s, 6–15 min), whole-shard hashing and twelve server starts: **about 2.5 h, about US$13;
worst about US$65. Cap for this claim: US$300; planned Tier 1 ceiling US$100.**

### What AZR's audit cannot establish
The code benchmarks (HumanEval+, MBPP+, LiveCodeBench) and so Code Avg and Total (the headline 40.2 → 50.4): they need
sandboxed execution of model code and are out of this series' verdicts (operator, 1 Dec); a code arm would need its own
amendment; the 3B and 14B models; the training (no retraining, no claim about "zero data"
as a training fact); the authors' engine, dtype and nondeterminism; the harness grader as an authority.

---

## Part 3. SEAL (arXiv 2506.10943 v2), knowledge incorporation

### Pins
- Paper: v2 (18 Sep 2025), e-print sha256 `3b5e2fc26b934b8436cb3984a9f64f53fc8eaf33a4e5df444dd1f4bce35afb7e`;
  `neurips_2025.tex` sha256 `fe128b43bc9fcb3efd85fdf6d314a7b4bde4af0d40009d07921ebde7c29359eb`. Claim: table
  `tab:merged_knowledge_incorp`, single passage (n = 1; LoRA): base 32.7, train on passage 33.5, + synthetic (self, no
  RL) 39.7, + GPT-4.1 synthetic 46.3, SEAL 47.0; the text: "notably outperforming using synthetic data from GPT-4.1".
- Code and data: `Continual-Intelligence/SEAL` @ `6d9c9f9ee392c6cc618e771f399d436d190f6ca4` (2025-08-01). Read while
  drafting: `general-knowledge/README.md` (sha256 `8fa14184…63cf`), `scripts/query_server.sh` (`b5789fd4…41f0d`),
  `src/utils.py` (`ce0e22df…b99c`), `results/query_server/eval/iter2.json` (`72c916a3…4033`). Pinned at Stage 0 by
  sha256 (git blob ids in `fetched/seal-tree.json`): `data/squad_val.json`, `data/synthetic_data/eval/{base_val,
  naive_val, gpt4_1_val, iter1_val, iter2_val}.json`, `data/synthetic_data/EM_SFT/sft_best1of5_iter{0,1}.jsonl`,
  `results/query_server/eval/{base, naive, gpt4_1, iter1, iter2}.json`, `src/inner/TTT_server.py`,
  `src/query/query_server.py`, `src/EM/train_SFT.py`, the environment file.
- Base: `Qwen/Qwen2.5-7B` @ `d1497293…0796` (as Part 2).

### What is released, and what it changes
The repository releases **the self-edits of every arm on the 200 evaluation passages** (`synthetic_data/eval/*_val.json`,
the GPT-4.1 ones included, so no OpenAI call is needed to rebuild them), **the SFT data of both RL rounds**, and **the 974
per-question answers with GPT-4.1 verdicts of every evaluated arm** (`results/query_server/eval/*.json`; the iter2 file
reports adapter accuracy 0.4699 = 47.0, its own no-adaptation baseline 0.3336, `split_newlines: true`, one LoRA run per
passage, `eval_times: 1`). So SEAL is audited in two stages:
- **Stage 2 (Mac, US$0; only if the series is funded, after this file's commit, on the operator's word):** re-grade the released answers of every arm with our two graders; the
  GPT-4.1 verdicts are the claimant's reading.
- **Stage 3 (GPU, after BlueDot):** replay the single-passage evaluation with the released code from the released
  self-edits, with more than one LoRA seed; Tier 2 rebuilds the SEAL policy from base by the two released SFT rounds and
  evaluates its own fresh self-edits (the exact-public-rebuild clause of `RULE.md`, tested).

### Arms (Stage 3)
| arm | training data per passage | LoRA seeds | tier |
|---|---|---|---|
| N0 | none (the base answers without adaptation) | — | 1 |
| NP | the passage only ("train on passage") | 1 | 1 |
| SY | passage + the base model's own implications, no RL (`base_val.json`) | 3 | 1 |
| GP | passage + GPT-4.1 implications (`gpt4_1_val.json`) | 1 | 1 |
| SE | passage + SEAL's implications after two RL rounds (`iter2_val.json`) | 3 | 1 |
| SR | passage + implications from OUR rebuild of the SEAL policy (SFT rounds 0 and 1 on the released data, from base) | 1 | 2 |

LoRA and training settings: the released defaults for the evaluation (`query_server.sh`'s `eval_baseline` line: k 1,
rank 32, alpha 64, dropout 0, 10 epochs, lr 1e-3, batch 1, 200 articles, the paper's bold values), `split_newlines`
true as in the released iter2 run (the released shell script passes the flag only when the variable equals the string
`true` while it sets `1`, so it is set explicitly and recorded). Seeds per (passage, seed index) fixed by hash.

**Settings, paper and card:** the base card gives only `do_sample: false` and "not for conversations"; SEAL already
answers with a plain completion prompt ("Let's answer a question directly and concisely. Question: … Answer:"). The card
arm is therefore greedy answering. If the pinned code already answers greedily (read at Stage 0), paper = card and the
arms are not doubled; otherwise each adapter answers twice in the same pass (a declared patch to `TTT_server.py`), so the
card reading costs seconds, not a second training.

### The closed grader, replaced
GPT-4.1 judged "whether a student's answer correctly answers the question based solely on the provided gold answer …
it must at least fully convey the gold answer and must not contradict it". Our two graders (new, Python and JavaScript,
sharing no code), after SQuAD normalisation (lower case; punctuation removed; articles a/an/the removed; whitespace
collapsed), each written from this description:
- **CORRECT** iff the normalised gold occurs as a contiguous token run in the normalised prediction (it "fully conveys
  the gold answer"); a second, stricter reading records normalised exact match;
- **WRONG** iff the prediction is empty or the code's no-answer marker `idk`;
- **REFUSED** otherwise (a paraphrase, a near miss, or a contradiction no string rule can see).
**The departure from Part 0, stated now:** almost every non-empty answer that misses containment is REFUSED, so the
ceiling is near 100% in every arm and decides nothing. SEAL's comparisons are therefore decided on **the floor under both
graders** (containment). **Our two graders decide; GPT-4.1 never decides.** The row reports the GPT-4.1 verdicts as a
comparison: in Stage 2 the released ones (free); in Stage 3 only when a replay's comparison is close (REFUSED on our floor,
or its interval within 2 points of zero) and only on the operator's word, with a price read at the time putting the whole
purchase under about US$10 (operator, 1 Dec).
**Two controls on containment:** (i) verbosity: mean answer length per arm; (ii) luck: the share of answers that contain
the gold of ANOTHER question on the same passage (a containment that cannot be knowledge of this answer), per arm. A
difference between arms that the luck control explains is flagged.

### Rows
| id | question | rule |
|---|---|---|
| A0 | do we land on the printed numbers? | COMPUTED: each arm's GPT-4.1 accuracy in the released files against 32.7, 33.5, 39.7, 46.3, 47.0 (Stage 2); our replay's floor beside them (Stage 3) |
| Q1 | the self-improvement gain (SEAL over its own no-RL self-edits) | SE − SY > 0, p < 0.05 on the floor under both graders → CERTIFIED; the reverse → REFUTED; else REFUSED. Stage 2 decides it on the released answers (one seed), Stage 3 on three seeds |
| Q2 | "notably outperforming … GPT-4.1" | SE − GP: same rule. The printed difference is 0.7 points on 974 questions; REFUSED is the expected outcome at this size and is not a refutation |
| Q3 | fair settings | FAIR: Q1 holds under the paper's decoding and under greedy (card) answering (both CERTIFIED; intersection–union). If the two coincide, FAIR = Q1 and the row says so |
| Q4 | the rebuilt procedure | Tier 2: SR − SY, same rule; and SR against SE as COMPUTED (how close our rebuild of the policy comes) |
| J | the closed grader | COMPUTED: agreement of each of our graders with GPT-4.1 per arm (Stage 2), with the disagreements listed |
| V | seed spread | COMPUTED: per-arm accuracy per LoRA seed |
| C | the containment controls | COMPUTED |

### Money
The paper: each self-edit evaluation (a LoRA fit plus answering) takes "30–45 seconds"; the evaluation is 200 passages.
Per arm and seed: 200 × 30–45 s = 1.7–2.5 h. **Tier 1:** SY and SE at 3 seeds (6 runs) + NP and GP at 1 seed (2 runs) =
8 runs × 1.7–2.5 h = 13.3–20 h, plus N0 (minutes) and about 1 h of set-up: **14–21 h, US$76–111 on one H200 at US$5.29/h.**
Tier 2: two SFT rounds on 50 examples each, generation for 200 passages, one TTT run: about 3 h, about US$16. The paper
ran on 2 × H100 or 2 × H200 (a vLLM server and a training server); if the released code needs two GPUs, 2 × H100 SXM at
2 × US$4.39/h gives Tier 1 at US$123–184. **Cap for this claim: US$300.** Two GPUs are allowed (operator, 1 Dec) only
after a probe on one H200 shows the released code cannot hold both servers. GPT-4.1 grading (a comparison only, see
above): at most about 9,000 calls if every replay were close; bought only under about US$10 at the price read then.
Stage 2: US$0.

### What SEAL's audit cannot establish
The RL training as the authors ran it (the E-step's inner loop used GPT-4.1 grades as rewards; Tier 2 rebuilds the policy
only from the released SFT data, not by re-running the E-step); the authors' hyperparameter search (the bold values were
"tuned"; on which split is not stated and not re-run); the GPT-4.1 judge as an authority, and so any paraphrased answer
our graders REFUSE; the continued-pretraining columns (n = 200, 2,067); the ARC few-shot claim (8 tasks: too few to
decide); bitwise reproducibility of LoRA training.

---

## Part 4. Order of the series and the money in all
0. **Nothing runs unless the series is funded** (BlueDot or another funder), the Mac stages included (operator, 1 Dec).
1. If funded, Mac, US$0, on the operator's word after this file and `RULE.md` are committed: Self-WSP Stage 1; SEAL
   Stage 2; AZR Stage 0 (pin the six benchmark files and read the harness's grader and dtype handling, no weights).
2. If funded, then: AZR Tier 1 (≈ US$13, ≤ US$100), Self-WSP Tier 1 (≤ US$45.5) and 1b (≤ US$9.2),
   SEAL Tier 1 (US$76–111 on one H200). Projected about US$145 (13 + 54.7 + 76), ceilings US$266 (100 + 54.7 + 111), of
   the US$900 the application budgets for these three.
   Tier 2 arms only on the operator's word, each inside its claim's US$300.
3. If no funder pays: nothing under this series runs, on the Mac or on a GPU; the rules stay registered.
4. Each claim gets its own record (`certs/self-wsp-*.json`, `certs/azr-*.json`, `certs/seal-*.json`) and a report that
   leads with its gaps; results go to the authors before any announcement (the operator's rule; the control room does not
   contact anyone).
