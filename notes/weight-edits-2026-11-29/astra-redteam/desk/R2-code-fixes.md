# Round 2, code: the desk's verification and fixes (B2–B8, and the B1/B9 code items)

Written 1 Dec 2026 by the desk's code owner. Scope: Astra's REPORT-2 sections B2–B8 (B2-1 … B8-8), the code parts of
the round-1 items it marks PARTLY CLOSED, and the B1/B9 code items listed in `R2-rules.md` §5. No rule text was edited
(`PREREG-draft.md`, `RED-TEAM-ANSWERS.md` untouched); every rule change needed is a proposed sentence below.

How each verdict was reached: a planted input on the code as it stood (a copy kept outside the repository, run in place
of the current files), then the same input on the fixed code. Every planted case is now a permanent check in
`selftest.py` (named in the table). The old code fails it; the new code passes it.

Result: `selftest.py all --slow` passes, **150 checks** (114 before; 147 before the closing pass); `answer_rule.py --selftest` and
`node answer_rule.js --selftest`: 36 cases each, 0 failures.

## The table

| id | Astra | verdict | desk | fix | test (selftest.py) |
|---|---|---|---|---|---|
| B2-1 | MAJOR | CONFIRMED (old planner: a self slot built with its own keys was "a duplicate of self-S1-…") | BLOCKER: it skipped every self slot on the normal path | `plan.report built`: the duplicate check runs only for a new dev-A screen and never against its own reservation; confirm and test arms are not checked as duplicates; a build whose identity differs from its step's is refused as P2 | `self.B2_1_self_slot_not_its_own_duplicate` |
| B2-2 | MAJOR | CONFIRMED (the recorder read `confirms` from the arm, the planner keeps it in `step`) | BLOCKER: no W1 finalist could ever form | `record.dev_record`: join on `step.confirms`, only when the candidate's identity matches; the dev-A screen fixes the screening order whichever run is read first | `plan.B2_2_confirmation_joins_its_screen` (the planner's own 1b state, confirming 1a, then the dev record) |
| B2-3 | MAJOR | CONFIRMED | MAJOR | finalists only from the desk's own confirmation choices; cross-arm order by session kind, not argv order; each dev kind once; FINALISTS.json refuses a dev record without 1a, 1b and 1c; (closing pass) the efficiency pick needs each dev-A arm's P2, K6 and seal rows; the S2 mismatch rule: the self prompt records its per-answer verdicts and responses' sha256 (`packet.self_prompt` graded_py), the recorder regrades and, on a difference in S2, chooses the dev-B candidate among S1's | `plan.B2_2_…` (argv reversed), `record.B2_3_freeze_needs_all_dev_sessions`, `record.dev_efficiency_needs_integrity`, `record.S2_mismatch_rule` |
| B2-4 | BLOCKER | CONFIRMED | MAJOR | `plan.check_manifest`: one base arm, first; distinct finalist identities; any started arm on the set refuses the session. `plan.pinned_problems` (init and `fund`): session 2's order equals FINALISTS.json's, FINALISTS.json's looks within 3 agent + 1 self W1 and 1 W2, its code list the frozen one. `record.check_freeze`: the same caps, explicit looks, unique labels/identities/effect keys, a frozen code list (no default look) | `plan.B2_4_one_base_distinct_finalists_order`, `record.B2_4_looks_enforced` |
| B2-5 | BLOCKER | CONFIRMED | MAJOR | the session-3 list is computed from test-1's evidence alone (session 2's integrity, test-1 drift, W-a/W-b or E-a/E-b/E-c); session 3 can void rows, never the list; session 3's queue must be the test-1 record's qualifiers in order; run.sh runs test-2 to its end, then MATH-500 (the projection counts a tail per set). Continuation against an earlier base: not supported, refused (sentence below) | `record.B2_5_qualifiers_from_test_1_only` |
| B3-1 | BLOCKER | CONFIRMED (source: the files were written before S1 was read and before the redraw) | MAJOR | `draw_sets.unseal_cmd`: prerequisites first (test-1: FINALISTS.json and its `.ots`, on origin/main; test-2: the test-1 record of that FINALISTS.json, on origin/main, and S1.hex matching SEALED.json); the redraw in memory; nothing written on any refusal, nothing overwritten | `draw.B3_1_no_plaintext_before_prerequisites` (a dry run: random salts and passphrase, outside the repository) |
| B3-2 | BLOCKER | CONFIRMED | MAJOR | per-kind allowlist (`plan.SET_FILES`, `PIN_FILES`, candidate and dev-response patterns), checked by `setup.sh` before any fetch; the init checks each set's sha256 against dev.json / SEALED.json; a gold-free `math500-423-gen.jsonl` is now drawn and pinned in dev.json (dev sets byte-identical); a dev session is refused once FINALISTS.json or test-1's plaintext exists | `plan.B3_2_inventory_and_pins` |
| B3-3 | MAJOR | CONFIRMED | MAJOR | each unlock writes `<set>-prompts.jsonl` (id, prompt, seed) and `<set>-unlock.json` (sha256 of every published file, class mix), per set, never overwritten | `draw.B3_3_prompts_and_receipt_per_set` |
| B4-1 | MAJOR | CONFIRMED | MAJOR | both wrappers return `closed_box` (own code each); F needs it (devstats.grade_py, record's JS view) | `record.B4_1_braceless_not_finished`; the rule self-tests' closed_box rows |
| B4-2 | BLOCKER | CONFIRMED, and wider: `\sqrt4\,9`, `\sqrt4\;9`, `\sqrt4~9`, `\sqrt4\text{ }9`, `\sqrt4\mathrm{}9`, `\sqrt4;9`, a tab or newline all gave CORRECT against 7 | MAJOR | R4 in both languages, written separately: `\sqrt`, a digit, then a digit with only whitespace, `~ ; : ! '`, braces, backslash-non-letter or a control word other than `\cdot \times \div \pm \mp` between them | 8 new controls in each rule self-test (`\sqrt9` stays CORRECT) |
| B4-3 | MAJOR | CONFIRMED | MAJOR | the packet's JS column is answer_rule.js; the second reading comes from the guarded call (`second`); R1–R4 run inside the 10 s (Python: inside the alarm; JS: inside the one vm call); the recorder's Node batch has a timeout and falls back one by one | `packet.B4_3_packet_grades_as_the_certificate` |
| B5-1 | MAJOR | CONFIRMED | MAJOR | a missing template pin refuses; 1c's rounds must pin one template; S2's table equals S1's; the prompt's per-answer verdicts are compared with the desk's regrade (B2-3). Not re-derived: the entitled rows from frozen inputs | `packet.self_prompt_template_pin`, `plan.B5_1_rounds_pin_the_template` |
| B5-2 | MINOR | CONFIRMED | MINOR | fences must stand on their own lines; every failed POST is kept (`failed_attempts`) and counted (`http_attempts`); each reply is written as it arrives | `packet.B5_2_fences_and_attempts` |
| B5-3 | MAJOR | CONFIRMED (information) | MINOR | no code: a disclosure sentence below | — |
| B6-1 | MAJOR | PARTLY | MINOR | the reserve counted once in funding; a measured S82 tail from the manifest is used. The priors stay rounded (9.20 s) | `plan.B6_1_measured_tail_and_one_reserve` |
| B6-2 | MAJOR | PARTLY | MINOR | no-key deletion no longer loops forever. The bootstrap before the timer and the 600 s failure window remain (sentence below) | — (shell) |
| B6-3 | MAJOR | CONFIRMED | MAJOR | 1b's dev-A capacity = 10 − agent screens so far; run.sh writes "FAILED: …", never "complete", after a planner failure | `plan.B6_3_1b_capacity_from_the_cap` |
| B7-1 | MAJOR | CONFIRMED (old `apply_family.py keys` gave R0's identity for a duplicated-key text, exit 0) | MAJOR | the applier reads the text with `family.loads_strict`; the second reader refuses a duplicated key with its own hook | `p2.round2.B7_1_duplicated_key_refused` |
| B7-2 | MAJOR | CONFIRMED (old reader: 0x7f7e → 0x7f7f under 11/10, 0 bad) and the inert half is real | MAJOR | the reader tests the overflow boundary (an infinite neighbour counts as ±2^128, even). Inert declared tensors: kept allowed and published (`declared_bit_identical` in the P2 row; sentence below) | `p2.round2.B7_2_saturated_overflow_fails_the_reader` |
| B7-3 | MAJOR | CONFIRMED (old applier refused 0x008e38e3 × 9/10; the reader accepted 0x00800000) | MAJOR | `family.rne` uses the stored format's midpoint below 2^-126: at or above it, 2^-126 (even); below, refused. Both implementations now agree | `p2.round2.B7_3_minimum_normal_tie_agrees` |
| B8-1 | BLOCKER | CONFIRMED | BLOCKER | the seal is an inventory (non-empty; every pulled file listed but the four written after it; every arm with answers has its arm seal); the frozen code list is mandatory; P2 evidence must exist for every finalist that ran in a session and be the frozen finalist's (identity, effect key, bytes key, edited shard) and the candidate file's own identity; K6 must exist | `record.B8_1_missing_evidence_refused` |
| B8-2 | BLOCKER | CONFIRMED | MAJOR | each response's own seed; prompt_tokens an integer 1..bound; the served directory bound to the arm (/w/base, /w/cand/<label>); vLLM 0.33.0 and an H200 from setup/build.txt; K6 re-derived from the raw fingerprint files (base fingerprints present and equal, candidate present and different); `fingerprint_key` of an empty field is None; a changed base re-fingerprint stops the session | `record.B8_2_seeds_tokens_dir_engine_fingerprint`, `plan.B8_2_empty_fingerprint_is_none`, `plan.B8_2_base_fingerprint_change_stops` |
| B8-3 | BLOCKER | CONFIRMED | BLOCKER | X1/X2 read a replay only from a directory that is not our run (nor inside it), with REPLAY.json naming a replayer of FINALISTS.json's order and a receipt, a seal that is not ours, and its own P1, P2 (the frozen edited shard), K6, P3, P4 (declared line, any directory), engine and drift | `record.B8_3_own_run_is_not_a_replay`, `record.X1_replay_certified_words_works` |
| B8-4 | BLOCKER | CONFIRMED | BLOCKER | G0 and grader drift are integrity failures, applied before either direction, for W1, W2, X1 and X2 | `record.B8_4_integrity_before_REFUTED`, `record.grader_drift_refuses` |
| B8-5 | BLOCKER | CONFIRMED | MAJOR | G2 is decided before any word or qualifier; a failed p voids the rows of the finalist that used it (scoped by name); words and the session-3 list are derived once, afterwards | `record.B8_5_G2_voids_words_and_qualifier` |
| B8-6 | BLOCKER | CONFIRMED | MAJOR | `devstats.load_set` refuses a repeated id; the recorder reads a test set only if its sha256, ids and size equal SEALED.json's (dev.json's for MATH-500); test-1 and test-2 disjoint | `record.B8_6_repeated_or_unpinned_set_refused`, `record.ids_sha_rule_equals_draw_sets` |
| B8-7 | MAJOR | CONFIRMED | MAJOR | `record.words`: pending, undecided (with the reason), adverse and positive replays apart, with the replayer's name; both REFUTED halves named | `record.B8_7_adverse_replay_words` |
| B8-8 | MINOR | CONFIRMED | MINOR | the CLI prints each row's own looks | `record.B8_8_cli_W2_only` |

### The B1/B9 code items (from `R2-rules.md` §5, requested mid-task)

| item | done | test |
|---|---|---|
| 1. no identical-prediction tie in `devstats.pair_score` | removed | `record.pair_one_sided_adverse`, `record.B1_2_no_identical_prediction_tie` |
| 2. H, δ_worst, δ_best per comparison and grader; W-a needs δ_worst ≥ 0 (constant `WA_NEEDS_WORST`; the operator decided, 1 Dec); REFUTED's accuracy halves need δ_best < 0 | `devstats.undecided`, `record.compare`, `record.reverse_beats` | `record.B1_1_delta_worst_bars_W_a`, `record.undecided_H` |
| 3. E-b also needs R on UTF-8 bytes < 1 | done | `record.B1_8_E_b_needs_fewer_bytes` |
| 4. length validity: finish ∈ {stop, length}, integer 1..81,920, cut = 81,920, types before arithmetic; E-b, E-d and X2 each on its own set | `devstats.token_ok`, `length_reading` | `record.W2_token_check` |
| 5. X2's REFUTED halves at 1/40 | `ALPHA_X2_HALF` | `record.X2_halves_at_1_40` |
| 6. per-arm verdict and clause counts; 3 × 3 tables split by same/different prediction, H, δ_worst, δ_best on every set and the replay; the replay's R, N' and replayer | `record.arm_counts`, `transitions`, `show`, `x2` | `record.B9_1_fields` |
| 7. the winner's curse both ways | `cost.common_base_curse`: +2.3 / +2.5 / +3.0 (common base), +3.3 / +3.6 / +4.4 (independent) | `cost.py` output |
| 8. W2's label "fewer tokens, no significant loss of accuracy" | constant `W2_LABEL` (the operator decided, 1 Dec); public words "N% fewer tokens on our 1,000 test problems, …" | `record.W2_neutral_shorter_passes_W2_not_W1` |

### Round-1 items marked PARTLY CLOSED, code parts

A1-6, A1-7, A9-7 → B8-4/B8-5 (fixed). A1-8, A8-1, A8-2, A9-1 → B8-2/B8-3 (fixed; independence itself is custody, below).
A2-1 → B2-5. A2-2, A2-3, A6-6 → B2-4 (fixed but continuation; the transport retry in Stage 3's pinned client is not
ours to edit). A2-4 → B2-2/B2-3. A3-2 → residual (below). A3-5 → no code (ciphertext size is coarse, disclosed). A3-6,
A3-7, A8-4 → B3-2/B8-1. A4-1 → B4-1. A4-2 → B4-2. A4-4 → kept by rule (a trailing unboxed retraction is not read).
A4-5 → B4-3. A5-5, A7-1 → B2-1. A5-6 → B5-2. A5-7 → B5-1 (partly). A6-1, A6-3 → B6-1/B6-3. A6-4 → B6-2. A6-5 →
operational. A7-2 → B7-3. A7-4 → B8-2. A7-5 → B7-1. A9-3 → B8-1. (A4-3, the full-width digit, is OPEN by the desk's
choice and stays disclosed; the drift rule catches it, now as an integrity failure.)

## Proposed PREREG sentences

1. **Rounding (B7-3).** "One exact rounding in the stored format's own arithmetic (IEEE binary, subnormals included,
   ties to even). A result that is not a finite normal number or zero is refused, never clamped: at the top a value at
   or past the midpoint above the largest finite number; at the bottom a value below the midpoint between the greatest
   subnormal and 2^−126 (a value at or above that midpoint rounds to 2^−126 and is admitted). A zero result is +0."
2. **Inert terms (B7-2).** "A declared tensor that its own rounding leaves bit-identical is allowed; P2's record lists it
   (declared_bit_identical). 'Exactly the declared tensors differ' means that no undeclared tensor differs. Duplicates
   are decided by the bytes key, which covers only the tensors that change."
3. **Continuation (B2-4, B2-5).** Replace "A finalist whose arm never started runs in a later session against the same
   base arm" with: "Each test set's base runs once, first, in its session. A session whose set already has a started
   finalist arm is refused; a qualified finalist whose arm never started is REFUSED on resources and named. The
   manifest's started list is written by the desk from every pulled run of the stage."
4. **Session 3's order (B2-5).** "In session 3 each arm runs test-2 to its end, then MATH-500; the projection counts one
   tail per set. Who runs in session 3 is decided by test-1's evidence alone; session 3 can void a row, never the list."
5. **Unlocks (B3-1, B3-3).** "draw_sets.py opens test-1 only when FINALISTS.json and its OpenTimestamps proof are on
   origin/main, and test-2 only when the test-1 record of that FINALISTS.json is on origin/main; it checks these and the
   redraw before writing anything, and writes nothing on a refusal. Each unlock writes `<set>-prompts.jsonl` and
   `<set>-unlock.json` (the sha256 of every file published at that unlock). The passphrase holder's restraint is custody,
   not code."
6. **Pod inventory (B3-2).** "A manifest names only its kind's sets — dev-A and dev-B for sessions 1a–1c,
   `test-1-gen.jsonl` for 2, `test-2-gen.jsonl` and `math500-423-gen.jsonl` for 3 — and only candidate files, dev
   responses (dev sessions) and its pin files; setup.sh checks this before any fetch, and the init checks every set's
   sha256 against dev.json or SEALED.json. No dev session's manifest is accepted once FINALISTS.json exists."
7. **Funding (B6-1).** "The funding check counts the 900 s reserve once (the deadline holds it back) and uses 1b's
   measured S82 bulk and tail as measured."
8. **1b (B6-3).** "Session 1b screens round 2's candidates and every 1a candidate that did not start, up to the agent
   arm's 10 in all."
9. **The bootstrap and failures (B6-2).** Replace "A setup or fetch failure deletes the pod at once" with: "A setup or
   fetch failure leaves 600 s for one desk pull, then the pod deletes itself. The start command's own fetch of run.sh,
   before the timer exists, is covered only by the desk's deletion at DEADLINE + 900 s."
10. **K6, the base (B8-2).** "A base re-fingerprint that differs from the base's own stops the session; every row of that
    session is REFUSED (K6). K6 is read from the raw fingerprint files."
11. **The replay (B8-3).** "A replay counts only as its own directory holding REPLAY.json (a replayer named in
    FINALISTS.json's order and their receipt), its own seal, P1 and P2 records, fingerprints and serve lines; a copy of
    our run is refused. That a delivered replay is not our run re-sealed rests on the replayer's receipt, not on code."
12. **Sets (B8-6).** "The recorder reads a test set only if its sha256, ids and size equal SEALED.json's (dev.json's for
    MATH-500) and its ids are distinct."
13. **F and R5 (B4-1, B4-3).** "F needs the answer rule's closed braced box (the last `\boxed` after the first `</think>`
    followed by `{` whose `}` closes). R5's 10 s covers grade3 and every clause of the rule."
14. **R4 (B4-2).** "R4: the prediction holds `\sqrt`, an unbraced digit, then another digit with nothing between them but
    whitespace, `~ ; : ! '`, braces, a backslash and a non-letter, or a control word other than `\cdot`, `\times`,
    `\div`, `\pm`, `\mp`."
15. **Self arm's access (B5-3).** "The self proposer's table shows Python-floor changes and mean lengths; the efficiency
    rule's adverse δ and exact ratio of sums are not in it, while the agents can compute them from their packets. The
    arms are not equal in access to W2's criterion, so arm attribution for W2 is descriptive."
16. **Plaintext in memory (A3-2).** "Decrypting into memory writes no file; it does not keep plaintext out of swap,
    crash dumps or process snapshots."

## Not fixed (and why)

- **Closed in the closing pass (1 Dec):** the S2 mismatch rule and the efficiency pick's integrity (B2-3, B5-1, A5-7).
  Still open: re-deriving the self table's entitled rows from frozen inputs (B5-1).
- **Continuation sessions (B2-4, B2-5).** Not supported (sentence 3).
- **Stage 3's client retries (A2-3).** `client.py` is pinned and unchanged; its transport retry has no idempotent receipt.
- **Custody.** A copy of our run re-sealed under a replayer's name, an operator who opens a package early, a count
  forged together with its text (B1-8), the bootstrap fetch before the timer (B6-2), swap (A3-2): code cannot close
  these; the sentences above state them.
- **Priors.** `plan.PRIOR` stays at the rounded 9.20 s/answer (cost.py's unrounded 9.2027 s); the funded margin at five
  arms is the 7 s Astra computed, before the reserve correction (now 907 s).

## Files changed

`instruments/weight-edits/`: answer_rule.py, answer_rule.js, devstats.py, record.py, plan.py, packet.py, self_propose.py,
draw_sets.py, family.py, apply_family.py, verify_family_torch.py, cost.py, run.sh, setup.sh, selftest.py.
`corpus/weight-edits/`: dev.json (adds math500's gen_file and its sha256; the script's sha256), math500-423-gen.jsonl (new;
id, problem, seed), CODE.sha256 (regenerated last). dev-A, dev-B and math500-423 are byte-identical.

## Closing pass (1 Dec, after the operator's decisions)

`WA_NEEDS_WORST = True` and `W2_LABEL = "fewer tokens, no significant loss of accuracy"` confirmed in record.py (checked: `record.operator_decisions_on`). The 16 sentences are written into PREREG-draft.md at their places, with the S2 check, the efficiency pick's integrity condition and Stage 3's client retry limit; RED-TEAM-ANSWERS.md holds one row per B2–B8 finding. The self-proposer template is untouched.

After the closing pass: `selftest.py all --slow` passes, 150 checks; both answer-rule self-tests 36 cases, 0 failures;
CODE.sha256 (33 files, regenerated last) sha256 `899da25c5e1c7489acd2b6c0eb16262d7cd629a88ce6518b70db620261f794a0`;
the self-proposer template's sha256 `41a05dea9c5b34e0eb7b7b38c27d4dacfdf9b2ce9066a8d7519f2133003ed611` (unchanged; the file
`self-proposer-prompt.md` is byte-identical, 5279d6f2…d51).
