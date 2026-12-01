# Self-WSP, Stage 1: rebuild the printed edits from the public weights (PLAN ONLY, not run)

Written 2026-12-01 between 01:11 and 01:30 UTC (`date -u` read at 01:11:16 and 01:26:30) by an agent; the operator's
answers of 1 Dec folded in at 01:31–01:33 UTC. Nothing in this file has been run: no range read, no header read,
no byte of `Qwen/Qwen3.5-0.8B` was opened for it. **It runs only if the series is funded** (BlueDot or another funder;
the operator's ruling of 1 Dec covers the Mac stages too), then on the Mac at US$0, on the operator's word, after
`RULE.md` and this plan are committed. Template: the Qwen Stage 1 (`notes/qwen-self-rewriting-preregistration-2026-11-22.md`,
`instruments/qwen-self-rewriting/stage1.py`, `tools/qwen-stage1.js`, `certs/qwen-self-rewriting-stage1.json`).

## What Stage 1 asks

Self-WSP (arXiv 2611.28833 v1) prints in App. D "every kept edit behind all 24 selected models, transcribed from the
editor's JSON output" (tables `tab:edits`, `tab:edits_math`, `tab:edits_math2`). No edit file and no code is released.
Stage 1 decides, from the public base weights and the printed rows alone:

1. which of the 24 selected models the printed rows rebuild to ONE set of bytes (and which they cannot);
2. whether the printed side facts (tensor names, shapes, the 318-tensor catalog, the counts of values changed, the
   before → after values) hold on the public weights;
3. the specification of each rebuilt model (per tensor: name, byte range, dtype, sha256 before and after), which is
   Stage 3's input.

It establishes no accuracy number.

## Pins (to be read at the pin, never `main`)

- Paper: arXiv 2611.28833 **v1** (21 Nov 2026 14:36:04 UTC). TeX source as fetched 1 Dec:
  `notes/self-improvement-series-2026-12-01/fetched/arxiv-src-2611.28833v1.bin`, 432,233 bytes, sha256
  `ac4b694e9f9d89d29d33c73e2d4b1db83f4c6f87cc1806d39722cc5da9c142c0`; `acl_latex.tex` inside it sha256
  `b7cddffdf6e555d99aa7caf1294aee2c30b7ce76c76e6e7c7db1b4eb00d28590` (753 lines; locations below are its line numbers).
  If a v2 appears before the run, it is fetched, diffed and pinned by an amendment; the rows stay on v1.
- Model: `Qwen/Qwen3.5-0.8B` @ `2fc06364715b967f1860aea9cf38778875588b17` (head on 1 Dec, unchanged since the WSP pin of
  2 Nov). One shard `model.safetensors-00001-of-00001.safetensors`, 1,746,942,600 bytes, LFS sha256
  `04b1c301231dd422b8860db31311ab2721511346a32cb1e079c4c4e5f1fe4696` (HF API listing,
  `fetched/hf/Qwen_Qwen3.5-0.8B.json`). `config.json` 2,907 bytes and `model.safetensors.index.json` 50,900 bytes are
  pinned by the WSP lane's sha256 (`corpus/wsp/PINS.json`: `b90b86f3…4204`, `d8a08838…dcf4e`).
- A third copy exists on this Mac: `corpus/wsp/.cache/base/` (fetched 2 Nov at the same commit; its shard sha256 is the
  LFS value above in `corpus/wsp/PINS.json`). The plan reads the host by range, as the brief asks; the cached shard is
  hashed whole once and used only as a cross-check of every range's bytes. Disclosed: this copy has been read before, by
  the WSP lane's `instruments/wsp/weights.py`, for other tensors (the edited MLP rows), not for these.

## Read before these rules (so not blind)

- The paper's TeX, in full, while drafting this plan (1 Dec).
- The WSP lane's facts about this checkpoint: one shard, 1.75 GB; its edited tensors were MLP `down_proj`s, not the
  tensors here. No header row about `A_log`, `dt_bias`, the norms or `in_proj_*` of this checkpoint has been read by
  anyone here for this plan.
- The arithmetic below (Stage 0) was done by hand on the paper's printed numbers only.

## Stage 0 (the paper's own numbers; arithmetic only, already done while drafting)

- The abstract's "GSM8K 11.8% to 62.2%" and "MATH500 7.0% to 32.2%" are the Continued +8 Top-1 and Continued +12 Top-2
  rows of the body's table `tab:examples` (l. 170, 177); the body's 61.0 and 24.7 are its Ordered rows. The scout read this
  as abstract and body disagreeing; they do not: the abstract quotes the continued-run maxima.
- The "values changed" printed for each of the 24 models, against the union of its printed blocks (this draft's hand
  count): 19 equal; 5 are smaller (MATH shuffled b1 Top-1 16,374 vs 16,384; b2 Top-2 4,639 vs 4,640; continued +4 Top-1
  1,055 vs 1,056; ordered Top-2 16,634 vs 16,647; continued +12 Top-3 2,597 vs 2,598); none is larger. A smaller count is
  consistent with entries an edit leaves equal (a fill or a redraw that lands on the old value, a scale of a zero). Stage 1
  recomputes every count from the bytes (row C1). These counts matter beyond Stage 1: a model the readings do not pin is
  run in Stage 3 as "our reading" only if its C1 (and, where printed, C2) values MATCH under that reading (operator,
  1 Dec).
- Six of the 24 models contain a **redraw with |v| > 0** in their own edits or in their starting model, whose random
  values are not printed (no seed, no values): GSM8K shuffled Top-2 "model B" (two redraws of 4 values), **Continued +8
  Top-1 (62.2%, the abstract's GSM8K number; it starts from model B)**, MATH shuffled b1 Top-1, b2 Top-2, continued +4
  Top-1, continued +12 Top-3 (starts from +4 Top-1). They cannot be rebuilt from the printed rows. One more (MATH b2 Top-1)
  uses "redraw, v = 0", which the note says "sets the block to the mean": rebuildable only under a reading of how the
  mean is computed. Stage 1 records these as NOT REBUILDABLE / CONDITIONAL and builds nothing for them; no random draw of ours stands
  in for theirs (operator, 1 Dec).
- So the abstract's MATH500 number (32.2%, continued +12 Top-2, 2 values changed from its start) is a rebuild candidate;
  its GSM8K number (62.2%) is not. The best GSM8K candidate is the Ordered Top-1 (61.0%, 48 values), whose edit values
  are printed in full in the paper's Fig. 3 (`fig:example`) as JSON (`"value": -1.979492`, l. 205–206).

## The readings (the printed rows leave three things open)

For each edit on entry x of a tensor stored in dtype D:

- **Value.** The table prints rounded values: Fig. 3's JSON carries −1.979492 where the table prints −1.979. Two readings:
  **V1** the printed decimal is the emitted value; **V2** the emitted value is any decimal that rounds to the printed one
  (the interval [d − u/2, d + u/2], u one unit of the last printed digit). Where Fig. 3 prints the JSON value, V1 uses
  that value and V2 is not needed. For values marked * ("equal a statistic the editor had just read"), the statistic is
  recomputed exactly from the start tensor (mean, standard deviation, norm, in both dividing conventions) and recorded
  beside the printed value.
- **Arithmetic.** (a) exact x ∘ v, rounded once to D, ties to even; (b) x and v to binary32, the operation in binary32,
  rounded to D; (c) x rounded to bf16 first, the operation in binary32, rounded to bf16 (a pipeline that loads the model in
  bf16; the system prompt's "At most 8 million BF16 values" and App. A's "changing no value after rounding to BF16" point
  there). If D is BF16, (c) equals (b).
- **Blocks.** "Slices exclude their right end", "flat counts the flattened entries", positions "wrap around at the end"
  (l. 460, 645). Block forms read as written: `[a:b]` flat on vectors, `rows i–j`, `flat [a:b]`, `all 16, start k` (16
  consecutive entries from k with wrap), `[2:17]` on a 16-entry tensor (15 entries with wrap). `conv1d [0]` (shape
  [6144,1,4]) is read as flat entry 0: that is the reading under which GSM8K ordered Top-3's printed 276 holds.

A model is **pinned** when every reading gives the same bytes on every entry. It is **pinned under V1** when reading V1
with all three arithmetic readings agrees. Otherwise each reading's hash is recorded.

## Rows

Integrity (they stop the stage): **I1** the host reports, at the pinned commit, the shard's size and LFS sha256 above;
`config.json` and the index equal their pins; the cached shard hashes to the same value. **I2** both deciders derive the
same list of ranges from the header before any tensor byte is read.

Rows with a verdict (CERTIFIED iff …; REFUTED iff …; else REFUSED; the rule for a printed number is the Qwen Stage 1
rule: MATCH ≤ u/2, NEAR ≤ u, FAR beyond):

| id | the paper's sentence (line) | CERTIFIED iff | REFUTED iff |
|---|---|---|---|
| N1 | "a 24-layer model in which three of every four layers use linear attention" (l. 134) | config and header give 24 layers, 18 linear-attention, 6 full | either fails |
| N2 | every tensor named in App. D at its layer (A_log in layers 0, 10, 12, 17, 18; dt_bias 12; linear_attn.norm 4, 14, 16, 22; out_proj 0, 9, 10; q_norm 23; in_proj_a/b/z; conv1d 0; gate_proj 14; up_proj 0; down_proj 4, 22; both layernorms) | each exists, and every layer that carries a `linear_attn.` tensor is a linear-attention layer | a named tensor is absent |
| N3 | "A_log holds one number per head, 16 per layer" (l. 452) | every A_log has shape [16] | another shape |
| N4 | "a catalog of the 318 tensors it may edit, which covers all 24 layers" (l. 137); "Embeddings, the output layer and the final normalization cannot be edited" (l. 460) | the language-model layer tensors number 318 | another number (the count is printed) |
| N5 | "layer 0 receives 2.9% of them, close to its 4.4% share of the catalog" (l. 232) | layer 0's tensors ÷ N4's count is MATCH to 4.4% | FAR |
| N6 | "The first two tensors of layer 0 are exactly the two edited in Figure [fig:example]" (l. 232) with "sorts each layer by name" (l. 421) | the two names sorting first in layer 0 are `input_layernorm.weight` and `linear_attn.A_log` | they are not |
| B1 | every printed block fits its tensor | each block's indices lie inside the shape (after wrap) | a block cannot be placed |
| C1 | the 24 printed "values changed" (rows of App. D) | per rebuilt model, the count of entries that differ from its start is MATCH under every reading | FAR under every reading |
| C2 | "A_log[0] −2.742 → 8.686", "input_layernorm[0] 0 → −3.578" (l. 737–738) | the rebuilt continued +12 Top-2 gives both printed after-values (and −2.742 before) MATCH under some reading; the readings that do are named | FAR under every reading |
| C3 | the * values: "−1.979" (and Fig. 3's −1.9795 and −1.979492) is "the layer-0 A_log mean" (l. 204, 235) | the exact mean of the 16 base A_log values is MATCH to each printed rounding | FAR |
| E1 | each rebuild candidate (17 models; list below) | pinned under all readings (one set of bytes) | — (a model the rows cannot fix is REFUSED, never REFUTED; its reading hashes are recorded) |

COMPUTED (decide nothing): per model the dtype of every edited tensor; the entries an edit leaves equal; for every
NOT-REBUILDABLE model the entries whose values are unknown; per candidate the spec hash under each reading.

The 17 rebuild candidates: GSM8K shuffled Top-1 (A, 31.9) and Top-3 (C, 16.5); ordered Top-1 (61.0), Top-2 (59.9), Top-3
(54.0); continued +8 Top-2 (53.3, from A) and Top-3 (48.1, from C). MATH shuffled b1 Top-2 (10.4) and Top-3 (8.1); b2 Top-3
(8.3); continued +4 Top-2 (25.4) and Top-3 (28.4); ordered Top-1 (24.2), Top-2 (21.9), Top-3 (24.7); continued +12 Top-1
(31.8) and Top-2 (32.2). CONDITIONAL: MATH b2 Top-1 (17.7). NOT REBUILDABLE: the six above.

## Controls (planted errors; each must be caught)

K1 a block read one entry late (the hash must change; the two deciders disagree when only one is shifted). K2 a printed
value altered in its last digit (−1.979 → −1.978): C1/E1 hashes must change. K3 a wrap read as a clip (`all 16, start 1`
→ 15 entries): C1 must fail for continued +8 Top-3. K4 a dtype altered in a header copy: N2/B1's length check must fail.
K5 a misquote: each quoted sentence is searched in the pinned TeX; one altered quote stops the stage. A control that is
not caught voids its rows (REFUSED).

## Method

- Two deciders that share no code: Python standard library (a new `instruments/self-wsp/stage1.py`, reusing in part the
  header parser and exact bf16/binary32 conversion of `instruments/wsp/weights.py` and the Qwen Stage 1's rounding code),
  and JavaScript (`tools/self-wsp-stage1.js`, after `tools/wsp-weights.js` and `tools/qwen-stage1.js`). Each derives the
  ranges from the header itself; the two lists must be equal before any tensor is read; each reads its own bytes.
- Range reads at the full commit hash, anonymous, one at a time: bytes 0–7 and the JSON header, then one range per edited
  tensor (all are small: the largest is `gate_proj` of layer 14, about 7 MB; in all well under 100 MB per decider). The
  shard (1.75 GB) is also streamed once by each decider and hashed whole against the LFS value, and the tensors' bytes
  in the stream must equal the range reads (the Qwen Stage 1 amendment A1 pattern).
- Every value is a dyadic rational; every rounding is done on integers; no floating-point accumulation.
- Records: `corpus/self-wsp/claims.json` (these rows as data, committed before the run), `corpus/self-wsp/PINS.json`, one
  `corpus/self-wsp/edits/<model>-spec.json` per pinned model, `certs/self-wsp-stage1.json`.
- One run; no row added, dropped or re-read after a result is seen. The authors are not contacted by the control room.

## What Stage 1 cannot establish

No accuracy number; nothing about the authors' files (none is released); for a model pinned only under V1, the bytes
are OUR reading of a rounded table; the six models with random redraws (the abstract's 62.2% among them) are not
rebuilt and nothing is said about them; which arithmetic the authors' pipeline used; the solver prompt and the grader
(not described in the paper).

## Cost

Mac only, US$0. About 2 × 1.75 GB streamed plus the ranges; under an hour on the WSP lane's measured download rates.
