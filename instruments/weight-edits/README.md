# instruments/weight-edits: search for weight edits of Qwen3.5-27B that work, judged by our graders

The rules are in `notes/weight-edits-2026-11-29/PREREG-draft.md` (DRAFT until committed and stamped). This folder holds
the lane's code. All of it is written and passes its offline checks (`python3 -I selftest.py all --slow`). Nothing has
run on a GPU, and `run.sh`/`setup.sh` and the torch path of the second reader have not run anywhere yet: on the pod,
setup runs `selftest.py p2 --backend torch` before any arm.

Red-teamed by GPT-6.2 Astra on 1 Dec 2026; the answers are in `notes/weight-edits-2026-11-29/RED-TEAM-ANSWERS.md`. The
code changes the red-team required (`notes/weight-edits-2026-11-29/PENDING-CODE-CHANGES.md` §1–§4) are landed. The
version of this file before the red-team is `notes/weight-edits-2026-11-29/README-v1-before-redteam.md`.

| file | what |
|---|---|
| `family.py` | the declared edit family F0: validates a candidate (admission is total; `loads_strict` refuses a duplicated key), gives its identity, resolves it to its tensors and byte ranges in shard 11, and computes edited bytes with one exact rounding. `python3 -I family.py selftest`: rounding against two independent paths (0 mismatches in 40,000), 13 planted refusals caught (K1–K13), identity stable, R0 resolved to exactly Stage 1's 48 tensors and byte ranges |
| `cost.py` | the cost and power tables of the pre-registration (5 looks at 0.05/5; session 2 with 6 arms, ceiling US$110); `--bulk82 S --tail82 S` re-costs every S82 row from 1b's calibration; `--exact` prints the trinomial-model pass rates the rules quote (W-a with the undecided cost b' = 0, 1.2, 4.5 points; the harm checks) |
| `self-proposer-prompt.md` | the self arm's prompt template (its sha256 is sealed with the rules), its slots, the 16,000-token truncation rule and the output contract. `family.py describe` prints its family block |
| `draw_sets.py`, `sealed-draw.sh`, `unseal.sh` | the dev draw (public salt) and MATH-500's 423, E1–E5 (E5: a rendered prompt over 2,048 UTF-8 bytes), and the two sealed draws: secret salts, one encrypted package per test set, no plaintext on any disk; `unseal.sh test-N` opens one package, writes test-N.jsonl, SN.hex and test-N-gen.jsonl (id, problem, seed) and redraws it from the revealed salt; `--check` redraws any set byte for byte |
| `devstats.py` | the one definition of the dev numbers and the mechanical choices (finished, δ, δ_F, ranking and ties, finalists), of the decision reading (`pair_score`: both REFUSED tie, identical predictions tie, otherwise the edit's REFUSED wrong and the base's right), of the length reading (`length_reading`) and of the efficiency pick (`efficiency_pick`), and of the prompt as sent (`render_prompt`) |
| `plan.py` | the pod session's planner: the deadline, each step's projection, the session kinds and their manifests, which arm starts, which candidates are confirmed, when the session stops; `fund` (the funding check before a create) and `assert-sampling` (the declared sampling, max_tokens included, before any client) |
| `apply_family.py` | the pod applier (`family.edit_bytes`), the effect key and bytes key, the patched shard's sha256, the no-op refusal; `expect` gives the desk's expected hashes; `fetch-base`/`pin`/`check-base` for the 305 base tensors (`corpus/weight-edits/F0-TENSORS.json`) |
| `verify_family_torch.py` | the second reader: safetensors + torch, no shared code; integer-exact check of every declared entry |
| `answer_rule.py`, `answer_rule.js` | the lane's answer rule (R1–R5) in front of the pinned graders, written independently, with planted controls |
| `run.sh`, `setup.sh` | the pod runner: timers first, the code list bound to CODE_LIST_SHA, one fresh server per arm on the one declared line, the seal as the last write |
| `packet.py` | the proposers' dev packets, the self-proposer's one prompt, and the admission of self samples (strict parsing, total admission, the funnel counts) |
| `self_propose.py` | one self round on the pod: the prompt, at most 2 batches of 8, admission, the slots |
| `record.py` | the desk recorder: both graders behind the answer rule, the adverse reading, exact tests (G2 against `stats3.js`, length sign vectors included), the declared-settings checks, one table of what each integrity failure voids; the dev record (lengths, the floor-adverse gap, the efficiency pick); FINALISTS.json (looks, order); the test record (W1/X1, W2/X2, lengths for every finalist, who qualifies for session 3) |
| `selftest.py` | every offline check on planted data; `code-list` writes `corpus/weight-edits/CODE.sha256` |

Reused unchanged from Stage 3 (pinned in `CODE.sha256`): `client.py`, `state.py` (the pull index), `project.py`,
`mv_grade.py`, `pull.py`, `stats3.js`, `grade3.py`/`grade3.js` and the WSP graders.

## The two claims and the scoring (rules: the pre-registration, "The bar" and "The second claim")

- **W1, "passes our bar"**: an edit more accurate than the base on test-1 (W-a…W-d), replayed for "works" (X1).
- **W2, "N% fewer tokens per answer, with no significant loss of accuracy"** (added 1 Dec, the operator's decision): the
  efficiency finalist is shorter on test-1 (E-b: exact sign test on token counts at 0.01, and R = Σ edit / Σ base ≤
  0.90), shows no significant loss there or on test-2 and MATH-500 (harm checks at 0.05), and holds on test-2 (E-d);
  replayed for X2. A cut answer counts 81,920 tokens.
- **The efficiency finalist** is one slot for both arms, chosen at the desk from the dev record: among every candidate
  screened on dev-A, eligible iff complete, Python adverse δ ≥ −5/245 and dev-A length ratio ≤ 0.93 (S32, a cut answer
  counts 32,768); the lowest ratio, ties by screening order. If it is already an accuracy finalist it gets the W2 look
  too and no extra arm runs. Session 2 then holds the base and up to 5 finalist arms (ceiling US$110; US$92 when the
  slots coincide), 5 looks on test-1 at 0.05/5 each.
- **Scoring, for both claims** (the operator's decision, 1 Dec): per grader, a pair where both arms' answers are
  REFUSED is a tie, a pair with identical extracted predictions is a tie, and otherwise the edit's REFUSED counts wrong
  and the base's right (reversed for REFUTED). Floor and ceiling are COMPUTED only. No gain can come from a REFUSED
  answer.
- **Both arms are told about both claims**: the self-proposer's task sentence (and every agent brief, verbatim) asks for
  edits "that you expect to make more of your answers correct at the settings above, or to keep as many correct while
  using fewer tokens".

## Applying an edit without re-downloading 55 GB

**The finding: the cheap path is already cheap.** Every tensor that F0 can touch lives in shard 11 (2.15 GB of the 55.6
GB): 305 tensors, all small (`family.py selftest`: `S_all_targets_in_shard11 = 305`). Stage 3 already built an edited
checkpoint this way, in 4.9 s, as hard links to the 10 untouched shards plus a patched copy of shard 11. vLLM then
re-read the weights from the page cache: the host has 2 TB of RAM, and server starts were 80–132 s.

**The only path: one fresh server per candidate (the reload path).**
1. `apply_family.py` builds `/w/cand/<identity>/`: hard links to shards 1–10 and every other file, plus shard 11 copied
   and patched only inside the candidate's ranges. Both shard-11 files are then streamed whole, and every byte outside
   the ranges must be equal. The patched shard's sha256 is recorded. If it equals the base's, the candidate is a no-op
   and is REFUSED before any server starts. If it (or the effect key) equals an earlier candidate's, the candidate is
   that candidate's duplicate: recorded, not run.
2. The second reader checks that exactly the declared tensors differ and that each equals its declared operation
   (row P2; a zero result is +0, as F0 stores it).
3. `vllm serve /w/cand/<identity>` with the declared engine line of every arm (row P4), then the fingerprint (row K6:
   the `logprobs` field only), then the dev arm.
4. Stop the server and delete the candidate's shard 11 (2.15 GB).

- Cost: about 120 s of server start, about US$0.18 per candidate at US$5.29/h, about US$2.60 over the dev stage's
  roughly 15 server starts.
- Its fidelity is the same as a cold load from disk, which is exactly what an outside replayer will do. It needs no
  development-mode endpoint and no code inside vLLM.

**The in-place patch through vLLM's collective RPC is dropped** (1 Dec, the red-team's A7-3 and A7-4). It would have
saved at most about US$2.40 over the dev stage, at the price of a development-mode server and a code path inside vLLM
that an outside replayer would not share. The rules certify on the reload path only. The investigation of vLLM
v0.33.0's source for it is kept in `notes/weight-edits-2026-11-29/README-v1-before-redteam.md`.

**What the engine does with each target.** The Gemma-style norms add the 1 at run time (`weight.float() + 1.0`,
`layers/layernorm.py`, line 171). For q_norm and k_norm, the fused QK-norm-RoPE kernel does the same (`w + norm_beta`,
`norm_beta=1.0`). `GemmaRMSNorm.forward_cuda` is its native path, which adds the 1 before any fused add+norm op;
`linear_attn.norm` is `RMSNormGated`, plain x·w in the FLA kernel (`layernorm_guard.py` line 165), and its fused
spec-decode path is never taken. Every reading, by file and line: `notes/weight-edits-2026-11-29/QK-NORM-READ.md`.

## How the proposers are fed dev results only

- After each pull, `packet.py` writes `corpus/weight-edits/packets/<identity>.json` from an explicit allowlist:
  - the dev ids and problem texts;
  - per problem: the base's and the candidate's verdicts under both graders, the finish reason, the token count and
    the second reading;
  - the arm's aggregates (δ, δ_F, cut shares, looping, mean lengths);
  - the response texts, which are what let a proposer diagnose.
- It reads nothing outside `corpus/weight-edits/runs/*/dev-*`, and it refuses to start if a plaintext test set could
  exist anywhere under the repository: any file named `test-1.*`, `test-2.*`, `test-1-*`, `test-2-*`, `S1.hex` or
  `S2.hex` (the ciphertexts `*.enc` and SEALED.json are allowed). A plain `test-*` or `sealed*` pattern would match
  about twenty unrelated files in this repository.
- Each round's brief (`corpus/weight-edits/rounds/<n>/<agent>/TASK.md`) lists the packets, the F0 declaration, the public
  Stage 3 records, the pinned paper and the vLLM files above, and says that nothing else may be read: in particular no
  MATH-500 problem, answer or record. The agent writes `proposals/*.json` and `RATIONALE.md`.
  - Astra runs under `notes/astra-cli/run-astra.sh`, whose sandbox has no network and writes only to its task folder.
  - The Claude proposer is a fresh subagent that is given only that brief. It is not the desk.
- Round 2's proposals are committed before session 1c starts, so no agent round can read a self-arm record.
- The guarantee that no proposer sees a test set does not rest on the briefs. No readable test file exists before the
  freeze: only ciphertext and its hash.

## The self arm on the pod (design; rules in the pre-registration, "The self arm")

The self-proposer is the unedited base, served by the same engine as the S32 screening. Everything runs in session 1c,
which starts only after agent round 2's proposals are committed:

1. **Setup, as in every session.** P1, the graders' and the answer rule's self-tests, `family.py selftest`. The
   manifest's self_round steps carry `template_sha256`, the sha256 of the committed instruction text (`packet.py`
   refuses another), and name 1a's dev-A responses, fetched at AUDIT_SHA as manifest inputs.
2. **Round S1.**
   - `vllm serve /w/base`, then the base fingerprint (K6).
   - `packet.py self --round S1` builds the prompt: the instruction, the F0 declaration and its per-term syntax, the
     table of 1a's packets, and the base's own dev-A answers that `grade3.py` grades WRONG, in the dev draw's key
     order. Excerpts are dropped from the end until the prompt is at most 16,000 tokens by the pinned tokenizer. The
     prompt and its sha256 are written to `/results/self/S1/`.
   - `self_propose.py` sends one `/v1/completions` request with n = 1 for each of 8 fixed seeds, at the card's
     thinking line with max_tokens 16,384.
   - It reads each answer by the template's output contract (the text after the first `</think>`, the last
     ```` ```json ```` fenced block, at most N_SLOTS items) and runs every item through `family.py check`.
   - It fills the 3 slots by sample index, then list order, skipping refusals, no-ops and duplicates. The duplicates
     checked are every committed agent-arm proposal (R0, rounds 1 and 2, screened or not), every screened candidate,
     and the round's earlier admissions, by identity, effect key and patched shard 11.
   - If fewer than 3 slots are filled, one second batch of 8 runs, and no more.
   - Every answer, every admission and refusal, the slot list and the funnel counts (requests, replies with the
     thinking closed, replies with a block, blocks that parse as a list, items read, items admitted, duplicates, slots
     filled) go to `/results/self/S1/`.
   - The proposer and the queue are the same pod. Nothing goes through the desk, so no one chooses.
3. **Screen S1's candidates on dev-A**, exactly like any other candidate: build, P2, serve, K6, generate, stop.
4. **Pod-side packets.** After each screen, `grade3.py` grades the arm on the pod for the packet only. The record is
   the desk's regrade with both graders, and a row records whether the pod's verdicts equal the desk's `grade3.py`
   verdicts. They must, since the code is the same. If they differ on any answer, the S2 prompt was built from a wrong
   packet: S2's candidates are recorded and stay screened, but none of them can be the self arm's dev-B candidate (it
   is chosen among S1's), and the record says why.
5. **Round S2.** As S1, with S1's own dev-A packets added to the prompt, and 2 slots.
6. **Screen S2's candidates.** Then the self arm's top candidate by dev-A δ (Python floor, δ_F ≥ 0, ties by screening
   order) runs on dev-B. That is a mechanical choice, made on the pod.

**What it costs.** The proposal batches are small (8 sequences), so their wall time is estimated at 45 tokens/s per
sequence (Stage 3 measured 50–59 tokens/s per sequence with 7–11 in flight): 16,384 / 45 = 364 s per batch, at most 2
batches, plus a 120 s base server start. That is 848 s, US$1.25, per round. Session 1c in all:

  1,800 + 2 × 848 + 5 screens × 2,243 + 1 confirmation × 2,243 = 16,953 s = 4.71 h = US$24.91 (unrounded parts,
  `cost.py`)

Its ceiling is US$28 (`cost.py`).

**What the self arm does not have.** These are stated in the pre-registration's gaps:
- tools;
- a multi-turn session;
- its weights' values;
- trial runs;
- the agents' full packets: it gets an excerpt cut to 16,000 tokens.

## How the sealed test sets are held

1. **The draw.** The operator runs `sealed-draw.sh` (which calls `draw_sets.py sealed`) on his terminal, with no agent
   session open.
   - It draws S1 and S2 (32 bytes each, `os.urandom`), then builds test-1 and test-2 by the Stage 3 key rule, with the
     salt in place of the public one, after E1–E5.
   - Each test set and its salt form one package. The package is tarred in memory and piped to
     `openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt`; openssl asks for that package's passphrase at its own
     prompt (no `-pass`).
   - Each passphrase is at least 7 words drawn uniformly from the EFF large wordlist (≥ 90 bits), one per package,
     used for nothing else, kept only in the operator's password manager, never typed or pasted into an agent session.
   - The check decrypts each package into a pipe and compares the sha256 in memory.
   - No plaintext file of a test set or a salt is written at any point. If any step fails, the ciphertexts are
     deleted and nothing is committed.
   - It writes `corpus/weight-edits/SEALED.json`: each file's and salt's sha256, each id list's sha256, the counts,
     and the packages. The class mixes are not in it; each is published at its package's unlock.
   - This is `hol4/delta3/harness/regen-key.sh`'s pattern (`tar | openssl`, the check through a pipe), without its
     plaintext staging.
2. **The commit.** SEALED.json and the two ciphertexts are committed, pushed and stamped (`instruments/seal`) before
   any pod.
3. **The unlock.** After FINALISTS.json is committed and stamped, the operator unlocks test-1's package only
   (`unseal.sh`, given the package name; `unlock-key.sh`'s pattern). The desk checks every sha256 against SEALED.json, runs
   `draw_sets.py --check` with the revealed S1 (byte-for-byte redraw), and commits test-1, S1, its class mix and its
   rendered prompts (`prompts.jsonl`: id, prompt string, seed) publicly. Session 2's pod fetches test-1 at that commit.
   The generation file it receives carries id, problem and seed only. test-2's package is unlocked the same way,
   after test-1's rows are recorded.
4. **The pod.** No pod ever holds a test set before its session, and no pod holds a passphrase.

## The runner (`run.sh`, `setup.sh`, `plan.py`; carried over from Stage 3's `run.sh`)
- The env holds AUDIT_SHA, PRICE_PER_HOUR, POD_START_EPOCH, CAP_USD, MANIFEST and MANIFEST_SHA (a committed session
  manifest: its kind, sets, inputs and steps; the format is in `plan.py`'s header), and CODE_LIST_SHA (the sha256 of
  `corpus/weight-edits/CODE.sha256`; in sessions 2 and 3 the one FINALISTS.json froze).
- **First, before any download, fetch or setup:** DEADLINE = POD_START_EPOCH + 3600 × CAP_USD / PRICE_PER_HOUR − 900,
  from the environment alone, and a self-delete loop that uses only `python3 -c` and the in-shell key: at DEADLINE +
  840 s it sends DELETE and retries every 60 s until RunPod answers 2xx. The watchdog (stop file, server kill) starts as
  soon as DEADLINE exists. No branch ends in `sleep infinity` before the run completes: a setup or fetch failure writes
  its status and sends the DELETE at once (after one 600 s wait for a desk pull, if its log matters).
- **Setup:** the code fetched at AUDIT_SHA, every file checked against `corpus/weight-edits/CODE.sha256` and that
  list's hash against FINALISTS.json (test sessions); any difference stops the run. The code's address is not
  overridable. Then P1 (11 shards hashed whole), the graders' and the answer rule's self-tests on the pod, and
  `family.py selftest`.
- **Per arm:** decide (the projection fits) → build → P2 → the no-op and duplicate check → serve with the declared line
  (no fallback line: if it fails, the arm is not run, REFUSED on resources; twice in a row, the session stops) → K6 → `plan.py assert-sampling` (the arm's sampling equals the
  declared settings, max_tokens included; Stage 3's client sends that one dict with every request) → generate → stop
  → seal the arm's folder; Math-Verify jobs (dev sets only) are waited on by PID before the final seal.
- The engine lines: S32 `--max-model-len 34816`, S82 `--max-model-len 83968`; both leave 2,048 tokens for the prompt
  (E5).
- There is no 600 s probe. Every step is projected before it starts: build + server start (measured means, priors 60 s
  and 120 s) + n × bulk × 1.10 + the tail + 30 s for K6, with bulk = Σ max(0, wall − tail) / Σ answers measured in the
  session at those settings, else the manifest's measured `rates`, else `cost.py`'s 6.34 s (S32) and 9.20 s (S82).
  A step that does not fit is recorded not run, and the queue moves on.
- **The seal is the last write.** Writers still running at DEADLINE are killed before sealing. The final status and
  log lines are written before the final seal, and nothing in the sealed set is written after it (`_status.json` and
  `_index.json` are excluded, as today; so is `_selfdelete.log`).
- Read-only `/results` on port 8000, and the desk's pull every 5 minutes and deletion, are as in Stage 3. The desk reads
  the RunPod balance at every pull. The pod holds no credential of ours and pushes nothing.
- The pod only generates. The desk grades, with both graders behind the answer rule, and writes the rows.
