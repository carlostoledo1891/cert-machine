# The desk's answers to the second reader's findings on the freeze (3 December 2026)

The reading: `work/FINDINGS.md` (GPT-6.2 Astra through the Codex CLI, from `TASK.md`, 10:28 to 10:51 UTC; read-only,
no network). Each finding was checked against the file or line it names before it was answered; "confirmed" means
the desk saw the same thing. Where an answer changes or declares something, it is in amendment A5 of the rules
(`../PREREG-draft.md`), committed and stamped before test-1 is unlocked. No finding changes a finalist, the order, a
look or a level; the reader re-derived all of them and says so.

| # | severity | the finding, in short | the desk's check | what we did |
|---|---|---|---|---|
| 1 | BLOCKER | the planner accepts a part of session 3's qualifiers; the rest would be lost | confirmed (`plan.py` compares a prefix; two sentences of the rules contradict each other) | A5.1: session 3 runs the complete qualified queue, funded whole at the create, or waits for money; the contradicting sentence is withdrawn |
| 2 | BLOCKER | rows X1/X2 as written and the frozen recorder disagree on when a replay is REFUTED | confirmed (`reverse_beats` asks δ_best < 0 in X rows too) | A5.2: the recorder's rule holds, as the reader recommends; when only the bound keeps a replay from REFUTED, the public sentence says so with its p |
| 3 | MAJOR | round 2's proposers were given the unscreened round-1 proposals and the proposers' rationales | confirmed (both briefs; five packets) | A5.3 declares it and the example (claude-r1-4 became claude-r2-1, the efficiency finalist); the effect cannot be recovered |
| 4 | MAJOR | session 2's once-only and cost controls rest on what the desk writes into the manifest | confirmed | A5.4: the manifest is committed before the unlock (sha256 9906dccb…); "started" is defined at its earliest moment; no second pod on test-1 after it; the start command and the logs are stated |
| 5 | MAJOR | A4's replay note leaves out the announcement and the 30 days; "weakens only our claim" is not exact | confirmed | A5.5 corrects A4 and restates the replay's conditions and what will be published |
| 6 | MAJOR | balance reads missed A2's 30 minutes several times | confirmed from the three watch logs | A5.6 declares the gaps; in test sessions each hand-back logs balance, remaining projection and stop decision, and no question holds the loop |
| 7 | MAJOR | a later failed second computation would clear a finalist's test-1 rows | confirmed in `record.py` (prospective) | A5.7: the test-1 record as committed is pinned and kept; session 3's queue is read from it alone |
| 8 | MAJOR | the planner mislearns the rate of a two-set arm in session 3 | confirmed in `plan.py` (prospective) | A5.1: the whole queue is funded at the create from the calibration's rates, so a started arm has its time; the code is not changed in this stage |
| 9 | MINOR | `paired_across_sessions` is false for dev-B pairs that do cross sessions | confirmed | A5.8 and `corpus/weight-edits/packets/INDEX.json` state the two source sessions of each pair; the frozen bytes are unchanged |
| 10 | MINOR | `spec_sha256` repeats the identity; the efficiency rule's prose omits P2, K6 and the seal | confirmed | the submitted files' sha256 are in the index; the three predicates were applied (the reader re-derived the table) |
| 11 | MINOR | the dev record's CODE rows say failed though the bytes match | confirmed | A5.8: no frozen pin existed then; with FINALISTS.json's pin all three pass. HANDOFF's "integrity rows pass everywhere" was inexact on this stored flag |
| 12 | MINOR | no Node on the pods; the desk's quick controls skip the slow case; the known G2 vector runs last | confirmed | A5.8: before any test answer is graded the desk runs both graders' full controls and the known vector, and keeps the outputs |
| 13 | MINOR | packets exist for six arms only; the self specs live in the run folder | confirmed | an index of all fifteen practice arms (spec, keys, answer files, how to rebuild a packet) instead of 200 MB of derived files |
| 14 | MINOR | round S1 counts 10 duplicates; there are 11 | confirmed in `runs/1c/self/S1/admission.json` (identity e304fb03… twice after the last slot) | A5.8 gives the corrected count and classes; the commit message of 9cb1a4c4 ("10 duplicates of committed agent proposals") is wrong by one in each sense |
| 15 | MINOR | A3 calls an unsettled US$19.33 the bill; no account-wide provider list | confirmed | A5.8; `corpus/weight-edits/runpod-billing.json` is RunPod's account-wide pod billing list for the window (three pods, US$58.11) |
| 16 | MINOR | A1's "on any problem" is too broad | confirmed (Stage 3's arm C, 28 November) | A5.8 narrows it to this lane's draws |
| 17 | NOTE | one base fingerprint capture in 1a cannot show a repeat within the session | confirmed | A5.8 says so; session 2's record will state its count |
| 18 | NOTE | a second pull workflow and a manifest builder are desk tools outside the code list | confirmed | A5.8 lists the desk tools; none grades or selects |

What the reader checked and found in order is at the end of its file: the regrade (no disagreement between the two
graders on 5,390 answers), the confirmations and finalists, the efficiency table, the pins, the three finalists' keys
across every record, the proposal rounds, the packets, the self prompts, A4's calibration and the planner's funding
check at US$51 (32,473 s projected of 33,611 s).
