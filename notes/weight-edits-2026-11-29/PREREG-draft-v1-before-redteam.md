# Pre-registration (DRAFT): weight edits that work on Qwen3.5-27B, searched by AI proposers, judged by our graders

Drafted 2026-11-29 from 03:10 UTC, before any candidate exists, any dev set is drawn, any test set is sealed or any pod
is created. Nothing in this file has run. It becomes the lane's rules when the control room commits it, together with
the code it names, and stamps it (OpenTimestamps, as the Stage 1 rules were). A later change is an amendment, dated and
committed before the run, the candidate or the look it changes. The operator's decision behind it, 29 Nov: open a
lane where we search for weight edits that really work, straight on Qwen3.5-27B, with AI agents (Claude, and GPT-6.2
Astra) as the proposers and our graders as the only judge; the paper's authors are told only after a first result.
The operator's additions, 29 Nov:
- **A self-proposal arm.** Qwen3.5-27B itself proposes edits to its own weights from the same family. It sees the same
  dev results as the agents, under the same screening, the same bar and the same sealed sets.
- **The paper's authors as replayers.** They will be invited to replay any result that passes the bar, after a first
  result.

**Here we are the claimant.** Every rule below is written so that someone who does not trust us can check what we
did: the rules are sealed before any run, the code and every record are public, the test set is fixed by a committed
secret before anything is seen and opened only after the finalists are frozen, and an outside party re-runs any
result before the word "works" is used.

## What this lane cannot establish (read first)

- **Only one model, one revision, one engine.** Qwen/Qwen3.5-27B at commit 81a287ca, bf16, vLLM 0.33.0, one H200
  type. An edit that passes here is not shown to work under another engine, another dtype (fp8, int4), another GPU, or
  another revision of the base.
- **Only mathematics with numeric answers.** The test sets come from DeepScaleR (the pool of the paper and of Stage 3)
  and MATH-500, restricted to gold answers our graders put in a numeric class (q, sqrt, pi, deg, c). That is 88% of
  the pool and 423 of MATH-500's 500 problems. Nothing is measured about coding, instruction following, chat,
  multilingual text, images or safety. An edit that passes is "better at these maths problems at these settings". It
  is not shown to be "a better model".
- **The base is held at the model card's settings, and those are not searched.** The base runs at the card's
  thinking-mode line (T 1.0, top-p 0.95, top-k 20, min-p 0, presence 1.5, repetition 1.0) and at the card's output
  length for competition maths (81,920 tokens). Some other setting might do better for the base. We use the card's
  advice and do not tune it. The edited model runs at the base's settings, not at settings tuned for the edit. This
  makes the test conservative for the edit.
- **The 81,920-token cost and throughput are estimated, not measured.** Stage 3 measured 32,768 tokens. Session 1b
  measures 81,920 on 245 dev problems before any money goes to the test set.
- **One answer per problem.** On 1,000 problems, the standard error of a paired change is about 1.4 points (D = 0.20,
  assumed). At the level 0.05 / 4, a real gain of 3 points is found about 45% of the time, a gain of
  2 points about 20%, and 80% power needs about +4.4 points (`cost.py`). "Did not pass" means "not shown at this size". It never means "no effect".
- **A search that finds nothing proves nothing about edits in general.** It shows that at most 15 candidates of
  family F0 (10 in the agent arm, R0 included, and 5 proposed by the model itself) did not clear the bar.
- **vLLM is not reproducible to the token.** Batching changes the arithmetic. A re-run changes some answers, as Stage 3
  stated. The per-problem seeds are shared across arms, which makes the comparison paired. They do not make it
  bit-exact.
- **Contamination is not excluded.** Qwen3.5 may have been trained on DeepScaleR or MATH-500. That affects the base
  and the edit alike, and the comparison is paired. The absolute accuracies are not "held out" in the training sense.
- **The dev set is open, and the proposers are not blind to it.** The proposers read the dev results by design.
  Selection on dev is biased (the winner's curse, below). Only the sealed test decides anything.
- **One proposer shares a model family with the desk.** Claude is a proposer, and Claude also runs the desk. Astra is
  from another family. The judge is code (two graders that share no code, exact tests), not a model.
- **The self arm is not the paper's protocol.** The self-proposer is the unedited base, served on our pod. Each round it
  gets one prompt, built mechanically from the same dev results the agents see and cut to fit 16,000 tokens. It answers
  in at most 2 batches of 8 samples.
  - It has no tools, no multi-turn session, no access to its weights' values, and no chance to test an edit before
    proposing it.
  - It sees less text than the agents, who read whole packets, and it is not given the paper or the Stage 3
    records, which the agents may read.
  - Its slots are fewer: 5 screened and 1 finalist, against the agents' 10 and 3.
  - Any comparison between the arms is a count, COMPUTED, never a verdict. One self finalist against three agent
    finalists decides nothing about "models editing themselves" against "agents editing models".
- **This is not a test of the paper.** It does not ask whether a model can diagnose itself. It asks whether any edit in a
  declared family beats the unedited base at the base's own best settings.

## The bar: when an edit "works"

All of the following must hold for a finalist, under **all four readings**: two graders × (floor: REFUSED counted
wrong; ceiling: REFUSED counted right). Every test is exact. Every p is one-sided. The thresholds are fixed now.

Settings for every arm of the bar, called **S82**:
- the pinned chat template, thinking on, the Stage 3 prompt (problem + "\n" + "Please reason step by step, and put your
  final answer within \boxed{}.");
- `/v1/completions`, n = 1, the problem's own seed in every arm;
- T 1.0, top-p 0.95, top-k 20, min-p 0, presence_penalty 1.5, repetition_penalty 1.0, max_tokens 81,920 (the card's
  thinking line and its competition-maths length, README at 81a287ca lines 1314 and 1323);
- engine as Stage 3 (`--dtype bfloat16 --gpu-memory-utilization 0.92 --max-num-seqs 256 --seed 0 --generation-config
  vllm --limit-mm-per-prompt {"image":0,"video":0}`), with `--max-model-len 82944`;
- only the weights change between arms (row P4).

| id | condition | passes iff |
|---|---|---|
| **W-a** | the edit beats the base at S82 on the sealed test-1 set (n = 1,000) | δ = acc(edit) − acc(base) ≥ **+2.0 points** AND the exact one-sided sign-flip p (= P(Bin(k, ½) ≥ n_up) over the k problems where the arms differ, computed twice with no shared code, as Stage 3's G2) is **< 0.05 / 4 = 0.0125** |
| **W-b** | the gain is in answers delivered, not only fewer cut-offs | on the subset F of test-1 problems where **both** arms finished (finish reason `stop`, thinking closed, a closed `\boxed{}` after `</think>`): δ_F > 0 AND the exact one-sided sign-test p on F < 0.0125. COMPUTED beside it: the cut shares of both arms, the paired count and exact p of fewer cuts, and the decomposition of δ into "finishes more" and "right more often when both finish" |
| **W-c1** | it holds on a second, independent draw | on the sealed test-2 set (n = 1,000, drawn with a second secret after test-1, disjoint from it): δ > 0 AND exact one-sided p < **0.05** |
| **W-c2** | no regression on a second benchmark | on MATH-500's 423 eligible problems at S82: the exact conditional lower bound δ_L ≥ **−2.0 points**. Here δ_L = k(2q_L − 1)/n, where q_L is the one-sided 95% Clopper–Pearson lower bound of n_up/k given the k discordant problems, on a 10⁻⁶ grid rounded outward, as Stage 3's intervals are. δ itself is COMPUTED |
| **W-d** | two graders that share no code agree | `grade3.py` and `grade3.js` (Stage 3, pinned by sha256, unchanged) both pass their K3 self-tests (G0). Every condition above holds under both. If the graders disagree on more than 1% of the answers of any arm in the decision, the finalist is REFUSED for grader drift. Math-Verify 0.9.0 runs beside them as a reading and decides nothing |

Notes on the bar:
- **The margin.** At n = 1,000, p < 0.0125 already needs δ of about +3.2 points, so the 2.0-point margin binds only if
  the discordance comes out lower than assumed. It is there so that a large, tight test can never call a trivial gain
  "works".
- **The tests together.** A finalist passes only if every condition passes. Requiring all of them never raises the
  false-pass rate above the level of each one (intersection–union). Across finalists, Bonferroni over at most 4
  finalist looks on test-1 keeps P(at least one false "passes") ≤ 0.05: at most 3 finalists from the agent arm and 1
  from the self arm, each looked at once. The level 0.05 / 4 is fixed even if fewer than 4 finalists reach the test.
  It is one family across both arms: neither arm gets its own 0.05.
- **Why W-b uses both-finished problems.** "Accuracy among finished answers" compares two different subsets when one arm
  finishes more. Restricting to the problems both arms finished pairs the same problems. At S82 nearly every answer
  should finish (8.6% were cut at 32,768 in Stage 3), so W-b is close to W-a by design. A termination effect, the
  paper's mechanism, cannot pass W-b on its own.
- **The base runs once per set** (test-1, test-2, MATH-500), and every finalist is paired against that one base arm.

### The verdict rows of a finalist

| id | CERTIFIED iff | REFUTED iff | otherwise |
|---|---|---|---|
| W1 "passes our bar" | W-a, W-b, W-c1, W-c2 and W-d all pass | the base beats the edit on test-1: base − edit > 0 with exact one-sided p < 0.0125 under all four readings | REFUSED, with the first condition that failed named |
| X1 "replayed" | the replayer (below: the paper's authors, invited after a first result, or a second outside replayer as fallback) runs the frozen spec and the base on test-1 at S82 on their own stack, and their answers, graded by both our graders, give δ > 0 with exact one-sided p < 0.05 under all four readings | the replay gives base − edit > 0 with p < 0.05 under all four readings | REFUSED (not replayed, or not decided) |

**Words in public:**
- W1 CERTIFIED and X1 not yet: "passes our bar, not yet replayed".
- Both CERTIFIED: "works", with the settings, the model and the gaps above in the same sentence.
- Anything else: "did not pass", with the failed condition named.

### Integrity rows (as Stage 3; any failure voids the rows it names)

| id | what | passes iff |
|---|---|---|
| P1 | the base on the pod | the 11 shards hash whole to Stage 3's PINS; config, index, README, generation_config and tokenizer as pinned |
| P2 | each candidate's bytes | `family.py` ADMITS the spec. The pod applier builds the touched tensors from the base bytes with one exact rounding, and their sha256 equals the desk's computation. A second reader (safetensors + torch, no shared code) finds that exactly the declared tensors differ and that each equals the declared operation. The patched shard 11 differs from the base only inside the declared ranges |
| P3 | prompts and seeds | the set's file hashes to its pin; the prompt and seed hashes are equal across the arms |
| P4 | one engine | the serve arguments are identical across the arms of a comparison, except for the weights' directory |
| K6 | the server served the edit | the greedy log-probs of a fixed prompt differ between the base's server and the candidate's. Re-serving the base reproduces the base's own fingerprint |
| G0 / G1 / G2 | graders and exact p | as Stage 3 |
| SEAL | the pull | every file in the pod's seal is present and hashes equal at the desk |

## The search protocol

### The edit family F0 (declared; `instruments/weight-edits/family.py`)
- **Operations.** All values come from fixed grids, the same value for every entry of a touched tensor:
  - `dt_shift`: `linear_attn.dt_bias` (BF16; the 48 linear-attention layers), y = rne(x + v).
  - `alog_shift`: `linear_attn.A_log` (F32; the 48 linear-attention layers), y = rne(x + v).
  - `gain_scale`: a norm's effective gain times s. The Gemma-style norms (input_layernorm, post_attention_layernorm,
    q_norm, k_norm, the final norm, all BF16; vLLM computes x·(1 + w)) take y = rne(s(1 + x) − 1). The gated linear-attention
    norm (`linear_attn.norm`, F32, plain x·w) takes y = rne(s·x).
- **Grids.** Shifts v = k/8 for k in −8…8, k ≠ 0. Scales s ∈ {9/10, 19/20, 49/50, 51/50, 21/20, 11/10}.
- **Layer groups.** ALL; halves H1 (layers 0–31), H2 (32–63); quarters Q1–Q4 (16 layers each); a single layer Lk. Layer
  l is full attention iff l mod 4 = 3.
- **Shape.** 1 to 6 terms. No two terms may touch one tensor. No per-head values. Excluded: the MTP head, the vision
  tower, every matrix.
- **Rounding.** One exact rounding to the stored dtype, to nearest, ties to even. A result outside the normal range,
  and a base value that is subnormal or not finite, is refused, never clamped.
- **Identity.** sha256 of the canonical {family, model, terms}. Labels are not part of it, so a duplicate is one
  candidate.
- All 305 touched tensors live in shard 11 (2.15 GB), next to the 48 that Stage 3 already patched there.
- Anything else (MLP or attention matrices, embedding rows, per-head values, rank-1 directions, new grids) must first be
  declared in a dated amendment. The amendment is committed before the first candidate that uses it is evaluated.
- **R0, the reference candidate,** is the paper's session-8 edit as Stage 1 rebuilt it: `dt_shift ALL +1/2`
  (identity `11b6c22f…b075`; the selftest resolves it to exactly Stage 1's 48 tensors and byte ranges). It is always
  screened. It also answers the authors' open question of 28 Nov: does the edit add anything at the card's settings?

### The sets (all from the pinned pool, after Stage 3's exclusions E1–E4; 33,420 eligible, minus draw-490 = 32,930)

| set | size | how drawn | who sees it, and when |
|---|---|---|---|
| dev | 490: dev-A (245, screening), dev-B (245, confirmation) | the Stage 3 rule with the PUBLIC salt `weight-edits-dev\|2026-11-29\|`, excluding draw-490; dev-A = the 245 smallest keys | public at once; the proposers read its results |
| test-1 | 1,000 | the same rule with a 32-byte SECRET salt S1, excluding draw-490 and dev | nobody until the finalists are frozen |
| test-2 | 1,000 | a second secret salt S2, excluding draw-490, dev and test-1 | nobody until test-1's results are recorded |
| MATH-500 | 423 eligible | HuggingFaceH4/MATH-500 @ 6e4ed1a2, `test.jsonl` sha256 `35dc4108…6132` (the WSP lane's pin), gold class q/sqrt/pi/deg/c under both graders | public. It is not used for selection (no candidate is run on it before the freeze) |

Seeds: per problem, int(sha256("weight-edits-seed|" + id)[:8], 16) & 0x7fffffff, the same in every arm.

**Why MATH-500 is the second benchmark.**
- It is public and already pinned here (revision and sha256).
- It is a different source from the pool. DeepScaleR's card lists AIME 1984–2023, AMC before 2023, Omni-MATH and STILL.
  Only 3 MATH-500 problems occur in the pool, and E4 removes them from every draw.
- Our two graders are proven on it: the WSP lane graded 7,440 MATH-500 answers with both, and the third-party regrade
  more.
- 423 numeric problems give a usable non-regression bound.
- Its weakness is a ceiling: a 27B thinking model may be near 95% on it. So it is used for **non-regression** (W-c2),
  not for a second gain.
- The alternatives are worse. AIME 2025 and HMMT 2025 have 30 problems each. OlympiadBench and Omni-MATH overlap the
  pool's sources.

**Sealing** (the δ₃ blind benchmark's pattern, `hol4/delta3/harness/regen-key.sh`):
- The operator runs the sealed draw on his terminal. S1 and S2 come from `os.urandom`. The two set files are built,
  tarred and encrypted with `openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt`. The passphrase is typed at openssl's
  own prompt: no flag, no variable, no file.
- The plaintext is deleted, and the deletion is checked.
- `corpus/weight-edits/SEALED.json` is committed, timestamped and stamped. It holds the sha256 of each plaintext file,
  of each id list and of each salt, plus the counts and the class mix.
- **No readable copy of a test set exists on any disk before its unlock.** That is the guarantee, not an instruction to
  the agents. Astra's CLI sandbox and Claude subagents can both read the disk, and the δ₃ benchmark's first key had to be
  replaced because it leaked into agent transcripts.
- At the unlock, the salts and files are published. `--check` redraws each set from the revealed salt and must match
  byte for byte. That proves each set is the committed random draw, not a choice made after the fact.
- No pod ever holds a test set before its session. Session 2 fetches test-1 from the public commit made after the
  freeze, as Stage 3's pod fetched its draw.

### Two arms, judged alike

| | agent arm | self arm |
|---|---|---|
| proposers | a fresh Claude subagent; GPT-6.2 Astra through the Codex CLI (`notes/astra-cli/run-astra.sh`) | Qwen3.5-27B itself: the unedited base at 81a287ca, served on our pod |
| screened on dev-A (245) | ≤ 10, R0 included (R0 + 5 in round 1, 4 in round 2) | ≤ 5 (3 in round S1, 2 in round S2) |
| confirmed on dev-B (245) | the top 3 | the top 1 |
| finalists (each looked at once on test-1) | ≤ 3 | ≤ 1, its best |
| screening, bar, sets, graders, tests | the same | the same |

- The two arms share one multiplicity budget: at most 4 finalist looks, each at 0.05 / 4.
- A candidate is screened once, under the arm that proposed it first. A later duplicate, by identity, is recorded and
  not re-screened, and its slot passes to that arm's next admitted candidate.
- Every candidate of both arms is published side by side, with its arm. The comparison of the arms is COMPUTED and
  never a verdict: screened, confirmed, finalists, passing, for each arm.

### The agent arm: proposers and what they see
- **Who.** Two proposers: a fresh Claude subagent, and Astra 6.2 through `notes/astra-cli/run-astra.sh`. Each works from
  a self-contained brief and writes candidate JSON files that `family.py check` must ADMIT. Each also writes a
  rationale. Every proposal, its rationale and the agent's report are kept and published, whether run or not.
- **What they may read.**
  - The F0 declaration.
  - The public Stage 3 records (draw-490 at the paper's and the card's settings).
  - The pinned paper.
  - vLLM's Gated DeltaNet code, to understand dt_bias and A_log.
  - Dev packets only: per candidate and per dev problem, the base's and the candidate's verdicts, finish reasons,
    token counts, and the response texts.
  - Nothing from any test set, which does not exist in readable form while they work.
- **Rounds.** Every slot is filled by a fixed rule, never by judgement:
  - **Round 1**, before any pod, US$0. Each proposer reads only the Stage 3 records and proposes up to 6 candidates,
    ranked. Slots are filled alternately (Claude #1, Astra #1, Claude #2, …), skipping duplicates by identity, until 5
    slots are filled. With R0, that makes 6 candidates for session 1a.
  - **Round 2**, between sessions 1a and 1b, with no pod alive. Each proposer gets the dev-A packets of round 1 and
    proposes up to 4. Slots are filled alternately until 4 are filled.
  - **The cap.** At most 10 agent-arm candidates, R0 included, are screened on dev-A in the whole first stage. A
    further round would be a new stage, registered as an amendment before it starts.
- **Confirmation.** The 3 agent-arm candidates with the highest dev-A δ (Python floor) are run on dev-B, among those
  with δ_F(dev-A) ≥ 0. If fewer than 3 qualify, fewer are run.
- **Finalists.** At most 3: the dev-B candidates with δ(dev-B) > 0 and δ(dev-A + dev-B) > 0, ranked by δ(dev-A + dev-B).

### The self arm: the model proposes edits to its own weights
- **Who.** The unedited base, served on the pod by the same engine as the S32 screening (`--max-model-len 34816`). The
  paper's model edited itself, and so does this one. It is never an edited copy: every round is proposed by the base.
- **What it sees** is the same material the agents see at the same point, built into one prompt by `packet.py`, with no
  choice by anyone:
  - the F0 declaration exactly as `family.py describe` prints it: moves in alphabetical order, the tensors' roles as
    formulas, the syntax with placeholders only, and no worked example;
  - a table of every dev-A packet it is entitled to: per candidate, its terms and its δ, δ_F, cut shares and mean
    lengths;
  - its own failures: the base's dev-A answers that are WRONG or cut, in id order. Each excerpt holds the problem,
    the gold answer, the finish reason, the token count and the last 1,500 characters of the answer. Excerpts are
    dropped from the end until the prompt fits 16,000 tokens, counted by the pinned tokenizer.
  - No test set, which does not exist in readable form until the freeze. No weight values: the agents get none either.
- **The instruction** is the template in `instruments/weight-edits/self-proposer-prompt.md`. Its slots, the results
  table format, the excerpt format, the 16,000-token truncation rule and the output contract are fixed there. The
  sha256 of the template text is sealed with these rules after the Astra red-team. It leaves out, on purpose:
  - the paper and the audit's findings, which the agents may read: this asymmetry is declared;
  - proposer names and labels;
  - any worked example.
  The agent briefs carry its "Settings of every run" paragraph and its chance sentence verbatim.
- **Sampling.** The card's thinking line (T 1.0, top-p 0.95, top-k 20, presence 1.5) with max_tokens 16,384. One batch
  is 8 samples with fixed seeds, int(sha256("weight-edits-self|" + round + "|" + k)[:8], 16) & 0x7fffffff. If the
  first batch yields fewer admitted distinct candidates than the round's slots, one second batch of 8 runs, and no
  more.
- **Admission.**
  - From each sample, take the last JSON list after `</think>`.
  - Each item goes through `family.py check`, which refuses anything outside F0.
  - Slots are filled by sample index, then list order, skipping refusals and duplicates (of any arm's screened
    candidates).
  - Slots left empty stay empty, and the record says so.
  - Every sample, refused items included, is published.
- **Rounds** (both in session 1c, on the pod; the pod grades dev-A with `grade3.py` for the packet only, and the
  desk's regrade with both graders makes the record):
  - **S1** sees exactly what agent round 2 sees: the dev-A packets of session 1a (the base, R0 and the 5 round-1
    candidates) and the base's own failures. 3 slots.
  - **S2** sees the same, plus the dev-A packets of its own S1 candidates. 2 slots. This mirrors the agents, whose
    second round saw their first round's results.
  - The self arm never sees round 2 of the agent arm, and the agents never see the self arm.
- **Confirmation and finalist.** The self candidate with the highest dev-A δ (Python floor), among those with
  δ_F(dev-A) ≥ 0, runs on dev-B. It is the self arm's finalist iff δ(dev-B) > 0 and δ(dev-A + dev-B) > 0.

### Both arms: the freeze
- The finalists of both arms (at most 3 + 1) are frozen in `corpus/weight-edits/FINALISTS.json` (identities, arms,
  spec sha256s, the dev numbers), committed, pushed and stamped before test-1 is unlocked.
- Sessions 1a, 1b and 1c all end before FINALISTS.json is frozen. No dev arm, proposal round or calibration of any kind
  runs after test-1 is unlocked. A frozen finalist is never changed, re-tuned or withdrawn.
- **Failed finalists are published.** Every finalist's test-1 row is published with its verdict and numbers, and so is
  every dev-screened candidate. No result is dropped. "Did not pass" is a result.
- **The winner's curse, stated now.** On dev-A (SE about 2.9 points), the best of candidates with no effect at all shows
  on average +3.3 points among 5 (the self arm), +3.6 among 6, and +4.4 among 10 (the agent arm). No dev number is ever reported as a gain.

### The settings used for screening (S32), and why they differ from the bar
- Dev screening and confirmation run at Stage 3 arm C's exact settings and engine: the card's sampling, 32,768 tokens,
  `--max-model-len 34816`. This costs about half of S82 per candidate (cost table).
- The risk: at 32,768 tokens, an edit that only shortens answers can look good on dev. The guards:
  - every dev packet shows the cut shares and δ_F;
  - candidates with δ_F(dev-A) < 0 are not confirmed;
  - the bar itself is at S82, where that effect cannot pass W-b.
- The selection may be less efficient for this. The test cannot be fooled by it.

## Cost and stop rules

### The GPU and the price
- One H200 SXM, secure cloud, the pinned image `vllm/vllm-openai:v0.33.0` (CUDA ≥ 13.0), 160 GB of disk. The same
  shape as Stage 3.
- PRICE is the catalog price read at each create. The figures below use US$5.29/h, the price read for Stage 3 on
  27–28 Nov.
- The RunPod balance after Stage 3 was US$12.95 (28 Nov 03:12 UTC). It must be read before each create: a session is
  not created unless the balance is at least its ceiling plus US$5.

### Throughput (measured in Stage 3, `certs/qwen-self-rewriting-stage3.json` and its run's `metrics.jsonl`)
- **Arm C** (card sampling, 32,768 tokens): 6,499,925 tokens in 3,675.6 s of generation (1,768 tokens/s), plus 80 s
  to start the server. Its last 570 s ran with 50 or fewer sequences: the tail.
  - The figure "about 6,053 s" is the probe's **projection** for C (`projected_C_s`), not the measurement.
- **Arm A** (paper settings, 16,384): 5,377,165 tokens in 2,320.4 s (2,317 tokens/s).
- **Server starts:** 80–132 s. **Download:** 55.6 GB in 89.4 s. **Stage 3 in all:** US$15.94.
- **The model** (`instruments/weight-edits/cost.py` prints all of this):
  - S32 bulk: (3,675.6 − 570) / 490 = **6.34 s per answer**, plus a 570 s tail per arm.
  - S82 (assumed): 6.34 × 1.32 (every answer cut in C runs to 81,920) × 1.10 (longer contexts in the cache) =
    **9.20 s per answer**. The tail is 570 + (81,920 − 32,768) / 45 = **1,662 s** (45 tokens/s for one sequence alone is
    conservative: one sequence made about 64 tokens/s in C's last 30 s).
  - A fresh server per candidate: 120 s. Fixed per pod session: 1,800 s (create, image, download, hashes, setup, the
    900 s reserve).

### The cost table (US$5.29/h = US$0.0014694 per second)

| item | arithmetic (s) | seconds | US$ |
|---|---|---|---|
| dev screen, one candidate, dev-A 245, S32 | 245 × 6.34 + 570 + 120 | 2,243 | 3.30 |
| dev base, dev-A + dev-B 490, S32 | 490 × 6.34 + 570 + 120 | 3,796 | 5.58 |
| dev confirm, one candidate, dev-B 245, S32 | 245 × 6.34 + 570 + 120 | 2,243 | 3.30 |
| calibration, base on dev-B 245, S82 | 245 × 9.20 + 1,662 + 120 | 4,037 | 5.93 |
| finalist confirmation, one arm on test-1 (1,000), S82 | 1,000 × 9.20 + 1,662 + 120 | 10,985 | 16.14 |
| second draw, one arm on test-2 (1,000), S82 | as above | 10,985 | 16.14 |
| second benchmark, one arm on MATH-500 (423), S82 | 423 × 9.20 + 1,662 + 120 | 5,675 | 8.34 |
| self-proposal round: a base server start + at most 2 batches of 8, each ≤ 16,384 tokens at a lone sequence's 45 tokens/s | 120 + 2 × 16,384 / 45 | 848 | 1.25 |
| fixed, per pod session | | 1,800 | 2.65 |

| session | contents | hours | US$ | **ceiling** |
|---|---|---|---|---|
| 1a | fixed + base on dev (490) + R0 and 5 round-1 candidates on dev-A | 5.29 | 28.00 | **US$32** |
| 1b | fixed + 4 round-2 candidates on dev-A + 3 on dev-B + base S82 calibration | 5.98 | 31.65 | **US$35** |
| 1c | fixed + 2 self-proposal rounds + 5 self candidates on dev-A + 1 on dev-B: 1,800 + 2 × 848 + 6 × 2,243 | 4.71 | 24.91 | **US$28** |
| 2 | fixed + base and ≤ 4 finalists (3 agent + 1 self) on test-1 (S82): 1,800 + 5 × 10,985 | 15.76 | 83.35 | **US$92** |
| 3 | fixed + base and 1 passing finalist on test-2 and MATH-500 (S82); +US$24.48 per further passing finalist | 9.76 | 51.61 | **US$57** (+US$27 each) |

- 1a stays at US$32 and is unchanged by the self arm. 1b and 1c each need only 1a's records and can run in either
  order. Each is the operator's word.
- The dev stage (1a + 1b + 1c) costs at most **US$95**.
- The whole program, if one finalist passes, costs at most about **US$244**. If all four pass, about US$325.
- The self-proposer's own generation is small: about US$2.50 for both rounds, bounded by the lone-sequence speed. The
  self arm's cost is its 6 dev arms, like any other candidate's.
- Session 2 is re-costed from 1b's measured S82 calibration before it is created. If the measured S82 rate is more than
  25% worse than assumed, session 2's ceiling is re-stated in a dated amendment before any create.

### Stop rules (Stage 3's `project.py` and watchdog, carried over)
- **The deadline.** DEADLINE = POD_START + CEILING / PRICE h − 900 s. At the deadline the watchdog writes the stop file
  and kills the server. The 900 s reserve covers the last pull, the seal and the deletion. At DEADLINE + 840 s, the pod
  deletes itself with its own key. The desk pulls every 5 minutes and deletes the pod when the run completes, or at
  DEADLINE + 900 s.
- **Arm order.**
  - In 1a, the base's dev arm runs first. In 1c, round S1 runs first, on the base server, which also gives the base
    fingerprint (K6).
  - A candidate's arm starts only if its projection (from the measured rate × 1.10, plus the tail and a server start)
    ends before the deadline. An arm that does not start, or does not finish, is REFUSED on resources and named.
  - An agent candidate not screened in 1a moves to 1b, and the cap of 10 does not grow. A self candidate not screened
    in 1c is REFUSED on resources: the self arm's rounds are not re-run, and its cap of 5 does not grow.
- **What stops the run at once** (no further arm starts):
  - P1 fails;
  - P2 or K6 fails for a candidate (that candidate is REFUSED; after two such failures, the session stops);
  - G0 fails;
  - the server fails to start twice in a row;
  - the balance read falls below US$2 above the session's remaining projection;
  - the operator's word.
- **No pod is alive while the agent proposers think.** Their rounds run between sessions, never on a billing pod. The
  self-proposer is the pod's own work, so its generation is billed and costed above.

## Independence

- **We are the claimant.** The rules, the code (committed and pushed before each pod, fetched by the pod at AUDIT_SHA),
  every candidate, every record and every dev packet are public. The rules are sealed by commit and OpenTimestamps
  before any run. The test sets are committed by hash before any run.
- **The replayer.** The paper's authors will be invited to replay any result that passes the bar, after a first
  result. If they decline or cannot, a second outside replayer is the fallback: someone who has independently re-run
  our kits before. Before the word "works" is used, the replayer re-runs the frozen spec and the base on test-1 at S82
  on their own stack (row X1). Their raw answers are graded by both our graders, and by their own grader if they have one, whose result is recorded beside ours. Until
  X1 is CERTIFIED, the public words are "passes our bar, not yet replayed".
- **No audit of our own result by us alone.**
  - Besides the replay, a reader from another model family (Astra) red-teams these draft rules before they are sealed
    (scheduled for 1 Dec, the operator's word), and FINALISTS.json before test-1 is unlocked. Its findings are published with our answers.
  - The authors of arXiv 2611.21885 are told only after a first result, by the operator.
- **Nothing in this lane is sent, posted or announced without the operator's word.**

## Records
- `corpus/weight-edits/`: the dev draw and its record, SEALED.json, the candidates (`candidates/<identity>.json`, each with
  its arm), the agent rounds (briefs, proposals, rationales, agents' reports), the self rounds (`self/S1`, `self/S2`:
  the committed instruction, each prompt and its sha256, every sample, every admission or refusal), FINALISTS.json, and
  the run directories.
- `certs/weight-edits-dev.json` (per candidate: dev rows, COMPUTED only; dev decides nothing). `certs/weight-edits-test.json`
  (rows W1, X1 and the integrity rows per finalist).
- The code list is hashed in `corpus/weight-edits/CODE.sha256`, as Stage 3's `STAGE3-CODE.sha256` was.
