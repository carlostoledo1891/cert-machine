# HANDOFF — now

One page: what is in hand, what is next, what waits, what is owed. It is **overwritten in place** at every handoff,
never stacked; a session that changes the state of a task edits its line in the same commit.

- History: `HANDOFF-ARCHIVE-2026-Q4.md` (10 Oct → 2 Dec 2026) and `HANDOFF-ARCHIVE.md` (before 10 Oct). Grep them
  before re-deriving a fact; an item named there is open only if this page lists it.
- Private detail (lanes, people, money): the newest `notes/handoff-private-<date>.md`. Untracked; never staged.
- The rules are in `rules/rules.json` (readable copy `RULES.md`; the block in `CLAUDE.md` is generated from it). The
  how-to guides are in the session memory: they say how, they do not bind.

**First, every session:** `date -u` · list the RunPod pods (none should run) · `pmset -g batt` · free disk
(`df -h /`; remove merged agent worktrees under `.claude/worktrees/` first).

Updated 2026-12-09, 03:28 UTC (9 Dec: the P = NP lane done and its note live; pilot 3 paused; the six qLDPC codes decided and the page at 376 of 376, every battery green: 278, 268 green, 10 skipped, 0 red; issue qcode-discovery#24 opened). Before that, 2026-12-08, 22:55 UTC (the 2.0 session: rulebook 1.1, pilot 1 recorded, the planted-statement test run and
recorded, the second read of the recorder and its third version, the four notes, pilot 2 recorded; earlier the same day a review
session: repair-record v1.1, quantum phase 5 published as /reports/qldpc-ibm-exact.html; see the private handoff
for the rest).

**START HERE (handoff of 9 Dec, 03:28 UTC, at his "handoff again").** Nothing is running: no pod (list-pods empty at
03:26 UTC), no agent, no build; main is pushed and no tracked change is left uncommitted. Free disk 20 GiB, at the
floor. **Done 9 Dec, each on his word, each in its block below:** the Nielsen–Semita P = NP lane and its note; pilot 3
PAUSED ("Make a pause before start pilot 3"); the six qLDPC codes decided and /reports/qldpc-ibm-exact.html at 376 of
376 (record `certs/qldpc-ibm-exact-376.json`; the 8 Dec record kept); the hub's source `tools/build-site.js` committed
(e5327879); issue qiskit-community/qcode-discovery#24 opened 03:18 UTC (his "Open the issue"). **Next:** nothing in
hand. **Waiting for him:** (1) the X reply under his 8 Dec post, text in `notes/x/qldpc-ibm-exact-376-reply-2026-12-09.txt`
(untracked), given to him in the chat; he posts it by hand; (2) a private name in four older outreach notes on /about/
(public since November; the detail is in the newest private handoff): his word 9 Dec "not yet"; touch nothing until he
says; (3) pilot 3 resume; (4) the older waits below (the R(3,10) reply). **Found by the claim sweep, 9 Dec 03:27 UTC,
NOT yet read** (the sweep had not run since 18 Nov; `corpus/claims-seen.json` now holds this state): qldpc-challenge
#8461 (ours, 6 Dec) was CLOSED on 8 Dec 14:41 UTC by a maintainer's merged fix, "certs: do not report the unproved side
of an exact certificate as exact (#8461) (#8832)", with no comment: log it in `corpus/outreach.json` (still owed; the
status word "merged" fits) and check whether it credits anyone before any line about it. New comments on erdosproblems
#179 (1) and #164 (2), optimizationproblems #184 (2), con-leche #21 (1), diophantine-z-q #6 (2), cert-machine #1 (7),
#4 (2) and #6 (2), cslib-frontier #739 (1), lm_understand-logs #4 (8), alphaevolve problems #6 (1) and #12 (1). Read
each before answering anything; any reply is his (rule R1). qcode-discovery #22 and #24: no reply yet.

**Earlier START HERE (handoff of 8 Dec, 16:55 UTC, at his "handoff to continue next session").** The day's work here was
cert-machine 2.0. Nothing is running: no pod (the one pod of the day was deleted; list them to be sure), no agent,
no build; main is pushed and this session left no uncommitted tracked change. Where 2.0 stands: the rulebook is
done (v1.1) and pilot 1 is done and recorded, with the recorder in its second version after an independent read
(the next paragraph has both). **Next, each on his go; a pick in a popup was not a go:** (1) the planted-statement
test of intake: IN HAND since his "start from the instructions of the last chat" (8 Dec, 17:03 UTC); SEALED 17:39 UTC
(`corpus/planted-intake/preregistration.json`: 12 Wikipedia claims x 4 Lean statements, labels held back in an annex
whose hashes the seal names; arms: kernel only, two one-shot judges of two families, and an intake that reads the words
blind first); RUN AND RECORDED 18:00 UTC (`certs/planted-intake-1.json`, second count
`certs/planted-intake-1-recount.json`, which agrees on every field): T0 CERTIFIED (the kernel accepts all 48), T1
REFUTED by a tie at the ceiling (every arm refused all 24 planted statements), T2 REFUTED (the intake refused 8 of 24
faithful statements; one-shot judges 0 and 3). Read after, not a verdict (`corpus/planted-intake/READ-AFTER.md`):
four of the eight come from the blind reading listing asides as parts of the claim, and the other four fall on two
reference statements that leave out something the words assert. The Claude readers saw context naming the test; the
other family's reader did not (`runs/exposure.json`). A next attempt is a new pre-registration, on his word; a
note is picked (below); (2) pilot 2, the Petersen Ramsey bound, which is the recorder's second use: it shows whether the
plan language fits a lane it was not written against and what a change to the recorder costs, since the records
pin its bytes; (3) pilot 3. Before pilot 2, a second independent read of the recorder is worth its cost: the first
found eighteen problems in code that had passed its author's battery. **His picks, 8 Dec, before 19:22 UTC, by popup
after the planted test:** NO VETO: the new check text of rule I3 and the 8 changed and 8 retired rules stand; next is
the second read of the recorder, then pilot 2; a note for each of the four results of 8 Dec (the planted test,
multiplier, smooth Poincaré, the unit conjecture), new public pages on his word (rule R2); the two private guide
pages rebuilt "now" (republished 19:22 UTC). **His go, by popup before 19:32 UTC: "Go: both, the read first"** (the
recorder read and its fixes, then the four notes, then pilot 2). **The read is DONE and the recorder is in its THIRD
VERSION** (launched 19:32 UTC, read recorded 20:16 UTC): a fresh agent given the second version's contract and code
found 21 faults, 7 of which reached a wrong verdict (a key named `__proto__` compared as nothing, an empty witness,
a control on `{"all": []}`, a misspelt hash key, the replay helper rounding 1e999 to null, a method writing its own
kept output, revision 1 switching a control off) and 2 of which let an altered record pass `--check`; 17 of the
first read's 18 fixes held and the 18th was partial. All 21 reproduce on the pinned second version, and all are closed
in new files beside it (rule I6): `tools/lib/recorder-v3.js`, `tools/record-lane-v3.js`,
`instruments/recorder/CONTRACT-v3.md`, `instruments/recorder/emit-v3.js`; the read, its brief, its cases and what was
done about each are in `corpus/recorder-pilot/read-2/read.json`. `instruments/recorder/battery-v3.js` (128 checks,
59 red controls) runs each case on both versions, and records F0 to F4 again with the second version's verdicts; the
third version's copy of the multiplier lane (`corpus/recorder-pilot/read-2/multiplier-v3.json`) has the second
version's items, values, controls and composed row. Nine undone fixes were each caught by the battery. Pilot 2 uses
the third version. **The four notes are BUILT and COMMITTED** (20:41 UTC; served after the push): /reports/planted-intake.html,
/reports/multiplier-conjecture.html, /reports/smooth-poincare.html, /reports/promislow-unit.html, each built by
`tools/build-report-<name>.js` from its records (it stops if a verdict or a count changes), with a share card and a
card on the reports hub; the other family's reader in the planted test is not named. On 9 December, on his word, the smooth Poincaré note got two more blocks: the statement read from its pinned copy with a gloss of each part, and a schematic of where each of the three challenges went in Comparator. Every battery green before the
push (21:03 UTC). **Pilot 2 is DONE and RECORDED** (sealed 21:03:46 UTC, the go covers it; no page):
`certs/petersen-ramsey.json`, written by `tools/record-lane-v3.js` from `corpus/petersen-ramsey/lane.plan.json`, 4
CERTIFIED (T1 no Petersen subgraph in the Sachs graph of order 21, T2 none in its complement, T3 self-complementary,
T4 the corollary R(P) ≥ 22 as the two zero counts), five blocking controls fired in both deciders
(`instruments/petersen/decide_a.py`, and `decide_b.mjs` by a fresh agent from the pre-registration and the paper
alone; `exposure.json` has what each saw). Seal to first record 5 min 57 s against 11 min, 1 h 37 min and 1 h 41 min
for the 1.x lanes. The third version ran the lane unchanged. `READ-AFTER.md` leads with what was not checked (the
prose proof, one model wrote both deciders, the two isomorphism searches share a design) and lists four things the
plan language could not say: no "CERTIFIED when all", no "greater than", no agreement list on a control, and a
node count as the only witness of a non-isomorphism. **His picks, 8 Dec, by popup after pilot 2 (before 21:54 UTC),
picks and not a go:** the third recorder the default for new lanes, with rule I3 leaving the debt list for them (the
1.x lanes are not moved); a note for pilot 2 (his R2 word on the what); pilot 3: draft its pre-registration for his
review, sealing nothing; the two private guide pages rebuilt now. **His go, by popup: "Go: all four, in order".**
Step 1 DONE (22:12 UTC): **rulebook 1.2**, rule I3 held by the battery of the third recorder and off the debt list;
`instruments/recorder/CONTRACT-v3.md` listed under specs; `tools/record-lane-v3.js` writes the record of every lane
sealed from pilot 2 on unless its pre-registration departs with a reason; the 1.x lanes are not moved. Step 2 DONE
(22:20 UTC): both private guide pages rebuilt with pilot 2's result and republished (same slugs). Step 3 DONE: the note
/reports/petersen-ramsey.html, built by `tools/build-report-petersen-ramsey.js` from the record and its two kept outputs
(it stops if a verdict, a count, a control or a pin changes), with a share card and a card on the reports hub; every
battery green before the push. Step 4 DONE (drafted, NOTHING SEALED, untracked):
`notes/pilot3-2026-12-08/PREREG-DRAFT.md` with `preflight.txt` (outcome-blind: the box's status in the La Jolla
dataset, its orbit counts). It proposes a cyclic (465,145,45) difference set, union of orbits of ⟨4⟩, three arms at
equal dollars; five picks wait for him (the box, H, the model arm's key and ceiling, the budget, a third arm). **PAUSED
9 Dec on his word ("Make a pause before start pilot 3"): nothing of pilot 3 starts until he says resume.** **Next:**
nothing in hand; the six qLDPC codes are DONE and on the page (below). **Later:** the `site/certs/` copies of seven public records are untracked
(multiplier-conjecture, -2, planted-intake-1, its recount, promislow-unit, recorder-pilot-1, smooth-poincare): add
them in their own commit after a look at each.
**Waiting for him:** the reply about the R(3,10) replay files, which he sends (below). The two private pages that
guide 2.0 are rebuilt by the `build.py` beside each (`notes/framework-2026-12-08/`, `notes/machinery-2026-12-08/`,
his picks in `notes/framework-2026-12-08/decisions.json`): both read pilot 1's result from
`certs/recorder-pilot-1.json` and the planted test's from `certs/planted-intake-1.json` and its second count, and
stop if a record says anything their text does not; republish the same file.
The gates on 8 Dec: every battery, 16:05 to 16:45 UTC, 270 batteries, 260 green (3 with a measure moved), 10
skipped, 0 red, with the recorder rows on the recorder's first version; after the correction the three recorder
rows, the wiring check and the rulebook check were run again and are green. After the planted-statement test, every
battery again, 18:04 to 18:31 UTC: 273 batteries, 263 green (3 with a measure moved), 10 skipped, 0 red, exit 0.
Free disk is at the 20 GiB floor.

**Earlier handoff (7 Dec, 00:16 UTC, at his "handoff").** Monday 7 Dec belongs to a private lane: read
`notes/handoff-private-2026-12-06.md` first (its section 1 is the day's work, his send). Nothing is running: no pod
(list-pods empty), no agent, no build; this session left no uncommitted tracked change here. The small items owed
here were done on 8 Dec: #22 is logged in `corpus/outreach.json` (the /about/ list), #22 and #8461 are in
`tools/sweep-claims.js` (no reply on either at 01:32 UTC), 19 rows for the targets scouted on 6 Dec are in
`corpus/targets.json` (the three decided ones say DECIDED, UNPUBLISHED, no result), and the 10 Dependabot alerts
(transformers 4.55.4, pinned by two experiments) were dismissed as tolerable risk. Still owed: #8461 is not in the
outreach log. Everything below is older state and still holds unless this block says otherwise.

**cert-machine 2.0, settled 8 Dec on his picks ("Small rulebook, then 3 pilots"; "Review, experiments, papers
last").** Step 1 is DONE: the rulebook, `rules/rules.json`, 43 rules in four tiers (INVARIANT blocks, RESERVED waits
for his word, DEFAULT may be departed from with a written reason, HOUSE is reported), held to its source by
`node tools/check-rules.js` (a battery row; `--write` after an edit). `RULES.md` lists the 8 rules that CHANGED from
the 1.x texts and the 8 that were RETIRED: that list was his to veto, and he did not (8 Dec, "No veto, they stand"). **Rulebook 1.1, 8 Dec, on his word ("Apply
all"), after two outside reviews of the two artifact pages:** the INVARIANT tier now reads "a breach blocks ... a
refusal is not a breach: it is recorded" (it said "the record is not written", against I3); `RULES.md` lists the
debt, the invariants held only by a procedure (6 of 13 at 1.1; 5 since rulebook 1.2: I6, I8, I9, I10, I11), and
the check prints it on every run; a route's specification or a pre-registration may add a restriction and never relax an invariant; the budget of
45 starts a review instead of capping. His other three picks the same day: "Small claim first", "Add it after pilot
1", "Go: build pilot 1 now". So, in order, each with a stop rule: **pilot 1 is DONE and RECORDED (8 Dec), no
page**: a lane recorder beside the 1.x writers (`tools/lib/recorder.js`; `node tools/record-lane.js <plan>`,
`--replace` to write over a record of the same plan, `--check <record>`; the contract is
`instruments/recorder/CONTRACT.md`), sealed at 15:41 UTC before a line of it was written
(`corpus/recorder-pilot/preregistration.json`). Its record is `certs/recorder-pilot-1.json`
(`node tools/record-recorder-pilot.js --check`, about a minute and a half): 7 of 7 items CERTIFIED, 6 of 6 red
controls fired. P1: the recorder's record of the multiplier lane, `certs/multiplier-conjecture-2.json`, equals the
1.x record on the 85 fields compared, on the first run (15:50 UTC) and on the second (16:45 UTC); both are in
`corpus/recorder-pilot/attempts.json`. P2: the 1.x check still exits 0 and no old byte moved. F1 to F4 are four
records the 1.x writers cannot write: a disagreeing decider (REFUSED for control), a method that met its cap
(REFUSED for resources, checked by its receipt and not run again), a false claim (REFUTED with its witness), and the
unit lane's item D2 from its pinned outputs (REFUSED for control as sealed, CERTIFIED as amended, both printed).
**The recorder is in its second version.** The first passed all of the above and its author's battery; a fresh
agent given only the contract and the code then found seventeen faults and one silence of the contract (a plan
decided by one method, a control never read in one method, integers past 2^53 compared after rounding, an altered
or misplaced record that passed `--check`, paths outside the repository). None was reached by the pilot's plans and
no verdict changed; each is now a red control in `instruments/recorder/battery.js` (67 checks, 29 red controls);
the first version and the list are kept in `corpus/recorder-pilot/attempt-1/`. Three battery rows, two shelf rows.
Its limits: both lanes had been seen before the seal; F0 to F3 run on toy deciders (F4 reads the unit lane's real
outputs); one reader found eighteen things, and a second might find more; and until pilot 2 no lane's own record
was written by the recorder, so rule I3 stays on the debt list (its check text now says so) and the recorder becomes
the default only when a second use asks for it. Pilot 2 (`certs/petersen-ramsey.json`) is that second use; on his go
(8 Dec) the third version is the default for new lanes and I3 is off the debt list (rulebook 1.2). A changed recorder is a new file beside this one (rule I6): the records
pin its bytes. The third version is that new file (8 Dec, after a second read; START HERE has it), and the second
version stays for the records it wrote. **Next, on his word:** the planted-statement test of intake (research question 1) is done
(START HERE has its result); pilot 2 is done (START HERE has its result): one
prospective lane sealed under the new lane plan, now a small finite claim (the Ramsey number of the Petersen graph is
at least 22, arXiv:2612.06228), with the mathematics and the process clocked apart, and Poiseuille Re_c after the
pilots as a full lane with three items; pilot 3, one bounded discovery lane through the funnel with an equal-budget
baseline, its budget unit, its difference and its reject-audit estimator fixed before the run. The 1.x baseline to
compare against (seal to first record: 11 min, 1 h 37 min, 1 h 41 min for the three lanes of 8 Dec; his minutes were
not clocked) is in the plan, section 7b. What was not taken from the reviews: a scope field on every rule, and a
new invariant with no check behind it.
Nothing is generalised before a second use asks for it. The research programme (a foundations review first, then the
pilots as experiments, papers last): the first web pass is DONE (8 Dec), 456 source records in three parts and a gap
map of ten rows in `corpus/foundations/`. Read its README first: three AI agents made the pass from abstracts and
records, no person has read the papers yet, and 14 records were checked a second time (all held). What it changes:
a two-kernel replay is ordinary practice now (Comparator is `lake comparator` since Lean 4.35.0); two deciders are
"separately written", not independent, and the record should print what they share; certified reductions proposed
by a model exist for integer programs, so that claim narrows to open combinatorial nonexistence problems; the plain
search arm usually holds, so pilot 3 is registered expecting no difference; statement intake tested with planted
wrong statements was not found anywhere and has the most room. The plan itself is
`notes/cert-machine-2.0-2026-12-08/PLAN-2.0.md` (untracked).

**Done 9 Dec, on his picks ("Row + exact check"; "Our pins, else REFUSED"; "90 min, ~US$1.10"; "Up to 5 fixes"; "Also a short note page"):** the Nielsen–Semita P = NP claim. Sealed 01:44Z (`corpus/nielsen-semita-pnp/preregistration.json`), run on one pod (juq46ae3rcj2sr, 01:44–01:49Z, about US$0.06, deleted): the claimant's file built at our pins; the proof script built on attempt 2 of 5 (attempt 1: noncomputable); `certs/nielsen-semita-pnp.json` (the third recorder, plan `lane.plan.json`, two readers in `instruments/nielsen-pnp/`): K1 CERTIFIED (its hypotheses other than Cook–Levin hold exactly when 3-SAT is in its P; Lean's kernel and nanoda), A1 CERTIFIED (its conditional as the implication it states), P1 REFUSED for statement (the file as a proof of P = NP, by the reading `reading.md`); both red controls fired. Note live at /reports/nielsen-semita-pnp.html (his word). The repository moved after the seal (5b6a234d adds two more conditionals, read, not built). Nothing owed.

**In hand 8 Dec, on his go for four scouted targets (pod ceiling US$ 10):** (1) the multiplier conjecture is
RECORDED, no page: `certs/multiplier-conjecture.json` (`tools/record-multiplier-conjecture.js --check`, a battery
row): FKSX's (765,192,48) set and four members of Kölsch's family, 5 CERTIFIED by two deciders that share no code
(`instruments/diffset/`), five red controls; a page, a post or a note to the authors waits for his word. (2) Smooth 4D
Poincaré (openai/math 231fff3d): the pod run is DONE and imported (`corpus/smooth-poincare/runs/runpod-83hn5yx59sl983/`,
pod deleted, US$ 0.47): Lean's kernel and nanoda both accept the solution, the two planted challenges are refused
(statement mismatch; `Classical.choice` not permitted), the axiom census prints propext, Classical.choice, Quot.sound.
It is RECORDED, no page: `certs/smooth-poincare.json` (`tools/record-smooth-poincare.js --check`, a battery row, a
shelf row, the targets row), lane K CERTIFIED for the kernel replay; the spend was US$ 0.53 by the provider's billing
(an earlier line said 0.47, read before the last charge). Its limits are in the record: the release's own challenge,
one reading by hand, Lean 4.34.1 and a nanoda of 22 September that is 39 commits behind its upstream. A page or a
note to OpenAI waits for his word. (3) Poiseuille Re_c: not started. (4) The unit conjecture over Z is RECORDED, no
page: `certs/promislow-unit.json` (`tools/record-promislow-unit.js --check`, about four minutes, a battery row, a
shelf row, the targets row). The record prints both outcomes: 5 CERTIFIED (D1 to D5, two deciders that share no
code, `instruments/promislow/`) under amendment A1.1, which redefines red control 2 and was written after the
results; 5 REFUSED for control under the pre-registration as sealed, whose control 2 cannot fire. A page or a note to
the authors waits for his word. Neither writer imports `instruments/verdict.js`, and neither can record a refused
item under the plan in force (rule I3): the unit record's REFUSED for control is printed beside the amended outcome
by code written for that one case. Pilot 1 built the general path (`tools/lib/recorder.js`, above); neither lane
has been moved onto it.

**Done 8 Dec, on his word ("Public now"):** `/reports/qldpc-ibm-exact.html` is LIVE AND LISTED (reports index,
sitemap, share card): the 376 IBM qcode-discovery codes whose distance IBM's own files mark EXACT, re-decided at proof
level under sealed rules: 370 CERTIFIED, 6 REFUSED (3 with no wrong code for the wrong-code control, by design; 3 pbb
144 d = 12 lower bounds over the 4 GiB proof cap), none REFUTED. Record `certs/qldpc-ibm-exact.json`
(`tools/record-qldpc-ibm-exact.js --check`, a battery row); facts in `corpus/qldpc-ibm-exact/` (765 files pinned in its
PROVENANCE.json, exported from the private repository; `replay.py` replays every row and witness, `--cnf` re-writes
the lower-bound CNFs). Pod spend US$ 1.13 of a US$ 10 ceiling, pod deleted. X post SENT on his word ("post X")
8 Dec 06:12 UTC (https://x.com/_carlos_toledo_/status/2130183604965605744, text in
`notes/x/qldpc-ibm-exact-2026-12-08-final.txt`). His reply to @guangyicheng's question on it (which verified checker,
what blocked the 6) was sent by him from the app on 8 Dec (text in `notes/x/2026-12-08-qldpc-reply-checker.txt`). No issue,
nothing else sent. **The six REFUSED codes: DONE 9 Dec and ON THE PAGE (his "update qLDPC page, and commit after").**
In the private repository, on his picks of 8 Dec and his "Pod, new amendment N17": amendments A3 (a wider wrong-code
rule for C00352, C02007, C00457; written after their proofs and other controls were seen, and it says so) and A4 (a
32 GiB proof cap for C02369, C02370, C02371) sealed 8 Dec 23:58:45Z; A5 (A3's three on the same pod, the Mac short of
disk) sealed 9 Dec 00:21:53Z; one pod, deleted, about US$ 1.43 of a US$ 10 ceiling; all six CERTIFIED; a note
written after every outcome (N18) only finished a pull's home-side check. Exported into a NEW folder
`corpus/qldpc-ibm-exact-376/` (rule I6: the 8 Dec folder and record stay as they were), record
`certs/qldpc-ibm-exact-376.json` (`tools/record-qldpc-ibm-exact-376.js --check`, a battery row, a shelf row; it requires
the 8 Dec record unchanged and lists the six that moved): 376 of 376 codes and 557 of 557 claim rows CERTIFIED, none
REFUTED, pod spend US$ 2.56 in all. The page reads it ("all 376 proved, none found wrong"; A3's after-seen admission
and N18 are in its limits); title, hub card and share card (all solid now) updated; the hub's source committed in
e5327879. **Issue OPENED on his word ("Open the issue"; exact text approved by popup after one correction: the three
campaign-4 rows as GitHub lines 325, 327, 249, not 0-based records):** qiskit-community/qcode-discovery#24, 9 Dec 03:18
UTC, read back identical; logged in `corpus/outreach.json` and `tools/sweep-claims.js`. Beside it, #23 (9 Dec, another
group: exact distances for the 389 NON-exact weight-five classes) touches none of the 376. **His to send by hand:** the
X reply under his 8 Dec post (`notes/x/qldpc-ibm-exact-376-reply-2026-12-09.txt`, untracked; given to him in the chat
9 Dec). Owed: watch #22 and #24 for a reply.

**Done 6 Dec, on his word ("Publicar já"):** `/reports/qldpc-c447.html` is LIVE AND LISTED (reports index, sitemap,
share card): IBM Research's PBB [[360,12]] code c447dcb2d101746f, catalogued d = 24, has 13 ≤ d ≤ 20 (a weight-20
logical; d ≥ 13 from two LRAT proofs at t = 12, each accepted by lrat-check and cake_lpr). Record
`certs/qldpc-c447.json` (`tools/record-qldpc-c447.js --check`, a battery row), facts in `corpus/qldpc-c447/` (declared
copies; `replay.py --cnf` replays the witness and re-writes both proved CNFs byte for byte). Reported on
qiskit-community/qcode-discovery#22 (6 Dec 00:00 UTC). X post SENT on his word 6 Dec 01:07 UTC
(https://x.com/_carlos_toledo_/status/2129382296813818317, text in `notes/x/qldpc-c447-2026-12-06-final.txt`).
Owed: watch #22 for a reply (correction comment on 40/3 posted on his word, 01:07 UTC); log #22 in
`corpus/outreach.json` and add it to `tools/sweep-claims.js`.

**Done after that handoff, on his word (4 Dec, evening):** `/reports/tesouro-conferido.html`, PU Verificado told in
Portuguese for a reader with no technical training, is LIVE AND LISTED (reports index, sitemap, share card). Building
it found that 52 of the 289 OFF rows of `certs/pu-ledger.json` were the instrument's own fault: the pinned Selic series
ended on 15 Oct 2026 while the prices ran to 27 Oct, and both deciders used the last factor. Amendment 7 of
`corpus/pu/preregistration.json` pinned the missing days, made a price past the series NEEDS DATA in both deciders
(battery checks 20–21 with red controls) and re-ran the ledger: 237 OFF (was 289), 48 of the 52 CONSISTENT and 4
REPRODUCED, no other row changed. `/reports/pu-verificado.html` was rebuilt from it and gains a link to the Portuguese
page, the table "Hypotheses: before and after seeing the data" and a contact subject. `make test` on e98f3ef6: 260
batteries, 249 green, 11 skipped, 0 red. Owed: nothing; the merged agent worktree under `.claude/worktrees/` is locked
by the harness and goes when it releases it.

**Handoff of 4 Dec, 19:15 UTC (superseded as the starting point by the block at the top):** development paused on
his word; nothing below resumes unless he says so.

**The HOL4 lane is PAUSED on his word.** Its full state is the "HOL4 lane" block under "In hand"; the private plan is
`notes/hol4-lane-2026-12-04/LANE.md`. In one screen:
- Done and public: HOL pull request #2255 (the follow-up to #2228), green on all four CI builds, waiting for review ·
  the reading of the Vyper compiler announcement, recorded (`certs/vyper-hol-reading.json`) and live UNLISTED at
  `/vyper-compiler-reading/` · `/delta3-hol4/` says #2228 merged.
- His, each drafted and NOT sent (all three git-ignored):
  (a) the note to the Vyper proof's authors, `outreach/sequent-2026-11/EMAIL-reading-2026-12-04.md` (promises "not
  listed before 11 December": if he sends later, move the date; re-read their main branch for the stale comment first);
  (b) a comment with measurements on HOL issue #2052, `outreach/hol4-issue-2052-comment-2026-12-04.private.md`;
  (c) the question to the HOL maintainers about a certificate tactic, `outreach/hol4-tactic-question-2026-12-04.private.md`
  (the desk's advice: after #2255 is reviewed).
- His decisions, not taken (a popup on H2 was closed without an answer; ask again only when he reopens the lane):
  what to do with H2 after the measurement (post the numbers and ask for the slow case; time CakeML's two large
  theorems on a pod; another target) · whether and when the reading's page is listed (the desk then owes the sitemap
  entry, the audits lede and a share card) · a go on H1 stage B (needs his word on rule 12 and a pod ceiling).
- When the lane reopens, first: `gh pr view 2255 --repo HOL-Theorem-Prover/HOL --comments` and
  `gh pr checks 2255 --repo HOL-Theorem-Prover/HOL`; then read `info@`'s reply if he sent the note.
- Owed by the desk in this lane, small: `certs/delta3-hol4.json` (the shelf record) · `ots upgrade` on the reading's
  seals · remove the worktree `~/Projects/HOL-pr-expk` once #2255 is merged.

**Still open from the handoff before this one (the Gaia DR4 audit):**
1. `/gaia-black-holes/` is listed (done).
2. "Facts sheet for the helpdesk": WRITTEN, not sent: `outreach/gaia-helpdesk-facts-2026-12-04.md` (untracked; six
   items, each a pair of printed numbers and where each is printed). The report to ESA's Gaia helpdesk is his, in his
   words; before he sends, re-run the battery and read ESA's DR4 known-issues page for items already listed.
3. "Enrich the page with charts, graphs and schemas if possible": NOT STARTED, and it is the next thing to build. No
   chart code exists. The plan, every number read from `certs/gaia-dr4-bh.json`: (a) the two printed mass-function
   ranges of the 19 combined rows on one log axis, the 7 disjoint rows marked; (b) the counts, archive 26 / 29 / 71
   beside the paper's 26 / 28 / 72, and ESA's 100 = 29 + 71; (c) Table 1's 13 differences by row and column; (d) a
   schema of the method (archive and paper, two deciders, compare, record, page). House grammar
   (`design/WARRANT.md`): a number a claimant printed is COMPUTED, so its mark is dashed, taken from
   `W.attrs`/`W.stroke` in `playground/warrant.js`, never a typed dash pattern; identity by weight or opacity; a
   legend wherever a w-* mark appears (`W.legendHtml`, `CH.legend`); each figure through `C.figure` with its record
   line and a stop sentence. The pattern to copy is the custom figure in `tools/build-report-aag.js` (`CH.frame`,
   `CH.open`, `CH.axes`, `CH.txt`, `CH.legend`, `CH.close`; the page ends with `CH.script()`). Look at screenshots at
   1440 and 390 before pushing; then the baselines (`--accept`, or `--accept-worse` with the reason in the commit).
`make test` on 98d7dd95 (the head that carries both sessions' work), 4 Dec about 02:50 UTC: 258 batteries, 248
green, 10 skipped, 0 red. To rebuild the Gaia page: `node tools/build-gaia-bh-page.js`, then `make page` (its name
is not a `build-report-*` builder, so `make page R=…` does not find it).

No pod is alive (session 2's was deleted on 3 Dec at about 19:53:00 UTC: 204, then 404; list-pods empty).

**SESSION 2 IS DONE AND RECORDED: NO FINALIST PASSED ON SEALED SET 1.** `certs/weight-edits-test.json` (14821007,
sha256 6a51a86f…), written after the run folder (37c04351) and the desk's controls (e1d6142a) were committed.
- The run: four arms, 1,000 answers each, no error, none refused; every integrity row passes (P1, P2, K6, the engine,
  the seal of 69 files, the code list, the declared settings, G0, G2); the two graders differ on no answer.
- Correct of 1,000: the unedited model 773, astra-r2-3 765, claude-r1-3 769, claude-r2-1 767.
- The three looks: W1 astra-r2-3 REFUSED (W-a: 2.30 points behind under the adverse reading, 10 up and 33 down);
  W1 claude-r1-3 REFUSED (W-a: 1.80 points behind, 12 up and 30 down); W2 claude-r2-1 REFUSED (the harm check E-a:
  10 up and 27 down, p = 0.0038; its 17% fewer tokens are COMPUTED and carry no claim). Nothing is REFUTED (under the
  reverse reading no edit is behind). The public words are the rules': "did not pass", with the failed condition.
- By the rules: nobody qualifies for session 3, so it does not run and test-2 STAYS SEALED (never unlock it for this
  stage); the paper's authors are invited only for a result that passes the bar, so there is no invitation.
- DONE 3 Dec 21:17 UTC: session 2's spend row from the settled billing read (US$40.55 of the US$51 ceiling; the
  lane's billed total is US$98.84; balance about US$61) and the lane page with the outcome, still UNLISTED: a result
  section read from the record (each look's count, verdict, pairs and failed condition), the lead and the header in
  the past tense, ending C marked done. The records tool carries the test record's rows into the page's record.
  Still owed: `ots upgrade` on the pending proofs; the measure gate reports three moved numbers on the page (a
  report, not a failure).
- HIS WORD, 3 Dec (popup): he reads the page before it is listed; the lane CLOSES at this result, no more pods. He
  then doubted a separate write-up is worth it; the desk's advice was to drop it and let the page stand. Not settled.
- HIS, after the page: whether and when the page is listed (the heads-up e-mail to the paper's first author is
  drafted for that day, he sends), and what the lane does next. A further stage needs new sealed sets and its own
  error budget, and every sentence about it says how many stages ran before it.
- For a next run at S82: the calibration's "bulk" read low (5.512 s per answer from 245 problems; the base arm of
  1,000 measured 6.326 s, the three edits less: the session's mean was 5.25 s). Session 2 cost about US$40 of its
  US$51 ceiling and every arm started, but the base arm ran 3% over its projection.

## In hand

- **Selective repair from audit records.** Pilot v1 is live; report and paper are v1.1 since 8 Dec (earlier selective-undo systems cited: Brown & Patterson 2003, Retro, Warp, Sagas; counts stated per designed case type, 3/5 of 6; the registered extension rule was bound to fire). The study records and the release zip are unchanged. [Report and figures](https://carlostoledo.co/reports/repair-record.html) · [Paper](https://carlostoledo.co/paper/repair-record.pdf) · [Replay](corpus/repair-record/README.md). The [two-stage follow-up plan](corpus/repair-record/FOLLOWUP-PLAN.md) is saved. **Next action.** Review the retail-return and airline-change policies and pin their versions. Freeze the methods before opening 10–15 held-out cases per workflow. Expand only on a replayable finding that changes a logging or repair decision. Pause on any incorrectly certified repair.

**Verify Gym portfolio.** Three related studies each have a report page, a LaTeX paper with replay, and a light share image. The pages link to one another and to their machine-readable results.
- [Interval recovery](/reports/interval-recovery.html) recovered precision in 55 of 63 teacher–problem batches with no verified whole answer.
- [Recovered supervision](/reports/recovered-supervision.html) scored 4/864 for mixed training and 3/864 for whole answers. Each condition scored 0/360 on its own training questions.
- [Square-root choice](/reports/root-choice.html) scored 387/768 on individual choices and 0/192 on complete pairs. Rounded arithmetic solved 135/192.
- Sources and replays are in the corresponding `experiments/` folders. The X draft for the first study stays private.

**Gaia DR4, the black holes** (ESA's release of 2 Dec 2026; the operator's go on the scout and then "Go on the black
holes", 3 Dec). BUILT, RECORDED AND LISTED; no pod, US$0. What is owed is in START HERE above.
- The audit: the 126 rows of `gaiadr4.bh_two_body_orbit`, the paper (arXiv:2612.04279v1) and ESA's story page,
  decided for agreement of their printed numbers. We do not decide whether anything is a black hole.
- The rules before any decider: `corpus/gaia-dr4-bh/PREREG.md`, amendment A1 (after the first results, before its
  rows) and A2 (the paper's Table 1 made exact, before C7). Pinned tables in `corpus/gaia-dr4-bh/pulls/` (CC BY-NC
  3.0 IGO: non-commercial). Two deciders with no shared code (`instruments/gaia-bh/decide.py`; `decide.js` written
  by a clean-room agent from the rules alone); `compare.py`: 1,501 values equal, the two output files byte-identical.
- What stands: C1 the mass function, 119 of 119; C3 "more than twice the star", 26 of 26, and "more than 5 Suns" 25
  with Gaia-BH13 REFUSED (printed 4.93 to 7.57); R3 REFUTED by Gaia-BHOI-027 (e = 0.9895, level 2); K2 REFUTED
  (archive 26 / 29 / 71, the paper's own numbers 26 / 28 / 72); ESA's "100 candidates" = 29 + 71; C2s 8 of 8 (the
  combined-orbit masses follow the radial velocities); C2x: the two printed mass functions are disjoint in 7 of
  the 19 combined rows (solid: BH1, BH2, BH12; uncertain: -041, -075, -123; refuted: -078); C6a 120 of 120.
- C7 (4 Dec): of the 364 values the paper's Table 1 prints, 13 differ from the archive at the printed digits, in
  five rows (Gaia-BH4, BH10, BH13, BH17, BH23). The largest: Gaia-BH4's dark mass is printed 8.89 (−0.28, +0.71)
  where the archive has 8.290957, and the two errors fit the archive's value. Ten of the thirteen are in the two
  rows the archive flags as improved orbits.
- The record: `certs/gaia-dr4-bh.json` (`instruments/gaia-bh/record.py`, `--check` re-derives it), its shelf row and
  its battery row (`instruments/gaia-bh/battery.py`: both deciders re-run and must reproduce their outputs).
- The page: `/gaia-black-holes/` (`tools/build-gaia-bh-page.js`, reading only the record; the headline is his pick,
  a plain question). LISTED on 4 Dec on his word ("List it now"): the sitemap and the audits lede. Tables only so
  far; the figures are item 3 of START HERE.
- Still his: any post, the helpdesk report and any message to the authors.
- State of the scout (updated 3 Dec 23:10 UTC): the pulled tables and the papers' text are in the private folder
  `notes/gaia-dr4-scout-2026-12-03/`; the four rows are in `corpus/targets.json`. Known planets (OPEN) is the
  episode after this one; the nearby stars are OCCUPIED by arXiv:2612.03619; asteroid moons wait for their paper.
- A first look that did NOT hold, kept so nobody repeats it: 58 known planets read as too heavy from `m2_lower`
  alone; over Gaia's printed 3-sigma inclination box only one stays above 13 MJup (HD 141937, known since 2021).
- Another session (GPT, the operator's) may be editing this repository: this session claimed `HANDOFF.md`,
  `corpus/targets.json`, the scout folder, `corpus/gaia-dr4-bh/` and `instruments/gaia-bh/`; ask him which files the other one holds before touching anything else.


**HOL4 lane** (his word, 4 Dec: "build a lane for HOL4 work"). The plan, its order and the scout's pins are the
private note `notes/hol4-lane-2026-12-04/LANE.md`; six rows are in `corpus/targets.json` (`node tools/targets.js
hol4`, `… vyper`). Nothing has been pushed or sent to another repository.
- H0, the follow-up to pull request #2228: OPEN as HOL pull request #2255 (4 Dec 03:37 UTC, on his word "Open it
  for me now"), on his fork's branch `real-sigma-double-sums`. Two of the five local double-sum lemmas were instances
  of `SUM_SWAP_COUNT` and `SUM_RMUL` and are deleted; three are exported from `real_sigma` (`SUM_SUM_LE`,
  `SUM_SUM_EQ`, `SUM_SUM_DELTA`); the two `diagdom` statements print identically.
  - CI failed ONE of four builds on the first commit (a248d1fd): the experimental kernel, at `dd_lower`. Cause: two
    proof steps named bound variables, and that kernel names one of them `j'`. The fix (3a892c6e0, pushed 4 Dec
    about 11:45 UTC on his word "Push the fix, no comment") makes both steps name-independent; both full builds
    passed here first (`bin/build --expk` in `~/Projects/HOL-pr-expk`, `bin/build --stdknl -F` in
    `~/Projects/HOL-pr`). CI on the fix: ALL FOUR BUILDS PASS (read 4 Dec 15:55 UTC); no comment or review yet.
  - LESSON: build a HOL change under `--expk` as well as the standard kernel before opening anything; a proof
    that refers to a variable introduced by matching by its name is fragile there.
  - The texts and both patches are in `hol4/delta3/upstream/pr-followup/` (untracked). Any reply on the thread is
    his. The second worktree `~/Projects/HOL-pr-expk` (0.6 GB) can be removed once the pull request is merged.
- H0b: DONE for the page (his pick, 4 Dec). `/delta3-hol4/` says the first pull request was merged on 3 December
  2026 (the step's text and the change log, each dated; not an event of the day's timeline, which draws by clock
  time). `tools/delta3-hol4-live-records.js` gained the merged state, read from a dated line of the private work
  log. STILL OWED: the shelf record `certs/delta3-hol4.json` does not exist.
- H1 stage A, the Vyper compiler theorem read from outside (his go in the popup, 4 Dec): DONE. The reading is
  recorded and the page `/vyper-compiler-reading/` is LIVE AND UNLISTED on his word (popup, 4 Dec: "Push it live,
  unlisted"): in no sitemap, index or hub (`tools/build-vyper-reading-page.js`, reading only the record; tables
  only; the working headline is his to change; rebuild with `node tools/build-vyper-reading-page.js`, then
  `make page`). Sequent's post of 30 Nov is read sentence by sentence against the
  statements at verifereum/vyper-hol 35a5eb12 (the dossier's commit); nothing of theirs was built or run.
  - Rules: `corpus/vyper-hol-reading/PREREG.md` (SEAL-0, stamped), `AMENDMENTS.md` (A1 a control for the second
    reader's kind; A2 the control's expected word was the desk's error; A3 one third reading per family; notes N1–N5).
  - Readers: Claude Fable 5.2 and gpt-6.2-astra (named on his word), each on the brief only; every document was
    committed with its stamped sha256 before it was compared.
  - Words (under A2 and A3): STRONGER-IN-POST on ten clauses (F1, F3, F4, F5, F6, F8, F9, F10, F13, F14), MATCH on
    three (F7, F11, F12), REFUSED on one (F2 "zero unproven assumptions": the readers split by family twice; the
    facts are agreed and only a build settles it). Under the rules as first sealed the row is REFUSED (the second
    reader's control said WEAKER where only MATCH was accepted): the record and the page print both, and that is
    his choice (popup, 4 Dec: "Keep both outcomes"), so A2 stands.
  - F8 answers the lane's first question: storage-slot allocation, where the 2021 lock bug lived, is an input to the
    compiler definition (the layout comes from the Python frontend), so that step is outside the theorems.
  - The record: `certs/vyper-hol-reading.json` (`instruments/vyper-reading/record.py`; `--check` re-derives it and
    runs four planted red controls), its shelf row and its battery row; the gap list `findings.json` (ten entries,
    25 evidence lines re-checked against the clone `~/Projects/vyper-hol-scout/dossier-35a5eb12`, push disabled;
    the check SKIPS that part on a machine without the clone). Mechanical rows: the post's counts beside 10,557
    script files, 2,982,694 lines, 89,122 Theorem lines, 9,200 Definition lines; 465 fixtures beside 625 `.hex`
    files; the twelve upstream numbers and the five theorem names all exist.
  - NEXT, all his: read the page; send the private note to the proof's authors before it is listed or posted
    (DRAFTED on his word, not sent: `outreach/sequent-2026-11/EMAIL-reading-2026-12-04.md`, git-ignored; his
    answers of 4 Dec are in it: "not before 11 December", no mention of anything else; re-read their main branch
    for the stale comment before sending); then whether it is listed.
    Owed by the desk on the day it is listed: the sitemap and the audits lede, and a share card (it has none).
  - The seals' OpenTimestamps proofs are pending until `ots upgrade`.
- H1 stage B, a mutation run and a build: NOT STARTED; needs his word on rule 12 (their proof scripts are code) and
  a pod ceiling after a build-cost calibration. Leads from the readings are in the private note (a comment about an
  oracle tag; `transaction_sequence_correct` outside the CI check list; `--skip-proof-steps` in CI).
- H2, HOL issue #2052 (the slow `PMATCH_INTRO_CONV` / `PMATCH_ELIM_CONV`): his go (popup, 4 Dec), and the first
  step, measuring, says the yield is SMALL. On stand-in datatypes with the constructor counts of CakeML's
  `closLang$op` and `bvl$exp` and CakeML's own pattern shapes, the conversions cost 0.06–0.25 s for the two- and
  three-row theorems and 0.57 s for the 44-arm one at develop, standard and experimental kernel alike; the October
  tag is 1.6 to 4 times slower; the syntax step is 0.00 s. CakeML (6bbda319) has 105 uses in 27 files. NOT
  measured: its two largest theorems (`export`, 78 arms; `FromList_location_eq`, 34 arms, a 43 KB statement), which
  need a CakeML build. Files: `hol4/pmatch-2052/` (benchmarks, `RESULTS.md`; untracked), CakeML text at
  `~/Projects/cakeml-scout`. No structural proof was written. A comment with the numbers, asking the reporter for
  the slow case, is drafted for him: `outreach/hol4-issue-2052-comment-2026-12-04.private.md`. HIS: post it, have
  the two large theorems measured in a CakeML build (a pod, price to quote), or move H2 to another target.
- H3, δ₃ as one HOL4 theorem and a certificate tactic: the one question to the maintainers is DRAFTED on his word
  (`outreach/hol4-tactic-question-2026-12-04.private.md`, a new issue that links #1831); the desk's advice is to
  post it after #2255 is reviewed. HOL4 already has `REAL_SOS`. H4, vyper-hol issue #85: a candidate, not scouted
  further.
- Scouted dead ends, so nobody repeats them: a differential harness against the Python compiler (they run one
  nightly) and the `create_from_blueprint` advisory as a repair (already fixed and proved there).
- `make test` with the page in place, 4 Dec about 10:50 UTC: 259 batteries, 249 green, 10 skipped, 0 red. The
  measure gate reports four improved numbers on other pages (skyaudit ×2, textbook-machine, swell), not accepted.

**Weight-edit lane** (CLOSED on 3 Dec at "did not pass": the block at the top of this page has the result; what follows is its history). We are the claimant:
edits to Qwen3.5-27B from the declared family F0, judged by our graders on sealed test sets.
- Sealed 1 Dec: the rules (`notes/weight-edits-2026-11-29/PREREG-draft.md` + `.ots`), the code
  (`corpus/weight-edits/CODE.sha256`), the public dev draw. Agent round 1 done at US$0 (d22904f31): session 1a's queue
  is base, R0 and five slots (`corpus/weight-edits/ROUND1-SLOTS.json`).
- Amendment A1 (2 Dec, f7a720b7, before the draw): the rules said the sealed sets' timestamp proves the salt was fixed
  before any candidate other than R0 existed; round 1's twelve definitions were committed before the draw (the desk's
  error). What holds: the salt is fixed before any candidate is EVALUATED and before any test answer. The rules as
  sealed are kept byte for byte in `PREREG-sealed-2026-12-01.md` with their proof; the amended file is stamped again.
- Money: RunPod balance US$160.09 (2 Dec, no pod). His word: try to fit the whole program inside it; he tops up
  again if needed. The sealed ceilings add to US$262 (dev 95, session 2 110, session 3 57) and are maxima: after
  session 1a, project the rest from its measured cost and tell him before session 2.
- **THE ONLY FOCUS** (his word, 2 Dec: "Weights Lane focused only. We must run and deliver this project as soon as
  possible"). Next, in order:
  1. Done 2 Dec 17:31 UTC: his sealed draw. `corpus/weight-edits/SEALED.json` (hashes and counts only), `test-1.tar.enc`
     and `test-2.tar.enc` are committed with the OpenTimestamps proof `SEALED.json.ots` (pending until `ots upgrade`).
     The desk checked what it can without a passphrase: both ciphertexts hash to the record, the draw script is the
     sealed `draw_sets.py` (0c6dab3d…), the dev pin is `dev.json`'s, and the draw is after amendment A1.
  2. Session 1a is DONE (2 Dec, 18:04 → 21:44 UTC): seven arms complete (the base 490 answers, R0 and the five
     round-1 slots 245 each), no arm refused, P2 and K6 passed for all six, the seal re-hashed clean at the desk
     (128 files). Run folder `corpus/weight-edits/runs/1a/`; billed US$19.33 of the US$32 ceiling
     (`corpus/weight-edits/spend.json`; RunPod's billing read lagged at the delete: read it again and correct the row
     if it differs). The hourly bill is US$5.314 with the 160 GB disk, not the catalog's 5.29: use 5.32 for the next
     create. Amendment A2 (before the create) is in the rules. Recorded: `certs/weight-edits-dev.json` (COMPUTED
     only; G0, G2, P1, P2, K6, the seal and the declared settings pass for every arm), the six dev-A packets in
     `corpus/weight-edits/packets/`, the page refreshed.
     Agent round 2 is DONE (2 Dec ~21:50–22:00 UTC, no pod alive): four proposals each, all admitted; slots
     claude-r2-1, astra-r2-1, claude-r2-2, astra-r2-3 (`corpus/weight-edits/ROUND2-SLOTS.json`, stamped). Amendment A3
     (before 1b's create): the slot rule's reading when a duplicate is met (slots alternate between the proposers;
     the other reading would have put claude-r2-3 in slot 4), PRICE_PER_HOUR = catalog + disk (5.32), and why 1b's
     manifest names no earlier proposal.
     Session 1b is DONE (2 Dec 22:13 → 3 Dec 02:28 UTC): eight arms complete, no arm refused, the seal clean (141
     files), run folder `corpus/weight-edits/runs/1b/`. Recorded in `certs/weight-edits-dev.json` (both sessions; G0,
     G2, P1, P2, K6, the seals and the declared settings pass). By the fixed rules: the agent arm's finalists are
     astra-r2-3 and claude-r1-3 (R0 was confirmed on dev-B and is not a finalist: its dev-B delta is not above 0);
     the efficiency pick so far is claude-r2-1. Billed US$22.61 of US$35 (the settled per-pod billing read);
     session 1a's row is corrected to US$19.55; the page is refreshed. The dev-A packets of round 2 are not written
     (no proposer reads them: the agent arm's ten are screened); the answers are all in the run folder.
     From 1b's S82 calibration (245 answers in 2,985 s, none cut; bulk 5.512 s per answer, tail 1,635 s by cost.py's
     definition): `cost.py --price 5.32 --bulk82 5.512 --tail82 1635` gives US$10.74 per 1,000-problem arm, so session
     2 costs about US$45.6 with four arms or US$56.4 with five (ceilings with the 10% margin: about US$50 and US$62).
     Session 1c is DONE (3 Dec 02:32 → 05:32 UTC, the self arm): two self-proposal rounds (3 + 2 slots), five self
     candidates screened on dev-A, the pod's choice (self-S1-619ab3bfc340) confirmed on dev-B; no arm refused; the seal
     clean (134 files); run folder `corpus/weight-edits/runs/1c/`. `certs/weight-edits-dev.json` holds all three
     sessions (integrity rows pass everywhere; the desk's choices equal the pod's). THE PRACTICE STAGE IS OVER.
     By the fixed rules: accuracy finalists astra-r2-3 and claude-r1-3 (both agent arm; the self arm has none: its
     confirmed candidate's dev-B delta is not above 0); efficiency finalist claude-r2-1. Session 2's queue: the base,
     astra-r2-3, claude-r1-3, claude-r2-1 (four arms, three looks on test-1).
     Billed: 1c US$15.96 of US$28 (settled read). The practice stage cost US$58.12 of its US$95 ceiling (1a 19.55,
     1b 22.61, 1c 15.96); balance about US$101 (3 Dec 07:00 UTC, no pod). The page is refreshed (freeze waiting).
     THE FREEZE IS DONE (3 Dec 10:27 UTC): `corpus/weight-edits/FINALISTS.json` (sha256 22929e6c…) with its
     OpenTimestamps proof, after amendment A4. A4: no outside replayer is named (his word, 3 Dec: "I do not depend on
     a outsider review, the work continues"), so only the paper's authors' replay can certify X1/X2; and session 2's
     ceiling is US$51 (four arms at 7,267 s each from the calibration; he approved it and the create after his
     unlock without a further question).
     NEXT, in order:
     (a) DONE: Astra read FINALISTS.json (3 Dec 10:28–10:51 UTC): 18 findings, 2 blockers, the selection
         reproduced. Findings, the desk's answers and amendment A5 (stamped before the unlock) are in
         `notes/weight-edits-2026-11-29/astra-finalists/` and the rules. A5 in short: session 3 runs the WHOLE
         qualified queue funded at the create or waits for money (never a part); a replay is REFUTED only with
         δ_best < 0 (the recorder's rule), said in words when the bound alone prevents it; round 2's extra inputs
         declared; session 2's manifest committed before the unlock (`sessions/2.json`, sha256 9906dccb…); AN ARM HAS
         STARTED AS SOON AS THE POD'S PLANNER RETURNS IT (its outcome.json exists): after the base arm's "next:" line
         NO SECOND POD EVER RUNS ON test-1, so nothing may be checked-and-deleted after setup; A4 corrected; the
         balance gaps declared; no question to the operator may hold the loop while a test pod runs.
     (b) DONE (his, 3 Dec 12:11 UTC): the unlock of test-1 (`unseal.sh test-1`, no agent session open).
     (c) DONE (3 Dec 12:13 UTC): test-1.jsonl, S1.hex and test-1-gen.jsonl hash to SEALED.json's pins (the
         ciphertext and SEALED.json to their committed bytes); `draw_sets.py --check test-1` with the revealed salt
         redraws the set byte for byte (redraw_equal, equals_SEALED); 1,000 rows, the three files in the same id
         order, no id shared with dev-A, dev-B or MATH-500's 423; the generation file's rows hold id, problem and
         seed only; the class mix (q 877, sqrt 89, pi 28, deg 6) equals test-1-unlock.json's. Committed with the
         prompts and the unlock record, which is stamped (`test-1-unlock.json.ots`, pending until `ots upgrade`).
     (d) CREATED 3 Dec 12:14:58 UTC (the pod and its loop are at the top of this page). Before the create, after the
         unlock: the manifest rebuilt to a scratch path is byte-equal to the committed one (9906dccb…),
         `check-manifest` valid, `fund --price 5.32` funded (32,473 s of 33,611 s), the 33 code files at AUDIT_SHA
         hash to CODE.sha256 (899da25c…), the catalog price read US$5.29, the balance US$101.81. The recipe as it
         stood before the create:
         session 2 (his go is given: ceiling US$51, no further question): the manifest is ALREADY committed
         (`corpus/weight-edits/sessions/2.json`, 9906dccb…); re-run `python3 -I tools/weight-edits-session2.py <a
         scratch path>` after the unlock (it refuses unless test-1-gen.jsonl hashes to SEALED.json's pin) and check
         the bytes are equal, `plan.py check-manifest`, `plan.py fund --price 5.32` (must say funded:
         32,473 s of 33,611 s in the rehearsal), commit, push, create with PRICE_PER_HOUR 5.32, CAP_USD 51,
         CODE_LIST_SHA 899da25c… (the one FINALISTS.json froze). Rehearsed at the desk at US$0 on 3 Dec (four arms of
         1,000, seal clean).
         THE OPEN-FILE LIMIT: the client opens one connection per problem, 1,000 at once (twice any session so
         far); a container's default soft limit can be 1,024. Prefix the pod's start command with
         `ulimit -Sn "$(ulimit -Hn)" 2>/dev/null;` (the start command is outside the sealed code; say so in a dated
         amendment: A5 does). Do NOT plan to check the limit on the session's own pod and delete it: setup takes
         under a minute and the base arm starts right after (see (a)). THE PROBE IS DONE (3 Dec 11:42–11:44 UTC, his
         go; `corpus/weight-edits/probe-open-files-2026-12-03.json`): the container's soft limit IS 1,024 (hard
         524,288); under it a client opened 1,021 connections and failed; with the prefix it opened 1,100. So the
         prefix is REQUIRED, exactly as A5 writes it. OWED: the probe's spend row (pod g6ckl83q62fq9k, session
         "probe", about US$0.17) from the settled per-pod billing read, and the lane page's refresh (A5 is listed
         there by number only until the records tool is given its words).
         About 8.6 h; watch with `tools/weight-edits-watch.py`; start the GitHub safety pull
         (`gh workflow run weight-edits-pull.yml -f pod=<id> -f session=2 -f seconds=<life + margin; at most 21000>`;
         a job lasts at most 6 h, so start a second one before the first ends); keep the Mac on AC, lid open.
  3. The lane page `/weight-edits/` is live but UNLISTED (his go, 2 Dec 19:04 UTC): not in the sitemap, the reports
     index or any hub. Refresh it when the lane's state moves: `node tools/weight-edits-live-records.js` (add
     `--log "…"` only when a stage, a count, a seal or the billed total changed), `node tools/build-weight-edits-live.js`,
     `make page`. It shows no practice result and no account balance, and it does not link the candidate files (two
     proposers' rationales quote numbers of the unannounced audit). On the day the page is LISTED, a heads-up e-mail to
     the paper's first author (draft here, he sends).
  4. Round 2 (four slots) → sessions 1b (US$35) and 1c (US$28) → freeze `FINALISTS.json` (the second model reads it)
     → session 2 (US$110) → session 3 (US$57) if anything passes → the outside-replay invitation.

**Housekeeping** (plan and evidence in the private note `notes/housekeeping-plan-2026-12-02.md`).
- Disk, 4 Dec: 22 GB free (was 4). The large run outputs of the R(3,10) scout folder and the whole Alpöge notes
  folder are compressed in place, verified file by file, in the private folder `notes/_frozen-2026-12-04/` (its
  README has the restore commands and the five files put back because `tools/r310-live-records.js` reads them).
  iCloud had 4.15 GB of quota left, so nothing went there. The merged worktree of the interval-recovery branch is
  removed; `~/Projects/cert-machine-recovered-supervision` is the other session's and stays.
- Phase 0 done 2 Dec (4ab6297e, 10e69e92, 957fd0d0): `.git` 2.8 → 1.1 GB, dead files out, the battery honest
  (ZQ rows skip when their clone is absent; the self-audit and dReal re-pinned).
- Phase 1 done 2 Dec (108c76b8): this page, a short `CLAUDE.md`, eight private guides, a 29-line memory index.
- Phase 2, first round, done 2 Dec: ONE battery list (`tools/batteries.js`, read by `make test` and the control build;
  `make test` runs side by side: 257 rows in 21 min, was 42; `ONLY=word` runs a subset) · checks exit 1 for a fact and
  3 for a page-quality measure that moved, a report that never blocks (`tools/lib/verdict.js`; measure, render, style,
  grammar, copy, home, wiring) · the one-page Chrome gates run only when their page moved (`make page` with nothing to
  build: 14 s, was about 90) · no commit hash in hub footers (the build stamp is `/machine/log.html`) · the eviction
  check reads a flag instead of every tracked file · the completeness check found four battery files nothing ran (two
  are rows now, two are declared not run in `tools/batteries.js`).
- Parked on his word (2 Dec: finish, then the weight-edit lane), each for a later go: the rest of Phase 2 (one page
  registry so a new report is one entry; frozen and unlisted pages pinned by sha256 instead of re-measured; report
  birth dates stored; no gates inside the /grammar/ build) · Phase 3 records that do not cascade (stamps outside
  pinned bytes; one pin module; a battery result cache) · Phase 4 growth (a lane is one folder with a manifest; big run
  outputs as release assets with a sha256 manifest). No history rewrite in any phase.
- Standing notes from the battery, not failures: `grammar` (unstanding 38, baseline 36); `measure` (three improved
  numbers on pages whose bytes did not change wait for `--accept-better` after a look).

## Next, when there is room

- **After the top-up, on pods** (each under its sealed ceiling): Navier–Stokes unforced (A3 = the pod's start
  conditions, then cpu3m 16/128/200, ceiling US$25, `instruments/ns-unforced/run-pod.sh` at the sealed commit) ·
  Erdős #1038 (A2) · Erdős #189 Comparator · Qwen self-rewriting arm D.
- **With the second model:** second FID readers for ns-unforced, modular-bootstrap and erdos1038.
- **R(3,10): FROZEN 5 Dec** on his word until there is budget for pods and Astra runs. The lane folder and its
  archives left the Mac for the private repository `cold-storage` (release `r310-2026-12-05`, every asset checked
  against GitHub's sha256; restore steps in its README). `/r310/` stays live; regenerating its records needs the folder
  restored first. Lines D (G33 part b), E (W1j), F (H4) and G33 part a's second reading wait with it.
  **Replay files public, 8 Dec, on his word, the lane still frozen:** an outside researcher asked for the 32/108
  catalogue and the G24 and G27 programs. Release `r310-replay-32-108-2026-12-08` on this repository holds
  `r310-replay-32-108.tar.gz` (sha256 2604b88f…0cb5f8): the two catalogue files (2,104,151 graphs), the audit programs
  `b_check.c` and `c_cover2.c`, the original programs, `REPLAY.md` and `SHA256SUMS`; MIT code, CC BY 4.0 data. Every
  command of `REPLAY.md` was rerun from a fresh build that day and agreed with the recorded outputs. The reply is
  drafted for him to send (`outreach/`, git-ignored); on his word of 8 Dec it also asks, in one sentence, whether
  they have progress of their own to share. A release here also makes Zenodo mint a version of the
  repository: say so before the next one. An outside replay, if it comes, is credited by name only with consent.
- **Optimization constants, the three open bridges** (his pick, 5 Dec; queued after the current front, scouting
  only, nothing posted): issue #482 closed with three markers kept because the submission's own bridge to its claim
  was not checked — 1a `[H2026]` (the Lean proof carrying a finite autoconvolution ratio to the continuous definition),
  89a upper (the realization step), 1d lower (the bathtub-and-Rouché argument). The maintainer's rule: a replay may take
  cited published results as read, not the submission's own bridge. Re-read `main` before acting: rows move. 16a (our
  #246 replay) stays deferred on #325's definition question.
- **On the Mac, free:** Grad conjecture A6 for LS A–C and IS, then the Grad page (draft on branch
  `worktree-agent-a7ff00fad415a0fc8`; rebuild it with the A3 results before publishing) · Erdős #1038 middle/K/ledger
  (about 24 h).
- **Quantum ground-energy certificates** (`qmb-ground-energy-2026-11`): scouted OPEN, Phase A built; waits for his go.
  A2 should cite arXiv:2611.03241 (an interval-certified upper bound on the 2D Heisenberg energy density).
- **Quantum codes, an evidence folder** (scouted 5 Dec, `notes/quantum-evidence-scout-2026-12-05/`; the work runs in a
  private repository; public results: c447 and, since 8 Dec, phase 5 at /reports/qldpc-ibm-exact.html): a census of
  qLDPC code-parameter claims (the qldpc-challenge board: of 3,275 "exact", 2,575 rest on a solver's word). The row
  `llm-evolved-qldpc-codes-2026-11` is stale ([[360,12,24]] is exact on the board); the scout's proposed rows replace
  it. Phase 5 is done (the private repository's RESULT-P5A/B/C.md and STATUS.md): 370 of 376 CERTIFIED. Open, on his
  word: the 3 proof-cap codes (a larger cap or another proof format), and whether to tell IBM.
  A hardware-datapath scout the same day (`notes/hardware-evidence-scout-2026-12-05/`)
  came back OPEN as a benchmark audit only.

## Waiting on others

- grh-lean issue #8747 (no reply) · HOL4 pull request #2228: MERGED into `develop` on 3 Dec 2026, 22:47 UTC, by the maintainer (merge commit 9d6f03c1); the theory keeps the name `diagdom`, and a rename is open "if you do follow up". Its row is in `corpus/recognition.json` (4 Dec), quoted from the pinned comment; the follow-up is open as pull request #2255, CI rerunning on the fix when last read (the HOL4 lane block) ·
  formal-conjectures #7706 (Palomar link suggested 2 Dec) · OEIS, the Tao registry: nothing owed.
- Grants sent 29 Nov: AI for Math seed ×2, Anthropic AI for Science, BlueDot Rapid. If both seed grants are funded,
  the first drops to 50% FTE as its Personnel line promises.
- His GitHub Sponsors listing: when it is public, a "Fund the next run" link beside the forecast and
  `.github/FUNDING.yml`.
- Qwen self-rewriting: Stages 1 and 3 sent to the first author, not announced; owed after his answer: the short reply
  and a report page.

## Parked, paused, dropped

- Parked: VP ≠ VNP phase 3 (one pod-hour from done: `corpus/vp-vnp/lean/n6/README.md`; the SEAL-2 stamp still needs
  `ots upgrade`) · R(8,18) · Claim Court.
- Paused: BlueDot series (only if funded) · Erdős #189 Mac rows (need 13 GiB of disk).
- Stopped on cost, final: the RH/GRH statement judge S1 (no verdict; page and record say why).
- Dropped: AdderBoard.
- Frozen (not on disk): Machinidae. Other frozen and private lanes: the private note.

## Owed (small, each checked against the files on 2 Dec unless marked)

- `certs/delta3-hol4.json`: the shelf record for δ₃ in HOL4 does not exist yet.
- `/weight-edits/` is live and unlisted: his read, then his word on listing it (4 Dec).
- `/eth/` still says "merge pending" for two complexitylib pull requests merged on 6 Nov.
- Alpöge record: `ots upgrade` on `corpus/alpoge-grh/timestamps/`, then a rebuild so the page says what the chain
  confirms (not re-checked).
- Stale lines in `tools/build-control.js` (near 270) and `tools/certs-shelf.js` (near 168) (not re-checked).
- Counts that disagree across pages (not re-checked): `/cv/` registry asterisks against `corpus/recognition.json`;
  `outreach/resume/resume.md`; the self-audit page's table (98) against its text (97); the landing's 89.55% against
  the report's 89.5%.
- The Lean–HOL4 bridge's prior-art scout is written (private notes); its `corpus/targets.json` row is not added.
- Two published Zenodo records still carry the retired title (`corpus/zenodo.json` titleLag.howToClose): his action.
- His: re-send the 1 Dec e-mail reply to the outside reader of /vp-vnp/ (optional).

## The rule for changing front

A front is worth another run while the marginal run still moves one of three numbers: **discovery yield** (new
certified objects nobody holds), **instrument yield** (bugs found, capability gained) or **audience yield** (a
certified artifact placed in front of the right reader). Estimate them before the run, from the structure of the
corpus. Whatever you build, calibrate it against a case with a known answer and give it a red control that can fire.
