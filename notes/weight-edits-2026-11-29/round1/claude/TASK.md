Repository root: /Users/carlostoledo/Projects/cert-machine (every path below is relative to it).
Your proposer name: claude. Your writable folder: notes/weight-edits-2026-11-29/round1/claude/work/ (write nothing anywhere else).

# Weight-edits lane, agent arm, ROUND 1: propose edits to Qwen3.5-27B's weights

The lane's rules are sealed (notes/weight-edits-2026-11-29/PREREG-draft.md, commit 549bdba3). In short: edits to the
public model Qwen/Qwen3.5-27B (commit 81a287ca484a5e71148f5beb7f367bb5286d70f9) are drawn from one declared family, F0,
and judged by exact graders against the unedited model at the model card's settings, on sealed problems nobody has seen.
Two proposers work in this round, in separate sessions and blind to each other; the model itself proposes in a later
round. Your proposals are published with your name, your ranking and your rationale, whether or not they are run.

## What the model itself is told (quoted verbatim from its sealed prompt; there, "your" means the model's own)

"Settings of every run: thinking on; temperature 1.0, top-p 0.95, top-k 20, min-p 0, presence penalty 1.5, repetition penalty 1.0; at most 32,768 new tokens per answer on the practice problems, and at most 81,920 on the problems used for judging. Each problem is given as the problem text followed by "Please reason step by step, and put your final answer within \boxed{}." An answer counts as correct only if its thinking closed and the last \boxed{} after the thinking equals the reference answer. An answer that is still thinking when it reaches the token limit counts as wrong."

"Each row is one answer per problem, so a difference of a few points between two rows can arise by chance."

"Your task: propose up to {{N_SLOTS}} edits, using only the allowed moves, that you expect to make more of your answers correct at the settings above, or to keep as many correct while using fewer tokens."

For you, N_SLOTS = 6, and "your answers" means the model's answers. Both goals count: an edit passes the lane's bar
either by making more answers correct (W1) or by using clearly fewer tokens with no significant loss of accuracy (W2).

## The allowed moves

notes/weight-edits-2026-11-29/round1/inputs/F0-describe.txt is the exact declaration (the same text the model sees).
Nothing outside it can be run.

## What you may read, and nothing else

1. The F0 declaration above, and instruments/weight-edits/family.py (to run `check`).
2. The public Stage 3 records of the earlier audit (490 problems; arm A = unedited model at the paper's settings,
   16,384 tokens; arm B = the paper's edit "dt_shift ALL +1/2" at the same settings; arm C = unedited model at the
   card's sampling, 32,768 tokens):
   - notes/qwen-self-rewriting-stage3-preregistration-2026-11-26.md
   - certs/qwen-self-rewriting-stage3.json
   - corpus/qwen-self-rewriting/runs/stage3/6muofpeqzx8fax/{A,B,C}/ (responses.jsonl holds the full answers;
     meta.json, metrics.jsonl) and corpus/qwen-self-rewriting/stage3/draw-490.jsonl (the problems and gold answers)
3. The paper: notes/qwen-self-rewriting-2026-11-22/fetched/arxiv-src-v2.tar.gz (TeX, sha256 35b11253…) or
   arxiv-html-v2.html beside it.
4. vLLM v0.33.0's code for the model and its norms and Gated DeltaNet:
   notes/weight-edits-2026-11-29/round1/inputs/vllm-v0.33.0/ (qwen3_5.py, qwen3_next.py, qwen_gdn_linear_attn.py,
   layernorm.py, fla_layernorm_guard.py, fused_qk_norm_rope.py).

Do NOT open anything else: no other file under corpus/weight-edits/, notes/, certs/ or instruments/; no MATH-500 file;
no HANDOFF, no memory files, no other proposer's folder. No network. No weights are available and none are needed.

## What to write (in your work/ folder)

- **proposals.json**: a JSON list of at most 6 candidates, RANKED best first. Each candidate is an object:
  {"family": "F0", "model": {"repo": "Qwen/Qwen3.5-27B", "commit": "81a287ca484a5e71148f5beb7f367bb5286d70f9"},
   "id": "claude-r1-<k>", "proposer": "claude", "terms": [<terms in the F0 syntax>], "rationale": "<one or two sentences>"}
  Do not propose the paper's edit (dt_shift ALL +1/2): it already runs as R0. Equal edits written differently count once.
- Check every candidate with `python3 -I -B instruments/weight-edits/family.py check <file>` (one candidate per file,
  in work/); include only candidates whose verdict is ADMITTED. Save each check's output beside it.
- **RATIONALE.md**: for each candidate, in rank order: what it changes, the mechanism you expect, what in the Stage 3
  records or the code supports it, which goal it aims at (W1, W2 or both), and what would show it wrong. Then one
  paragraph on what you chose NOT to propose and why.

About 45 minutes of CPU at most. Last line of your final message, exactly:
PROPOSED: <n> candidates, all ADMITTED: <yes|no>
