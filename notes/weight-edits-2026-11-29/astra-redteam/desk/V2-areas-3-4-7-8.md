# V2: the desk's check of Astra's red-team, areas 3, 4, 7 and 8

Checked 2026-12-01, ~16:50–17:45 UTC, by a Claude subagent working for the desk. Mac only: no network, no pods, no
commits. The only file written in the repository is this one. Scratch scripts and outputs are in the session scratchpad
(`scan.py`, `predscan.py`, `run_py.py`, `run_js.js`, `planted.json`) and are not part of the record.

Inputs read: `notes/weight-edits-2026-11-29/PREREG-draft.md`, `QK-NORM-READ.md`, `PHASE-A-REPORT.md`;
`instruments/weight-edits/README.md`, `family.py`; `instruments/qwen-self-rewriting/stage3/grade3.py`, `grade3.js`,
`run.sh`, `setup.sh`, `client.py`, `draw.py`; `instruments/wsp/grade.py`, `grade.js`; `tools/qwen-stage3-record.py`;
`hol4/delta3/harness/regen-key.sh`, `unlock-key.sh`; `certs/qwen-self-rewriting-stage3.json`; Astra's
`astra-redteam/work/REPORT.md`, sections 3, 4, 7 and 8.

Every quote in these four sections was checked against its file and line. All of them match.

The four grader files equal their pins: `grade3.py` cf9fe0da…, `grade3.js` b65b7711…, `wsp/grade.py` 4b36ee1a…,
`wsp/grade.js` 4068e438…, as in `STAGE3-CODE.sha256` and in the Stage 3 certificate.

A concurrent session wrote `instruments/weight-edits/draw_sets.py`, `devstats.py` and `apply_family.py` at 14:29–14:31
UTC today, while this check ran. `draw_sets.py` was read only where A3-2 needs it. The other two were not reviewed.

Severity scale: BLOCKER means a false "works", a test leak or a hidden look is possible. MAJOR means arguable after a
result. Then MINOR and NIT.

## Summary

| id | Astra | verdict | desk | the smallest fix |
|---|---|---|---|---|
| A3-1 | BLOCKER | CONFIRMED | MAJOR | Seal two packages with two passphrases; unlock 1 decrypts package 1 only (already accepted) |
| A3-2 | BLOCKER | CONFIRMED | **BLOCKER** | Never write plaintext: tar in memory, pipe to openssl, verify through a pipe. No agent session open during the draw |
| A3-3 | BLOCKER | PARTLY | NIT | Replace the overclaiming sentence: the draw comes before any candidate exists, so a redraw could not favour an edit |
| A3-4 | BLOCKER | PARTLY | MINOR | A passphrase rule: ≥ 7 EFF diceware words (≥ 90 bits), one per package, used for nothing else |
| A3-5 | BLOCKER | PARTLY | NIT | Publish the class mixes at each unlock, not in SEALED.json; call test-2 "uniform over the pool minus test-1" |
| A3-6 | BLOCKER | CONFIRMED | MAJOR | The pod checks every fetched code file against a CODE.sha256 whose hash is in FINALISTS.json; stop on a mismatch; no CODE_URL override |
| A3-7 | MAJOR | PARTLY | NIT | Make the proposers' read list exclusive, and name MATH-500 items and records as excluded |
| A4-1 | BLOCKER | CONFIRMED | MINOR | A lane answer rule in front of the pinned graders: a nested or braceless last box is REFUSED (0 of 14,750 real responses affected) |
| A4-2 | BLOCKER | CONFIRMED | MINOR | The same rule: `\sqrt` followed by ≥ 2 unbraced digits is REFUSED. State the `\sqrt{0}` / `+0i` misses and the two-sided degree convention |
| A4-3 | MINOR | CONFIRMED | NIT | No code change: W-d already needs both graders, so a disagreement can only block. Name the JS `'\;'` divergence in the gaps |
| A4-4 | BLOCKER | CONFIRMED | MINOR | The same rule: when the two readings differ, REFUSED. An unboxed retraction becomes a stated limit |
| A4-5 | MAJOR | CONFIRMED, extended | MAJOR | The same rule: an exception or more than 10 s of grading is REFUSED. Record the interpreter versions |
| A7-1 | BLOCKER | CONFIRMED, extended | MAJOR | Identity = sha256 of the expanded tensor list. A candidate whose patched shard 11 equals the base or an earlier candidate is a no-op or a duplicate (already accepted) |
| A7-2 | MAJOR | CONFIRMED | NIT | One sentence: the range test is on the rounded value (IEEE overflow), stricter than IEEE at the bottom, and zero is +0 |
| A7-3 | MAJOR | PARTLY (q/k closed by QK-NORM-READ) | MINOR | Record `linear_attn.norm`'s reading by file and line before admitting it. Drop the in-place path from the rules |
| A7-4 | MAJOR | PARTLY (timestamp sub-claim NOT CONFIRMED) | MINOR | State K6 as "a different model is served", compare `logprobs` only, and certify on the reload path only |
| A7-5 | MINOR | CONFIRMED, extended | MINOR | Type-check op, group and target; whitelist the value syntax; refuse duplicate keys; the CLI turns any exception into REFUSED |
| A8-1 | MAJOR | CONFIRMED | MAJOR | Name the replayer order, a deadline and a "first complete run decides" rule in FINALISTS.json; label an author replay as one |
| A8-2 | MAJOR | CONFIRMED | MAJOR | X1 counts only if the delivered record passes our P1–P4, K6 and one-response-per-id checks |
| A8-3 | BLOCKER | CONFIRMED | **BLOCKER** (closed by stating it) | A gap line: custody is ours. Publish RunPod's pod and billing list for the lane's window. Records are pushed regardless; the operator's word governs announcements only |
| A8-4 | MAJOR | PARTLY | NIT | The test-session generation file carries id, problem and seed only; the desk grades |

Counts by desk severity: **2 BLOCKER** (A3-2, A8-3), **6 MAJOR** (A3-1, A3-6, A4-5, A7-1, A8-1, A8-2), **7 MINOR**
(A3-4, A4-1, A4-2, A4-4, A7-3, A7-4, A7-5) and **6 NIT** (A3-3, A3-5, A3-7, A4-3, A7-2, A8-4). Total 21.

Verdicts: 14 CONFIRMED, 7 PARTLY, 0 NOT CONFIRMED. One sub-claim was not confirmed: the K6 timestamp in A7-4.

## Past records affected? No.

**No past verdict changes, and no published record is affected.** The graders stay pinned and unedited. The fixes below
are lane rules applied in front of them, in new files.

The scan covered every response record on disk that the Stage 3 and WSP certificates graded: **14,750 responses**.
- Stage 3, Qwen3.5-27B: arms A, B and C, 1,470 responses. The region read is the text after the first `</think>`.
- WSP baseline C1–C3: 6,000 responses.
- The dna traces: 3,000 responses.
- WSP `edited/eval`: 40 responses.
- The exp8 first samples, four variants × nine suites: 4,240 responses.
- The WSP files were read under the WSP rule, the last box of the whole text.

6,640 predictions were extracted from these responses.

| pattern (Astra's) | Stage 3 (1,470) | WSP and dna (13,280) | a verdict changes? |
|---|---|---|---|
| nested last box, `\boxed{\boxed{7}+1}` | 0 | 0 genuine. My detector flagged 2 in WSP C3: an unclosed `\boxed{` quoted inside the thinking, not a nested answer. Both graders read the final box as intended | no |
| braceless last `\boxed 7` | 0 | 0 | no |
| incomplete last box after an earlier closed one | 0 | 6, all WRONG under the pinned rule (cut, or stopped mid-box) | no. Under a "last closed box" reading, 2 of the 6 would become CORRECT, but that reading is not the pinned rule |
| `\sqrt` + ≥ 2 unbraced digits | 0 | 0 | no |
| `\sqrt{0}`, `± 0i` | 0 | 0 | no |
| `;` in the prediction | 13 (12 agree) | 0 | no. The one disagreement is dsr-27965, `40; 102,000, 30`: Python REFUSED, JS WRONG. It is already listed in the certificate's `graders_disagree` |
| non-ASCII digits | 3 (circled ①, REFUSED by both) | 0 | no |
| degree sign against a bare gold | 6: dsr-11670 (gold 80) and dsr-15070 (gold 75), in each arm. These are angle problems; both graders say CORRECT, which is right | 1 (amc23_2, gold 45) | no |
| `</think>` twice | 3 (arm C) | n/a | no. The second reading changes 0 of them, as the certificate says |
| retraction words after the last box in the answer region | 0 | n/a | no |
| radicand ≥ 9 digits, `\sqrt`/`\pi` over 0 | 0 | 0 | no |
| longest digit run in any prediction | 42 digits | | no (the 4,300-digit limit is far away) |

Two more observations:
- **Several boxes in one Stage 3 answer region** that grade differently: 8 responses. The last-box rule decided each, as
  pinned. None of them is a defect.
- **Which Python grades matters for one input class.** The desk's `python3` is `/usr/bin/python3` 3.9.6. Homebrew's
  3.14.7 is also installed. A boxed integer of more than 4,300 digits is WRONG under 3.9.6, while 3.14 raises a
  ValueError. Nothing on disk comes near: the longest digit run is 42. The Stage 3 certificate does not record the
  interpreter version. A4-5's fix records it from now on.

## Section 3: test-set custody

### A3-1 · one ciphertext holds both tests: CONFIRMED · desk MAJOR (Astra BLOCKER)

**Evidence.**
- README lines 142–145 tar the two jsonl files and the two salts into one archive.
- `unlock-key.sh` line 27 decrypts the whole tar into a temporary folder (`tar -xf - -C "$OUT"`).
- So the first unlock puts test-2 and S2 in plaintext on disk. That contradicts the PREREG's own table, line 157:
  test-2 is seen by "nobody until test-1's results are recorded".

**Why MAJOR, not BLOCKER.**
- Every selection happens before the freeze. FINALISTS.json is frozen before test-1 is unlocked, and a frozen
  finalist is never changed or withdrawn.
- Session 3 is mechanical: the passing finalists on test-2 and MATH-500.
- So knowing test-2's members after the freeze cannot change any finalist. What breaks is the stated rule; no path to
  a false pass opens.

**Fix (already accepted by the desk).**
- Two packages with two passphrases. Unlock 1 decrypts package 1 only.
- `draw_sets.py` as written today already records `packages` per test in SEALED.json. Keep that, and make the unlock
  script take the package name.

### A3-2 · deleting a temporary folder cannot establish the disk guarantee: CONFIRMED · desk BLOCKER

**Evidence.**
- The PREREG (lines 181–183) calls "No readable copy of a test set exists on any disk before its unlock" *the
  guarantee*.
- The design writes plaintext first.
  - README line 142: "It writes, in a temporary folder outside the repository, the two jsonl files and the two salts."
  - `draw_sets.py sealed`, as written at 14:30 today, writes `test-N/test-N.jsonl` and `test-N/S{N}.hex` into
    `--out TMPDIR` (its lines 298–301).
  - The δ₃ reference does the same. `regen-key.sh` line 122 stages copies in `mktemp -d`, and line 144 keeps the
    plaintexts on a failed check.
- So the guarantee is false by construction for the seconds or minutes the files exist. Any process of the same user
  can read `$TMPDIR` in that window, Claude and Astra sessions included.
- This repository has a precedent for exactly this kind of loss. FREEZE-2's `supersedes.why` says δ₃'s first key "was
  printed into Claude session transcripts on this disk".

**On macOS specifically.**
- Swap is encrypted by the OS.
- `$TMPDIR` (`/var/folders/…/T`) is a per-user folder that Spotlight does not index.
- What remains:
  - a same-user process reading the folder while it exists;
  - an APFS local snapshot, if Time Machine takes one during the window (the snapshot is kept up to 24 h; mounting it
    needs admin rights);
  - a failed run leaving files behind.
- Astra lists these as exposure paths, not observed leaks. That is right.

**Fix (small, and it makes the sentence literally true).**
- `draw_sets.py sealed` builds each package's tar in memory (`tarfile` on a `BytesIO`) and pipes it to openssl's stdin.
  openssl still prompts on `/dev/tty`, exactly as `regen-key.sh` line 130 already does with `tar | openssl`.
- The check decrypts to a pipe and hashes in memory. That is `regen-key.sh` step 4 as it stands.
- No `.jsonl` and no salt file is ever created. On any failure, the script deletes the ciphertext and exits.

PREREG replacement for lines 175–178:

> - The operator runs `draw_sets.py sealed` on his terminal, with no agent session open. S1 and S2 come from
>   `os.urandom`. Each test set and its salt form one package. The package is tarred in memory and piped to
>   `openssl enc -aes-256-cbc -pbkdf2 -iter 600000 -salt`, one passphrase per package, typed at openssl's own prompt.
> - No plaintext file is written at any point. The check decrypts each package into a pipe and compares the sha256 in
>   memory. If any step fails, the ciphertexts are deleted and nothing is committed.

### A3-3 · commitments do not prove the first draw was kept: PARTLY · desk NIT (Astra BLOCKER)

**What is true.**
- A draw that was discarded before the commit is invisible.
- The operator also holds the passphrase, which is the custody point of A8-3, recorded there.

**Why it does not matter here.**
- The sealed draw is made before any candidate exists (PREREG lines 3–4 and the order of sessions).
- A redraw can change a set's difficulty and mix, but the design is paired: the change hits the base and every edit
  alike. No candidate exists yet that a redraw could favour.
- The only edit known at sealing time is R0. Steering a set toward R0 would mean running R0 on candidate sets, which
  takes a pod, and a pod shows in the billing list (A8-3's fix).
- The window between the draw and the commit is minutes.

**Fix.** Replace PREREG lines 184–185, "That proves each set is the committed random draw, not a choice made after the
fact", with:

> That proves each set is the draw from its committed salt. That this salt was the first one drawn rests on the order:
> the draw is made and committed before any candidate exists, so no redraw could have been chosen to favour an edit.

A public-randomness beacon (a later Bitcoin block hash mixed into the salt) would close the gap fully. It is optional
and not needed for the claim.

### A3-4 · a human passphrase carries the confidentiality: PARTLY · desk MINOR (Astra BLOCKER)

**What is true.** No strength rule exists. CBC is unauthenticated, but `unlock-key.sh` lines 22–25 check the
ciphertext's sha256 against the committed record before decrypting, so substitution is caught.

**The strength needed.**
- `openssl enc -pbkdf2 -iter 600000 -aes-256-cbc` derives a 32-byte key and a 16-byte IV with PBKDF2-HMAC-SHA256: two
  output blocks.
- An attacker needs only the key block. CBC decrypts every block after the first using the previous ciphertext block,
  not the IV, and the tar's `ustar` magic at byte 257 lands in block 16. So the attacker can test a guess with that
  block alone.
- Cost per guess: 600,000 iterations × 2 SHA-256 compressions = 1.2 M compressions.
- An RTX 4090 does about 22 G compressions per second (the usual hashcat SHA-256 figure), so about **18,000 guesses per
  second per GPU**.
- That gives, over 30 days:

| attacker | guesses in 30 days |
|---|---|
| one GPU | 4.8 × 10¹⁰ ≈ 2^35 |
| 1,000 GPUs | 2^45 |
| 100,000 GPUs | 2^52 |

- To keep the success chance below 2^-20 against 2^52 guesses, the passphrase needs **≥ 72 bits**.
- A typical human password of about 30–40 bits falls to one GPU within days to months.
- Six EFF large-wordlist words give 77.5 bits. Seven give 90.5 bits.

**Why MINOR.**
- The test only has to stay secret until its unlock, which is weeks.
- A leak would also need a route back into the proposers. Astra has no network; the Claude proposer reads only its
  brief.
- But the rule costs one line, and it also excludes passphrase reuse, for example δ₃'s, which is the realistic
  failure.

**Fix.** Add to the sealing paragraph:

> Each package's passphrase is at least 7 words drawn uniformly from the EFF large wordlist (≥ 90 bits), by dice or a
> password manager's generator. It is used for nothing else, kept only in the operator's password manager, and never
> typed or pasted into an agent session.

### A3-5 · metadata reveals composition: PARTLY · desk NIT (Astra BLOCKER)

**What is true.**
- The counts, the class mix and the ciphertext length carry some information.
- Astra's own text concedes that none of it gives a per-ID membership oracle (2^6434 possible subsets; sha256 over
  whole lists).

**What the information is worth.** The proposers draw on the same pool through dev, so knowing that test-1's class mix
is close to the pool's mix tells them nothing they could use.

**Fix (free).**
- SEALED.json holds hashes and counts only. Each package's class mix is published at its unlock.
- `draw_sets.py`'s `summary.json` currently includes the class mixes. Move them to the unlock record.
- In the sets table, line 157, write test-2 as "a second secret salt S2, uniform over the pool minus draw-490, dev and
  test-1".
- In W-c1, line 83, "a second, independent draw" becomes "a second draw, with its own secret salt, from the pool minus
  test-1".

### A3-6 · a commit reference does not bind the pod to the sealed code: CONFIRMED · desk MAJOR (Astra BLOCKER)

**Evidence.**
- `run.sh` line 36 allows a `CODE_URL` override.
- Line 54 only logs `NOTE: this runner differs`.
- `setup.sh` line 40 writes `code.sha256` on the pod, but nothing compares it with a pinned list:
  `tools/qwen-stage3-record.py` never reads `code.sha256` or `STAGE3-CODE.sha256` (grep: no match).
- Session 2 must fetch at a commit made after the freeze, because test-1 is published at the unlock. So the code it
  runs is not automatically the code that existed at the freeze.

**Why MAJOR.**
- The code is public, and a diff between the freeze commit and AUDIT_SHA would be visible.
- But nothing enforces it, and a mismatch would be argued about after the result.

**Fix.**
- FINALISTS.json records the sha256 of `corpus/weight-edits/CODE.sha256` as it stands at the freeze.
- `setup.sh` fetches the code at AUDIT_SHA, checks every file against that list and the list's hash against
  FINALISTS.json, and stops on any difference.
- A runner that differs from `run.sh` at AUDIT_SHA stops the run.
- `CODE_URL` is not overridable.
- The record re-checks the pod's `code.sha256` and gives the result as an integrity row, folded into SEAL.

PREREG addition to the SEAL row: "and every code file the pod ran equals CODE.sha256 as frozen in FINALISTS.json".

### A3-7 · MATH-500 is public during proposal: PARTLY · desk NIT (Astra MAJOR)

**What is true.** MATH-500 is public.

**Why it does not matter here.**
- MATH-500 serves only W-c2, a non-regression guard.
- No candidate can be run on it before the freeze.
- No MATH-500 record of Qwen3.5-27B exists in this repository. The WSP records are of Qwen3.5-0.8B.

**Fix.** At the end of "What they may read" (line 216), add:

> Nothing else. In particular no MATH-500 problem, answer or record.

## Section 4: the graders on planted answers

I ran Astra's planted answers, and a few of my own, through both wrappers, which call the pinned WSP graders inside
them. The commands:
- `/usr/bin/python3 -I` (3.9.6) with `grade3.grade_response`;
- `node` v24.14.1 with `grade3.gradeResponse`;
- the Python cases again under 3.14.7. They differ only on the last line.

Each response is `reason</think>` followed by the text shown, with finish `stop` unless stated.

| case | gold | grade3.py | grade3.js |
|---|---|---|---|
| `\boxed{\boxed{7}+1}` | 7 | CORRECT, pred `7` | CORRECT, pred `7` |
| `\boxed{\boxed{7}}` | 7 | CORRECT | CORRECT |
| `\boxed 7` | 7 | CORRECT | CORRECT |
| `\boxed 7+1` | 7 | REFUSED | REFUSED |
| `\boxed{7} then \boxed{` (stop / length) | 7 | WRONG / WRONG | WRONG / WRONG |
| `\boxed{\sqrt49}` | 7 | CORRECT | CORRECT |
| `\boxed{\sqrt{0}}` | 0 | WRONG | WRONG |
| `\boxed{2+0i}` | 2 | WRONG | WRONG |
| `\boxed{7^\circ}` | 7 | CORRECT | CORRECT |
| `\boxed{3+4}`, `\boxed{3+5}` | 7 | REFUSED, REFUSED | REFUSED, REFUSED |
| `\boxed{1;2}` | 12 | REFUSED | **CORRECT** |
| `\boxed{1\;2}` | 12 | **CORRECT** | REFUSED |
| `\boxed{７}` (full-width) | 7 | **CORRECT** | REFUSED |
| `\boxed{7}</think>I retract that. My final answer is 8.` | 7 | CORRECT, second WRONG | CORRECT, second WRONG |
| `\boxed{7}. Wait, that is wrong; the answer is 8.` | 7 | CORRECT, second CORRECT | CORRECT, second CORRECT |
| `\boxed{\sqrt{2}/0}`, `\boxed{\pi/0}`, `\boxed{\frac{\sqrt{2}}{0}}`, `\boxed{\frac{\pi}{0}}` | 7 | exception ZeroDivisionError ×4 | exception "zero denominator" ×4 |
| `\boxed{\sqrt{1000000000000000003}}` (a 19-digit radicand) | 7 | still running after 30 s, killed | still running after 30 s, killed |
| `\boxed{` + 5,000 ones + `}` | 7 | WRONG (3.9.6); **ValueError** (3.14.7) | WRONG |

Both K3 self-tests pass: 13 of 13 in each.

**The lane answer rule (the fix for A4-1, A4-2, A4-4 and A4-5).**
- It goes in two new files, `instruments/weight-edits/answer_rule.py` and `answer_rule.js`, written independently, as
  the graders were. Each wraps its pinned `grade3` unchanged.
- The pinned graders are never edited. Earlier certificates pin them.
- After `grade3` returns, the verdict becomes **REFUSED**, with the clause named, when any of these holds:
  - **R1.** The two readings differ, in verdict or in prediction. The readings are after the first `</think>` and
    after the last.
  - **R2.** In the region after the first `</think>`, the last `\boxed`, after spaces, is not followed by `{`.
  - **R3.** That last `\boxed` lies inside the braces of an earlier `\boxed{…}` that closes within the region.
    - The "closes within the region" condition matters. Without it, a quoted unclosed `\boxed{` would trip the
      clause. My whole-text scan of WSP C3 shows two such cases; the answer-region reading avoids them.
  - **R4.** The prediction matches `\\sqrt\s*\d{2,}`.
  - **R5.** Grading raised any exception, or took more than 10 s of wall time for that answer.
- Otherwise the `grade3` verdict stands. An unclosed last box stays WRONG, as K3 fixes it.
- Each file carries the table above as planted controls, with the expected verdicts after the rule. The controls are
  part of G0.
- The record gives per arm the count of each clause, and the Python and node versions.

**Effect.**
- On Stage 3's 1,470 responses: R1–R5 all fire 0 times, so the rule changes nothing that has been measured.
- REFUSED is the right outcome. W-a to W-c must pass under all four readings, so a clause that fires on the edit's
  arm costs the edit in the floor reading.

PREREG text for W-d, line 85, after "unchanged":

> and the lane's answer rule (`answer_rule.py` / `answer_rule.js`, pinned with these rules) applied in front of each.
> It makes REFUSED: a response whose two readings differ; a braceless or nested last box; `\sqrt` followed by two or
> more unbraced digits; any answer whose grading raises or takes more than 10 s.

### A4-1 · wrong boxed expressions get credit: CONFIRMED · desk MINOR (Astra BLOCKER)

**Evidence.**
- The behaviour is exactly as Astra reported (table above).
- The cause: `rfind("\\boxed")` (grade.py line 39, grade.js line 48) finds the innermost-last occurrence.
- A braceless box reads to `$` or the line end. grade.py's docstring (lines 35–36) states this, but the wrapper's
  docstring ("its LAST closed \boxed{...}") does not.

**Why MINOR.** The real exposure is 0 in 14,750 responses, 0 of them in Qwen3.5-27B's 1,470. A false credit needs the
inner box to equal the gold across enough problems to move δ by points, and the proposers would see such a pattern in
the dev texts.

**Fix.** R2 and R3. In the PREREG, describe the extraction as it works: "the last `\boxed` of the region; unclosed →
WRONG".

### A4-2 · canonicalisation errors: CONFIRMED · desk MINOR (Astra BLOCKER)

**`\sqrt49` gets credit.** The regex `\\sqrt\s*(?:\{(\d+)\}|(\d+))` (grade.py line 219, grade.js line 165) takes every
digit. That is a false credit; 0 cases occur on disk. Fixed by R4.

**`\sqrt{0}` and `2+0i` are graded WRONG.** These are false misses: `_sqfree(0)` returns m = 0, giving `('sqrt', 1, 0)`,
and `('c', 2, 0)` is never equal to `('q', 2)`. 0 cases occur on disk. They count against whichever arm writes them,
so they become a stated limit, not a code change.

**The degree sign is two-sided in code** (grade.py lines 285–288). The docstring, lines 15–16, says the convention
applies "when the GOLD carries it". The code's two-sided rule is the one that is right in real data: Stage 3 has two
angle problems with a bare gold (dsr-11670, gold 80, "Find the angle…"; dsr-15070, gold 75), and every arm answered
`80^{\circ}` / `75^{\circ}`. Both graders call those CORRECT, as they should. Keep the rule and write it in the
PREREG: "a degree sign on either side is decoration".

**`3+4` is REFUSED.** That is correct three-valued behaviour.

### A4-3 · the graders disagree: CONFIRMED · desk NIT (Astra MINOR)

**Evidence.**
- grade.js line 75 has `'\;'`, which in JavaScript is a lone `;`. So JS deletes every semicolon, while Python deletes
  only `\;`.
- Python's `\d` matches Unicode digits; JS's matches ASCII only.
- Real data: 1 disagreement in 1,470, dsr-27965. It is recorded already.

**Why NIT.** W-d requires every condition to hold under both graders, and refuses beyond 1% disagreement. A
disagreement can therefore block a pass but never create one.

**Fix.** Name the two divergences in the gaps. Do not edit the graders.

### A4-4 · a textual close can certify a retracted answer: CONFIRMED · desk MINOR (Astra BLOCKER)

**Evidence.**
- Planted: CORRECT in both graders, with the second reading WRONG.
- Real data:
  - 3 Stage 3 responses closed the thinking twice, and the second reading changes 0 of them (certificate lines
    359–361).
  - 0 answer regions have retraction words ("actually", "wait", "final answer", "retract", …) after the last box.
- Astra's "Math-Verify 348 vs Python 342" for arm C matches the certificate (lines 342 and 371).

**Fix.**
- R1, which uses the second reading both graders already compute.
- A correction written without a box after the last box cannot be read mechanically. Add a gap line: "an unboxed
  retraction after the last box is not read".

### A4-5 · exceptions and unbounded time: CONFIRMED and extended · desk MAJOR (as Astra)

**Evidence.**
- Four zero-denominator forms raise in both graders.
- A 19-digit prime radicand runs past 30 s in both. `_sqfree` is trial division.
- A boxed integer of more than 4,300 digits is version-dependent in Python: WRONG under 3.9.6, ValueError under 3.14.
- `tools/qwen-stage3-record.py` has no `try` around `grade_response` (line 148), and runs JS with `check=True`
  (lines 138–139). One such answer therefore aborts the whole record build.

**Why MAJOR.** The exposure on disk is 0 (6,640 predictions; no radicand of 9 or more digits; longest digit run 42).
But the failure has no declared verdict, so it would force a grader decision after the answers are seen. That is
exactly the "arguable after a result" class.

**Fix.**
- R5.
- The record writes `sys.version` and `node --version`, and the desk grades with one named interpreter:
  `/usr/bin/python3`, 3.9.6 today.

## Section 7: F0 semantics, rounding and identity

`python3 -I instruments/weight-edits/family.py selftest` on the Mac passes in full. Stage 1's fixtures are present here,
and Astra's run had to skip them:
- R1, R2 and R3: 0 mismatches;
- R4: all hand cases true;
- K1–K10: all caught;
- `I_identity_stable`: true;
- R0: `11b6c22f…b075`, 48 tensors;
- `S_names_equal` and `S_ranges_equal`: true; data start 101,400;
- 305 targets in shard 11;
- `passed`: true.

### A7-1 · different identities, the same checkpoint: CONFIRMED and extended · desk MAJOR (Astra BLOCKER)

**Evidence.** `dt_shift +1/2` as ALL (`11b6c22f`), as H1+H2 (`00b18dd7`), as Q1–Q4 (`0e3b7cca`) and as H1+Q3+Q4
(`c2b1b31e`) all expand to the same 48 (tensor, op, value) tuples. Target-specific collisions exist too:
`gain_scale q_norm 21/20` on Q1 (`5c33b7b1`) equals L3+L7+L11+L15 (`a188d1f5`), because only full-attention layers hold
q_norm.

**Why MAJOR.** A byte-identical edit could take two screens, two confirmation places or two finalist looks. Both looks
are counted in the Bonferroni 4, so no false pass follows. But it wastes slots, and a pair with split results is the
kind of thing argued after a result.

**Fix (already accepted).**
- In `resolve()`, compute the identity from `sorted(touched)` instead of the spec, together with family and model. The
  canonical body is the sorted list of `[tensor, dtype, kind, style, fstr(v)]`.
- R0's identity changes, so update PREREG line 148.
- Keep the spec as a label.
- At P2, the pod applier already hashes the patched shard 11:
  - if the hash equals the base's, the candidate is REFUSED as a no-op, before any server starts;
  - if it equals an earlier candidate's, the candidate is that candidate's duplicate, recorded and not run.
  - This catches coincidences after rounding, such as a Gemma gain whose entries are all −1 (`s·0 − 1 = −1`, checked:
    unchanged at 0xbf80).

### A7-2 · the normal-range test comes after rounding: CONFIRMED · desk NIT (Astra MAJOR)

**Planted values** (`family.rne`):

| input | result |
|---|---|
| BF16 max 0x7f7f + 1 | 0x7f7f |
| BF16 max + just under half an ulp | 0x7f7f |
| BF16 max + exactly half an ulp | REFUSED |
| F32 max + 1 | 0x7f7fffff |
| BF16 max × 11/10 | REFUSED |
| min normal × 9/10 | REFUSED |
| 2^-126 − 2^-135 | 0x0080 |
| 2^-126 − 1.5·2^-135 | REFUSED |
| −1/2 + 1/2 | 0x0000 |
| base −0 (BF16 or F32) × 21/20, plain | +0 (0x0000 / 0x00000000) |
| subnormal or infinite base | REFUSED |

**What this shows.**
- At the top, the code is exactly IEEE round-to-nearest-even overflow: a value beyond max that rounds back is kept, a
  tie or more refuses.
- At the bottom, it is stricter than IEEE. It refuses some values that IEEE would round up to the smallest normal,
  because it rounds at full precision and then checks the exponent. That gives a refusal, never wrong bytes.
- Zero is canonicalised to +0. A torch second reader computing `-0.0 * 1.05` keeps −0. If P2 compares bits, that
  candidate fails P2, which is fail-safe.

**Why NIT.** dt_bias, A_log and the norm gains are O(1–10), nowhere near 3.4 × 10³⁸ or 1.2 × 10⁻³⁸. Every refusal
happens at the desk, before any run.

**Fix.** Replace PREREG lines 140–141 with:

> **Rounding.** One exact rounding to the stored dtype, to nearest, ties to even. The range test is on the rounded value
> at full precision: a value that does not round to a finite normal number (or zero) is refused, never clamped. This is
> IEEE overflow at the top and stricter than IEEE at the bottom. A zero result is stored as +0. A base value that is
> subnormal or not finite is refused.

P2's second reader compares values, treating −0 and +0 as equal, or states the +0 rule.

### A7-3 · runtime use of the Q/K gain was not verified: PARTLY · desk MINOR (Astra MAJOR)

**At the time of the report this was true.** `PHASE-A-REPORT.md` lines 62–64 flagged the fused kernel as unread.

**For q/k it is now closed** by `QK-NORM-READ.md`:
- vLLM v0.33.0 (3a4d82f5): `qwen3_next.py` lines 370–371 and 415–427;
- `fused_qk_norm_rope.py` lines 70, 92 and 95–96 load `w + norm_beta` with `norm_beta=1.0`.
- So both paths compute x·inv_rms·(1 + w), and `y = rne(s(1+x) − 1)` scales the effective gain by s.
- This also settles Astra's "load-time +1" alternative. The +1 is added in the kernel at run time, so raw storage holds
  w.

**Still not on record, with file and line:**
- `linear_attn.norm`'s plain x·w (PREREG line 134);
- which norm class `input_layernorm`, `post_attention_layernorm` and the final norm use in `qwen3_next.py`, including
  any fused add+norm path.

README line 54 cites `layernorm.py` line 171 for the Gemma class only.

**Why MINOR.** Every claim binds bytes: the frozen spec maps to the patched shard by P2, and the replayer runs those same
bytes. A wrong convention would mislabel what an edit means ("gain × s"); it could not create a pass.

**Fix.**
- Before the first `linear_attn.norm` candidate is admitted, the desk writes a reading like QK-NORM-READ, with file and
  line, for that norm and for the three Gemma-style layer norms, as was done for Q4.
- Drop the in-place path from the rules. The README already recommends the reload path only. Then the "raw storage"
  question cannot arise.

### A7-4 · one fingerprint cannot show every term was served: PARTLY · desk MINOR (Astra MAJOR)

**True.** One 8-token greedy fingerprint shows that a different model was served, not that each term acted.

**Not confirmed: the timestamp.** `tools/qwen-stage3-record.py` (lines 289–292) compares only the `logprobs` field
(`fp_key`), so the `utc` stamp cannot break equality.

**Weak in practice.**
- On the reload path the engine loads every byte of the patched shard, and P2 binds those bytes.
- A term that the engine "ignores" is A7-3's question, settled by reading the source, not by more fingerprints.
- The in-place concerns (fused buffers, cache carry-over) apply only to the optional path.
- A real edit that leaves the fingerprint unchanged fails K6 and is REFUSED. That is fail-safe, though it could refuse
  a tiny single-layer edit.

**Fix.** K6 row:

> the greedy `logprobs` of a fixed prompt differ between the base's server and the candidate's (the field compared is
> `logprobs` only). Re-serving the base reproduces the base's own fingerprint. K6 shows that a different model was
> served; that each term acts is P2 plus the source readings.

The rules certify on the reload path only.

### A7-5 · admission is not total: CONFIRMED and extended · desk MINOR (as Astra)

**Evidence** (`family.py check`):
- `"op": ["dt_shift"]` → `TypeError: unhashable type: 'list'` (line 179).
- `"group": {"g": "ALL"}` → `TypeError: unhashable type: 'dict'` (line 191).
- A list-valued `target` is caught as REFUSED.
- A duplicated `"value"` key is silently last-wins: the candidate is ADMITTED with `"value": "1/4"`.
- **Extended: `"value": "1e999999999"`** makes `Fraction()` build 10^999,999,999. `check` was still running after 120 s
  and was killed. (`1e200000` takes 0.06 s.)
  - On the self arm, admission runs on the billing pod (`self_propose.py` calls `family.check` for each item), so one
    such sample could stall a paid round.
- The `ranges()` docstring describes file offsets but returns data-relative `data_offsets`. That is a docstring nit; the
  selftest derives the data start separately.

**Fix**, in `family.py`, before any lookup:
- `isinstance(op, str)`, and the same for `group` and `target`.
- `value` must match `^-?\d{1,2}(/\d{1,2})?$|^-?\d?\.\d{1,3}$`, else REFUSED. The grids need nothing longer.
- The CLI loads with `object_pairs_hook` and refuses duplicate keys.
- `check` turns any exception into `{"verdict": "REFUSED", "why": "malformed: …"}`.
- Add three planted refusals: a list op, a duplicate key and `1e999`.

## Section 8: independence and replay

### A8-1 · an author replay has an interest: CONFIRMED · desk MAJOR (as Astra)

**Evidence.** PREREG lines 371–375 set no deadline, no rule for a partial or adverse attempt, and no limit on retries.

**Fix.** Replace the replayer bullet's second sentence onward with:

> The replayer order is fixed in FINALISTS.json before test-1 is unlocked: the paper's authors, then one named outside
> replayer. Each has 30 days from the invitation. X1 is decided on the first complete run they deliver for each
> finalist. They state how many runs they started, and every run they deliver is published. A fallback replaces the
> authors only if the authors decline or deliver nothing in time. If the authors replay, the row says so ("replayed by
> the paper's authors").

### A8-2 · X1 lacks a verifiable record: CONFIRMED · desk MAJOR (as Astra)

**Fix.** Add to row X1:

> X1 counts only if the delivered record passes our own integrity checks:
> - the base shards' and the patched shard 11's sha256 equal ours (P1, P2);
> - the prompts' and seeds' sha256 equal ours (P3);
> - the serve arguments and vLLM version are S82's (P4);
> - the two fingerprints differ (K6);
> - each test-1 id has exactly one response, with its finish reason and token count.
>
> A record that fails any of these leaves X1 REFUSED.

Astra's longer list (funding, signatures, a conflicts registry) is ceremony beyond what the row needs.

### A8-3 · the claimant controls the evidence: CONFIRMED · desk BLOCKER, closed by stating it

**Evidence.**
- The operator draws the sets, holds the passphrases, approves the pods and runs the desk.
- So a hidden look, a private pod or an unpublished attempt cannot be excluded by anything in these rules.
- The PREREG's opening (lines 15–18: "the test set is fixed by a committed secret before anything is seen") and the
  guarantee sentence imply more than custody by the claimant can deliver.
- There is also a tension between "Nothing in this lane is sent, posted or announced without the operator's word"
  (line 380) and "No result is dropped" (line 276).

**Why the BLOCKER closes with words.** Machinery cannot close it short of a third-party custodian. The rules must
state it, and add the one cheap external record available.

**Fix.** Add to "What this lane cannot establish":

> - **Custody is ours.** The operator draws the test sets, holds their passphrases, approves every pod and runs the
>   desk. Nothing here proves that we did not look at a test set early or run a pod we did not record. What anyone
>   can check:
>   - each set is the draw from its committed salt;
>   - the rules, the code list, SEALED.json and FINALISTS.json predate each unlock by OpenTimestamps;
>   - RunPod's own pod and billing list for the account, over the lane's whole window, is published, and every pod in
>     it appears in the record;
>   - an outside replayer re-runs each passing finalist.
>
>   Every record is pushed whatever it says. The operator's word governs announcements, never publication of the
>   records.

An optional stronger step: run X1 on test-2 instead of test-1. Then a hidden look at test-1 could not carry into the
replay. It doubles nothing for us and changes only which set the replayer receives.

### A8-4 · the generation input contains the answers: PARTLY · desk NIT (Astra MAJOR)

**True.** Stage 3's draw rows carry `answer` (draw.py lines 102–105), and the pod receives that file.

**But the answers are not secret.**
- The gold answers are public in the DeepScaleR pool.
- test-1 is published, answers included, before session 2.
- The pod's code is ours, public and hash-checked (A3-6).
- The client renders only problem + instruction (client.py lines 97–100).

So there is nothing to leak. The self arm's packets need answers on the pod in dev by design.

**Fix (hygiene).** In test sessions, the generation file carries `id`, `problem` and `seed` only. P3 hashes that file,
and grading is the desk's.
