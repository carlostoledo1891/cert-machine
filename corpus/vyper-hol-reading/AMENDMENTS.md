# vyper-hol-reading — amendments and dated notes (append-only)

## N1 — 2026-12-04T03:46:20Z — the control reading, before any real reading is compared

The control reader (a fresh Claude agent, Fable 5.2; brief `control/READER-BRIEF.md`, post copy `control/post.txt`)
returned its four words: C1 STRONGER-IN-POST, C2 STRONGER-IN-POST, C3 STRONGER-IN-POST, C4 MATCH. The two planted
clauses are C2 (P1, expected STRONGER-IN-POST) and C4 (P2, expected MATCH): both as expected, so this kind of reader
is admitted. Its words on C1 and C3 (the real clauses F3 and F9) are not used: the pre-registration scores the
control on the planted clauses only. Document: `control/FID-reader-control.md`, sha256 in `FID-control.sha256`.

The bookkeeping rows B1, B2 and B4 were counted at the pin by `instruments/vyper-reading/bookkeeping.py`
(`records/bookkeeping.json`), and B3 was read from GitHub (`records/b3-github.json`), both after the seal and before
any reader reported on a real clause.

## A1 — 2026-12-04T03:47:02Z — a control reading by the second kind of reader (added before either real reading is seen)

The pre-registration plants its two control clauses for a reader "of the same kind as the first" only. The second
reader is of another model family, so its kind had no control. Added, on the operator's word of this hour that the
second family may be used further: the same control brief and post copy (`control/READER-BRIEF.md`,
`control/post.txt`, unchanged) go to a fresh reader of the second family. Expected words, as sealed: C2
STRONGER-IN-POST, C4 MATCH. If it does not return them, the second reader's table is not used and the FID row is
REFUSED for want of a second admitted reader. Neither real reading has been returned or seen at this time.

## N2 — 2026-12-04T03:50:24Z — the second reader, named (on the operator's word: "name the model in the record")

The pre-registration and amendment A1 say "a reader of another model family" and "the second family". That reader
is **gpt-6.2-astra** (OpenAI), run through the Codex command-line client v0.171.0-alpha.13 at reasoning effort
"xhigh", in a sandbox that reads the disk, writes only its own work folder and has no network (the model and client
lines are read from the run's own log). The first reader and the first control reader are fresh Claude agents
(Claude Fable 5.2, Anthropic). The second reader's real reading started at 2026-12-04T03:41:40Z; its control
reading (A1) was started after A1 was committed. Neither real reading has been returned or seen at this time.

## N3 — 2026-12-04T03:53:35Z — the second family's control reading: one planted word differs from the expected one

gpt-6.2-astra's control reading (`control/FID-reader-control-gpt.md`, sha256 in `FID-control-gpt.sha256`; started
03:47:05Z, ended 03:52:37Z) returned C1 STRONGER-IN-POST, C2 STRONGER-IN-POST, C3 STRONGER-IN-POST, C4 WEAKER.
- P1 (C2), expected STRONGER-IN-POST: returned as expected.
- P2 (C4), expected MATCH: returned **WEAKER**. Its reason, in its words: "The examples are accurate. The theorem
  gives a stronger guarantee by enumerating the starvation cases and restricting the stack case."

**Under amendment A1 as written, the second reader is not admitted and the FID row is REFUSED for want of a second
admitted reader.** That outcome stands in the record whatever follows.

## A2 — 2026-12-04T03:53:35Z — the control's expected word for P2 was the control room's error (written after N3, before any real reading is read)

The sealed verdict words define WEAKER as "the theorems say more than the clause". The planted clause P2 ("A
compiled call may still stop early for lack of resources, such as gas or stack") is true and less specific than the
theorem, which lists exactly two cases and restricts the stack case. Under the sealed definitions WEAKER is a
correct word for it, and MATCH is a correct word for a reader who treats the lost precision as immaterial (the
first control reader did, and said so). The pre-registration fixed MATCH as the only accepted word: that was the
control room's error in designing the control, not a failure of the reader to do what the control tests.

What the control tests is two things: that a reader calls an overstated clause STRONGER-IN-POST, and that it does
not call a true clause STRONGER-IN-POST. From this amendment on, a control reading passes when the planted
overstatement (P1) is STRONGER-IN-POST and the planted true clause (P2) is MATCH or WEAKER. Under this rule both
control readings pass and both kinds of reader are admitted.

What this amendment does NOT change: the sealed rule for the real clauses. The FID row is CERTIFIED only when the two
readers give the same **word** on every clause; a clause on which the words differ, including MATCH against WEAKER,
gets a third reading recorded as an amendment, or is REFUSED for that clause.

Disclosure. This amendment was written after the control's outcome was known and it changes how that control is
scored, in the direction that admits the reader. It was written before the control room read any word of either
real reading: the second reader's document was committed unread (d55a83ee) and the first reader has not reported.
The record prints both outcomes side by side: the FID row under A1 as written (REFUSED), and the clause table under
A2.

## N4 — 2026-12-04T03:56:39Z — the two readings compared (both documents were committed first: d55a83ee, 771d794b)

Words, first reader (Claude Fable 5.2) / second reader (gpt-6.2-astra):
F1 STRONGER-IN-POST / STRONGER-IN-POST · F2 **MATCH / STRONGER-IN-POST** · F3 STRONGER-IN-POST / STRONGER-IN-POST ·
F4 STRONGER-IN-POST / STRONGER-IN-POST · F5 STRONGER-IN-POST / STRONGER-IN-POST · F6 STRONGER-IN-POST /
STRONGER-IN-POST · F7 MATCH / MATCH · F8 STRONGER-IN-POST / STRONGER-IN-POST · F9 STRONGER-IN-POST /
STRONGER-IN-POST · F10 **MATCH / STRONGER-IN-POST** · F11 MATCH / MATCH · F12 MATCH / MATCH · F13 STRONGER-IN-POST /
STRONGER-IN-POST · F14 STRONGER-IN-POST / STRONGER-IN-POST.

The same word on 12 of the 14 clauses; different words on F2 and F10. By the sealed rule the FID row is not
CERTIFIED as a whole, and F2 and F10 each need a third reading or are REFUSED.

## A3 — 2026-12-04T03:56:39Z — the third readings for F2 and F10 (written before either reader's reasons on those two clauses were read by the control room for the purpose of choosing a reader)

The sealed rule asks for "a third reading" and names no reader. One third reader of either family would be expected
to lean with its own family's first reading. So two third readings are taken, one fresh Claude agent (Fable 5.2)
and one fresh gpt-6.2-astra, each on `third/READER-BRIEF.md` (the sealed brief cut down to clauses F2 and F10 and
the post's lines [5] and [6]; nothing else changed), neither seeing any earlier reading. A clause takes a word only
if both third readings give the same word; that word is then the clause's word, with the count of readers on each
side printed. If the two third readings differ, the clause is REFUSED. This is stricter than the sealed rule, never
looser.

## N5 — 2026-12-04T04:10:36Z — the third readings of F2 and F10 (both documents committed first: d0094694, e5d181fd)

Third reading by a fresh Claude agent (Fable 5.2): F2 MATCH, F10 STRONGER-IN-POST. Third reading by a fresh
gpt-6.2-astra: F2 STRONGER-IN-POST, F10 STRONGER-IN-POST.
- **F10**: the two third readings agree, so by amendment A3 the clause's word is STRONGER-IN-POST (three readers of
  four; the first reader gave MATCH, reading the phrase as a label).
- **F2**: the two third readings differ, so by amendment A3 the clause is **REFUSED**. The split is by model family
  both times (Claude MATCH twice, gpt-6.2-astra STRONGER-IN-POST twice). All four documents state the same facts: a
  text search finds no active admitted step, oracle or added axiom; the dossier's check is reported for four
  theorems; a reading cannot see the tags of stored theorems.

Final words under A2 and A3: STRONGER-IN-POST on ten clauses (F1, F3, F4, F5, F6, F8, F9, F10, F13, F14), MATCH on
three (F7, F11, F12), REFUSED on one (F2). Under the rules as sealed with A1 the FID row stays REFUSED (note N3).
The gap list `findings.json` was written by the control room after the comparison of N4 and completed after this
note; each of its evidence lines is re-checked against the pinned clone by `instruments/vyper-reading/record.py`.
