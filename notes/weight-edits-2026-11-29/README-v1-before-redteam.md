# instruments/weight-edits: search for weight edits of Qwen3.5-27B that work, judged by our graders

The rules are in `notes/weight-edits-2026-11-29/PREREG-draft.md` (DRAFT until committed and stamped). This folder holds
the lane's code. Two pieces are written and run offline. The rest is a design: nothing here has run on a GPU.

| file | state | what |
|---|---|---|
| `family.py` | written, selftest passes | the declared edit family F0: validates a candidate, gives its identity, resolves it to its tensors and byte ranges in shard 11, and computes edited bytes with one exact rounding (rationals, ties to even). `python3 -I family.py selftest`: rounding checked against two independent paths (struct for F32, an integer bit path for BF16; 0 mismatches in 40,000), 10 planted refusals caught, identity stable, and the paper's edit R0 resolved to exactly Stage 1's 48 tensors and byte ranges |
| `cost.py` | written | the cost and power tables of the pre-registration, from Stage 3's measured record |
| `self-proposer-prompt.md` | written (draft; red-teamed 1 Dec, then its template hash sealed) | the self arm's prompt template, its slots, the 16,000-token truncation rule and the output contract. `family.py describe` prints its family block |
| `draw_sets.py` | design | the dev draw (public salt) and the two sealed draws (secret salts, encrypted output, `--check` after unlock) |
| `apply_family.py` | design | the pod applier: Stage 3's `apply_edit.py` generalised to any F0 candidate (it calls `family.edit_bytes`) |
| `verify_family_torch.py` | design | the second reader: safetensors + torch, no shared code |
| `run.sh` | design | the pod runner: a fixed queue of candidates, one fresh server per candidate, Stage 3's probe, deadline and seal |
| `ext_inplace.py` | design, optional | a vLLM worker extension that patches the tensors in place; used only if its equivalence control passes |
| `packet.py` | design | builds the proposers' dev packets from an allowlist of dev records, and the self-proposer's one prompt from the same packets |
| `self_propose.py` | design | the self arm on the pod: prompts the served base, parses its candidates, admits them through `family.py`, fills the slots by a fixed rule |
| `tools/weight-edits-record.py` | design | the desk recorder: both graders, exact tests, the rows |

## Applying an edit without re-downloading 55 GB

**The finding: the cheap path is already cheap.** Every tensor that F0 can touch lives in shard 11 (2.15 GB of the 55.6
GB): 305 tensors, all small (`family.py selftest`: `S_all_targets_in_shard11 = 305`). Stage 3 already built an edited
checkpoint this way, in 4.9 s, as hard links to the 10 untouched shards plus a patched copy of shard 11. vLLM then
re-read the weights from the page cache: the host has 2 TB of RAM, and server starts were 80–132 s.

**Primary path: one fresh server per candidate (the reload path).**
1. `apply_family.py` builds `/w/cand/<identity>/`: hard links to shards 1–10 and every other file, plus shard 11 copied
   and patched only inside the candidate's ranges. Both shard-11 files are then streamed whole, and every byte outside
   the ranges must be equal.
2. The second reader checks that exactly the declared tensors differ and that each equals its declared operation
   (row P2).
3. `vllm serve /w/cand/<identity>` with the engine arguments of every arm (row P4), then the fingerprint (row K6), then
   the dev arm.
4. Stop the server and delete the candidate's shard 11 (2.15 GB).

- Cost: about 120 s of server start, about US$0.18 per candidate at US$5.29/h, about US$2.60 over the dev stage's
  roughly 15 server starts.
- Its fidelity is the same as a cold load from disk, which is exactly what an outside replayer will do. It needs no
  development-mode endpoint and no code inside vLLM.

**Optional path: an in-place patch through vLLM's collective RPC (investigated in vLLM v0.33.0's source; not tested).**
- `vllm serve … --worker-extension-cls weight_edits_ext.EditExtension` mixes a class into every GPU worker
  (`vllm/v1/worker/worker_base.py`: the class is added to the worker's bases, and its methods are callable by name).
- With `VLLM_SERVER_DEV_MODE=1` the server exposes:
  - `POST /collective_rpc` with `{"method": "<name>", "args": [<strings>], "kwargs": {...}}`
    (`vllm/entrypoints/serve/dev/rpc/api_router.py`; only strings travel, and the method deserialises them);
  - `POST /reset_prefix_cache` (`…/dev/cache/api_router.py`);
  - `/pause` and `/resume` (`vllm/entrypoints/rl/online/api_router.py`).
- The tensors are plain parameters read at every forward pass:
  - `dt_bias` and `A_log` are `nn.Parameter`s of `QwenGatedDeltaNetAttention`, with `A_log` kept in float32
    (`layers/mamba/gdn/qwen_gdn_linear_attn.py`, lines 646–657), and are passed by reference to the gating kernels in
    every path (lines 1735–2102).
  - The Gemma norms add the 1 at run time (`weight.float() + 1.0`, `layers/layernorm.py`, line 171).
  - So an in-place `param.copy_(new)` on the same storage reaches the next forward pass, including captured CUDA
    graphs, which read the same addresses. The patch must never re-bind `param.data`, which would leave the graphs
    pointing at the old storage.
- The extension would:
  1. at start, keep a copy of the original values of all 305 tensors on the GPU (a few MB);
  2. per candidate, restore the originals, then copy in the bytes that `apply_family.py` computed on the pod's CPU,
     never values computed on the GPU;
  3. read every touched tensor back to the CPU and return its sha256, which must equal the CPU bytes' sha256.
- Required around every patch: `/pause` with no request in flight, then the patch, then `/reset_prefix_cache` (the
  prompts repeat across candidates, so a cached prefix holds keys, values and recurrent states computed under the old
  weights), then `/resume`. Better still, serve with prefix caching off (`--no-enable-prefix-caching`), so that no state
  can cross a patch.
- **The equivalence control (it must pass before the path is used):**
  - Greedy log-probs of three fixed prompts must be identical between the in-place patched server and a cold server on
    `/w/cand/<identity>`, for R0 and for one candidate of each op.
  - Restoring the base must reproduce the base's own fingerprint exactly.
  - If either check fails, the path is dropped and the record says so.
- **What it saves:** about 2 minutes per candidate, at most about US$2.40 over the whole dev stage. It costs a development-mode
  server (the endpoints are unauthenticated: bind 127.0.0.1 only, as Stage 3 does) and a code path inside vLLM that an
  outside replayer would not share. **Recommendation: build the reload path. Keep this one as a measured option, only if
  the dev stage grows.**

## How the proposers are fed dev results only

- After each pull, `packet.py` writes `corpus/weight-edits/packets/<identity>.json` from an explicit allowlist:
  - the dev ids and problem texts;
  - per problem: the base's and the candidate's verdicts under both graders, the finish reason, the token count and
    the second reading;
  - the arm's aggregates (δ, δ_F, cut shares, looping, mean lengths);
  - the response texts, which are what let a proposer diagnose.
- It reads nothing outside `corpus/weight-edits/runs/*/dev-*`, and it refuses to start if any file whose name matches
  `test-*` or `sealed*` exists in plaintext anywhere under the repository.
- Each round's brief (`corpus/weight-edits/rounds/<n>/<agent>/TASK.md`) lists the packets, the F0 declaration, the public
  Stage 3 records, the pinned paper and the vLLM files above. The agent writes `proposals/*.json` and `RATIONALE.md`.
  - Astra runs under `notes/astra-cli/run-astra.sh`, whose sandbox has no network and writes only to its task folder.
  - The Claude proposer is a fresh subagent that is given only that brief. It is not the desk.
- The guarantee that no proposer sees a test set does not rest on the briefs. No readable test file exists before the
  freeze: only ciphertext and its hash.

## The self arm on the pod (design; rules in the pre-registration, "The self arm")

The self-proposer is the unedited base, served by the same engine as the S32 screening. Everything runs in session 1c:

1. **Setup, as in every session.** P1, the graders' self-tests, `family.py selftest`. The env adds SELF_PROMPT_SHA, the
   sha256 of the committed instruction text, and the 1a dev-A packets fetched at AUDIT_SHA.
2. **Round S1.**
   - `vllm serve /w/base`, then the base fingerprint (K6).
   - `packet.py self --round S1` builds the prompt: the instruction, the F0 declaration and its JSON syntax, the table
     of 1a's packets, and the base's own dev-A failures. Excerpts are dropped from the end until the prompt is at
     most 16,000 tokens by the pinned tokenizer. The prompt and its sha256 are written to `/results/self/S1/`.
   - `self_propose.py` sends one `/v1/completions` request with n = 1 for each of 8 fixed seeds, at the card's
     thinking line with max_tokens 16,384.
   - It takes the last JSON list after `</think>` in each answer and runs every item through `family.check`.
   - It fills the 3 slots by sample index, then list order, skipping refusals and duplicates. The duplicates checked
     are the identities in the committed list of every screened candidate (1a, 1b if run) and the round's earlier
     admissions.
   - If fewer than 3 slots are filled, one second batch of 8 runs, and no more.
   - Every answer, every admission and refusal, and the slot list go to `/results/self/S1/`.
   - The proposer and the queue are the same pod. Nothing goes through the desk, so no one chooses.
3. **Screen S1's candidates on dev-A**, exactly like any other candidate: build, P2, serve, K6, generate, stop.
4. **Pod-side packets.** After each screen, `grade3.py` grades the arm on the pod for the packet only. The record is
   the desk's regrade with both graders, and a row records whether the pod's verdicts equal the desk's `grade3.py`
   verdicts. They must, since the code is the same.
5. **Round S2.** As S1, with S1's own dev-A packets added to the prompt, and 2 slots.
6. **Screen S2's candidates.** Then the self arm's top candidate by dev-A δ (Python floor, δ_F ≥ 0) runs on dev-B.
   That is a mechanical choice, made on the pod.

**What it costs.** The proposal batches are small (8 sequences), so their wall time is bounded by a lone sequence's
speed: 16,384 / 45 = 364 s per batch, at most 2 batches, plus a 120 s base server start. That is 848 s, US$1.25, per
round. Session 1c in all:

  1,800 + 2 × 848 + 5 screens × 2,243 + 1 confirmation × 2,243 = 16,954 s = 4.71 h = US$24.91

Its ceiling is US$28 (`cost.py`).

**What the self arm does not have.** These are stated in the pre-registration's gaps:
- tools;
- a multi-turn session;
- its weights' values;
- trial runs;
- the agents' full packets: it gets an excerpt cut to 16,000 tokens.

## How the sealed test sets are held

1. **The draw.** `draw_sets.py sealed` runs on the operator's terminal.
   - It draws S1 and S2 (32 bytes each, `os.urandom`), then builds test-1 and test-2 by the Stage 3 key rule, with the
     salt in place of the public one.
   - It writes, in a temporary folder outside the repository, the two jsonl files and the two salts.
   - It tars them and encrypts the tar with `openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt`. openssl asks for
     the passphrase twice (no `-pass`), then once more to verify in memory.
   - It writes `corpus/weight-edits/SEALED.json`: each file's and salt's sha256, each id list's sha256, the counts and
     the class mix.
   - It deletes the temporary folder and checks that it is gone.
   - This is `hol4/delta3/harness/regen-key.sh`'s pattern.
2. **The commit.** SEALED.json and the ciphertext are committed, pushed and stamped (`instruments/seal`) before any
   pod.
3. **The unlock.** After FINALISTS.json is committed and stamped, the operator unlocks test-1 only
   (`unlock-key.sh`'s pattern). The desk checks every sha256 against SEALED.json, runs `draw_sets.py --check` with the
   revealed S1 (byte-for-byte redraw), and commits test-1 and S1 publicly. Session 2's pod fetches test-1 at that
   commit. test-2 is unlocked the same way, after test-1's rows are recorded.
4. **The pod.** No pod ever holds a test set before its session, and no pod holds a passphrase.

## The runner (design, carried over from Stage 3's `run.sh`)
- The env holds AUDIT_SHA, PRICE_PER_HOUR, POD_START_EPOCH, CAP_USD, QUEUE (a committed file listing candidate
  identities in order) and SETS (`dev`, or `test-1` after the unlock).
- **Setup:** P1 (11 shards hashed whole), the graders' self-tests on the pod, and `family.py selftest`.
- **Per arm:** decide (the projection fits) → build → P2 → serve → K6 → generate → stop → seal the arm's folder.
- The probe at 600 s into the first arm fixes the measured rate. Every later arm is projected from it × 1.10, plus the
  tail and a server start.
- The watchdog, self-delete, read-only `/results` on port 8000, and desk pull and deletion are exactly as in Stage 3.
  The pod holds no credential of ours and pushes nothing.
- The pod only generates. The desk grades, with both graders, and writes the rows.
