# Weight-edits lane, Phase A report (2026-11-29, written 03:34 UTC; updated 04:02 UTC)

## Update, 04:02 UTC: the operator's decisions of 29 Nov, folded in

**Accepted:**
- the bar as drafted;
- session 1a under a US$32 cap, with 1b decided afterwards;
- Astra red-teams the draft after the ChatGPT reset (Mon 1 Dec), and then we seal;
- the other questions take the recommended answers: 1,000-problem sealed sets, separate sessions, MATH-500, the
  operator holds the salts and the passphrase, R0 is answered from its dev rows, and Astra is named in the records.

**Two changes, now in the rules, the cost table and the README:**
1. **The self-proposal arm.** The served base proposes edits to its own weights from F0. It sees the same dev
   results as the agents and goes through the same screening, the same bar and the same sealed sets.
   - **Caps:** agent arm ≤ 10 screened (R0 included) and ≤ 3 finalists; self arm ≤ 5 screened (3 + 2 over two
     rounds) and ≤ 1 finalist, its best.
   - **Multiplicity:** one family of at most 4 finalist looks on test-1, so W-a, W-b and W1's REFUTED side use
     **p < 0.05 / 4 = 0.0125**, fixed even if fewer finalists arrive. W-c1 and X1 stay at 0.05. At n = 1,000 the
     p alone needs δ of about +3.2 points, and 80% power needs about +4.4 points.
   - **Where it runs:** a new **session 1c** (US$24.91 projected, **US$28** ceiling). 1a is unchanged at US$32.
     1b and 1c each need only 1a's records and can run in either order.
   - **Session 2** grows to the base plus 4 finalists: US$83.35 projected, **US$92** ceiling.
2. **The replayer.** The public file says: "the paper's authors will be invited to replay any result that passes the
   bar, after a first result", with a second outside replayer as the fallback. No names.

**The arms compared honestly.**
- **The same for both:** family, admission (`family.py`), dev sets, screening settings, mechanical confirmation and
  finalist rules, sealed sets, bar, graders and exact tests. Duplicates are screened once, under the arm that
  proposed them first.
- **Not the same, all stated in the rules' gaps:**
  - the self arm has half the slots and one third of the finalists;
  - it gets one prompt per round, cut to 16,000 tokens, while the agents read whole packets;
  - it has no tools, no multi-turn session and no trial runs.
- The comparison is a COMPUTED count per arm, never a verdict. One finalist against three cannot rank "self" against
  "agents".

Phase A is drafts only. No pod was created, no weights were downloaded, nothing ran on a GPU, nobody was contacted,
nothing was committed or staged.

## Gaps first: what Phase A did not do or could not establish

- **The 81,920-token cost is an estimate.** Stage 3 measured 32,768 tokens only. The S82 rate (9.20 s per answer, a
  1,662 s tail) is extrapolated:
  - × 1.32 for C's 42 cut answers all running to 81,920;
  - × 1.10 for longer contexts;
  - 45 tokens/s for a lone sequence.
  KV pressure at 81,920 could be worse: Stage 3's cache was already about 100% used at 32,768, with 60–170 sequences
  running and the rest waiting. Session 1b's calibration arm measures it before session 2 is costed.
- **The in-place patch path was read, not tested.** It was read in vLLM v0.33.0's source through the GitHub API:
  `/collective_rpc`, `--worker-extension-cls`, dev mode, and the Gated DeltaNet parameters. Nothing was run. The
  recommendation does not depend on it.
- **Only two pieces of code were written**, `family.py` (selftest passes) and `cost.py`. These are designs only:
  `draw_sets.py`, `apply_family.py`, the second reader, `run.sh`, `packet.py` and the desk recorder.
- **No set was drawn.** Not even the public dev set: the salt string and the exclusion of draw-490 are written in the
  rules, but no draw ran.
- **Price and balance were not read today.** The price used is Stage 3's US$5.29/h (read 27–28 Nov). The last known
  balance is US$12.95 (28 Nov 03:12 UTC, the Stage 3 note). Anything spent since is not known here.
- **The rules have not been red-teamed** by a reader from another model family (Astra). That is recommended before
  sealing (Q8).
- **A correction to the brief.** "Arm C took about 6,053 s" is the probe's projection (`projected_C_s`). The record
  measures 3,675.6 s of generation plus an 80 s server start, at 1,768 tokens/s. The cost table uses the measurement.
- **One convention is not yet read in a fused kernel.** For the Gemma-style norms, vLLM computes x·(1 + w), and the
  unfused path was read (`layernorm.py` line 171). The fused QK-norm-RoPE kernel takes `q_norm.weight` raw, and its
  convention was not read. Read it before any `q_norm` or `k_norm` candidate is admitted (Q4).

## What was drafted

| file | what |
|---|---|
| `notes/weight-edits-2026-11-29/PREREG-draft.md` | the rules: gaps first; the bar (W-a, W-b, W-c1, W-c2, W-d; rows W1 and X1; integrity rows); the family F0; the sets and the sealing; the proposers and the rounds; the finalist rule; screening settings; cost table and stop rules; independence |
| `instruments/weight-edits/README.md` | the runner design: the reload path (recommended), the in-place collective-RPC path (optional, with its equivalence control), the proposers' dev packets, the sealed sets |
| `instruments/weight-edits/family.py` | F0 as code; `python3 -I family.py selftest` passes. Rounding is checked against two independent paths (0 mismatches in 40,000); 10 planted refusals are caught; the identity is stable; R0 (the paper's +1/2 on 48 dt_bias) resolves to exactly Stage 1's 48 tensors and byte ranges (data start 101,400); all 305 F0 tensors sit in shard 11 with the declared dtypes |
| `instruments/weight-edits/cost.py` | prints the cost and power tables from Stage 3's measured numbers |

## The bar (short form)

All conditions must hold under both graders × floor and ceiling, at **S82**. S82 is the card's thinking line (T 1.0,
top-p 0.95, top-k 20, presence 1.5) with the card's 81,920 tokens for competition maths. Only the weights differ
between arms.
- **W-a:** on sealed test-1 (1,000 problems), δ ≥ +2.0 points AND the exact one-sided sign test p < 0.05/4.
- **W-b:** on the problems where BOTH arms finished with a boxed answer after `</think>`, δ_F > 0 with p < 0.05/4. This
  is the anti-termination test.
- **W-c1:** on sealed test-2 (1,000 more), δ > 0 with p < 0.05.
- **W-c2:** on MATH-500's 423 numeric problems, the exact conditional lower bound δ_L ≥ −2.0 points (non-regression).
- **W-d:** both graders pass their self-tests, every condition holds under both, and they disagree on no more than 1% of
  any arm's answers.
- **The word "works"** needs W1 CERTIFIED AND X1: a re-run on test-1, graded by both graders, with δ > 0 at p < 0.05.
  The re-run is by the paper's authors, invited after a first result, or failing that by a second outside replayer.

## The protocol (short form)

- **The family F0.** dt_bias or A_log shifts (k/8, |k| ≤ 8), and effective-gain scales of the norms
  (0.90–1.10, six values). Groups: ALL, halves, quarters, or one layer. 1–6 terms, no overlap. Anything else is a
  dated amendment.
- **Proposers.** A fresh Claude subagent and Astra 6.2. They see the Stage 3 records and the dev packets, never a
  test set. No readable test set exists before the freeze.
- **The self arm.** The served base, prompted on the pod in session 1c with the same dev results the agents see (1a's
  packets, plus its own S1 results for S2). It answers in at most 2 batches of 8 samples per round, and `family.py`
  refuses anything outside F0.
- **Caps.**
  - Agent arm: R0 plus 5 round-1 candidates (1a), then 4 round-2 candidates (1b), so ≤ 10 on dev-A (245 problems).
    The top 3 go to dev-B (245 more), and ≤ 3 become finalists.
  - Self arm: 3 + 2 candidates on dev-A in 1c. The top 1 goes to dev-B, and ≤ 1 becomes the finalist.
  - Every finalist is frozen and stamped, and looked at once on test-1, at 0.05/4.
- **Failed finalists and every screened candidate are published.**

## The recommended ceiling, with the arithmetic

US$5.29/h = US$0.0014694 per second.
- S32 bulk = (3,675.6 − 570) / 490 = 6.34 s per answer.
- One dev-A candidate = 245 × 6.34 + 570 (tail) + 120 (server start) = 2,243 s = **US$3.30**.
- The base on all 490 dev problems = 490 × 6.34 + 690 = 3,796 s = **US$5.58**.
- Fixed per session = 1,800 s = **US$2.65**.

**Session 1a** = fixed + base dev + 6 candidates = 1,800 + 3,796 + 6 × 2,243 = 19,054 s = 5.29 h = **US$28.00**.
Recommended ceiling **US$32**. That gives 6.05 h of pod, and the deadline falls 5.80 h after the create.

| session | US$ (projected) | ceiling |
|---|---|---|
| 1a: base on dev, R0 and 5 candidates | 28.00 | **US$32** (the first pod session) |
| 1b: 4 candidates, 3 dev-B confirmations, base S82 calibration | 31.65 | US$35 |
| 1c: 2 self-proposal rounds (848 s each: a 120 s server start + 2 × 16,384 / 45 s), 5 self candidates, 1 dev-B confirmation; 1,800 + 2 × 848 + 6 × 2,243 = 16,954 s | 24.91 | US$28 |
| 2: base and ≤ 4 finalists (3 agent + 1 self) on test-1 at S82; 1,800 + 5 × 10,985 = 56,725 s = 15.76 h | 83.35 | US$92 (re-costed from 1b's measurement) |
| 3: base and 1 passing finalist on test-2 and MATH-500 at S82 | 51.61 | US$57 (+US$27 per further passing finalist) |

- The dev stage (1a + 1b + 1c) costs at most US$95.
- The program with one passing finalist costs at most about US$244, and about US$325 if all four pass.
- The self-proposer's own generation is about US$2.50 in all.

## Open questions for the operator (each with a recommended answer)

All of these were settled on 29 Nov (see the update at the top). Q3 and Q10 changed. Two new questions remain:
- **N1. The self-proposer's instruction text.** It is committed before 1c. Recommended: the desk drafts it, Astra
  reads it in the 1 Dec red-team, and its sha256 goes into the sealed rules.
- **N2. The RunPod balance for 1a.** Recommended: top it up to at least US$37 (the US$32 ceiling + US$5) before the
  create. About US$100 would cover 1a, 1b and 1c.

1. **Which budget is "the base's own best settings"?**
   - Recommended: **81,920 for the bar (S82)**, the card's literal advice for competition maths. With it, nobody can
     say we held the base below its card, and the termination effect cannot carry W-b.
   - The alternative is 32,768, Stage 3 C exactly: about half the cost per test arm, but open to "at 81,920 the base
     finishes those answers too".
   - Screening stays at 32,768 either way.
2. **The size of the test sets.**
   - Recommended: **1,000 each.** At 80% power, the smallest gain it finds is about +4.2 points. A smaller gain is not
     worth claiming against a base that already beats the paper's edit by 12.7.
   - The alternative is 2,000: about 80% power at +3 points, for about +US$54 in session 2 and +US$27 in session 3.
3. **How many finalists?** (Superseded 29 Nov: ≤ 3 agent + ≤ 1 self, α = 0.05/4.) Recommended then: **at most 3** (α = 0.05/3 each). Two would raise the power a little (α = 0.025
   each). One would put the whole search on a single dev winner.
4. **The family F0 as declared?**
   - Recommended: **yes**, for this stage. Per-head values, matrices or rank-1 directions come only by amendment, after
     the first stage.
   - Add one admission check before any q_norm or k_norm candidate: read the fused QK-norm kernel's convention
     (gap above).
5. **One long session, or 1a and 1b?**
   - Recommended: **two sessions**, with round 2 proposed between them. No pod bills while the agents think. The pod
     keeps fetching fixed code at AUDIT_SHA, with no mid-run queue pushes. The cost is one more fixed charge, US$2.65.
6. **The ceiling and the balance.**
   - Recommended: the **first pod session (1a) under a US$32 cap**.
   - Top the RunPod balance up so that it is at least the ceiling + US$5 before the create (last known: US$12.95).
     About US$75 covers 1a and 1b.
7. **The R0 question of the authors** ("whether the two add up").
   - Recommended: answer it from R0's dev rows (published, marked dev, deciding nothing).
   - Give R0 no reserved test slot: it reaches the test only if it qualifies by the mechanical rule.
8. **A red-team reading before sealing.**
   - Recommended: **yes.** One Astra task on the draft rules and `family.py`, at no GPU cost. Its findings and our
     answers are published with the rules.
9. **Naming Astra in the public records.** Recommended: **name it** ("GPT-6.2 Astra, through the Codex CLI"), as in the
   Alpöge lane. The memory says to ask per lane.
10. **The outside replayer.** (Superseded 29 Nov: the paper's authors are invited after a first result, with a second
    outside replayer as the fallback.) Recommended then:
    - Recommended: ask one of our two past outside replayers privately, after W1, with your send.
    - Offer to fund their GPU: base and finalist on test-1 at S82, about US$35 on their own account, or a pod they
      control. Name them in the records only with their consent.
11. **The second benchmark.** Recommended: **MATH-500** (non-regression only). It is pinned, disjoint from the pool's
    sources, and our graders are proven on it. The harder alternatives are too small (AIME 2025, HMMT: 30 problems each)
    or overlap the pool (Omni-MATH, OlympiadBench).
12. **Who holds the seal.** Recommended: **you**. The sealed draw runs on your terminal, and the passphrase is typed at
    openssl's prompt only (the δ₃ pattern). The agents, the desk included, can then never hold a readable test set
    before the freeze.

## Risks

- **The self arm.** Four risks, each with its guard:
  - **Format failures.** A 27B model asked for JSON may emit invalid or off-family candidates. They are refused,
    published, and leave slots empty. An empty slot is a result, never refilled by the desk.
  - **Imitation.** It may copy R0 or the agents' candidates it was shown. Duplicates are not re-screened.
  - **Its own variance.** Its thinking at T 1.0 is noisy. Only 16 samples per round are allowed, all published.
  - **A selection leak through the pod-side grading.** The pod's `grade3.py` verdicts feed only its prompt, and the
    desk's regrade is checked equal.
- **Overfitting the dev set (the winner's curse).**
  - With no real effect, the best of 5 candidates on dev-A shows about +3.3 points (the self arm), the best of 6 about
    +3.6, and the best of 10 about +4.4
    (SE 2.9).
  - Guards:
    - dev-B, which is fresh, confirms;
    - the finalists are frozen and stamped before the unlock;
    - only test-1 and test-2 decide;
    - dev numbers are never reported as gains.
  - The low capacity of F0 (≤ 6 grid terms) limits what any edit can fit to particular problems.
- **Settings confounds.**
  - Between the arms of a decision, there are none by construction: the same S82, the same engine arguments (P4), the
    same seeds (P3).
  - The remaining confound is in selection: screening at 32,768 can favour edits that only shorten answers. The bar at
    81,920 and W-b make such an edit fail, at worst spending a finalist slot. Dev packets show the cut shares and δ_F.
- **Grader leakage.** The graders are public, so a proposer could aim at the format rather than the maths (more boxes,
  fewer REFUSED). Guards:
  - all four readings must pass;
  - W-b counts only answers both arms boxed after `</think>`;
  - grader drift over 1% refuses;
  - Math-Verify runs as a reading;
  - the boxed and refused shares are COMPUTED for every arm.
- **Test leakage.** The test sets are random subsets of a public pool, fixed by secret salts. Only ciphertext and hashes
  exist before the unlock. The δ₃ benchmark's first key leaked into agent transcripts on this disk, which is why the
  guarantee is "no readable file", not "the brief says don't look".
- **Pairing across pods.** The base's dev arm (1a) is paired with the round-2 candidates (1b) on another host. This is
  noise of the kind vLLM's batching already has, and dev decides nothing. Every test comparison runs base and
  finalists in one session.
- **The cost is underestimated at 81,920.** The guards are session 1b's measured calibration, a re-costed amendment if
  the rate is more than 25% worse than assumed, and the deadline and self-delete.
- **Same family as the desk.** The Claude proposer and the Claude desk share a model family. The selection rules are
  mechanical, so the desk makes no choice. Astra proposes too, and red-teams.

## Budget used in Phase A

- 1 web fetch.
- About 15 GitHub API reads: 4 code searches and about 11 file reads of vLLM v0.33.0.
- 0 web searches.
- 0 RunPod calls.
