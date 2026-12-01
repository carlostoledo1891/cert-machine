# Answers to the red-team of the weight-edits rules

Written 2026-12-01 ~18:00 UTC by the desk. The report: GPT-6.2 Astra, 1 Dec 2026, 60 findings
(`astra-redteam/work/REPORT.md`). Each finding was checked by a Claude verifier for the desk against the files and
lines it quotes, with its arithmetic re-done (`astra-redteam/desk/V1-areas-1-2.md`, `V2-areas-3-4-7-8.md`,
`V3-areas-5-6-9.md`). All quoted lines exist and say what the report says. The rules after the changes are
`PREREG-draft.md`; the version before them is `PREREG-draft-v1-before-redteam.md`. Code changes that wait for the code's
owner are in `PENDING-CODE-CHANGES.md`.

Severity scale used by the desk: BLOCKER, a false "works", a test leak or a hidden look is possible; MAJOR, the rules
can be argued over after a result; then MINOR and NIT.

| | BLOCKER | MAJOR | MINOR | NIT | total |
|---|---|---|---|---|---|
| Astra's severity | 19 | 33 | 5 | 3 | 60 |
| the desk's severity | 6 | 14 | 26 | 14 | 60 |

Desk verdicts: 32 CONFIRMED, 27 PARTLY, 1 NOT CONFIRMED (A1-10). Every CONFIRMED or PARTLY finding changed the rules,
the design or the pending code at the desk's severity. A1-10 changed one explanatory sentence.

"Where": PREREG = `PREREG-draft.md` (section named), README = `instruments/weight-edits/README.md`, PENDING =
`PENDING-CODE-CHANGES.md`.

## One row per finding

| id | Astra | desk verdict | desk | what changed | where |
|---|---|---|---|---|---|
| A1-1 | MAJOR | CONFIRMED (arithmetic) | MINOR | +2.0 is stated as a floor on the observed gain, not a bound on the true one. "+3.2" corrected to +3.4 (n_up ≥ 117 at k = 200) | PREREG, notes on the bar ("The margin") |
| A1-2 | BLOCKER | PARTLY | MAJOR | W-b renamed "the gain is not only the base's cut-offs". The sentence "a termination effect cannot pass W-b on its own" is removed. F is stated to be chosen after the edit acts, and W-b to identify no mechanism | PREREG, W-b row; "What W-b shows"; S32 section |
| A1-3 | BLOCKER | CONFIRMED | BLOCKER | Four uniform readings replaced by one reading per grader, for W1 and W2 alike: a pair where both arms' answers are REFUSED ties; a pair where only one is REFUSED is adverse (the edit's REFUSED wrong, the base's REFUSED right); identical extracted predictions tie. Floor and ceiling are COMPUTED only. REFUTED uses the reverse assignment with the same ties. The power line states the cost at the card's settings (b' = 1.2 to 4.5 points) | PREREG, the bar (opening; W1 and X1 rows); first list ("One answer per problem") |
| A1-4 | BLOCKER | CONFIRMED | BLOCKER | W-c2 is a harm test: it fails iff the base beats the edit on MATH-500 with exact one-sided p < 0.05. The Clopper–Pearson bound and the −2.0 margin are gone. A "cannot establish" line says MATH-500 is a check for harm, not a bound | PREREG, W-c2 row; "Why MATH-500"; first list |
| A1-5 | MAJOR | PARTLY | MINOR | Covered by A1-4: the absolute margin is gone; both arms' counts are COMPUTED | PREREG, W-c2 row |
| A1-6 | MAJOR | PARTLY | MINOR | Drift defined: the two graders' three-valued verdicts differ on more than 1% of one arm's answers on one set | PREREG, W-d row; G1 row |
| A1-7 | MAJOR | PARTLY | MINOR | W1's REFUTED cell says what it states (the base is better on test-1 at S82), its error over 4 finalists (≤ 0.05) and its reading (reverse adverse). An integrity failure is never read as REFUTED | PREREG, verdict rows; failure table |
| A1-8 | MAJOR | PARTLY | MINOR | "Replayed" defined: it checks our run, not chance. Their δ and ours are published side by side | PREREG, "Words in public" |
| A1-9 | BLOCKER | CONFIRMED | MAJOR | "The tests together" rewritten: a conjunction's false-pass rate is at most the largest level among its inferential parts. The Bonferroni statement covers the test-1 claims. W-c1 and W-c2 can only remove passes | PREREG, notes on the bar |
| A1-10 | MAJOR | NOT CONFIRMED | NIT | No rule change. One sentence added: problems are the units, and p covers that sampling, not a fault in one arm's run | PREREG, notes on the bar ("What the exact p covers") |
| A2-1 | MAJOR | CONFIRMED | MINOR | Session 3 defined: every finalist that passed W-a, W-b and W-d on test-1, in FINALISTS.json's order, test-2 then MATH-500. None is left out for cost | PREREG, the freeze |
| A2-2 | BLOCKER | PARTLY | MINOR | Session 2's order is fixed in FINALISTS.json (the rule of A6-6; see "Conflicts") | PREREG, the freeze; arm order |
| A2-3 | BLOCKER | PARTLY | MAJOR | "Once means once": no test arm is re-run; a finalist whose arm started and did not finish is REFUSED on resources for good; the base's arm may be re-run only before any finalist's arm on that set; an arm is complete only if its ids are exactly the set's, each once | PREREG, notes on the bar |
| A2-4 | MAJOR | PARTLY | MINOR | Ties in δ broken by screening order (round, then slot). δ_F is 0 on an empty F. The base's dev-B answers are stated to be public from session 1a | PREREG, confirmation (both arms); "What W-b shows"; first list (dev) |
| A2-5 | BLOCKER | CONFIRMED | BLOCKER | Once test-1 is unlocked, no amendment may change the bar, the levels, the readings, the finalists, the sets or the order of the looks; only a cost ceiling may change. A further stage draws new sealed sets, has its own error budget, is never pooled, and every public sentence about it says how many stages ran before it | PREREG, opening paragraph; agent arm ("The cap") |
| A3-1 | BLOCKER | CONFIRMED | MAJOR | Two packages, two passphrases. Each unlock decrypts one package | PREREG, Sealing; README, sealed sets; PENDING (draw, unlock) |
| A3-2 | BLOCKER | CONFIRMED | BLOCKER | No plaintext file of a test set or a salt is ever written: tar in memory, piped to openssl; the check decrypts into a pipe. No agent session is open during the draw. A failure deletes the ciphertexts and commits nothing | PREREG, Sealing; README; PENDING (draw_sets.py) |
| A3-3 | BLOCKER | PARTLY | NIT | "Proves each set is the committed random draw" replaced: it proves the draw from the committed salt; that the salt was the first one drawn rests on the order (drawn and committed before any candidate exists) | PREREG, Sealing |
| A3-4 | BLOCKER | PARTLY | MINOR | Passphrase rule: at least 7 EFF large-wordlist words (≥ 90 bits), one per package, used for nothing else, never typed into an agent session | PREREG, Sealing; README |
| A3-5 | BLOCKER | PARTLY | NIT | SEALED.json holds hashes and counts only; each class mix is published at its unlock. test-2 is described as uniform over the pool minus draw-490, dev and test-1 | PREREG, sets table, W-c1 row, Sealing; PENDING (draw_sets.py) |
| A3-6 | BLOCKER | CONFIRMED | MAJOR | FINALISTS.json records the hash of CODE.sha256. The pod checks every fetched file against it and stops on a difference; the code's address is not overridable. The SEAL row includes the check | PREREG, SEAL row; the freeze; Independence; README, runner; PENDING (run.sh, setup.sh) |
| A3-7 | MAJOR | PARTLY | NIT | The proposers' read list is exclusive, and names MATH-500 problems, answers and records as excluded | PREREG, agent arm; README |
| A4-1 | BLOCKER | CONFIRMED | MINOR | The lane's answer rule, R2 and R3: a braceless or nested last box is REFUSED. The extraction is stated as it works. 0 of 14,750 recorded responses are affected | PREREG, W-d row; "The answer rule" |
| A4-2 | BLOCKER | CONFIRMED | MINOR | R4: `\sqrt` followed by two or more unbraced digits is REFUSED. The `\sqrt{0}` and `2+0i` misses and the two-sided degree sign are stated limits | PREREG, "The answer rule"; first list (graders) |
| A4-3 | MINOR | CONFIRMED | NIT | No code change. The JavaScript `;` deletion and the Unicode-digit difference are named in the gaps | PREREG, first list (graders) |
| A4-4 | BLOCKER | CONFIRMED | MINOR | R1: when the two readings differ, REFUSED. An unboxed retraction is a stated limit | PREREG, "The answer rule"; first list |
| A4-5 | MAJOR | CONFIRMED, extended | MAJOR | R5: an exception or more than 10 s of grading is REFUSED. The Python and node versions are recorded, and the desk grades with one named Python | PREREG, "The answer rule"; Records; PENDING (recorder) |
| A5-1 | MINOR | PARTLY | NIT | The template is kept. One gaps sentence: its wording is one fixed choice whose effect is not measured | PREREG, first list (self arm) |
| A5-2 | MAJOR | PARTLY | MINOR | `family.py describe` prints a per-term grammar instead of the two-term skeleton; alphabetical order kept | PENDING (family.py); PREREG, self arm ("What it sees") |
| A5-3 | MAJOR | PARTLY (sharper) | MAJOR | Excerpts: only grade3 WRONG answers, in the dev draw's key order, not id order; grade3's reason printed. The claim "nothing is said about lengths" corrected | PREREG, self arm; README, step 2; PENDING (prompt file) |
| A5-4 | MAJOR | PARTLY | MINOR | "No worked example" withdrawn: the screened edits in the table are the only worked examples, and every proposer sees them. 1a's queue fixed: the base, R0, then round 1 in slot order | PREREG, self arm; arm order; PENDING (prompt file) |
| A5-5 | MAJOR | PARTLY | MINOR | Agent round 2's proposals are committed before session 1c. A self proposal equal to any committed agent-arm proposal, screened or not, is a duplicate. One rule in all three files | PREREG, two arms; cost bullets; self admission; README; PENDING (prompt file) |
| A5-6 | MAJOR | PARTLY | MINOR | The rules' parser line replaced by the template's output contract (the last fenced json block). Each round records its funnel counts | PREREG, Admission; README; PENDING (prompt file) |
| A5-7 | MAJOR | PARTLY | MINOR | A rule for a packet mismatch: S2's candidates stay screened but cannot be the self arm's dev-B candidate | PREREG, self arm rounds; README, step 4 |
| A6-1 | MAJOR | CONFIRMED | MINOR | The S82 rate and tail come from 1b's calibration, measured separately. The 1.10 factor is stated to have no derivation | PREREG, throughput; cost bullets; PENDING (cost.py) |
| A6-2 | MAJOR | PARTLY | NIT | "Bounded by a lone sequence's speed" becomes "estimated at 45 tokens/s per sequence (measured 50–59 with 7–11 in flight)" | PREREG, cost table; README; PENDING (cost.py) |
| A6-3 | MAJOR | CONFIRMED | MINOR | Session 2 is always re-costed (no 25% trigger), and its ceiling is stated by a dated amendment before the create. A candidate spilled into 1b raises 1b's ceiling by US$3.30 | PREREG, cost bullets |
| A6-4 | MAJOR | CONFIRMED | MINOR | The pod arms its deadline and self-delete first, from its environment alone. No branch waits forever; a failure deletes the pod at once | PREREG, stop rules; README, runner; PENDING (run.sh) |
| A6-5 | MAJOR | PARTLY | MINOR | The create check counts every other live pod's remaining ceiling. The desk reads the balance at every pull | PREREG, GPU and price; stop rules; README |
| A6-6 | MAJOR | CONFIRMED | MAJOR | Session 2's queue is fixed at the freeze; the session is created only when every arm is funded; once a test arm has started, the operator's word does not stop it. The same for session 3 | PREREG, the freeze; arm order; stop list |
| A6-7 | NIT | CONFIRMED | NIT | 16,953 s, from unrounded parts | README |
| A6-8 | MAJOR | PARTLY | MINOR | The totals are stated as sums of the ceilings, with what they exclude. Every pod's billed charge goes into `spend.json`; spending past the totals needs the operator's word | PREREG, cost bullets; Records |
| A7-1 | BLOCKER | CONFIRMED, extended | MAJOR | Duplicates are decided by the effect key and the patched shard 11's sha256. A shard equal to the base's is a no-op, REFUSED before any server. The identity is unchanged (R0 `11b6c22f…b075`, effect key `3fd956ad…e8bf`) | PREREG, F0 ("Identity and duplicates"), two arms, P2; README; PENDING (family.py) |
| A7-2 | MAJOR | CONFIRMED | NIT | The rounding sentence states the range test on the rounded value and the +0 rule. P2's second reader applies the same +0 rule | PREREG, F0, P2; PENDING (family.py) |
| A7-3 | MAJOR | PARTLY | MINOR | Every F0 target has a file-and-line reading in vLLM v0.33.0 (`QK-NORM-READ.md`: q_norm and k_norm in the fused QK-norm-RoPE kernel; input_layernorm, post_attention_layernorm and the final norm as `GemmaRMSNorm`; `linear_attn.norm` as `RMSNormGated`), so every F0 target is admissible and no code gates a target on a reading. The in-place patch path is dropped | PREREG, F0; README |
| A7-4 | MAJOR | PARTLY | MINOR | K6 restated: `logprobs` only; it shows that a different model was served. Results are certified on the reload path only. The timestamp sub-claim is not confirmed (the recorder compares `logprobs` only) | PREREG, K6; F0; README |
| A7-5 | MINOR | CONFIRMED, extended | MINOR | Type checks for op, group and target; a whitelist for the value syntax (it also closes the `1e999999999` hang); duplicate keys refused; any exception becomes REFUSED; three planted refusals | PENDING (family.py); PREREG, F0 ("Admission is total") |
| A8-1 | MAJOR | CONFIRMED | MAJOR | The replayer order is fixed in FINALISTS.json; 30 days each; the first complete run decides; runs started are stated and every run delivered is published; an author replay is labelled as one | PREREG, Independence; the freeze; "Words in public" |
| A8-2 | MAJOR | CONFIRMED | MAJOR | X1 counts only if the delivered record passes P1–P4, K6 and one response per id; the replayer sends the published `prompts.jsonl` | PREREG, under the verdict rows |
| A8-3 | BLOCKER | CONFIRMED | BLOCKER (closed by stating it) | "Custody is ours" in the gaps. RunPod's pod and billing list for the lane's window is published. Records are pushed whatever they say; the operator's word governs announcements only | PREREG, first list; opening; Sealing; Independence; Records |
| A8-4 | MAJOR | PARTLY | NIT | A test session's generation file carries id, problem and seed only | PREREG, P3; README, unlock |
| A9-1 | BLOCKER | CONFIRMED (and P4 was not gated in the inherited recorder) | BLOCKER | P3 and P4 check declared values (the re-render, the seeds, prompt tokens at most the prompt's byte count, the sampling dict, the engine line), not only equality across arms. P4 gates the W and X rows. No fallback serve line. `prompts.jsonl` published at each unlock | PREREG, S82, P3, P4, failure table; README; PENDING (recorder, run.sh) |
| A9-2 | MAJOR | CONFIRMED | MAJOR | E5 before every draw, on the pool and MATH-500: a rendered prompt over 2,048 UTF-8 bytes is excluded (an upper bound on its tokens under the pinned byte-level BPE tokenizer; desk decision, 1 Dec: stricter than a token count, no tokenizer on the desk; it removes 29 pool rows and 0 MATH-500 rows). S82 `--max-model-len 83968`. max_tokens never changed per request (`plan.py assert-sampling` before any client) | PREREG, sets, S82; README; `draw_sets.py`, `plan.py`, `run.sh` |
| A9-3 | MAJOR | CONFIRMED | MAJOR | The seal is the last write; writers are waited on by PID; a seal mismatch is never repaired after values are seen, and Stage 3's S3-A3 prefix rule is not inherited | PREREG, SEAL row; README, runner; PENDING (run.sh) |
| A9-4 | MAJOR | PARTLY | MINOR | The contamination line rewritten: rephrased near-duplicates remain, and an edit can change recall of memorised material | PREREG, first list |
| A9-5 | MINOR | PARTLY | NIT | "The base's own best settings" becomes "the model card's recommended settings, held fixed"; "conservative for the edit" removed. "88%" is correct as worded | PREREG, first list |
| A9-6 | MINOR | CONFIRMED | NIT | The power numbers are labelled "W-a alone, normal approximation" | PREREG, first list; PENDING (cost.py) |
| A9-7 | MAJOR | CONFIRMED | MAJOR | One table of what each integrity failure voids, P4 included. An integrity failure is never read as REFUTED | PREREG, integrity rows; PENDING (recorder) |
| A9-8 | NIT | CONFIRMED | NIT | "Mon 1 Dec" becomes "Tue 1 Dec" | PENDING (prompt file) |
| A9-9 | NIT | CONFIRMED | NIT | The pinned `stats3.js` is left unchanged. The recorder states the flat input at its call and self-tests G2 on one known case | PREREG, G2 row; PENDING (recorder) |

## The BLOCKER and MAJOR findings, by the desk's severity

### BLOCKER

**A1-3, REFUSED answers can carry a gain.** Both graders reproduce the counterexample: an edit that changes no answer's
truth passes W-a and W-b under all four uniform readings, because REFUSED answers move between arms in opposite
directions. The bar now decides under one reading per grader, for W1 and W2 alike (the operator's decision, 1 Dec): a
pair where both arms' answers are REFUSED is a tie, whatever the predictions; a pair where only one arm's answer is
REFUSED is adverse (the edit's REFUSED wrong, the base's REFUSED right; reversed for REFUTED); a pair where both arms
extracted the same prediction ties, because its truth is the same in both arms. It still closes A1-3: no gain can come
from a REFUSED answer, since an edit's REFUSED is never counted right. In the counterexample, every pair (base REFUSED
against edit right, base wrong against edit REFUSED) becomes a tie, so it shows no gain at all. Every pair's difference
is still at most its value under any uniform reading, so a pass implies a pass under all four. Why the both-REFUSED tie:
at the card's settings 8.2% of the base's answers are REFUSED (Stage 3 arm C, 40 of 490, mostly multi-part answers,
units and forms the graders do not decide), and the fully adverse reading charged an edit that changes nothing 3.3 to
6.7 points for answers neither grader decides; with the tie the charge is 1.2 to 4.5 points (the twin's share of
both-REFUSED pairs is unmeasured at these settings; session 1a measures it). A pair with no decided answer is read as no
evidence either way, and the record counts these pairs. The cost, measured on Stage 3's record (paper settings, base
against the paper's edit, 490 pairs): floor +3.47 points (p = 0.032), ceiling +5.31, the fully adverse reading +1.84
(p = 0.18), this reading +2.86 (44 up, 30 down, p = 0.065; 17 both-REFUSED pairs tied). The rules' power line states it.

**A1-4, W-c2 did not cover what it claimed.** At a true loss of 2.1 points with no wins, the draft's "95% lower bound"
cleared −2.0 with probability 0.4699 (exact). The same rule failed 45–68% of edits with no effect at 5–10% discordance.
A valid bound at −2.0 has no power at n = 423. W-c2 is now a harm test with the exact sign test already used for G2: it
fails a finalist when the base beats the edit at p < 0.05. A neutral edit passes it about 96% of the time when no
answer on MATH-500 is undecided, and 87–89% (b' = 1.2) to 26–37% (b' = 4.5) with the undecided cost of the bar's reading;
MATH-500's REFUSED share at S82 is unmeasured (`cost.py --exact`). A real 3-point
loss with 7% discordance passes it about 28% of the time, and the rules now say so.

**A2-5, amendments after an unlock.** The amendment sentence allowed any change committed before the look it changes,
including after test-1's results. After test-1 is unlocked, only a session's cost ceiling may change now. A later stage
needs new sealed sets and its own error budget, and is never pooled with this one.

**A3-2, the disk guarantee was false by construction.** The design wrote each test set and salt to a temporary folder
before encrypting them, as the δ₃ reference does. Any same-user process could read them during that window. The draw
now tars each package in memory and pipes it to openssl, and the check decrypts into a pipe, so no plaintext file
exists at any point. The draw runs with no agent session open.

**A8-3, custody.** The operator draws the sets, holds the passphrases, approves the pods and runs the desk. No rule can
exclude a hidden look or an unrecorded pod short of a third-party custodian. The rules now state this as a gap, publish
RunPod's own pod and billing list for the lane's window, and separate the operator's word on announcements from the
records, which are pushed whatever they say.

**A9-1, equal but wrong settings.** P3 and P4 compared arms with each other only, and the inherited Stage 3 recorder
left P4 out of the verdict gate. A copy-paste slip shared by every arm (32,768 tokens in a test arm, or the runner's
fallback serve line) would have passed both. The recorder now holds the declared S82 and S32 settings and engine lines as
constants and checks each arm against them; P4 gates the W and X rows; the runner has no fallback line; the rendered
prompts are published at each unlock and the replayer sends exactly those strings.

### MAJOR

**A1-2, W-b's meaning.** F is defined after the edit acts, so an edit that fails to finish exactly where it would have
been wrong looks better on F. Astra's example is correct. It does not give a false "works": the lane's claim is
accuracy as delivered at S82, and in the example the edit does deliver more right answers. The fault was the sentence
that W-b excludes a termination effect. W-b is now stated to rule out one case only.

**A1-9, the familywise sentence.** A conjunction's false-pass rate is bounded by the largest level among its
inferential parts. With W-c2 as drafted (a bound at 0.05, wrong up to 47% of the time) the sentence was false. With W-c2
a harm test and W-c1 a re-test of W-a's own claim, both only remove passes, and the sentence now says what it covers.

**A2-3, re-running a partial arm.** Stage 3's "no arm is re-run" was not carried over. It is now, with the
completeness check on the exact id set. A transport retry inside the client is not a look: the client records a
response only on success, so a failed attempt's text is never seen.

**A3-1, one ciphertext for both tests.** The first unlock would have put test-2 in plaintext. Two packages with two
passphrases close it. No path to a false pass existed, since every selection precedes the freeze, which is why the desk
rates it MAJOR.

**A3-6, the pod's code.** `CODE_URL` could be overridden, and nothing compared the pod's `code.sha256` with a pinned
list. FINALISTS.json now records the hash of the code list, the pod checks every file against it and stops on a
difference, and the SEAL row includes the check.

**A4-5, grading with no declared verdict.** Four zero-denominator forms raise in both graders; a 19-digit prime radicand
runs past 30 s in both; a boxed integer of more than 4,300 digits is WRONG under Python 3.9.6 and raises under 3.14. The
exposure on the 14,750 recorded responses is 0, but the verdict was undeclared. R5 makes it REFUSED, and the record
names the interpreters.

**A5-3, which failures the self-proposer sees.** The pool is ordered in source blocks. On Stage 3's arm C, accuracy by
pool fifth is 0.75 / 0.79 / 0.71 / 0.39 / 0.89, and about 40% of the excerpts fit the prompt. Truncating in id order
would have dropped every failure from the hardest block. The excerpts are now ordered by the draw key, which keeps them
in proportion. The qualifying rule now matches grade3 (WRONG only), and grade3's "empty \boxed{}" reason has a label.

**A6-6, which finalist loses its look.** Session 2's queue was unordered, and its time margin is about 10%. The
operator's word could also stop it after early test answers had been pulled. The queue is now fixed at the freeze, the
session is created only when every arm is funded, and the operator's word cannot stop it once a test arm has started.

**A7-1, one checkpoint, several identities.** `dt_shift +1/2` as ALL, H1+H2, Q1–Q4 or H1+Q3+Q4 expands to the same 48
tensors with four identities; `gain_scale q_norm` on Q1 equals L3+L7+L11+L15. Duplicates are now decided by the effect
key and the patched shard's sha256, and a shard equal to the base's is a refused no-op. The spec identity is kept as a
label, so R0's identity is unchanged.

**A8-1, an author replay.** No deadline, no rule for several attempts and no order were set. The order, a 30-day window,
"the first complete run decides" and the disclosure of runs started are now fixed in FINALISTS.json before test-1 is
unlocked.

**A8-2, a replay record we cannot check.** X1 now counts only if the delivered record passes our P1–P4 and K6 and has
one response per test-1 id.

**A9-2, the prompt room at S82.** `--max-model-len 82944` left 1,024 tokens for the prompt. In draw-490 vLLM counted up
to 838 prompt tokens, and 39 eligible pool problems are long enough to exceed 1,024 at the densest measured rate. One
such problem would have made a whole 1,000-problem arm incomplete. E5 removes every prompt that could exceed 2,048
tokens before every draw: with no tokenizer on the desk it excludes a rendered prompt over 2,048 UTF-8 bytes, which
bounds its tokens under the byte-level BPE tokenizer (desk decision, 1 Dec; 29 pool rows, 0 MATH-500 rows). S82 now
leaves 2,048 tokens, as S32 does. P3's prompt-token check is the same bound: each response's prompt_tokens is at most its
prompt's byte count.

**A9-3, the seal and the S3-A3 precedent.** Stage 3's runner appended log lines after writing its seal, polled a
background writer, and Stage 3's recorder changed an acceptance rule after values were seen. The seal is now the last
write, writers are waited on by PID, and a mismatch makes the rows that need the file REFUSED, never repaired.

**A9-7, which rows a failure voids.** The draft said "as Stage 3" and named no mapping for G1, G2, P3, P4 or the seal.
One table now gives the effect of each failure, and the recorder uses it for the rows and the page alike.

## Proposed and not adopted

- A1-1: a re-planned margin test of +2.0. The floor stays a floor on the observed gain, and the rules say so.
- A1-2: an edit-independent item subset with a separate content scorer. It is a new instrument; the lane claims
  accuracy as delivered.
- A1-3: blinded adjudication of REFUSED answers. It would make a person the judge.
- A1-4: a valid Clopper–Pearson bound on MATH-500 (the desk's fix (a)). At −2.0 it has no power at n = 423; it becomes
  usable only near −5 points.
- A3-3: mixing a later public-randomness beacon into the salts. The draw precedes every candidate, which is what the
  claim needs.
- A5-1: third-person or several balanced wordings of the self prompt. The first person is the arm's premise; several
  wordings would be several arbitrary choices.
- A5-2 and A5-4: seeded rotations of the move order and of the table's rows. A fixed rule is as reproducible.
- A6-6: balanced or interleaved blocks across finalists. Full funding before the create and a fixed order do it.
- A8-2: funding disclosures, signatures and a conflicts registry for the replayer. The integrity checks bind the record.
- A8-3: running X1 on test-2 instead of test-1. Optional in the desk's verification; X1 stays on test-1.

## Round 2 (1 Dec, 19:08–19:28 UTC)

Astra's second reading: `astra-redteam/work/REPORT-2.md` (40 new findings; of round 1, 17 CLOSED, 40 PARTLY CLOSED,
3 OPEN). The rules and statistics rows below were verified in `astra-redteam/desk/R2-rules.md`, with Stage 3's record
re-read and every number re-derived with `python3 -I -B`. Severity scale as in round 1.

| id | Astra | desk verdict | desk | what changed | where |
|---|---|---|---|---|---|
| B1-1 | BLOCKER | CONFIRMED | BLOCKER | The both-REFUSED tie stays (the operator's rule). Added the undecided bound: H = both-REFUSED pairs whose predictions differ or carry a clause; δ_worst = δ − H/n, δ_best = δ_rev + H/n, COMPUTED on every comparison. W-a also needs δ_worst ≥ 0 under both graders; the accuracy halves of W1's and W2's REFUTED need δ_best < 0. Stage 3: H = 5 of 490 (base against the paper's edit), 11–12 across settings; a passing W-a already needs up − down ≥ 20 (34 at k = 200), so the cap binds only above H = 2.0–3.4% of the set. The planted 20 gains / 40 hidden losses gives δ_worst = −2.0 and fails | PREREG, the bar ("The undecided bound"), W-a row, W1 and W2 REFUTED cells; first list ("Undecided answers") |
| B1-2 | BLOCKER | CONFIRMED | BLOCKER | The identical-prediction tie (the desk's, round 1) is removed: grade3's verdict is a function of the prediction and the gold, so identical predictions differ in verdict only under a clause R1–R4, where the prediction is not the answer. On Stage 3's 2,940 pair-gradings it acted on 0 pairs. The code line is in R2-code-fixes | PREREG, the bar (opening); W2 opening |
| B1-3 | MAJOR | CONFIRMED | MINOR | b' is stated as the floor-minus-adverse gap, exactly the share of base-only REFUSED pairs (A → B: 2.86 + 3/490 = 3.47 points, the recorded floor); the 1.2–4.5 points is a model with an assumed concordance, not a penalty on true accuracy | PREREG, first list ("One answer per problem", "Undecided answers") |
| B1-4 | BLOCKER | CONFIRMED | MAJOR | E-b's 0.01 is named as the sign test's (null: shorter on at most half the untied problems); R ≤ 0.90 carries no error rate. Arithmetic exact (0.85495, 0.72725). New note: a tail both draws miss with probability ≥ 1% adds at most 189 tokens per answer (1.4% of Stage 3 arm C's mean). Words: "N% fewer tokens on our 1,000 test problems", N what test-1 showed; REFUTED "longer than the base on more problems than shorter" | PREREG, "The tests together"; notes on W2 ("What the floor does not bound"); words for W2 |
| B1-5 | MAJOR | CONFIRMED | MAJOR | 4 losses and 0 wins on each set pass all three checks (p = 1/16). The row label and every public sentence say "fewer tokens, no significant loss of accuracy"; "as accurate" remains only as the operator's name for the goal, in quotes; both arms' up and down counts on every set are COMPUTED | PREREG, first list; W2 heading, opening, verdict row, COMPUTED list, words |
| B1-6 | MAJOR | PARTLY (rule half here) | MINOR | A response counts for length only with finish `stop` or `length`, an integer count 1–81,920, a cut at exactly 81,920; one failure makes the arm incomplete for every length row on that set. A stop at exactly 81,920 against a cut is a tie. Type checks: code | PREREG, W2 ("Length"), E-c row |
| B1-7 | MAJOR | CONFIRMED | MINOR | X2's REFUTED halves at 0.025 each (row ≤ 0.05). X2 checks the direction, not N; the replay's R, counts and p, and its own N', are published beside ours | PREREG, X2 row; words for W2 |
| B1-8 | BLOCKER | PARTLY | MAJOR | E-b also needs R on UTF-8 bytes < 1: the saving must show in the text the record holds. Stage 3: bytes per token moved 0.4–3.2% between arms (A → B: R 0.985 tokens, 1.017 bytes). The planted equal-text record fails. A forged count with a forged text is custody, stated; the replay re-measures both | PREREG, E-b and E-c rows; notes on W2 ("Why bytes too") |
| B9-1 | MAJOR | CONFIRMED | MINOR | The test record holds per-arm verdict and clause counts, and per comparison and grader the 3 × 3 verdict table with both-REFUSED split by same and different prediction, H, δ_worst and δ_best, on every set and replay | PREREG, Records |
| B9-2 | MINOR | CONFIRMED | NIT | Math-Verify runs on dev only; G2 covers every p a verdict uses, and the COMPUTED bytes and fewer-cuts p are computed once, in Python | PREREG, W-d row; G2 row |
| B9-3 | MINOR | PARTLY | NIT | The simulation is `eb_power.py` (EFFICIENCY-CLAIM-draft appendix, seed 1); re-run: SD 0.0100–0.0164, 0 of 4,000 null runs at R ≤ 0.90, r = 0.90 passes 0.084–0.513. It is now cited with its model | PREREG, notes on W2 ("The floor") |
| B9-4 | MINOR | CONFIRMED | MINOR | Winner's curse with a common base: +2.3 / +2.5 / +3.0 points (5 / 6 / 10 candidates, exact binomial, D = 0.20); +3.3 / +3.6 / +4.4 kept as the value for independent paired changes, each labelled with its model | PREREG, the freeze ("The winner's curse") |
| A1-10 | MAJOR (OPEN) | PARTLY | MINOR | The unit stated: test draws are uniform from the pool, so pairs are independent draws from it; MATH-500 is a fixed census (p about answer sampling on those 423 only); p assumes independence across problems within an arm; a shock shared by one arm's run is detected by no row, and the replay is the check. "P4 and K6 cover those" removed | PREREG, notes on the bar ("What the exact p covers") |
| A3-3 | BLOCKER (OPEN) | CONFIRMED | MINOR | "So no redraw could have been chosen to favour an edit" removed. The check proves the set is the draw from its committed salt and that the salt was fixed before any candidate but R0 and before any test answer; it does not prove the salt was the first drawn. "Custody is ours" names drawing more than once. A beacon remains not adopted | PREREG, Sealing; first list ("Custody is ours") |
| A4-3 | MINOR (OPEN) | CONFIRMED | NIT | The full-width ７ example and the drift rule (> 1% of an arm's answers on one set: REFUSED) are stated beside "can block a pass, never make one" | PREREG, first list (graders) |
| A1-6 | MAJOR (PARTLY CLOSED) | CONFIRMED (rule half) | NIT | An error both graders share is not seen by W-d; up to 1% disagreement (10 of 1,000) is admitted. Drift against REFUTED precedence: code (B8-4) | PREREG, first list (graders) |
| A3-2 | BLOCKER (PARTLY CLOSED) | CONFIRMED | NIT | The guarantee reads "no plaintext file of a test set or a salt is written", about the files the procedure writes, not swap or crash captures | PREREG, Sealing |
| A3-5 | BLOCKER (PARTLY CLOSED) | CONFIRMED | NIT | The ciphertexts' sizes give each package's total length to within a tar block: stated | PREREG, Sealing |
| A8-1 | MAJOR (PARTLY CLOSED) | CONFIRMED (rule half) | MINOR | The replayer announces each run's start publicly before its answers exist; the first announced run that completes decides; every announced run is published; an unannounced run decides nothing; the fallback is named in FINALISTS.json and the record names the replayer | PREREG, Independence |
| A8-3 | BLOCKER (PARTLY CLOSED) | CONFIRMED | NIT | "Custody is ours" also names drawing a set more than once and running the model elsewhere | PREREG, first list |
| A4-4, A5-1, A5-4, A3-7 | (PARTLY CLOSED) | stated limits | NIT | No change: the remaining gap is already a stated limit (unboxed retraction; the self prompt's wording; the table's worked examples; public MATH-500 and contamination) | — |
| A1-3, A1-9, A9-6 | (PARTLY CLOSED) | — | — | Answered by B1-1 and B1-2, B1-4 and B1-5, and B1-3 | — |

B2–B8, code (verified by planted inputs on the code as it stood; every fix has a planted check in `selftest.py`; detail in `astra-redteam/desk/R2-code-fixes.md`):

| id | Astra | desk verdict | desk | what changed | where |
|---|---|---|---|---|---|
| B2-1 | MAJOR | CONFIRMED | BLOCKER | A self slot built with its own keys was skipped as a duplicate of itself. The duplicate check now runs only for a new dev-A screen, never against its own reservation; a build whose identity is not its step's is refused as P2 | plan.py; selftest `self.B2_1_…` |
| B2-2 | MAJOR | CONFIRMED | BLOCKER | The recorder read `confirms` from the arm; the planner keeps it in the step, so no W1 finalist could form. The confirmation now joins its dev-A screen when the identity matches; the screening order no longer depends on argument order | record.py; `plan.B2_2_…` |
| B2-3 | MAJOR | CONFIRMED | MAJOR | Finalists only from the desk's own confirmation choices; cross-arm order by session kind; each dev kind once, the freeze needs 1a, 1b and 1c; the efficiency pick needs each dev-A arm's P2, K6 and seal rows; the S2 mismatch rule compares the self prompt's recorded verdicts with the desk's regrade | record.py, devstats.py, packet.py; `record.S2_mismatch_rule`, `record.dev_efficiency_needs_integrity` |
| B2-4 | BLOCKER | CONFIRMED | MAJOR | One base arm per test set, first; distinct finalists; session 2's order and the looks (3 agent + 1 self W1, 1 W2) checked against FINALISTS.json at init and in the recorder; no default look; a started arm on the set refuses the session (continuation not supported) | plan.py, record.py; PREREG once means once |
| B2-5 | BLOCKER | CONFIRMED | MAJOR | Session 3's list is computed from test-1's evidence alone and must be session 3's queue; each session-3 arm runs test-2, then MATH-500 | record.py, plan.py, run.sh; PREREG the freeze |
| B3-1 | BLOCKER | CONFIRMED | MAJOR | The unlock checks its prerequisites (FINALISTS.json and its .ots on origin/main; for test-2 the test-1 record and S1.hex) and the redraw before writing; nothing is written on a refusal | draw_sets.py; `draw.B3_1_…`; PREREG Sealing |
| B3-2 | BLOCKER | CONFIRMED | MAJOR | Per-kind allowlist of sets and inputs, checked by setup.sh before any fetch; set sha256s against dev.json and SEALED.json; a gold-free MATH-500 file pinned in dev.json; no dev session after the freeze | plan.py, setup.sh, draw_sets.py; PREREG Sealing |
| B3-3 | MAJOR | CONFIRMED | MAJOR | Each unlock writes `test-N-prompts.jsonl` and `test-N-unlock.json` | draw_sets.py; PREREG Sealing |
| B4-1 | MAJOR | CONFIRMED | MAJOR | F needs the answer rule's closed braced box, returned by both wrappers | answer_rule.py/.js, devstats.py, record.py; PREREG W-b |
| B4-2 | BLOCKER | CONFIRMED (wider: `\,` `\;` `~` `;` `\text{ }` `\mathrm{}` tab, newline) | MAJOR | R4 rewritten in both languages; 8 new controls each | answer_rule.py/.js; PREREG R4 |
| B4-3 | MAJOR | CONFIRMED | MAJOR | The packet uses the guarded JS wrapper and second reading; R1–R4 run inside the 10 s; the Node batch has a timeout | packet.py, answer_rule.py/.js, record.py; PREREG R5 |
| B5-1 | MAJOR | CONFIRMED | MAJOR | A missing template pin refuses; 1c's rounds pin one template; S2's table equals S1's; the self prompt records its per-answer verdicts (S2 rule, B2-3) | packet.py, plan.py |
| B5-2 | MINOR | CONFIRMED | MINOR | Fences on their own lines; every failed POST kept and counted; replies written as they arrive | packet.py, self_propose.py |
| B5-3 | MAJOR | CONFIRMED | MINOR | Stated: the self table does not carry W2's criterion; arm attribution for W2 is descriptive | PREREG self arm |
| B6-1 | MAJOR | PARTLY | MINOR | The reserve counted once in funding; a measured S82 tail used. The priors stay rounded (9.20 s/answer) | plan.py; PREREG cost |
| B6-2 | MAJOR | PARTLY | MINOR | No-key deletion no longer loops; the 600 s failure window and the bootstrap before the timer are stated | run.sh; PREREG stop rules |
| B6-3 | MAJOR | CONFIRMED | MAJOR | 1b's capacity is the agent arm's remainder of 10; a planner failure is written FAILED, never complete | plan.py, run.sh; PREREG stop rules |
| B7-1 | MAJOR | CONFIRMED | MAJOR | The applier reads candidate text strictly; the second reader refuses a duplicated key with its own code | apply_family.py, verify_family_torch.py |
| B7-2 | MAJOR | CONFIRMED | MAJOR | The reader tests the overflow boundary; an inert declared tensor is allowed and listed | verify_family_torch.py, record.py; PREREG P2 |
| B7-3 | MAJOR | CONFIRMED | MAJOR | The applier uses the stored format's midpoint below 2^−126; both implementations agree | family.py; PREREG Rounding |
| B8-1 | BLOCKER | CONFIRMED | BLOCKER | The seal is a complete inventory with arm seals; the frozen code list is mandatory; P2 and K6 evidence required and bound to the frozen finalist | record.py |
| B8-2 | BLOCKER | CONFIRMED | MAJOR | Per-response seeds, integer prompt tokens, the served directory, vLLM 0.33.0 and H200 checked; K6 from the raw files; a changed base re-fingerprint stops the session | record.py, plan.py; PREREG K6 |
| B8-3 | BLOCKER | CONFIRMED | BLOCKER | A replay counts only from its own directory with REPLAY.json (a named replayer and receipt), its own seal and evidence; our run and its copy are refused | record.py; PREREG X1 |
| B8-4 | BLOCKER | CONFIRMED | BLOCKER | G0 and grader drift are integrity failures, applied before either direction, for W and X rows | record.py |
| B8-5 | BLOCKER | CONFIRMED | MAJOR | G2 decided before words and qualifiers, scoped to the finalist whose p failed | record.py |
| B8-6 | BLOCKER | CONFIRMED | MAJOR | A repeated id refuses a set; a test set is read only if it matches SEALED.json (dev.json for MATH-500); test-1 and test-2 disjoint | devstats.py, record.py; PREREG P3 |
| B8-7 | MAJOR | CONFIRMED | MAJOR | Words separate pending, undecided, adverse and positive replays, name the replayer and every REFUTED half | record.py |
| B8-8 | MINOR | CONFIRMED | MINOR | The CLI prints each row's own looks | record.py |

Not fixed, stated as custody or a limit:
- a copy of our run re-sealed under a replayer's name (the replayer's receipt is the check);
- an operator who opens a package early (the passphrase holder's restraint);
- a token count forged together with its text (B1-8; the replay re-measures both);
- the start command's fetch of run.sh before the timer exists (the desk deletes at DEADLINE + 900 s);
- swap, crash captures and process snapshots (A3-2);
- Stage 3's pinned client retries a request up to 3 times with no idempotent receipt (stated in S82's settings);
- continuation sessions against an earlier base (refused; a qualified finalist that never started is REFUSED on resources);
- `plan.py`'s rounded prior (9.20 s/answer).

For the operator: the scoring rule of 1 Dec is unchanged. His two decisions on the changes, 1 Dec: W-a's added condition δ_worst ≥ 0 (B1-1) and W2's label "fewer tokens, no significant loss of accuracy" (B1-5) are adopted; both are in the rules and in the code (`record.WA_NEEDS_WORST`, `record.W2_LABEL`).