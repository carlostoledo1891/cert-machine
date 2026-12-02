Repository root: /Users/carlostoledo/Projects/cert-machine (every path below is relative to it).
Your proposer name: claude. Your writable folder: notes/weight-edits-2026-11-29/round2/claude/work/ (write nothing anywhere else).

# Weight-edits lane, agent arm, ROUND 2: propose edits to Qwen3.5-27B's weights, after the first practice results

The lane's rules are sealed (notes/weight-edits-2026-11-29/PREREG-draft.md, sealed 1 Dec 2026, amendments A1 and A2 at
its end). In short: edits to the public model Qwen/Qwen3.5-27B (commit 81a287ca484a5e71148f5beb7f367bb5286d70f9) are
drawn from one declared family, F0, and judged by exact graders against the unedited model at the model card's
settings, on sealed problems nobody has seen. Two proposers work in this round, in separate sessions and blind to each
other; the model itself proposes in a later round. Your proposals are published with your name, your ranking and your
rationale, whether or not they are run.

Round 1 is done: twelve edits were proposed, and six were screened on 245 public practice problems ("dev-A") in
session 1a: R0 (the edit published in the paper) and five of round 1's. This round you see those practice results and
propose again. Practice decides nothing: it only chooses which edits go on. One answer per problem, so a difference of
a few points between two rows can arise by chance.

## What the model itself is told (quoted verbatim from its sealed prompt; there, "your" means the model's own)

"Settings of every run: thinking on; temperature 1.0, top-p 0.95, top-k 20, min-p 0, presence penalty 1.5, repetition penalty 1.0; at most 32,768 new tokens per answer on the practice problems, and at most 81,920 on the problems used for judging. Each problem is given as the problem text followed by "Please reason step by step, and put your final answer within \boxed{}." An answer counts as correct only if its thinking closed and the last \boxed{} after the thinking equals the reference answer. An answer that is still thinking when it reaches the token limit counts as wrong."

"Each row is one answer per problem, so a difference of a few points between two rows can arise by chance."

"Your task: propose up to {{N_SLOTS}} edits, using only the allowed moves, that you expect to make more of your answers correct at the settings above, or to keep as many correct while using fewer tokens."

For you, N_SLOTS = 4, and "your answers" means the model's answers. Both goals count: an edit passes the lane's bar
either by making more answers correct (W1) or by using clearly fewer tokens with no significant loss of accuracy (W2).

## The allowed moves

notes/weight-edits-2026-11-29/round1/inputs/F0-describe.txt is the exact declaration (the same text the model sees).
Nothing outside it can be run.

## What has been proposed already

   - claude-r1-1: `dt_shift ALL 3/4` — SCREENED in session 1a
   - claude-r1-2: `alog_shift ALL 1/2` — SCREENED in session 1a
   - claude-r1-3: `dt_shift ALL 1/2; gain_scale final_norm ALL 21/20` — SCREENED in session 1a
   - claude-r1-4: `dt_shift ALL 1` — proposed, not screened
   - claude-r1-5: `gain_scale final_norm ALL 11/10` — proposed, not screened
   - claude-r1-6: `gain_scale self_attn.q_norm ALL 21/20; gain_scale self_attn.k_norm ALL 21/20` — proposed, not screened
   - astra-r1-1: `dt_shift ALL 1/2; gain_scale final_norm ALL 19/20` — SCREENED in session 1a
   - astra-r1-2: `dt_shift ALL 1/4` — SCREENED in session 1a
   - astra-r1-3: `dt_shift ALL 3/4` — not screened (equal in effect to claude-r1-1, which was)
   - astra-r1-4: `alog_shift ALL 1/2; dt_shift ALL -1/2` — proposed, not screened
   - astra-r1-5: `gain_scale final_norm ALL 19/20` — proposed, not screened
   - astra-r1-6: `gain_scale self_attn.q_norm ALL 11/10` — proposed, not screened
   - R0 (the paper's edit): `dt_shift ALL 1/2` — SCREENED in session 1a

An edit equal in effect to a SCREENED one is a duplicate: it is recorded and not run again. An edit that was proposed
in round 1 and not screened may be proposed again (by either proposer); if both proposers give edits of equal effect,
it counts once. Four slots are filled from the two rankings alternately (claude #1, astra #1, claude #2, ...), skipping
duplicates. So rank matters: your first two are the ones most likely to run.

## What you may read, and nothing else

1. The F0 declaration above, and instruments/weight-edits/family.py (to run `check`).
2. The six dev-A packets of session 1a, one per screened edit (each about 16 MB of JSON: `aggregates` holds the arm's
   numbers against the unedited model; `problems` holds, per practice problem, the problem, both arms' verdicts under
   both graders, finish reasons, token counts and both full response texts; `candidate` holds the edit as proposed):
   - R0 (`dt_shift ALL 1/2`): corpus/weight-edits/packets/11b6c22f0523054d4aa7a4ca0b14a4acfab909e275f81339729edba01f07b075.json
   - claude-r1-1 (`dt_shift ALL 3/4`): corpus/weight-edits/packets/20c69bac49f0d3e99a90f954bd2ef95e922b7a43e291102024ec8187f88983eb.json
   - astra-r1-1 (`dt_shift ALL 1/2; gain_scale final_norm ALL 19/20`): corpus/weight-edits/packets/6767da2bfa8b98a837d8dd4b13a6a106da42a4a4bd9aa9308225bfbf97abd71f.json
   - claude-r1-2 (`alog_shift ALL 1/2`): corpus/weight-edits/packets/c55e540798f5b9dea9425ede1565d75e0e0de241e3ee46bdf426a93f06b8c74a.json
   - astra-r1-2 (`dt_shift ALL 1/4`): corpus/weight-edits/packets/172bd9598c607b8a7eb87e1ab70d7c3ba8063afddf7aefb109328220ff15d32a.json
   - claude-r1-3 (`dt_shift ALL 1/2; gain_scale final_norm ALL 21/20`): corpus/weight-edits/packets/7f2724d07a15c2909fa749723ac9c260ab6a0e1e1e747b60c964544b295c782d.json
   The problems and reference answers are in corpus/weight-edits/dev-A.jsonl. The practice runs allow at most 32,768
   new tokens per answer; a cut answer counts as wrong.
3. The public Stage 3 records of the earlier audit (490 other problems; arm A = unedited model at the paper's settings,
   16,384 tokens; arm B = the paper's edit at the same settings; arm C = unedited model at the card's sampling,
   32,768 tokens):
   - notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md
   - certs/qwen-self-rewriting-stage3.json
   - corpus/qwen-self-rewriting/runs/stage3/6muofpeqzx8fax/{A,B,C}/ and corpus/qwen-self-rewriting/stage3/draw-490.jsonl
4. The paper: notes/qwen-self-rewriting-2026-11-22/fetched/arxiv-src-v2.tar.gz (TeX, sha256 35b11253…) or
   arxiv-html-v2.html beside it.
5. vLLM v0.33.0's code for the model and its norms and Gated DeltaNet:
   notes/weight-edits-2026-11-29/round1/inputs/vllm-v0.33.0/ (qwen3_5.py, qwen3_next.py, qwen_gdn_linear_attn.py,
   layernorm.py, fla_layernorm_guard.py, fused_qk_norm_rope.py).

Do NOT open anything else: not certs/weight-edits-dev.json, not corpus/weight-edits/runs/, no other file under
corpus/weight-edits/, notes/, certs/ or instruments/; no MATH-500 file; no HANDOFF, no memory files, no proposer's
folder of either round (not the other proposer's, and not round 1's). No network. No weights are available and none
are needed.

## What to write (in your work/ folder)

- **proposals.json**: a JSON list of at most 4 candidates, RANKED best first. Each candidate is an object:
  {"family": "F0", "model": {"repo": "Qwen/Qwen3.5-27B", "commit": "81a287ca484a5e71148f5beb7f367bb5286d70f9"},
   "id": "claude-r2-<k>", "proposer": "claude", "terms": [<terms in the F0 syntax>], "rationale": "<one or two sentences>"}
- Check every candidate with `python3 -I -B instruments/weight-edits/family.py check <file>` (one candidate per file,
  named <id>.json, in work/); include only candidates whose verdict is ADMITTED. Save each check's output beside it as
  <id>.check.txt.
- **RATIONALE.md**: for each candidate, in rank order: what it changes, the mechanism you expect, what in the practice
  packets, the Stage 3 records or the code supports it, which goal it aims at (W1, W2 or both), and what would show
  it wrong. Then one paragraph on what you chose NOT to propose and why.

About 45 minutes of CPU at most. Last line of your final message, exactly:
PROPOSED: <n> candidates, all ADMITTED: <yes|no>
